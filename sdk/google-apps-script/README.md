# Tokuly SDK for Google Apps Script (Tier 3)

Google Apps Script (GAS) 用の Tokuly API クライアントです。GAS には npm も protobuf ランタイムもなく、`UrlFetchApp` はレスポンス全体をバッファするため、この SDK は **Tier 3（transport/bindings）** の位置づけです。型付き SDK ではありません。リクエスト/レスポンスは protobuf JSON マッピングに従う素朴な JavaScript オブジェクト（protoJSON）で表現し、サービス・メソッドのカバレッジはコンパイラ検証済み descriptor 由来の `sdk/catalog/rpcs.json` から生成したレジストリで保証します（123 サービス / 1154 RPC）。

This is the Tokuly API client for Google Apps Script (GAS). GAS has no npm and no protobuf runtime, and `UrlFetchApp` buffers whole responses, so this SDK is a **Tier 3 (transport/bindings)** client, not a typed SDK. Requests/responses are plain JavaScript objects following protobuf JSON mapping (protoJSON). Service/method coverage comes from a registry generated from compiler-validated `sdk/catalog/rpcs.json` (123 services / 1154 RPCs).

## 対応範囲 / Support tier

- Tier 3: transport/bindings。`generated protobuf type` ではなく、descriptor 由来のラッパー＋protoJSON オブジェクト API を提供します。
- Tier 3: transport/bindings. Descriptor-driven wrappers plus a protoJSON object API, not generated protobuf types.
- unary RPC（1150 件）: `client.call()` / `client.callDetailed()` / 生成済みサービスラッパー。
- server-streaming RPC（4 件）: `client.collect()` / `client.forEach()`。GAS では増分配信ができないため、受信後に全メッセージを配列（またはコールバック）で返します。`collectDetailed()` は `{ messages, headers }` を返します。
- Connect エラーは `TokulyError` として送出され、HTTP status・Connect `code`/`message`/`details`・レスポンスヘッダ・`x-tokuly-error` の reason・非 JSON ボディの raw text を保持します。

## 必要条件 / Requirements

- Google Apps Script: V8 ランタイム（`appsscript.json` 同梱、`runtimeVersion: V8`）。
- テスト実行のみ: Node.js 18+（依存パッケージなし）。

## インストール / Install

### 方法 A: clasp で push

```bash
npm install -g @google/clasp
cp .clasp.json.example .clasp.json  # scriptId を設定
clasp push
```

`src/TokulyCore.gs` と `generated/ServiceCatalog.gs`、`appsscript.json` が同じ GAS プロジェクトに入ります。

### 方法 B: エディタにコピー

Apps Script エディタで `src/TokulyCore.gs` の全文と `generated/ServiceCatalog.gs` の全文をそれぞれ `.gs` ファイルとして貼り付けます（全 `.gs` は同一グローバルスコープで連結される前提です。読み込み順の依存はありません）。

## 使い方 / Usage

```javascript
var client = Tokuly.createClient({
  baseUrl: 'https://api.tokuly.example',
  accessToken: PropertiesService.getScriptProperties().getProperty('TOKULY_ACCESS_TOKEN'),
  clientPlatform: 'gas/1.0',       // 任意: x-tokuly-client ヘッダ
  // headers: { 'x-custom': 'yes' } // 任意: 追加ヘッダ
});

// 生成済みサービスラッパー（PascalCase / camelCase の両名で呼べます）
var auth = client.service('tokuly.identity.v1.AuthService');
var caps = auth.getAuthCapabilities({});           // GAS では同期的
var signIn = auth.signIn({ identifier: 'alice', password: 'secret', addAccount: false });

// 低レベル呼び出し（全 1154 RPC が対象）
var space = client.call('tokuly.spaces.v1.SpaceService', 'UpdateSpace', {
  spaceId: 'space-1',
  title: '勉強会',
  tags: ['study', 'friends'],
  audience: 'SPACE_AUDIENCE_FRIENDS',
  scheduledAt: '2026-12-01T10:00:00Z',
});

// server-streaming（バッファ収集）
var locations = client.collect('tokuly.geo.v1.LocationService', 'WatchFriendLocations', {});
var count = client.forEach('tokuly.geo.v1.LocationService', 'WatchFriendLocations', {},
  function (message) { Logger.log(JSON.stringify(message)); });

try {
  client.call('tokuly.identity.v1.AuthService', 'CheckHandle', { handle: 'taken' });
} catch (e) {
  // TokulyError: e.httpStatus / e.code / e.message / e.details /
  //              e.headers / e.reason (x-tokuly-error) / e.rawBody
  Logger.log(e.httpStatus + ' ' + e.code + ' ' + e.reason);
}
```

