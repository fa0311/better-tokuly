# Tokuly Vim script SDK（Tier 3 トランスポートクライアント）

Vim script から Tokuly API（123 service / 1154 RPC）を呼ぶための Connect+protoJSON クライアントです。Vim に protobuf ランタイムが存在しないため、Tier 3（transport/bindings）として実装しています。型付きメッセージではなく、protoJSON Dictionary をそのまま送受信する request builder / CLI スタイルの SDK です。

- 全 RPC をカタログ駆動で呼び出せます。サービス名・メソッド名の手書き文字列をユーザーに求めません（`tokuly#services()` / `tokuly#describe()` で解決・検証します）。
- Unary RPC は `tokuly#call()`（同期）/`tokuly#call_async()`（job）。
- Server-streaming RPC（4 件）は `tokuly#collect_stream()`（同期収集）と `tokuly#stream_async()`（timer ポーリングによる逐次 `on_message` 配信）。
- Connect エラーは `code` / `message` / `details` / レスポンスヘッダ / `x-tokuly-error` の reason / 非 JSON body の raw text をすべて保持します。
- 生成コード（`generated/catalog.vim`）は `sdk/catalog/rpcs.json`（protobuf FileDescriptorSet 由来）から再現可能に生成します。`.proto` テキストの正規表現パースは行いません。

## 要件

- Vim 8.1+（`+job`・`+channel`・JSON 関数必須。非同期ストリームには `+timers`）
- `curl(1)`（`g:tokuly_curl` またはクライアントの `curl` オプションで変更可）
- Python 3（テスト用モックとカタログ生成のみ。SDK 本体には不要）

確認済み: Vim 8.2 + curl 7.81 + Python 3.10（Linux）。

## インストール

プラグインマネージャ（vim-plug 等）を使う場合:

```vim
Plug 'tokuly/sdk-vimscript'   " この sdk/vimscript ディレクトリ相当
```

手動の場合、このディレクトリを `runtimepath` に加えます:

```vim
set runtimepath+=~/sdk/vimscript
```

`plugin/tokuly.vim` がデフォルト設定（`g:tokuly_default_*`）と `:TokulyCall` コマンドを定義し、`autoload/` が本体です。

## 使い方

```vim
let client = tokuly#new({
      \ 'base_url': 'https://api.tokuly.example',
      \ 'token': $TOKULY_ACCESS_TOKEN,
      \ 'client': 'my-vim-plugin',
      \ })

" Unary（protoJSON は lowerCamelCase の Dictionary）
let caps = tokuly#call(client,
      \ 'tokuly.identity.v1.AuthService', 'GetAuthCapabilities', {})
echo caps.capabilities.passkeysAvailable

let resp = tokuly#call(client,
      \ 'tokuly.identity.v1.AuthService', 'CheckHandle', {'handle': 'alice'})

" 非同期 Unary
call tokuly#call_async(client,
      \ 'tokuly.identity.v1.AuthService', 'GetAuthCapabilities', {},
      \ {'on_ok': {r -> execute('echo ' . string(r))},
      \  'on_error': {e -> execute('echoerr ' . tokuly#error_message(e))}})

" Server-streaming（逐次配信）
call tokuly#stream_async(client,
      \ 'tokuly.geo.v1.LocationService', 'WatchFriendLocations', {},
      \ {'on_message': function('s:OnLocation'),
      \  'on_error': function('s:OnStreamError'),
      \  'on_done': function('s:OnStreamDone')})

" Server-streaming（一括収集）
let stream = tokuly#collect_stream(client,
      \ 'tokuly.geo.v1.LocationService', 'WatchFriendLocations', {})
for msg in stream.messages
  echo msg.location.userId
endfor
```

リクエスト body は protoJSON オブジェクト（Dictionary）です。キー名は lowerCamelCase のまま送ります。enum は文字列、int64 は文字列、bytes は base64、Timestamp は RFC 3339 文字列で渡します。oneof は設定するメンバだけを入れます。SDK はスキーマ検証をしません（Tier 3 の制限事項として下記参照）。

`:TokulyCall` による手動呼び出し:

```
:TokulyCall tokuly.identity.v1.AuthService/GetAuthCapabilities {}
```

`g:tokuly_default_base_url` / `g:tokuly_default_token` / `g:tokuly_default_client` を使います。

## エラー

