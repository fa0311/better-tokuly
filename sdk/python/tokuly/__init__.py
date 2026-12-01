"""Tokuly SDK for Python for the full Tokuly RPC surface."""

from .client import (
    DEFAULT_TIMEOUT,
    AuthCapabilities,
    CheckHandleResult,
    Client,
    TokulyError,
    __version__,
)

# Backwards/alternative names for convenience.
TokulyClient = Client
APIClient = Client

__all__ = [
    "DEFAULT_TIMEOUT",
    "AuthCapabilities",
    "CheckHandleResult",
    "Client",
    "TokulyClient",
    "APIClient",
    "TokulyError",
    "__version__",
]
