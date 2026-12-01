# Tokuly SDK for Go

Tokuly の公開 HTTP API を呼ぶための、小さな Go クライアントです。Web / iOS / Android アプリや
デモのボットと同じく、**Connect RPC の unary JSON** を素の HTTP POST で話します。

- 1 回の呼び出しは `POST {baseURL}/{service}/{method}`
- `content-type: application/json`、`accept: application/json`、`connect-protocol-version: 1`
- アクセストークンがあれば `Authorization: Bearer <token>`
- 依存は Go 標準ライブラリのみ（`net/http`、`encoding/json`）

```text
{baseURL} = https://tokuly.example/api
POST /api/tokuly.identity.v1.AuthService/GetAuthCapabilities
```

## インストール

Go 1.22 以上が必要です。

```sh
go get github.com/fa0311/better-tokuly/sdk/go
```

このリポジトリの中から使う場合は `sdk/go` が 1 つの Go モジュールです。

```sh
cd sdk/go
go build ./...
```

## 最小例

```go
package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"time"

	tokuly "github.com/fa0311/better-tokuly/sdk/go"
)

func main() {
	client, err := tokuly.New(
		"http://localhost:8080/api", // サーバーの API ルート（TOKULY_API_PATH_PREFIX を含む）
		tokuly.WithAccessToken("…"), // 未ログインなら不要
		tokuly.WithClientHeader("go"),
		tokuly.WithTimeout(10*time.Second),
	)
	if err != nil {
		log.Fatal(err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	answer, err := client.Auth().GetAuthCapabilities(ctx)
	if err != nil {
		var apiErr *tokuly.Error
		if errors.As(err, &apiErr) {
			log.Fatalf("失敗: HTTP %d %s [%s]", apiErr.HTTPStatus, apiErr.Code, apiErr.Reason)
		}
		log.Fatal(err)
	}
	fmt.Printf("パスキーが使える: %t\n", answer.Capabilities != nil && answer.Capabilities.PasskeysAvailable)
}
```

実行できる例は [`examples/getcapabilities`](examples/getcapabilities/main.go) にあります。

```sh
TOKULY_BASE_URL=http://localhost:8080/api go run ./examples/getcapabilities
```

`baseURL` は API のルートです。Tokuly サーバーは既定で `/api` の下に Connect を置くので、
`https://tokuly.example` ではなく `https://tokuly.example/api` を渡します。末尾の `/` は付いていても
かまいません。ベース URL にクエリやフラグメントは付けられません。

## 低レベル API

型を用意していない RPC は `Client.Call` / `Client.CallInto` で呼びます。`request` は
`encoding/json` でエンコードされる任意の値、または `json.RawMessage`（`[]byte` も可）です。
`nil` は空メッセージ `{}` になります。

```go
// 生の JSON を受け取る
raw, err := client.Call(ctx, "tokuly.identity.v1.AuthService", "CheckHandle", map[string]any{
	"handle": "alice",
})

// 自分の型にデコードする
type checkHandle struct {
	Available  bool   `json:"available"`
	Normalized string `json:"normalized"`
	Reason     string `json:"reason"`
}
var answer checkHandle
err = client.CallInto(ctx, tokuly.ServiceAuth, "CheckHandle", map[string]any{"handle": "alice"}, &answer)

// ジェネリクスで受け取る
answer, err := tokuly.CallAs[checkHandle](ctx, client, tokuly.ServiceAuth, "CheckHandle",
	map[string]any{"handle": "alice"})
```

`service` は proto の完全修飾サービス名、`method` は RPC 名です。サービス名とメソッド名に
`/`、`\`、`?`、`#`、`%`、空白は使えません（パスを組み立てる前に拒否します）。

### 便利メソッド

スキーマを丸ごと写さずに正確に型付けできるものだけを用意しています。

| メソッド | RPC |
| --- | --- |
| `client.Auth().GetAuthCapabilities(ctx)` | `tokuly.identity.v1.AuthService/GetAuthCapabilities` |
| `client.Auth().CheckHandle(ctx, handle)` | `tokuly.identity.v1.AuthService/CheckHandle` |
| `client.Profile().SuggestProfileTags(ctx, category, query)` | `tokuly.identity.v1.ProfileService/SuggestProfileTags` |

`tokuly.ServiceAuth` / `tokuly.ServiceProfile` はそれぞれの完全修飾サービス名です。

## 認証・ヘッダ・タイムアウト

- `WithAccessToken(token)`: すべての呼び出しに `Authorization: Bearer <token>` を付けます。
- `WithTokenProvider(func(ctx) (string, error))`: 呼び出しごとにトークンを取得します。アクセストークンの
  期限切れ更新はこれで行います。`WithAccessToken` より優先されます。エラーを返すとリクエストは送られません。
- `WithClientHeader(value)`: `x-tokuly-client` を付けます。サーバーは `web` のときだけ特別扱いし、
  リフレッシュトークンをレスポンス本文ではなく HttpOnly Cookie に入れます。ネイティブや CLI は
  `go` などの別の値にしてください。空なら送りません。
- `WithTimeout(d)`: 1 回の呼び出し（接続・送信・本文の読み取り）の上限。既定は 30 秒、`0` で無効。
  `Call` に渡した `context` の期限も常に効きます。
- `WithHTTPClient(client)`: プロキシや独自 `Transport` を使うときに差し替えます。
- `WithUserAgent(value)`: 既定は `tokuly-go-sdk/<Version>` です。

