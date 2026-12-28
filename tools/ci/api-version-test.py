#!/usr/bin/env python3
"""Tests api-version.py on made-up contracts: which version each kind of change asks for.

    tools/ci/api-version-test.py
"""

import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("api-version.py").resolve()
RULES = SCRIPT.parents[2] / "buf.yaml"

PROTO = """syntax = "proto3";
package tokuly.cats.v1;

service CatService {
  rpc GetCat(GetCatRequest) returns (Cat);
  rpc FeedCat(GetCatRequest) returns (Cat);
}
message GetCatRequest {
  string id = 1;
}
// A cat.
message Cat {
  string name = 1;
  string colour = 2;
}
"""


class Help(unittest.TestCase):
    def test_help_says_what_it_does(self):
        done = subprocess.run([SCRIPT, "--help"], check=True, capture_output=True, text=True)
        self.assertIn("compares two commits", done.stdout)


class ApiVersion(unittest.TestCase):
    def setUp(self):
        self.folder = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.folder)
        self.git("init", "-q", "-b", "main")
        # The repository's own rules, without the modules it takes from the registry.
        rules = RULES.read_text().replace("deps:\n  - buf.build/bufbuild/protovalidate\n", "")
        self.write("buf.yaml", rules)
        self.write("buf.lock", "version: v2\n")
        self.write("proto/tokuly/cats/v1/cats.proto", PROTO)
        self.write("proto/VERSION", "3.4\n")
        self.commit()

    def git(self, *arguments):
        # Not the settings of whoever runs this, who may sign commits with a key only they can unlock.
        own = {"GIT_CONFIG_GLOBAL": os.devnull}
        named = {"GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
        subprocess.run(["git", *arguments], cwd=self.folder, check=True, env=os.environ | own | named)

    def write(self, path, text):
        file = self.folder / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(text)

    def commit(self):
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "a")

    def takes(self, change, versions):
        """Of the versions near 3.4, exactly `versions` are let through with this change to the contract."""
        changed = change(PROTO)
        self.write("proto/tokuly/cats/v1/cats.proto", changed)
        taken, said = [], ""
        for version in ["3.3", "3.4", "3.5", "3.6", "4.0", "4.4", "5.0"]:
            self.write("proto/VERSION", f"{version}\n")
            done = subprocess.run([SCRIPT, "main"], cwd=self.folder, capture_output=True, text=True)
            if done.returncode == 0:
                taken.append(version)
            said += done.stderr
        self.assertEqual(taken, versions, said)
        return said

    def test_no_change_needs_no_new_version(self):
        self.takes(lambda proto: proto, ["3.4", "3.5", "4.0"])
        self.takes(lambda proto: proto.replace("// A cat.", "// Any cat."), ["3.4", "3.5", "4.0"])

    def test_what_is_added_raises_minor(self):
        said = self.takes(lambda proto: proto.replace("colour = 2;", "colour = 2;\n  string home = 3;"), ["3.5", "4.0"])
        self.assertIn("something was added, so MINOR goes up. Write 3.5 or 4.0 into proto/VERSION.", said)
        self.takes(lambda proto: proto + "message Dog {}\n", ["3.5", "4.0"])
        self.takes(
            lambda proto: proto.replace("  rpc FeedCat", "  rpc PetCat(GetCatRequest) returns (Cat);\n  rpc FeedCat"),
            ["3.5", "4.0"],
        )

    def test_what_is_taken_away_or_changed_raises_major(self):
        said = self.takes(lambda proto: proto.replace("  rpc FeedCat(GetCatRequest) returns (Cat);\n", ""), ["4.0"])
        self.assertIn("so MAJOR goes up. Write 4.0 into proto/VERSION.", said)
        # Reserving the number keeps the wire safe, not the client that reads the field.
        self.takes(lambda proto: proto.replace("string colour = 2;", 'reserved 2;\n  reserved "colour";'), ["4.0"])
        self.takes(lambda proto: proto.replace("string colour", "int32 colour"), ["4.0"])
        # Something new beside it does not make it less.
        self.takes(lambda proto: proto.replace("string colour = 2;", "string home = 3;"), ["4.0"])

    def test_an_option_buf_does_not_compare_raises_minor(self):
        self.takes(lambda proto: proto.replace("colour = 2;", "colour = 2 [debug_redact = true];"), ["3.5", "4.0"])

    def test_a_version_that_cannot_be_read_is_refused(self):
        for text in ["3", "3.4.1\n", "3.04\n", "v3.5\n", "3.5\n\n"]:
            self.write("proto/VERSION", text)
            done = subprocess.run([SCRIPT, "main"], cwd=self.folder, capture_output=True, text=True)
            self.assertNotEqual(done.returncode, 0, text)


if __name__ == "__main__":
    unittest.main()
