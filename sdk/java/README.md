# Tokuly Java SDK

Tokuly API の型付き Java SDK です。Connect プロトコル上で動作し、protoc 生成の protobuf 型とサービス単位の型付きクライアントを提供します。対象 issue: #1273。

- **API カバレッジ**: 123 サービス / 1154 RPC（unary 1150 件 + server-streaming 4 件）をすべて生成カバー
- **生成型**: `protoc` 生成の protobuf メッセージ型（`tokuly.*` パッケージ）をそのまま公開
- **トランスポート**: Connect binary（`application/proto`）既定、Connect JSON（protoJSON・lowerCamelCase）切替可。ストリーミングは `application/connect+proto` / `+json` のエンベロープを逐次デコード
- **エラー保持**: HTTP ステータス、Connect `code` / `message` / `details`、レスポンスメタデータ、`x-tokuly-error` リーズン、非 JSON ゲートウェイエラーの raw text を `TokulyApiException` に保持
- **サポート tier**: Tier 1（typed protobuf SDK）。Java 17+、`java.net.http` のみで追加トランスポート依存なし

## 必要条件

- Java 17 以上（`javac` / `java`）
- 依存 jar（ビルド時に Maven Central から取得、または Maven が解決）:
  - `com.google.protobuf:protobuf-java:4.29.3`
  - `com.google.protobuf:protobuf-java-util:4.29.3`
  - `com.google.code.gson:gson:2.11.0`
  - テストのみ: `junit:junit:4.13.2`、`org.hamcrest:hamcrest-core:1.3`

## インストール / ビルド / テスト

Maven が使える環境:

```bash
cd sdk/java
# 生成コードが大きいため javac にヒープを与えてください
export MAVEN_OPTS="-Xmx4g"
mvn package
```

Maven がない環境（`javac` / `java` のみ）では同梱の `build.sh` が依存取得→コンパイル→テスト→example 実行まで行います:

```bash
cd sdk/java
./build.sh
```

テストはインメモリのモック HTTP サーバ（`src/test/java/dev/tokuly/sdk/`）に対して実行され、実際の Tokuly 認証情報は不要です。

## 使い方

```java
import dev.tokuly.sdk.TokulyClient;
import dev.tokuly.sdk.TokulyClientOptions;
import dev.tokuly.sdk.TokulyStream;
import dev.tokuly.sdk.client.identity.v1.AuthServiceClient;
import tokuly.identity.v1.Identity;

TokulyClient client = TokulyClientOptions.baseUrl("https://api.tokuly.example")
        .accessToken("token")              // または .accessTokenProvider(() -> ...)
        .clientPlatform("my-app/1.0")
        .buildClient();

// 同期 unary
AuthServiceClient auth = new AuthServiceClient(client);
Identity.AuthResponse res = auth.signIn(
        Identity.SignInRequest.newBuilder().setIdentifier("alice").build());

// 非同期 unary
auth.signInAsync(req).thenAccept(r -> System.out.println(r.getSessionId()));

// server-streaming（逐次デコード・for-each 可）
LocationServiceClient geo = new LocationServiceClient(client);
try (TokulyStream<Geo.WatchFriendLocationsResponse> s =
        geo.watchFriendLocations(Geo.WatchFriendLocationsRequest.getDefaultInstance())) {
    for (Geo.WatchFriendLocationsResponse msg : s) {
        System.out.println(msg.getLocation().getUserId());
    }
}
```

低レベル escape hatch（protoJSON 文字列のまま呼ぶ）:

```java
String json = client.invokeJson("/tokuly.identity.v1.AuthService/GetAuthCapabilities", "{}");
```

エラー処理:

```java
try {
    auth.checkHandle(Identity.CheckHandleRequest.newBuilder().setHandle("alice").build());
} catch (TokulyApiException e) {
    e.getHttpStatus();   // 429
    e.getCode();         // ConnectCode.RESOURCE_EXHAUSTED
    e.getCodeName();     // "resource_exhausted"
    e.getDetailsJson();  // details の protoJSON（Any）を文字列で保持
    e.getTokulyReason(); // x-tokuly-error（例: "RATE_LIMITED"）
    e.getRawBody();      // 非 JSON ゲートウェイエラー時の本文
}
```

最小 example は `examples/Example.java`（オフライン実行可。引数に baseUrl と token を渡すとライブ呼び出し）。

## 再生成

生成物（`tokuly.*` メッセージ型 29 ファイル、`build.buf.validate`、サービス クライアント 123 件、`ServiceRegistry`）はコミット済みです。再生成手順:

```bash
# protoc 29.x を用意（https://github.com/protocolbuffers/protobuf/releases）
python3 tools/generate.py --protoc /path/to/protoc --wkt-include /path/to/include
```

生成器の一次情報はコンパイラ検証済みの `sdk/ir/descriptors.bin`（FileDescriptorSet）であり、`.proto` テキストの正規表現パースは行いません。生成時に `sdk/ir/api.json` / `sdk/catalog/rpcs.json` との件数ドリフト（123 サービス / 1154 RPC）も検証します。`tools/thirdparty/buf/validate/validate.proto` の由来は `tools/THIRDPARTY.md` を参照してください。

## サポート tier と制約

- Tier 1（typed）: 生成 protobuf 型、型付きサービスクライアント、unary + server-streaming、Connect binary/JSON に対応。
- 現時点で client-streaming / bidi-streaming RPC は proto 側に存在しません（将来 IR の `kind` 拡張で対応）。
- `details` は `google.protobuf.Any` の protoJSON を文字列で保持します（型付き `Any` への復元は行いません）。
- SDK 自体は refresh-token ローテーションを行いません。`accessTokenProvider` で呼び出し側が供給してください。
- リトライ／サーキットブレーカは含みません。呼び出し側で実装してください。
