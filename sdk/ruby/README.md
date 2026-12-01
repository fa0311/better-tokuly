# Tokuly Ruby SDK

Tokuly API のための Tier 1 型付き Ruby クライアントです。`proto/tokuly` 由来のコンパイラ検証済み descriptor set（`sdk/ir/descriptors.bin`）から `google-protobuf` の型付きメッセージクラスを構築し、Connect プロトコル（unary + server-streaming）で通信します。`.proto` テキストの正規表現パースは行いません。

Tier 1 typed Ruby client for the Tokuly API. Typed message classes from the compiler-validated descriptor set (`sdk/ir/descriptors.bin`) via `google-protobuf`, speaking the Connect protocol (unary + server-streaming). No regex parsing of `.proto` text.

- Services: **123** / RPCs: **1154**（unary 1150 件 + server-streaming 4 件）をすべて生成カバー
- Full coverage: **123 services / 1154 RPCs** (1150 unary + 4 server-streaming), all generated

## 必要条件 / Requirements

- Ruby >= 3.0（開発環境 3.0.2 で検証 / verified on 3.0.2）
- `google-protobuf` gem >= 3.24, < 5（3.25.1 と 4.30.2 で検証 / tested with both）
- Transport は標準ライブラリのみ（`net/http`）。テストは `minitest` + `webrick`（標準添付）を使用
- Transport uses stdlib only (`net/http`); tests use bundled `minitest` + `webrick`

## インストール / Install

```bash
gem install google-protobuf
```

gemspec から読む場合 / From the gemspec:

```bash
gem build tokuly.gemspec
gem install ./tokuly-0.1.0.gem
```

開発用 / For development (no bundler needed):

```bash
gem install google-protobuf rake minitest
rake test
```

## 使い方 / Usage

```ruby
require "tokuly"

client = Tokuly::Client.new(
  base_url: "https://api.tokuly.example",
  access_token: ENV["TOKULY_ACCESS_TOKEN"], # または -> { refresher.call } / or a zero-arity provider
  client_platform: "my-app/1.2.3",          # x-tokuly-client ヘッダ / header
  timeout: 30,                               # read timeout (秒 / seconds)
  use_binary_format: true                    # false で Connect JSON (protoJSON)
)

# 型付き service client / Typed service client
auth = client.service("tokuly.identity.v1.AuthService")
res = auth.sign_in(
  identifier: "alice",
  password: "secret",
  client: { platform: :PLATFORM_ANDROID, device_name: "Pixel 10" }
)
puts res.access_token        # 型付きレスポンス / typed response message
puts res.session_id

# Hash（snake_case / lowerCamelCase どちらも可）や生成済みメッセージも可
# Hashes (snake_case or lowerCamelCase keys) or message instances also work
auth.get_auth_capabilities({})
client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})

# Server streaming: Enumerator（逐次デコード / incremental decode）
client.service("tokuly.geo.v1.LocationService")
      .watch_friend_locations({})
      .each { |msg| puts msg.location.user_id }

# 抜けるときは block 形を推奨 / block form is recommended for early exit
svc.watch_friend_locations({}) { |msg| break if msg.location.user_id == "user-1" }
```

### エラー / Errors

Connect エラーは例外として送出され、wire 情報が保持されます / Connect errors are raised with wire info preserved:

```ruby
begin
  auth.check_handle(handle: "taken")
rescue Tokuly::ConnectError => e
  e.http_status # => 429
  e.code        # => "resource_exhausted" (Connect code, snake_case)
  e.message     # => raw server message
  e.details     # => Array of Hash (e.g. google.protobuf.StringValue)
  e.headers     # => 下小文字化した response headers / downcased response headers
  e.reason      # => x-tokuly-error の値 / value of x-tokuly-error
  e.raw_body    # => 非 JSON gateway 応答の生 body / raw body for non-JSON errors
  e.to_s        # => "message (http_status=..., code=..., reason=...)"
end
```

`Tokuly::TransportError` は接続・タイムアウト失敗用です（`cause` に元の例外）。
`Tokuly::TransportError` wraps connection/timeout failures (original in `cause`).

### フィールド規則 / Field conventions

