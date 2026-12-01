# トクリュ なでしこ SDK (Tier 3 transport bindings)

日本語のプログラミング言語「なでしこ3」から Tokuly API を呼ぶための SDK です。
123服務・1154方式の全体に対応しますが、型付き生成ではなく
**Connect JSON / protoJSON の transport bindings (Tier 3)** として実装しています。

> This is the Tokuly SDK for Nadesiko3, a Japanese programming language.
> It covers all 123 services / 1154 RPCs as Tier 3 transport bindings
> (Connect JSON / protoJSON, no generated protobuf types).
> English documentation follows the Japanese section below.

## 対応範囲・制約 (Tier 3の宣言)

- なでしこに成熟した protobuf 生成器・実行時がないため、**型付きSDKを名乗りません**。
- 要求・応答は protoJSON の辞書 (lowerCamelCase) です。int64は文字列、
  bytesはbase64文字列、時刻はRFC3339文字列、列挙は名前文字列のまま素通しします。
- サーバ側の記述 (FileDescriptorSet由来の `sdk/catalog/rpcs.json`) から
  123服務・1154方式の定数・関数を**生成**します。手書きの抜粋ではありません。
- 単発 (unary) と逐次受信 (server-streaming, 4方式) に対応します。
  逐次受信は少しずつ復号します(全部ためてから返す実装ではありません)。
- 誤りは `TokulyError` (なでしこ側は実行時誤り+ `トクリュ誤情報`辞書) として扱い、
  HTTP状態・Connectの `code`/`message`/`details`・応答頭 (`x-tokuly-error`含む)・
  非JSONの生本文を落としません。
- Connect binary には対応しません (JSONのみ)。将来 client/bidi streaming が
  増えた場合は未対応と明示します。

## いるもの

- Node.js 18以上
- なでしこ3 (同梱の `nadesiko3` 依存。`npm install` で入ります)

## 入手・試験

```bash
cd sdk/nadesiko
npm install
npm run generate   # 再生成の確認 (sdk/catalog/rpcs.json が元)
npm test           # 認証不要・地元模擬鯖での契約試験 (16件)
```

`npm test` は `node --test test/contract.test.mjs test/nako.test.mjs` と同じです。
`test/mock.mjs` は依存なしの模擬鯖で、`sdk/contract/cases.json` の意味を再現します
(単発・Connect誤り・非JSON誤り・逐次枠・終端誤り)。

## 使い方 (なでしこ)

```nako3
!『nako/tokuly.nako3』を取込
!『nako/generated/services.nako3』を取込

「https://api.tokuly.example」へトクリュ接続してCに代入。
「TOKEN」をCへトクリュ認証設定

Cと{}でidentity_AuthService_GetAuthCapabilitiesしてRに代入。
RをJSONエンコード整形して表示。
```

詳しくは `examples/hello.nako3` (単発・誤り保持) と
`examples/stream.nako3` (一括受信・逐次受信) を見てください。
模擬鯖での実行:

```bash
node test/mock.mjs --port 18080
./node_modules/.bin/cnako3 examples/hello.nako3 http://127.0.0.1:18080
./node_modules/.bin/cnako3 examples/stream.nako3 http://127.0.0.1:18080
```

### 主な命令 (plugin/tokuly.mjs)

| 命令 | 形 | 意味 |
|---|---|---|
| `トクリュ接続` | `「URL」へトクリュ接続` | 接続を作る |
| `トクリュ詳細接続` | `｛辞書｝でトクリュ詳細接続` | token/timeoutMs等付きで接続 |
| `トクリュ認証設定` | `「TOKEN」をCへトクリュ認証設定` | bearer token設定 |
| `トクリュ呼出` | `「服務/方式」をREQでCへトクリュ呼出` | 単発呼出→応答辞 |
| `トクリュ一括受信` | `「服務/方式」をREQでCへトクリュ一括受信` | 逐次を全部集めて配列で返す |
| `トクリュ受信開始` | `「服務/方式」をREQでCへトクリュ受信開始` | 受信取っ手Hを返す |
| `トクリュ次受信` | `Hからトクリュ次受信` | 次の1件。終わりは文字「終端」 |
| `トクリュ受信終了` | `Hのトクリュ受信終了` | 途中で閉じる |
| `トクリュ誤情報` | `Cのトクリュ誤情報` | 直近の誤り辞 (無いときは空辞) |
| `トクリュ対応版` | `トクリュ対応版` | 版・件数の辞 |
| `トクリュ服務一覧` | `トクリュ服務一覧` | 服務名の配列 |
| `トクリュ方式一覧` | `「服務」のトクリュ方式一覧` | 方式の辞の配列 |

誤りの捕捉:

```nako3
エラー監視:
    Cと{"handle":"rate-limited"}でidentity_AuthService_CheckHandle
エラーならば:
    エラーメッセージを表示。
    Cのトクリュ誤情報をJSONエンコード整形して表示。
```

