# Tokuly Python SDK

Tokuly API を Python から呼ぶ SDK です。標準ライブラリだけで Connect RPC JSON を呼び、`proto/tokuly` に定義された全 service / 全 RPC の generated wrapper を提供します。

## 対応範囲

- unary RPC: 全件対応（1150件以上）
- server streaming RPC: Connect JSON frame を decode する iterator として対応
- 追加依存なし（`urllib` / `json` / `typing`）
- request/response は protoJSON object (`dict`) ベースです

## 使い方

```python
from tokuly import Client

client = Client(
    base_url="https://api.tokuly.com",
    access_token=os.environ["TOKULY_ACCESS_TOKEN"],
    client="my-python-app",
)

caps = client.tokuly.identity.v1.auth_service.get_auth_capabilities({})
handle = client.tokuly.identity.v1.auth_service.check_handle({"handle": "alice"})
print(caps, handle)
```

wrapper の形は proto package に合わせた snake_case です。

```python
client.tokuly.<domain>.v1.<service_name>.<rpc_name>(request)
```

server streaming RPC は iterator です。

```python
for frame in client.tokuly.geo.v1.location_service.watch_friend_locations({}):
    print(frame)
```

低レベル API も使えます。

```python
client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
```

## protoJSON

フィールド名は protobuf の snake_case ではなく protoJSON の lowerCamelCase です。例: `passkeys_available` → `passkeysAvailable`。SDK は渡した dict を変換せず、そのまま送ります。

## エラー

`TokulyError` に HTTP status、Connect `code` / `message` / `details`、`x-tokuly-error`、raw body を保持します。

## テスト

```bash
cd sdk/python
PYTHONPATH=. python3 -m unittest discover -s tests -v
```

現環境では 9 tests passed を確認しました。

## generated wrapper の再生成

```bash
python3 sdk/python/scripts/generate_services.py
```

## 制限事項

- protobuf schema からの静的型生成は含みません
- server streaming は未圧縮の Connect JSON frame に対応します
- refresh token rotation は SDK 側では行いません。`token_provider` で最新 token を返してください