Vim は Dictionary を throw できないため、失敗は `'tokuly:<json>'` 文字列として throw され、`g:tokuly_last_error` にも記録されます。`tokuly#decode_error()` で Dictionary に戻します:

```vim
try
  let r = tokuly#call(client, 'tokuly.identity.v1.AuthService', 'CheckHandle', {'handle': 'x'})
catch /^tokuly:/
  let err = tokuly#decode_error(v:exception)
  " err.code / err.message / err.details / err.headers /
  " err.reason（x-tokuly-error）/ err.http_status / err.raw_body
  echoerr tokuly#error_message(err)
endtry
```

非同期コールバック（`on_error`）には Dictionary が直接渡されます（throw なし）。

## カバレッジ

- `tokuly#services()` — 全 123 サービス名
- `tokuly#methods(service)` — サービスの全 RPC 名
- `tokuly#describe(service, method)` — Connect パス・`kind`・request/response 型名
- `tokuly#catalog#summary()` — サービス数・メソッド数・streaming 一覧・descriptor SHA-256

`generated/catalog.vim` はコミット済みで、手編集禁止です。proto 更新時は:

```bash
cd sdk/vimscript
python3 tools/generate.py        # 再生成
python3 tools/generate.py --check # ドリフト検査
```

## テスト（認証情報不要）

```bash
cd sdk/vimscript
python3 test/contract.py
```

内容:

1. `test/unit.vim` — ネットワークなしの Vim script 単体テスト（49 件: カタログ完全性、ヘッダ組み立て、エラーパース、Connect エンベロープデコード、マルチバイト保持、部分フレーム再開）。
2. `test/e2e.vim` — `test/mock.py`（`sdk/contract/cases.json` 相当のローカルモック）に対する実 HTTP テスト（18 件: 10 契約ケース相当 + kind 検証 + 非同期 unary/streaming）。
3. カタログ検査 — 123/1154 件と descriptor SHA-256 が `sdk/catalog/rpcs.json` と一致すること、`generate.py --check` が最新であること。

Vim のバッチ実行はエラー行をスキップして続行するため、合否は終了コードではなく結果ファイルの `TOKULY_UNIT pass=N fail=M` / `TOKULY_E2E pass=N fail=M` 行で判定します（`contract.py` が自動で行います）。

## Tier 3 としての制限（明示）

- **型なし**: 生成メッセージ型がありません。フィールド名・型の誤りはサーバーの Connect エラーとして返ります。
- **スキーマ検証なし**: required/oneof/値域の検査をしません。
- **Connect JSON のみ**: Connect binary（proto）には対応しません。
- **トークンリフレッシュなし**: 固定トークンまたは呼び出し毎の Funcref のみ。refresh rotation は未実装です。
- **キャンセル**: 同期呼び出しに割り込み手段はありません（`timeout` は curl `--max-time`）。非同期は `tokuly#stream_cancel()` で停止できます。
- **Vim の throw 制限**: 同期エラーは文字列として throw されます（上記参照）。

## 例

- `example/basic.vim` — Unary の最小例
- `example/stream.vim` — Server-streaming の最小例

---

# Tokuly Vim script SDK (Tier 3 transport client)

A Connect+protoJSON client for calling the Tokuly API (123 services / 1154 RPCs) from Vim script. Since Vim has no maintained protobuf runtime, this is implemented as a Tier 3 (transport/bindings) SDK: a request-builder / CLI-style client that passes protoJSON Dictionaries through instead of typed messages.

- Every RPC is callable through catalog-driven dispatch; users never hand-write service/method strings (`tokuly#services()` / `tokuly#describe()` resolve and validate them).
- Unary RPCs: `tokuly#call()` (sync) / `tokuly#call_async()` (job-based).
- Server-streaming RPCs (4 total): `tokuly#collect_stream()` (sync collect) and `tokuly#stream_async()` (incremental `on_message` delivery via timer polling).
- Connect errors preserve `code` / `message` / `details` / response headers / the `x-tokuly-error` reason / raw text of non-JSON bodies.
- Generated code (`generated/catalog.vim`) is reproducibly generated from `sdk/catalog/rpcs.json` (which comes from the protobuf FileDescriptorSet). No regex parsing of `.proto` text anywhere.

## Requirements

