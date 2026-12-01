# Tokuly SDK contract suite

言語非依存の contract test vector です。SDK は実ネットワークではなく、この mock server または同等の in-process mock に対して wire behavior を検証します。

## files

- `cases.json` — unary / error / server streaming の test vector
- `mock-server.mjs` — Node.js の reference mock server
- `validate.mjs` — cases が `sdk/ir/api.json` と矛盾しないか検査
- `contract.test.mjs` — mock server の self test

## coverage

cases は少なくとも次をカバーします。

- empty unary request
- bearer token / Connect headers
- protoJSON lowerCamelCase
- nested message
- enum
- repeated field
- int64 (`string`)
- bytes (`base64`)
- Timestamp
- oneof
- Connect error
- non-JSON gateway error
- server streaming success/end frame
- server streaming error frame

## validate / test

```bash
node sdk/contract/validate.mjs
node --test sdk/contract/contract.test.mjs sdk/catalog/catalog.test.mjs sdk/ir/ir.test.mjs
```
