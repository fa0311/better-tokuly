# Tokuly SDK for zsh

Tokuly API 用の zsh SDK（Tier 3: transport/bindings）です。`curl` + `jq` + `python3` だけに依存し、Connect JSON プロトコルで全 123 service / 1154 RPC を呼び出せます。生成ラッパーは `sdk/catalog/rpcs.json`（protobuf compiler 由来の descriptor から生成）から作られ、`.proto` テキストの独自パースは行いません。

A zsh SDK for the Tokuly API (Tier 3: transport/bindings). It depends only on `curl` + `jq` + `python3` and calls all 123 services / 1154 RPCs over the Connect JSON protocol. Wrappers are generated from `sdk/catalog/rpcs.json` (built from the protobuf compiler's descriptor set); no `.proto` text is parsed.

## 要件 / Requirements

- zsh 5.8+（開発・テストは 5.8.1）
- `curl`, `jq`, `python3`（標準ライブラリのみ使用）
- ネットワークは `https://api.tokuly.example`（環境変数で変更可）

## インストール / Install

コピーするだけで使えます。利用側のスクリプトの先頭で次を読み込みます：

```zsh
source /path/to/sdk/zsh/lib/tokuly.zsh
source /path/to/sdk/zsh/generated/services.zsh

export TOKULY_BASE_URL="https://api.tokuly.example"
export TOKULY_TOKEN="tok_..."        # または --token / tokuly::configure
```

## 使い方 / Usage

```zsh
# 汎用ディスパッチャ（unary）
tokuly::call tokuly.identity.v1.AuthService GetAuthCapabilities '{}'

# 生成済みラッパー（全 1154 RPC 分。unary は tokuly::call に委譲）
tokuly__tokuly_identity_v1_AuthService__SignIn '{"identifier":"alice","password":"secret"}'

# ファイル・標準入力からのボディ
tokuly::call tokuly.spaces.v1.SpaceService UpdateSpace @body.json
echo '{"handle":"alice"}' | tokuly__tokuly_identity_v1_AuthService__CheckHandle

# サーバー発見
tokuly::services                                   # 全 service 名
tokuly::methods tokuly.geo.v1.LocationService      # Method・kind・型の一覧

# 設定
tokuly::configure --base-url https://api.tokuly.example --token tok_... --timeout 10
```

### サーバーストリーミング / Server streaming

レスポンスは Connect envelope（`0x00` data / `0x02` end）を `curl | python3` のパイプで増分デコードし、1 メッセージずつ compact JSON を1行で出力します（全件バッファしません）。

```zsh
# 到着順に表示
tokuly__tokuly_geo_v1_LocationService__WatchFriendLocations '{}'

# メッセージごとにコールバック（現在のシェルで eval される）
tokuly::call_stream tokuly.geo.v1.LocationService WatchFriendLocations '{}' \
  --each 'jq -r .location.userId'
```

## エラー / Errors

zsh に例外はないため、失敗時は終了コード + グローバル変数 + 標準エラー出力で伝えます：

| 終了コード | 意味 |
| --- | --- |
| 0 | 成功（応答ボディを stdout に出力） |
| 1 | 通信エラー（curl 失敗、タイムアウト、不正な JSON ボディ、未知の RPC） |
| 10 | Connect/ゲートウェイエラー（HTTP エラー status 付き） |
| 11 | ストリーミング end-frame エラー |

`TOKULY_LAST_STATUS`（HTTP status）、`TOKULY_LAST_CODE` / `TOKULY_LAST_MESSAGE` / `TOKULY_LAST_DETAILS`（Connect の `code` / `message` / `details`）、`TOKULY_LAST_REASON`（`x-tokuly-error` ヘッダ）、`TOKULY_LAST_RAW`（非 JSON エラーの生ボディ）、`TOKULY_LAST_PATH`（要求パス）が設定されます。`TOKULY_LAST_*` はコマンド置換のサブシェル内では親に伝搬しないため、エラー詳細を読む場合は置換なしで呼び出してください。

## テスト / Tests

実認証情報は不要です。`tests/mock_server.py`（Python 標準ライブラリのみ）が `sdk/contract/cases.json` の全 10 ケースを再生します。

```zsh
zsh tests/smoke_test.zsh      # 構文・カバレッジ数・envelope往復・generate --check
zsh tests/contract_test.zsh   # mock に対する wire 検証（39 assertions）
```

## 再生成 / Regeneration

```bash
python3 sdk/zsh/tools/generate.py          # generated/services.zsh を再生成
python3 sdk/zsh/tools/generate.py --check  # ドリフト検出（CI 用）
```

## 対応範囲と制約 / Support tier notes

- Tier 3（transport/bindings）。「型付き SDK」ではありません：リクエスト/レスポンスは protoJSON オブジェクト（lowerCamelCase のまま透過）で扱い、descriptor 由来の型検証は行いません。
- Unary 1150 件 + server-streaming 4 件の全 RPC に生成ラッパーがあります（`TOKULY_RPC_KIND` で種別を保持）。
- Connect binary（proto バイナリ）は未対応で、Connect JSON のみを使用します。
- 認証は Bearer token（固定文字列）のみで、refresh token rotation は行いません。
- ストリーミングの frame decode は増分ですが、transport 自体は `curl` に依存します（body 全体を自前でバッファする実装ではありません）。
- zsh の予約語に注意：`path`・`status` は特殊変数のため SDK 内部では `rpc_path`・`http_status` を使います。同様の名前を自作関数で `local` しないでください。
