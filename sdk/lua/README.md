# Tokuly Lua SDK

Lua 向け Tokuly API クライアント（Connect JSON / Tier 2 generated dynamic SDK）。
`proto/tokuly` の公開 API 全体（123 services / 1154 RPCs: unary 1150 件、server streaming 4 件）をカバーします。

> **Tier 2: generated dynamic SDK** — Lua には保守された protobuf ランタイムが存在しないため、
> 静的生成メッセージ型ではなく、コンパイラ検証済み descriptor（`sdk/ir/api.json`）由来の
> 生成スキーマでリクエストを検証・正規化する dynamic message 方式を取ります。
> 型付き公開 SDK の完成形（Tier 1）ではありません。この制限は意図的なもので、以下に明記します。

## 要件

- Lua 5.1 以降（5.1 / 5.2 / 5.3 / 5.4 / LuaJIT で動作確認）
- 依存ライブラリなし（ pure Lua のみ）。任意:
  - `luasocket`（デフォルト HTTP transport。用がなければ `perform` を注入）
  - `curl` CLI（`transport.curl_adapter()` 用、E2E 検証用）

## インストール / ビルド

```bash
cd sdk/lua
# そのまま使う（src/ を package.path に追加）
texlua -e "package.path='src/?.lua;src/?/init.lua;'..package.path" examples/main.lua

# luarocks がある場合
luarocks make tokuly-0.1.0-1.rockspec
```

生成コードの再生成（`sdk/ir/api.json`・`sdk/catalog/rpcs.json` が正本。`.proto` テキストは読みません）:

```bash
python3 sdk/lua/tools/generate.py          # src/tokuly/catalog.lua schema.lua を再生成
python3 sdk/lua/tools/generate.py --check  # ドリフト検査（CI 用）
```

## テスト

実クレデンシャル不要。すべてローカルで実行できます。

```bash
cd sdk/lua
texlua spec/run.lua        # 単体 + 契約テスト: 155 checks（Lua 5.1/5.3 両対応）
sh tools/e2e.sh            # 実 HTTP で参照 mock server と E2E（node + curl 使用）: 18 checks
texlua examples/main.lua  # 最小サンプル（オフライン）
```

`spec/test_contract.lua` は `sdk/contract/cases.json` の全 10 ベクター（unary 成功、bearer・Connect ヘッダ、
lowerCamelCase、nested・enum・repeated・int64・bytes・Timestamp・oneof、Connect エラー、
非 JSON ゲートウェイエラー、stream 成功/エラーフレーム）を in-process mock transport で再生します。

## 使い方

```lua
package.path = "src/?.lua;src/?/init.lua;" .. package.path
local tokuly = require("tokuly")

local client = tokuly.Client.new({
  base_url = "https://api.tokuly.example",
  access_token = "YOUR_TOKEN",          -- 文字列 or function() return token end
  client_platform = "my-app/1.0",      -- x-tokuly-client として送信
  timeout_ms = 10000,                  -- Connect-Timeout-Ms + transport に伝達
})

-- unary（Original / lowerCamelCase のどちらでも可）
local auth = client:service("tokuly.identity.v1.AuthService")
local caps = auth:getAuthCapabilities({})
print(caps.capabilities.passkeysAvailable)

-- server streaming（増分デコードのイテレータ。完了まで溜めない）
local geo = client:service("tokuly.geo.v1.LocationService")
for msg in geo:watchFriendLocations({}) do
  print(msg.location.userId)
end

-- 低レベル API
local res = client:call("tokuly.spaces.v1.SpaceService", "UpdateSpace", {
  spaceId = "space-1", tags = { "study" }, setTags = true,
})

-- エラー: TokulyError（code / message / details / reason / headers / raw_body を保持）
local ok, err = pcall(function() return auth:checkHandle({ handle = "x" }) end)
if not ok and tokuly.errors.is_tokuly_error(err) then
  print(tostring(err))            -- tokuly: code=resource_exhausted http=429 reason=RATE_LIMITED ...
  print(err.details[1].type)      -- "google.protobuf.StringValue"
end
```

値の規約（protoJSON マッピング）:

| proto | Lua |
| --- | --- |
| `int64`/`uint64` | 10 進文字列（推奨。2^53 超で正確）。数値も受けるが文字列化される |
| `bytes` | **raw バイト文字列**（encode 時に base64 化）。`"\1\2\3"` → `"AQID"` |
| `enum` | 名前文字列（推奨）または数値（名前解決して送信） |
| `Timestamp` | RFC 3339 文字列（推奨）または `os.time()` 数値（UTC に整形） |
| `repeated` | 1-based 配列テーブル。空 `{}` は `[]` として送られる |
| `map` | キー付きテーブル |
| `oneof` | 実 oneof（`_ `始まりでない）は最大 1 メンバ。proto3 optional は自由 |
| 未知フィールド | 送信時に `invalid_argument` で拒否（descriptor 駆動検証） |

## サポート tier と制限

- **Tier 2 dynamic**: 全 RPC ラッパは生成カタログから作られ、手書きのサービス名・メソッド名は不要。
  ただし静的メッセージ型は提供しない（`map` / untyped table の段階ではなく、schema 検証付きが完成形）。
- **Transport は同期ブロッキング**（Lua の流儀）。非同期ランタイムは持たない。
  `perform` 注入で OpenResty/copas 等の独自 transport に差し替え可能。
  streaming はチャンク単位で増分デコードするが、ブロッキング transport では応答全体の受信後に
  反復が始まる。`body_chunks` を返す transport では真の逐次配信になる。
