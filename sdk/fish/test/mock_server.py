#!/usr/bin/env python3
import json
import os
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT_FILE = sys.argv[1]
LOG_FILE = sys.argv[2]
RESP_FILE = sys.argv[3]


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0") or "0")
        raw = self.rfile.read(length) if length else b""
        text = raw.decode("utf-8", errors="replace")
        body = None
        if text != "":
            try:
                body = json.loads(text)
            except Exception:
                body = text
        record = {
            "method": "POST",
            "path": self.path,
            "headers": {k.lower(): v for k, v in self.headers.items()},
            "body": body,
            "raw_body": text,
        }
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(json.dumps(record, ensure_ascii=False) + "\n")

        resp = {"status": 200, "headers": {"Content-Type": "application/json"}, "body": {}}
        if os.path.exists(RESP_FILE):
            try:
                with open(RESP_FILE, "r", encoding="utf-8") as f:
                    resp = json.load(f)
            except Exception:
                resp = resp

        status = int(resp.get("status", 200))
        headers = resp.get("headers", {}) or {}
        if "Content-Type" not in {k: v for k, v in headers.items()} and "content-type" not in {k.lower(): v for k, v in headers.items()}:
            headers["Content-Type"] = "application/json"
        raw_body = resp.get("raw_body")
        if raw_body is None:
            body_obj = resp.get("body")
            if body_obj is None:
                raw_body = ""
            elif isinstance(body_obj, (dict, list, str, int, float, bool)):
                raw_body = json.dumps(body_obj, ensure_ascii=False)
            else:
                raw_body = str(body_obj)
        if isinstance(raw_body, str):
            raw_bytes = raw_body.encode("utf-8")
        else:
            raw_bytes = raw_body

        self.send_response(status)
        for k, v in headers.items():
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(raw_bytes)))
        self.end_headers()
        self.wfile.write(raw_bytes)


if __name__ == "__main__":
    server = HTTPServer(("127.0.0.1", 0), Handler)
    with open(PORT_FILE, "w", encoding="utf-8") as f:
        f.write(str(server.server_port))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
