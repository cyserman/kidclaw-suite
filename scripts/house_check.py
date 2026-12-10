#!/usr/bin/env python3
"""One House check: fails when the repo grows copies or homeless files.

Checks tracked files only (git ls-files):
  1. Top-level entries must be listed in the ```house block of HOUSE.md.
  2. No file names that mark a copy (-v2, final, copy, (1), old, backup).
  3. No two documents (.md/.docx/.pdf/.txt) with the same name outside apps/.
  4. No two files with identical content (over 200 bytes), outside lockfiles.
Exit code 1 lists every problem; 0 means the house is clean.
"""
import collections, hashlib, pathlib, re, subprocess, sys

root = pathlib.Path(subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True).strip())
files = sorted({f for f in subprocess.check_output(["git", "ls-files"], cwd=root, text=True).splitlines() if f})  # set: unmerged files are listed once per merge stage
problems = []

house = (root / "HOUSE.md").read_text(encoding="utf-8")
m = re.search(r"```house\n(.*?)```", house, re.S)
allowed = set(m.group(1).split()) if m else set()
if not m:
    problems.append("HOUSE.md has no ```house block listing allowed top-level entries")
for top in sorted({f.split("/")[0] for f in files}):
    if allowed and top not in allowed:
        problems.append(f"no home in HOUSE.md: {top}")

copy_mark = re.compile(r"(?i)([ _.-](v\d+|final|copy|old|backup|bak)|\(\d+\))(\.[a-z0-9]+)?$")
for f in files:
    stem = pathlib.PurePath(f).name
    base = stem.rsplit(".", 1)[0] if "." in stem else stem
    if copy_mark.search(base) or copy_mark.search(stem):
        problems.append(f"looks like a copy: {f}")

docs = collections.defaultdict(list)
for f in files:
    p = pathlib.PurePath(f)
    if p.suffix.lower() in {".md", ".docx", ".pdf", ".txt"} and p.parts[0] != "apps" and p.name.lower() != "readme.md":
        docs[p.name.lower()].append(f)
for name, paths in docs.items():
    if len(paths) > 1:
        problems.append(f"same document in {len(paths)} places: " + ", ".join(paths))

# Platform files that build tools generate as identical copies (Android day/night splash, round launcher, Capacitor splash sources).
GENERATED = ("/android/app/src/main/res/", "/assets/splash")
by_hash = collections.defaultdict(list)
for f in files:
    path = root / f
    if path.name in {"package-lock.json", "pnpm-lock.yaml", "yarn.lock"} or path.is_symlink() or not path.is_file():
        continue
    if any(g in "/" + f for g in GENERATED):  # build tools write these duplicates on purpose
        continue
    data = path.read_bytes()
    if len(data) > 200:
        by_hash[hashlib.sha256(data).hexdigest()].append(f)
for paths in by_hash.values():
    if len(paths) > 1:
        problems.append("identical content: " + ", ".join(paths))

if problems:
    print("House check found problems:")
    for p in problems:
        print("  -", p)
    sys.exit(1)
print(f"House check passed: {len(files)} tracked files, one home each.")
