# Tokuly SDK (Rust)

Tokuly API を Connect RPC の unary JSON で呼ぶ、小さな非同期クライアントです。`proto/` の生成コードは使わず、必要なメッセージだけを `serde_json::Value` と型付きの便利メソッドで扱います。

## 導入・ビルド・テスト

```sh
cd sdk/rust
cargo build
cargo test
cargo fmt --check
```

`cargo test` はローカルの `TcpListener` モックサーバーを使い、実際のネットワークにはアクセスしません。`cargo run --example basic` で最小例を実行できます。

## 最小例

```rust,no_run
use tokuly_sdk::Client;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = Client::builder()
        .base_url("http://localhost:8080")
        .access_token(std::env::var("TOKULY_ACCESS_TOKEN")?)
        .client_name("rust-app")
        .build()?;

    let capabilities = client.get_auth_capabilities().await?;
    println!("passkeys available: {}", capabilities.passkeys_available);
    Ok(())
}
```

トークンを自動更新する場合は、静的な `access_token` の代わりに `token_provider` を使います。プロバイダはリクエストごとに呼ばれ、`None` を返すと `Authorization` ヘッダーを送りません。

```rust,ignore
let client = Client::builder()
    .base_url("http://localhost:8080")
    .token_provider(|| std::env::var("TOKULY_ACCESS_TOKEN").ok())
    .timeout(std::time::Duration::from_secs(5))
    .build()?;
```

`client_name` は `x-tokuly-client` ヘッダーとして送られます。省略した場合は送られません。

## 低レベル API

すべての unary RPC は `Client::call(service, method, request)` で呼べます。サービス名は proto の完全修飾名、メソッド名は RPC 名です。

```rust,ignore
use serde_json::json;
use tokuly_sdk::{Client, AUTH_SERVICE};

let response = client
    .call(AUTH_SERVICE, "CheckHandle", json!({ "handle": "nakasyou" }))
    .await?;
let available = response["available"].as_bool().unwrap_or(false);
```

リクエストには `json!(...)` の `serde_json::Value` か `serde_json::Map` を渡します。protoJSON のフィールド名は lowerCamelCase です。`passkeys_available` は `passkeysAvailable`、`page_request` は `pageRequest` と書きます。`get_auth_capabilities` と `check_handle` はこの変換を内部で行います。

エラーは `Error::Api(ApiError)` として、HTTP ステータス、Connect の `code` / `message` / `details`、`x-tokuly-error` ヘッダーの `reason` をそのまま保持します。`Error::Transport` はタイムアウトを含む HTTP エラー、`Error::Decode` は成功レスポンスの JSON 不正です。

```rust,ignore
match client.check_handle("taken").await {
    Ok(result) => println!("available: {}", result.available),
    Err(tokuly_sdk::Error::Api(error)) => println!("{}: {:?}", error.reason.unwrap_or_default(), error.details),
    Err(error) => eprintln!("{error}"),
}
```

## 範囲外

MVP なので、ストリーミング RPC、protobuf バイナリ、生成型、リフレッシュトークンの自動更新、リトライは未対応です。トークン更新は `token_provider` 側で行ってください。
