# Tokuly SDK for Nim

Tokuly API 用の Nim SDK（Tier 2: 生成型 dynamic client）です。`proto/tokuly` の公開 API に対するクライアントであり、`apps/*` には依存しません。`.proto` テキストの正規表現パースは行わず、コンパイラ検証済みの `sdk/ir/api.json` と `sdk/catalog/rpcs.json` だけから生成します。

This is the Nim SDK for the Tokuly API (Tier 2 generated dynamic client). It is a client of the public `proto/tokuly` API and does not depend on `apps/*`. It never parses `.proto` text; it is generated only from the compiler-validated `sdk/ir/api.json` and `sdk/catalog/rpcs.json`.

## 対応範囲 / Coverage

- 123 services / 1154 RPCs の全件カバレッジ（生成テーブル `TokulyRpcs` で検証）
- unary 1150 件: 同期 `proc` + `async` 版（`Future[JsonNode]`）
- server streaming 4 件（`WatchFriendLocations`, `WatchLiveShare`, `WatchAsset`, `DiscoverNearby`）: collect（一括 `seq`）+ callback（逐次）+ async collect
- Nim に成熟した protobuf ランタイムが存在しないため、Tier 2 方式として request/response は protoJSON の `JsonNode`（lowerCamelCase、int64 は文字列、bytes は base64）で扱います。型付き static 生成ではありません（制約の節を参照）

- Full coverage of 123 services / 1154 RPCs (asserted against the generated `TokulyRpcs` table)
- 1150 unary RPCs: sync procs plus `async` variants (`Future[JsonNode]`)
- 4 server-streaming RPCs: collect-to-`seq`, per-message callback, and async collect variants
- Nim has no mature protobuf runtime, so this Tier 2 SDK exchanges protoJSON `JsonNode` values (lowerCamelCase, int64-as-string, bytes-as-base64). It is not a statically typed protobuf client (see limitations)

## 必要条件 / Requirements

- Nim >= 2.0.0（開発は 2.4.2 で検証、`choosenim` 推奨）
- 標準ライブラリのみに依存（`httpclient`, `asyncdispatch`, `json` 等）。nimble パッケージ依存なし
- HTTPS エンドポイントを使う場合は `-d:ssl` 付きでコンパイル（OpenSSL が必要）
- テスト・生成スクリプトは追加依存なし（生成は Python 3 標準ライブラリのみ使用）

- Nim >= 2.0.0 (developed against 2.4.2; `choosenim` recommended)
- Standard library only (`httpclient`, `asyncdispatch`, `json`, …); no nimble package dependencies
- Compile with `-d:ssl` (plus OpenSSL) to talk to HTTPS endpoints
- Tests need nothing else; the generator needs only Python 3's standard library

## インストール / Install

```bash
# まだなければ Nim を導入
curl https://nim-lang.org/choosenim/init.sh -sSf | sh
export PATH=$HOME/.nimble/bin:$PATH

cd sdk/nim
nimble install   # またはそのまま `import tokuly`（src/ を path に追加）
```

```bash
curl https://nim-lang.org/choosenim/init.sh -sSf | sh
export PATH=$HOME/.nimble/bin:$PATH

cd sdk/nim
nimble install   # or just add src/ to your Nim path and `import tokuly`
```

## 使い方 / Usage

```nim
import std/json
import tokuly

let client = newTokulyClient(
  "https://api.tokuly.example",   # 末尾の `/` は自動で除去 / trailing slash trimmed
  accessToken = "token-123",      # または tokenProvider = proc(): string = ...
  clientPlatform = "my-app/1.0", # X-Tokuly-Client として送信 / sent as X-Tokuly-Client
  timeoutMs = 30_000,
)

# 生成 service client + 型ではなく protoJSON(JsonNode) の request/response
# Generated service clients; requests/responses are protoJSON (JsonNode)
let caps = client.authService().getAuthCapabilities()
echo caps["capabilities"]["passkeysAvailable"]

let resp = client.authService().signIn(%* {
  "identifier": "alice",
  "password": "secret",
  "client": {"platform": "PLATFORM_ANDROID", "deviceName": "Pixel 10"},
  "addAccount": false,
})

# server streaming（逐次 / incremental）
client.locationService().watchFriendLocationsStream(%* {}) do (msg: JsonNode):
  echo msg["location"]["userId"]

# async 版 / async variants
import std/asyncdispatch
let caps2 = waitFor client.authService().getAuthCapabilitiesAsync()

# 低レベル escape hatch（service/method 名指定）
# Low-level escape hatch by (service, method) name
let caps3 = client.call("tokuly.identity.v1.AuthService",
  "GetAuthCapabilities", %* {})
```

エラーは必ず例外 `TokulyError` になります（戻り値の error ではありません）。HTTP status、Connect の `code`/`message`/`details`、response header、`x-tokuly-error` の reason、非 JSON ボディの raw text を保持します。

