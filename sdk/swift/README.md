# Tokuly Swift SDK

Tokuly 公開 API のための Swift クライアントです。`proto/tokuly` 由来のコンパイラ検証済みカタログ（`sdk/catalog/rpcs.json`）から生成した、**全 123 サービス / 全 1154 RPC** をカバーする typed client を提供します。`.proto` テキストの正規表現パースは行いません。

A Swift client for the public Tokuly API. It exposes a generated client covering **all 123 services / all 1154 RPCs** from the compiler-validated catalog (`sdk/catalog/rpcs.json`). No regex parsing of `.proto` text is used anywhere.

## 要件 / Requirements

- Swift 5.9+ / Xcode 15+（`async`/`await`、`AsyncThrowingStream` 使用）
- macOS 13+ / iOS 16+（Linux の swift-corelibs-foundation でも動作するよう `FoundationNetworking` ガード付き）
- 依存ライブラリなし（`Foundation` + `URLSession` のみ）。`Package.swift` のみで完結します。
- No third-party dependencies (`Foundation` + `URLSession` only).

## インストール / Install

```swift
// Package.swift
dependencies: [
    .package(url: "<this-repo-url>", branch: "swift-sdk"), // またはローカルパス
],
targets: [
    .target(name: "MyApp", dependencies: [
        .product(name: "Tokuly", package: "swift-sdk"),
    ]),
]
```

## ビルド / Build

```bash
cd sdk/swift
swift build
```

## 使い方 / Usage

```swift
import Tokuly

let client = TokulyClient(
    baseURL: "https://api.tokuly.example",
    accessToken: ProcessInfo.processInfo.environment["TOKULY_ACCESS_TOKEN"],
    clientPlatform: "my-swift-app/1.0"
)

// 生成済みサービス別クライアント（全123サービス）
let caps = try await client.authService.getAuthCapabilities().value
print(caps["capabilities"]?["passkeysAvailable"] as Any)

// 任意のサービスへのエスケープハッチ
let result = try await client
    .service(named: "tokuly.search.v1.SearchService")
    .call("Search", request: ["query": "tokuly"])
print(result.value)

// サーバーストリーミング（到着順に逐次 yield、バッファリングしない）
for try await message in client.locationService.watchFriendLocations() {
    print(message["location"]?["userId"] as Any)
}
```

トークンは固定文字列のほか、リクエストごとに呼び出されるクロージャでも渡せます（SDK 自体は refresh-token rotation を行いません）:

```swift
let client = TokulyClient(
    baseURL: "https://api.tokuly.example",
    accessTokenProvider: { try await MyKeychain.currentToken() }
)
```

リクエスト本文・応答は protoJSON（lowerCamelCase、`int64` は文字列、`bytes` は base64、`Timestamp` は RFC 3339、enum は名前）のまま透過的に送受信されます。`TokulyValue`（`.bool` / `.number` / `.string` / `.array` / `.object` / `.null`）が型の曖昧さを吸収し、`"3600"` が `3600` に強制変換されることはありません。

エラーは例外（`TokulyError`）として送出され、以下がすべて保持されます:

- HTTP ステータス（`httpStatus`）
- Connect の `code` / `message` / `details`
- 応答ヘッダ（`headers`、小文字キー）
- `x-tokuly-error` の機械可読 reason（`tokulyReason`）
- JSON でないゲートウェイエラーの本文（`rawBody`）

## テスト / Test

認証情報なし・ローカルのみで実行できます（`URLProtocol` スタブ + ローカル mock サーバ）:

```bash
cd sdk/swift
swift test                                  # XCTest（macOS/Xcode または Swift toolchain）
python3 Tests/contract_check.py             # toolchain不要の契約チェッカー
```

`Tests/contract_check.py` は次を検証します（全41項目）:

1. 生成コードがカタログの 123 サービス / 1154 RPC（unary 1150 + server-streaming 4）を漏れなく含み、Connect パス・種別・記述子 SHA-256 が一致すること
2. `Scripts/generate_services.py` の再実行がバイト同一であること（再現性）
3. `sdk/contract/cases.json` 相当の mock サーバに対する wire 振る舞い（パス、Connect ヘッダ、bearer、lowerCamelCase、nested/enum/repeated/int64/bytes/Timestamp/oneof、Connect エラー、非 JSON エラー、ストリーミング data/end/error フレーム）
4. ソースの静的検査（エラー保持、逐次ストリーミング）

## 例 / Example

```bash
TOKULY_BASE_URL=https://api.tokuly.example TOKULY_ACCESS_TOKEN=... swift run HelloTokuly
```

`Examples/HelloTokuly/main.swift` を参照（unary + 汎用クライアント + ストリーミングの最小例）。

## サポート tier と制約 / Support tier and limitations

- **Transport tier: 完全 RPC カバレッジの動的 SDK** — 123 サービス / 1154 RPC のすべてが、サービス別の生成クライアント（unary は `async`、server-streaming は `AsyncThrowingStream`）または汎用クライアントから呼び出せます。unary と server-streaming をサポートし、Connect JSON（protoJSON）を使用します。Connect binary（proto）は未対応です。
- **メッセージ型は動的（Tier 2 相当）** — リクエスト/応答ペイロードは `ProtoJSONObject`（`[String: TokulyValue]`）で受け渡しします。3006 メッセージに対する `swift-protobuf` 静的生成型は、この checkout でのコード生成が現実的でないため未同梱です。Tier 1 化の手順は `Scripts/generate-protos.sh`（buf + `protoc-gen-swift`）に記載しており、生成後は同じ transport 上で型付きメッセージに置き換え可能です。
- `.proto` テキストの直接パースは一切行いません。唯一の情報源は `sdk/catalog/rpcs.json` / `sdk/ir/api.json`（`FileDescriptorSet` 由来）です。生成物はコミット済みで、`python3 Scripts/generate_services.py` で再現可能に再生成できます。
- `client/bidi streaming` は proto 側に存在しないため未実装です。`TokulyMethodKind` の拡張点として予約しています。
- Swift toolchain のない環境では `swift build` / `swift test` は実行できません。その場合は `python3 Tests/contract_check.py` が契約検証の代替手段です（`AGENT_RESULT.md` 参照）。

## English summary

- Zero-dependency Swift Package (Foundation + URLSession), Swift 5.9+, macOS 13+/iOS 16+ (Linux-guarded).
- Generated clients for **all 123 services / 1154 RPCs** (1150 unary `async`, 4 server-streaming `AsyncThrowingStream`), plus a generic `service(named:)` escape hatch.
- Connect JSON (protoJSON) transport; lowerCamelCase, int64-as-string, base64 bytes, RFC 3339 timestamps, and enum names pass through losslessly via `TokulyValue`.
- Errors throw `TokulyError` preserving HTTP status, Connect code/message/details, headers, `x-tokuly-error`, and non-JSON raw bodies.
- Message payloads are dynamic (`ProtoJSONObject`); static `swift-protobuf` types are the documented Tier-1 upgrade (`Scripts/generate-protos.sh`), not bundled.
- Run `swift test`, or `python3 Tests/contract_check.py` where no toolchain exists.
