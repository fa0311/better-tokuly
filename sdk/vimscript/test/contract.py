#!/usr/bin/env python3
"""Contract runner for the Tokuly Vim script SDK (no Tokuly credentials).

Starts test/mock.py (a local re-statement of sdk/contract/cases.json),
runs test/unit.vim (network-free Vim script unit tests) and test/e2e.vim
(real curl-driven calls through the Vim script client against the mock),
then checks generated-catalog coverage against sdk/catalog/rpcs.json.

Usage:
    python3 test/contract.py
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SDK_DIR = ROOT.parent
RPCS_JSON = SDK_DIR / "catalog" / "rpcs.json"


def run_vim(script: Path, env: dict) -> tuple[int, str]:
    out = tempfile.NamedTemporaryFile(
        prefix="tokuly-vim-", suffix=".out", delete=False
    )
    out.close()
    child_env = dict(os.environ, **env)
    if script.name == "unit.vim":
        child_env["TOKULY_VIM_TEST_OUT"] = out.name
    else:
        child_env["TOKULY_VIM_E2E_OUT"] = out.name
    proc = subprocess.run(
        ["vim", "-Nu", "NONE", "-n", "-Es", "-S", str(script)],
        env=child_env,
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        timeout=120,
    )
    text = Path(out.name).read_text() if Path(out.name).exists() else ""
    os.unlink(out.name)
    # Vim exits non-zero whenever any error was printed in batch mode, so
    # the verdict comes from the summary line, not the exit status.
    return proc.returncode, text


def summary(text: str, tag: str) -> tuple[int, int, list]:
    passes = [l for l in text.splitlines() if l.startswith("ok ")]
    fails = [l for l in text.splitlines() if l.startswith("FAIL ")]
    match = re.search(rf"{tag} pass=(\d+) fail=(\d+)", text)
    if not match:
        return 0, 1, fails + ["missing summary line"]
    return int(match.group(1)), int(match.group(2)), fails


def main() -> int:
    for tool in ("vim", "curl"):
        if shutil.which(tool) is None:
            print(f"SKIP: {tool} not found on PATH")
            return 2
    failures = []
    mock = subprocess.Popen(
        [sys.executable, "test/mock.py", "0"],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    try:
        port = int(mock.stdout.readline().strip())
        base = f"http://127.0.0.1:{port}"
        for _ in range(100):
            try:
                urllib.request.urlopen(base + "/__contract/requests", timeout=2)
                break
            except OSError:
                time.sleep(0.05)

        _, unit_text = run_vim(ROOT / "test" / "unit.vim", {})
        upass, ufail, ufailed = summary(unit_text, "TOKULY_UNIT")
        print(f"unit: pass={upass} fail={ufail}")
        for line in ufailed:
            print(f"  {line}")
        if ufail:
            failures.append("unit")

        _, e2e_text = run_vim(
            ROOT / "test" / "e2e.vim", {"TOKULY_MOCK_URL": base}
        )
        epass, efail, efailed = summary(e2e_text, "TOKULY_E2E")
        print(f"e2e: pass={epass} fail={efail}")
        for line in e2e_text.splitlines():
            if line.startswith("FAIL"):
                print(f"  {line}")
        if efail:
            failures.append("e2e")

        catalog = json.loads(RPCS_JSON.read_text())
        generated = (ROOT / "generated" / "catalog.vim").read_text()
        checks = {
            "serviceCount==123": catalog["serviceCount"] == 123,
            "methodCount==1154": catalog["methodCount"] == 1154,
            "sha matches generated": catalog["descriptorSha256"] in generated,
            "counts match generated": (
                f"let g:tokuly_service_count = {catalog['serviceCount']}"
                in generated
                and f"let g:tokuly_method_count = {catalog['methodCount']}"
                in generated
            ),
        }
        for name, ok in checks.items():
            print(f"catalog {name}: {'ok' if ok else 'FAIL'}")
            if not ok:
                failures.append(f"catalog:{name}")

        regen = subprocess.run(
            [sys.executable, "tools/generate.py", "--check"],
            cwd=ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
        )
        print(f"generate --check: {'ok' if regen.returncode == 0 else 'FAIL'}")
        print(regen.stdout.strip())
        if regen.returncode != 0:
            failures.append("generate --check")
    finally:
        mock.terminate()
    if failures:
        print(f"CONTRACT FAIL: {failures}")
        return 1
    print("CONTRACT PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
