#!/usr/bin/env python3
"""Prints the paths of the repository the backend image is built from, as its Dockerfile copies them.

Fails when a crate compiles in a file from outside backend/ (`include_str!`, `include_bytes!`) that the
Dockerfile does not copy: every build in a checkout finds it, only the image's does not.

    tools/ci/backend-image-files.py
    tools/ci/registry-image.sh ci-backend -- $(tools/ci/backend-image-files.py)
"""

import os
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
DOCKERFILE = "infra/docker/backend.Dockerfile"
INCLUDE = re.compile(r'include_(?:str|bytes)!\(\s*(?:concat!\(\s*)?"([^"]+)"')

copied = {DOCKERFILE}
for line in (REPO / DOCKERFILE).read_text().replace("\\\n", " ").splitlines():
    words = line.split()
    if words[:1] == ["COPY"] and not any(word.startswith("--from=") for word in words):
        copied.update(os.path.normpath(word) for word in words[1:-1] if not word.startswith("--"))
copied = {path for path in copied if not any(path.startswith(f"{other}/") for other in copied)}

missing = []
outside = 0
for source in sorted((REPO / "backend/crates").glob("*/src/**/*.rs")):
    # The unit tests at the end of a file are not in the image.
    code = source.read_text().split("#[cfg(test)]\nmod ")[0]
    for name in INCLUDE.findall(code):
        path = os.path.relpath(os.path.normpath(source.parent / name), REPO)
        if path.startswith("backend/"):
            continue
        outside += 1
        if not any(path == other or path.startswith(f"{other}/") for other in copied):
            missing.append(f"{source.relative_to(REPO)} compiles in {path}, which {DOCKERFILE} does not copy")

if missing:
    sys.exit("\n".join(missing))
if not outside:
    sys.exit("no file from outside backend/ is compiled in: this script no longer reads the crates right")
print("\n".join(sorted(copied)))
