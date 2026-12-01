# Tokuly Perl SDK

Tokuly Connect API の Perl クライアントです。**Tier 2: generated dynamic SDK** として実装されています。
`proto` テキストを直接読むことはせず、protobuf compiler が検証した成果物（`sdk/ir/api.json`、`sdk/catalog/rpcs.json`）だけからコード生成します。

## 対応範囲

- **123 サービス / 1154 RPC（unary 1150 件 + server-streaming 4 件）をすべてカバー**します。代表的な RPC だけの手書きラッパーではありません。
- サービスごとに生成クラス（`Tokuly::Services::<Domain>::<V1>::<Service>`）があり、RPC ごとに `snake_case` メソッドが生えます（例: `$auth->sign_in({...})`）。`camelCase` / `PascalCase` 綴りでも呼べます。
- transport は Connect JSON（unary は `application/json`、streaming は `application/connect+json`）。`Content-Type` / `Connect-Protocol-Version: 1` / `Authorization: Bearer <token>` / 任意の `X-Tokuly-Client` を送信します。
- エラーは `Tokuly::Error` 例外として送出され、HTTP status・Connect `code` / `message` / `details`・response headers・`x-tokuly-error` の machine-readable reason・非JSONゲートウェイエラーの raw body を保持します。
- server-streaming は Connect envelope（1byte flags + 4byte big-endian length + payload）を **incremental に decode** し、`on_message` コールバックで逐次配送します。end-stream frame の構造化エラーも `Tokuly::Error` になります。
- 依存は Perl コアモジュールのみ（`HTTP::Tiny`、`JSON::PP`、`Test::More`、`IO::Socket::INET` 等）です。`Google::ProtocolBuffers::Dynamic` のような maintained な protobuf runtime が Perl に存在しないため、リクエスト/レスポンスは protoJSON の hashref として扱い、**型付き message クラスは提供しません**（Tier 2 の dynamic 方式）。送信前の構造 validation は descriptor 由来のメタデータ（`Tokuly::Schema` + `Tokuly::Validation`）で行えます。

## インストール / ビルド / テスト

```bash
cd sdk/perl
perl script/generate.pl     # 再生成（proto 更新時のみ。コアモジュールのみ使用）
perl Makefile.PL && make    # ビルド
make test                   # = prove -Ilib -It/lib t/
# または直接:
prove -Ilib -It/lib t/
perl examples/basic.pl      # 資格情報なしで動作する最小例（内蔵 mock 使用）
perl examples/streaming.pl  # server-streaming の例（同上）
```

テストは実 Tokuly サーバも認証情報も不要です。`t/lib/ContractMock.pm` が `sdk/contract/cases.json` の全 10 ベクターを配信する fork 型の mock HTTP サーバを立て、`t/contract.t` が path・header・token・protoJSON 往復・error 保持・stream frame を検証します。`t/catalog.t` は生成物が `rpcs.json`（123 サービス / 1154 RPC、descriptor SHA `fe531241…`）と一致することを全件検査し、`t/validation.t` は descriptor 駆動 validation を検査します。

## 例

```perl
use Tokuly::Client;
use Tokuly::Error;

my $client = Tokuly::Client->new(
    base_url        => 'https://api.tokuly.example',
    access_token    => $ENV{TOKULY_ACCESS_TOKEN},  # 文字列または sub { ... } も可
    client_platform => 'my-app/1.0 perl',
    timeout         => 10,                        # 秒。Connect-Timeout-Ms としても送信
    validate        => 1,                         # 送信前に descriptor 由来の検証を行う
);

my $auth = $client->service('tokuly.identity.v1.AuthService');
my $res  = $auth->sign_in({ identifier => 'alice', password => 'secret' });

# 低レベル escape hatch（任意の service/method 綴りで可）:
my $caps = $client->call('tokuly.identity.v1.AuthService', 'get_auth_capabilities', {});

# server-streaming（逐次受信）:
my $msgs = $client->call_stream(
    'tokuly.geo.v1.LocationService', 'watch_friend_locations', {},
    on_message => sub { my ($m) = @_; ... },
);

eval { $auth->check_handle({ handle => 'x' }) };
if (my $err = $@) {
    # $err は Tokuly::Error: http_status / code / message / details / reason / raw_body
    warn "failed: " . $err->code . ' ' . $err->message . "\n";
}
```

## サポート tier と制約

