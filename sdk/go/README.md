# Tokuly Go SDK

Tokuly API を Go から呼ぶ SDK です。標準ライブラリだけで Connect RPC JSON を呼び、`proto/tokuly` に定義された全 service / 全 RPC の generated client を提供します。

## 対応範囲

- unary RPC: 全件対応（1150件以上）
- server streaming RPC: Connect JSON frame を読む `Stream` として対応
- 外部 dependency なし
- request/response は protoJSON object ベースです（`map`, struct, `json.RawMessage`）

## 使い方

```go
client, err := tokuly.New(
    "https://tokuly.example/api",
    tokuly.WithAccessToken(token),
    tokuly.WithClientHeader("my-go-app"),
)
if err != nil { panic(err) }

caps, err := client.IdentityV1().AuthService().GetAuthCapabilities(context.Background(), nil)
handle, err := client.IdentityV1().AuthService().CheckHandle(context.Background(), map[string]any{
    "handle": "alice",
})
```

wrapper の形は proto package に合わせています。

```go
client.<Domain>V1().<ServiceName>().<RpcName>(ctx, request)
```

server streaming RPC は `Recv` で読みます。

```go
stream, err := client.GeoV1().LocationService().WatchFriendLocations(ctx, nil)
if err != nil { return err }
defer stream.Close()
for {
    frame, err := stream.Recv()
    if errors.Is(err, io.EOF) { break }
    if err != nil { return err }
    fmt.Println(string(frame))
}
```

低レベル API も使えます。

```go
raw, err := client.Call(ctx, "tokuly.identity.v1.AuthService", "GetAuthCapabilities", nil)
```

## protoJSON

フィールド名は protobuf の snake_case ではなく protoJSON の lowerCamelCase です。例: `passkeys_available` → `passkeysAvailable`。int64 は string、bytes は base64、enum は proto 名です。

## エラー

`*tokuly.Error` に HTTP status、Connect `code` / `message` / `details`、`x-tokuly-error`、raw body を保持します。

## テスト

```bash
cd sdk/go
go test ./...
```

現環境では `go test ./...` が成功することを確認しました。

## generated client の再生成

```bash
python3 sdk/go/scripts/generate_services.py
```

## 制限事項

- protobuf schema からの静的型生成は含みません
- server streaming は未圧縮の Connect JSON frame に対応します
- refresh token rotation は SDK 側では行いません。`WithTokenProvider` で最新 token を返してください
