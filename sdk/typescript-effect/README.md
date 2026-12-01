# Tokuly Effect-TS SDK (`@tokuly/sdk-effect`)

Tokuly API のための Effect-TS クライアントです。`proto/tokuly` から protobuf-es で生成した型付き
message / service descriptor を、Effect (`Effect`) と `Stream` の service proxy で呼びます。
protobuf schema が一次情報源であり、`any` や型なし object による手書き wrapper はありません。

- 全 123 service / 1154 RPC を、生成された service descriptor から型付きで呼べます。
- Unary RPC は `Effect<Response, ConnectError>`、server-streaming RPC は `Stream<Response, ConnectError>` です。
- Wire format は既定で Connect binary protobuf、debug 用に Connect JSON を選べます。
- 認証・client platform・timeout・cancellation は `TokulyClientOptions` と Effect の作法で設定します。

## 使い方

```bash
cd sdk/typescript-effect
pnpm install
```

```ts
import { Effect, Stream } from "effect";
import { Tokuly, TokulyEffectClient, geo, identity, search } from "@tokuly/sdk-effect";

const client = new TokulyEffectClient({
  baseUrl: "https://tokuly.example",
  accessToken: process.env.TOKULY_ACCESS_TOKEN, // string | () => string | Promise<string> | Effect
  clientPlatform: "my-effect-app",
});

// convenience client
const caps = await Effect.runPromise(client.auth.getAuthCapabilities({}));

// 任意の service descriptor から型付き client を取得
const auth = client.service(identity.AuthService);
const handle = await Effect.runPromise(auth.checkHandle({ handle: "alice" }));

const searchApi = client.service(search.SearchService);
const result = await Effect.runPromise(search.search({ query: "tokuly", pageRequest: { pageSize: 20 } }));

// server streaming (frame が届くたびに逐次 decode し、完了まで buffer しません)
const locations = client.service(geo.LocationService);
await Effect.runPromise(
  Stream.runForEach(locations.watchFriendLocations({}), (frame) =>
    Effect.log(`update: ${JSON.stringify(frame)}`),
  ),
);
```

Layer で共有する場合:

```ts
import { Effect } from "effect";
import { Tokuly } from "@tokuly/sdk-effect";

const Live = Tokuly.Live({ baseUrl: "https://tokuly.example", accessToken: "..." });

const program = Effect.flatMap(Tokuly, (client) => client.auth.getAuthCapabilities({}));
await Effect.runPromise(Effect.provide(program, Live));
```

RPC 名・request/response 型は生成型で検査されます。field 名は生成済みの lowerCamelCase です。
JSON 変換・default・`oneof`・well-known type は protobuf-es schema に従います。

エラーは Effect の error channel に `ConnectError` として流れます。code・message・details・
response metadata（`x-tokuly-error` を含む）を保持します。`Effect.flip` や `Effect.catchAll` で取り出せます。

```ts
const failed = await Effect.runPromise(Effect.flip(client.auth.checkHandle({ handle: "alice" })));
// failed.code / failed.message / failed.details / failed.metadata.get("x-tokuly-error")
```

Connect を話さない gateway/proxy の応答（例: `502 text/plain "bad gateway"`）は transport が本文を
捨てる前に捕捉し、`TokulyGatewayError` (ConnectError の subclass) として `httpStatus` と `rawBody`
を保持します。

## 生成コード

`src/gen` は commit 済みで、手で編集しません。`proto/` 変更後は次を実行します。

```bash
cd sdk/typescript-effect
pnpm install
pnpm generate        # buf generate (proto -> src/gen) + registry 再生成
```

`src/registry.ts` は `sdk/catalog/rpcs.json`（compiler-validated な `FileDescriptorSet` 由来）から
機械生成した全 service/RPC の索引です。test が生成型との一致を検証します。

## テスト

```bash
cd sdk/typescript-effect
pnpm install
pnpm test            # unit test (mock fetch) + contract test (local mock server)
pnpm typecheck
```

contract test は `sdk/contract/cases.json` の全 10 vector を、この package 自身の生成 descriptor で
組み立てた local Connect mock server に対して実行します。実 Tokuly credential や network は不要です。

## 制約

- Tier 1 (typed protobuf SDK)。transport は Connect binary / JSON。gRPC / gRPC-Web は使いません。
- Access token の refresh/rotation は SDK の責務外です。token provider (Effect を含む) が最新値を返します。
- Effect で渡す token provider は context-free (要求 service なし) でなければなりません。
- `timeoutMs` は Connect transport の default timeout です。per-call では `Effect.timeout` を合成できます。
  cancellation は Effect の interruption が request の `AbortSignal` に伝わります。
- Server streaming のみ対応します。proto に client/bidi streaming は存在しません。
- 対応 revision: descriptor SHA-256 `fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd728`
  (123 services / 1154 RPCs, うち server-streaming 4 RPCs)。

## English

An Effect-TS client for the Tokuly API: protobuf-es generated message/service types called
through Effect service proxies (`Effect` for unary, `Stream` for server-streaming) over Connect RPC.
The protobuf schema is the source of truth; there are no hand-written `any`/untyped wrappers.

- All 123 services / 1154 RPCs are callable, typed from the generated service descriptors.
- Unary RPCs return `Effect<Response, ConnectError>`; server-streaming RPCs return
  `Stream<Response, ConnectError>`, decoded incrementally (never buffered to completion).
- Wire format: Connect binary protobuf by default, Connect JSON as a debugging fallback.

```ts
const client = new TokulyEffectClient({
  baseUrl: "https://tokuly.example",
  accessToken: process.env.TOKULY_ACCESS_TOKEN,
  clientPlatform: "my-effect-app",
});

const caps = await Effect.runPromise(client.auth.getAuthCapabilities({}));
const auth = client.service(identity.AuthService); // any generated descriptor works
```

Errors arrive in the Effect error channel as `ConnectError`, preserving code, message, details,
and response metadata such as `x-tokuly-error`. Non-Connect gateway responses (e.g.
`502 text/plain`) are captured before the transport drops the body and surface as
`TokulyGatewayError` (a `ConnectError` subclass) with `httpStatus` and `rawBody`.

`src/gen` is committed and must not be edited by hand; regenerate with `pnpm generate`
(buf over the repository's proto tree plus the catalog registry). Tests:

```bash
pnpm test        # unit tests (mock fetch) + contract tests (local mock server, no credentials)
pnpm typecheck
```

Limits: Tier 1 typed protobuf SDK over Connect binary/JSON (no gRPC). No token refresh/rotation
(provide the current token via string, provider function, or context-free Effect). `timeoutMs`
sets the Connect transport default; compose `Effect.timeout` per call. Cancellation follows Effect
interruption via the request `AbortSignal`. Server streaming only; the protos define no client or
bidirectional streaming. Pinned revision: descriptor SHA-256
`fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd728`
(123 services / 1154 RPCs, including 4 server-streaming RPCs).
