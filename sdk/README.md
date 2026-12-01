# Tokuly SDK 共通方針

このディレクトリには、Tokuly API を外部アプリケーションから使うための言語別 SDK を置きます。各 SDK はアプリ本体 (`apps/*`) には依存せず、Connect RPC の公開 API に対するクライアントとして実装します。

## API coverage

SDK は一部の代表的な RPC だけでなく、`proto/tokuly` に定義された API surface 全体を対象にします。

- `sdk/catalog/rpcs.json` を proto から生成し、全 service / 全 RPC の唯一のカタログとして使います。
- 各 SDK はカタログにあるすべての unary RPC を、低レベル API の escape hatch だけでなく、言語らしい service/method API から呼べるようにします。
- method wrapper はカタログから生成します。1150件以上ある RPCを手書きで拾いません。
- server streaming RPC もカタログで抜け漏れなく管理します。言語の stream API でサポートするのが理想ですが、未対応の場合は呼び出し時に明示的な unsupported error を返し、存在自体を隠しません。
- protobuf binary encoding、自動 refresh token rotation、複雑な retry policy は共通必須ではありません。

## API 呼び出しの共通ルール

- リクエストは `POST {baseUrl}/{fully.qualified.Service}/{Method}` です。
- `content-type: application/json` と `connect-protocol-version: 1` を送ります。
- JSON のフィールド名は protobuf の snake_case ではなく protoJSON の lowerCamelCase です。例: `passkeys_available` → `passkeysAvailable`。
- access token が設定されているときは `Authorization: Bearer <token>` を送ります。
- token は固定文字列または token provider で渡せるようにします。MVP では SDK 自身が refresh token rotation を行わず、必要なら provider 側で更新します。
- base URL、timeout、client/platform 名を設定できるようにします。

## 型の方針

SDK は proto 定義を一次情報源にした generated protobuf type を使います。`any` / `map` / untyped object の wrapper だけで全RPCを呼べる状態は wire coverage の下書きとしては使えますが、公開SDKの完成形ではありません。

- 言語の標準的な protobuf generator（または maintained wrapper）を使い、request/response message を型付きで公開します。
- service 単位の client API は generated service descriptor/type から作り、service名・method名の手書き文字列をユーザーに求めません。
- protobuf generator が事実上存在しない言語だけ、例外として protoJSON object API を許可します。その場合も README に「型付きではない例外」と明記します。
- wire format は Connect JSON から始めてよいですが、message の validation/default/oneof/field名変換は generated protobuf schema の情報に従います。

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
  examples/        # 呼び出し例
  src/ or lib/     # SDK本体
  generated/       # カタログや protobuf から生成したコード（必要な場合）
  test(s)/         # 実ネットワークを使わない mock-server/unit test
```

必要がない限り root の workspace や CI 設定は変更しません。共通 CI の導入は別 issue で扱います。

## 参照実装

最初の参照実装は TypeScript SDK (`sdk/typescript`) とします。TypeScript では generated protobuf 情報を使った型付けを優先し、他言語では各言語の protobuf エコシステムに合わせます。transport・error の意味論は言語間で揃えます。

## バージョニング

各言語 SDK は `0.x` から始めます。`0.x` の間は言語ごとの API を必要に応じて変更してよいものの、wire protocol、全RPC coverage、エラー保持ルールはこの文書に合わせます。安定版にするときは公開 API・対応する Tokuly proto revision・minimum language runtime を README に明記します。

## contract test

`sdk/contract/` に言語非依存の test vector と小さな mock server があります。SDK 実装は少なくとも次をテストしてください。

- request path が `{service}/{method}` になる
- Connect JSON の header と bearer token が送られる
- protoJSON lowerCamelCase を保持する
- success body を decode できる
- error の status/code/message/details/reason を保持する
- generated wrapper が catalog の全 unary RPC をカバーする
