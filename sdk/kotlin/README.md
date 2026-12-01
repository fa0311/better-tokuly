# Tokuly Kotlin SDK

Tokuly API の型付きクライアントです。message 型は `proto/tokuly` から `protoc --java_out`
で生成した protobuf Java クラスを使い、service クライアントは `sdk/catalog/rpcs.json`
から生成した Kotlin コードです。123 service / 1154 RPC を手書きの抜粋なしに全部カバーします。

- Unary RPC は `suspend fun`、server-streaming RPC は `Flow<T>` で呼べます。
- Wire 形式: Connect binary protobuf が既定、Connect JSON (protoJSON・lowerCamelCase) に切替可。
- エラーは例外 (`TokulyException`) として返し、Connect の `code` / `message` / `details`、
  response metadata、`x-tokuly-error`、非 JSON body を落としません。
- `.proto` の正規表現パースはしません。唯一の真実はコンパイラが検証した
  `sdk/ir/descriptors.bin` と、そこから作られる `sdk/ir/api.json` / `sdk/catalog/rpcs.json` です。

```kotlin
val client = TokulyClient(TokulyConfig("https://tokuly.example", accessToken = "..."))

val caps = client.auth.getAuthCapabilities(
  Identity.GetAuthCapabilitiesRequest.getDefaultInstance(),
)

// 任意の service を型付きで (生成済み extension が推奨)
val found = client.search.search(Search.SearchRequest.newBuilder().setQuery("tokuly").build())

// 汎用 accessor (extension を import しない場合)
val searchClient = client.service { transport -> tokuly.sdk.search.v1.SearchServiceClient(transport) }

// server streaming
client.location.watchFriendLocations(Geo.WatchFriendLocationsRequest.getDefaultInstance())
  .collect { println(it) }
```

`client.service { transport -> MyServiceClient(transport) }` の形で任意の生成クライアントも取得できます。

## Install / Build / Test

前提: JDK 17、python3、network (初回のみ pinned toolchain を取得)。

```bash
cd sdk/kotlin
bash scripts/build.sh   # deps取得 → proto生成 → service生成 → compile → 全テスト
```

`build.sh` がやること:

1. `scripts/fetch-deps.sh` — Maven Central から pinned jar を `.deps/` に取得
   (protobuf-java 4.29.3、protobuf-java-util、gson、guava、kotlin-stdlib 2.1.20、
   kotlinx-coroutines 1.10.1、JUnit 5 console)。
2. `scripts/generate-proto.sh` — pinned protoc 29.3 を `.toolchain/` に取得し、
   `sdk/ir/descriptors.bin` から protobuf Java を `build/gen-proto/` に生成。
3. `scripts/generate-services.py` — `sdk/catalog/rpcs.json` から 123 service client
   (`src/main/kotlin/tokuly/sdk/...`) + `TokulyServices.kt` + `ServiceCatalog.kt` +
   `ProtoRegistry.kt` を再生成 (決定的・差分ゼロを確認)。
4. `javac` + `kotlinc 2.1.20` で SDK・テスト・example を compile。
5. JUnit 5 で全 20 テストを in-process mock に対して実行。

Gradle で使う場合 (`build.gradle.kts` 同梱。検証済み手順は `scripts/build.sh`):

```bash
gradle test   # generateProto → generateServices を経て test
```

## Example

`examples/Quickstart.kt` を参照。mock に対して動かす例:

```bash
# 別ターミナルで reference mock を起動
bash sdk/kotlin/scripts/run-contract-node.sh 8080
# example を実行 (build.sh が classes-example に compile 済み)
TOKULY_BASE_URL=http://127.0.0.1:8080 java -cp ... QuickstartKt
```

## Test

- `src/test/.../WireTest` — サーバ不要: Connect code 対応、config 検証、
  protoJSON round-trip (Timestamp/int64/bytes/enum/nested/oneof)、frame encode/decode。
- `src/test/.../CoverageTest` — 生成カタログが `rpcs.json` の 123 service / 1154 RPC
  と完全一致することを検証。