Failures always raise `TokulyError` (never an error return value), preserving the HTTP status, Connect `code`/`message`/`details`, response headers, the `x-tokuly-error` reason, and the raw text of non-JSON bodies.

## ビルド / テスト / 例 / Build / test / example

```bash
cd sdk/nim
nimble test            # オフライン contract テスト（認証情報不要 / no credentials）
nim c examples/basic.nim   # 例のコンパイル確認 / compile-check the example
python3 tools/generate_services.py  # 生成物の再生成 / regenerate (nimble generate)
```

テストは in-process mock（`std/asynchttpserver`）を立て、`sdk/contract/cases.json` の 10 ベクターを本物の Connect framing で再生します。カバレッジテストは `sdk/catalog/rpcs.json` と突き合わせて全 1154 RPC の path/kind/requestType/responseType を検証します（現在 4678 checks が pass）。

The tests boot an in-process mock (`std/asynchttpserver`) replaying the 10 vectors from `sdk/contract/cases.json` with genuine Connect framing. Coverage tests cross-check every one of the 1154 RPCs (path/kind/request/response types) against `sdk/catalog/rpcs.json` (currently 4678 passing checks).

## サポート tier と制約 / Support tier and limitations

- **Tier 2（generated dynamic SDK）** です。Nim 用の保守された protobuf generator/runtime が存在しないため、静的型付き message は提供しません（`any`/untyped object の素通しではなく、descriptor 由来の field table による opt-in validation を備えた dynamic client です）。
- `TokulyClient(validateRequests = true)` または呼び出し毎の `validate = true` で、vendored schema（`src/tokuly/schema_data.json`、`sdk/ir/api.json` から生成・`staticRead` で埋め込み）による request validation が有効になります。未知フィールド・型不一致・不正 base64・未知 enum 名を `TokulyValidationError` で報告します。未知 message は将来の descriptor でも失敗しないよう検証を skip します。
- Transport は Connect **JSON** のみです（Connect binary/proto には未対応）。streaming は HTTP ボディを stdlib が buffer した上で envelope を incremental に decode します（巨大ストリームの一括保持が気になる場合は callback 版を使ってください）。
- 各 RPC は新規コネクションで `Connection: close` を送ります（client 側コネクションプールなし）。`AsyncHttpClient` に timeout がない stdlib 仕様上、async 呼び出しには timeout が適用されません。client/bidi streaming は現 API に存在しないため未実装です（`kind` が増えたら `services.nim` の生成拡張が必要です）。

- **Tier 2 (generated dynamic SDK).** Nim has no maintained protobuf generator/runtime, so there are no statically typed messages. This is not an untyped pass-through: opt-in validation is backed by descriptor-derived field tables.
- `TokulyClient(validateRequests = true)` or per-call `validate = true` enables request validation against the vendored schema (`src/tokuly/schema_data.json`, generated from `sdk/ir/api.json` and embedded via `staticRead`). Unknown fields, type mismatches, bad base64, and unknown enum names raise `TokulyValidationError`. Unknown message types are skipped so newer descriptors never break old clients.
- Transport is Connect **JSON only** (no Connect binary/proto). Streaming decodes envelopes incrementally from the stdlib-buffered HTTP body (use the callback variant for very large streams).
- Each RPC opens a fresh connection with `Connection: close` (no client-side pooling). Timeouts do not apply to async calls (stdlib `AsyncHttpClient` has no timeout). Client/bidi streaming does not exist in the current API surface and is not implemented.

## 再生成 / Regeneration

```bash
cd sdk/nim
python3 tools/generate_services.py   # == nimble generate
```

`sdk/catalog/rpcs.json` と `sdk/ir/api.json` の descriptor SHA-256・service 数（123）・RPC 数（1154）を assert してから `src/tokuly/services.nim` と `src/tokuly/schema_data.json` を書き換えます。生成物は commit 済みで、再実行は冪等です（ハッシュが一致すれば byte-identical）。

The generator asserts the descriptor SHA-256, service count (123), and RPC count (1154) before rewriting `src/tokuly/services.nim` and `src/tokuly/schema_data.json`. Generated files are committed and regeneration is idempotent.

## レイアウト / Layout

```text
sdk/nim/
  tokuly.nimble            # package + `nimble test` / `nimble generate`
  src/tokuly.nim           # re-export
  src/tokuly/client.nim    # 設定 + unary/streaming transport（sync/async）
  src/tokuly/connect.nim   # Connect framing・error parse
  src/tokuly/errors.nim    # TokulyError / TokulyValidationError
  src/tokuly/schema.nim    # descriptor 駆動 validation
  src/tokuly/services.nim  # 生成: 123 service clients + 1154 wrappers + RpcInfo
  src/tokuly/schema_data.json  # 生成: slim schema（staticRead で埋め込み）
  tools/generate_services.py   # 再生成スクリプト（stdlib のみ）
  tests/test_contract.nim  # オフライン contract テスト
  examples/basic.nim       # 最小サンプル
```
