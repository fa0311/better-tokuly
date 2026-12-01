"""Minimal Tokuly Python SDK example."""

import os

from tokuly import Client

base_url = os.environ.get("TOKULY_BASE_URL", "http://localhost:8080")
access_token = os.environ.get("TOKULY_ACCESS_TOKEN")

client = Client(base_url=base_url, access_token=access_token, client="python")

# Low-level call: service, method, JSON request (protoJSON lowerCamelCase).
caps = client.call(
    "tokuly.identity.v1.AuthService", "GetAuthCapabilities", {}
)
print("capabilities:", caps)

# Typed convenience method.
print("passkeys available:", client.get_auth_capabilities().passkeys_available)

# Another convenience method.
print(client.check_handle("tokuly"))
