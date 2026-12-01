# Tokuly MoonBit SDK

Tokuly API の MoonBit SDK です。`proto/tokuly` に対する Connect RPC クライアントとして実装されています。
`sdk/ir/api.json` と `sdk/catalog/rpcs.json`（どちらも protobuf コンパイラが出力した `FileDescriptorSet`
由来）から生成した descriptor 駆動の dynamic クライアントであり、MoonBit に実用的な protobuf
ランタイムが存在しないため **Tier 2 (generated dynamic SDK)** として位置付けています。

This is the Tokuly API SDK for MoonBit: a Connect RPC client generated from the compiler-validated
IR (`sdk/ir/api.json`, `sdk/catalog/rpcs.json`). MoonBit has no maintained protobuf runtime, so this
is a **Tier 2 (generated dynamic SDK)**: requests/responses are protoJSON `@json.Json` documents
validated against descriptor-derived field tables, not generated protobuf structs.

## 対応範囲 / Coverage

- 全 **123 services / 1154 RPCs** をカバーします（unary 1150 件 + server-streaming 4 件）。
  `tools/gen_moonbit.py` が 1154 件すべての非同期ラッパー関数を生成します。
- リクエスト/レスポンスは protoJSON の lowerCamelCase ドキュメントです。送信前に descriptor
  由来のテーブルで検証します（unknown field の拒否、scalar/enum/int64-string/bytes-base64/
  Timestamp/oneof 相互排他の検査）。
- Unary は `Client::call`、server-streaming は `Client::call_stream` → `StreamReader::next_message`
  で、Connect envelope を増分デコードします（完了までバッファリングしません）。
- エラーは `SdkError::Api(TokulyError)` として送出され、HTTP status・Connect `code`/`message`/
  `details`・response metadata・`x-tokuly-error` の reason・非 JSON body の raw text をすべて保持します。
- Covers all **123 services / 1154 RPCs** (1150 unary + 4 server-streaming) with generated async
  wrappers, protoJSON lowerCamelCase bodies, descriptor-driven request validation, incremental
  server-streaming decode, and full Connect error preservation (`code`/`message`/`details`,
  metadata, `x-tokuly-error`, raw bodies). Unknown services/methods still send through the generic
  `call`/`call_stream` escape hatch (validation is skipped for names outside the catalog).

## 必要条件 / Requirements

- MoonBit toolchain (`moon`) — 動作確認は `moon 0.1.20261126` です。
  インストール: `curl -fsSL https://cli.moonbitlang.com/install/unix.sh | bash`
- Contract runner と mock server には Python 3（標準ライブラリのみ）を使います。
- Requires the MoonBit toolchain (`moon`; verified with `moon 0.1.20261126`) and Python 3
  (stdlib only) for the contract runner / mock server.

## インストール / Install

```sh
cd sdk/moonbit
moon check        # 依存解決と型検査（ネットワーク不要、初回は core の取得のみ）
```

外部パッケージ依存はありません（MoonBit 標準の `core` のみ）。

## 使い方 / Usage

```moonbit
let client = @tokulysdk.Client::new(@tokulysdk.ClientOptions::{
  base_url: "https://api.tokuly.example",
  access_token: Some("tokuly-access-token"),
  token_provider: None,           // または動的に取るクロージャ
  client_platform: Some("my-moon-app"),
  timeout_ms: None,               // connect-timeout-ms ヘッダとして送出
  extra_headers: Map([]),
  validate_requests: true,
})

// 生成ラッパー（1154 件のひとつ）
let caps = @tokulysdk.identity_v1_auth_service_get_auth_capabilities(
  client,
  @json.Json::object(Map([])),
)

// 任意の RPC（escape hatch）
let resp = client.call(
  "tokuly.search.v1.SearchService",
  "Search",
  must_parse("{\"query\":\"tokuly\"}"),
)

// server-streaming（増分デコード）
let reader = client.call_stream(
  "tokuly.geo.v1.LocationService",
  "WatchFriendLocations",
  @json.Json::object(Map([])),
)
while reader.next_message() is Some(msg) {
  println(msg.stringify())
}
```

エラー処理:

