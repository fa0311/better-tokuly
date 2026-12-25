#!/usr/bin/env python3
"""Fails when a crate reaches past another domain's API.

The domain table in backend/README.md says which crates each domain may
depend on (besides core, proto, api-version and identity, which every crate may use), and
docs/develop/backend/database.md whose tables a crate's SQL may name. This
checks both:

- every `tokuly-*` crate in a domain's [dependencies] is allowed;
- no SQL in a crate's source names a table of another domain, the domains it
  depends on included: it asks that domain's API. Open to everyone are core's
  tables and, for reading only, what identity publishes for joins
  ([PUBLISHED]).

A table belongs to the domain whose migration creates it. SQL is looked for in
the string literals of `src/`, over as many lines as they have. In a file that
puts a table name into its SQL (`FROM {table}`), a literal that is exactly a
foreign table's name counts as well. Tests are not looked at (`tests/`,
`#[cfg(test)]`, the testkit): they arrange and inspect what they like.

And one thing that belongs to a single domain: video is encoded by the media
domain only (`crates/media/src/process/encode.rs`), and ffmpeg is started
through its wrapper only (`tokuly_media::Ffmpeg`). No other crate's source
names a video encoder or starts ffmpeg or ffprobe by itself; tests, which
make their own fixtures, are not looked at.

    tools/ci/domain-boundaries.py [<backend directory>]

tools/ci/domain-boundaries-test.py tests it on made-up crates.
"""

import re
import sys
from pathlib import Path

try:
    import tomllib
except ModuleNotFoundError:
    sys.exit(f"{Path(__file__).name} needs Python 3.11 or later (tomllib); {sys.executable} is {sys.version.split()[0]}")

BACKEND = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "backend").resolve()
ALWAYS = {"core", "proto", "api-version", "identity"}

# The foundation every domain stands on: its tables (the outbox, jobs, feature
# flags, takedowns) are as open to a domain as its functions.
SHARED = "core"
# What another domain may read, never write, in a join of its own: a call per
# row, or one more round trip in a push's delivery, would cost more than the
# join (docs/develop/backend/database.md#other-domains-tables says why).
PUBLISHED = {"users", "account_principals", "live_sessions"}
# Helps tests make data in any table.
TESTKIT = "testkit"

# A comment, a string literal (raw, then ordinary) or a character.
TOKEN = re.compile(r'//[^\n]*|/\*.*?\*/|\bb?r(#*)"(.*?)"\1|"((?:[^"\\]|\\.)*)"|\'(?:[^\'\\]|\\.)\'', re.S)
# SQL is upper case here, so that prose like "from channels" does not count.
READS = re.compile(r"(?<!DISTINCT )\b(?:FROM|JOIN|USING|REFERENCES)\s+")
WRITES = re.compile(r"\b(?:DELETE\s+FROM|INSERT\s+INTO|MERGE\s+INTO|COPY|TRUNCATE(?:\s+TABLE)?|(?:ALTER|DROP)\s+TABLE|(?<!FOR )(?<!KEY )UPDATE)\s+")
# What ends the list of tables that a FROM or USING starts.
CLAUSE_END = re.compile(r"\b(?:WHERE|(?:LEFT|RIGHT|FULL|INNER|CROSS|NATURAL)\b.*?\bJOIN|JOIN|ON|SET|GROUP|ORDER|HAVING|WINDOW|LIMIT|OFFSET|FETCH|FOR|UNION|INTERSECT|EXCEPT|RETURNING|SELECT|VALUES)\b|;")
NAME = re.compile(r'\s*(?:ONLY\s+)?(?:public\.)?"?([a-z_][a-z0-9_]*+)"?')
# After FROM a parenthesis makes it a function; after INSERT INTO the columns follow.
CALL = re.compile(r"\s*\(")
# A name a query gives to a part of itself.
CTE = re.compile(r"\b([a-z_][a-z0-9_]*)\s+(?:\([^()]*\)\s+)?AS\s+(?:(?:NOT\s+)?MATERIALIZED\s+)?\(")
# SQL whose table is filled in.
FILLED_IN = re.compile(r"\b(?:FROM|JOIN|INTO|UPDATE)\s+(?:ONLY\s+)?(?:public\.)?(?:\{|$)")
TEST_ONLY = re.compile(r"#\[cfg\(test\)\]")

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


def literals(text):
    """[(offset, contents)] of the string literals, and the text with them and the comments blanked."""
    found, blanked, at = [], [], 0
    for token in TOKEN.finditer(text):
        group = 2 if token.group(2) is not None else 3 if token.group(3) is not None else None
        if group:
            found.append((token.start(group), token.group(group)))
        blanked += [text[at : token.start()], re.sub(r"[^\n]", " ", token.group())]
        at = token.end()
    return found, "".join([*blanked, text[at:]])