- リクエストは `型付きメッセージ | Hash | キーワード引数`。Hash キーは snake_case / lowerCamelCase の両対応（ネスト含む）
- Requests accept a typed message, a Hash, or kwargs; Hash keys may be snake_case or lowerCamelCase, including nested messages
- enum は `Symbol`/`String`/`Integer`、int64 は `Integer`（送受信とも protoJSON 文字列表現に適合）、bytes はバイナリ String、Timestamp は `Time`/`DateTime`/`Integer`/`String`(RFC3339)/`Timestamp` を受付
- Enums accept Symbols/Strings/Integers; int64 accepts Integer; bytes accept binary Strings; Timestamps accept Time/DateTime/Integer/RFC3339 String
- 値の検証・oneof・デフォルトは protobuf schema に従います
- Validation, oneofs and defaults follow the protobuf schema

### Binary / JSON

- 既定は Connect binary（`application/proto`、streaming は `application/connect+proto`）
- `use_binary_format: false` で Connect JSON（lowerCamelCase の protoJSON）
- Default is Connect binary; pass `use_binary_format: false` for Connect JSON (lowerCamelCase protoJSON)

## テスト / Tests

実認証情報は不要です。`sdk/contract/cases.json` の全 10 ベクターを、binary モードと JSON モードの両方でインポセス mock（`test/support/contract_mock.rb`、正規の Connect framing を話します）に対して実行します。

No credentials needed. All 10 vectors from `sdk/contract/cases.json` run in both binary and JSON modes against an in-process mock speaking real Connect framing.

```bash
rake test
# または / or:
ruby -Ilib -Itest test/contract_test.rb
ruby -Ilib -Itest test/coverage_test.rb   # 123 services / 1154 RPCs の完全性
ruby -Ilib -Itest test/transport_test.rb  # envelope / error / coercion の unit test
```

## 例 / Example

```bash
ruby -Ilib examples/basic.rb   # mock に対して unary + streaming + error を実演 / offline demo
```

## 再生成 / Regeneration

生成コードは commit 対象で、手書き修正を入れません。proto 更新時は次の順で再生成します。

Generated code is committed and never hand-edited. After proto changes:

```bash
python3 ../ir/generate.py          # まず IR/catalog を再生成 / regenerate IR + catalog first
ruby codegen/generate.rb          # lib/tokuly/generated/ を再生成 / regenerate Ruby clients
rake test                         # 42 tests / 6287 assertions
```

`codegen/generate.rb` は `sdk/catalog/rpcs.json` のみを読み（`.proto` 非依存）、service 別ファイル 123 件 + `services_registry.rb` + `metadata.rb` を出力し、`sdk/ir/descriptors.bin` を sha256 検証の上で vendoring します。再実行は byte-identical です。

`codegen/generate.rb` reads only `sdk/catalog/rpcs.json`, emits 123 per-service files plus the registry/metadata, and vendors `sdk/ir/descriptors.bin` after sha256 verification. Re-runs are byte-identical.

## サポート範囲と制約 / Support tier and limitations

- **Tier 1（typed）**: `google-protobuf` の実メッセージクラス + 型付き service client + unary/streaming + Connect binary/JSON。`any` ラッパー中心の動的 SDK ではありません。
- **Tier 1 (typed)**: real `google-protobuf` message classes, typed service clients, unary + streaming, Connect binary/JSON.
- 同期（blocking）I/O のみ。async/eventmachine 対応は含みません。Streaming はチャンク到着ごとに逐次デコードします（完了まで buffer しません）。
- Synchronous blocking I/O only; streaming decodes incrementally (never buffers the whole stream).
- Client-streaming / bidi-streaming は現行 proto（4 件とも server-streaming）に存在しないため未実装。将来 IR の `kind` 拡張に追従します。
- No client/bidi streaming exists in the current protos (all 4 non-unary RPCs are server-streaming); the IR `kind` field will guide future extension.
- 初回ロード時に約 3000 のメッセージクラスを具体化します（生成済み `_pb.rb` と同等、1 回限り・高速）。`generated_pool` を共有するため、`grpc` gem 等と同居させる場合は先に require した側の登録が優先されます。
- The ~3000 message classes are materialized once at first use (same as generated `_pb.rb` files). The shared `generated_pool` means registrations from `grpc` etc. loaded first take precedence.
- `message`/`headers`/`timeout` という名前の proto フィールドは現在存在しないため、per-call オプション（`headers:`/`timeout:`）との衝突はありません。将来追加された場合は Hash/メッセージ形式を使ってください。
- No proto field is currently named `headers` or `timeout`, so per-call options never collide; use Hash/message form if such fields ever appear.
