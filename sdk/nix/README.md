# Tokuly Nix SDK (Tier 3: transport / bindings)

Nix 向け Tokuly SDK です。`proto/tokuly` の公開 API に対する Connect RPC クライアントで、アプリ本体 (`apps/*`) には依存しません。

> **Tier 3 の宣言**: これは「型付き SDK」ではありません。Nix 言語には成熟した protobuf ランタイムが存在せず、Nix 式言語自体にソケット・非同期 I/O・汎用 HTTP クライアントがありません (`builtins.fetchurl` は eval 時の固定出力 GET のみ)。そのため本 SDK は **request builder (純粋 Nix) + protoJSON トランスポート CLI (curl + python3)** の構成を取ります。型付き生成コードが必要な場合は Tier 1 の TypeScript SDK (`sdk/typescript`) を参照してください。

## 対応範囲 (coverage)

- 全 **123 services / 1154 RPCs** を `sdk/catalog/rpcs.json` (protobuf `FileDescriptorSet` 由来の機械可読カタログ) から生成したデータでカバーします。手書きのサービス名・メソッド名はありません。
- unary **1150 件** + server-streaming **4 件** (`LocationService/WatchFriendLocations`, `LocationService/WatchLiveShare`, `MediaService/WatchAsset`, `FriendService/DiscoverNearby`)。
- client-streaming / bidirectional は現時点で proto に存在しません (IR の `kind` で拡張可能)。
- 対応 descriptor: `generated/descriptor-sha.nix` (`fe531241…`)。proto 更新時は再生成してください。

## 構成

```text
sdk/nix/
  flake.nix        # flake: packages(tokuly-call/tokuly-stream/tokuly), apps, lib, checks, devShell
  default.nix      # 非 flake 用 (nix-build / nix-instantiate)
  nixpkgs-pin.nix  # default.nix 用の nixpkgs pin (要 sha256 記入)
  lib/             # 純粋 Nix ライブラリ (ネットワーク I/O なし)
    default.nix    # エントリポイント
    client.nix     # mkClient: baseUrl 正規化・header 導出・callSpec
    catalog.nix    # 生成カタログへのアクセサ (getService/method/methodPath/…)
    errors.nix     # Connect エラーの正規化・分類 (純粋)
    protojson.nix  # protoJSON 値ヘルパー (int64/bytes/timestamp/enum/oneof)
    streaming.nix  # streaming 定数・メソッド一覧 (純粋)
  generated/       # 生成物 (commit 済み・手編集禁止)
    rpcs.nix            # 全 service/RPC (tools/generate-nix.py の出力)
    descriptor-sha.nix  # descriptor SHA pin
  bin/
    tokuly-call    # unary 用 CLI (POSIX sh + curl + python3)
    tokuly-stream  # server-streaming 用 CLI (envelope を逐次 decode)
  examples/        # sh 例 ×2 + 純粋 Nix 例 ×1
  tools/
    generate-nix.py     # rpcs.json -> generated/*.nix (標準ライブラリのみ)
  tests/
    run-tests.sh        # テスト全体の実行
    drive-contract.py   # cases.json の全 vector を CLI で検証
    contract-mock.py    # node が無い環境用の予備 mock (python 標準のみ)
    check-generated.py  # 生成物と catalog の完全一致検証
    nix-syntax-check.py # .nix の静的検査 (nix 無しで実行可)
```

## 必要条件

- CLI (`bin/` 直接実行): `curl` + `python3` (標準ライブラリのみ。`jq` 不要)。
- テスト: 上記 + `sh`。参照 mock を使う場合は `node` + `tsx` (任意。無ければ python 予備 mock に自動切替)。
- flake 利用: Nix (flake 対応版)。

## インストール・ビルド

```bash
# flake (推奨)
nix build .#tokuly          # tokuly-call + tokuly-stream
nix run .#tokuly-call -- --help
nix run .#tokuly-stream -- --help

# 非 flake
nix-build -A tokuly

# Nix なし (このリポジトリのまま使う)
export PATH="$PWD/sdk/nix/bin:$PATH"
tokuly-call --help
```

ビルド成果物はありません (生成済み Nix データ + シェルスクリプトのみ)。`generated/` の再生成だけが「ビルド」に相当します。

## テスト

