# Tokuly SDK for Lua

Tokuly API の最小限の Lua クライアントです。Connect RPC の unary JSON を
HTTP POST で呼び出します。ストリーミング、protobuf バイナリ、コード生成は
対象外です。

## 必要環境

- Lua 5.3 以上（Lua 5.4 でも動作する想定）
- HTTP 通信には [LuaSocket](https://lunarmodules.github.io/luasocket/)
- HTTPS を使う場合は [LuaSec](https://github.com/lunarmodules/luasec)

Lua の標準ライブラリには HTTP クライアントと JSON がないため、HTTP だけ
LuaSocket に依存します。JSON はこの SDK 内の小さな実装
(`tokuly/json.lua`) を使うので、`cjson` は不要です。

```sh
luarocks install luasocket
luarocks install luasec   # https:// を使う場合のみ
```

## インストール

LuaRocks には未公開です。このリポジトリの `sdk/lua` を `package.path` に
追加して使います。

```lua
package.path = "/path/to/sdk/lua/?.lua;/path/to/sdk/lua/?/init.lua;" .. package.path
local tokuly = require("tokuly")
```

ビルド手順はありません。

## テスト

テストはモック transport を使うため、実ネットワークと LuaSocket は不要です。

```sh
lua sdk/lua/tests/run.lua
```

Lua 本体が入っていない環境では、TeX Live 同梱の Lua 5.3 でも実行できます。

```sh
texlua sdk/lua/tests/run.lua
```

この環境では `lua` / `luarocks` が未インストールだったため、`texlua`
(Lua 5.3) で 14 テストを実行し、すべて成功しました。LuaSocket/LuaSec を
使う実際の HTTP 送信部分は、この環境に両モジュールが無いため未実行です。
モック transport に対するリクエスト生成・レスポンス処理・エラー保持は
テスト済みです。

## 最小例

```lua
package.path = "/path/to/sdk/lua/?.lua;/path/to/sdk/lua/?/init.lua;" .. package.path

local tokuly = require("tokuly")

local client = tokuly.new({
  base_url = "http://localhost:8081",       -- 末尾の /api なども可
  access_token = os.getenv("TOKULY_ACCESS_TOKEN"), -- 無ければ Authorization を送らない
  timeout = 10,                             -- 秒
  client = "desktop",                       -- x-tokuly-client
})

local capabilities, err = client:get_auth_capabilities()
if not capabilities then
  io.stderr:write(tostring(err), "\n")
  if err and err.tokuly_error then
    io.stderr:write("reason: ", err.tokuly_error, "\n")
  end
  os.exit(1)
end

print("passkeys available:", capabilities.passkeys_available)
```

実行可能な例は `examples/get_auth_capabilities.lua` にあります。

```sh
TOKULY_BASE_URL=http://localhost:8081 \
  texlua sdk/lua/examples/get_auth_capabilities.lua
```

## API

### `tokuly.new(options)`

| オプション | 型 | 説明 |
| --- | --- | --- |
| `base_url` / `baseUrl` | string | 必須。`http://` または `https://` で始まる API の origin。パス接頭辞も可（例: `https://example.test/api`）。 |
| `access_token` | string? | `Authorization: Bearer <token>` に使うトークン。 |
| `token_provider` | function? / table? | 呼び出しごとにトークンを返す関数。`function(client) -> token`、または `get_access_token` メソッドを持つ table。設定時は `access_token` より優先。`nil` を返すと Authorization を送らない。 |
| `timeout` | number? | transport に渡すタイムアウト秒。既定値は 30。 |
| `client` | string? | `x-tokuly-client` の値。既定値は `"lua"`。`"web"` はサーバー側で refresh token が Cookie になるため、この SDK では通常使いません。 |
| `headers` | table? | 追加ヘッダー。 |
| `transport` | function? / table? | テストや独自 HTTP 実装用。`function(request) -> response, error`、または `request` メソッドを持つ table。 |

`client:set_access_token(token)` と `client:set_token_provider(provider)` で
後から差し替えられます。

### `client:call(service, method, request, options)`

低レベル API です。完全修飾サービス名とメソッド名を指定します。

```lua
local result, err = client:call(
  "tokuly.identity.v1.AuthService",
  "CheckHandle",
  { handle = "alice" },
  { timeout = 5, headers = { ["accept-language"] = "ja" } }
)
```

- リクエスト先: `{base_url}/{service}/{method}`
- メソッド: `POST`
- ヘッダー: `content-type: application/json`,
  `connect-protocol-version: 1`, `accept: application/json`
- `request` が `nil` の場合は `{}` を送信
- 戻り値: 成功時はデコード済みの値と `nil`、失敗時は `nil` とエラー

### 便利メソッド

```lua
local capabilities, err = client:get_auth_capabilities()
-- capabilities = { passkeys_available = true|false }

local handle, err = client:check_handle("alice")
-- handle = { available = true|false, normalized = "...", reason = "..." }
```

これらは大きな生成スキーマを持たず、必要なフィールドだけを Lua らしい
snake_case で返します。それ以外の RPC は `client:call` を使ってください。

## エラー

失敗時は `nil, err` を返します。`err` は `tokuly.APIError` で、以下の値を
保持します。

| フィールド | 説明 |
| --- | --- |
| `status` | HTTP ステータス（例: `409`）。transport 自体の失敗時は nil。 |
| `code` | Connect エラーコード（例: `already_exists`）。HTTP エラー本文が JSON でない場合は nil。 |
| `message` | Connect のメッセージ。無い場合は `HTTP <status>`。 |
| `details` | Connect の `details` 配列（そのまま）。 |
| `tokuly_error` | `x-tokuly-error` ヘッダーの値（例: `HANDLE_TAKEN`）。 |
| `retry_after` | `retry-after` ヘッダー（あれば）。 |
| `headers` | レスポンスヘッダー。 |
| `body` | 生のレスポンス本文。 |
| `path` | 呼び出した URL。 |
| `transport` | transport 自体の失敗なら `true`。 |

HTTP エラーで本文が JSON でない場合も、`status` と `body` は失いません。
transport が接続できない場合は `code = "unavailable"`、`transport = true`
になります。

## protoJSON とフィールド名

リクエストのキーは **protoJSON の lowerCamelCase 名をそのまま** 書きます。
`snake_case` への変換や推測は行いません。

```lua
client:call("tokuly.identity.v1.AuthService", "SignIn", {
  identifier = "alice@example.test",
  password = "password123",
  client = {
    deviceName = "Pixel 10",   -- device_name ではない
    appVersion = "1.0.0",
  },
  addAccount = false,
})
```

レスポンスも lowerCamelCase のままです。

```lua
local value = client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
-- value.capabilities.passkeysAvailable
```

JSON の扱い:

- 未設定のフィールドは `nil`（テーブルに存在しない）。
- 明示的な `null` は `tokuly.json.null` という sentinel になります。
- 空の Lua テーブルは `{}` として送られます。空配列を送る場合は
  `tokuly.json.array({})` を使います。
- `int64` は protoJSON の仕様どおり文字列、enum は名前文字列として扱います。
  この SDK は変換しません。
- オブジェクトのキーは文字列のみです。配列とオブジェクトが混在した
  テーブルはエラーになります。

## スコープと制限

- unary RPC のみ。server streaming / client streaming / bidi は未対応です。
- JSON エンコーディングのみ。protobuf バイナリは未対応です。
- 生成された型やスキーマ検証はありません。`client:call` に渡すテーブルは
  呼び出し側が proto に合わせます。
- アクセストークンの自動更新、リトライ、refresh token の Cookie 管理は
  ありません。必要な場合は `set_access_token` / `token_provider` を
  呼び出し側で実装してください。
- `x-tokuly-client: web` の Cookie ベースの refresh は対象外です。
- エラーは例外ではなく `nil, err` で返します。
- TLS の証明書検証などは LuaSec / LuaSocket の設定に従います。

## 開発メモ

- モジュール: `tokuly/init.lua`, `tokuly/client.lua`, `tokuly/json.lua`,
  `tokuly/http.lua`, `tokuly/error.lua`
- テスト: `tests/run.lua`, `tests/client_test.lua`, `tests/runner.lua`
- テスト用 transport は `transport = function(request) ... end` で注入します。
  実ネットワークを使わず、URL・ヘッダー・本文・レスポンス処理を検証できます。
