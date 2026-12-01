# @tokuly/sdk (TypeScript)

Tokuly API 向けの TypeScript SDK です。Connect RPC を `fetch` で呼び出し、`proto/tokuly` に定義された全 service / 全 RPC の generated wrapper を提供します。

## 対応範囲

- unary RPC: 全件対応（1150件以上）
- server streaming RPC: Connect JSON frame を decode する async iterable として対応
- client/bidi streaming RPC: 現在の proto にはありません。追加された場合は explicit error にします
- ランタイム依存: 必須の外部 runtime dependency はありません（`fetch` / `TextEncoder` / `TextDecoder` を使用）

型は generated protobuf schema ではなく protoJSON object ベースです。service・method の網羅性は生成コードで保証し、request/response フィールドの厳密な静的型は今後の generated protobuf type 連携で強化できます。

## テスト / 型チェック

この SDK は現時点では monorepo の pnpm workspace に組み込まず、`sdk/typescript` 単体で扱います。

```bash
cd sdk/typescript
node --test --experimental-strip-types "test/**/*.test.ts"
pnpm test
pnpm typecheck
```

現環境では `node --test --experimental-strip-types test/client.test.ts` が 7 passed、`tsc --noEmit` が成功することを確認しました。

## 使い方

```ts
import { TokulyClient } from "@tokuly/sdk";

const client = new TokulyClient({
  baseUrl: "https://api.tokuly.com",
  accessToken: process.env.TOKULY_ACCESS_TOKEN,
  clientPlatform: "web",
  timeoutMs: 10_000,
});

// 全 service/RPC の generated wrapper
const capabilities = await client.tokuly.identity.v1.AuthService.getAuthCapabilities({});
const handle = await client.tokuly.identity.v1.AuthService.checkHandle({ handle: "alice" });

// 既存の Auth helper も使えます
const caps = await client.auth.getAuthCapabilities();

console.log(capabilities, handle, caps);
```

wrapper の形は proto package に合わせています。

```ts
client.tokuly.<domain>.v1.<ServiceName>.<rpcName>(request, options?)
```

例:

```ts
await client.tokuly.notes.v1.NoteService.createNote({
  title: "メモ",
  body: "hello",
});
```

server streaming RPC は async iterable です。

```ts
for await (const frame of client.tokuly.geo.v1.LocationService.watchFriendLocations({})) {
  console.log(frame);
}
```

低レベル API も残しています。

```ts
await client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {});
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

- proto: `passkeys_available` -> JSON: `passkeysAvailable`
- proto: `refresh_token` -> JSON: `refreshToken`
- proto: `user_code` -> JSON: `userCode`

この SDK は request body をそのまま JSON として送信し、response JSON もそのまま返します。そのため、リクエスト/レスポンスのフィールド名は protoJSON の `lowerCamelCase` で扱ってください。

## エラー

API エラーは `TokulyApiError` として throw されます。次の情報を保持します。

- `status`: HTTP ステータス
- `code`: Connect エラーコード
- `message`: Connect エラーメッセージ
- `details`: Connect error details
- `tokulyError`: `x-tokuly-error` レスポンスヘッダ
- `raw`: パースした生レスポンス

## generated wrapper の再生成

```bash
python3 sdk/typescript/scripts/generate-services.py
```

`proto/tokuly` から `src/generated/services.ts` を生成します。生成物は service/RPC の抜け漏れを防ぐためにコミットします。

## 制限事項

- request/response のフィールド型は protoJSON object ベースです。protobuf schema からの厳密な型生成は含みません
- server streaming は未圧縮の Connect JSON frame に対応します。圧縮 frame は explicit error です
- refresh token rotation は SDK 側では行いません。`accessToken` provider で最新 token を返してください
- `fetch` が利用可能なモダンなランタイムを想定しています
