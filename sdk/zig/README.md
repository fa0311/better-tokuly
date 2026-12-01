# Tokuly Zig SDK（と English README below）

Tokuly API 全体（123 サービス / 1154 RPC）を Zig から呼ぶための SDK です。

## サポート tier と位置づけ

**Tier 2: generated dynamic SDK（型付きではない旨を明記）** です。

- Zig には、メンテナンスされている実用的な protobuf generator / runtime が存在しません（`protobuf-es` や `prost` に相当するものがない）。そのため、メッセージ型を Zig の struct として静的生成することはせず、**protoJSON ドキュメント（`[]const u8` ⇄ パース済み JSON）** でリクエスト/レスポンスを運びます。
- ただし「型なしラッパーで全 RPC を呼べるだけ」の下書きではありません。`sdk/catalog/rpcs.json`（protobuf `FileDescriptorSet` 由来の compiler-validated なカタログ）から **全 1154 RPC の service/method ラッパー** を生成しており、手書きのサービス名・メソッド名文字列をユーザーが書く必要はありません。service 名・メソッド名・パス・unary/streaming 種別・request/response 型名はすべて生成物として固定されています。
- 将来 Zig 向けの成熟した protobuf 実装が現れた場合は、この SDK の transport/error/stream 層を残したまま、生成メッセージ型に置き換える設計です。

## 必要条件

- Zig 0.15.x（`zig version` で確認。開発・検証は 0.15.2）
- 外部依存なし（stdlib のみ: `std.http.Client`, `std.json`, `std.net`）
- 実 API を叩く場合のみ Bearer token が必要です。テストはローカル mock のみで実行できます。

## install / build / test / example

```bash
cd sdk/zig
zig build            # 静的ライブラリをビルド
zig build test       # 全テスト（ローカル mock server のみ。認証情報不要）
zig build run-basic  # example 実行（引数で base URL を指定可）
python3 tools/generate.py   # 生成コードの再生成（後述）
python3 tests/smoke.py       # Zig 不要のオフライン smoke チェック
```

生成コードの更新（proto 変更時）:

```bash
python3 ../../sdk/ir/generate.py  # 上位で IR/catalog を再生成（repo 共通手順）
python3 tools/generate.py         # src/generated/*.zig を再生成
git diff --stat src/generated/    # 差分を確認（手書き修正は禁止）
```

## 使い方

```zig
const std = @import("std");
const tokuly = @import("tokuly");

var client = try tokuly.TokulyClient.init(allocator, .{
    .base_url = "https://api.tokuly.example",
    .access_token = "tok_...",
    .client_platform = "my-app/1.0 (zig)",
});
defer client.deinit();

// 生成済みラッパー（unary）: サービス名・メソッド名の手書き文字列は不要。
var auth = client.service(tokuly.services.tokuly.identity.v1.AuthService);
var caps = try auth.getAuthCapabilities("{}");
defer caps.deinit();

// 低レベル escape hatch: 任意の service/method を直接呼ぶ。
var doc = try client.callUnary(
    "tokuly.identity.v1.AuthService",
    "GetAuthCapabilities",
    "{}",
);
defer doc.deinit();

// server-streaming: メッセージ到着ごとに逐次 yield（全件 buffer しない）。
var locations = client.service(tokuly.services.tokuly.geo.v1.LocationService);
var stream = try locations.watchFriendLocations("{}");
defer stream.deinit();
while (try stream.next()) |*message| {
    defer message.deinit();
    // message.value: std.json.Value
}
```

トークンは静的文字列（`accessToken`）または同期コールバック（`tokenProvider`、優先）で渡します。初版では refresh token rotation は行いません（他 SDK と同じ）。

## transport / エラー仕様

- unary: `POST {baseUrl}/{service}/{Method}`、`Content-Type: application/json`。
- streaming（4 RPC）: `Content-Type: application/connect+json`、Connect envelope（5byte ヘッダ + payload）を到着順に decode。end-frame の `{"error": {...}}` はエラーとして返します。
- 全 RPC で `connect-protocol-version: 1` を送信。`Authorization: Bearer <token>`、`x-tokuly-client`（設定時のみ）を付与。
- 失敗は `error.TokulyApiError` として返り、`client.lastError()` で次を取得できます。
  - HTTP status、`code` / `message` / `details`（Connect error）、全レスポンスヘッダ、`x-tokuly-error` の reason、非 JSON gateway の raw body。
- Connect binary（`application/proto`）は未対応です。Zig に protobuf runtime がないため JSON のみです。制限事項として明記します。

## 制約・既知の制限

1. **メッセージ型は生成しません**（Tier 2）。リクエストは protoJSON 文字列、レスポンスは `std.json.Value` です。int64 は文字列、bytes は base64、Timestamp は RFC 3339、enum は文字列、oneof は単一メンバという規約は `src/protojson.zig` の helper と contract test で検証しますが、schema による厳密な validation（必須 field の有無など）は行いません。
2. **Connect binary 未対応**（JSON のみ）。
3. **redirect**: unary は `std.http.Client` の既定に従います。streaming では redirect を追いません。
4. **`timeout_ms` は予約項目**です。現行 Zig の `std.http.Client` に timeout 設定がなく、OS 既定に依存します。API 互換のため項目だけ保持しています。
5. クライアント 1 インスタンスは同時 1 call までです。並行利用はインスタンスを分けてください（`lastError` スロット共有のため）。

## ディレクトリ構成

