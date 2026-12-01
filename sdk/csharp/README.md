# Tokuly .NET SDK (C#)

Tokuly API のための型付き .NET クライアントです。`proto/tokuly` から protoc で生成したメッセージ型と、Connect プロトコルのトランスポートを組み合わせています。protobuf スキーマが唯一の真実であり、`any` や `object` のラッパーでごまかす実装ではありません。

A typed .NET client for the Tokuly API: protoc-generated message types plus a Connect-protocol transport. The protobuf schema is the source of truth; there is no untyped `object` wrapper API.

- 123 サービス / 1154 RPC のすべてを、生成された型付きクライアントから呼べます (Tier 1)。
- Unary RPC は `Task<TResponse>`、server streaming RPC は `IAsyncEnumerable<TResponse>` を返します。
- Wire 形式: 既定で Connect binary protobuf (`application/proto` / `application/connect+proto`)、デバッグ用に Connect JSON へ切替可能。
- エラーは `TokulyException` に集約され、Connect の `code` / `message` / `details`、HTTP ステータス、レスポンスヘッダー、`x-tokuly-error`、非 JSON ボディの raw text を保持します。

## 必要条件 / Requirements

- .NET 8 SDK 以降 (`.NET 8 SDK or later`; ライブラリは `net8.0` をターゲット)
- NuGet.org へのアクセス (初回の `dotnet restore` 時のみ)

## インストール / Install

NuGet パッケージとして参照します (バージョン `0.1.0` から開始):

```xml
<PackageReference Include="Tokuly.Sdk" Version="0.1.0" />
```

ソースから使う場合:

```bash
cd sdk/csharp
dotnet restore
dotnet build
```

## 使い方 / Usage

```csharp
using Tokuly.Identity.V1;
using Tokuly.Geo.V1;
using Tokuly.Sdk;

using var client = new TokulyClient(new TokulyClientOptions
{
    BaseUrl = "https://api.tokuly.example",
    AccessToken = Environment.GetEnvironmentVariable("TOKULY_ACCESS_TOKEN"),
    ClientPlatform = "my-dotnet-app",
});

// 便利クライアント (typed)
var caps = await client.Identity.AuthService.GetAuthCapabilitiesAsync(
    new GetAuthCapabilitiesRequest());

// 任意のサービス (生成済みクライアント)
var handle = await client.Identity.AuthService.CheckHandleAsync(
    new CheckHandleRequest { Handle = "alice" });

// server streaming (逐次デコード)
await foreach (var frame in client.Geo.LocationService.WatchFriendLocationsAsync(
                   new WatchFriendLocationsRequest()))
{
    Console.WriteLine(frame.Location?.UserId);
}

// 低レベル escape hatch (サービス名・メソッド名指定)
var search = await client.CallUnaryAsync(
    "tokuly.search.v1.SearchService", "Search",
    new Tokuly.Search.V1.SearchRequest { Query = "tokuly" },
    Tokuly.Search.V1.SearchResponse.Parser);
```

RPC 名・リクエスト/レスポンス型は生成型でチェックされます。フィールド名は生成された PascalCase プロパティ (`DeviceName` など) を使い、JSON 変換・デフォルト値・`oneof`・well-known 型は `Google.Protobuf` のスキーマ情報に従います。

非同期トークン取得、`Timeout` (期限。`connect-timeout-ms` としても送信)、追加ヘッダー、カスタム `HttpMessageHandler` (テスト・プロキシ用) は `TokulyClientOptions` で設定します。SDK 自体は refresh token の自動ローテーションを行いません。

エラーの扱い:

```csharp
try
{
    await client.Identity.AuthService.CheckHandleAsync(new CheckHandleRequest { Handle = "x" });
}
catch (TokulyException ex)
{
    Console.WriteLine($"{ex.Code.ToWireName()} http={ex.HttpStatus} reason={ex.Reason}");
    // ex.Details (type/value/valueBytes), ex.Headers, ex.RawBody も保持
}
catch (OperationCanceledException)
{
    // Timeout / CancellationToken による取り消し
}
```

成功時のレスポンスヘッダーが必要な場合は `CallUnaryWithHeadersAsync` が `TokulyResult<T>` (Value + Headers) を返します。`ServiceDescriptors` クラスに全サービス名・パス・メソッド名の定数があります。

