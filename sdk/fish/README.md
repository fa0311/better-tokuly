# Tokuly Fish SDK (MVP)

Tokuly API を fish shell から呼ぶための小さな Connect RPC unary JSON クライアントです。生成コードは使わず、`curl` と `python3` だけに依存します。

## 必要なもの

- fish 3.x
- curl
- python3

## 使い方

```fish
source sdk/fish/lib/tokuly.fish

set response (tokuly_auth_get_auth_capabilities \
  --base-url "http://127.0.0.1:8080" \
  --access-token "$TOKULY_ACCESS_TOKEN" \
  --client-platform web)

printf '%s\n' $response
```

低レベル API では service・method・JSON body を直接渡せます。

```fish
tokuly_call tokuly.identity.v1.AuthService GetAuthCapabilities '{}' \
  --base-url http://127.0.0.1:8080 \
  --access-token "$TOKULY_ACCESS_TOKEN"
```

`tokuly_request` は `tokuly_call` の alias です。access token は `--access-token`、環境変数 `TOKULY_ACCESS_TOKEN`、またはコマンドを評価する `--access-token-provider` / `TOKULY_ACCESS_TOKEN_PROVIDER` で渡せます。

## Convenience methods

- `tokuly_auth_get_auth_capabilities` — `tokuly.identity.v1.AuthService/GetAuthCapabilities`
- `tokuly_auth_check_handle --handle NAME` — `AuthService/CheckHandle`
- `tokuly_auth_request_password_reset --email EMAIL` — `AuthService/RequestPasswordReset`

## protoJSON

この SDK は request body を受け取った JSON のまま送ります。protobuf の snake_case ではなく protoJSON の lowerCamelCase を使ってください。例: `passkeys_available` ではなく `passkeysAvailable`。

## エラー

HTTP error は非 zero status を返し、JSON error を stderr に出して `TOKULY_LAST_ERROR` にも保存します。JSON には HTTP status、Connect error の `code` / `message` / `details`、`x-tokuly-error` の値、JSON でない body の raw text が含まれます。

## テスト

実ネットワークには接続しない Python mock server を使います。

```bash
fish sdk/fish/test/test_tokuly.fish
```

現環境では 6 tests passed を確認しました。

## 制約

- streaming RPC は対象外です
- protobuf binary encoding は対象外です
- refresh token rotation は SDK 側では行いません
- 生成された protobuf 型は含みません
