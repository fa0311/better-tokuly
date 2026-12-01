# @tokuly/sdk (TypeScript)

Tokuly API 向けの最小 TypeScript SDK です。Connect RPC の unary JSON over HTTP POST を `fetch` で呼び出します。

## スコープ

- 対象: `sdk/typescript/` のみの MVP 実装
- 対応: unary JSON リクエスト/レスポンス
- 非対応: streaming、全 protobuf の自動生成、巨大な schema の同梱
- ランタイム依存: 必須の外部 runtime dependency はありません（`fetch` を使用）

## インストール / ビルド / テスト

この SDK は現時点では monorepo の pnpm workspace に組み込まず、`sdk/typescript` 単体で扱います。テストは Node.js の組み込み TypeScript 実行で動かせます。

```bash
# sdk/typescript ディレクトリで実行
node --test --experimental-strip-types "test/**/*.test.ts"
```

package.json script:

```bash
cd sdk/typescript
pnpm test
```

型チェック（TypeScript がインストールされている環境）:

```bash
cd sdk/typescript && pnpm typecheck
```

> 注: この作業環境では `node --test --experimental-strip-types` によるテストを実行し、成功を確認しました。モノレポ全体の install は実行していません。

## 使い方

```ts
import { TokulyClient } from "@tokuly/sdk";

const client = new TokulyClient({
  baseUrl: "https://api.tokuly.com",
  accessToken: process.env.TOKULY_ACCESS_TOKEN,
  clientPlatform: "web",
  timeoutMs: 10_000,
});

// 低レベル API: service, method, JSON request を指定
const capabilities = await client.call(
  "tokuly.identity.v1.AuthService",
  "GetAuthCapabilities",
  {},
);

// 便利メソッド
const caps = await client.auth.getAuthCapabilities();
const handle = await client.auth.checkHandle({ handle: "alice" });

console.log(capabilities, caps, handle);
```

トークンプロバイダも使えます。

```ts
const client = new TokulyClient({
  baseUrl: "https://api.tokuly.com",
  accessToken: async () => getCurrentAccessToken(),
});
```

## protoJSON の lowerCamelCase

Connect RPC の JSON は protoJSON を使います。proto3 のフィールド名 `snake_case` は JSON では `lowerCamelCase` になります。

例:

- proto: `passkeys_available` -> JSON: `passkeysAvailable`
- proto: `refresh_token` -> JSON: `refreshToken`
- proto: `user_code` -> JSON: `userCode`

この SDK は request body をそのまま JSON として送信し、response JSON もそのまま返します。そのため、リクエスト/レスポンスのフィールド名は protoJSON の `lowerCamelCase` で扱ってください。

## エラー

API エラーは `TokulyApiError` として throw されます。次の情報を保持します。

- `status`: HTTP ステータス
- `code`: Connect エラーコード（例: `unauthenticated`）
- `message`: Connect エラーメッセージ
- `details`: Connect error details（存在する場合）
- `tokulyError`: `x-tokuly-error` レスポンスヘッダ（存在する場合）
- `raw`: パースした生レスポンス

```ts
import { TokulyApiError } from "@tokuly/sdk";

try {
  await client.call("tokuly.identity.v1.AccountService", "GetMe", {});
} catch (error) {
  if (error instanceof TokulyApiError) {
    console.error(error.status, error.code, error.tokulyError, error.details);
  }
}
```

## 実装済みの便利メソッド

- `client.auth.getAuthCapabilities()` -> `tokuly.identity.v1.AuthService/GetAuthCapabilities`
- `client.auth.checkHandle({ handle })` -> `tokuly.identity.v1.AuthService/CheckHandle`
- `client.auth.requestPasswordReset({ email })` -> `tokuly.identity.v1.AuthService/RequestPasswordReset`

その他の RPC は `client.call(service, method, request)` で呼び出せます。

## 制限事項

- unary JSON のみ対応。streaming は未対応です。
- 便利メソッドは最小限です。必要な RPC は低レベル `call/request` API で呼び出してください。
- proto schema からの自動型生成は含めません。必要に応じて呼び出し側で型を付けてください。
- `fetch` が利用可能なモダンなランタイムを想定しています。