```bash
cd sdk/nix
sh tests/run-tests.sh            # 参照 mock (node+tsx) を優先
sh tests/run-tests.sh --no-node  # python 予備 mock のみで実行
python3 tools/generate-nix.py --check  # 生成物の drift 検査
```

実 Tokuly 認証情報は不要です。すべて `127.0.0.1` 上のローカル mock に対して実行します。

テスト内容:

- `sdk/contract/cases.json` の **全 10 vector**: request path、Connect header (`connect-protocol-version: 1`)、bearer token、lowerCamelCase (nested message / enum / repeated / int64 文字列 / bytes base64 / Timestamp / oneof) の保持、success decode、Connect エラー (status/code/message/details/`x-tokuly-error`)、非 JSON ゲートウェイエラー (status + raw body)、streaming の data/end/error frame。
- 記録されたリクエスト (`/__contract/requests`) との照合で送信側も検証します。
- 接続拒否時は exit 2 (transport error) になることを確認します。
- `examples/` の 2 本が実際に mock に対して成功します。

## 使い方

```bash
export TOKULY_BASE_URL="https://api.tokuly.example"
export TOKULY_ACCESS_TOKEN="..."   # または --token / --token-cmd

# unary (request body はファイル・"-"(stdin)・省略時 {})
tokuly-call --base-url "$TOKULY_BASE_URL" \
  tokuly.identity.v1.AuthService/GetAuthCapabilities

echo '{"handle":"alice"}' | tokuly-call --base-url "$TOKULY_BASE_URL" \
  tokuly.identity.v1.AuthService/CheckHandle -

# server-streaming (1 行 1 メッセージを逐次出力)
tokuly-stream --base-url "$TOKULY_BASE_URL" \
  tokuly.geo.v1.LocationService/WatchFriendLocations \
| while IFS= read -r msg; do echo "got: $msg"; done
```

純粋 Nix 側の例 (`examples/get-auth-capabilities.nix`):

```nix
let
  tokuly = import ./lib { };
  client = tokuly.mkClient {
    baseUrl = "https://api.tokuly.example";
    accessToken = "YOUR_TOKEN";
    clientPlatform = "my-service/1.0";
  };
in client.callSpec "tokuly.identity.v1.AuthService" "GetAuthCapabilities"
# => { url; path; kind; contentType; requestType; responseType; … }
```

主なオプション (両 CLI 共通): `--base-url` (必須, `TOKULY_BASE_URL` 可)、`--token` (`TOKULY_ACCESS_TOKEN` 可)、`--token-cmd` (token provider 相当: 実行結果をトークン化)、`--timeout` 秒、`--client` (`x-tokuly-client`)、`--header "Name: value"` (繰返可)、`--header-file` (応答 header の JSON 保存)、`--error-file` (error JSON 保存)。

終了コード: `0` 成功 (stream は clean end) / `1` Connect・アプリケーションエラー (end-frame error 含む) / `2` usage・transport エラー (切断・truncated stream 含む)。

エラー JSON (stderr と `--error-file`、フィールドは全て保持):

```json
{
  "httpStatus": 429,
  "code": "resource_exhausted",
  "message": "too many handle checks",
  "details": [{"type": "google.protobuf.StringValue", "value": "RATE_LIMITED"}],
  "reason": "RATE_LIMITED",
  "headers": {"content-type": "application/json", "x-tokuly-error": "RATE_LIMITED"},
  "rawBody": null,
  "streamMessages": []
}
```

stream の end-frame エラー時は `deliveredMessages` (既に stdout へ出した件数) が付きます。

## protoJSON の注意 (Tier 3 の制限)

Nix に protobuf runtime が無いため、message schema の検証は行いません。body はバイト列で透過し、検証はサーバ側で行われます。encoding 規約は `lib/protojson.nix` のヘルパーで表現します:

- int64/uint64 は **文字列** (`"3600"`)。Nix の int をそのまま書くと壊れます。
- bytes は **base64 文字列** (`base "$(base64 -w0 file)"`)。
- Timestamp は RFC 3339 (`2026-12-01T10:00:00Z`)、`Duration` は `"3.2s"` 形式。
- enum は `PLATFORM_ANDROID` のような UPPER_SNAKE 名。
- oneof は該当メンバひとつだけを含むこと (`lib.protojson.oneof` 参照)。
- フィールド名は proto の snake_case ではなく **lowerCamelCase** (`muteSeconds`, `passkeysAvailable`)。

