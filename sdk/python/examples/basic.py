import os

from tokuly import Client

client = Client(
    base_url=os.environ.get("TOKULY_BASE_URL", "http://127.0.0.1:8080"),
    access_token=os.environ.get("TOKULY_ACCESS_TOKEN"),
    client="python-example",
)

print(client.tokuly.identity.v1.auth_service.get_auth_capabilities({}))