def test_only(code):
    """The spans of `code` (literals blanked) that are compiled for tests only, and the names of the modules
    in files of their own among them."""
    spans, modules = [], set()
    for mark in TEST_ONLY.finditer(code):
        end = re.compile(r"[{;]").search(code, mark.end())
        if not end:
            continue
        at = end.end()
        if end.group() == ";":
            module = re.search(r"\bmod\s+(\w+)\s*;$", code[mark.end() : at])
            if module:
                modules.add(module.group(1))
        else:
            depth = 1
            while depth and at < len(code):
                depth += {"{": 1, "}": -1}.get(code[at], 0)
                at += 1
        spans.append((mark.start(), at))
    return spans, modules


def product_literals(crate):
    """[(file, [(line, contents)])] of a crate's source without its tests."""
    files, tests = [], set()
    for source in sorted((crate / "src").rglob("*.rs")):
        text = source.read_text()
        found, code = literals(text)
        spans, modules = test_only(code)
        inside = source.parent if source.name in ("lib.rs", "main.rs", "mod.rs") else source.with_suffix("")
        tests |= {path for module in modules for path in (inside / f"{module}.rs", inside / module)}
        kept = [(text.count("\n", 0, at) + 1, sql) for at, sql in found if not any(a <= at < b for a, b in spans)]
        files.append((source, kept))
    return [(source, kept) for source, kept in files if not tests & {source, *source.parents}]


def tables_after(sql, at):
    """[(offset, name)] of the tables in the comma-separated list starting at `at`."""
    found, depth, wanted = [], 0, True
    while at < len(sql):
        if depth == 0:
            if wanted and (name := NAME.match(sql, at)):
                if not CALL.match(sql, name.end()):
                    found.append((name.start(1), name.group(1)))
                at = name.end()
                wanted = False
                continue
            if CLAUSE_END.match(sql, at):
                break
        if sql[at] == ")" and depth == 0:
            break
        depth += {"(": 1, ")": -1}.get(sql[at], 0)
        if not sql[at].isspace():
            wanted = depth == 0 and sql[at] == ","
        at += 1
    return found


def named_tables(sql):
    """[(offset, name, is it written)] of what a piece of SQL names as a table."""
    sql = re.sub(r"--[^\n]*", lambda comment: " " * len(comment.group()), sql)
    own = set(CTE.findall(sql))
    written = {}
    for word in WRITES.finditer(sql):
        if name := NAME.match(sql, word.end()):
            written[name.start(1)] = name.group(1)
    # The FROM of a DELETE is found by both.
    read = {at: name for word in READS.finditer(sql) for at, name in tables_after(sql, word.end()) if at not in written}
    return [
        (at, name, names is written) for names in (written, read) for at, name in names.items() if name not in own
    ]


def table_problems(crate, owners):
    """Places where a crate's SQL names a table that is not its own to use."""
    problems = []
    mine = {crate.name, SHARED}
    for source, found in product_literals(crate):
        where = source.relative_to(BACKEND)
        filled_in = any(FILLED_IN.search(sql) for _, sql in found)
        for line, sql in found:
            for at, table, written in named_tables(sql):
                owner = owners.get(table)
                if owner is None or owner in mine or (table in PUBLISHED and not written):
                    continue
                does = "writes" if written else "reads"
                problems.append(f"{where}:{line + sql.count(chr(10), 0, at)}: SQL {does} {table}, a table of {owner}: ask tokuly_{owner}")
            if filled_in and owners.get(sql, SHARED) not in mine:
                problems.append(f"{where}:{line}: names {sql}, a table of {owners[sql]}, in a file whose SQL fills in table names")
    return problems


def main():
    allowed = domain_table()
    owners = table_owners()
    problems = encoding_problems()

    for domain, may_use in sorted(allowed.items()):
        manifest = tomllib.loads((BACKEND / "crates" / domain / "Cargo.toml").read_text())
        for dep in manifest.get("dependencies", {}):
            if dep.startswith("tokuly-") and dep.removeprefix("tokuly-") not in may_use:
                problems.append(f"crates/{domain}/Cargo.toml: depends on {dep}, which backend/README.md does not list for {domain}")

    for crate in sorted((BACKEND / "crates").iterdir()):
        if crate.name != TESTKIT and (crate / "src").is_dir():
            problems += table_problems(crate, owners)

    for problem in problems:
        print(problem)
    if problems:
        print(
            f"\n{len(problems)} reach(es) across domain boundaries (backend/README.md: the domain table and "
            "\"Video encoding\"; docs/develop/backend/database.md: other domains' tables)",
            file=sys.stderr,
        )
        return 1
    print(f"ok: {len(allowed)} domains, {len(owners)} tables")
    return 0


if __name__ == "__main__":
    sys.exit(main())
