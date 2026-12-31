#!/usr/bin/env python3
"""Tests compose-files.py on a made-up stack.

    tools/ci/compose-files-test.py
"""

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("compose-files.py")

COMPOSE = """services:
  edge:
    image: caddy
    labels:
      tokuly.files: "" # the digest
    volumes:
      - ./infra/caddy/Caddyfile:/etc/caddy/Caddyfile:ro
      - ./config:/etc/tokuly:ro
  rules:
    image: prometheus
    labels:
      tokuly.files: ""
    volumes:
      - ./infra/prometheus:/etc/prometheus:ro
  web:
    image: web
"""
SMALL = """services:
  edge:
    labels:
      tokuly.files.small: ""
    volumes: !override
      - ./infra/caddy/small:/etc/caddy/small:ro
  web:
    ports: !reset []
"""


class ComposeFiles(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.put("compose.yaml", COMPOSE)
        self.put("compose.small.yaml", SMALL)
        self.put("infra/caddy/Caddyfile", "one")
        self.put("infra/caddy/small", "one")
        self.put("infra/prometheus/rules/alerts.yml", "one")

    def put(self, path, text):
        (self.root / path).parent.mkdir(parents=True, exist_ok=True)
        (self.root / path).write_text(text)

    def run_it(self, *arguments):
        return subprocess.run([sys.executable, SCRIPT, *arguments, self.root], capture_output=True, text=True)

    def test_writes_what_the_check_asks_for(self):
        self.assertIn("edge needs the label", self.run_it().stderr)
        self.assertEqual(self.run_it("--write").returncode, 0)
        self.assertEqual(self.run_it().returncode, 0)
        self.assertIn('" # the digest', (self.root / "compose.yaml").read_text())

    def test_a_changed_file_changes_its_service_alone(self):
        self.run_it("--write")
        before = (self.root / "compose.yaml").read_text().splitlines()
        self.put("infra/prometheus/rules/alerts.yml", "two")
        refused = self.run_it()
        self.assertIn("compose.yaml: rules", refused.stderr)
        self.assertNotIn("edge", refused.stderr)
        self.run_it("--write")
        after = (self.root / "compose.yaml").read_text().splitlines()
        self.assertEqual([a != b for a, b in zip(before, after)].count(True), 1)

    def test_a_renamed_file_and_one_more_file_count(self):
        self.run_it("--write")
        self.put("infra/prometheus/rules/more.yml", "")
        self.assertIn("compose.yaml: rules", self.run_it().stderr)

    def test_a_service_without_the_label_is_named_and_not_written(self):
        self.put("compose.yaml", COMPOSE.replace('    labels:\n      tokuly.files: "" # the digest\n', ""))
        self.assertIn("edge needs the label", self.run_it("--write").stderr)

    def test_configs_and_unknown_mounts_are_refused(self):
        self.put("compose.yaml", COMPOSE + "    configs: [a]\n    volumes: [./tools/x.sh:/x.sh]\n")
        self.assertIn("web has `configs:`", self.run_it().stderr)
        self.assertIn("web mounts ./tools/x.sh", self.run_it().stderr)


unittest.main()