## 生成コード / Generated code

`src/Tokuly.Sdk/Generated/` 以下はコミット済みで、手で編集しません。

- `Generated/Messages/*.g.cs` — protoc (`--csharp_out`) が `proto/tokuly/**` から生成した 3006 メッセージ / 244 enum。`buf/validate` の依存は `tools/third_party/buf/validate/validate.proto` (vendored, Apache-2.0) から生成した `Validate.g.cs` で解決しています。
- `Generated/Services/*.g.cs`、`ServiceDescriptors.g.cs`、`TokulyClient.Services.g.cs` — `sdk/catalog/rpcs.json` (descriptor 由来) から生成した 123 サービスクライアント / 1154 メソッド。

再生成:

```bash
cd sdk/csharp
bash tools/generate-messages.sh   # protoc が必要。ランタイム版と major を合わせること
python3 tools/generate-services.py
```

CI 相当の確認: `python3 sdk/ir/generate.py` 実行後に descriptor hash (`fe531241…`) が変わっていないこと。

## ビルド・テスト / Build & test

```bash
cd sdk/csharp
dotnet build TokulySdk.sln
dotnet test test/Tokuly.Sdk.Tests/Tokuly.Sdk.Tests.csproj
dotnet run --project examples/Quickstart
```

テストは `sdk/contract/cases.json` (10 ベクター) を埋め込みリソースとして読み込み、in-process の mock (`HttpMessageHandler`) に対して実行します。実ネットワークも Tokuly の認証情報も不要です。内容:

- request path が `{service}/{method}`、POST、`content-type`、Bearer token、`connect-protocol-version` の検証
- protoJSON lowerCamelCase の保持 (snake_case 混入は失敗)
- nested message、enum、repeated、int64 (string)、bytes (base64)、Timestamp、oneof の round-trip
- Connect error の code/message/details/`x-tokuly-error` の保持
- 非 JSON gateway error (HTTP status + raw body)
- server streaming の data frame/end frame/error frame の処理 (3 バイトずつ読む stream で逐次デコードを検証)
- 生成クライアントの API coverage 検証 (123 サービス / 1154 RPC を `rpcs.json` と照合)

## サポート tier と制約 / Support tier & limitations

- **Tier 1 (typed protobuf SDK)**: 生成型、型付きサービスクライアント、unary + server streaming、Connect binary/JSON に対応。
- `.proto` に client/bidi streaming は存在しないため、SDK も unary + server streaming のみを実装しています (IR の `kind` で将来拡張可能)。
- クライアント側のタイムアウトは `Timeout` で設定し、`connect-timeout-ms` ヘッダーとしても送信します。取り消しは `CancellationToken` に従い、`OperationCanceledException` として表面化します。
- 成功レスポンスのトレーラーメタデータは、stream の end frame に `metadata` が含まれる場合のみエラー時にマージされます。成功時のヘッダーは `CallUnaryWithHeadersAsync` で取得してください。
- 対象フレームワークは `net8.0` です (.NET 8 以降のランタイムで動作)。

## English

This is the typed .NET client for the Tokuly API, covering all 123 services / 1154 RPCs with protoc-generated message types (3006 messages / 244 enums) and a Connect-protocol `HttpClient` transport.

- Unary RPCs return `Task<TResponse>`; the 4 server-streaming RPCs return `IAsyncEnumerable<TResponse>`, decoded incrementally (never fully buffered).
- Default wire format is Connect binary protobuf; set `UseBinaryFormat = false` for Connect JSON debugging.
- Failures throw `TokulyException`, preserving HTTP status, Connect `code`/`message`/`details`, response headers/trailers, the `x-tokuly-error` reason, and raw bodies for non-JSON errors (mapped via the spec's HTTP-to-code table when no Connect code is present).
- Base URL, static bearer token or async token provider, per-call timeout (`connect-timeout-ms` + client enforcement), `x-tokuly-client` platform header, extra headers, and custom `HttpMessageHandler` are configured through `TokulyClientOptions`. No refresh-token rotation is performed by the SDK.

Build, test (35 tests, offline, no credentials), and run the example with the commands above. Generated code under `src/Tokuly.Sdk/Generated/` is committed and reproducible via `tools/`; never edit it by hand.