```text
sdk/zig/
  build.zig / build.zig.zon   Zig パッケージ（依存なし）
  tools/generate.py            rpcs.json → src/generated/*.zig（決定的生成）
  src/tokuly.zig               公開 root（再 export）
  src/config.zig               base URL / token / platform
  src/connect.zig              Connect 定数・error 解析・envelope framing
  src/protojson.zig            protoJSON 規約 helper（int64/bytes/enum/Timestamp）
  src/client.zig               std.http.Client ベース transport + Stream
  src/generated/catalog.zig    生成: 123 service / 1154 RPC descriptor
  src/generated/services.zig   生成: 全 RPC ラッパー（nested namespace）
  src/test_server.zig          テスト専用 HTTP/1.1 mock（test 時のみ）
  src/contract_tests.zig       contract test + 全件 sweep
  tests/smoke.py               Zig 不要の coverage/再現性チェック
  examples/basic.zig           unary + streaming の最小例
```

---

# Tokuly Zig SDK (English)

A Zig client for the whole Tokuly API (123 services / 1154 RPCs).

## Support tier

**Tier 2: generated dynamic SDK (explicitly not a typed SDK).**

- Zig has no maintained, production-grade protobuf generator/runtime (nothing comparable to `protobuf-es` or `prost`), so message types are not generated as Zig structs. Requests and responses travel as **protoJSON documents** (`[]const u8` in, parsed JSON out).
- This is not a typeless draft: **wrappers for all 1154 RPCs** are generated from `sdk/catalog/rpcs.json` (the compiler-validated catalog derived from the protobuf `FileDescriptorSet`, never from `.proto` text). Callers never hand-write service or method name strings; names, paths, streaming kinds, and request/response type names are all fixed in generated code.
- If a mature Zig protobuf implementation appears, the plan is to swap in generated message types while keeping this transport/error/streaming layer.

## Requirements

- Zig 0.15.x (developed and verified with 0.15.2)
- No dependencies (stdlib only: `std.http.Client`, `std.json`, `std.net`)
- A bearer token is only needed for the real API. Tests run against a local mock only.

## Install / build / test / example

```bash
cd sdk/zig
zig build            # build the static library
zig build test       # all tests (local mock server only, no credentials)
zig build run-basic  # run the example (pass a base URL as an argument)
python3 tools/generate.py   # regenerate generated code (see below)
python3 tests/smoke.py      # offline smoke check, no Zig needed
```

After proto changes:

```bash
python3 ../../sdk/ir/generate.py  # regenerate IR/catalog (shared repo step)
python3 tools/generate.py         # regenerate src/generated/*.zig
git diff --stat src/generated/    # review the diff (never hand-edit generated files)
```

## Usage

```zig
var client = try tokuly.TokulyClient.init(allocator, .{
    .base_url = "https://api.tokuly.example",
    .access_token = "tok_...",
});
defer client.deinit();

// Generated wrapper (unary); no hand-written name strings.
var auth = client.service(tokuly.services.tokuly.identity.v1.AuthService);
var caps = try auth.getAuthCapabilities("{}");
defer caps.deinit();

// Low-level escape hatch for any service/method.
var doc = try client.callUnary("tokuly.identity.v1.AuthService", "GetAuthCapabilities", "{}");
defer doc.deinit();

// Server streaming: each message is yielded as its envelope arrives.
var locations = client.service(tokuly.services.tokuly.geo.v1.LocationService);
var stream = try locations.watchFriendLocations("{}");
defer stream.deinit();
while (try stream.next()) |*message| {
    defer message.deinit();
    // message.value: std.json.Value
}
```

Tokens come from a static string (`accessToken`) or a synchronous callback (`tokenProvider`, which wins). No refresh-token rotation in this version, same as the other SDKs.

## Transport / error contract

- Unary: `POST {baseUrl}/{service}/{Method}` with `Content-Type: application/json`.
- Streaming (4 RPCs): `Content-Type: application/connect+json`; Connect envelopes (5-byte header + payload) decoded incrementally as they arrive. An end frame carrying `{"error": {...}}` is returned as an error.
- `connect-protocol-version: 1` on every RPC, plus `Authorization: Bearer <token>` and `x-tokuly-client` when configured.
- Failures surface as `error.TokulyApiError`; inspect `client.lastError()` for HTTP status, Connect `code`/`message`/`details`, all response headers, the `x-tokuly-error` reason, and the raw body of non-JSON gateway errors.
- Connect binary (`application/proto`) is not supported: without a Zig protobuf runtime, JSON is the only wire format.

## Limitations

1. **No generated message types** (Tier 2): protoJSON strings in, `std.json.Value` out. protoJSON conventions (int64-as-string, base64 bytes, RFC 3339 timestamps, string enums, single-member oneofs) are enforced by helpers in `src/protojson.zig` and the contract tests, but there is no strict schema validation (e.g. required-field checks).
2. **Connect JSON only**, no binary format.
3. **Redirects**: unary follows `std.http.Client` defaults; streams never follow redirects.
4. **`timeout_ms` is reserved**: current Zig `std.http.Client` exposes no timeout knob, so OS defaults apply. The field exists for API stability.
5. One in-flight call per client instance; use separate instances for concurrent use (they share the `lastError` slot).

## Layout

```text
sdk/zig/
  build.zig / build.zig.zon   dependency-free Zig package
  tools/generate.py            rpcs.json -> src/generated/*.zig (deterministic)
  src/tokuly.zig               public root (re-exports)
  src/config.zig               base URL / token / platform
  src/connect.zig              Connect constants, error parsing, envelope framing
  src/protojson.zig            protoJSON convention helpers
  src/client.zig               std.http.Client transport + Stream iterator
  src/generated/catalog.zig    generated: 123 services / 1154 RPC descriptors
  src/generated/services.zig   generated: wrapper for every RPC
  src/test_server.zig          test-only HTTP/1.1 mock
  src/contract_tests.zig       contract tests + full-coverage sweep
  tests/smoke.py               coverage/reproducibility check without Zig
  examples/basic.zig           minimal unary + streaming example
```
