# Tokuly Scala SDK

Tokuly API のための Scala クライアントです。Connect RPC (`POST {baseUrl}/{service}/{Method}`)
で全 API surface を呼び出せます。

- 全 **123 service / 1154 RPC** をカバーします（`sdk/catalog/rpcs.json` 由来の生成コード）。
- Unary RPC はブロッキング呼び出しと `Future` ベースの非同期呼び出しの両方を提供します。
- Server-streaming RPC (4 件) は `TokulyStream` (incremental な `Iterator`) で返します。
  終了まで全件 buffer する実装ではありません。
- メッセージの検証・(シリアライズ/デシリアライズ) には、コミット済みの
  `FileDescriptorSet` (`sdk/ir/descriptors.bin`, jar 内リソースとして同梱) から
  構築した protobuf descriptor + `DynamicMessage` + protoJSON を使います。
  `.proto` のテキストを regex 等で parse することはありません。
- エラーは `TokulyApiException` として送出され、HTTP status・Connect の
  `code`/`message`/`details`・全 response header・`x-tokuly-error`・非 JSON
  body の raw text を保持します。

## サポート tier

この SDK は **Tier 2 (generated dynamic SDK)** です。理由:

- Scala 向けの成熟した静的 protobuf 生成器 (ScalaPB) は存在しますが、
  3006 message / 244 enum の全生成コードをこのリポジトリ内で再現可能に
  ビルド・コンパイルすることは、単一 run の現実的な範囲を超えます。
- そのため request/response の型は静的 case class ではなく、
  descriptor 駆動の `com.google.protobuf.DynamicMessage` と protoJSON
  (`String`) の二本立てです。全 RPC wrapper は生成されており、schema 検証・
  lowerCamelCase・int64/bytes/Timestamp/enum/oneof の扱いは descriptor に
  従います。
- ScalaPB による Tier 1 化への移行パス: `ServiceCatalog` の
  request/response 型名と `ConnectTransport` の framing はそのまま使え、
  生成メッセージクラスへの置き換えだけで移行できます。

## 必要条件

- Java 11 以上 (動作確認: OpenJDK 17)
- sbt 1.10.x (`project/build.properties` 参照)
- 初回ビルドのみ Maven Central への network が必要です
  (`protobuf-java`, `protobuf-java-util`, `gson`, `munit`)。
  テスト自体は外部 network を使わず、in-process mock だけで実行できます。

## インストール / ビルド

```bash
cd sdk/scala
sbt compile
```

ライブラリとして使う場合は `build.sbt` に:

```scala
libraryDependencies += "com.tokuly" %% "tokuly-scala-sdk" % "0.1.0"
```

## テスト

```bash
cd sdk/scala
sbt test
```

`contract/cases.json` の言語非依存ベクターを in-process mock
(`ContractMock`) に対して実行します。外部の Tokuly credential は不要です。

## 使い方

```scala
import tokuly.sdk._
import scala.concurrent.ExecutionContext.Implicits.global

val client = TokulyClient(TokulyConfig(
  baseUrl = "https://api.tokuly.example",
  token = sys.env.get("TOKULY_ACCESS_TOKEN"), // String / Option[String] / () => Option[String] も可
  clientPlatform = Some("my-scala-app"),
  useBinaryFormat = false, // protoJSON。true (default) なら binary protobuf
))

// 生成済み service client (全 123 service)
val caps = client.auth.getAuthCapabilitiesJson("{}")
println(caps) // {"capabilities":{"passkeysAvailable":true}}

// 動的メッセージ API (descriptor で検証される)
val req = ProtoJson.parse("""{"handle":"alice"}""",
  TokulyDescriptors.message("tokuly.identity.v1.CheckHandleRequest"))
val res = client.auth.checkHandle(req)

// 非同期
val f = client.auth.checkHandleJsonAsync("""{"handle":"alice"}""")

// server streaming (incremental)
client.location.watchFriendLocationsJson("{}").foreach(frame => println(frame))

// 低レベル escape hatch (service 名・method 名の直指定)
val raw = client.service("tokuly.identity.v1.AuthService").call("CheckHandle", """{"handle":"alice"}""")
```

エラー処理:

```scala
try {
  client.auth.checkHandleJson("""{"handle":"taken"}""")
} catch {
  case e: TokulyApiException =>
    println(s"http=${e.httpStatus} code=${e.code} reason=${e.reason.orNull}")
    println(e.details.map(d => s"${d.typeUrl}: ${d.valueJson}"))
}
```

## 例

```bash
cd sdk/scala
sbt "examples/run"
```

`examples/src/main/scala/tokuly/examples/Quickstart.scala` が in-process mock
に対して unary / async / streaming / error の各 API を実行します。外部
credential は不要です。

## 生成コードの管理

`src/main/scala/tokuly/sdk/generated/` 以下は commit 済みの生成物で、手編集
禁止です。再生成 (stdlib のみの Python):

```bash
python3 sdk/scala/tools/generate.py   # リポジトリ root から
```

