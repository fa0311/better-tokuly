"""Tokuly API client (Connect RPC unary JSON over HTTP)."""

import json
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import Any, Callable, Dict, List, Optional

__version__ = "0.1.0"

DEFAULT_TIMEOUT = 30.0


@dataclass
class AuthCapabilities:
    passkeys_available: bool = False


@dataclass
class CheckHandleResult:
    available: bool = False
    normalized: str = ""
    reason: str = ""


class TokulyError(Exception):
    """Machine-readable Tokuly API error."""

    def __init__(
        self,
        status: int = 0,
        code: Optional[str] = None,
        message: str = "",
        details: Optional[List[Any]] = None,
        tokuly_error: Optional[str] = None,
        headers: Optional[Dict[str, str]] = None,
        body: Any = None,
    ) -> None:
        super().__init__(message or "Tokuly API error (HTTP {})".format(status))
        self.status = status
        self.code = code
        self.message = message
        self.details = details if details is not None else []
        self.tokuly_error = tokuly_error
        self.headers = headers if headers is not None else {}
        self.body = body

    @property
    def reason(self) -> Optional[str]:
        return self.tokuly_error


class Client:
    """A Tokuly API client.

    Uses Connect RPC unary JSON: ``POST {base_url}/{service}/{method}``.
    """

    def __init__(
        self,
        base_url: str,
        access_token: Optional[str] = None,
        token_provider: Optional[Callable[[], Optional[str]]] = None,
        timeout: float = DEFAULT_TIMEOUT,
        client: Optional[str] = None,
        platform: Optional[str] = None,
        headers: Optional[Dict[str, str]] = None,
        user_agent: Optional[str] = None,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self._access_token = access_token
        self._token_provider = token_provider
        self.timeout = timeout
        self.client = client if client is not None else platform
        self.extra_headers = dict(headers or {})
        self.user_agent = user_agent or "tokuly-python/{}".format(__version__)

    def _token(self) -> Optional[str]:
        if self._token_provider is not None:
            return self._token_provider()
        return self._access_token

    def _build_headers(self) -> Dict[str, str]:
        headers: Dict[str, str] = {
            "Content-Type": "application/json",
            "Connect-Protocol-Version": "1",
            "User-Agent": self.user_agent,
        }
        headers.update(self.extra_headers)
        token = self._token()
        if token:
            headers["Authorization"] = "Bearer {}".format(token)
        if self.client:
            headers["X-Tokuly-Client"] = self.client
        return headers

    def call(
        self,
        service: str,
        method: str,
        request: Any = None,
    ) -> Any:
        """Low-level unary call. Returns the decoded JSON response (dict)."""
        url = "{}/{}/{}".format(self.base_url, service, method)
        body = {} if request is None else request
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            url, data=data, headers=self._build_headers(), method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read()
                headers = self._collect_headers(resp.headers)
                if not raw:
                    return {}
                try:
                    return json.loads(raw.decode("utf-8"))
                except (UnicodeDecodeError, json.JSONDecodeError):
                    return {"_raw": raw.decode("utf-8", "replace")}
        except urllib.error.HTTPError as e:
            raw = e.read()
            headers = self._collect_headers(e.headers) if e.headers else {}
            status = e.code
            code: Optional[str] = None
            message = ""
            details: List[Any] = []
            parsed: Any = None
            if raw:
                try:
                    parsed = json.loads(raw.decode("utf-8"))
                    if isinstance(parsed, dict):
                        code = parsed.get("code")
                        message = parsed.get("message", "") or ""
                        details = parsed.get("details") or []
                except (UnicodeDecodeError, json.JSONDecodeError):
                    message = raw.decode("utf-8", "replace")
            tokuly_error = headers.get("x-tokuly-error")
            if tokuly_error is None:
                tokuly_error = headers.get("X-Tokuly-Error")
            raise TokulyError(
                status=status,
                code=code,
                message=message,
                details=details,
                tokuly_error=tokuly_error,
                headers=headers,
                body=parsed,
            )
        except urllib.error.URLError as e:
            raise TokulyError(
                status=0,
                code=None,
                message=str(getattr(e, "reason", e)),
                headers={},
            )

    def request(self, service: str, method: str, request: Any = None) -> Any:
        return self.call(service, method, request)

    @staticmethod
    def _collect_headers(headers) -> Dict[str, str]:
        out: Dict[str, str] = {}
        try:
            items = headers.items()
        except Exception:
            items = []
        for key, value in items:
            out[key] = value
            out[key.lower()] = value
        return out

    # Convenience methods

    def get_auth_capabilities(self) -> AuthCapabilities:
        resp = self.call(
            "tokuly.identity.v1.AuthService", "GetAuthCapabilities", {}
        )
        caps = {}
        if isinstance(resp, dict):
            caps = resp.get("capabilities") or {}
        return AuthCapabilities(
            passkeys_available=bool(caps.get("passkeysAvailable", False))
        )

    def check_handle(self, handle: str) -> CheckHandleResult:
        resp = self.call(
            "tokuly.identity.v1.AuthService", "CheckHandle", {"handle": handle}
        )
        if not isinstance(resp, dict):
            resp = {}
        return CheckHandleResult(
            available=bool(resp.get("available", False)),
            normalized=resp.get("normalized", "") or "",
            reason=resp.get("reason", "") or "",
        )
