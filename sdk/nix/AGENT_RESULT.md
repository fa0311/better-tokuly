# AGENT_RESULT — Tokuly Nix SDK (issue #1289, Tier 3)

## 実装内容

Nix SDK を Tier 3 (transport/bindings) として実装した。Nix 言語に protobuf
ランタイム・ソケット・非同期 I/O が存在しないため、「型付き SDK」ではなく
**純粋 Nix の request builder (`lib/`) + protoJSON トランスポート CLI
(`bin/tokuly-call`, `bin/tokuly-stream`; POSIX sh + curl + python3 stdlib)**
の構成。全 123 services / 1154 RPCs は手書きせず、`sdk/catalog/rpcs.json`
(compiler-validated `FileDescriptorSet` 由来) から `tools/generate-nix.py`
で生成した `generated/rpcs.nix` に保持する。`.proto` の正規表現 parse は
一切していない。

- unary 1150 件: `POST {baseUrl}/{Service}/{Method}` (`application/json`,
  `Connect-Protocol-Version: 1`, Bearer token / token-cmd / timeout /
  `x-tokuly-client` / 追加 header 対応)
- server-streaming 4 件: enveloped `application/connect+json` を**逐次
  decode** (完了まで buffer しない。各 message 到着時点で 1 行出力)
- エラー保持: `httpStatus`, Connect `code`/`message`/`details`, 応答
  header 群、`x-tokuly-error` → `reason`、非 JSON body → `rawBody`、stream
  は `deliveredMessages` 付き。exit code は 0 成功 / 1 アプリ・Connect
  エラー / 2 usage・transport エラー

## 実行コマンドと結果 (すべて PASS)

作業ディレクトリ `sdk/nix/` で実行:

| コマンド | 結果 |
|---|---|
| `python3 tools/generate-nix.py` | PASS — `services=123 methods=1154 kinds={'unary': 1150, 'server_streaming': 4} sha=fe531241…` |
| `python3 tools/generate-nix.py --check` | PASS — drift なし |
| `python3 tests/check-generated.py` | PASS — 全 service/method の path/kind/flags/型名が `rpcs.json` と一致 |
| `python3 tests/nix-syntax-check.py` | PASS — 65 項目 (12 `.nix` の delimiter 均衡・改行・純粋性等) |
| `sh -n bin/tokuly-call && sh -n bin/tokuly-stream` | PASS |
| `sh tests/run-tests.sh` (参照 mock: node v24.22.2 + tsx) | **PASS — 63 passed, 0 failed / ALL NIX SDK TESTS PASSED** |
| `sh tests/run-tests.sh --no-node` (python 予備 mock) | **PASS — 63 passed, 0 failed** |

契約 vector (`sdk/contract/cases.json` 全 10 件) を実 CLI 経由で検証:
path / Connect header / bearer token / lowerCamelCase (nested・enum・
repeated・int64 文字列・bytes base64・Timestamp・oneof) / success decode /
Connect エラー (status・code・message・details・reason) / 非 JSON 502 +
raw body / streaming 2 frame + clean end / end-frame error
(`permission_denied`) / 送信側記録 (`/__contract/requests`) 照合 / 接続拒否
→ exit 2。`examples/` 2 本も mock に対して成功。

## カバレッジ

- services: **123 / 123**, methods: **1154 / 1154** (生成データで機械検証済み)
- unary 1150 / server-streaming 4 の両 transport を実装・テスト済み
- 契約テスト: 10/10 vectors PASS (参照 mock + 予備 mock の両 backend)

## 制限事項 (Tier 3 として文書化済み・README 参照)

1. 型付き message / typed service client / schema validation なし (body は
  透過しサーバが検証)。Nix に実用的な protobuf generator が無いため。
2. Connect binary (`application/proto`) 未対応。JSON のみ。
3. Token refresh rotation は対象外 (static token または `--token-cmd` provider)。
4. `nixpkgs-pin.nix` の `sha256` は未記入 (`nix-prefetch-url` で記入のこと。flake 利用には無影響)。
5. `nix` バイナリが当環境に無いため、`flake.nix`/`default.nix` の実評価は
   未実施 (静的検査 + スクリプト実走で代替。`nix flake check` が通ることは
   手元未確認として明記する)。
6. client/bidi streaming は proto 追加時に CLI 拡張が必要 (現 proto には存在しない)。

## 隔離遵守

- 変更は `sdk/nix/` 配下のみ。新規 25 ファイル。既存 tracked file の変更なし
  (`git status` で確認)。git commit / push / PR は未実施。
- 他言語 `sdk/*`・共有ファイル・`.github`・lockfile に不干渉。
- テスト用 mock サーバは全て停止済み。残プロセスなし。