`sdk/catalog/rpcs.json`・`sdk/ir/api.json` の descriptor SHA が一致すること、
123 service / 1154 RPC であることを検証し、`descriptors.bin` と
`cases.json` のコピーも更新します。proto 更新後はこのコマンドを実行し、
`AGENT_RESULT.md` の pinned SHA/件数を更新してください。

## 制約

- access token の refresh/rotation は行いません。`TokenProvider`
  (リクエスト毎に評価される関数) で最新の token を渡してください。
- `timeout` はリクエスト全体の timeout です。cancellation は `Future` の破棄
  と `TokulyStream#close` で行います (stream を途中で捨てる場合は `close()`
  を呼んで connection を解放してください)。
- Client/bidirectional streaming は proto に存在しないため未対応です
  (IR の `kind` が拡張されたら `ConnectFrames` と `TokulyStream` を拡張します)。
- Binary stream の end-frame に protobuf encoded の `EndStreamResponse` が
  載っている場合は無視します (JSON end-frame の error は処理します)。
  現行の 4 streaming RPC は JSON で全 functionality を利用できます。

---

## English

Scala client for the Tokuly API over Connect RPC (`POST {baseUrl}/{service}/{Method}`).

- Covers all **123 services / 1154 RPCs** via code generated from `sdk/catalog/rpcs.json`.
- Unary RPCs come in blocking and `Future`-based flavors.
- The 4 server-streaming RPCs return `TokulyStream`, an incrementally decoded
  `Iterator` — never a buffer-everything call.
- Messages are validated and (de)serialized through real protobuf descriptors
  built from the committed `FileDescriptorSet` (`sdk/ir/descriptors.bin`,
  bundled as a classpath resource), surfaced as `DynamicMessage` and protoJSON
  (`String`). No `.proto` text is parsed with regexes or ad-hoc parsers.
- Failures arrive as `TokulyApiException`, preserving HTTP status, Connect
  `code`/`message`/`details`, all response headers, `x-tokuly-error`, and the
  raw body of non-JSON gateway errors.

### Support tier

This SDK is a **Tier 2 (generated dynamic SDK)**: request/response types are
descriptor-driven `DynamicMessage`/protoJSON rather than static case classes,
because reproducibly building and compiling generated code for all 3006
messages / 244 enums is beyond a single practical run even though a mature
Scala generator (ScalaPB) exists. All RPC wrappers are generated, schema
validation and protoJSON conventions (lowerCamelCase, int64-as-string,
bytes-as-base64, Timestamp, enum names, oneof) follow the descriptors, and the
path to Tier 1 (swapping in ScalaPB classes behind the same `ServiceCatalog`
type names and `ConnectTransport` framing) is documented above in Japanese
and in `AGENT_RESULT.md`.

### Requirements

- Java 11+ (verified on OpenJDK 17)
- sbt 1.10.x (see `project/build.properties`)
- Network to Maven Central is needed only for the first dependency download
  (`protobuf-java`, `protobuf-java-util`, `gson`, `munit`). Tests run fully
  offline against an in-process mock; no Tokuly credentials needed.

### Install / build

```bash
cd sdk/scala
sbt compile
```

As a library dependency:

```scala
libraryDependencies += "com.tokuly" %% "tokuly-scala-sdk" % "0.1.0"
```

### Test

```bash
cd sdk/scala
sbt test
```

Runs the language-neutral vectors from `contract/cases.json` against the
in-process `ContractMock`.

### Use

See the Japanese section above — the API is identical:

```scala
val client = TokulyClient(TokulyConfig(
  baseUrl = "https://api.tokuly.example",
  token = sys.env.get("TOKULY_ACCESS_TOKEN"),
  useBinaryFormat = true, // binary protobuf (default); false for protoJSON
))
val caps = client.auth.getAuthCapabilitiesJson("{}")
client.location.watchFriendLocationsJson("{}").foreach(println)
```

### Example

```bash
cd sdk/scala
sbt "examples/run"
```

`examples/src/main/scala/tokuly/examples/Quickstart.scala` exercises unary,
async, streaming, and error APIs against an in-process mock.

### Codegen

Everything under `src/main/scala/tokuly/sdk/generated/` is committed
generated code — never edit by hand. Regenerate from the repo root:

```bash
python3 sdk/scala/tools/generate.py
```

This verifies the descriptor SHA agreement between `sdk/catalog/rpcs.json`
and `sdk/ir/api.json`, asserts the 123/1154 counts, and refreshes the
`descriptors.bin` / `cases.json` copies.

### Limits

- No token refresh/rotation: pass a `TokenProvider` function evaluated before
  every request.
- `timeout` covers the whole request. Cancel by dropping the `Future` and, for
  abandoned streams, calling `TokulyStream#close` to release the connection.
- Client/bidirectional streaming do not exist in the protos and are unsupported.
- A protobuf-encoded `EndStreamResponse` on a binary stream end-frame is
  ignored (JSON end-frame errors are handled). All 4 streaming RPCs are fully
  usable over JSON.
