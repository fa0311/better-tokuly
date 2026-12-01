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
        if self.path.endswith("/WatchFriendLocations"):
            def frame(value, end=False):
                payload = json.dumps(value).encode("utf-8")
                return bytes([2 if end else 0]) + len(payload).to_bytes(4, "big") + payload
            self.send_response(200)
            self.send_header("Content-Type", "application/connect+json")
            self.end_headers()
            self.wfile.write(frame({"n": 1}) + frame({"n": 2}) + frame({}, True))
            return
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

    def test_generated_wrapper_covers_full_rpc_surface(self):
        Handler.response_body = {"available": True, "normalized": "alice", "reason": ""}
        client = Client(base_url=self.base, timeout=5)
        result = client.tokuly.identity.v1.auth_service.check_handle({"handle": "Alice"})
        self.assertTrue(result["available"])
        self.assertEqual(Handler.last["path"], "/tokuly.identity.v1.AuthService/CheckHandle")
        self.assertEqual(json.loads(Handler.last["body"]), {"handle": "Alice"})

        def count_methods(value):
            if callable(value):
                return 1
            if not hasattr(value, "__dict__"):
                return 0
            return sum(count_methods(item) for item in vars(value).values())

        self.assertEqual(count_methods(client.tokuly), 1154)

    def test_server_streaming_wrapper_decodes_connect_frames(self):
        client = Client(base_url=self.base, access_token="stream-token", timeout=5)
        frames = list(client.tokuly.geo.v1.location_service.watch_friend_locations({}))
        self.assertEqual(frames, [{"n": 1}, {"n": 2}])
        self.assertEqual(Handler.last["path"], "/tokuly.geo.v1.LocationService/WatchFriendLocations")
        self.assertEqual(Handler.last["headers"].get("Content-Type"), "application/connect+json")
        self.assertEqual(Handler.last["headers"].get("Authorization"), "Bearer stream-token")
        self.assertEqual(Handler.last["body"][5:], b"{}")


if __name__ == "__main__":
    unittest.main()
