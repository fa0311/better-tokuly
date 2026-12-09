#!/usr/bin/env python3
"""Fails when a domain crate reaches into a domain it does not depend on.

The domain table in backend/README.md says which crates each domain may
depend on (besides core, proto and identity, which every crate may use).
This checks two things against it:

- every `tokuly-*` crate in a domain's [dependencies] is allowed;
- no SQL in a domain's source names a table created by the migrations of a
  domain it may not depend on.

And one thing that belongs to a single domain: video is encoded by the media
domain only (`crates/media/src/process/encode.rs`), and ffmpeg is started
through its wrapper only (`tokuly_media::Ffmpeg`). No other crate's source
names a video encoder or starts ffmpeg or ffprobe by itself; tests, which
make their own fixtures, are not looked at.

    tools/ci/domain-boundaries.py
"""

import re
import sys
import tomllib
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2] / "backend"
ALWAYS = {"core", "proto", "identity"}

# Words that put a table name right after them in SQL (upper case, as all of ours is,
# so that prose like "from channels" in a comment does not count).
TABLE_CONTEXT = r"(?:FROM|JOIN|INTO|UPDATE|TABLE|REFERENCES)\s+(?:ONLY\s+)?"

# The crate that encodes video and runs ffmpeg for everyone.
ENCODING_OWNER = "media"
# A video codec chosen on an ffmpeg command line, or a video encoder by name.
VIDEO_ENCODER = re.compile(
    r"-c:v\b|-codec:v\b|-vcodec\b|\blib(?:x264|x265|svtav1|aom|rav1e|vpx)\b|\b[a-z0-9]+_(?:nvenc|vaapi|qsv|amf|videotoolbox|v4l2m2m)\b"
)
# ffmpeg or ffprobe started directly, or a setting of one's own for where it is.
OWN_FFMPEG = re.compile(r"Command::new\([^)]*ff(?:mpeg|probe)|\"ff(?:mpeg|probe)\"")


def encoding_problems():
    """Lines outside the media crate that encode video or start ffmpeg themselves."""
    problems = []
    for crate in sorted((BACKEND / "crates").iterdir()):
        if crate.name == ENCODING_OWNER or not (crate / "src").is_dir():
            continue
        for source in sorted((crate / "src").rglob("*.rs")):
            for number, line in enumerate(source.read_text().splitlines(), 1):
                if line.lstrip().startswith("//"):
                    continue
                where = f"{source.relative_to(BACKEND)}:{number}"
                if VIDEO_ENCODER.search(line):
                    problems.append(f"{where}: names a video encoder; video is encoded in crates/media/src/process/encode.rs")
                if OWN_FFMPEG.search(line):
                    problems.append(f"{where}: starts ffmpeg by itself; use tokuly_media::Ffmpeg")
    return problems


def domain_table():
    """{domain: allowed dependencies}, from the README's "depends on" table."""
    allowed = {}
    for line in (BACKEND / "README.md").read_text().splitlines():
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        if len(cells) == 3 and re.fullmatch(r"[a-z]+", cells[0]) and cells[0] != "crate":
            deps = {d.strip() for d in cells[2].split(",")} - {"—"}
            allowed[cells[0]] = deps | ALWAYS | {cells[0]}
    return allowed


def table_owners():
    """{table: domain}, from the CREATE statements of each domain's migrations."""
    owners = {}
    create = re.compile(r"CREATE\s+(?:UNLOGGED\s+)?(?:MATERIALIZED\s+)?(?:TABLE|VIEW)\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-z_][a-z0-9_]*)", re.I)
    for migration in sorted((BACKEND / "migrations").glob("[0-9]*_*.sql")):
        domain = migration.stem.split("_")[1]
        for table in create.findall(migration.read_text()):
            owners.setdefault(table.lower(), domain)
    return owners


def main():
    allowed = domain_table()
    owners = table_owners()
    problems = encoding_problems()

    for domain, may_use in sorted(allowed.items()):
        crate = BACKEND / "crates" / domain
        manifest = tomllib.loads((crate / "Cargo.toml").read_text())
        for dep in manifest.get("dependencies", {}):
            if dep.startswith("tokuly-") and dep.removeprefix("tokuly-") not in may_use:
                problems.append(f"crates/{domain}/Cargo.toml: depends on {dep}, which backend/README.md does not list for {domain}")

        foreign = {t: d for t, d in owners.items() if d not in may_use}
        if not foreign:
            continue
        pattern = re.compile(TABLE_CONTEXT + r"(" + "|".join(map(re.escape, foreign)) + r")\b")
        for source in sorted((crate / "src").rglob("*.rs")):
            for number, line in enumerate(source.read_text().splitlines(), 1):
                if line.lstrip().startswith("//"):
                    continue
                for table in pattern.findall(line):
                    problems.append(f"{source.relative_to(BACKEND)}:{number}: SQL on {table}, a table of {foreign[table]}")

    for problem in problems:
        print(problem)
    if problems:
        print(f"\n{len(problems)} reach(es) across domain boundaries (backend/README.md, the domain table and \"Video encoding\")", file=sys.stderr)
        return 1
    print(f"ok: {len(allowed)} domains, {len(owners)} tables")
    return 0


if __name__ == "__main__":
    sys.exit(main())
