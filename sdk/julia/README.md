# Tokuly SDK for Julia

Julia 用 Tokuly SDK（Tier 2: 生成型 dynamic SDK）。Tokuly 公開 API 全面（123 service / 1154 RPC）を、Julia らしいパッケージとして提供します。実行時依存は [HTTP.jl](https://github.com/JuliaWeb/HTTP.jl) と [JSON3.jl](https://github.com/quinnj/JSON3.jl) のみです。

> **Tier 2 の注意（型なしの言い訳にしません）**: Julia には proto3 の well-known type / protoJSON / Connect に対応した成熟 protobuf ランタイム（`ProtoBuf.jl` は proto2 中心でメンテナンス停滞）がないため、静的生成メッセージ型ではなく **descriptor 駆動の dynamic メッセージ** を採用しています。ただし全 RPC の wrapper・service 定数・validation・streaming は `sdk/catalog/rpcs.json` / `sdk/ir/api.json` から**生成**しており、手書きの抜粋クライアントではありません。詳細は「サポート範囲と制限」参照。

## インストール / セットアップ

```bash
julia --project=sdk/julia -e 'using Pkg; Pkg.instantiate()'
```

Julia 1.10 以上が必要です（1.10.5 で検証）。

## ビルド（再生成）

`src/Generated.jl`（123 service module・1154 関数）と `src/ir_compact.json`（validation 用 index）は生成物です。proto 更新時は：

```bash
cd sdk/julia
python3 gen/generate.py
```

`gen/generate.py` は `sdk/catalog/rpcs.json` と `sdk/ir/api.json` の descriptor ハッシュ一致を assert してから生成します（`.proto` テキストの regex 解析はしません）。

## 使い方

```julia
using Tokuly
using Tokuly.Services: IdentityV1_AuthService as Auth

client = TokulyClient(base_url="https://api.tokuly.example",
                      access_token="tok",            # 文字列 or () -> token
                      client_platform="my-app/1.0", # x-tokuly-client
                      timeout=30.0)

# サービス別クライアント（生成済み・全 RPC）
resp = Auth.check_handle(client, Dict("handle" => "alice"))

# 汎用呼び出し（1154 RPC すべて到達可能）
resp = call(client, "tokuly.identity.v1.AuthService", "CheckHandle",
            Dict("handle" => "alice"))

# Server streaming（incremental。collect も可）
using Tokuly.Services: GeoV1_LocationService as Locations
for msg in Locations.watch_friend_locations(client, Dict())
    println(msg["location"]["userId"])
end
```

リクエスト/レスポンスは protoJSON の `Dict`（lowerCamelCase キー）です。`int64` は `Integer` または文字列、`bytes` は `Vector{UInt8}` または base64 文字列、`Timestamp` は `DateTime` または RFC 3339 文字列、`enum` は `Symbol`/`String`/整数が使え、送信時に wire 形へ変換・検証されます。受信側ヘルパー：`as_int64` / `as_bytes` / `as_time`。

エラーは例外です（`ConnectError`: code・message・details・HTTP status・metadata・`x-tokuly-error` の reason を保持、`GatewayError`: 非 JSON ゲートウェイ応答の status と raw body を保持）。

## 例

```bash
julia --project=sdk/julia sdk/julia/examples/quickstart.jl
```

`TOKULY_BASE_URL` 未設定時は内蔵モックで動きます。実サーバー向けは `TOKULY_BASE_URL`（+ `TOKULY_ACCESS_TOKEN`）を設定してください。

## テスト

認証情報なし・ローカルのみで実行できます：

```bash
julia --project=sdk/julia sdk/julia/test/runtests.jl
```

内容：カバレッジ（123/1154/4 件の server-streaming + descriptor ハッシュ一致）、contract 10 ケース相当（unary 成功・headers・lowerCamelCase・nested・enum・repeated・int64・bytes・Timestamp・oneof・Connect エラー・非 JSON エラー・streaming 成功/エラー）、validation（oneof 違反・strict 未知フィールド・不正 enum/bytes/timestamp）、envelope codec の incremental decode、設定系。

## サポート範囲と制限

- 対象：unary 1150 件 + server streaming 4 件（`LocationService/WatchFriendLocations`・`WatchLiveShare`、`MediaService/WatchAsset`、`FriendService/DiscoverNearby`）= 全 1154 RPC。client/bidi streaming は現行 proto に存在しません（IR の `kind` 拡張で対応予定）。
- Transport は **Connect JSON**（unary: `application/json`、streaming: `application/connect+json`）。Connect binary（proto）は Julia 側ランタイムがないため未対応——サーバーは JSON も受け付けるため機能差はありません。
- メッセージは descriptor 検証つき `Dict`（静的型なし）。`ProtoBuf.jl` が proto3/protoJSON に対応次第、Tier 1 化を検討します。
- `strict_validation=true` で未知フィールドを拒否できます（既定は通過＝フォワード互換優先、ただし型不一致・oneof 違反は常に拒否）。

---

# Tokuly SDK for Julia (English)

Idiomatic Julia SDK for the Tokuly public API (Tier 2: generated dynamic SDK), covering the full surface: **123 services / 1154 RPCs**. Runtime dependencies are only HTTP.jl and JSON3.jl.

> **Tier 2 note:** Julia has no maintained protobuf runtime covering proto3 well-known types / protoJSON / Connect (`ProtoBuf.jl` is proto2-oriented and stale), so this SDK uses **descriptor-driven dynamic messages** instead of statically generated message types. It is still fully generated — every RPC wrapper, service constant, validation rule and streaming binding comes from `sdk/catalog/rpcs.json` / `sdk/ir/api.json`, not hand-picked snippets. See “Support scope and limitations”.

## Install / setup

```bash
julia --project=sdk/julia -e 'using Pkg; Pkg.instantiate()'
```

Requires Julia 1.10+ (developed and tested on 1.10.5).

## Build (regeneration)

`src/Generated.jl` (123 service modules, 1154 functions) and `src/ir_compact.json` (validation index) are generated. After proto changes:

```bash
cd sdk/julia
python3 gen/generate.py
```

The generator asserts the descriptor hashes of `sdk/catalog/rpcs.json` and `sdk/ir/api.json` agree first, and never regex-parses `.proto` text.

## Usage

```julia
using Tokuly
using Tokuly.Services: IdentityV1_AuthService as Auth

client = TokulyClient(base_url="https://api.tokuly.example",
                      access_token="tok",            # string or () -> token
                      client_platform="my-app/1.0", # x-tokuly-client header
                      timeout=30.0)

# Per-service client (generated, all RPCs):
resp = Auth.check_handle(client, Dict("handle" => "alice"))

# Generic escape hatch (reaches all 1154 RPCs):
resp = call(client, "tokuly.identity.v1.AuthService", "CheckHandle",
            Dict("handle" => "alice"))

# Server streaming is incremental (or collect() it):
using Tokuly.Services: GeoV1_LocationService as Locations
for msg in Locations.watch_friend_locations(client, Dict())
    println(msg["location"]["userId"])
end
```

Bodies are protoJSON `Dict`s with lowerCamelCase keys. `int64` accepts `Integer` or string, `bytes` accepts `Vector{UInt8}` or base64, `Timestamp` accepts `DateTime` or RFC 3339, enums accept `Symbol`/`String`/`Integer` — coerced and validated on send. Decode helpers: `as_int64` / `as_bytes` / `as_time`.

Failures are exceptions: `ConnectError` keeps code/message/details/HTTP status/metadata/`x-tokuly-error` reason; `GatewayError` keeps status plus the raw body of non-JSON responses.

## Example

```bash
julia --project=sdk/julia sdk/julia/examples/quickstart.jl
```

Runs against the bundled mock unless `TOKULY_BASE_URL` (and optionally `TOKULY_ACCESS_TOKEN`) is set.

## Tests

No credentials, localhost only:

```bash
julia --project=sdk/julia sdk/julia/test/runtests.jl
```

Covers: catalog coverage (123/1154/4 server-streaming + descriptor-hash match), all 10 contract-case equivalents (unary success, headers, lowerCamelCase, nested, enum, repeated, int64, bytes, Timestamp, oneof, Connect error, non-JSON error, streaming success/end-error), validation (oneof violations, strict unknown fields, bad enum/bytes/timestamp), incremental envelope decoding, and client configuration.

## Support scope and limitations

- All 1150 unary + 4 server-streaming RPCs (`LocationService/WatchFriendLocations`, `WatchLiveShare`, `MediaService/WatchAsset`, `FriendService/DiscoverNearby`). No client/bidi streaming exists in the current protos (covered by future IR `kind` extensions).
- **Connect JSON** transport (unary `application/json`, streaming `application/connect+json`). Connect binary protobuf is unsupported — no Julia runtime exists for it — with no functional gap since servers accept JSON.
- Messages are descriptor-validated `Dict`s, not static types. Tier 1 is reconsidered once a proto3/protoJSON-capable Julia runtime matures.
- `strict_validation=true` rejects unknown fields (default passes them for forward compatibility; type mismatches and oneof violations always throw).
