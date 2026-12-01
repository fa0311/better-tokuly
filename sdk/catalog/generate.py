#!/usr/bin/env python3
"""Generate sdk/catalog/rpcs.json from proto/tokuly without external dependencies."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROTO = ROOT / "proto" / "tokuly"
OUT = ROOT / "sdk" / "catalog" / "rpcs.json"

SERVICE_RE = re.compile(r"^\s*service\s+([A-Za-z][A-Za-z0-9_]*)\s*\{")
RPC_RE = re.compile(
    r"^\s*rpc\s+([A-Za-z][A-Za-z0-9_]*)\s*"
    r"\(\s*(stream\s+)?([.A-Za-z][.A-Za-z0-9_]*)\s*\)\s*"
    r"returns\s*\(\s*(stream\s+)?([.A-Za-z][.A-Za-z0-9_]*)\s*\)\s*;"
)
PACKAGE_RE = re.compile(r"^\s*package\s+([.a-zA-Z0-9_]+)\s*;")


def lower_camel(name: str) -> str:
    return name[:1].lower() + name[1:]


def strip_comment(line: str) -> str:
    return line.split("//", 1)[0]


def parse_file(path: Path) -> list[dict]:
    package = ""
    services: list[dict] = []
    current: dict | None = None
    depth = 0

    for raw in path.read_text(encoding="utf-8").splitlines():
        line = strip_comment(raw)
        package_match = PACKAGE_RE.match(line)
        if package_match:
            package = package_match.group(1)

        if current is None:
            service_match = SERVICE_RE.match(line)
            if service_match:
                simple_name = service_match.group(1)
                current = {
                    "name": f"{package}.{simple_name}",
                    "simpleName": simple_name,
                    "package": package,
                    "file": str(path.relative_to(ROOT / "proto")),
                    "methods": [],
                }
                depth = line.count("{") - line.count("}")
                if depth == 0:
                    services.append(current)
                    current = None
            continue

        rpc_match = RPC_RE.match(line)
        if rpc_match:
            method, request_stream, request_type, response_stream, response_type = rpc_match.groups()
            if request_stream and response_stream:
                kind = "bidi_streaming"
            elif request_stream:
                kind = "client_streaming"
            elif response_stream:
                kind = "server_streaming"
            else:
                kind = "unary"
            current["methods"].append(
                {
                    "name": method,
                    "camelName": lower_camel(method),
                    "path": f"/{current['name']}/{method}",
                    "kind": kind,
                    "requestType": request_type.lstrip("."),
                    "responseType": response_type.lstrip("."),
                }
            )

        depth += line.count("{") - line.count("}")
        if depth == 0:
            services.append(current)
            current = None

    return services


def generate() -> dict:
    services = []
    for path in sorted(PROTO.rglob("*.proto")):
        services.extend(parse_file(path))
    services.sort(key=lambda service: service["name"])
    for service in services:
        service["methods"].sort(key=lambda method: method["name"])
    return {
        "version": 1,
        "source": "proto/tokuly",
        "serviceCount": len(services),
        "methodCount": sum(len(service["methods"]) for service in services),
        "services": services,
    }


def main() -> int:
    document = generate()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {OUT}: {document['serviceCount']} services, {document['methodCount']} methods")
    return 0


if __name__ == "__main__":
    sys.exit(main())
