# Tokuly R SDK

Tokuly 公開 API のための R クライアントです。`proto/tokuly` に対するクライアントであり、`apps/*` には依存しません。

- API 表面全体 (123 service / 1154 RPC) を生成コードでカバーします。手書きの抜粋ではありません。
- リクエストは Connect JSON (`POST {baseUrl}/{service}/{Method}`) で送ります。
- `sdk/ir/api.json` + `sdk/catalog/rpcs.json` (protobuf `FileDescriptorSet` 由来) から生成したメタデータで、リクエスト body を descriptor 駆動で検証・変換します (lowerCamelCase / enum 名 / int64 文字列 / bytes base64 / Timestamp RFC3339 / oneof)。
- unary と server streaming の両方に対応します。stream は行単位に incremental に decode し、`on_message` コールバックで逐次受け取れます。
- 失敗は `tokuly_error` コンディションとして送出され、HTTP status / Connect `code`・`message`・`details` / response header / `x-tokuly-error` の reason / 非 JSON body の raw text を保持します。

サポート tier: **Tier 2 (generated dynamic SDK)**。R には maintained な protobuf binary runtime が標準でないため、Connect binary ではなく Connect JSON を使います。型付き binary を使う場合は `RProtoBuf` と記述子が必要で、本 SDK の範囲外です (詳細は「制約」)。

## インストール

```r
# 依存: jsonlite (必須), httr2 または httr (実通信時), testthat (テスト時)
install.packages(c("jsonlite", "httr2", "testthat"))

# checkout からインストール
# R CMD INSTALL sdk/r
```

## 使い方

```r
library(tokuly)

client <- tokuly_client(
  base_url = "https://api.tokuly.example",
  access_token = Sys.getenv("TOKULY_ACCESS_TOKEN"),  # または function() ... 
  client_platform = "my-r-app"
)

# 生成済み service wrapper (123 個)
auth <- identity_auth_service(client)
caps <- auth$get_auth_capabilities(list())

# 任意の RPC を直接呼ぶ escape hatch
resp <- tokuly_call(client, "tokuly.identity.v1.AuthService", "CheckHandle",
  body = list(handle = "alice"))  # snake_case / lowerCamelCase の両方OK

# server streaming
locations <- geo_location_service(client)
frames <- locations$watch_friend_locations(list(), on_message = function(m) {
  cat("frame:", m$location$userId, "\n")
})

# エラー
err <- tryCatch(auth$check_handle(list(handle = "rate-limited")),
  error = function(e) e)
if (is_tokuly_error(err)) {
  tokuly_status(err)  # HTTP status
  tokuly_code(err)    # "resource_exhausted" など
  tokuly_reason(err)  # x-tokuly-error の reason
  tokuly_details(err) # Connect details
}
```

`tokuly_services()` で全 service 一覧、`tokuly_service_methods("tokuly.identity.v1.AuthService")` で RPC 一覧が見られます。

## 生成コード

`R/generated_services.R` と `inst/tokuly/ir.json` は生成物で、手編集しません。

```bash
cd sdk/r
python3 tools/generate.py   # sdk/ir + sdk/catalog から再生成 (stdlib のみ)
```

proto 更新時は `python3 sdk/ir/generate.py` で IR/catalog を更新してから上記を実行し、`TOKULY_DESCRIPTOR_SHA` と差分を確認してください。

## テスト

実ネットワーク・認証情報なしで動きます (mock transport を注入)。

```bash
cd sdk/r
python3 tools/smoke_test.py   # R 不要の構造/網羅性チェック
mkdir -p /tmp/Rlib
R CMD INSTALL -l /tmp/Rlib .
R_LIBS=/tmp/Rlib Rscript -e 'library(tokuly); testthat::test_dir("tests/testthat")'
R_LIBS=/tmp/Rlib Rscript examples/basic.R
```

## 対応範囲・制約 (サポート tier: Tier 2)

