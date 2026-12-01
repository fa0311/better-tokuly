# C#/.NET SDK — agent result (issue #1268)

Tier 1 typed protobuf SDK for the Tokuly API. All work is inside `sdk/csharp/`;
no root files, shared SDK files, other language directories, or git metadata were touched.
No commits were made (harvested by Devin).

## What was built

- `src/Tokuly.Sdk/` — `Tokuly.Sdk` library (`net8.0`, package `Tokuly.Sdk` 0.1.0):
  - Hand-written core: `TokulyClient` (+ generated `TokulyClient.Services` partial),
    `TokulyClientOptions`, `TokulyException` (+ `ConnectCode`, `ErrorDetail`,
    `TokulyResult<T>`), `Internal/ConnectTransport` (Connect unary + server-streaming,
    envelope framing, error mapping).
  - `Generated/Messages/*.g.cs` (30 files) — protoc `--csharp_out` from
    `proto/tokuly/**` (+ vendored `buf/validate/validate.proto` → `Validate.g.cs`).
  - `Generated/Services/*.g.cs` (27 files) + `ServiceDescriptors.g.cs` +
    `TokulyClient.Services.g.cs` — generated from `sdk/catalog/rpcs.json` by
    `tools/generate-services.py`.
- `test/Tokuly.Sdk.Tests/` — xUnit suite (offline, in-process mock, no credentials).
- `examples/Quickstart/` — console app runnable offline (`dotnet run`).
- `README.md` (Japanese + English), `tools/generate-messages.sh`,
  `tools/third_party/buf/validate/validate.proto` (upstream: bufbuild/protovalidate).

## Exact commands run (all from the repo root unless noted)

```bash
# toolchain (machine-local, outside the repo)
curl -sSL https://dot.net/v1/dotnet-install.sh -o <temporary-path>/dotnet-install.sh
bash <temporary-path>/dotnet-install.sh --channel 8.0 --install-dir $HOME/.dotnet
export PATH=$HOME/.dotnet:$PATH   # dotnet 8.0.428
# protoc 36.2 (machine-local) + protovalidate validate.proto vendored into the repo
<temporary-protoc>/bin/protoc --version   # libprotoc 36.2

# generation
python3 sdk/csharp/tools/generate-services.py
# -> services=123 methods=1154 streaming=4 sha=fe531241b339
bash sdk/csharp/tools/generate-messages.sh
# -> generated 30 files in .../src/Tokuly.Sdk/Generated/Messages

# build / test / example (from sdk/csharp)
dotnet build TokulySdk.sln        # 0 warnings, 0 errors (clean rebuild verified)
dotnet test TokulySdk.sln         # Passed! 35/35 (see below)
dotnet run --project examples/Quickstart
```

`dotnet restore` uses nuget.org (Google.Protobuf 3.36.2, matching protoc 36.2;
xunit 2.9.3, xunit.runner.visualstudio 2.8.2, Microsoft.NET.Test.Sdk 17.12.0).

## Test results

`Passed! - Failed: 0, Passed: 35, Skipped: 0, Total: 35` (`net8.0`, ~1s).
Only cosmetic note: `VSTEST_ARTIFACTS_DIRECTORY ... falling back ... outdated
Microsoft.NET.Test.Sdk package reference` (runner warning, tests unaffected).

| Group | Count | Content |
|---|---|---|
| `ContractTests.UnaryContract` | 16 (8 cases × binary/JSON) | path=/{service}/{method}, POST, content-type, bearer token, connect-protocol-version, protoJSON lowerCamelCase (exact key sets), nested message, enum string, repeated, int64-as-string, bytes-base64, Timestamp, oneof, Connect error (code/message/details/`x-tokuly-error`), non-JSON gateway error (status + raw body) |
| `ContractTests.StreamingContract` | 4 (2 cases × binary/JSON) | enveloped request, 3-byte-chunked incremental decode, 2 data frames, `{}` end frame, end-frame error → `TokulyException` with code/message |
| `ServiceCoverageTests` | 5 | catalog counts 123/1154; every service has a client class (123); every RPC has a method (1154, unary→`Task<T>`, streaming→`IAsyncEnumerable<T>`); 27 domain properties; `ServiceDescriptors` covers every RPC |
| `TransportTests` | 10 | binary/JSON codecs, auth + `x-tokuly-client` + custom headers, token provider precedence, `connect-timeout-ms`, BaseUrl validation, headers escape hatch, string-based escape hatch, malformed-error → HTTP→code inference table, first-message-before-stream-end (incremental proof), undecodable detail preservation |

Example output (`dotnet run --project examples/Quickstart`):

```text
passkeys available: True
handle available: True (normalized: alice)
friend location update: user-1
friend location update: user-2
expected error: already_exists reason=HANDLE_TAKEN http=409
```

## Coverage

- Services: **123/123** client classes; RPCs: **1154/1154** methods
  (1150 unary → `Task<TResponse>`, 4 server-streaming → `IAsyncEnumerable<TResponse>`
  in `Geo.LocationService` ×2, `Media.MediaService` ×1, `Social.FriendService` ×1).
- Messages/enums: protoc-generated for all of `proto/tokuly` (api.json: 3006 messages / 244 enums).
- Descriptor hash pinned in generators: `fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289`
  (matches `sdk/ir/api.json` + `sdk/catalog/rpcs.json` at time of writing).
- Domains: 27 lazy accessors on `TokulyClient` (`client.Identity.AuthService…`).
  `ClipService` exists in two domains (`Shorts`, `Video`) — no flat-name collision by design.

## Source-of-truth compliance

- No `.proto` regex/ad-hoc parsing: messages from `protoc` (compiler), service
  clients from `sdk/catalog/rpcs.json` (generated from the `FileDescriptorSet` by
  `sdk/ir/generate.py`).
- `generate-services.py` fails loudly if `rpcs.json`/`api.json` descriptor hashes
  differ, if counts are inconsistent, or if a request/response type is missing from the IR.

## Limitations (by design)

1. **No client/bidi streaming**: the protos define only unary + server-streaming
   (`clientStreaming` is false everywhere); the transport implements exactly that.
   IR `kind` values other than these two fail code generation instead of silently dropping RPCs.
2. **Single TFM `net8.0`** (requires .NET 8 SDK or later to build; runs on newer runtimes).
3. **No refresh-token rotation** — static token or async provider per call (matches the shared spec).
4. **Success response headers** are available via `CallUnaryWithHeadersAsync`
   (`TokulyResult<T>`); generated convenience methods return the message directly.
   End-stream trailer `metadata` is merged into `TokulyException.Headers` on errors;
   success trailers are not surfaced.
5. Client-side timeout surfaces as `OperationCanceledException` (standard .NET
   cancellation); `connect-timeout-ms` is also sent on the wire.
6. Message regeneration needs `protoc` (major line matching the `Google.Protobuf`
   package) because the sandbox had no `buf`; the exact command is in
   `tools/generate-messages.sh` and the `buf/validate` input is vendored.