## 制約・サポート Tier

- **Tier 3 (transport/bindings)**: 型付き message・typed service client・descriptor 駆動 validation は提供しません。将来 Nix に実用的な protobuf generator が現れた場合は Tier 2 への昇格が可能です。
- Connect **binary** (`application/proto`) は未対応。JSON のみです (小規模 runtime 向けの fallback として仕様上許容)。
- unary + server-streaming 対応。client/bidi streaming は proto 追加時に `kind` 拡張と CLI 追加が必要です。
- `nixpkgs-pin.nix` の `sha256` は未記入です (記入には `nix-prefetch-url`)。flake 利用には影響しません。

## 再生成

```bash
# proto 更新後 (sdk/ir/generate.py 実行後に catalog が更新される)
python3 tools/generate-nix.py
python3 tools/generate-nix.py --check   # CI 相当の drift 検査
```

---

## English

Tokuly SDK for Nix — a Connect RPC client for the public Tokuly API (`proto/tokuly`), with no dependency on `apps/*`.

> **Tier 3 statement**: this is *not* a typed SDK. The Nix language has no mature protobuf runtime and no sockets, async I/O, or general HTTP client (`builtins.fetchurl` only does fixed-output GETs at eval time). This SDK is therefore a **pure-Nix request builder + protoJSON transport CLI (curl + python3)**. For generated protobuf types, see the Tier 1 TypeScript SDK (`sdk/typescript`).

**Coverage**: all **123 services / 1154 RPCs**, generated from `sdk/catalog/rpcs.json` (derived from the compiler-validated `FileDescriptorSet`). No hand-written service/method names. Unary (1150) + server-streaming (4). Descriptor pinned in `generated/descriptor-sha.nix`.

**Requirements**: `curl` + `python3` (stdlib only, no jq) to run `bin/`; `sh` + optionally `node`/`tsx` for tests (a stdlib-python fallback mock is used when node is absent). A flake-capable Nix for `flake.nix`.

**Install / build**: `nix build .#tokuly`, `nix run .#tokuly-call -- --help`, or legacy `nix-build -A tokuly`. Without Nix, use the scripts directly from the checkout (`sdk/nix/bin`). There is nothing to compile; regenerating `generated/` is the only build-like step.

**Tests** (no real credentials; everything runs against a local mock on `127.0.0.1`):

```bash
cd sdk/nix
sh tests/run-tests.sh            # prefers the reference mock (node + tsx)
sh tests/run-tests.sh --no-node  # stdlib-python fallback mock only
```

Covers all 10 vectors of `sdk/contract/cases.json` (request paths, Connect headers, bearer token, lowerCamelCase incl. nested/enum/repeated/int64-as-string/bytes-base64/Timestamp/oneof, error preservation incl. `x-tokuly-error` and raw non-JSON bodies, streaming data/end/error frames), verifies sent requests via `/__contract/requests`, checks transport failures exit 2, runs both shipped examples, and validates the generated Nix catalog plus Nix static checks.

**Transport contract**: `POST {baseUrl}/{Service}/{Method}` with `Content-Type: application/json` (unary) or enveloped `application/connect+json` (streaming), always sending `Connect-Protocol-Version: 1`, optional `Authorization: Bearer`, `x-tokuly-client`, timeouts, and extra headers. Exit codes: `0` success / `1` Connect or application error (incl. end-frame stream errors) / `2` usage or transport errors. Error JSON on stderr preserves `httpStatus`, `code`, `message`, `details`, `reason` (`x-tokuly-error`), response `headers`, and `rawBody` for non-JSON bodies; streaming errors add `deliveredMessages`.

**Limitations**: no typed messages or schema validation (request bodies pass through byte-identical; the server validates); Connect binary (`application/proto`) is not supported — JSON only; token refresh rotation is out of scope (static token or `--token-cmd` provider); `nixpkgs-pin.nix` still needs its `sha256` filled via `nix-prefetch-url` (flake path unaffected).

**Regenerate** after proto updates with `python3 tools/generate-nix.py` (and `--check` for drift detection).
