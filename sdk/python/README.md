# Tokuly Python SDK — Tokuly 公開 API 用の型付き Python クライアント

Tokuly 公開 API（`proto/tokuly`）を Python から呼び出すための Tier 1 SDK です。`buf`/`protoc` で検証済みの descriptor（`sdk/ir/descriptors.bin`）から生成した protobuf 型（`protoc` 生成の `*_pb2` モジュール）と、全 123 service / 1154 RPC をカバーする型付き service client を提供します。unary と server-streaming の両方の transport（Connect binary / Connect JSON）に対応し、Connect error の `code`/`message`/`details`/metadata、`x-tokuly-error`、非 JSON error body を失わずに `TokulyApiError` として伝えます。

- 対応 proto リビジョン: descriptor SHA `fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`（`sdk/catalog/rpcs.json` 参照）
- 対応 Python: 3.9 以上（`asyncio` 対応は標準ライブラリのみ使用）
- ランタイム依存: `protobuf>=4.25` のみ（transport は `urllib` ベース、外部 HTTP 依存なし）
- ステータス: `0.1.0`（開発版。wire protocol・全 RPC coverage・error 保持は `sdk/README.md` の共通仕様に準拠）

## インストール / ビルド / テスト

```bash
cd sdk/python
pip install .                 # または pip install -e .（開発用）
python3 tools/gen_clients.py  # 生成コードの再生成（要 protoc 용 grpcio-tools）
PYTHONPATH=src python3 -m unittest discover -s tests
python3 examples/quickstart.py  # オフライン実行（stub 内蔵）
```

生成コード（`src/tokuly/*/​*_pb2.py`、`src/tokuly/services.py`、`src/tokuly/clients.py`）は commit 済みです。手書きで修正せず、proto 更新時は `tools/regen_proto.sh`（`grpcio-tools` の `protoc` + `buf/validate` 取得 + `tools/gen_clients.py`）で再生成してください。`tools/gen_clients.py --check` は catalog との drift を検出します（coverage test からも実行）。

## 使い方

```python
from tokuly import TokulyClient
from tokuly.identity.v1 import identity_pb2

client = TokulyClient("https://api.tokuly.example", access_token="tok_...")
res = client.auth.get_auth_capabilities(identity_pb2.GetAuthCapabilitiesRequest())
print(res.capabilities.passkeys_available)

# 任意の service（123 全対応）
space = client.service("tokuly.spaces.v1.SpaceService")
# server-streaming（4 RPC は iterator）
for msg in client.service("tokuly.geo.v1.LocationService").watch_friend_locations(
    __import__("tokuly.geo.v1.geo_pb2", fromlist=["x"]).WatchFriendLocationsRequest()
):
    print(msg.location.user_id)
```

非同期（`asyncio`）:

```python
import asyncio
from tokuly import AsyncTokulyClient
from tokuly.identity.v1 import identity_pb2

async def main():
    client = AsyncTokulyClient("https://api.tokuly.example",
                               access_token=lambda: "tok_...")  # async provider も可
    res = await client.auth.get_auth_capabilities(identity_pb2.GetAuthCapabilitiesRequest())
    print(res.capabilities.passkeys_available)
    async for msg in client.service("tokuly.geo.v1.LocationService").watch_friend_locations(
        __import__("tokuly.geo.v1.geo_pb2", fromlist=["x"]).WatchFriendLocationsRequest()
    ):
        print(msg.location.user_id)

asyncio.run(main())
```

設定（`TokulyClient` / `AsyncTokulyClient` 共通）:

| 引数 | 説明 |
| --- | --- |
| `base_url` | API origin（必須。末尾 `/` は自動除去） |
| `access_token` | Bearer token 文字列、同期 provider（`()->str`）、または async client 用の async provider |
| `timeout` | 既定 timeout（秒、`None` で無制限）。RPC ごとに上書き可 |
| `client_platform` | `X-Tokuly-Client` ヘッダ値 |
| `headers` | 毎回送る追加ヘッダ |
| `use_binary_format` | `True`（既定）で Connect binary、`False` で Connect JSON（protoJSON・lowerCamelCase） |

低レベル escape hatch（生成 client を使わない呼び出し）:

```python
res = client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities",
                  {"unused": False} if False else identity_pb2.GetAuthCapabilitiesRequest())
```

`TokulyApiError`（`tokuly.errors`）は `http_status` / `code` / `message` / `details`（`Any`）/ `details_raw` / `headers` / `reason`（`x-tokuly-error`）/ `raw_body` / `path` を保持します。

## テスト

`tests/` は実認証情報なしで実行できます。`tests/mock_server.py` が `sdk/contract/cases.json` の全 10 vector（unary 成功・nested/enum/repeated/int64/bytes/Timestamp/oneof・Connect error・非 JSON gateway error・stream 成功/end error）を replay し、binary と JSON の両 framing で検証します。

```bash
cd sdk/python
PYTHONPATH=src python3 -m unittest discover -s tests   # 27 tests
```

## サポート tier と制約

- Tier 1（typed protobuf SDK）を目標としています。request/response は `protoc` 生成の message class、service client は catalog 生成の型付き method（`LiveClipService` / `NotesClipService` のように service 短名が衝突する場合は domain 接頭辞で区別）です。
- `clientStreaming` / bidi streaming は現行 proto に存在しないため未対応です（catalog の `kind` が拡張されたら transport と生成器を拡張します）。
- async transport は依存ゼロのため `urllib` 同期実装を worker thread（`asyncio.to_thread`、streaming は queue 駆動）で実行します。`aiohttp`/`httpx` は不要ですが、その分 event loop 上で直接の non-blocking I/O ではありません。
- `details` のうち未知の型は `Any` に pack せず `details_raw` に原文 dict として残します（既知の scalar wrapper と struct payload は pack します）。

## English

Typed Python SDK (Tier 1) for the Tokuly public API, generated from the compiler-validated descriptors: `protoc`-generated `*_pb2` message types plus typed clients for all 123 services / 1154 RPCs, over Connect binary (default) or Connect JSON. Unary RPCs return response messages; the 4 server-streaming RPCs return incrementally-decoded iterators (sync) / async iterators (`asyncio`). Failures raise `TokulyApiError`, preserving HTTP status, Connect `code`/`message`/`details`, response headers, `x-tokuly-error` (`reason`), and non-JSON `raw_body`.

Install / regenerate / test:

```bash
cd sdk/python
pip install .
python3 tools/gen_clients.py
PYTHONPATH=src python3 -m unittest discover -s tests
python3 examples/quickstart.py
```

Only runtime dependency is `protobuf>=4.25`; Python 3.9+ is required. Regenerate (never hand-edit) generated code after proto changes with `tools/regen_proto.sh`. Tests replay `sdk/contract/cases.json` through an in-process mock, so no real credentials are needed. Known limits: no client/bidi streaming in the current protos (unsupported by design until the catalog `kind` grows), async I/O runs the stdlib transport on worker threads (no `aiohttp`/`httpx` required), and unrecognised error-detail types are kept verbatim in `details_raw`.