`nako/generated/services.nako3` には全1154方式の関数があります
(例: `identity_AuthService_SignIn`, `geo_LocationService_WatchFriendLocations`)。
命名は `{分野}_{服務}_{方式}` で、分野接頭辞により一意です
(例: `live_ClipService_*` と `notes_ClipService_*`)。

### JSから使うとき (なでしこ実行時がない環境用)

```js
import { TokulyClient } from './src/client.mjs';
const client = new TokulyClient({ baseUrl: 'https://api.tokuly.example', accessToken: 'TOKEN' });
const auth = client.service('tokuly.identity.v1.AuthService');
const res = await auth.signIn({ identifier: 'alice', password: 'secret' });
for await (const m of client.service('tokuly.geo.v1.LocationService').watchFriendLocations({})) {
  console.log(m);
}
```

### CLIから使うとき

```bash
bin/tokuly-nako --service tokuly.identity.v1.AuthService --method GetAuthCapabilities --body '{}'
bin/tokuly-nako --service tokuly.geo.v1.LocationService --method WatchLiveShare --body '{}' --stream
bin/tokuly-nako --service S --method M --body-file req.json --token "$TOKULY_ACCESS_TOKEN"
```

誤り時は誤り辞を標準誤出力に出し、終了状態3で終わります。

## 構成

```text
sdk/nadesiko/
  src/client.mjs ............ transport本体 (依存なし)
  src/catalog.mjs ........... 自動生成 (123服務/1154方式)
  plugin/tokuly.mjs ......... なでしこ3プラグイン (日本語命令)
  nako/tokuly.nako3 ......... 読込口 (プラグインを取込)
  nako/generated/services.nako3 .. 自動生成 (全1154方式のなでしこ関数)
  tools/generate.mjs ........ 再生成器 (元: sdk/catalog/rpcs.json)
  bin/tokuly-nako ........... CLI (単発・逐次・一覧)
  test/mock.mjs ............. 依存なし模擬鯖
  test/contract.test.mjs .... 契約試験 (12件)
  test/nako.test.mjs ........ なでしこ結合試験 (4件)
  examples/hello.nako3 ...... 最小例 (単発・誤り)
  examples/stream.nako3 ..... 逐次受信の例
  examples/hello.mjs ........ 同等のJS例
```

## 再生成

```bash
node tools/generate.mjs   # npm run generate
```

`sdk/catalog/rpcs.json` の descriptor SHA-256 を生成物に刻みます。
現在の対応: `fe531241b339…` (123服務/1154方式: 単発1150・逐次4)。

---

## English

### Scope and Tier 3 limitations

Nadesiko has no mature protobuf generator or runtime, so this SDK is
**transport bindings (Tier 3), not a typed SDK**. Requests and responses are
plain protoJSON objects with lowerCamelCase field names. Well-known scalar
mappings pass through untouched (int64 as string, bytes as base64,
timestamps as RFC 3339, enums as NAME strings, oneof as a single member).

Full API coverage (123 services / 1154 RPCs: 1150 unary + 4 server-streaming)
is **generated** from the compiler-validated `sdk/catalog/rpcs.json`
(descriptor SHA-256 recorded in the generated files), never hand-picked.
Server-streaming is decoded incrementally (never fully buffered) and exposed
both as collect-all and as an incremental start/next/close iterator.
Connect binary is not supported (JSON only). If client/bidi streaming RPCs
are added later, they will be called out as unsupported.

Errors are raised as `TokulyError` (in Nadesiko: a runtime error plus the
`トクリュ誤情報` dictionary) preserving HTTP status, Connect
code/message/details, response headers including `x-tokuly-error`,
and raw non-JSON bodies.

### Requirements

- Node.js 18+
- Nadesiko3 (bundled `nadesiko3` dependency, installed via `npm install`)

### Install and test

```bash
cd sdk/nadesiko
npm install
npm run generate
npm test   # 16 tests, no credentials, in-process mock
```

### Use from Nadesiko

```nadesiko
!『nako/tokuly.nako3』を取込
!『nako/generated/services.nako3』を取込

「https://api.tokuly.example」へトクリュ接続してCに代入。
「TOKEN」をCへトクリュ認証設定

Cと{}でidentity_AuthService_GetAuthCapabilitiesしてRに代入。
RをJSONエンコード整形して表示。
```

See `examples/hello.nako3` (unary + error preservation) and
`examples/stream.nako3` (collect-all + incremental streaming).
Run them against the local mock (`node test/mock.mjs --port 18080`,
then `cnako3 examples/hello.nako3 http://127.0.0.1:18080`).

From plain JS (no Nadesiko runtime) use `src/client.mjs`
(`TokulyClient`, `client.service(name).camelMethod(body)`,
`callStream` async generators); from shells use `bin/tokuly-nako`
(exit code 3 with a JSON error object on stderr for Connect/gateway errors).

### Regenerate

```bash
node tools/generate.mjs   # npm run generate
```

Regeneration is reproducible from `sdk/catalog/rpcs.json`; never hand-edit
`src/catalog.mjs` or `nako/generated/services.nako3`.