- `src/test/.../ContractTest` — `sdk/contract/cases.json` の全 10 case を binary/JSON
  両モードで実行。in-process mock (`ContractMockServer`: JDK HttpServer + descriptor 駆動)
  が既定。`TOKULY_CONTRACT_URL` を指定すると外部サーバ (例: reference node mock) に対して
  同じ assertion を実行し、byte-level の相互運用を確認できます。
  `TOKULY_CONTRACT_MODES=json|binary|both` で mode を絞れます。

Reference mock との cross-check で見つけて直した実バグ (4件):

- streaming request は単一 envelope で送る (bare body だと `incomplete envelope` で却下)。
- Connect streaming は JSON mode でも envelope framing (改行区切りではない)。
- end-stream frame は binary stream でも JSON (reference 実装の挙動に合わせた)。
- Connect JSON の error details は base64 `value` + protoJSON `debug` (unpadded base64 対応)。

## 生成コードの管理

- `src/main/kotlin/tokuly/sdk/**/.../*Client.kt`、`TokulyServices.kt`、`ServiceCatalog.kt`、
  `ProtoRegistry.kt` は生成物で commit します。手編集禁止。
- protobuf Java (`build/gen-proto/`) は約 90MB の protoc 出力のため commit せず、
  pinned protoc での再生成にしています (reproducible。`AGENT_RESULT.md` に理由を記載)。
- proto 更新時: `python3 sdk/ir/generate.py` (repo root) → `bash sdk/kotlin/scripts/build.sh`。

## Support tier / 制約

- Tier 1 (typed protobuf SDK)。request/response は protoc 生成の型付きクラス。
- 対応 RPC: 全 1154 (unary 1150 + server-streaming 4)。client/bidi streaming は
  proto に存在しないため未対応 (IR の `kind` 拡張で対応予定)。
- token の refresh/rotation はしない (`TokenProvider` でアプリ側が供給)。
- `timeoutMs` は unary 全体・stream 確立に適用。無限 stream は未設定推奨。
- フレーム上限 64MiB (超過は `RESOURCE_EXHAUSTED`)。
- protobuf Java 生成物は build 時生成のため、素の `kotlinc` 単体では service client
  だけ compile できない。必ず `scripts/build.sh` か `gradle` 経由で build すること。

## English

A typed Kotlin client for the Tokuly API. Message types are protobuf-Java classes
generated with `protoc --java_out` from the compiler-validated
`sdk/ir/descriptors.bin`; service clients are Kotlin code generated from
`sdk/catalog/rpcs.json`. All 123 services / 1154 RPCs are covered with no
hand-written subset.

- Unary RPCs are `suspend fun`s; server-streaming RPCs return `Flow<T>`.
- Wire format: Connect binary protobuf by default, Connect JSON (protoJSON,
  lowerCamelCase) optionally.
- Failures throw `TokulyException`, preserving Connect `code` / `message` /
  `details`, response metadata, `x-tokuly-error`, and non-JSON bodies.
- No `.proto` regex parsing anywhere: the source of truth is the validated
  `sdk/ir/descriptors.bin` plus derived `sdk/ir/api.json` / `sdk/catalog/rpcs.json`.

```kotlin
val client = TokulyClient(TokulyConfig("https://tokuly.example", accessToken = "..."))

val caps = client.auth.getAuthCapabilities(
  Identity.GetAuthCapabilitiesRequest.getDefaultInstance(),
)

// typed access to any service via generated extensions
val found = client.search.search(Search.SearchRequest.newBuilder().setQuery("tokuly").build())

// generic accessor (when not importing the extensions)
val searchClient = client.service { transport -> tokuly.sdk.search.v1.SearchServiceClient(transport) }

// server streaming
client.location.watchFriendLocations(Geo.WatchFriendLocationsRequest.getDefaultInstance())
  .collect { println(it) }
```

Generic access also works: `client.service { transport -> SomeServiceClient(transport) }`.

### Install / build / test

