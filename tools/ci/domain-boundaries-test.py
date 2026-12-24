#!/usr/bin/env python3
"""Tests domain-boundaries.py on made-up crates: what it refuses, and what it lets through.

    tools/ci/domain-boundaries-test.py
"""

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("domain-boundaries.py")

README = """
| crate | migration | depends on (crates) |
|---|---|---|
| core | 0001 | — |
| identity | 0100 | — |
| notes | 0700 | identity |
"""
MIGRATIONS = {
    "0001_core.sql": "CREATE TABLE outbox (id uuid);",
    "0100_identity.sql": "CREATE TABLE users (id uuid);\nCREATE TABLE sessions (id uuid);",
    "0101_identity_views.sql": "CREATE VIEW live_sessions AS SELECT id FROM sessions;",
    "0700_notes.sql": "CREATE TABLE notes (id uuid);\nCREATE TABLE reactions (id uuid);",
}


class Boundaries(unittest.TestCase):
    def check(self, source, crate="notes", path="src/lib.rs", dependencies="", others=None):
        """The script's problems with a crate of this source."""
        with tempfile.TemporaryDirectory() as folder:
            backend = Path(folder)
            files = {"README.md": README, f"crates/{crate}/{path}": source}
            files |= {f"migrations/{name}": sql for name, sql in MIGRATIONS.items()}
            files |= {f"crates/{name}/Cargo.toml": "" for name in ("core", "identity", "notes")}
            files[f"crates/{crate}/Cargo.toml"] = f"[dependencies]\n{dependencies}"
            files |= {f"crates/{crate}/{name}": text for name, text in (others or {}).items()}
            for name, text in files.items():
                (backend / name).parent.mkdir(parents=True, exist_ok=True)
                (backend / name).write_text(text)
            ran = subprocess.run([sys.executable, SCRIPT, folder], capture_output=True, text=True, check=False)
            problems = ran.stdout.splitlines()
            self.assertEqual(ran.returncode, 0 if problems[0].startswith("ok:") else 1, ran.stderr)
            return [] if ran.returncode == 0 else problems

    def refused(self, sql, what, **where):
        problems = self.check(f'fn f() {{ query("{sql}") }}', **where)
        self.assertEqual(len(problems), 1, problems)
        self.assertIn(what, problems[0])

    def allowed(self, sql, **where):
        self.assertEqual(self.check(f'fn f() {{ query("{sql}") }}', **where), [])

    def test_a_table_of_a_domain_it_depends_on(self):
        self.refused("SELECT 1 FROM sessions WHERE id = $1", "reads sessions, a table of identity")
        self.refused("SELECT 1 FROM notes n JOIN sessions s ON s.id = n.id", "reads sessions")
        self.refused("SELECT 1 FROM notes n, unnest($1, $2) x, sessions s", "reads sessions")
        self.refused("SELECT 1 FROM notes WHERE EXISTS (SELECT 1 FROM sessions)", "reads sessions")
        self.refused("DELETE FROM notes n USING sessions s WHERE s.id = n.id", "reads sessions")

    def test_the_other_way_round(self):
        self.refused("SELECT 1 FROM notes", "reads notes, a table of notes", crate="identity")

    def test_a_crate_that_is_no_domain(self):
        self.refused("SELECT 1 FROM notes", "reads notes", crate="server")
        self.allowed("INSERT INTO users (id) VALUES ($1)", crate="testkit")

    def test_a_statement_of_several_lines(self):
        problems = self.check('fn f() {\n    query(\n        "SELECT 1\n         FROM\n             sessions",\n    )\n}')
        self.assertEqual(len(problems), 1, problems)
        self.assertIn("src/lib.rs:5:", problems[0])

    def test_raw_strings_and_parts_of_statements(self):
        self.assertEqual(len(self.check('const A: &str = r#"SELECT "id" FROM sessions"#;')), 1)
        self.assertEqual(len(self.check('query(concat!("SELECT ", columns!(), " FROM sessions s"))')), 1)

    def test_users_and_the_published_views_are_read_only(self):
        self.allowed("SELECT 1 FROM notes n JOIN users u ON u.id = n.id")
        self.allowed("DELETE FROM notes n USING users u WHERE u.id = n.id")
        self.allowed("SELECT 1 FROM notes n, live_sessions s WHERE s.id = n.id")
        self.allowed("SELECT id FROM users FOR UPDATE")
        self.refused("UPDATE users SET id = $1", "writes users")
        self.refused("INSERT INTO users (id) VALUES ($1)", "writes users")
        self.refused("WITH gone AS (DELETE FROM users RETURNING id) SELECT 1 FROM gone", "writes users")
        self.refused("DELETE FROM live_sessions", "writes live_sessions")

    def test_its_own_tables_and_cores(self):
        self.allowed("INSERT INTO notes (id) SELECT id FROM reactions")
        self.allowed("DELETE FROM outbox")

    def test_names_that_are_no_tables(self):
        self.allowed("SELECT id, sessions FROM notes ORDER BY id, sessions")
        self.allowed("WITH sessions AS (SELECT id FROM notes) SELECT id FROM sessions")
        self.allowed("nothing came from sessions")
        self.assertEqual(self.check('// "SELECT 1 FROM sessions"\n/* "FROM sessions" */ fn f() {}'), [])

    def test_a_name_filled_into_sql(self):
        fill = 'fn f() {{ for t in ["{}"] {{ query(format!("SELECT count(*) FROM {{t}}")) }} }}'
        self.assertEqual(self.check(fill.format("notes")), [])
        problems = self.check(fill.format("sessions"))
        self.assertEqual(len(problems), 1, problems)
        self.assertIn("names sessions, a table of identity", problems[0])
        self.assertEqual(self.check('const LINK: &str = "sessions";'), [], "a word, where no name is filled in")

    def test_tests_may_look_anywhere(self):
        sql = 'fn f() { query("SELECT 1 FROM sessions") }'
        self.assertEqual(self.check(sql, path="tests/notes.rs"), [])
        self.assertEqual(self.check(f"#[cfg(test)]\nmod tests {{ {sql} }}"), [])
        self.assertEqual(self.check("#[cfg(test)]\nmod probe;", others={"src/probe.rs": sql}), [])
        self.assertEqual(len(self.check(f"#[cfg(test)]\nmod tests {{ const B: char = '}}'; }}\n{sql}")), 1)
        self.assertEqual(len(self.check("mod probe;", others={"src/probe.rs": sql})), 1)

    def test_a_dependency_the_table_does_not_list(self):
        problems = self.check("", crate="identity", dependencies="tokuly-notes = {}")
        self.assertEqual(len(problems), 1, problems)
        self.assertIn("depends on tokuly-notes", problems[0])


if __name__ == "__main__":
    unittest.main()
