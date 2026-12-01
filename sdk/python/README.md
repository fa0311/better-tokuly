# Tokuly Python SDK (MVP)

Tokuly API を呼び出すための、依存の少ない Python クライアントです。
Connect RPC の unary JSON (HTTP POST) を標準ライブラリ (`urllib`) のみで扱います。

## インストール / ビルド

外部依存はありません。Python 3.10 以上を推奨します。

```bash
cd sdk/python
# インストール不要。PYTHONPATH に sdk/python を追加して利用します。
PYTHONPATH=sdk/python python examples/basic.py
```

パッケージとして配布する場合は、`sdk/python` をそのまま配置してください
(ビルド成果物は生成しません)。

## テスト

```bash
cd sdk/python
python3 -m unittest discover -s tests -v
```

ネットワークは使用しません (ローカルのモック HTTP サーバーを使用)。

## 最小例

```python
from tokuly import Client

client = Client(
    base_url="http://localhost:8080",
    access_token="YOUR_ACCESS_TOKEN",
    client="python",
)

# 低レベル呼び出し: service, method, JSON リクエスト
caps = client.call(
    "tokuly.identity.v1.AuthService", "GetAuthCapabilities", {}
)
print(caps)

# 型付き補助メソッド
print(client.get_auth_capabilities().passkeys_available)
print(client.check_handle("tokuly"))
```

## 設定項目

- `base_url`: API のベース URL
- `access_token` または `token_provider`: 静的トークン / 呼び出しごとにトークンを返す関数
- `timeout`: タイムアウト秒数 (デフォルト 30)
- `client` / `platform`: `X-Tokuly-Client` ヘッダ (任意)
- `headers`: 追加ヘッダ

## protoJSON の lowerCamelCase

本 SDK は JSON をそのまま送受信します。フィールド名は protoJSON 規約に従い
**lowerCamelCase** のまま扱います (例: `passkeysAvailable`, `accessToken`)。
SDK 側で snake_case への自動変換は行いません。リクエスト dict のキーは
lowerCamelCase で指定してください。

## スコープ / 制限

- unary JSON のみ対応。ストリーミング RPC は対象外です。
- 型付き補助メソッドは `GetAuthCapabilities` と `CheckHandle` のみ提供します。
  それ以外は `client.call(service, method, request)` を使用してください。
- 生成された protobuf / スキーマは同梱しません。