```moonbit
try {
  client.call(svc, method_name, body) |> ignore
} catch {
  @tokulysdk.SdkError::Api(api) => {
    // api.http_status / api.code / api.message / api.details /
    // api.reason (x-tokuly-error) / api.raw_body / api.headers
    eprintln(api.describe())
  }
  @tokulysdk.SdkError::Transport(msg) => eprintln("transport: \{msg}")
  @tokulysdk.SdkError::Validation(msg) => eprintln("request: \{msg}")
  _ => eprintln("unexpected failure")
}
```

最小例は `examples/basic/main.mbt` を参照してください（mock に対して実行できます）。

## ビルド・テスト / Build & test

```sh
cd sdk/moonbit

moon check                      # 型検査（警告ゼロを維持）
moon test                       # MoonBit ユニットテスト 24 件（wasm）
moon test --target native       # 同上（native）
moon build --target native cmd/tokuly examples/basic

python3 tests/mock_server.py 18098 &   # contract 用 mock（stdlib のみ）
TOKULY_BASE_URL=http://127.0.0.1:18098 moon run examples/basic

python3 tests/contract_runner.py  # E2E: CLI 実バイナリ駆動で 10 vector + coverage + 再現性
```

`tests/contract_runner.py` は `sdk/contract/cases.json` の 10 vector すべて（unary 成功・
bearer・nested・enum・repeated・int64・bytes・Timestamp・oneof・Connect エラー・非 JSON
ゲートウェイエラー・streaming 成功・streaming エラー）を、実際にビルドした MoonBit
バイナリで検証します。外部の Tokuly 認証情報は不要です。

再生成（proto 更新時）:

```sh
python3 ../../ir/generate.py   # IR/catalog を descriptor から再生成
python3 tools/gen_moonbit.py   # sdk/moonbit/gen_*.mbt を再生成（末尾で moon fmt を実行）
```

生成の再現性は contract runner が自動検査します（regen 前後の全ファイルハッシュ比較）。

## サポート範囲と制限 / Support tier & limitations

- **Tier 2** です。Typed な protobuf struct は提供しません（MoonBit に保守された protobuf
  generator/runtime が存在しないため）。全 RPC を descriptor ベースの動的ラッパーで提供する
  Tier 2 としては完全なカバレッジです。
- Well-known 型は `google.protobuf.Timestamp` のみ使用されており（IR 全体で 472 参照）、
  RFC 3339 文字列として検証します。`Struct`/`Any`/`FieldMask` 等は Tokuly API に存在しません。
- Client-streaming / bidi-streaming RPC は現状存在しません（将来 IR の `kind` 拡張で対応）。
- `timeout_ms` は `connect-timeout-ms` ヘッダとして送出します（サーバ側強制）。クライアント側の
  打ち切りは MoonBit の構造化並行処理（`@async.with_timeout` 等）でラップしてください。
- Token refresh rotation は行いません（固定 token または `token_provider`）。
- `Int` はツールチェーンの canonicalize により生成コード・整形後コードでは `Int32` と表記
  されます（このツールチェーンでは同一型です）。
- This is a **Tier 2** SDK: no typed protobuf structs (no maintained MoonBit protobuf
  generator/runtime exists); complete coverage via descriptor-driven dynamic wrappers instead.
  The only well-known type in use is `google.protobuf.Timestamp` (RFC 3339). No
  client/bidi streaming RPCs exist yet. `timeout_ms` is sent as `connect-timeout-ms`
  (server-enforced); wrap calls with `@async.with_timeout` for client-side cancellation.
  No token refresh rotation (fixed token or `token_provider`).

## 構成 / Layout

```text
sdk/moonbit/
  moon.mod moon.pkg        モジュール定義（tokuly/tokulysdk, MIT, 0.1.0）
  client.mbt              Client/ClientOptions/StreamReader（unary + streaming）
  connect.mbt             Connect ヘッダ/envelope/end-frame/エラー変換
  catalog.mbt             RpcInfo/RpcKind + 検索・命名ユーティリティ
  validate.mbt            descriptor 駆動バリデータ
  error.mbt               TokulyError/SdkError/ConnectCode
  json_util.mbt           Json アクセサ（非推奨 as_* の代替）
  gen_*.mbt               生成コード（123 services / 1154 wrappers / 全 message・enum 表）
  cmd/tokuly/             CLI（contract runner が駆動する実バイナリ）
  examples/basic/         最小実行例
  tests/                  mock_server.py + contract_runner.py（stdlib のみ）
  tools/gen_moonbit.py    生成器（入力は IR/catalog のみ、.proto 直読なし）
```
