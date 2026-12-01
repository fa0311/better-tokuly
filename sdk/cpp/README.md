# Tokuly C++ SDK

C++17 用の Tokuly API クライアント。依存ライブラリはゼロ（標準ライブラリ + POSIX ソケットのみ）で、`sdk/ir/api.json`（protobuf `FileDescriptorSet` から生成された言語非依存 IR）から生成した型付き API により **全 123 サービス / 1154 RPC** をカバーします。

A zero-dependency C++17 client for the Tokuly API. Generated typed APIs from `sdk/ir/api.json` (the language-neutral IR produced from the protobuf `FileDescriptorSet`) cover **all 123 services / 1154 RPCs**.

- サポートティア / Support tier: **Tier 1（typed）相当** — 生成されたメッセージ型・型付きサービスクライアント・unary + server-streaming。ただしトランスポートは Connect **JSON** のみ（バイナリ protobuf は未対応。後述の「制約」を参照）。
- 対応プロトコル: Connect unary（`application/json`）+ Connect streaming（`application/connect+json`、エンベロープを逐次デコード）。
- Corresponding tier: **Tier 1 (typed)** — generated message types, typed service clients, unary + server-streaming. Transport is Connect **JSON** only (no binary protobuf; see Limitations).

## 必要条件 / Requirements

- g++（C++17） / clang++、`make`（または CMake 3.16+）
- python3（`tools/generate.py` の再生成と、テスト用モックサーバーのみ）
- 実行時の依存ライブラリなし。`libcurl` は任意（https 用。後述）。
- No runtime dependencies. `libcurl` is optional (for https, see below).

## ビルド / Build

```bash
cd sdk/cpp
make all        # libtokuly.a + tests + examples (in build/)
make check      # unit tests + contract tests (local mock, no credentials)
make clean
```

CMake で使う場合 / With CMake:

```bash
cmake -S . -B build-cmake && cmake --build build-cmake
# https が必要なら: -DTOKULY_USE_CURL=ON (libcurl にリンク)
```

```cmake
add_subdirectory(sdk/cpp)
target_link_libraries(myapp PRIVATE tokuly)
```

## 使い方 / Usage

```cpp
#include "tokuly/tokuly.hpp"
// または必要なドメインだけ: e.g. #include "tokuly/generated/services_identity.hpp"

tokuly::ClientOptions options;
options.base_url = "https://api.tokuly.com";   // 末尾の / は自動で除去
options.access_token = "tokuly-access-token";  // または token_provider
options.client_platform = "myapp/1.0";         // x-tokuly-client ヘッダ
options.timeout_ms = 30000;

tokuly::Client client(options);
tokuly::identity::v1::AuthServiceClient auth(client);

tokuly::identity::v1::SignInRequest req;
req.identifier = "alice";
req.password = "secret";
auto info = std::make_unique<tokuly::identity::v1::ClientInfo>();
info->platform = tokuly::common::v1::Platform::PLATFORM_ANDROID;
req.client = std::move(info);

try {
  tokuly::identity::v1::AuthResponse resp = auth.signIn(req);
} catch (const tokuly::ConnectError& error) {
  // HTTP status, Connect code/message/details, x-tokuly-error を保持
  // Preserves HTTP status, Connect code/message/details, x-tokuly-error.
}
```

サーバーストリーミング / Server streaming:

```cpp
tokuly::geo::v1::LocationServiceClient locations(client);
tokuly::geo::v1::WatchFriendLocationsRequest req;
locations.watchFriendLocations(req, [](auto&& message) {
  // フレーム到着ごとに呼ばれる（全件バッファしない）
  // Called per frame as it arrives (never fully buffered first).
  return true;  // false を返すと読み取りを早期終了 / return false to stop early
});
// または全件回収: locations.watchFriendLocations(req, callback)
// or collect all: auto all = locations.watchFriendLocations_all(req);
```

動的呼び出し（escape hatch）/ Dynamic dispatch (escape hatch):

```cpp
tokuly::Json resp = client.call_unary_raw(
    "/tokuly.identity.v1.AuthService/GetAuthCapabilities", tokuly::Json::object());
```

`toJsonValue` / `fromJsonValue` は ADL で解決されるカスタマイゼーションポイントです。非修飾で呼ぶか、メッセージの名前空間で完全修飾してください（`tokuly::toJsonValue(msg)` と書くと見つかりません）。
`toJsonValue` / `fromJsonValue` resolve via ADL: call them unqualified, or qualify with the message's own namespace.

## エラー / Errors

失敗した RPC は例外 `tokuly::ConnectError`（`std::runtime_error` 派生）になります。成功時の半端なレスポンスは返しません。以下を保持します：

- `http_status()` — HTTP ステータス
- `code()` / `code_string()` / `what()` — Connect の `code` / `message`
- `details()` — Connect の `details`（`Json` 配列）
- `headers()` / `header(name)` — レスポンスメタデータ（小文字化済み）
- `tokuly_reason()` — `x-tokuly-error` ヘッダーの machine-readable reason
- `raw_body()` — JSON でないゲートウェイエラーの生ボディ

