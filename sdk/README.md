# Tokuly SDK 共通方針

このディレクトリには、Tokuly API を外部アプリケーションから使うための言語別 SDK を置きます。各 SDK はアプリ本体 (`apps/*`) や generated protobuf コードへ依存せず、Connect RPC の公開 API に対する小さなクライアントとして実装します。

## MVP の範囲

- Connect RPC の unary JSON API を対象にします。
- streaming RPC、protobuf binary encoding、自動コード生成、OAuth クライアント、リトライ/再送の高度なポリシーは MVP の対象外です。
- 全 SDK が少なくとも `tokuly.identity.v1.AuthService/GetAuthCapabilities` を呼べることを共通の動作確認にします。
- それ以外の convenience method は、proto のスキーマを大きく写しすぎない範囲で言語ごとに追加します。

## API 呼び出しの共通ルール

- リクエストは `POST {baseUrl}/{fully.qualified.Service}/{Method}` です。
- `content-type: application/json` と `connect-protocol-version: 1` を送ります。
- JSON のフィールド名は protobuf の snake_case ではなく protoJSON の lowerCamelCase です。例: `passkeys_available` → `passkeysAvailable`。
- access token が設定されているときは `Authorization: Bearer <token>` を送ります。
- token は固定文字列または token provider で渡せるようにします。MVP では SDK 自身が refresh token rotation を行わず、必要なら provider 側で更新します。
- base URL、timeout、client/platform 名を設定できるようにします。

## エラーの共通ルール

SDK はユーザーが機械的に分岐できるよう、次の情報を失わないでください。

- HTTP status
- Connect error JSON の `code` / `message` / `details`
- `x-tokuly-error` header の machine-readable reason
- JSON でない error body の raw text

Connect error response は通常のレスポンスとして返さず、その言語らしい例外/error として扱います。

## ディレクトリ構成

言語ごとに独立した `sdk/<language>/` を作ります。共通の雛形は次です。

```text
sdk/<language>/
  README.md        # 日本語。install/build/test、最小例、制約を書く
  examples/        # 最小の呼び出し例
  src/ or lib/     # SDK本体。generated protobuf は置かない
  test(s)/         # 実ネットワークを使わない mock-server/unit test
```

必要がない限り root の workspace や CI 設定は変更しません。共通 CI の導入は別 issue で扱います。

## 参照実装

最初の参照実装は TypeScript SDK (`sdk/typescript`) とします。`@tokuly/api` はアプリ内部向けの generated protobuf 依存が強いため、そのまま外部 SDK としては再利用しません。一方で、service 名・method 名・protoJSON の語彙は `@tokuly/api` と同じになるようにします。

## バージョニング

各言語 SDK は `0.x` から始めます。`0.x` の間は言語ごとの API を必要に応じて変更してよいものの、wire protocol とエラー保持ルールはこの文書に合わせます。安定版にするときは公開 API・対応する Tokuly proto revision・minimum language runtime を README に明記します。

## contract test

`sdk/contract/` に言語非依存の test vector と小さな mock server があります。SDK 実装は少なくとも次をテストしてください。

- request path が `{service}/{method}` になる
- Connect JSON の header と bearer token が送られる
- protoJSON lowerCamelCase を保持する
- success body を decode できる
- error の status/code/message/details/reason を保持する
