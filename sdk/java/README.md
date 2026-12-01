# Tokuly Java SDK

Tokuly API を Java 11+ から呼ぶ dependency-free SDK です。Connect RPC JSON を呼び、`proto/tokuly` に定義された全 service / 全 RPC の generated wrapper を提供します。

## 対応範囲

- unary RPC: 全件対応（1150件以上）
- server streaming RPC: Connect JSON frame を読む `ConnectStream` として対応
- 外部 dependency なし
- request/response は protoJSON `Map<String, Object>` ベースです

## 使い方

```java
TokulyClient client = TokulyClient.builder("https://api.tokuly.com")
    .accessToken(System.getenv("TOKULY_ACCESS_TOKEN"))
    .client("my-java-app")
    .build();

Map<String, Object> caps = client.generated()
    .identityV1()
    .authService()
    .getAuthCapabilities(Map.of());
Map<String, Object> handle = client.generated()
    .identityV1()
    .authService()
    .checkHandle(Map.of("handle", "alice"));
```

wrapper の形は proto package に合わせています。

```java
client.generated().<domain>V1().<serviceName>().<rpcName>(request)
```

server streaming RPC は `ConnectStream` です。

```java
try (ConnectStream stream = client.generated()
    .geoV1()
    .locationService()
    .watchFriendLocations(Map.of())) {
  Map<String, Object> frame;
  while ((frame = stream.next()) != null) {
    System.out.println(frame);
  }
}
```

低レベル API も使えます。

```java
client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", Map.of());
```

## protoJSON

フィールド名は protobuf の snake_case ではなく protoJSON の lowerCamelCase です。例: `passkeys_available` → `passkeysAvailable`。

## エラー

`TokulyApiException` に HTTP status、Connect `code` / `message` / `details`、`x-tokuly-error`、raw body を保持します。

## テスト

```bash
cd sdk/java
make test
```

現環境では 10 passed / 0 failed を確認しました。

## generated wrapper の再生成

```bash
python3 sdk/java/scripts/generate_services.py
```

## 制限事項

- protobuf schema からの静的型生成は含みません
- server streaming は未圧縮の Connect JSON frame に対応します
- refresh token rotation は SDK 側では行いません。`tokenProvider` で最新 token を返してください
