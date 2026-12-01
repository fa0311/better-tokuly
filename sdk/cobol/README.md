# Tokuly COBOL SDK（Tier 3: transport / bindings）

COBOL 用の Tokuly API クライアントです。**Tier 3（transport/bindings）**に属します。
COBOL には保守された protobuf ランタイムも HTTP クライアントも存在しないため、
「型付き SDK」とは名乗りません。代わりに次を提供します。

- COBOL らしい `CALL` インタフェース（`TOKULY-CLIENT` / `TOKULY-STREAM` /
  `TOKULY-LOOKUP`）と copybook（`copybooks/` + 生成 `generated/`）
- 生成カタログ由来の全 RPC カバレッジ（123 サービス / 1154 RPC、手書きの摘み食いなし）
- Connect JSON トランスポートを行う標準ライブラリのみのヘルパー（`bin/tokuly-cobol`）
- Wire 仕様の共通ルール準拠：`POST {baseUrl}/{service}/{method}`、
  `Connect-Protocol-Version: 1`、Bearer トークン、protoJSON lowerCamelCase、
  エラー保持（HTTP status / Connect code・message・details / response headers /
  `x-tokuly-error` / 非 JSON body の raw text）

## 必要条件

- Python 3.8+（標準ライブラリのみ。`bin/tokuly-cobol` とテスト用 mock に使用）
- GnuCOBOL 3.x（COBOL ソースのコンパイルに使用。未導入でも CLI・テストは動作）

## インストール / ビルド / テスト

```sh
cd sdk/cobol
make generate   # rpcs.json/IR から generated/ を再生成（通常は不要、commit 済み）
make check      # 生成物がカタログと一致するか検証
make build      # COBOL サンプルを build/ にコンパイル（cobc が必要）
make test       # 契約テスト + カバレッジテスト（認証情報不要）
```

`bin/` を `PATH` に入れると `tokuly-cobol` を直接使えます。

## 使い方（COBOL）

```cobol
       COPY "TOKULY-CONFIG.cpy".
       COPY "TOKULY-REQUEST.cpy".
       COPY "TOKULY-RESULT.cpy".
      * ... base-url / token / service / method / file を設定 ...
       CALL "TOKULY-CLIENT" USING TOKULY-CONFIG TOKULY-REQUEST
           TOKULY-RESULT
       END-CALL
       IF TOKULY-OK
           DISPLAY "OK"
       ELSE
           DISPLAY TOKULY-CONNECT-CODE TOKULY-ERR-REASON
       END-IF
```

`TOKULY-TRANSPORT` が空白なら `tokuly-cobol` を `PATH` から起動します。
別途指定も可（例：`"python3 /opt/tokuly/sdk/cobol/bin/tokuly-cobol"`）。
トークンが空白なら `TOKULY_ACCESS_TOKEN` 環境変数を使います。
完全な例は `examples/HELLO.cbl`（unary）と `examples/WATCH.cbl`（streaming）。

## 使い方（CLI / shell binding）

```sh
export TOKULY_ACCESS_TOKEN=...
echo '{}' > req.json
tokuly-cobol unary --base-url https://api.tokuly.example \
  --service tokuly.identity.v1.AuthService \
  --method GetAuthCapabilities --request-file req.json \
  --output resp.json --error-file err.json --result-file result.txt
echo FUZZ='{"handle":"alice"}' > /dev/null  # 任意の protoJSON を透過転送
tokuly-cobol stream --base-url https://api.tokuly.example \
  --service tokuly.geo.v1.LocationService \
  --method WatchFriendLocations --request-file req.json \
  --output-dir ./frames
tokuly-cobol catalog --service tokuly.geo.v1.LocationService
```

終了コード：`0` 成功、`1` 使用法・不明な service/method、`2` RPC エラー応答
（Connect エラー・gateway エラー・end-frame エラー。詳細は error JSON）、
`3` 通信障害（接続拒否・タイムアウト）。

## 生成コード

`generated/` は commit 済みで手編集禁止です。`proto/` 更新後は：

```sh
python3 sdk/ir/generate.py        # IR/カタログ再生成（repo root）
python3 sdk/cobol/tools/generate_cobol.py   # COBOL 生成物再生成
```

`generate_cobol.py --check` は CI 的な drift 検出に使えます（テスト内でも実行）。

## 対応範囲

- 全 123 サービス / 1154 RPC（unary 1150 + server-streaming 4）を生成カタログで
  カバー。`TOKULY-LOOKUP` で `(service, method)` → Connect path/kind を解決。
- protoJSON の lowerCamelCase・nested・enum・repeated・int64（文字列）・
  bytes（base64）・Timestamp・oneof は透過転送＋契約テストで検証。
- server-streaming は Connect envelope framing を逐次 decode し、
  `FRAME-nnnnnn.JSON` + `END.JSON` に格納（一括 buffer しない）。

## 制約（Tier 3 として文書化）

- 型付き protobuf ではない：request/response は protoJSON ファイル。
  schema validation は JSON 構文のみ（descriptor 駆動の型検査はしない）。