Prerequisites: JDK 17, python3, network (first run fetches pinned toolchains).

```bash
cd sdk/kotlin
bash scripts/build.sh   # deps -> proto gen -> service gen -> compile -> all tests
```

`build.sh` does:

1. `scripts/fetch-deps.sh` — pinned jars from Maven Central into `.deps/`
   (protobuf-java 4.29.3, protobuf-java-util, gson, guava, kotlin-stdlib 2.1.20,
   kotlinx-coroutines 1.10.1, JUnit 5 console).
2. `scripts/generate-proto.sh` — pinned protoc 29.3 into `.toolchain/`, generating
   protobuf Java from `sdk/ir/descriptors.bin` into `build/gen-proto/`.
3. `scripts/generate-services.py` — regenerates the 123 service clients
   (`src/main/kotlin/tokuly/sdk/...`) plus `TokulyServices.kt`, `ServiceCatalog.kt`,
   `ProtoRegistry.kt` (deterministic, zero-diff).
4. `javac` + `kotlinc 2.1.20` compile the SDK, tests, and the example.
5. JUnit 5 runs all 20 tests against the in-process mock.

For Gradle users (`build.gradle.kts` included; the verified path is `scripts/build.sh`):

```bash
gradle test   # runs generateProto -> generateServices, then test
```

### Example

See `examples/Quickstart.kt`. Run it against a mock:

```bash
# in another terminal, start the reference mock
bash sdk/kotlin/scripts/run-contract-node.sh 8080
# run the example (build.sh already compiled it into classes-example)
TOKULY_BASE_URL=http://127.0.0.1:8080 java -cp ... QuickstartKt
```

### Tests

- `WireTest` — no server: Connect code mapping, config validation, protoJSON
  round-trips (Timestamp/int64/bytes/enum/nested/oneof), frame encode/decode.
- `CoverageTest` — the generated catalog matches `rpcs.json` exactly
  (123 services / 1154 RPCs).
- `ContractTest` — all 10 `sdk/contract/cases.json` vectors in both binary and
  JSON modes. The in-process mock (`ContractMockServer`: JDK HttpServer +
  descriptor-driven) is the default. Set `TOKULY_CONTRACT_URL` to run the same
  assertions against an external server (e.g. the reference node mock) for
  byte-level interop proof. `TOKULY_CONTRACT_MODES=json|binary|both` narrows modes.

Cross-checking against the reference mock found and fixed 4 real bugs:

- streaming requests must be sent as a single envelope (bare bodies are rejected
  with `incomplete envelope`);
- Connect streaming uses envelope framing even in JSON mode (not newline-delimited);
- end-stream frames are JSON even on binary streams (reference behavior);
- Connect JSON error details use base64 `value` + protoJSON `debug` (unpadded base64).

### Generated code

- `src/main/kotlin/tokuly/sdk/**/.../*Client.kt`, `TokulyServices.kt`,
  `ServiceCatalog.kt`, `ProtoRegistry.kt` are generated and committed. Do not edit.
- protobuf Java (`build/gen-proto/`, ~90MB of protoc output) is intentionally not
  committed and is regenerated with pinned protoc instead (reproducible; rationale
  in `AGENT_RESULT.md`).
- After proto changes: `python3 sdk/ir/generate.py` (repo root), then
  `bash sdk/kotlin/scripts/build.sh`.

### Support tier / limits

- Tier 1 (typed protobuf SDK). Requests/responses are protoc-generated typed classes.
- Covered RPCs: all 1154 (1150 unary + 4 server-streaming). No client/bidi streaming
  exists in the protos (future `kind` extensions apply).
- No token refresh/rotation (`TokenProvider` supplies tokens from the app).
- `timeoutMs` covers a whole unary call / stream establishment; leave unset for
  infinite streams.
- Frame cap 64 MiB (larger frames fail with `RESOURCE_EXHAUSTED`).
- The protobuf-Java classes are build-time generated, so service clients cannot be
  compiled with bare `kotlinc` alone. Always build via `scripts/build.sh` or Gradle.
