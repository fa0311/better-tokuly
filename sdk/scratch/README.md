# Tokuly Scratch SDK（Tier 3: transport binding）

Scratch 3.0 / TurboWarp 用の Tokuly 拡張機能です。依存ライブラリなしの単一スクリプトで、Connect JSON により Tokuly API 全体（123 サービス / 1154 RPC）を呼び出せます。protobuf ランタイムを同梱できない環境のため、型付き SDK ではなく **Tier 3 トランスポート binding** として提供します。

## 対応範囲（サポート tier）

- Tier 3（transport/bindings）。「型付き SDK」ではありません。
- unary RPC：全件呼び出し可能（reporter ブロック経由）。
- server-streaming RPC：全 4 件対応（watch ブロック + hat ブロック、Connect frame を逐次 decode）。
- Connect エラーの `code` / `message` / `details` / HTTP status / response headers / `x-tokuly-error` / 非 JSON ボディを保持します。
- リクエスト/レスポンスボディは protoJSON（lowerCamelCase）の plain object です。generated protobuf 型はありません。

## 必要条件

- 実行時：依存なし。`fetch` のあるランタイム（ブラウザ、TurboWarp、Node 18+）。
- 開発時（生成・テストのみ）：Node 18+。

```bash
export PATH="$HOME/node-v24.8.0-linux-x64/bin:$PATH"  # 例: Node の場所
node --version  # v18 以上
```

## インストール（Scratch / TurboWarp で使う）

1. 拡張機能の URL として単一バンドルを指定します：`dist/tokuly.scratch.js`
   （TurboWarp の「URL から拡張機能を追加」／ unsandboxed extensions）。
2. 複数ファイルで読み込む場合は次の順序で読み込みます：
   `generated/tokuly_catalog.js` → `src/tokuly_core.js` → `src/tokuly.js`。
3. 認証情報なしで試す場合は、付属のモック（`tests/mock_server.mjs`）を起動し、サーバーを `http://localhost:8080` に設定します。

> 注意：Scratch プロジェクトにトークンを書くと平文で保存・共有されます。個人用トークンの扱いに注意してください。

## ビルド・生成

生成物はすべて commit 済みで、再生成可能です（`.proto` の正規表現 parse は一切しません。一次情報は `sdk/catalog/rpcs.json` です）。

```bash
cd sdk/scratch
node tools/generate.mjs   # generated/tokuly_catalog.{json,js}, generated/coverage.json
node tools/build.mjs      # dist/tokuly.scratch.js（単一ファイル拡張）
node tools/generate.mjs --check && node tools/build.mjs --check  # drift 検査
```

## テスト（認証情報不要）

```bash
cd sdk/scratch
node --test tests/contract.test.mjs tests/coverage.test.mjs  # または npm test
node examples/node_demo.mjs   # モック相手のデモ
```

テストは `sdk/contract/cases.json` の全 10 ベクターをローカル mock で検証します（path、Connect header、bearer token、lowerCamelCase、nested/enum/repeated/int64/bytes/Timestamp/oneof、成功 decode、エラー保持、streaming の data/end/error frame）。coverage テストは 123 サービス / 1154 RPC の完全一致と、拡張機能の `getInfo`（全サービスメニュー、全ブロック）を検証します。

## 例

- `examples/node_demo.mjs`：unary 呼び出し、エラー保持、streaming の実行例。
- `examples/hello.html`：ブラウザから `dist` バンドルを使う最小例。
- `examples/project.json`：拡張機能 `tokuly` を使う最小 Scratch プロジェクト。

```js
const client = new TokulyCore.TokulyClient({
  baseUrl: 'https://api.tokuly.example',
  accessToken: 'YOUR_TOKEN',           // または async () => token
  catalog: TokulyCatalog,             // 省略時は globalThis.TokulyCatalog
  clientName: 'my-scratch-project/1.0', // x-tokuly-client ヘッダ
});
const res = await client.call('tokuly.identity.v1.AuthService', 'GetAuthCapabilities', {});
for await (const msg of client.stream('tokuly.geo.v1.LocationService', 'WatchFriendLocations', {})) {
  console.log(msg);
}
```

## ブロック一覧

