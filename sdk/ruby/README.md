# Tokuly Ruby SDK

Tokuly API を Ruby から呼ぶ SDK です。標準ライブラリ (`net/http`, `json`) で Connect RPC JSON を呼び、`proto/tokuly` に定義された全 service / 全 RPC の generated wrapper を提供します。

## 対応範囲

- unary RPC: 全件対応（1150件以上）
- server streaming RPC: Connect JSON frame を decode する `Enumerator` として対応
- 外部 gem 依存なし
- request/response は protoJSON object (`Hash`) ベースです

## 使い方

```ruby
require "tokuly"

client = Tokuly::Client.new(
  base_url: "https://api.tokuly.com",
  access_token: ENV["TOKULY_ACCESS_TOKEN"],
  client: "my-ruby-app"
)

caps = client.tokuly.identity.v1.auth_service.get_auth_capabilities({})
handle = client.tokuly.identity.v1.auth_service.check_handle({ "handle" => "alice" })
```

wrapper の形は proto package に合わせた snake_case です。

```ruby
client.tokuly.<domain>.v1.<service_name>.<rpc_name>(request)
```

server streaming RPC は `Enumerator` です。

```ruby
client.tokuly.geo.v1.location_service.watch_friend_locations({}).each do |frame|
  p frame
end
```

低レベル API も使えます。

```ruby
client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
```

## protoJSON

フィールド名は protobuf の snake_case ではなく protoJSON の lowerCamelCase です。例: `passkeys_available` → `passkeysAvailable`。SDK は渡した Hash を変換せず、そのまま送ります。

## エラー

`Tokuly::Error` に HTTP status、Connect `code` / `details`、`x-tokuly-error` の reason、raw body を保持します。

## テスト

```bash
cd sdk/ruby
ruby -w -Ilib -Itest test/client_test.rb
```

現環境では 15 runs / 1214 assertions / 0 failures を確認しました。

## generated wrapper の再生成

```bash
python3 sdk/ruby/scripts/generate_services.py
```

## 制限事項

- protobuf schema からの静的型生成は含みません
- server streaming は未圧縮の Connect JSON frame に対応します
- refresh token rotation は SDK 側では行いません。`token_provider` で最新 token を返してください
