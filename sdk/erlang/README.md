# Tokuly Erlang SDK (Tier 2 動的 SDK)

Tokuly 公開 API のための Erlang/OTP クライアントです。`proto/tokuly` に対する
Connect-JSON クライアントとして実装されています(`apps/*` には依存しません)。
123 サービス / 1154 RPC の全 API surface を、descriptor 由来の生成モジュールで
カバーします(unary + server-streaming)。

This is the Erlang/OTP client for the public Tokuly API. It speaks
Connect-JSON (`POST {baseUrl}/{Service}/{Method}` with protoJSON bodies) and
covers the whole API surface — 123 services / 1154 RPCs — through
descriptor-generated wrapper modules (unary + server-streaming).

- サポート tier: **Tier 2 (generated dynamic SDK)** —
  リクエスト/レスポンスはバイナリキー map の protoJSON として扱い、
  `sdk/ir/api.json` 由来の descriptor table で検証・正規化します。
  静的型付き message レコード (gpb 等) は使っていません。
  Support tier: **Tier 2 (generated dynamic SDK)** — requests/responses are
  protoJSON maps with binary keys, validated and normalized against
  descriptor tables derived from `sdk/ir/api.json`. No statically typed
  message records.
- Transport: Connect-JSON (`application/json` for unary,
  `application/connect+json` framing for server-streaming) over OTP `httpc`.
  Connect binary (`application/proto`) には未対応です。
- 依存ゼロ: Hex 依存なし。OTP 24+ の `inets`/`ssl`/`crypto` のみ使います。
  Zero dependencies: no Hex packages, only OTP `inets`/`ssl`/`crypto`.
- 対応 OTP: 24 以上 (動作確認: OTP 24.2)。

## Install / Build

```bash
cd sdk/erlang
# rebar3 (推奨 / recommended)
rebar3 compile
rebar3 eunit

# rebar3 が無い環境では make (erlc 直呼び) / without rebar3:
make test
```

生成モジュールの再生成 (descriptor 更新時 / regenerate after proto changes):

```bash
python3 tools/generate_erlang.py
python3 tools/generate_erlang.py --check   # drift 検査 / CI check
```

入力は `sdk/ir/api.json` + `sdk/catalog/rpcs.json` のみ
(`.proto` テキストの正規表現 parse はしません)。

## Quick example

```erlang
Client = tokuly:new(#{base_url => <<"https://api.tokuly.example">>,
                       token => <<"ACCESS_TOKEN">>,
                       client_platform => <<"my-app/1.0">>}),

%% Generic entrypoint (service/method binaries):
{ok, Resp, Meta} = tokuly:call(Client,
                               <<"tokuly.identity.v1.AuthService">>,
                               <<"SignIn">>,
                               #{<<"identifier">> => <<"alice">>,
                                 <<"password">> => <<"secret">>}),

%% Generated per-service wrapper (same call, idiomatic):
{ok, Resp2, _} = tokuly_identity_v1_auth_service:sign_in(Client,
                     #{<<"identifier">> => <<"alice">>,
                       <<"password">> => <<"secret">>}),

%% Server streaming, collected:
{ok, Msgs, _} = tokuly_geo_v1_location_service:watch_friend_locations(Client, #{}),

%% Server streaming, incremental callback (no full buffering at decode layer):
{ok, Count, _} = tokuly_geo_v1_location_service:watch_friend_locations_each(
                     Client, #{}, fun(Msg, N) -> handle(Msg), N + 1 end,
                     #{initial => 0}),

%% Server streaming, async Erlang messages to a pid:
{ok, Ref} = tokuly:stream_async(Client,
                                <<"tokuly.geo.v1.LocationService">>,
                                <<"WatchFriendLocations">>, #{},
                                #{caller => self()}),
receive
    {tokuly_stream, Ref, {data, Msg}} -> handle(Msg);
    {tokuly_stream, Ref, {done, Meta}} -> done;
    {tokuly_stream, Ref, {error, Err}} -> handle_error(Err)
end.
```

`examples/` も参照 (`make compile` 後に `escript` で実行):

```bash
TOKULY_BASE_URL=http://127.0.0.1:8080 escript examples/basic.erl
TOKULY_BASE_URL=http://127.0.0.1:8080 escript examples/streaming.erl
```

## API リファレンス / Reference