- Vim 8.1+ (`+job`, `+channel`, and JSON functions required; `+timers` for async streaming)
- `curl(1)` (overridable via `g:tokuly_curl` or the client's `curl` option)
- Python 3 (only for the test mock and catalog generation, not for the SDK itself)

Verified on Vim 8.2 + curl 7.81 + Python 3.10 (Linux).

## Install

With a plugin manager:

```vim
Plug 'tokuly/sdk-vimscript'   " this sdk/vimscript directory
```

Manually, add this directory to `runtimepath`:

```vim
set runtimepath+=~/sdk/vimscript
```

`plugin/tokuly.vim` defines defaults (`g:tokuly_default_*`) and the `:TokulyCall` command; `autoload/` holds the implementation.

## Usage

```vim
let client = tokuly#new({
      \ 'base_url': 'https://api.tokuly.example',
      \ 'token': $TOKULY_ACCESS_TOKEN,
      \ 'client': 'my-vim-plugin',
      \ })

" Unary (protoJSON bodies use lowerCamelCase Dictionaries)
let caps = tokuly#call(client,
      \ 'tokuly.identity.v1.AuthService', 'GetAuthCapabilities', {})

" Async unary
call tokuly#call_async(client, 'tokuly.identity.v1.AuthService',
      \ 'GetAuthCapabilities', {},
      \ {'on_ok': {r -> execute('echo ' . string(r))},
      \  'on_error': {e -> execute('echoerr ' . tokuly#error_message(e))}})

" Server streaming, incremental
call tokuly#stream_async(client,
      \ 'tokuly.geo.v1.LocationService', 'WatchFriendLocations', {},
      \ {'on_message': function('s:OnLocation'),
      \  'on_error': function('s:OnStreamError'),
      \  'on_done': function('s:OnStreamDone')})

" Server streaming, collected
let stream = tokuly#collect_stream(client,
      \ 'tokuly.geo.v1.LocationService', 'WatchFriendLocations', {})
```

Request bodies are protoJSON objects: keep lowerCamelCase keys, enums as strings, int64 as strings, bytes as base64, Timestamps as RFC 3339, and set exactly one member for oneof fields. The SDK performs no schema validation (see Tier 3 limitations below).

Manual calls:

```
:TokulyCall tokuly.identity.v1.AuthService/GetAuthCapabilities {}
```

uses `g:tokuly_default_base_url` / `g:tokuly_default_token` / `g:tokuly_default_client`.

## Errors

Vim cannot throw Dictionaries, so failures are thrown as `'tokuly:<json>'` Strings (also recorded in `g:tokuly_last_error`). Decode with `tokuly#decode_error()`:

```vim
try
  let r = tokuly#call(client, 'tokuly.identity.v1.AuthService', 'CheckHandle', {'handle': 'x'})
catch /^tokuly:/
  let err = tokuly#decode_error(v:exception)
  echoerr tokuly#error_message(err)
endtry
```

Async `on_error` callbacks receive the Dictionary directly. See `doc/tokuly.txt` for the full field list.

## Coverage

- `tokuly#services()` — all 123 service names
- `tokuly#methods(service)` — all RPC names of a service
- `tokuly#describe(service, method)` — Connect path, `kind`, request/response type names
- `tokuly#catalog#summary()` — counts, streaming list, descriptor SHA-256

`generated/catalog.vim` is committed and must not be hand-edited. After proto changes:

```bash
cd sdk/vimscript
python3 tools/generate.py
python3 tools/generate.py --check
```

## Tests (no credentials needed)

```bash
cd sdk/vimscript
python3 test/contract.py
```

This runs the 49 network-free unit tests, the 18 e2e tests against a local mock of the contract cases, and the catalog drift checks. Pass/fail is read from the `TOKULY_UNIT` / `TOKULY_E2E` summary lines (Vim batch mode does not propagate failures via exit code alone).

## Tier 3 limitations (explicit)

- **Untyped**: no generated message types; field mistakes surface as server Connect errors.
- **No schema validation**: required/oneof/range checks are not performed.
- **Connect JSON only**: no Connect binary (proto) support.
- **No token refresh**: fixed token string or per-call Funcref only.
- **Cancellation**: sync calls can only time out via curl `--max-time`; async streams stop with `tokuly#stream_cancel()`.
- **Vim throw restriction**: sync errors are thrown as Strings (see above).

## Examples

- `example/basic.vim` — minimal unary example
- `example/stream.vim` — minimal server-streaming example
