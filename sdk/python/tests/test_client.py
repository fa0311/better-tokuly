import json
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from tokuly import Client, TokulyError


class Handler(BaseHTTPRequestHandler):
    response_status = 200
    response_body = {}
    response_headers = {}
    last = {}

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length) if length else b""
        Handler.last = {
            "path": self.path,
            "headers": dict(self.headers),
            "body": body,
        }
        self.send_response(Handler.response_status)
        for key, value in (Handler.response_headers or {}).items():
            if value is not None:
                self.send_header(key, value)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(Handler.response_body).encode("utf-8"))

    def log_message(self, *args):
        return


class TestClient(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = "http://127.0.0.1:{}".format(cls.server.server_port)

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=5)

    def setUp(self):
        Handler.last = {}
        Handler.response_status = 200
        Handler.response_body = {"capabilities": {"passkeysAvailable": True}}
        Handler.response_headers = {}

    def test_request_path_headers_body_token_success(self):
        client = Client(base_url=self.base, access_token="secret", timeout=5)
        result = client.call(
            "tokuly.identity.v1.AuthService", "GetAuthCapabilities", {}
        )
        self.assertEqual(
            Handler.last["path"],
            "/tokuly.identity.v1.AuthService/GetAuthCapabilities",
        )
        headers = Handler.last["headers"]
        self.assertEqual(headers.get("Content-Type"), "application/json")
        self.assertEqual(headers.get("Connect-Protocol-Version"), "1")
        self.assertEqual(headers.get("Authorization"), "Bearer secret")
        self.assertEqual(json.loads(Handler.last["body"]), {})
        self.assertEqual(result, {"capabilities": {"passkeysAvailable": True}})
        caps = client.get_auth_capabilities()
        self.assertTrue(caps.passkeys_available)

    def test_token_provider(self):
        calls = []

        def provider():
            calls.append(1)
            return "provided-token"

        client = Client(base_url=self.base, token_provider=provider, timeout=5)
        client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
        self.assertEqual(
            Handler.last["headers"].get("Authorization"), "Bearer provided-token"
        )
        self.assertEqual(len(calls), 1)

    def test_no_token(self):
        client = Client(base_url=self.base, timeout=5)
        client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
        self.assertNotIn("Authorization", Handler.last["headers"])

    def test_client_header(self):
        client = Client(base_url=self.base, client="python-test", timeout=5)
        client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
        self.assertEqual(
            Handler.last["headers"].get("X-Tokuly-Client"), "python-test"
        )

    def test_error_preservation(self):
        Handler.response_status = 400
        Handler.response_body = {
            "code": "invalid_argument",
            "message": "bad request",
            "details": [{"type": "detail"}],
        }
        Handler.response_headers = {"X-Tokuly-Error": "HANDLE_TAKEN"}
        client = Client(base_url=self.base, access_token="secret", timeout=5)
        with self.assertRaises(TokulyError) as ctx:
            client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
        err = ctx.exception
        self.assertEqual(err.status, 400)
        self.assertEqual(err.code, "invalid_argument")
        self.assertEqual(err.message, "bad request")
        self.assertEqual(err.details, [{"type": "detail"}])
        self.assertEqual(err.tokuly_error, "HANDLE_TAKEN")
        self.assertEqual(err.headers.get("x-tokuly-error"), "HANDLE_TAKEN")
        self.assertEqual(err.headers.get("X-Tokuly-Error"), "HANDLE_TAKEN")

    def test_check_handle(self):
        Handler.response_body = {
            "available": False,
            "normalized": "foo",
            "reason": "TAKEN",
        }
        client = Client(base_url=self.base, timeout=5)
        result = client.check_handle("Foo")
        self.assertFalse(result.available)
        self.assertEqual(result.normalized, "foo")
        self.assertEqual(result.reason, "TAKEN")
        sent = json.loads(Handler.last["body"])
        self.assertEqual(sent, {"handle": "Foo"})

    def test_empty_response(self):
        Handler.response_body = {}
        Handler.response_status = 204
        # server always sends body {}, but status 204; urllib may handle
        client = Client(base_url=self.base, timeout=5)
        result = client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
        self.assertEqual(result, {})


if __name__ == "__main__":
    unittest.main()
