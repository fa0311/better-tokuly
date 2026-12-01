# Tokuly SDK for Java

Tokuly の API を Java から呼ぶための小さな SDK です。依存ライブラリはありません（JSON の読み書きも SDK 内に含みます）。

- Connect RPC の unary JSON を `POST {baseUrl}/{service}/{method}` で呼びます
- `content-type: application/json`、`connect-protocol-version: 1`、`Authorization: Bearer …` を送ります
- 生の JSON をそのまま扱う低レベル API と、`GetAuthCapabilities` / `CheckHandle` の型付きメソッド
- エラー時は HTTP status、Connect の `code` / `message` / `details`、`x-tokuly-error` を保持します
- ストリーミングは対象外です（unary のみ）

## 必要環境

- JDK 11 以上（`java.net.http.HttpClient` を使用）
- ビルドに Maven / Gradle は不要です。`javac` と `java` だけで動きます

## 導入

公開済みの Maven アーティファクトはありません。このディレクトリの `src/main/java` を
自分のプロジェクトに含めるか、下記でビルドした `build/classes` をクラスパスに追加してください。

```sh
javac -cp /path/to/sdk/java/build/classes -d out MyApp.java
```

## ビルドとテスト

`sdk/java` で実行します。

```sh
cd sdk/java

# 本体をコンパイル
javac --release 11 -Xlint:all -d build/classes $(find src/main/java -name '*.java')

# テストをコンパイルして実行（モックサーバーのみ、実ネットワーク不要）
javac --release 11 -Xlint:all -cp build/classes -d build/test-classes $(find src/test/java -name '*.java')
java -cp build/classes:build/test-classes dev.tokuly.sdk.TokulyClientTest

# サンプルのコンパイル
javac --release 11 -Xlint:all -cp build/classes -d build/example-classes examples/GetAuthCapabilities.java
```

`make build` / `make test` / `make example` / `make clean` でも同じことができます。

### テスト結果

このリポジトリの環境（OpenJDK 17.0.20.1、`--release 11` でコンパイル）で 2026-12-01 に実行し、
`TokulyClientTest` の 8 テストがすべて成功しています。テストは `com.sun.net.httpserver` による
ループバックのモックサーバーだけを使い、外部ネットワークには接続しません。

```text
PASS GetAuthCapabilities sends path, headers, body and decodes the reply
PASS CheckHandle uses checkHandle and the base URL's path prefix
PASS low-level call passes protoJSON lowerCamelCase through
PASS Connect errors keep status, code, message, details and x-tokuly-error
PASS a non-JSON gateway error keeps the HTTP status
PASS invalid success JSON becomes an IOException
PASS the token provider is asked on every call
PASS a blank token sends no Authorization header

8 passed, 0 failed
```

## 最小例

```java
import dev.tokuly.sdk.AuthCapabilities;
import dev.tokuly.sdk.TokulyClient;

TokulyClient client = TokulyClient.builder("https://tokuly.example")
    .accessToken(System.getenv("TOKULY_ACCESS_TOKEN")) // 不要なら省略可
    .build();

AuthCapabilities capabilities = client.getAuthCapabilities();
System.out.println(capabilities.passkeysAvailable());
```

`examples/GetAuthCapabilities.java` も参照してください。`TOKULY_BASE_URL` と
`TOKULY_ACCESS_TOKEN` を読んで `GetAuthCapabilities` と `CheckHandle` を呼びます。

```sh
TOKULY_BASE_URL=http://localhost:8080 \
  java -cp build/classes:build/example-classes dev.tokuly.sdk.examples.GetAuthCapabilities
```

## 低レベル API

生成コードを持たないため、任意の RPC は service 名・method 名・JSON 相当の値で呼べます。
戻り値は `Map<String, Object>`（オブジェクト）、配列は `List<Object>`、数値は `Long` / `Double` です。

```java
import java.util.LinkedHashMap;
import java.util.Map;
import dev.tokuly.sdk.TokulyClient;

Map<String, Object> clientInfo = new LinkedHashMap<>();
clientInfo.put("platform", "PLATFORM_ANDROID");
clientInfo.put("deviceName", "Pixel 10");

Map<String, Object> request = new LinkedHashMap<>();
request.put("identifier", "alice");
request.put("password", "…");
request.put("client", clientInfo);

Map<String, Object> response = client.call(
    "tokuly.identity.v1.AuthService", "SignIn", request);

Map<String, Object> auth = (Map<String, Object>) response.get("auth");
```

`call(service, method)` は空のリクエスト `{}` を送ります。`null` を渡した場合も `{}` になります。