- Tier 2（generated dynamic SDK）。Perl に maintained な protobuf generator/runtime がないため、generated protobuf 型・Connect binary には対応しません。
- リクエスト/レスポンスのキーは protoJSON（lowerCamelCase）のまま透過します。`int64` は文字列、`bytes` は base64、`enum` は名前文字列（数値も可）、`Timestamp` は RFC3339 文字列として扱います。
- `validate => 1` の検証は構造的（未知フィールド・型・repeated・map・enum 値）であり、値域や `oneof` の排他までは見ません。サーバが最終的な正とします。
- compression 付き envelope は未対応（受信したら protocol error）。`client-streaming` / `bidi-streaming` RPC は現状の API に存在しません（将来 IR の `kind` が増えたら拡張点）。
- 同期 I/O のみです。timeout は送信・受信全体に適用されます（cancellation API はありません）。

## 再生成

```bash
cd sdk && python3 ir/generate.py   # IR / catalog を proto から更新
cd perl && perl script/generate.pl  # Catalog.pm / Schema.pm / Services/* を再生成
```

生成物の先頭には descriptor SHA が記録され、`t/catalog.t` が `rpcs.json` / `api.json` との一致を検査します。

---

## English

A Perl client for the Tokuly Connect API, implemented as a **Tier 2: generated dynamic SDK**.
It never parses `.proto` text; all code is generated from the compiler-validated
`sdk/ir/api.json` and `sdk/catalog/rpcs.json` only.

## Coverage

- **All 123 services / 1154 RPCs (1150 unary + 4 server-streaming)** — no hand-picked subset.
- One generated class per service (`Tokuly::Services::<Domain>::<V1>::<Service>`) with one `snake_case` method per RPC (e.g. `$auth->sign_in({...})`); `camelCase`/`PascalCase` spellings also work.
- Connect JSON transport (unary `application/json`, streaming `application/connect+json`) sending `Content-Type` / `Connect-Protocol-Version: 1` / `Authorization: Bearer <token>` / optional `X-Tokuly-Client`.
- Failures arrive as `Tokuly::Error` exceptions preserving HTTP status, Connect `code`/`message`/`details`, response headers, the machine-readable `x-tokuly-error` reason, and raw bodies of non-JSON gateway errors.
- Server-streaming decodes Connect envelopes (1-byte flags + 4-byte big-endian length + payload) **incrementally**, delivering each frame to `on_message` as it arrives. Structured end-stream errors become `Tokuly::Error`.
- Core modules only (`HTTP::Tiny`, `JSON::PP`, `Test::More`, `IO::Socket::INET`, …). Since Perl has no maintained protobuf generator/runtime, requests/responses are protoJSON hashrefs — **no typed message classes** (dynamic Tier 2 style). Optional pre-send structural validation uses descriptor-derived metadata (`Tokuly::Schema` + `Tokuly::Validation`).

## Install / build / test

```bash
cd sdk/perl
perl script/generate.pl     # regenerate (only needed after proto changes; core modules only)
perl Makefile.PL && make    # build
make test                   # same as: prove -Ilib -It/lib t/
perl examples/basic.pl      # minimal example, runs with no credentials (built-in mock)
perl examples/streaming.pl  # server-streaming example (same)
```

Tests need no real server or credentials. `t/lib/ContractMock.pm` forks a mock HTTP server serving all 10 `sdk/contract/cases.json` vectors; `t/contract.t` verifies paths, headers, tokens, protoJSON round-trips, error preservation, and stream frames. `t/catalog.t` checks the generated surface against `rpcs.json` in full (123 services / 1154 RPCs, descriptor SHA `fe531241…`); `t/validation.t` covers descriptor-driven validation.

## Example

See the Japanese section above and `examples/` — the API is identical.

## Support tier and limitations

- Tier 2 (generated dynamic SDK). No generated protobuf types and no Connect binary format, because Perl has no maintained protobuf generator/runtime.
- Request/response keys pass through as protoJSON (lowerCamelCase). `int64` stays a string, `bytes` stay base64, enums use name strings (numbers accepted), `Timestamp` is an RFC3339 string.
- `validate => 1` performs structural checks only (unknown fields, kinds, repeated, maps, enum values) — not value ranges or oneof exclusivity. The server is authoritative.
- Compressed envelopes are not supported (protocol error if received). There are no client/bidi-streaming RPCs in the current API (a future IR `kind` addition would be the extension point).
- Synchronous I/O only. Timeout applies to the whole request (no cancellation API).

## Regeneration

```bash
cd sdk && python3 ir/generate.py   # refresh IR / catalog from protos
cd perl && perl script/generate.pl  # regenerate Catalog.pm / Schema.pm / Services/*
```

Generated files record the descriptor SHA at the top, and `t/catalog.t` asserts agreement with `rpcs.json` / `api.json`.