`accessToken` には文字列または `function(): string` を渡せます（GAS では同期関数に限ります。非同期プロバイダは Node.js 実行時のみ対応）。

## protoJSON の約束 / protoJSON conventions

リクエストは呼び出し側が protoJSON 形式で組み立てます（SDK は変換しません）。

| proto の型 | JSON 表現 | ヘルパー |
| --- | --- | --- |
| フィールド名 | lowerCamelCase（`device_name` → `deviceName`） | — |
| enum | 名前文字列（`PLATFORM_ANDROID`） | — |
| int64/uint64 | 文字列（精度保護） | `Tokuly.int64(3600)` → `'3600'` |
| bytes | base64 文字列 | `Tokuly.base64Encode(bytes)` / `Tokuly.base64Decode(b64)` |
| Timestamp | RFC3339 文字列 | `Tokuly.toTimestamp(new Date(...))` |
| oneof | 設定したメンバだけを含める | — |
| repeated | JSON 配列 | — |

## テスト / Tests

依存なし・認証情報なしで実行できます。`test/mock_server.mjs` が言語非依存 contract ベクター（`sdk/contract/cases.json`）をリプレイします。

```bash
node --test test/contract_test.mjs
node examples/node_quickstart.mjs
```

GAS ソースは `vm` で素朴なスクリプトとして読み込むため（GAS の連結モデルと同一）、モジュール解決や npm なしでパース・実行できることも検証しています。

## 再生成 / Regeneration

```bash
node tools/generate.mjs            # generated/ServiceCatalog.gs を再生成
node tools/generate.mjs --check    # 新鮮さの検査（CI 向け）
```

生成元は `sdk/catalog/rpcs.json` のみです。`.proto` テキストを直接読むことはありません。生成ファイルの先頭に `descriptorSha256` を記録しています。

## 制限事項（Tier 3 として文書化）/ Limitations

- 型なし: message 型は生成しません。フィールド名の typo 等は実行時まで検出できません。
- ストリーミングは増分受信しません。`UrlFetchApp` が全体をバッファするため、`collect`/`forEach` は全件受信後の配列/コールバック配信です。
- `timeoutMs` は Node.js（fetch + AbortController）でのみ有効です。GAS の `UrlFetchApp` にはタイムアウト設定がないため無視されます。
- キャンセル（AbortSignal）は GAS では未対応で、例外になります。
- token の refresh rotation は行いません。固定文字列か自前の token provider を渡してください。
- バイナリ Connect（protobuf バイナリ）は未対応です。GAS での実用性を優先し、Connect JSON のみを使います。

## ディレクトリ構成 / Layout

```text
sdk/google-apps-script/
  README.md                  # 本書 (Japanese + English)
  appsscript.json            # GAS マニフェスト (V8)
  .clasp.json.example        # clasp 用設定例
  package.json               # generate/test スクリプトのみ（依存なし）
  src/TokulyCore.gs          # 手書きコア（client/transport/error/envelope）
  generated/ServiceCatalog.gs# 生成: 全 123 service / 1154 RPC のレジストリ
  tools/generate.mjs         # 生成スクリプト（stdlib のみ）
  examples/Quickstart.gs     # GAS 用サンプル
  examples/node_quickstart.mjs # 実行可能な Node デモ（mock 付き）
  test/mock_server.mjs       # 無依存 contract mock サーバ
  test/contract_test.mjs     # contract/smoke テスト
  AGENT_RESULT.md            # 作業結果メモ
```

## English

This SDK exposes the whole Tokuly Connect API from Google Apps Script: `Tokuly.createClient({ baseUrl, accessToken, headers, clientPlatform, timeoutMs })`, per-service wrappers via `client.service('<fully.qualified.Service>')` (both `Method` and `method` names), escape hatches `call`/`callDetailed`, and streaming via `collect`/`collectDetailed`/`forEach`. Calls are synchronous in GAS and return Promises outside GAS (e.g. Node tests), so `await` works everywhere. Errors surface as `TokulyError` with `httpStatus`, `code`, `message`, `details`, `headers`, `reason` (`x-tokuly-error`), and `rawBody` for non-JSON gateway errors. See the Japanese sections above for the protoJSON table, install/test/regeneration commands, and the documented Tier 3 limitations (no generated types, buffered streaming, no GAS-side timeout/cancellation, JSON transport only, no token refresh).
