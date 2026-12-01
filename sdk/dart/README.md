# Tokuly Dart SDK（日本語）

Tokuly API を Dart / Flutter から使うためのクライアント SDK です。Connect プロトコル
（unary + server streaming、binary / JSON）で、123 サービス・1154 RPC の全体を
型付き protobuf メッセージで呼び出せます。

This package also ships an [English README](#english) below.

## 要件

- Dart SDK `^3.0.0`（開発確認: 3.14.2）
- 依存: `http`, `protobuf`, `fixnum`, `meta`（`dart pub get` で解決）
- Tokuly の認証情報は不要です。テストは同梱のインメモリ mock サーバで完結します。

## インストール

`pubspec.yaml` に追加します（ローカルパス参照の例）。

```yaml
dependencies:
  tokuly:
    path: sdk/dart
```

取得:

```bash
cd sdk/dart
dart pub get
```

## 使い方

```dart
import 'package:tokuly/src/proto/tokuly/identity/v1/identity.pb.dart' as identity_pb;
import 'package:tokuly/tokuly.dart';

Future<void> main() async {
  final client = TokulyClient(
    baseUrl: 'https://api.tokuly.com',
    accessToken: 'tok_...', // または accessTokenProvider: () async => token
    clientPlatform: 'my-app/1.0.0',
  );
  try {
    final response = await client.authService.checkHandle(
      identity_pb.CheckHandleRequest(handle: 'alice'),
    );
    print('available: ${response.available}');

    await for (final update in client.locationService.watchFriendLocations(
      geo_pb.WatchFriendLocationsRequest(),
    )) {
      print(update);
    }
  } on TokulyApiException catch (e) {
    // HTTP status / Connect code / message / details / metadata /
    // x-tokuly-error を保持します。
    print('code=${e.codeName} reason=${e.reason} message=${e.message}');
  } finally {
    client.close();
  }
}
```

サービスの一覧は `client.services`（descriptor のレジストリ）、型付きクライアントは
`client.<service>` getter（例: `client.authService`、`client.liveClipService`）で
取得します。全 123 サービスが `lib/src/generated/*.g.dart` に生成済みです。

主なオプション（`TokulyClientOptions`）:

| 項目 | 内容 |
| --- | --- |
| `baseUrl` | API のベース URL（必須） |
| `accessToken` / `accessTokenProvider` | 固定トークンまたはリクエスト毎の provider。`Authorization: Bearer` で送信 |
| `timeout` | 既定の per-call タイムアウト（既定 30 秒） |
| `clientPlatform` | `x-tokuly-client` ヘッダ |
| `headers` | 毎回付与する追加ヘッダ |
| `useBinaryFormat` | `true`（既定）で Connect binary、`false` で Connect JSON（protoJSON） |

ストリーミングは `Stream` を incremental に decode します。購読の cancel で
消費を止められます。`Stream.timeout()` で deadline を付けてください。

## 生成コードと再現性

protobuf メッセージ型（`lib/src/proto/**.pb.dart`）は `buf generate` で、
サービスラッパー（`lib/src/generated/*.g.dart`）は `tool/generate_services.py` で
生成し、どちらも commit しています。`.proto` テキストの regex 解析はしていません。

```bash
# リポジトリルートから実行
export PATH="$PATH:$HOME/.pub-cache/bin"   # protoc-gen-dart
buf generate --template sdk/dart/buf.gen.yaml
python3 sdk/dart/tool/generate_services.py
git diff --stat   # descriptor 更新時のみ差分が出るはず
```

`tool/generate_services.py` は `sdk/catalog/rpcs.json` と `sdk/ir/api.json` の
descriptor SHA が一致しないと失敗します。

## ビルド / テスト / 例

```bash
cd sdk/dart
dart pub get
dart analyze lib test tool example
dart test
dart run example/main.dart                      # オフライン表示のみ
dart run example/main.dart --base-url <url> --token <token>  # 実送信
```

テストは `sdk/contract/cases.json` の 10 ベクターを Dart 製 mock サーバで再現し、
binary / JSON の両モードで実行します（認証情報不要）。カバレッジテストは生成
レジストリと `sdk/catalog/rpcs.json` の完全一致（123 サービス / 1154 RPC /
server streaming 4 件）と、全サービスの factory 構築を検証します。

参考実装（connect-node 製 mock）との相互運用は、Node 22 が使える環境で次で
確認できます（コミット済みテストには含めません）。

```bash
# 別ターミナル: cd sdk/contract && tsx -e "...startContractServer({port: 28399})..."
dart run tool/verify_against_reference.dart --base-url http://127.0.0.1:28399 --mode json
```

## サポート tier と制約

- **Tier 1（typed protobuf SDK）**: 生成 protobuf 型、型付きサービスクライアント、
  unary + server streaming、Connect binary/JSON の完全対応です。
- Connect エラーは `TokulyApiException` に集約します。`details` は decode 済み
  JSON（`{type, value, debug}`）のまま保持します。`google.protobuf.Any` の型
  レジストリ解決（全 3006 message の動的 decode）は行いません。
- client/bidi streaming は現行 API に存在しないため未対応です（IR の `kind` が
  拡張されたら transport に追加します）。
- `package:protobuf` の旧来 `writeToJson`/`fromJson`（タグ番号キー）はワイヤに
  出しません。JSON モードは必ず proto3 JSON（lowerCamelCase）です。
- `timeout` は unary のみ適用されます。stream の deadline は利用側で
  `Stream.timeout()` を使ってください。

## English

A typed Dart/Flutter client for the Tokuly API over the Connect protocol
(unary + server streaming, binary and JSON framings). It covers the whole API
surface — 123 services / 1154 RPCs at generation time — with generated
protobuf message types and per-service typed clients.

Requirements: Dart SDK `^3.0.0` (verified with 3.14.2); dependencies
`http`, `protobuf`, `fixnum`, `meta`, resolved with `dart pub get`.

Install by adding the package to your `pubspec.yaml` (local path shown
above), then `dart pub get`. Construct `TokulyClient(baseUrl: ...,
accessToken: ...)` and use `client.<service>.<method>(typedRequest)`.
Failures throw `TokulyApiException`, which preserves the HTTP status, Connect
`code`/`message`/`details`, response metadata, `x-tokuly-error` (`reason`),
and raw non-JSON bodies (`rawBody`).

Generated protobuf sources live under `lib/src/proto/` (via `buf generate`)
and typed service clients under `lib/src/generated/` (via
`tool/generate_services.py`); both are committed and reproducible from the
compiler-validated descriptors — `.proto` text is never parsed with regexes.
Run `dart analyze lib test tool example` and `dart test` (no credentials or
network needed: contract vectors from `sdk/contract/cases.json` run against
an in-process mock in both binary and JSON modes). See the Japanese section
for the full option table and tier notes: this is a Tier 1 typed SDK; error
`details` are kept as decoded JSON without `Any` registry resolution;
client/bidi streaming is not present in the current API and therefore not
implemented.
