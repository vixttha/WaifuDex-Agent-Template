#!/usr/bin/env python3
"""Read-only, no-clobber adoption/upgrade preflight.

Never copies, modifies, deletes or overwrites host or source files.
Only the selected candidate is inspected; no unrelated repository is accessed.
This is NOT an atomic safeguard against concurrent filesystem changes.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import stat
import sys

# The preflight must not create bytecode in its selected source.
sys.dont_write_bytecode = True
import library
from license_guard import verify_notices

PACKAGE_ROOTS = ("ideas", "features", "templates")
PACKAGE_TOPLEVEL = ("README.md", "LICENSE", "LIBRARY-AGENT-GUIDE.md",
                    "MIT-LICENSE.md",
                    "PROVENISTEM-LICENSE.md", "PROVENISTEM-NOTICE.md")
PACKAGE_DOCS = {
    "ADOPTION.md", "ISOLATION.md", "LIFECYCLE.md",
    "ONE-WAY-BOUNDARY.md", "PROVENANCE.md",
    "PORTABILITY-AND-MODULE-CONTRACT.md", "PORTABILITY-AND-MODULE-CONTRACT.json",
    "PRODUCT-SCOPE-LOCK.md",
}
PACKAGE_TOOL_FILES = {"library.py", "adopter.py", "license_guard.py"}
PACKAGE_TEST_FILES = {
    "test_library.py", "test_one_way_boundary.py", "test_hardening.py",
    "test_adopter_profiles.py", "test_v002_six_team_repairs.py",
    "test_modularity_contract.py", "test_unicode_index_integrity.py",
}


# The basic distribution includes the documented blank-record placeholders.
PACKAGE_BASIC_FILES = (
    set(PACKAGE_TOPLEVEL)
    | {f"docs/{name}" for name in PACKAGE_DOCS}
    | {f"{section}/{name}" for section in ("ideas", "features")
       for name in ("README.md", "INDEX.md", "records/.gitkeep")}
    | {"ideas/schema/v1/idea.schema.json", "features/schema/v1/feature.schema.json",
       "templates/idea.example.json", "templates/feature.example.json"}
)
PROFILES = ("auto", "basic", "tools", "full")
MANIFEST = "DISTRIBUTION-MANIFEST.json"
MANIFEST_SCHEMA = "provenistem/distribution-manifest/v1"
MANIFEST_MAX = 64 * 1024
PAYLOAD_MAX = 8 * 1024 * 1024
TOTAL_MAX = 32 * 1024 * 1024
PROFILE_COUNTS = {"basic": 25, "tools": 28, "full": 35}

# Revision-specific legal inventory; not source authentication or authorization.
LICENSE_DIGESTS = {
    "LICENSE": "9eb48619fbc193ab7bb327b090cfcc703000265b83e670f81f231d0b1c43c56e",
    "MIT-LICENSE.md": "c12fd1b8185dd55dc131bce9529719650d928b3b2d92016d721ff8258e083c93",
    "PROVENISTEM-LICENSE.md": "9eb48619fbc193ab7bb327b090cfcc703000265b83e670f81f231d0b1c43c56e",
    "PROVENISTEM-NOTICE.md": "c4df793c4b4f6f808c931f0d8c9f8d39fa00aafaeb6a337b3ebab07fa51e68af"
}


def payload_groups():
    """Independent fixed membership; the manifest cannot add a path."""
    return {**dict.fromkeys(PACKAGE_BASIC_FILES, "basic"),
            **dict.fromkeys((f"tools/{name}" for name in PACKAGE_TOOL_FILES), "tools"),
            **dict.fromkeys((f"tests/{name}" for name in PACKAGE_TEST_FILES), "full")}


def canonical_manifest(value):
    return (json.dumps(value, ensure_ascii=True, sort_keys=True, indent=2,
                       allow_nan=False) + "\n").encode("utf-8")


def unique_members(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate manifest member")
        result[key] = value
    return result


def sha256_text(value):
    return isinstance(value, str) and re.fullmatch(r"[0-9a-f]{64}", value) is not None


def required_file(source, name):
    path = source / name
    if library.has_link_component(source, path):
        raise ValueError(f"source symlink component forbidden: {name}")
    try:
        mode = path.lstat().st_mode
    except OSError as exc:
        raise ValueError(f"required source file missing or not a regular file: {name}") from exc
    if not stat.S_ISREG(mode):
        raise ValueError(f"required source file missing or not a regular file: {name}")
    return path


def load_manifest(source, expected_sha256=None):
    path = required_file(source, MANIFEST)
    with path.open("rb") as stream:
        raw = stream.read(MANIFEST_MAX + 1)
    if len(raw) > MANIFEST_MAX:
        raise ValueError("distribution manifest exceeds size limit")
    if expected_sha256 is not None and (
            not sha256_text(expected_sha256) or
            hashlib.sha256(raw).hexdigest() != expected_sha256):
        raise ValueError("expected manifest SHA-256 mismatch or invalid pin")
    try:
        value = json.loads(raw.decode("utf-8"), object_pairs_hook=unique_members)
    except (ValueError, RecursionError) as exc:
        raise ValueError("invalid distribution manifest") from exc
    fields = {"schema", "product", "version", "manifest_path", "digest_algorithm",
              "profiles", "files"}
    if not isinstance(value, dict) or set(value) != fields:
        raise ValueError("invalid distribution manifest fields")
    if (value["schema"], value["product"], value["version"], value["manifest_path"],
            value["digest_algorithm"]) != (
            MANIFEST_SCHEMA, "Provenistem", "v0.0.2.22", MANIFEST, "sha256"):
        raise ValueError("unsupported distribution manifest identity")
    profiles = value["profiles"]
    if (not isinstance(profiles, dict) or
            any(type(count) is not int for count in profiles.values()) or
            profiles != PROFILE_COUNTS):
        raise ValueError("invalid distribution profile counts")
    expected = payload_groups()
    rows = value["files"]
    if not isinstance(rows, list) or len(rows) != len(expected):
        raise ValueError("invalid distribution payload inventory")
    files = {}
    for row in rows:
        if not isinstance(row, dict) or set(row) != {"path", "group", "size_bytes", "sha256"}:
            raise ValueError("invalid distribution payload entry")
        name = row["path"]
        # Membership in the exact ASCII path inventory also rejects traversal,
        # absolute paths, backslashes, aliases, case collisions and drive names.
        if not isinstance(name, str) or name not in expected or name in files:
            raise ValueError("invalid or duplicate distribution payload path")
        if (row["group"] != expected[name] or type(row["size_bytes"]) is not int
                or not 0 <= row["size_bytes"] <= PAYLOAD_MAX or not sha256_text(row["sha256"])):
            raise ValueError(f"invalid distribution payload metadata: {name}")
        files[name] = row
    if list(files) != sorted(expected) or canonical_manifest(value) != raw:
        raise ValueError("distribution manifest is not canonical")
    return files


def verify_managed_directories(source, names):
    # Enumerate only the expected directories; never recursively discover copy
    # candidates or inspect unknown file contents. Stop at the first extra.
    children = {}
    for name in names:
        relative = Path(name)
        for child in (relative, *relative.parents):
            if child == Path(".") or child.parent == Path("."):
                continue
            children.setdefault(child.parent, set()).add(child.name)
    for directory, allowed in sorted(children.items(), key=lambda item: item[0].as_posix()):
        folder = source / directory
        if library.has_link_component(source, folder) or not folder.is_dir():
            raise ValueError(f"source section absent or linked: {directory.as_posix()}")
        for entry in folder.iterdir():
            if entry.name not in allowed:
                raise ValueError(f"unexpected managed source entry under {directory.as_posix()}")
    # A case-insensitive filesystem must not accept a misspelled root member.
    top = {Path(name).parts[0] for name in names}
    folded = {name.casefold() for name in top}
    for entry in source.iterdir():
        if entry.name.casefold() in folded and entry.name not in top:
            raise ValueError("ambiguous managed source root entry")


def verify_payload(path, row):
    size = row["size_bytes"]
    if path.stat().st_size != size:
        raise ValueError(f"distribution payload size mismatch: {row['path']}")
    digest = hashlib.sha256()
    count = 0
    with path.open("rb") as stream:
        while chunk := stream.read(64 * 1024):
            count += len(chunk)
            if count > size:
                raise ValueError(f"distribution payload size mismatch: {row['path']}")
            digest.update(chunk)
    if count != size or digest.hexdigest() != row["sha256"]:
        raise ValueError(f"distribution payload identity mismatch: {row['path']}")


def candidates(source, profile="auto"):
    return verified_candidates(source, profile)


def verified_candidates(source, profile="auto", expected_sha256=None):
    source = Path(source)
    if profile not in PROFILES:
        raise ValueError(f"unknown source profile: {profile}")
    if library.has_link_component(source, source):
        raise ValueError("source root symlink")
    if profile == "auto":
        # Preserve explicit selection and existing optional-group detection.
        tests, tools = source / "tests", source / "tools"
        profile = ("full" if tests.is_symlink() or tests.exists() else
                   "tools" if tools.is_symlink() or tools.exists() else "basic")
    groups = ("basic",) if profile == "basic" else (
        ("basic", "tools") if profile == "tools" else ("basic", "tools", "full"))
    selected = sorted(name for name, group in payload_groups().items() if group in groups)
    paths = {name: required_file(source, name) for name in selected}
    files = load_manifest(source, expected_sha256)
    verify_managed_directories(source, [*selected, MANIFEST])
    if sum(files[name]["size_bytes"] for name in selected) > TOTAL_MAX:
        raise ValueError("selected distribution exceeds aggregate payload limit")
    for name, path in paths.items():
        verify_payload(path, files[name])
    # A self-consistent manifest is not authority to distribute a populated catalog.
    for section in ("ideas", "features"):
        if ((source / section / "records/.gitkeep").stat().st_size != 0 or
                (source / section / "INDEX.md").read_bytes() !=
                library.index(section, {}).encode("utf-8")):
            raise ValueError(f"non-neutral starter catalog: {section}")
    verify_notices(source, LICENSE_DIGESTS)
    return [Path(name) for name in sorted([*selected, MANIFEST])]


def governance_collision(destination):
    """Identify canonical Governance namespaces at the requested installation root.

    Do not scan parent directories: an isolated optional subdirectory is allowed.
    These are positive markers, not a claim to detect every Governance edition.
    """
    found = []
    for relative in ("ideas/library.yaml",
                     "src/governance_branch/libraries/ideas.py",
                     "governance"):
        if (destination / relative).exists() or (destination / relative).is_symlink():
            found.append(relative)
    idea_schema = destination / "ideas/schema/v1/idea.schema.json"
    if idea_schema.exists() or idea_schema.is_symlink():
        if library.has_link_component(destination, idea_schema):
            found.append("ideas/schema/v1/idea.schema.json (symlink)")
        else:
            try:
                if idea_schema.stat().st_size > library.MAX_RECORD_BYTES:
                    found.append("ideas/schema/v1/idea.schema.json (unrecognized oversized schema)")
                else:
                    spec = json.loads(idea_schema.read_text(encoding="utf-8"))
                    if isinstance(spec, dict) and (
                        "uid" in spec.get("required", []) or
                        "uid" in spec.get("properties", {}) or
                        "$defs" in spec or "$ref" in spec):
                        found.append("ideas/schema/v1/idea.schema.json (Governance schema signature)")
            except (OSError, ValueError, TypeError, RecursionError):
                found.append("ideas/schema/v1/idea.schema.json (unreadable schema)")
    return sorted(set(found))


def plan(source, destination, profile="auto"):
    return verified_plan(source, destination, profile)


def verified_plan(source, destination, profile="auto", expected_sha256=None):
    source = Path(source).absolute()
    destination = Path(destination).absolute()
    if source == destination:
        raise ValueError("source and host destination may not be the same")
    if library.has_link_component(source, source):
        raise ValueError("source root symlink")
    # Check ancestors first: exists() can hide ENOTDIR for a missing child.
    for parent in reversed(destination.parents):
        if (parent.exists() or parent.is_symlink()) and not parent.is_dir():
            raise ValueError(f"host destination ancestor is not a directory: {parent}")
    if destination.is_symlink() or (destination.exists() and not destination.is_dir()):
        raise ValueError("host destination is not a safe directory")
    if not destination.exists():
        # Parent path cannot be treated as an authorized installation.
        return {"status": "NEW_DESTINATION", "writes": False,
                "entries": [{"path": p.as_posix(), "action": "ADD"}
                            for p in verified_candidates(source, profile, expected_sha256)]}
    if library.has_link_component(destination, destination):
        raise ValueError("host root symlink")
    collision = governance_collision(destination)
    if collision:
        # Deliberately no upgrade file actions: this is a hard stop.
        return {"status": "NAMESPACE_COLLISION", "writes": False,
                "entries": [], "markers": collision}
    entries = []
    for relative in verified_candidates(source, profile, expected_sha256):
        target = destination / relative
        # Walk from the selected host root before inspecting the leaf. A file
        # at an intermediate component can make the leaf appear merely absent.
        current = destination
        for part in relative.parts[:-1]:
            current = current / part
            if current.is_symlink():
                raise ValueError(f"host path symlink: {relative}")
            if current.exists() and not current.is_dir():
                raise ValueError(f"host path ancestor is not a directory: {current}")
        if library.has_link_component(destination, target):
            raise ValueError(f"host path symlink: {relative}")
        if target.is_dir():
            entries.append({"path": relative.as_posix(), "action": "CONFLICT_DIRECTORY"})
        elif target.is_file():
            # Do not interpret canonical host data or user documentation as upstream-managed.
            if "records" in relative.parts or relative.name == "INDEX.md":
                action = "KEEP_HOST"
            elif target.read_bytes() == (source / relative).read_bytes():
                action = "SAME"
            else:
                action = "REVIEW_LOCAL_DIFFERENCE"
            entries.append({"path": relative.as_posix(), "action": action})
        else:
            entries.append({"path": relative.as_posix(), "action": "ADD"})
    return {"status": "EXISTING_DESTINATION", "writes": False, "entries": entries}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="chosen host library directory")
    parser.add_argument("--source", type=Path, default=library.ROOT)
    parser.add_argument("--profile", choices=PROFILES, default="auto",
                        help="source copy profile (default: detect optional groups)")
    parser.add_argument("--expect-manifest-sha256", help="trusted exact manifest digest (optional)")
    args = parser.parse_args(argv)
    try:
        result = verified_plan(args.source, args.destination, args.profile,
                               args.expect_manifest_sha256)
    except (ValueError, OSError) as exc:
        print(json.dumps({"status": "BLOCKED", "writes": False, "error": str(exc)}))
        return 2
    print(json.dumps(result, indent=2, sort_keys=True))
    if result["status"] == "NAMESPACE_COLLISION":
        return 2
    return 1 if any(e["action"] in ("REVIEW_LOCAL_DIFFERENCE", "CONFLICT_DIRECTORY")
                    for e in result["entries"]) else 0


if __name__ == "__main__":
    raise SystemExit(main())