| Module | 内容 |
| --- | --- |
| `tokuly` | facade: `new/1`, `call/4,5`, `stream/4,5`, `stream_each/6`, `stream_async/5`, `services/0`, `version/0`, `descriptor_sha256/0` |
| `tokuly_client` | transport 本体。token は binary または `fun(() -> binary() \| undefined)`。`timeout` (ms, default 30000)、`client_platform`、`headers`、`validate` を map で指定 |
| `tokuly_identity_v1_auth_service` 等 123 modules | 生成 service wrapper。unary は `name/2,3`、streaming は `name/2,3` (collect) + `name_each/3,4` (callback) |
| `tokuly_catalog` | 生成 index: `services/0`, `rpcs/1`, `path/2`, `kind/2`, `request_type/2`, `service_count/0` (=123), `rpc_count/0` (=1154) |
| `tokuly_types` | 生成 descriptor table: message field/enum。`tokuly_proto` が利用 |
| `tokuly_proto` | descriptor 検証・正規化: snake_case→lowerCamelCase 受理、int64 整数→文字列化、null 削除、unknown field / oneof 競合 / 型不一致を送信前に検出 |
| `tokuly_connect` | URL/header 構築、unary/streaming レスポンス解析、Connect envelope の incremental parser (`stream_new/feed/finish`) |
| `tokuly_error` | `{error, ErrMap}` の accessor: `kind/code/message/reason/status/details/headers/raw_body/format` |
| `tokuly_json` | 依存ゼロ JSON codec (object↔map, int64 精度保持、`\u` + surrogate pair) |

エラー形式:

```erlang
{error, #{kind := connect_error | gateway_error | transport_error
                | validation_error | stream_error,
          status := 429 | ...,                 %% HTTP status (ある場合)
          code := <<"resource_exhausted">>,    %% Connect code
          message := <<"too many handle checks">>,
          details := [...],                    %% Connect details (素通し)
          reason := <<"RATE_LIMITED">> | undefined,  %% x-tokuly-error
          headers := #{...},
          raw_body := <<"bad gateway">>        %% 非 JSON 時のみ
         }}
```

## Test

```bash
rebar3 eunit   # または make test (erlc 直呼び)
```

`test/tokuly_mock.erl` は `sdk/contract/cases.json` の 10 ベクターを再現する
in-process HTTP mock です(外部認証情報不要)。カバー内容:

- request path `{Service}/{Method}`、Connect header + bearer token
- protoJSON lowerCamelCase、nested message、enum、repeated、int64 文字列、
  bytes base64、Timestamp、oneof
- Connect error の code/message/details + `x-tokuly-error` 保持
- 非 JSON gateway error の status + raw body 保持
- server-streaming の data frame/end frame/error end frame
  (1 byte ずつ feed する incremental decode test を含む)
- catalog 件数 (123/1154) と全 service wrapper module の存在

## 制約・Tier 注記 / Limitations

- **Tier 2 dynamic**: 型付き record ではなく protoJSON map を使います。
  未知フィールドの受信は素通し、enum 新値は文字列のまま通します
  (forward compatible)。
- Connect-JSON のみ。Connect binary (`application/proto`) と gRPC/gRPC-Web
  には未対応です。
- HTTP 層は OTP `httpc` の buffered response を使い、envelope の decode と
  Fun 配送は incremental です(独自 socket transport を使う場合は
  `tokuly_connect:stream_new/feed/finish` を直接使えます)。
  The HTTP layer buffers via OTP `httpc`; envelope decoding and per-message
  delivery are incremental (`tokuly_connect:stream_new/feed/finish` is public
  for custom transports)。
- Token refresh rotation は未実装です(固定 token または自前の provider fun
  を渡してください)。
- Base URL・timeout・platform・追加 header は `tokuly:new/1` の map で設定
  します。

## English (summary)

Zero-dependency Erlang/OTP SDK for the Tokuly public API (Tier 2 dynamic):
generated wrappers for all 123 services / 1154 RPCs, descriptor-driven
request validation, Connect-JSON unary + server-streaming transport on OTP
`httpc`, and error preservation (HTTP status, Connect code/message/details,
response metadata, `x-tokuly-error`, raw non-JSON bodies). Build with
`rebar3 compile`, test with `rebar3 eunit` (or `make test` with plain
`erlc`). Regenerate with `python3 tools/generate_erlang.py` after proto
changes; `--check` fails on drift. Current descriptor SHA:
`fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`,
OTP 24+ supported.