- Connect binary（proto）には非対応。Connect JSON のみ。
- client/bidi streaming は未実装（現行 API に存在しないため問題なし）。
- 非同期 cancel はなし。`TOKULY-TIMEOUT-SECS` によるタイムアウトのみ。
- トークンの自動 refresh/rotation はなし（固定値または環境変数）。
- `CALL "SYSTEM"` の終了コードは GnuCOBOL の wait-status と素の exit code の
  両方を受け付けるよう正規化しているが、他 COBOL 処理系では未検証。

---

# Tokuly COBOL SDK (Tier 3: transport / bindings)

A Tokuly API client for COBOL. This is a **Tier 3 (transport/bindings)** SDK:
there is no maintained COBOL protobuf runtime or HTTP client, so this package
does **not** claim to be a typed SDK. It provides:

- Idiomatic COBOL `CALL` programs (`TOKULY-CLIENT` / `TOKULY-STREAM` /
  `TOKULY-LOOKUP`) with copybooks (`copybooks/` plus generated `generated/`)
- Full RPC coverage from the generated catalog (123 services / 1154 RPCs,
  nothing hand-picked)
- A stdlib-only Connect JSON transport helper (`bin/tokuly-cobol`)
- Shared wire rules: `POST {baseUrl}/{service}/{method}`,
  `Connect-Protocol-Version: 1`, bearer tokens, protoJSON lowerCamelCase, and
  error preservation (HTTP status / Connect code+message+details / response
  headers / `x-tokuly-error` / raw text of non-JSON bodies)

## Requirements

- Python 3.8+ (stdlib only; runs `bin/tokuly-cobol` and the test mock)
- GnuCOBOL 3.x (to compile the COBOL sources; CLI and tests work without it)

## Install / build / test

```sh
cd sdk/cobol
make generate   # regenerate generated/ from rpcs.json/IR (rarely needed)
make check      # verify generated files match the catalog
make build      # compile COBOL examples into build/ (needs cobc)
make test       # contract + coverage tests (no credentials needed)
```

Add `bin/` to `PATH` to use `tokuly-cobol` directly.

## Use (COBOL)

```cobol
       COPY "TOKULY-CONFIG.cpy".
       COPY "TOKULY-REQUEST.cpy".
       COPY "TOKULY-RESULT.cpy".
      * ... set base-url / token / service / method / files ...
       CALL "TOKULY-CLIENT" USING TOKULY-CONFIG TOKULY-REQUEST
           TOKULY-RESULT
       END-CALL
       IF TOKULY-OK
           DISPLAY "OK"
       ELSE
           DISPLAY TOKULY-CONNECT-CODE TOKULY-ERR-REASON
       END-IF
```

Blank `TOKULY-TRANSPORT` runs `tokuly-cobol` via `PATH`; an explicit command
such as `"python3 /opt/tokuly/sdk/cobol/bin/tokuly-cobol"` also works.
A blank token falls back to `TOKULY_ACCESS_TOKEN`. See `examples/HELLO.cbl`
(unary) and `examples/WATCH.cbl` (streaming) for complete programs.

## Use (CLI / shell binding)

```sh
export TOKULY_ACCESS_TOKEN=...
echo '{}' > req.json
tokuly-cobol unary --base-url https://api.tokuly.example \
  --service tokuly.identity.v1.AuthService \
  --method GetAuthCapabilities --request-file req.json \
  --output resp.json --error-file err.json --result-file result.txt
tokuly-cobol stream --base-url https://api.tokuly.example \
  --service tokuly.geo.v1.LocationService \
  --method WatchFriendLocations --request-file req.json \
  --output-dir ./frames
tokuly-cobol catalog --service tokuly.geo.v1.LocationService
```

Exit codes: `0` success, `1` usage/unknown service or method, `2` RPC error
response (Connect error, gateway error, end-frame error; details in the error
JSON), `3` transport failure (refused/timed out).

## Generated code

`generated/` is committed and must not be edited by hand. After `proto/`
changes:

```sh
python3 sdk/ir/generate.py                  # regenerate IR/catalog (repo root)
python3 sdk/cobol/tools/generate_cobol.py   # regenerate COBOL artifacts
```

`generate_cobol.py --check` detects drift (also exercised by the tests).

## Coverage

- All 123 services / 1154 RPCs (1150 unary + 4 server-streaming) covered by
  the generated catalog; `TOKULY-LOOKUP` resolves
  `(service, method)` to Connect path/kind.
- protoJSON lowerCamelCase, nesting, enums, repeated fields, int64-as-string,
  bytes-as-base64, Timestamps, and oneof members pass through and are
  contract-tested.
- Server streaming decodes Connect envelope framing incrementally into
  `FRAME-nnnnnn.JSON` + `END.JSON` (never buffered whole).

## Limitations (documented as Tier 3)

- Not a typed protobuf SDK: requests/responses are protoJSON files; only
  JSON-syntax validation, no descriptor-driven type checking.
- No Connect binary (proto) support; Connect JSON only.
- No client/bidi streaming (the current API has none, so nothing is lost).
- No async cancellation; `TOKULY-TIMEOUT-SECS` timeouts only.
- No token refresh/rotation (static value or environment variable).
- `CALL "SYSTEM"` exit codes are normalized for both GnuCOBOL wait-status
  and plain exit codes, but unverified on non-GnuCOBOL runtimes.
