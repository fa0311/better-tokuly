# Tokuly Ruby SDK

Tokuly API を呼ぶための小さな Ruby クライアントです。Connect RPC の unary プロトコルを
JSON で話します。Ruby 3.0 以上で、実行時の gem 依存はありません (`net/http`, `json`,
`uri` のみ)。protobuf の生成コードや大きなスキーマは含みません。

## インストール

このリポジトリから使う場合:

```ruby
# Gemfile
gem "tokuly", path: "sdk/ruby"
```

gem を作る場合:

```sh
cd sdk/ruby
gem build tokuly.gemspec
gem install ./tokuly-0.1.0.gem
```

## テスト

```sh
cd sdk/ruby
ruby -Ilib -Itest test/client_test.rb
```

テストは `127.0.0.1` のモックサーバーだけを使い、外部ネットワークには接続しません。
minitest は Ruby に同梱されています。実行結果は [`TESTS.md`](TESTS.md) にあります。

## 使い方

```ruby
require "tokuly"

client = Tokuly::Client.new(
  base_url: "https://tokuly.example.com", # API のパス前置きを含めてもよい
  access_token: ENV.fetch("TOKULY_ACCESS_TOKEN"),
  timeout: 15,
  client: "my-app/1.0"                     # x-tokuly-client
)

capabilities = client.auth.get_auth_capabilities
capabilities.passkeys_available?

handle = client.auth.check_handle("tokuly")
handle.available? # => true / false
handle.reason     # => "TAKEN" など (空なら利用可)
```

アクセストークンが短命な場合は、リクエストごとに呼ばれる provider を渡せます。

```ruby
client = Tokuly::Client.new(
  base_url: "https://tokuly.example.com",
  token_provider: -> { MyTokenStore.access_token }
)
```

便利メソッドにない RPC は low-level の `call` で呼びます。第 1 引数は完全修飾
サービス名、第 2 引数はメソッド名、第 3 引数は protoJSON のリクエストです。

```ruby
response = client.call(
  "tokuly.identity.v1.AuthService",
  "CheckHandle",
  { "handle" => "tokuly" }
)
```

`POST {base_url}/{service}/{method}` を送り、`content-type: application/json` と
`connect-protocol-version: 1`、トークンがあれば `Authorization: Bearer <token>` を
付けます。ストリーミングは対象外です。

## protoJSON のフィールド名

リクエストとレスポンスは protoJSON です。フィールド名は proto の snake_case ではなく
lowerCamelCase (`passkeys_available` ではなく `passkeysAvailable`) です。enum は文字列
(`"TAKEN"`)、int64 は文字列、Timestamp は RFC 3339 の文字列で表されます。SDK はキーを
変換しないため、`call` には proto 定義どおりの JSON 名をそのまま渡してください。空の
メッセージは `{}` です。`auth.get_auth_capabilities` などの便利メソッドは、この変換を
内部で行います。

## エラー

- `Tokuly::Error`: API が返したエラー。`status`, `code`, `message`, `details`,
  `reason`, `body` と `to_h` を持ちます。
  - `code` は Connect のコード (`not_found`, `unauthenticated` など)。
  - `reason` は `x-tokuly-error` ヘッダーの機械可読な理由 (`HANDLE_TAKEN` など)。
  - `details` は Connect のエラー詳細 (あれば)。
- `Tokuly::TransportError`: HTTP 応答を受け取れなかった場合 (接続拒否、タイムアウト、
  TLS 失敗など)。元の例外は `cause` です。

```ruby
begin
  client.auth.check_handle("tokuly")
rescue Tokuly::Error => e
  warn "#{e.status} #{e.code} #{e.reason}: #{e.message}"
end
```

## 設定

| キー | 説明 |
| --- | --- |
| `base_url` | 必須。`http` / `https` の絶対 URL。パス前置きは保持される。 |
| `access_token` | 送る bearer トークン。 |
| `token_provider` | `#call` でトークン (String または nil) を返す。`access_token` とは併用不可。 |
| `timeout` | open/read/write のタイムアウト秒 (既定 15)。 |
| `client` | `x-tokuly-client` の値 (既定 `ruby`)。 |
| `headers` | 追加のリクエストヘッダー。 |

## 範囲

この MVP が扱うのは unary の JSON リクエスト/レスポンスだけです。ストリーミング、
生成型、自動リトライ、トークン更新、Cookie、WebAuthn、バイナリ/ファイル転送は含みません。
`RefreshToken` などの RPC 自体は `call` で呼べます。