- **Connect JSON のみ**。バイナリ（proto）・圧縮（`0x01` フラグ）は未対応で拒否する。
- クライアント streaming / bidirectional は現行 API に存在しない（将来 IR の `kind` 拡張に従う）。
- `details[].value` は base64 をデコードした raw バイト文字列で保持する。
  不正な base64 は原文のまま保持する（契約ベクター互換）。

## ディレクトリ構成

```text
sdk/lua/
  README.md            本書（日本語 + English）
  AGENT_RESULT.md      実行結果・カバレッジ・制限
  tokuly-0.1.0-1.rockspec
  tools/generate.py    生成スクリプト（正本: sdk/ir/api.json + sdk/catalog/rpcs.json）
  tools/e2e.sh         実 HTTP の E2E（参照 mock server を起動して検証）
  src/tokuly/
    init.lua           クライアント（unary + streaming、service dispatch）
    catalog.lua        生成: 123 services / 1154 RPCs
    schema.lua         生成: 3006 messages / 244 enums（検証用）
    protojson.lua      schema 駆動の encode/validate + 素直な decode
    envelope.lua       Connect envelope の encode/増分 decode/end-stream 解析
    errors.lua         TokulyError（code/message/details/reason/headers/raw_body）
    transport.lua      luasocket / curl アダプタ（perform 注入可能）
    services.lua       カタログ照会ヘルパ
    json.lua           純 Lua JSON（依存なし、空テーブルは {}）
    base64.lua         純 Lua base64
  spec/                テスト（texlua spec/run.lua）
  examples/main.lua    最小サンプル（オフライン実行可）
```

---

# Tokuly Lua SDK (English)

Tokuly API client for Lua (Connect JSON / Tier 2 generated dynamic SDK),
covering the whole public API surface (123 services / 1154 RPCs:
1150 unary, 4 server-streaming).

> **Tier 2: generated dynamic SDK** — Lua has no maintained protobuf runtime,
> so instead of statically generated message types this SDK validates and
> normalizes requests against a generated schema derived from the
> compiler-validated descriptors (`sdk/ir/api.json`). It is not a Tier 1
> typed SDK, by design; the limits are documented below.

## Requirements

- Lua 5.1+ (tested on 5.1 / 5.3; written for 5.1+ including LuaJIT)
- No mandatory dependencies (pure Lua only). Optional:
  - `luasocket` (default HTTP transport; otherwise inject `perform`)
  - `curl` CLI (for `transport.curl_adapter()` / E2E checks)

## Install / build

```bash
cd sdk/lua
# Use directly (add src/ to package.path)
texlua -e "package.path='src/?.lua;src/?/init.lua;'..package.path" examples/main.lua

# With luarocks
luarocks make tokuly-0.1.0-1.rockspec
```

Regenerate generated code (sources of truth: `sdk/ir/api.json` and
`sdk/catalog/rpcs.json`; `.proto` text is never read):

```bash
python3 sdk/lua/tools/generate.py          # regenerates catalog.lua + schema.lua
python3 sdk/lua/tools/generate.py --check  # drift check (for CI)
```

## Tests

No real credentials needed; everything runs locally.

```bash
cd sdk/lua
texlua spec/run.lua        # unit + contract tests: 155 checks (Lua 5.1 and 5.3)
sh tools/e2e.sh            # live E2E over real HTTP vs the reference mock server: 18 checks
texlua examples/main.lua  # minimal sample (offline)
```

`spec/test_contract.lua` replays all 10 vectors from `sdk/contract/cases.json`
(unary success, bearer/Connect headers, lowerCamelCase, nested/enum/repeated/
int64/bytes/Timestamp/oneof, Connect errors, non-JSON gateway errors, stream
success/error frames) through an in-process mock transport.

## Usage

```lua
package.path = "src/?.lua;src/?/init.lua;" .. package.path
local tokuly = require("tokuly")

local client = tokuly.Client.new({
  base_url = "https://api.tokuly.example",
  access_token = "YOUR_TOKEN",          -- string or function() return token end
  client_platform = "my-app/1.0",      -- sent as x-tokuly-client
  timeout_ms = 10000,
})

-- Unary (Original or lowerCamelCase spelling)
local auth = client:service("tokuly.identity.v1.AuthService")
local caps = auth:getAuthCapabilities({})

-- Server streaming (incremental iterator; never buffers-to-end)
local geo = client:service("tokuly.geo.v1.LocationService")
for msg in geo:watchFriendLocations({}) do
  print(msg.location.userId)
end

-- Errors are TokulyError tables preserving everything mechanical:
local ok, err = pcall(function() return auth:checkHandle({ handle = "x" }) end)
if not ok and tokuly.errors.is_tokuly_error(err) then
  print(tostring(err))  -- tokuly: code=resource_exhausted http=429 reason=RATE_LIMITED ...
end
```

## Support tier and limitations

- **Tier 2 dynamic**: all RPC wrappers come from the generated catalog — no
  hand-written service/method names. No static message types (beyond the
  `map`/untyped stage: requests are schema-validated, which is this tier's
  completed form).
- **Synchronous blocking transport** (idiomatic Lua). No async runtime;
  inject a custom `perform` for OpenResty/copas-style transports. Streaming
  decodes incrementally per chunk; with a blocking transport iteration starts
  once the response arrives, while transports returning `body_chunks` stream
  truly progressively.
- **Connect JSON only**. Binary (proto) and compression (flag `0x01`) are
  rejected, not negotiated.
- No client/bidi streaming exists in the current API (future `kind` IR
  extensions will be followed).
- `details[].value` is kept as raw bytes decoded from base64; undecodable
  values are kept verbatim (contract-vector compatible).
