# SDK contract test

言語別 SDK が共通して使える、Connect unary JSON の test vector と mock server です。実ネットワークや Tokuly サーバーには接続しません。

## ファイル

- `cases.json` — request/response/error の共通ケース
- `mock-server.mjs` — `cases.json` を返す Node.js 製 mock server。観測した request を `/__contract/requests` で返します
- `validate.mjs` — test vector の構造と protoJSON lowerCamelCase を検査します
- `contract.test.mjs` — mock server 自体のテストです

## 実行

Node.js 22 以降なら追加依存なしで動きます。

```bash
node --test sdk/contract/contract.test.mjs
node sdk/contract/validate.mjs
```

mock server を単体で立てる場合です。

```bash
node sdk/contract/mock-server.mjs --port 8080
```

## 言語 SDK からの使い方

各 SDK の test から `cases.json` を読むか、この mock server を子プロセスとして起動します。少なくとも次を確認してください。

1. request path が `/fully.qualified.Service/Method` になる
2. `content-type: application/json` と `connect-protocol-version: 1` が送られる
3. `authorization: Bearer ...` が送られる
4. request body の protoJSON lowerCamelCase を SDK が勝手に変換しない
5. success response を decode できる
6. error response の HTTP status、Connect `code`/`message`/`details`、`x-tokuly-error`、raw body を保持する

server は認証そのものを検証しません。実際に送られた header は `/__contract/requests` で確認できます。case は JSON body の内容で選ぶので、同じ RPC の正常系と異常系を分けられます。

## 追加ルール

- `cases.json` の JSON key は protoJSON に合わせて lowerCamelCase にします
- service/method/path は proto の完全修飾名と一致させます
- streaming、protobuf binary、サーバー内部の挙動はここに入れません
