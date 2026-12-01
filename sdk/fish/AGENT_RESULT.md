# AGENT_RESULT — fish SDK

- 言語 / Language: fish (Tier 3 transport/bindings)
- 作業ディレクトリ / Work dir: `sdk/fish/` のみ（root・共有 SDK・他言語・lockfile・git metadata に触れていない）
- 日時 / Date: 2026-12-01

## 実行コマンドと結果 / Exact commands run + pass/fail

すべて `sdk/fish/` 配下で実行。実クレデンシャル不要。

| # | コマンド / command | 結果 / result |
| --- | --- | --- |
| 1 | `python3 tools/generate.py` | PASS — `services=123 methods=1154 (unary=1150 server_streaming=4) sha=fe531241b339` |
| 2 | `python3 tools/generate.py --check` | PASS — ドリフトなし / no drift |
| 3 | `fish test/smoke.fish` | PASS — `passes=14 failures=0`（RPC 1154 件・service 123 件・wrapper 1154 件の存在・kind 表 4 streaming + unary・envelope round-trip・generate --check） |
| 4 | `fish test/contract.fish` | PASS — `passes=11 failures=0`（cases.json 10 ベクター相当：empty/bearer/Connect header・nested・Timestamp/repeated/enum・int64 文字列・bytes base64・oneof・Connect error・非 JSON 502・stream 成功 2 件・stream 終端エラー） |
| 5 | `sh test/run-tests.sh` | PASS — smoke + contract を連続実行、両方成功 |
| 6 | `fish -n` 全 fish ファイル（init/functions/generated/examples/test 計 11 件） | PASS — 構文エラーなし |

## カバレッジ / Coverage

- 生成元 / Source: `sdk/catalog/rpcs.json`（descriptor sha256 `fe531241b339…`）。`.proto` テキストの regex パースなし。
- `generated/manifest.json`: serviceCount=123, methodCount=1154, unary=1150, serverStreaming=4。
- `generated/methods.fish`: 1154 関数（`grep -c '^function tokuly-'` = 1154）。命名 `tokuly-<service-kebab>-<method-kebab>`（例 `tokuly-identity-v1-auth-service-get-auth-capabilities`、`tokuly-geo-v1-location-service-watch-friend-locations`）。unary→`tokuly-rpc`、server-streaming→`tokuly-rpc-stream` に委譲し、完全修飾名を埋め込むため手書き不要。
- `generated/services.fish`: `__tokuly_service_path` / `__tokuly_method_kind` / `tokuly-service-count` / `tokuly-list-services` / `tokuly-list-methods`。

## 仕様適合 / Spec compliance

- transport: `POST {baseUrl}/{Service}/{Method}`、`Content-Type: application/json`（stream は `application/connect+json`）、`Connect-Protocol-Version: 1`、`Authorization: Bearer`、platform header、timeout、`User-Agent: tokuly-fish/0.1.0`。
- protoJSON lowerCamelCase は透過（無変換）のため保持される。検証は contract test の記録リクエストで行った。
- エラー保持: HTTP status、`code`/`message`/`details`、`x-tokuly-error`（`tokuly_last_reason`）、非 JSON raw 本文（`tokuly_last_raw`）、stream 終端フレーム error の code/message。例外相当として exit 1 + `TOKULY_ERROR ...` を stderr に出し、`tokuly_last_*` グローバルで分岐可能。
- stream は envelope（flags 0x00/0x02 + BE32 長）を `lib/envelope.py` で分割し、1 行 1 JSON で逐次出力。完了まで buffer しない。

## 制限（Tier 3 の明示）/ Limitations

- fish に protobuf ランタイムがないため型なし動的 SDK。int64 文字列・bytes base64・Timestamp・enum 文字列・oneof 単一性は呼び出し側責任で、ランタイム検証なし。
- Connect binary 未対応（JSON のみ）。
- streaming は curl 受信後のフレーム分割（incremental socket デコードではない）が、出力はメッセージ単位の逐次。
- リトライ・再接続・token rotation なし。`curl --max-time` のみ。

## 成果物 / Deliverables in sdk/fish/

`init.fish`, `functions/`（setup/rpc/rpc-stream/helpers), `generated/`（services.fish/methods.fish/manifest.json), `tools/generate.py`, `lib/envelope.py`, `lib/mock.py`, `examples/hello.fish`, `examples/streaming.fish`, `test/smoke.fish`, `test/contract.fish`, `test/envelope_roundtrip.py`, `test/run-tests.sh`, `README.md`（日英）, 本ファイル。