Every failed RPC throws `tokuly::ConnectError` (derives from `std::runtime_error`); partial responses are never returned. It preserves the HTTP status, Connect code/message/details, response metadata, the `x-tokuly-error` reason, and the raw body of non-JSON gateway errors.

## protoJSON マッピング / protoJSON mapping

| proto | C++ | wire |
|---|---|---|
| `int32/uint32/bool/double/string` | 同型（`int32_t` 等）/ same | 同値 / as-is |
| `int64/uint64` | `int64_t` / `uint64_t` | **文字列** / string |
| `bytes` | `tokuly::Bytes`（`data` が生バイト） | base64 文字列 / base64 string |
| `enum` | `enum class : int32_t` | 名前文字列（数値も受付）/ name (numbers accepted) |
| `message`（単数） | `std::unique_ptr<T>`（null = absent） | オブジェクト / object |
| `repeated` | `std::vector<T>`（message は `unique_ptr` 要素） | 配列 / array |
| `map<K,V>` | `std::map<K,V>` | オブジェクト / object |
| `google.protobuf.Timestamp` | `tokuly::Timestamp` | RFC 3339 文字列 / string |
| proto3 `optional` | `std::optional<T>` | 設定時のみ送信 / sent only when set |
| `oneof` | `std::variant<std::monostate, Oneof_…>` + `<Name>Case` enum + `<name>_case()` | 設定メンバーのみ / set member only |

暗黙 presence のスカラー/bytes/enum/Timestamp は canonical protoJSON に従い、ゼロ値・空値は送信時に省略されます（省略と明示的デフォルト値は同じメッセージにデコードされます）。
Implicit-presence scalars/bytes/enums/Timestamps are omitted when zero/empty (canonical protoJSON; omitted and explicit-default decode identically).

## 生成コード / Generated code

```bash
python3 tools/generate.py   # sdk/ir/api.json + sdk/catalog/rpcs.json から再生成
```

- `include/tokuly/generated/types_<proto>.hpp` — 29 ファイル由来の全 3006 メッセージ + 244 enum と protoJSON シリアライズ
- `include/tokuly/generated/services_<proto>.hpp` — 全 123 サービスクライアント（1154 メソッド）
- `include/tokuly/generated/catalog.hpp` — descriptor SHA-256、サービス/メソッド表（`find_rpc` 付き）
- 生成物はコミット済み。再生成後は差分と SHA を確認してください。
- Generated files are committed. After regenerating, review the diff and the SHA.

## テスト / Tests

```bash
make check
```

- `tests/unit_tests.cpp` — JSON/base64/Timestamp/エラーモデル/カタログ件数/serde round-trip（ネットワーク不要）
- `tests/contract_tests.cpp` — `sdk/contract/cases.json` の全 11 ベクターを `tests/mock_server.py`（Python 標準ライブラリのみ）相手に検証
- `tests/run_tests.sh` — モックの起動→テスト→終了を自動化
- Offline unit tests plus the contract suite against the local stdlib-only mock server; no credentials needed.

## 制約・サポート範囲 / Limitations

1. **トランスポートは Connect JSON のみ**です。Connect バイナリ（`application/proto`）は送信しません（受信の `application/proto` も未対応）。Tokuly サーバーは Connect JSON を受け付けるため実用上の問題はありませんが、protobuf ランタイムを同梱しない設計上の制約です。バイナリ対応は `HttpTransport` 越しに追加可能です。
2. **デフォルトトランスポートは `http://` のみ**です。本番の `https://` には `-DTOKULY_USE_CURL=ON`（CMake）または自前の `HttpTransport` 実装を使ってください。テスト・開発時は `http://127.0.0.1` のモックで動作します。
3. 生成メッセージ型は move-only です（`std::unique_ptr` メンバのため）。コピーには `tokuly::clone_message(x)`（protoJSON 経由の deep copy）を使ってください。
4. C++ キーワードと衝突するフィールド・メソッド名は末尾 `_` で回避されます（生成器が検出）。

1. **Connect JSON transport only** — binary protobuf (`application/proto`) is neither sent nor parsed. Tokuly servers accept Connect JSON, so this is a packaging choice (no protobuf runtime bundled), not a wire-coverage gap; binary support can be added behind `HttpTransport`.
2. **The default transport speaks `http://` only.** For production `https://`, build with `-DTOKULY_USE_CURL=ON` or provide your own `HttpTransport`.
3. Generated messages are move-only (`std::unique_ptr` members). Deep-copy via `tokuly::clone_message(x)`.
4. Field/method names colliding with C++ keywords get a trailing `_` (detected by the generator).

## バージョニング / Versioning

`0.x`（`tokuly/version.hpp`）。`0.x` の間は API を必要に応じて変更します。対応する Tokuly proto リビジョンは `tokuly/generated/catalog.hpp` の `kDescriptorSha256` に記録されています。

`0.x`; the supported Tokuly proto revision is recorded as `kDescriptorSha256` in `tokuly/generated/catalog.hpp`.
