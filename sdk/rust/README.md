# Tokuly Rust SDK

Tokuly API を Rust から呼ぶ非同期 SDK です。Connect RPC JSON を呼び、`proto/tokuly` に定義された全 service / 全 RPC の generated wrapper を提供します。

## 対応範囲

- unary RPC: 全件対応（1150件以上）
- server streaming RPC: Connect JSON frame を読む `ConnectStream` として対応
- request/response は protoJSON `serde_json::Value` ベースです

## 使い方

```rust
use serde_json::json;
use tokuly_sdk::Client;

let client = Client::builder()
    .base_url("https://api.tokuly.com")
    .access_token(std::env::var("TOKULY_ACCESS_TOKEN")?)
    .client_name("my-rust-app")
    .build()?;

let caps = client
    .identity_v1()
    .auth_service()
    .get_auth_capabilities(json!({}))
    .await?;
let handle = client
    .identity_v1()
    .auth_service()
    .check_handle(json!({ "handle": "alice" }))
    .await?;
```

wrapper の形は proto package に合わせた snake_case です。

```rust
client.<domain>_v1().<service_name>().<rpc_name>(request).await
```

server streaming RPC は `ConnectStream` です。

```rust
let mut stream = client
    .geo_v1()
    .location_service()
    .watch_friend_locations(json!({}))
    .await?;
while let Some(frame) = stream.next_message().await? {
    println!("{frame}");
}
```

低レベル API も使えます。

```rust
client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", json!({})).await?;
```

## protoJSON

フィールド名は protobuf の snake_case ではなく protoJSON の lowerCamelCase です。例: `passkeys_available` → `passkeysAvailable`。

## エラー

`Error::Api` に HTTP status、Connect `code` / `message` / `details`、`x-tokuly-error` の reason を保持します。

## テスト

```bash
cd sdk/rust
cargo test
```

現環境では 6 tests / 0 failures を確認しました。

## generated wrapper の再生成

```bash
python3 sdk/rust/scripts/generate_services.py
```

## 制限事項

- protobuf schema からの静的型生成は含みません
- server streaming は未圧縮の Connect JSON frame に対応します
- refresh token rotation は SDK 側では行いません。`token_provider` で最新 token を返してください
