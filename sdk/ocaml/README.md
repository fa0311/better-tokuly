# Tokuly OCaml SDK

Tokuly API のための OCaml クライアント (**Tier 2: generated dynamic SDK**)。
全 123 service / 1154 RPC を、compiler-validated な descriptor 由来の生成コードで
カバーします。メッセージ型は `Yojson.Safe.t` の protoJSON 値として扱い、送信前に
`sdk/ir/api.json` 由来のフィールド表で検証します。

## 対応範囲 (support tier)

- Tier 2 (dynamic): OCaml には成熟した protobuf 生成ランタイムがないため、typed
  message binding ではなく **descriptor-driven dynamic SDK** です。README 末尾の
  制限事項も参照してください。
- unary RPC: `Client.call` (+ サービス毎の生成モジュール、例:
  `Clients_gen.Identity_V1_AuthService.sign_in`)
- server-streaming RPC (4 件): `Client.call_stream` / `Client.call_stream_list`
  (+ 生成モジュールの `watch_*` 関数)。Connect envelope を incremental に
  decode するため、全件 buffer しません。
- Connect JSON (`application/json` / `application/connect+json`) を使用します。
  Connect binary (protobuf) は使いません。
- エラーは例外 `Tokuly_error.Tokuly_error` で返し、HTTP status / Connect の
  `code`・`message`・`details` / response header / `x-tokuly-error` の reason /
  非 JSON body の raw text をすべて保持します。

## 必要条件

- OCaml >= 4.13、dune >= 2.9、`yojson` >= 1.7 (Debian/Ubuntu: `ocaml dune
  libyojson-ocaml-dev ocaml-findlib`)
- 生成スクリプトとテスト実行には Python 3 (標準ライブラリのみ)

## インストール / ビルド / テスト

```bash
cd sdk/ocaml
dune build
dune test                                  # 単体 + contract テスト (fake transport)
python3 test/run_tests.py                  # 上記 + 実 HTTP の e2e + カバレッジチェック
```

`run_tests.py` は認証情報を一切使わず、ローカルの `test/mock_server.py` に対して
`sdk/contract/cases.json` 相当の 10 ベクター (unary 成功 / Connect エラー /
非 JSON ゲートウェイエラー / ストリーミング成功・エラー) を検証します。

## 使い方

```ocaml
let config =
  Config.make ~base_url:"https://tokuly.example"
    ~access_token:(Sys.getenv "TOKULY_ACCESS_TOKEN")
    ~client_platform:"my-ocaml-app" ()
in
let client = Client.make config in

(* 生成済みサービスモジュール (型ではなく名前解決は descriptor レジストリ) *)
let caps =
  Clients_gen.Identity_V1_AuthService.get_auth_capabilities client
    ~request:(`Assoc [])
in

(* 低レベル API (escape hatch): 任意の service/method を直接指定 *)
let handle =
  Client.call client ~service:"tokuly.identity.v1.AuthService"
    ~method_name:"CheckHandle" ~request:(`Assoc [ ("handle", `String "alice") ])
in

