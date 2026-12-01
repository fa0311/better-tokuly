"""Coverage tests: every RPC in the descriptor catalog is reachable."""

import inspect
import json
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

CATALOG_PATH = os.path.join(ROOT, "..", "catalog", "rpcs.json")

from generated import clients as gen  # noqa: E402


def load_catalog() -> dict:
    with open(CATALOG_PATH, encoding="utf-8") as handle:
        return json.load(handle)


class CoverageTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalog = load_catalog()
        with open(os.path.join(ROOT, "generated", "manifest.json"), encoding="utf-8") as handle:
            cls.manifest = json.load(handle)

    def test_counts_match_catalog(self):
        catalog = self.__class__.catalog
        self.assertEqual(catalog["serviceCount"], 123)
        self.assertEqual(catalog["methodCount"], 1154)
        self.assertEqual(self.manifest["service_count"], 123)
        self.assertEqual(self.manifest["method_count"], 1154)
        self.assertEqual(
            self.manifest["descriptor_sha256"], catalog["descriptorSha256"]
        )

    def test_every_service_has_client_class(self):
        catalog = self.__class__.catalog
        self.assertEqual(len(gen.SERVICES), catalog["serviceCount"])
        for service in catalog["services"]:
            self.assertIn(service["name"], gen.SERVICES, service["name"])
            cls = gen.SERVICES[service["name"]]
            self.assertEqual(cls.SERVICE, service["name"])

    def test_every_rpc_has_method(self):
        import re

        catalog = self.__class__.catalog
        missing = []
        for service in catalog["services"]:
            cls = gen.SERVICES[service["name"]]
            available = {
                name for name, _ in inspect.getmembers(cls, predicate=inspect.isfunction)
            }
            for method in service["methods"]:
                py_name = re.sub(r"(?<!^)(?=[A-Z])", "_", method["camelName"]).lower()
                if py_name not in available:
                    missing.append(f"{service['name']}/{method['name']}")
        self.assertEqual(missing, [])
        total = sum(
            len(
                [
                    name
                    for name, member in inspect.getmembers(cls, predicate=inspect.isfunction)
                    if not name.startswith("_")
                ]
            )
            for cls in gen.SERVICES.values()
        )
        self.assertEqual(total, 1154)

    def test_streaming_kinds_match(self):
        catalog = self.__class__.catalog
        streaming = sorted(
            f"{s['name']}/{m['name']}"
            for s in catalog["services"]
            for m in s["methods"]
            if m["kind"] == "server_streaming"
        )
        self.assertEqual(len(streaming), 4)
        self.assertEqual(sorted(self.manifest["streaming"]["server_streaming"]), streaming)
        geo = gen.SERVICES["tokuly.geo.v1.LocationService"]
        source = inspect.getsource(geo.watch_friend_locations)
        self.assertIn(".stream(", source)
        self.assertIn("Iterator[dict]", inspect.getsource(geo))

    def test_request_paths_match_catalog(self):
        catalog = self.__class__.catalog
        for service in catalog["services"]:
            for method in service["methods"]:
                self.assertEqual(
                    method["path"], f"/{service['name']}/{method['name']}"
                )


if __name__ == "__main__":
    unittest.main()
