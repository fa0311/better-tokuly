#!/usr/bin/env python3
"""Every rule on a request names the reason a client is told (docs/develop/validation.md).

A field with `buf.validate` rules has `(tokuly.common.v1.reason)`; a rule of a whole message has no
field to take one from, so its `id` is the reason, and `cel_expression` (which has no `id`) is not
used there. Without a reason the server could only answer INVALID_ARGUMENT, which no screen can
explain.

    tools/ci/proto-reasons.py        needs buf (BUF names another binary)
"""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
REASON = re.compile(r"[A-Z][A-Z0-9_]*")


def messages(scope, listed):
    for message in listed:
        name = f"{scope}.{message['name']}"
        yield name, message
        yield from messages(name, message.get("nestedType", []))


built = subprocess.run(
    [os.environ.get("BUF", "buf"), "build", "-o", "-#format=json"],
    cwd=REPO,
    stdout=subprocess.PIPE,
    check=True,
)
wrong = []
rules_seen = 0
for file in json.loads(built.stdout)["file"]:
    if not file["name"].startswith("tokuly/"):
        continue
    for name, message in messages(file["package"], file.get("messageType", [])):
        for field in message.get("field", []):
            options = field.get("options", {})
            rules = options.get("[buf.validate.field]")
            # `ignore` alone is no rule.
            if not rules or not set(rules) - {"ignore"}:
                continue
            rules_seen += 1
            if not options.get("[tokuly.common.v1.reason]"):
                wrong.append(f"{name}.{field['name']}: has rules but no (tokuly.common.v1.reason)")
        rules = message.get("options", {}).get("[buf.validate.message]", {})
        rules_seen += bool(rules)
        if rules.get("celExpression") or any(
            not REASON.fullmatch(rule.get("id", "")) for rule in rules.get("cel", [])
        ):
            wrong.append(f"{name}: the id of a rule of the message is not a SCREAMING_SNAKE reason")

if wrong:
    sys.exit("\n".join(wrong))
if not rules_seen:
    sys.exit("no rules found: this script no longer reads the descriptors right")
print(f"ok: {rules_seen} fields and messages with rules, each with its reason")