## protoJSON のフィールド名

Tokuly の API は protobuf の JSON 表現（protoJSON）を使います。フィールド名は
**proto の snake_case ではなく lowerCamelCase** です。

- `device_name` → `deviceName`
- `totp_code` → `totpCode`
- `mfa_required` → `mfaRequired`
- `access_token` → `accessToken`

SDK はキーを変換しません。低レベル API に渡す `Map` のキーは、そのまま lowerCamelCase で
書いてください。型付きメソッド（`getAuthCapabilities()` / `checkHandle()`）はこの変換を内部で
行います。

protoJSON のその他の表現もサーバーとそのままやり取りします（この SDK は変換しません）。

- `int64` / `uint64` は文字列（例: `"1234567890123456789"`）
- `enum` は列挙名の文字列（例: `"PLATFORM_ANDROID"`）
- `google.protobuf.Timestamp` は RFC 3339 の文字列（例: `"2026-12-01T09:00:00Z"`）
- `bytes` は base64 の文字列
- 未設定フィールドは省略されます

## 設定

```java
TokulyClient client = TokulyClient.builder("https://tokuly.example")
    .accessToken("…")                          // 固定トークン
    // または、呼び出しごとにトークンを返す（更新処理に向く）
    // .tokenProvider(() -> tokenStore.current())
    .timeout(Duration.ofSeconds(30))           // リクエスト全体（既定 30 秒）
    .connectTimeout(Duration.ofSeconds(10))    // 接続（既定 10 秒）
    .client("my-app")                          // x-tokuly-client（既定 tokuly-java）
    .header("x-request-id", "…")               // 追加ヘッダー（任意）
    .build();
```

- base URL は `https://host` でも `https://host/api` のようなパス付きでも構いません（末尾の `/` は無視）
- `tokenProvider` は呼び出しごとに評価されます。`null` や空文字を返すと `Authorization` を送りません
- `client("web")` はブラウザ用の特別な値です。ネイティブアプリやサーバーからは既定のままで構いません
- `TokulyClient` は不変で、スレッド間で共有できます

## エラー

HTTP status が 2xx 以外、または Connect のエラー応答は `TokulyApiException`（`IOException` の派生）になります。

```java
try {
  client.checkHandle("alice");
} catch (TokulyApiException e) {
  e.httpStatus();     // 例: 429
  e.connectCode();    // 例: "resource_exhausted"（Connect の code。無ければ null）
  e.serverMessage();  // サーバーの英語メッセージ（ログ用）
  e.reason();         // x-tokuly-error の値。例: "RATE_LIMITED"
  e.details();        // Connect の details（JSON のまま）
  e.responseHeaders();// レスポンスヘッダー
  e.rawBody();        // 生のボディ（デバッグ用）
  e.hasConnectCode("resource_exhausted");
  e.hasReason("RATE_LIMITED");
}
```

- `x-tokuly-error` は header と trailer の両方に付き、連結されて `"RATE_LIMITED, RATE_LIMITED"` の
  ようになることがあるため、最初の値を `reason()` として返します（生の値は `responseHeaders()` に残ります）
- HTML を返すゲートウェイなど JSON でないエラーでも、HTTP status と `rawBody()` は失いません
- 2xx なのに JSON として壊れている応答は `IOException` になります（API エラーとは区別）

## 対応範囲（MVP の制限）

- unary のみ。server streaming / client streaming / bidi は対象外
- `.proto` からのコード生成はしません。型付きメソッドは `GetAuthCapabilities` と `CheckHandle` だけです。
  それ以外は低レベル `call` と `Map` で扱います
- 自動トークン更新、リトライ、ページネーション、インターセプターはありません。必要な場合は
  `tokenProvider` とアプリ側の処理で行ってください
- `int64`、enum、Timestamp、bytes などを Java の型へ変換するヘルパーはありません（protoJSON のまま）
- Connect の圧縮、`connect-timeout-ms` などのプロトコル拡張は未対応です
- 例外は checked です。`call` は `IOException` / `InterruptedException` を投げます

## ファイル構成

```text
sdk/java/
  Makefile
  README.md
  examples/GetAuthCapabilities.java
  src/main/java/dev/tokuly/sdk/
    TokulyClient.java       # クライアント本体と builder
    TokulyApiException.java # エラー保持
    TokenProvider.java      # トークン供給
    AuthCapabilities.java   # GetAuthCapabilities の型
    CheckHandleResult.java  # CheckHandle の型
    Json.java               # 最小の JSON 読み書き（内部用）
  src/test/java/dev/tokuly/sdk/TokulyClientTest.java
```