(* server streaming: フレーム到着ごとに on_message が呼ばれる *)
Clients_gen.Geo_V1_LocationService.watch_friend_locations client
  ~request:(`Assoc []) ~on_message:(fun frame ->
    print_string (Yojson.Safe.to_string frame);
    print_newline ())
```

`access_token` の代わりに `~token_provider:(fun () -> ...)` を渡すと、
呼び出しごとにトークンを解決できます (refresh/rotation 自体は SDK の責務外です)。
`~validate:false` を渡すと送信前検証を無効化できます。

エラーハンドリング:

```ocaml
try ... with
| Tokuly_error.Tokuly_error e ->
    Printf.eprintf "status=%d code=%s reason=%s msg=%s\n"
      e.Tokuly_error.http_status e.Tokuly_error.code
      (Option.value ~default:"-" e.Tokuly_error.tokuly_reason)
      e.Tokuly_error.message
| Client.Invalid_request msg -> (* 未知 service/method、検証失敗など *)
    Printf.eprintf "invalid request: %s\n" msg
```

例は `examples/` (`get_auth_capabilities.ml`, `watch_locations.ml`) を参照。
モックサーバーに対する実行例:

```bash
python3 test/mock_server.py --port 18080 &
TOKULY_BASE_URL=http://127.0.0.1:18080 dune exec examples/get_auth_capabilities.exe
TOKULY_BASE_URL=http://127.0.0.1:18080 dune exec examples/watch_locations.exe
```

## 生成コードの管理

`lib/descriptors_gen.ml` (全 message/enum 表)、`lib/services_gen.ml`
(レジストリ)、`lib/clients_gen.ml` (サービス別モジュール) は生成物であり、
手で編集しません。再生成:

```bash
python3 tools/generate.py            # sdk/ir/api.json + sdk/catalog/rpcs.json から生成
python3 tools/generate.py --check    # drift 検査
python3 tools/check_coverage.py     # 全 service/RPC/型表の存在検査
```

## 制限事項

- メッセージは型付きレコードではなく protoJSON (`Yojson.Safe.t`) です
  (Tier 2 の動的 SDK であるため)。フィールド名は protoJSON の lowerCamelCase を
  そのまま使います。未知フィールド・型不一致・oneof 違反は送信前に
  `Client.Invalid_request` で失敗します。
- `Transport.Unix_http` (stdlib のみ) は `http://` 専用です。`https://`
  エンドポイントには `Transport.Curl` (curl バイナリ使用) か、独自の
  `TRANSPORT` 実装 (cohttp 等) を `Client.make ~transport` に渡してください。
  既定の `Transport.Auto` は scheme を見て両者を切り替えます。
- `timeout_ms` は現状、TCP connect には適用されず curl の `--max-time`
  経由でのみ有効です。全体 deadline が必要な場合は呼び出し側で管理してください。
- int64/uint64 の範囲検査は桁数ベースの寛容な検査です (文字列形式を推奨)。
- `google.protobuf.Any` / `Struct` / `ListValue` 等は検証を素通しします。

---

## English

An OCaml client for the Tokuly API (**Tier 2: generated dynamic SDK**).
It covers all 123 services / 1154 RPCs with code generated from the
compiler-validated descriptors. Messages are protoJSON values
(`Yojson.Safe.t`), validated before sending against field tables derived
from `sdk/ir/api.json`.

### Scope (support tier)

- Tier 2 (dynamic): OCaml has no mature protobuf code generator/runtime, so
  this is a **descriptor-driven dynamic SDK**, not a typed message binding.
  See Limitations below.
- Unary RPCs: `Client.call` plus one generated module per service (e.g.
  `Clients_gen.Identity_V1_AuthService.sign_in`).
- Server-streaming RPCs (4): `Client.call_stream` / `Client.call_stream_list`
  plus generated `watch_*` functions. Connect envelopes are decoded
  incrementally; the stream is never fully buffered.
- Wire format is Connect JSON (`application/json` /
  `application/connect+json`); Connect binary protobuf is not used.
- Failures raise `Tokuly_error.Tokuly_error`, preserving HTTP status, Connect
  `code`/`message`/`details`, response headers, the `x-tokuly-error` reason
  and the raw text of non-JSON bodies.

### Requirements

- OCaml >= 4.13, dune >= 2.9, `yojson` >= 1.7 (Debian/Ubuntu: `ocaml dune
  libyojson-ocaml-dev ocaml-findlib`)
- Python 3 (stdlib only) for the generator and test runner

### Install / build / test

```bash
cd sdk/ocaml
dune build
dune test                  # unit + contract tests (fake transport, no network)
python3 test/run_tests.py  # above + real-HTTP e2e + coverage check
```

`run_tests.py` uses no credentials: it runs the 10 contract vectors
(unary success, Connect error, non-JSON gateway error, streaming
success/error, mirroring `sdk/contract/cases.json`) against the local
`test/mock_server.py`.

### Use

```ocaml
let config =
  Config.make ~base_url:"https://tokuly.example"
    ~access_token:(Sys.getenv "TOKULY_ACCESS_TOKEN")
    ~client_platform:"my-ocaml-app" ()
in
let client = Client.make config in
let caps =
  Clients_gen.Identity_V1_AuthService.get_auth_capabilities client
    ~request:(`Assoc [])
```

Pass `~token_provider:(fun () -> ...)` instead of `~access_token` to resolve
the token per call (refresh/rotation stays the caller's responsibility).
Pass `~validate:false` to skip pre-send validation (escape hatch).
See `examples/` for runnable samples, including a streaming consumer.

### Regeneration

`lib/descriptors_gen.ml`, `lib/services_gen.ml` and `lib/clients_gen.ml`
are generated — never edit by hand:

```bash
python3 tools/generate.py            # from sdk/ir/api.json + sdk/catalog/rpcs.json
python3 tools/generate.py --check    # drift check
python3 tools/check_coverage.py     # every service/RPC/type-table present
```

### Limitations

- Messages are untyped protoJSON (`Yojson.Safe.t`), not records (Tier 2).
  Field names are protoJSON lowerCamelCase. Unknown fields, shape
  mismatches and oneof violations fail fast with `Client.Invalid_request`.
- `Transport.Unix_http` (stdlib only) speaks `http://`. For `https://`
  endpoints use `Transport.Curl` (needs the curl binary) or inject your own
  `TRANSPORT` (e.g. over cohttp) via `Client.make ~transport`. The default
  `Transport.Auto` dispatches on the URL scheme.
- `timeout_ms` currently only applies via curl's `--max-time`; manage an
  overall deadline on the caller side if needed.
- int64/uint64 range checks are lenient (digit-count based); prefer the
  protoJSON string form.
- `google.protobuf.Any` / `Struct` / `ListValue` and similar pass validation
  unchecked.