- 全 1154 RPC (unary 1150 + server streaming 4) を service オブジェクト経由で呼べます。
- `access_token` は固定文字列または provider 関数です。refresh/rotation は SDK の範囲外です。
- `timeout` (秒) を設定できます。stream の cancel はコールバックからの脱出 (`stop`/`break` 的な制御) で行います。
- Connect binary (`application/proto` / `application/connect+proto`) の encode/decode はしません。binary frame を受け取った場合は raw payload を返すか、JSON プロトコルを使うよう明示的にエラーにします。`RProtoBuf` を使う binary 対応は将来の拡張余地として残しています。
- R に maintained な protobuf codegen がないため、request/response は型付き S4/R6 クラスではなく descriptor 検証済みの named list です (Tier 2 として README に明示する例外)。
- `google.protobuf.Timestamp` は `POSIXct` / RFC3339 文字列を受け付け、RFC3339 (`Z`) で送ります。

---

## English

R client for the Tokuly public API. It is a client of `proto/tokuly` and does not depend on `apps/*`.

- The whole API surface (123 services / 1154 RPCs) is covered by generated code, not a hand-picked subset.
- Requests use Connect JSON (`POST {baseUrl}/{service}/{Method}`).
- Request bodies are validated and converted with descriptor-driven metadata generated from `sdk/ir/api.json` + `sdk/catalog/rpcs.json` (both derived from the protobuf `FileDescriptorSet`): lowerCamelCase names, enum names, int64-as-string, bytes-as-base64, RFC3339 Timestamps, oneof rules.
- Both unary and server-streaming RPCs are supported. Streams decode incrementally line by line and can invoke an `on_message` callback per frame.
- Failures are signalled as `tokuly_error` conditions preserving HTTP status, Connect `code`/`message`/`details`, response headers, the `x-tokuly-error` reason and raw text for non-JSON bodies.

Support tier: **Tier 2 (generated dynamic SDK)**. R has no maintained protobuf binary runtime bundled with the language, so this SDK uses Connect JSON rather than Connect binary. Typed binary support would need `RProtoBuf` plus descriptors and is out of scope (see limitations).

## Install

```r
install.packages(c("jsonlite", "httr2", "testthat"))
# R CMD INSTALL sdk/r
```

## Use

```r
library(tokuly)
client <- tokuly_client(
  base_url = "https://api.tokuly.example",
  access_token = Sys.getenv("TOKULY_ACCESS_TOKEN"),
  client_platform = "my-r-app"
)
auth <- identity_auth_service(client)
caps <- auth$get_auth_capabilities(list())
resp <- tokuly_call(client, "tokuly.identity.v1.AuthService", "CheckHandle",
  body = list(handle = "alice"))

locations <- geo_location_service(client)
frames <- locations$watch_friend_locations(list())
```

See `examples/basic.R` for an offline-runnable end-to-end demo.

## Build / test / regenerate

```bash
cd sdk/r
python3 tools/smoke_test.py
mkdir -p /tmp/Rlib
R CMD INSTALL -l /tmp/Rlib .
R_LIBS=/tmp/Rlib Rscript -e 'library(tokuly); testthat::test_dir("tests/testthat")'
python3 tools/generate.py   # regenerate from sdk/ir + sdk/catalog
```

## Coverage and limitations (Tier 2)

- All 1154 RPCs (1150 unary + 4 server-streaming) are callable through service objects.
- `access_token` is a fixed string or provider function; refresh/rotation is out of scope.
- `timeout` (seconds) is configurable. Streaming cancellation is done by escaping from the callback.
- No Connect binary encode/decode; binary frames produce an explicit error pointing at the JSON protocol. Binary support via `RProtoBuf` is left as future work.
- With no maintained protobuf codegen for R, requests/responses are descriptor-validated named lists rather than typed classes (documented Tier 2 exception).
- `google.protobuf.Timestamp` accepts `POSIXct`/RFC3339 and is sent as RFC3339 (`Z`).
