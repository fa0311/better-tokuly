# Tokuly Rust SDK

Tokuly API のための型付き Rust SDK (Tier 1) です。Connect プロトコル (unary + server-streaming)
で `proto/tokuly` の API 全体 (123 services / 1154 RPCs) を呼び出せます。

This is the typed Rust SDK (Tier 1) for the Tokuly API. It calls the whole
`proto/tokuly` surface (123 services / 1154 RPCs) over the Connect protocol
(unary + server-streaming).

- リクエスト/レスポンス型: `prost` で生成したメッセージ型 (`gen/tokuly/...`)
- サービスクライアント: 全 RPC の型付き async メソッド (`gen/services.rs`)
- トランスポート: Connect binary が既定、Connect JSON は切替式
- エラー: `TokulyError` に HTTP status / Connect code・message・details /
  レスポンスメタデータ / `x-tokuly-error` / 非 JSON ボディを保持

## 必要条件 / Requirements

- Rust 1.82+ (`cargo --version` で確認; 開発は 1.99 で検証)
- ビルド時の crates.io アクセス (依存クレート取得用)
- 生成コードの再生成にのみ Python 3 + `protobuf` パッケージが必要

## 使い方 / Usage

`Cargo.toml` に追加します (0.x の間は path または git 指定を推奨):

```toml
[dependencies]
tokuly-sdk = { path = "../sdk/rust" }
tokio = { version = "1", features = ["rt-multi-thread", "macros"] }
futures-util = "0.3"
```

```rust
use tokuly::{TokulyClient, gen::tokuly::identity::v1::GetAuthCapabilitiesRequest};

#[tokio::main]
async fn main() -> Result<(), tokuly::TokulyError> {
    let client = TokulyClient::builder("https://api.tokuly.com")
        .access_token("tok_...")            // 固定トークン / static token
        // .access_token_provider(|| std::env::var("TOKULY_TOKEN").ok())
        .client_platform("my-app/1.0")     // x-tokuly-client ヘッダー
        .build()?;

    // Unary RPC (型付き / typed)
    let response = client
        .auth_service()
        .get_auth_capabilities(GetAuthCapabilitiesRequest {})
        .await?;
    println!("{:?}", response.capabilities);

    // Server-streaming RPC (メッセージを逐次受信 / incremental stream)
    let mut stream = client
        .location_service()
        .watch_friend_locations(
            tokuly::gen::tokuly::geo::v1::WatchFriendLocationsRequest {},
        )
        .await?;
    while let Some(message) = futures_util::StreamExt::next(&mut stream).await {
        println!("{:?}", message?); // 最後の Err が end-frame のエラー
    }
    Ok(())
}
```

エラーの扱い:

```rust
match client.auth_service().check_handle(request).await {
    Ok(response) => println!("available: {}", response.available),
    Err(error) => {
        eprintln!("code={} http={:?} reason={:?}",
            error.code, error.http_status, error.tokuly_reason);
        eprintln!("details={:?} raw={:?}", error.details, error.raw_body);
    }
}
```

低レベル API として `call_unary` / `call_streaming` (サービス名・メソッド名指定)
と `call_unary_json` (protoJSON の動的呼び出し) もあります。型付きクライアントを
推奨します。

## ビルド / テスト / 例

```sh
cargo build            # ライブラリのビルド
cargo test             # 単体 + contract テスト (資格情報不要、ローカル完結)
cargo run --example basic  # 最小サンプル (TOKULY_BASE_URL/TOKULY_ACCESS_TOKEN)
cargo clippy --all-targets # Lint (警告ゼロを維持)
cargo fmt --check      # フォーマット検査
```

テストは `sdk/contract/cases.json` の全 10 ベクターを axum 製モックサーバで
検証します: パス、Connect ヘッダー、Bearer トークン、lowerCamelCase、
nested/enum/repeated/int64/bytes/Timestamp/oneof、成功デコード、
code・message・details・reason の保持、非 JSON エラー、ストリームの
data/end/error フレーム。外部の Tokuly 資格情報は不要です。

## サポート tier と制約 / Support tier and limitations

- **Tier 1 (typed protobuf SDK)**: 生成 prost 型 + 型付きサービスクライアント +
  unary/streaming + Connect binary/JSON。`any` ラッパーだけの SDK ではありません。
- 対応 RPC: カタログ 1154 件すべて (unary 1150 + server-streaming 4)。
  現時点で client/bidi streaming RPC は API に存在しません (IR の `kind` 拡張で対応予定)。
- `use_binary_format(false)` で Connect JSON トランスポートに切替可能
  (デバッグ・軽量ランタイム向け)。ストリーミングは `connect+proto` / `connect+json`。
- 自動 refresh-token rotation は行いません。`access_token_provider` で
  呼び出し毎のトークン解決が可能です。
- proto3 の暗黙 presence フィールドは、既定値がワイヤ上で省略されます
  (Connect/proto3 仕様通り)。明示的に既定値を送る必要がある場合は
  `optional` フィールドとして定義されたものを使ってください。
- Rust の予約語と衝突するフィールド名は `r#type` のように raw identifier 化し、
  `self` (`r#self` が使えないため) のみ `self_` に改名しています。ワイヤ互換性に
  影響はありません (JSON 変換は descriptor 駆動です)。
- 未知の Connect code は `ConnectCode::Unrecognized` に原文のまま保持されます。

## 再生成 / Regeneration

生成物 (`src/gen/*.rs`, `src/gen/descriptors.bin`) はコミット済みです。
proto 更新時は次を実行し、差分と descriptor hash を確認します:

```sh
python3 codegen/generate.py   # sdk/rust から実行
```

入力は `sdk/ir/descriptors.bin` (compiler-validated FileDescriptorSet) で、
`.proto` の正規表現パースは行いません。サービス索引は `sdk/catalog/rpcs.json`
と突合し、123 services / 1154 RPCs / hash 一致を assert します。

## English

Add the crate, build a `TokulyClient` with `TokulyClient::builder(base_url)`,
and call typed per-service clients such as `client.auth_service()`. Binary
Connect framing is the default; pass `.use_binary_format(false)` for Connect
JSON. Failures surface as `TokulyError` preserving HTTP status, Connect
`code`/`message`/`details`, response metadata, the `x-tokuly-error` reason and
non-JSON bodies. Streaming calls return a `ResponseStream` that yields each
message incrementally; a Connect end-frame error arrives as the final `Err`.
See the Japanese section above for test, regeneration and limitation notes;
commands are identical.
