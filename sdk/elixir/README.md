# Tokuly SDK for Elixir

Tokuly API の Elixir 向け SDK です。Connect プロトコル（JSON）で Tokuly API 全面
（123 サービス / 1154 RPC）を呼び出せます。Hex 依存はゼロで、Erlang/OTP 標準ライブラリ
（`:inets`/`:httpc`、`:ssl`、`:crypto`）のみで動作します。

This is the Elixir SDK for the Tokuly API. It covers the full API surface
(123 services / 1154 RPCs) over the Connect JSON protocol with zero Hex
dependencies — only Erlang/OTP standard libraries.

## サポート tier / Support tier

**Tier 2（generated dynamic SDK）** です。Elixir 向けの maintained な protobuf
コード生成ランタイムが事実上ないため、static な typed struct ではなく
**descriptor 駆動の動的 SDK** として実装しています。

- 全 1154 RPC の wrapper は `sdk/catalog/rpcs.json` から生成します（手書きの抜粋なし）。
- メッセージは protoJSON の `lowerCamelCase` キーを持つ **plain map** です。
  `snake_case` の atom/string キーは `sdk/ir/api.json` 由来の descriptor
  （`Tokuly.Descriptors`）で自動正規化されます。
- `int64`/`uint64`（10進文字列化）、`bytes`（base64）、`google.protobuf.Timestamp`
 （`DateTime` からの RFC 3339 化）、enum、repeated、map、oneof（複数設定はエラー）を
  descriptor に従って処理します。
- 型付き struct が必要な場合は `protobuf`（elixir-protobuf）等の生成コードと
  本 SDK の transport を組み合わせてください。

**Tier 2 (generated dynamic SDK).** There is no maintained static protobuf
codegen runtime for Elixir, so this SDK is descriptor-driven rather than
statically typed: messages are plain maps with protoJSON lowerCamelCase keys,
normalized from idiomatic `snake_case` input via generated descriptors.

## 必要条件 / Requirements

- Elixir `~> 1.12`（動作確認: Elixir 1.17.3 / OTP 27）
- Hex パッケージ依存なし（`mix deps.get` 不要）
- Tested with Elixir 1.17.3 / OTP 27; requires Elixir `~> 1.12`, no Hex deps.

## インストール / Installation

```elixir
# mix.exs（Hex 公開後はバージョン指定に置き換え）
def deps do
  [{:tokuly, path: "../sdk/elixir"}]
end
```

```bash
mix deps.get
mix compile
```

## 使い方 / Usage

```elixir
client = Tokuly.new(
  base_url: "https://api.tokuly.example",
  access_token: "tokuly-token",          # 文字列 or 0-arity fun（都度解決）
  client_platform: "my-app/1.0",         # x-tokuly-client として送信
  timeout_ms: 30_000
)

# Unary RPC（service 別モジュール）
alias Tokuly.Services.Identity.V1.AuthService
{:ok, caps} = AuthService.get_auth_capabilities(client, %{})
# => %{"capabilities" => %{"passkeysAvailable" => true}}

# snake_case の atom も OK（protoJSON lowerCamelCase に正規化される）
{:ok, resp} = AuthService.sign_in(client, %{
  identifier: "alice",
  password: "secret",
  client: %{platform: "PLATFORM_ANDROID", device_name: "Pixel 10"},
  add_account: false
})

# 汎用呼び出し（service 名・method 名の文字列指定も可）
{:ok, resp} = Tokuly.call(client, "tokuly.identity.v1.AuthService", "CheckHandle", %{handle: "alice"})
{:ok, resp} = Tokuly.call(client, AuthService, :check_handle, %{handle: "alice"})

# Bang 版（失敗時は Tokuly.Error を raise）
caps = AuthService.get_auth_capabilities!(client, %{})
```

### Server streaming

```elixir
alias Tokuly.Services.Geo.V1.LocationService

{:ok, locations} = LocationService.watch_friend_locations(client, %{})

# 遅延 Enumerable（frame 単位で incremental に decode）
Enum.each(locations, &IO.inspect/1)

# end frame の error は列挙時に Tokuly.Error として raise される
```

### エラー / Errors

```elixir
case AuthService.check_handle(client, %{handle: "rate-limited"}) do
  {:ok, response} -> response
  {:error, %Tokuly.Error{} = error} ->
    error.http_status  # HTTP ステータス
    error.code         # Connect の code（例 "resource_exhausted"）
    error.message      # Connect の message
    error.details      # Connect の details（map のリスト）
    error.headers      # レスポンス header
    error.reason       # x-tokuly-error の machine-readable reason
    error.raw_body     # 非 JSON ボディの raw text
end
```

### Transport の差し替え / Custom transport

`:http_adapter` に `(request -> {:ok, response} | {:error, reason})` 関数を
渡せます。テストのモック、プロキシ、Finch/Mint ベースの真の incremental
streaming などに使います。

```elixir
client = Tokuly.new(base_url: url, http_adapter: fn request ->
  {:ok, %{status: 200, headers: [{"content-type", "application/json"}], body: "{}"}}
end)
```

## ビルド・テスト・再生成 / Build, test, regeneration

```bash
mix compile
mix test                                   # 依存なし・認証情報なしで実行可
mix run examples/get_auth_capabilities.exs # サンプル（stub 内蔵）
mix run examples/watch_friend_locations.exs

mix tokuly.generate          # sdk/catalog + sdk/ir から再生成
mix tokuly.generate --check  # drift 検査（CI 用）
mix format --check-formatted # フォーマット検査
```

## 対応範囲 / Coverage

- Unary RPC: 1150 件すべて（service 別モジュール + `Tokuly.call/5`）。
- Server-streaming RPC: 4 件すべて（`LocationService.WatchFriendLocations` /
  `WatchLiveShare`、`MediaService.WatchAsset`、`FriendService.DiscoverNearby`）。
  `Tokuly.Client.stream/5` が frame 単位 decode の遅延 `Enumerable` を返します。
- `Tokuly.Catalog`（全 service/RPC metadata）、`Tokuly.Descriptors`
  （3006 message / 244 enum の descriptor）は生成コミット済みです。
- Unary: all 1150 RPCs. Server-streaming: all 4 RPCs as lazy `Enumerable`s.
  Generated `Tokuly.Catalog` + `Tokuly.Descriptors` are committed.

## 制限 / Limitations

- Connect **JSON** のみ対応。Connect binary（protobuf wire format）には未対応です。
- デフォルト transport（`:httpc`）は HTTP ボディ全体を一度に受信してから
  frame を decode します（decode 自体は `Stream` で incremental）。
  真の incremental 受信には `:http_adapter` を差し替えてください。
- メッセージは型付き struct ではなく plain map です（Tier 2 の意図的選択）。
- `access_token` の refresh rotation は SDK 外で行い、0-arity fun で渡してください。
- `google.protobuf.Struct` / `Value` 等の WKT は検証せず透過します。
- Connect binary is not supported (JSON only). The default `:httpc` adapter
  buffers the HTTP body before incremental frame decoding; inject
  `:http_adapter` for end-to-end streaming. Messages are plain maps (Tier 2).