`Client` は複数の goroutine から同時に使えます。

## エラー

API のエラーは `*tokuly.Error` として返ります。HTTP ステータスだけでなく、機械可読な情報を
そのまま保持します。

| フィールド | 内容 |
| --- | --- |
| `HTTPStatus` | HTTP ステータス（429 など）。サーバーに届かなかった場合は 0 |
| `Code` | Connect のエラーコード（`resource_exhausted`、`not_found` など） |
| `Message` | Connect のエラーメッセージ（英語・ログ向け） |
| `Details` | Connect のエラー詳細。受け取った JSON のまま `[]json.RawMessage` |
| `Reason` | `x-tokuly-error` ヘッダ（`RATE_LIMITED`、`HANDLE_TAKEN` など） |
| `Procedure` | `service/method` |
| `RawBody` | レスポンス本文そのまま |
| `Cause` | HTTP より下の失敗（接続失敗など）。`errors.Is` で `context.DeadlineExceeded` などを判定可能 |

```go
var apiErr *tokuly.Error
if errors.As(err, &apiErr) {
	switch {
	case apiErr.HasReason("RATE_LIMITED"):
		// x-tokuly-error はユーザー向けメッセージのローカライズに使う
	case apiErr.HasCode("unauthenticated"):
		// 再ログイン
	}
}
```

サーバーに届かなかった場合は `Code: "unavailable"`、`HTTPStatus: 0`、`Reason: "UNREACHABLE"`
（SDK が付けた値）になります。Connect のエラー本文でない応答（プロキシの HTML など）でも、
ステータス・ヘッダ・本文は失いません（`Code` と `Message` は空）。

## protoJSON と lowerCamelCase

Tokuly の API は protobuf の JSON 表現（protoJSON）を使います。**フィールド名は
lowerCamelCase** です（proto の `passkeys_available` → `passkeysAvailable`、
`access_token` → `accessToken`）。この SDK の型付き構造体は `json:"passkeysAvailable"` のように
lowerCamelCase のタグを持つので、そのままデコードできます。

自分で `map[string]any` や `json.RawMessage` を書くときは、次の protoJSON の決まりに従ってください。

- フィールド名は lowerCamelCase（`{"displayName":"..."}`）。oneof は選択したフィールドをそのまま書く。
- `int64` / `uint64` / `fixed64` は **JSON の文字列**（`{"count":"42"}`）。`int32` や `double` は数値。
- `bytes` は標準 base64 の文字列。
- `google.protobuf.Timestamp` は RFC 3339 の文字列（`"2026-12-01T09:00:00Z"`）。
- enum は proto の名前（`"PROFILE_TAG_CATEGORY_MUSIC"`）。数値でも受け付けられるが、送るなら名前。
- proto にないフィールドは送らない。既定値（`false`、`0`、`""`）は省略してよい。

protoJSON のパーサーは lowerCamelCase と元の snake_case の両方を受け付けますが、この SDK の
型付き構造体は lowerCamelCase のみをタグ付けしています。サーバーが返すのは lowerCamelCase です。
`int64` を文字列にするところだけは `encoding/json` が自動でやってくれないため、大きな数値を
含むメッセージを型付きで扱うときは `json:",string"` を自分で付けるか、`json.RawMessage` を
使ってください。

## テスト

```sh
cd sdk/go
gofmt -l .          # 何も出なければ整形済み
go vet ./...
go test ./...
go test -race ./...
```

テストは `net/http/httptest` のモックサーバーだけを使い、外部ネットワークには接続しません。
リクエストのパス・ヘッダ・JSON 本文・Bearer トークン、成功時のデコード、エラーの保持
（HTTP ステータス、Connect コード、`x-tokuly-error`、詳細、生の本文）、タイムアウトと
接続失敗を確認します。

## スコープと制限

これは MVP の SDK で、フルの protobuf コード生成プロジェクトではありません。

- **unary のみ**。サーバーストリーミング / クライアントストリーミング / bidi は対象外です。
- 生成された protobuf の型は同梱しません。型付きの便利メソッドは上記 3 つだけで、それ以外は
  `Call` / `CallInto` / `CallAs` に protoJSON の値（`map[string]any` や `json.RawMessage`）を渡します。
  proto の全スキーマは [`proto/`](../../proto) にあります。
- アクセストークンの自動更新・リトライ・バックオフはありません。更新は `WithTokenProvider` で行います。
- Cookie を使う Web のリフレッシュフロー（`x-tokuly-client: web`）には対応しません。
- メディアのアップロード（署名付き URL への PUT）や WebSocket のリアルタイム通信は対象外です。
- 圧縮（`connect-content-encoding`）や `connect-timeout-ms` は送りません。
- レスポンス本文は 32 MiB まで読みます。それを超えると `RESPONSE_TOO_LARGE` の `*tokuly.Error` になります。

## ファイル構成

```text
sdk/go/
├── client.go                 # Client、New、Call / CallInto / CallAs
├── errors.go                 # *Error（HTTP / Connect / x-tokuly-error の保持）
├── auth.go                   # AuthService: GetAuthCapabilities, CheckHandle
├── profile.go                # ProfileService: SuggestProfileTags
├── client_test.go            # モックサーバーでのリクエスト・エラー・タイムアウト
├── auth_test.go
├── profile_test.go
├── example_test.go           # ドキュメント用の Example
└── examples/getcapabilities/ # 実行できる最小例
```
