#!/usr/bin/env python3
"""Holds the API's version (proto/VERSION) to what changed in proto/.

    tools/ci/api-version.py [<before> [<after>]]

compares two commits (or trees): <before> is where this branch left origin/main unless given, <after>
the working tree. `buf breaking` decides, with the rules of buf.yaml:

- it finds a change from <before> to <after>: MAJOR goes up and MINOR back to 0;
- it finds one the other way round, so something is there that was not before: MINOR goes up;
- it finds neither and the contract differs still (a rule of a field, an option): MINOR goes up. Buf
  does not compare the rules, and a stricter one is a MAJOR (docs/develop/proto.md#the-apis-version).

A change of meaning is not in the files: whoever makes one raises MAJOR, which is always let through.
The version moves one step at a time, and by one step in each pull request.
tools/ci/api-version-test.py tests it on made-up contracts.
"""

import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

VERSION = "proto/VERSION"
INPUTS = ["proto", "buf.yaml", "buf.lock"]


def git(*arguments):
    return subprocess.run(["git", *arguments], check=True, capture_output=True).stdout


def version_of(text, where):
    if not re.fullmatch(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\n", text):
        sys.exit(f"{VERSION} of {where} is not MAJOR.MINOR on one line: {text!r}")
    major, minor = text.split(".")
    return int(major), int(minor)


def contract(folder, tree):
    """The contract at `tree`, unpacked into `folder`."""
    folder.mkdir()
    # `-f -`: the tar of macOS reads a tape unless it is told the archive is what it is given.
    subprocess.run(["tar", "-x", "-f", "-", "-C", str(folder)], input=git("archive", tree, *INPUTS), check=True)
    return folder


def breaks(before, after, rules):
    """What `buf breaking` says about `after` for those who know `before`."""
    done = subprocess.run(
        ["buf", "breaking", str(after), "--against", str(before), "--config", str(rules)],
        capture_output=True,
        text=True,
    )
    # 100: it found something. Any other failure is the tool's own (a file that does not compile).
    if done.returncode not in (0, 100):
        sys.exit(done.stderr or done.stdout)
    return [line.replace(f"{after}/", "") for line in done.stdout.splitlines()]


def described(folder):
    return subprocess.run(
        ["buf", "build", str(folder), "--exclude-source-info", "-o", "-#format=binpb"], check=True, capture_output=True
    ).stdout


def main(before_tree, after_tree):
    with tempfile.TemporaryDirectory() as scratch:
        before = contract(Path(scratch, "before"), before_tree)
        after = contract(Path(scratch, "after"), after_tree) if after_tree else Path(".")
        rules = after / "buf.yaml"

        # A contract from before it had a version is 0.0.
        kept = before / VERSION
        major, minor = version_of(kept.read_text(), "main") if kept.exists() else (0, 0)
        now = version_of((after / VERSION).read_text(), "this change")

        broken = breaks(before, after, rules)
        added = [] if broken else breaks(after, before, rules)
        differs = bool(broken or added) or described(before) != described(after)

    next_major, next_minor = (major + 1, 0), (major, minor + 1)
    say = "{}.{}".format
    if broken:
        allowed, why = [next_major], "what clients use is gone or changed, so MAJOR goes up"
    elif added:
        allowed, why = [next_minor, next_major], "something was added, so MINOR goes up"
    elif differs:
        allowed = [next_minor, next_major]
        why = "a field's rule or an option changed, so MINOR goes up, or MAJOR when the rule became stricter"
    else:
        allowed = [(major, minor), next_minor, next_major]
        why = "the contract is the same, and the version moves one step at a time"
    if now in allowed:
        print(f"api-version: {say(major, minor)} -> {say(*now)}: right for this change")
        return
    if added:
        print("New, as buf says it when it compares the other way round:", file=sys.stderr)
    print("\n".join((broken or added)[:20]), file=sys.stderr)
    fitting = " or ".join(say(*version) for version in allowed)
    sys.exit(f"{VERSION} says {say(*now)}, main {say(major, minor)}: {why}. Write {fitting} into {VERSION}.")


if __name__ == "__main__":
    given = sys.argv[1:]
    if {"-h", "--help"} & set(given):
        print(__doc__.strip())
        sys.exit()
    os.chdir(git("rev-parse", "--show-toplevel").decode().strip())
    main(given[0] if given else git("merge-base", "origin/main", "HEAD").decode().strip(), given[1] if given[1:] else None)
