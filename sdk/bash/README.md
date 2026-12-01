# Tokuly SDK for bash

Tokuly API を bash から呼ぶための小さなクライアントです。Connect RPC の
unary JSON (`application/json`) を `curl` で POST します。依存は `bash` と
`curl` だけで、`jq` は任意です。

- 低レベル API: 任意の service / method / JSON リクエストを送信
- 便利 API: `AuthService/GetAuthCapabilities`、`AuthService/CheckHandle`
- Bearer トークン、トークンプロバイダー、タイムアウト、ベース URL、
  `x-tokuly-client` ヘッダーを設定可能
- HTTP ステータス、Connect の `code` / `message` / `details`、
  `x-tokuly-error` ヘッダーをそのまま保持
- streaming は対象外（この MVP では unary のみ）

## 必要環境

- bash 4 以降
- curl
- jq（任意。あるとリクエスト JSON の検証、成功レスポンスの JSON 検証、
  エラー JSON の分解、`tokuly_last_error_json` が有効になる）

ビルドは不要です。`lib/tokuly.sh` を `source` してください。

```bash
source sdk/bash/lib/tokuly.sh
```

## 設定

環境変数、または `tokuly_set_*` 関数で設定します。

| 変数 | 既定値 | 説明 |
| --- | --- | --- |
| `TOKULY_BASE_URL` | `http://localhost/api` | API のベース URL。末尾の `/` は除去されます。 |
| `TOKULY_ACCESS_TOKEN` | 空 | `Authorization: Bearer <token>` に使うアクセストークン。 |
| `TOKULY_TOKEN_PROVIDER` | 空 | トークンを stdout に出すコマンド、または関数名。`TOKULY_ACCESS_TOKEN` が空のときだけ使われます。 |
| `TOKULY_TIMEOUT` | `30` | curl の `--max-time`（秒）。 |
| `TOKULY_CLIENT` | `bash-sdk` | `x-tokuly-client` ヘッダー。Web と同じ cookie 挙動が必要なら `web`。 |
| `TOKULY_USER_AGENT` | `tokuly-bash/0.1.0` | `user-agent` ヘッダー。 |
| `TOKULY_CURL` | `curl` | curl 実行ファイル。テストでは偽 curl を差し込みます。 |
| `TOKULY_DEBUG` | `0` | `1` にすると `POST <url>` だけを stderr に出します。トークンは出しません。 |

```bash
tokuly_set_base_url "https://tokuly.example/api"
tokuly_set_access_token "$TOKEN"
tokuly_set_timeout 10
tokuly_set_client "web"

# または、トークンを都度取得する
tokuly_set_access_token ""
tokuly_set_token_provider 'my-token-command'
```

`TOKULY_TOKEN_PROVIDER` は関数名（例: `my_token`）か、シェルコマンド
（例: `printf %s "$TOKEN"`）です。コマンドは `eval` されるため、信頼できる
値だけを設定してください。

## 最小例

```bash
source sdk/bash/lib/tokuly.sh

TOKULY_BASE_URL="https://tokuly.example/api"
TOKULY_ACCESS_TOKEN="$TOKEN"

if tokuly_call_to response "tokuly.identity.v1.AuthService" "GetAuthCapabilities"; then
  printf '%s\n' "$response"
  # jq がある場合: passkeys が使えるか
  if command -v jq >/dev/null 2>&1; then
    jq -r '.capabilities.passkeysAvailable' <<<"$response"
  fi
else
  printf 'HTTP %s\n' "$TOKULY_LAST_HTTP_STATUS" >&2
  printf 'reason: %s\n' "$TOKULY_LAST_ERROR_REASON" >&2
  printf 'body: %s\n' "$TOKULY_LAST_ERROR_BODY" >&2
  exit 1
fi
```

`tokuly_call_to` はレスポンスを変数に入れつつ、同じシェルで
`TOKULY_LAST_*` を読めるようにするためのものです。`response="$(tokuly_...)"` の
ようにコマンド置換を使うと関数がサブシェルで動くため、グローバル変数は
呼び出し側に戻りません。その場合は stdout をファイルにリダイレクトするか、
`tokuly_call_to` を使ってください（レスポンスボディ自体はどちらでも取得できます）。

実行可能な例は `examples/get_auth_capabilities.sh` にあります。

```bash
TOKULY_BASE_URL="https://tokuly.example/api" \
TOKULY_ACCESS_TOKEN="..." \
bash sdk/bash/examples/get_auth_capabilities.sh
```

## 低レベル API

```bash
tokuly_call <fully.qualified.Service> <Method> [request-json]
```

例:

```bash
tokuly_call "tokuly.identity.v1.AuthService" "CheckHandle" '{"handle":"alice"}'

# レスポンスを変数に入れ、同じシェルでエラー情報も読む
tokuly_call_to response "tokuly.identity.v1.AuthService" "CheckHandle" '{"handle":"alice"}'
printf '%s\n' "$response"
```

実際のリクエスト:

```http
POST {TOKULY_BASE_URL}/tokuly.identity.v1.AuthService/CheckHandle
content-type: application/json
accept: application/json
connect-protocol-version: 1
authorization: Bearer <token>       # トークンがある場合
x-tokuly-client: bash-sdk
```