| ブロック | 種類 | 説明 |
| --- | --- | --- |
| `set Tokuly server to [URL]` | command | 接続先 base URL（`POST {baseUrl}/{Service}/{Method}`） |
| `set Tokuly token to [TOKEN]` | command | Bearer token（空でクリア） |
| `set Tokuly client name to [NAME]` | command | `x-tokuly-client` ヘッダ |
| `set Tokuly timeout to [SECONDS] seconds` | command | タイムアウト（0 で無効） |
| `call Tokuly [SERVICE] [METHOD] with [BODY]` | reporter | unary 呼び出し。BODY は protoJSON の JSON。結果を JSON 文字列で返す |
| `last Tokuly response` | reporter | 直近の成功レスポンス（JSON） |
| `field [PATH] of last Tokuly response` | reporter | `accessToken`、`user.profile.name`、`items.0.id` のように参照 |
| `last Tokuly error` / `last Tokuly error code` / `last Tokuly error reason` / `last Tokuly HTTP status` / `Tokuly has error?` | reporter/boolean | `code: message`、`x-tokuly-error` 等の参照 |
| `watch Tokuly [SERVICE] [METHOD] with [BODY]` | command | server-streaming 開始（開始済みがあれば停止してから開始） |
| `when Tokuly message arrives` | hat | メッセージ受信ごとに発火 |
| `latest Tokuly message` / `Tokuly message count` / `Tokuly is watching?` / `stop watching Tokuly` | reporter/boolean/command | stream 状態の参照・停止 |

`SERVICE` は生成カタログ由来の 123 件メニュー、`METHOD` は文字列入力（カタログ照合で未知名は `unimplemented` エラーとして報告）。

## 制約（Tier 3 としての明示事項）

- generated protobuf 型なし：request/response は plain object。enum は文字列、int64 は文字列、bytes は base64、Timestamp は RFC 3339 文字列として protoJSON のまま送受します。
- 深い schema validation なし：JSON object であること・カタログ上の service/method 存在のみ検査します。
- 同時に保持できる stream は拡張機能インスタンスあたり 1 本です。
- 1154 件の RPC に個別 opcode は作りません（汎用ブロック + 生成カタログが idiomatic な表現です）。

---

## English

Tokuly extension for Scratch 3.0 / TurboWarp. A dependency-free single script speaking Connect JSON, covering the whole Tokuly API (123 services / 1154 RPCs). Because this environment cannot bundle a protobuf runtime, it is offered as a **Tier 3 transport binding**, not a typed SDK.

### Support tier / coverage

- Tier 3 (transport/bindings). Not a typed SDK.
- Unary RPCs: all callable via the reporter block.
- Server-streaming RPCs: all 4 supported via watch blocks + hat, decoding Connect frames incrementally.
- Preserves Connect `code` / `message` / `details`, HTTP status, response headers, `x-tokuly-error` reason, and non-JSON raw bodies.
- Bodies are protoJSON (lowerCamelCase) plain objects; no generated protobuf types.

### Requirements

- Runtime: no dependencies; any runtime with `fetch` (browsers, TurboWarp, Node 18+).
- Development (generation/tests only): Node 18+.

### Install (Scratch / TurboWarp)

1. Add the single-file bundle as the extension URL: `dist/tokuly.scratch.js` (TurboWarp "Add extension from URL" / unsandboxed extensions).
2. Or load three files in order: `generated/tokuly_catalog.js`, then `src/tokuly_core.js`, then `src/tokuly.js`.
3. To try without credentials, start the bundled mock (`tests/mock_server.mjs`) and point the server at `http://localhost:8080`.

> Note: tokens written into Scratch projects are stored/shared in plain text. Handle personal tokens with care.

### Build / generate

All generated files are committed and reproducible (never regex-parses `.proto`; the source of truth is `sdk/catalog/rpcs.json`).

```bash
cd sdk/scratch
node tools/generate.mjs   # generated/tokuly_catalog.{json,js}, generated/coverage.json
node tools/build.mjs      # dist/tokuly.scratch.js (single-file extension)
node tools/generate.mjs --check && node tools/build.mjs --check  # drift check
```

### Test (no credentials needed)

```bash
cd sdk/scratch
node --test tests/contract.test.mjs tests/coverage.test.mjs  # or: npm test
node examples/node_demo.mjs  # demo against the mock
```

Tests verify all 10 vectors from `sdk/contract/cases.json` against a local mock (paths, Connect headers, bearer token, lowerCamelCase, nested/enum/repeated/int64/bytes/Timestamp/oneof, success decode, error preservation, streaming data/end/error frames). Coverage tests assert an exact 123-service / 1154-RPC match and validate the extension `getInfo` (full service menu, all blocks).

### Examples

- `examples/node_demo.mjs`: unary call, error preservation, streaming.
- `examples/hello.html`: minimal browser use of the `dist` bundle.
- `examples/project.json`: minimal Scratch project using the `tokuly` extension.

### Limitations (explicit Tier 3 notes)

- No generated protobuf types: plain objects only; enums as strings, int64 as strings, bytes as base64, Timestamps as RFC 3339 strings, passed through as protoJSON.
- Shallow validation only: JSON-object shape plus catalog service/method existence.
- One active stream per extension instance.
- No per-RPC opcodes for the 1154 RPCs (generic blocks + generated catalog is the idiomatic representation here).