成功時はレスポンス JSON を stdout に出し、終了コード `0` を返します。
HTTP エラー、通信エラー、JSON デコードエラーでは終了コード `1`、
引数・設定の誤りでは `2` を返します。HTTP エラー時もレスポンスボディは
stdout にそのまま出します。

### 便利 API

```bash
# tokuly.identity.v1.AuthService/GetAuthCapabilities
tokuly_auth_get_capabilities

# tokuly.identity.v1.AuthService/CheckHandle
tokuly_auth_check_handle "alice"
```

`tokuly_auth_check_handle` は jq がある場合は jq で、ない場合は bash の
エスケープで `{"handle":"..."}` を組み立てます。

## エラーの保持

最後の呼び出し結果は次のグローバル変数に入ります。

| 変数 | 内容 |
| --- | --- |
| `TOKULY_LAST_HTTP_STATUS` | HTTP ステータス（curl 失敗時は `000` など） |
| `TOKULY_LAST_RESPONSE_BODY` | レスポンスボディ |
| `TOKULY_LAST_HEADERS` | レスポンスヘッダー（生） |
| `TOKULY_LAST_ERROR_KIND` | `http` / `transport` / `decode` / `invalid-request` / `usage` |
| `TOKULY_LAST_ERROR_CODE` | Connect エラー JSON の `code`（jq がある場合） |
| `TOKULY_LAST_ERROR_MESSAGE` | Connect エラー JSON の `message`（jq がある場合） |
| `TOKULY_LAST_ERROR_DETAILS` | Connect エラー JSON の `details`（compact JSON、jq がある場合） |
| `TOKULY_LAST_ERROR_REASON` | `x-tokuly-error` ヘッダー（例: `TOKEN_INVALID`） |
| `TOKULY_LAST_ERROR_BODY` | エラー時の生ボディ |
| `TOKULY_LAST_CURL_EXIT` | curl の終了コード |

`tokuly_last_error_json` はこれらを 1 つの JSON オブジェクトとして出します。
jq がない場合は `details` を `null` にし、文字列フィールドだけを返します。

```bash
if ! tokuly_auth_check_handle "alice" >/dev/null; then
  tokuly_last_error_json >&2
fi
```

## protoJSON のフィールド名

Tokuly の API は Connect の unary JSON、つまり protobuf の protoJSON 表現を
使います。フィールド名は **lowerCamelCase** です。この SDK はスキーマを
生成・変換しないため、リクエスト JSON は呼び出し側が protoJSON の名前で
そのまま渡します。

```bash
# OK: protoJSON (lowerCamelCase)
tokuly_call "tokuly.identity.v1.AuthService" "CheckHandle" '{"handle":"alice"}'

# NG: proto の snake_case をそのまま渡すとサーバー側で未知フィールド扱いになる
tokuly_call "tokuly.identity.v1.AuthService" "CheckHandle" '{"some_field":true}'
```

必要に応じて、protoJSON の規則に従ってください。

- フィールド名: `display_name` → `displayName`
- enum: 数値ではなく enum 名（例: `"VISIBILITY_FOLLOWERS"`）
- `int64` / `uint64`: JSON では文字列
- `bytes`: base64 文字列
- `google.protobuf.Timestamp`: RFC 3339 文字列
- 未設定の `optional` フィールドは省略

便利 API はごく小さな RPC だけを型付けしています。レスポンスは JSON のまま
返すので、必要なフィールドは `jq` などで取り出してください。

## テスト

ネットワークを使わない plain bash テストです。偽の `curl` 実行ファイルを
`TOKULY_CURL` に差し込み、パス、ヘッダー、Bearer トークン、JSON ボディ、
成功レスポンス、エラー保持を確認します。bats は不要です。

```bash
bash sdk/bash/tests/run.sh
```

jq がない環境でもテストは実行できます。jq が必要な一部のアサーションは
`skip` と表示されます。テストは loopback も含めて実ネットワークに接続しません。

このリポジトリの作業環境では `bash sdk/bash/tests/run.sh` を実行し、
41 passed / 0 failed を確認しました。jq を PATH から外した実行でも
34 passed / 0 failed / 3 skipped（jq 依存のアサーションのみ skip）を確認しました。

## 制約

- Connect の unary JSON のみ。server streaming / client streaming /
  bidi streaming、Connect GET、protobuf バイナリは対象外です。
- protobuf のコード生成やスキーマ検証はしません。リクエスト/レスポンスの
  フィールドは protoJSON の生 JSON として扱います。
- OAuth フロー、refresh token の保存・更新、cookie 管理はしません。
  アクセストークンは呼び出し側が用意してください。
- 自動リトライ、レート制限の待機、ページネーションはしません。
- jq がない場合、リクエスト JSON と成功レスポンスの検証、Connect エラー
  JSON の分解は行われません。HTTP ステータス、生ボディ、
  `x-tokuly-error` は jq なしでも保持されます。
- `TOKULY_TOKEN_PROVIDER` はシェルコマンドとして `eval` します。信頼できる
  設定だけを使ってください。
