# AGENT_RESULT — Tokuly PowerShell SDK (issue #1378)

## Scope

Implemented the PowerShell SDK as a **Tier 2 generated dynamic SDK** under `sdk/powershell/` only.
No files outside that directory were modified. No git commits / pushes / PRs were made.

## Layout

- `Tokuly.psd1` — module manifest (PS 7.0+, no external dependencies)
- `Tokuly.psm1` — core: `New-TokulyClient`, `Invoke-TokulyRpc`,
  `New-TokulyServiceClient`, `Get-TokulyService`, `Get-TokulyRpc`,
  Connect error type `TokulyConnectException`, unary + incremental
  server-streaming transport over `System.Net.Http.HttpClient`
- `Generated/TokulyCatalog.ps1` — generated hashtable of all services/RPCs
  (123 services / 1154 RPCs, descriptorSha256 `fe53124…cd7289`)
- `Generated/TokulyMethods.ps1` — 1154 generated `Invoke-Tokuly*` wrappers
- `tools/Generate.ps1` — reproducible generator reading only
  `sdk/catalog/rpcs.json` (which itself is built from the protobuf
  `FileDescriptorSet`); never parses `.proto` text
- `examples/Example.ps1` — runnable example (works against the mock)
- `tests/MockServer.ps1` — offline HttpListener mock replaying
  `sdk/contract/cases.json` wire behavior (unary, Connect error,
  non-JSON gateway error, Connect envelope streaming incl. end-frame error)
- `tests/Contract.Tests.ps1` — dependency-free runner (no Pester), 47 assertions
- `README.md` — Japanese + English docs

## Commands run (all from the repository root)

1. `pwsh -NoProfile -File sdk/powershell/tools/Generate.ps1`
   → regenerated both `Generated/` files; 1154 wrappers, 0 name collisions
   (the two `ClipService`s disambiguate to `Invoke-TokulyLiveClip*` /
   `Invoke-TokulyNotesClip*`).
2. `pwsh -NoProfile -File sdk/powershell/tests/Contract.Tests.ps1`
   → **Passed: 47, Failed: 0** (covers all 10 contract vectors: path,
   Connect headers + bearer token, protoJSON lowerCamelCase, nested
   message, enum, repeated, int64-as-string, bytes-as-base64, Timestamp,
   oneof, Connect error code/message/details/`x-tokuly-error`, non-JSON
   502 raw body, streaming data/end frames, streaming end-frame error,
   plus catalog coverage 123/1154/4, wrapper existence, service proxy,
   unknown service/method rejection, scriptblock token provider,
   PSObject/Json response variants, and an incrementality timing check:
   inter-message gap 770–786 ms with an 800 ms server-injected delay,
   proving frames are yielded as they arrive rather than fully buffered).
3. Example end-to-end against the mock on port 18599
   (`MockServer.ps1` + `examples/Example.ps1`) → exit 0, all output as
   expected, including 2 streamed `user-1`/`user-2` messages.

## Coverage

- API surface: **123/123 services, 1154/1154 RPCs** (1150 unary + 4
  server-streaming), verified by test T12 against the generated catalog.
- Transport: unary (`application/json`) and server-streaming
  (`application/connect+json`, incremental envelope decode) both covered.
- Error preservation: HTTP status, Connect `code`/`message`/`details`,
  response headers, `x-tokuly-error`, non-JSON raw body — all asserted.

## Limitations (documented in README)

- Tier 2, not Tier 1: no maintained protobuf runtime exists for
  PowerShell, so there are no static generated message types; payloads
  are protoJSON hashtables and field-level validation is server-side.
  Service/method existence and streaming kind are validated locally from
  the descriptor-derived catalog.
- Connect **JSON only**; Connect binary protobuf is not supported
  (no runtime to encode it).
- Client/bidi streaming: the IR currently defines none; if added, they
  would need new transport work (documented as unsupported, not silent).
- `TokulyConnectException` is thrown as a .NET exception from module
  scope; callers must match on `$_.Exception.GetType().Name` rather than
  a `catch [TokulyConnectException]` type literal (PowerShell module
  type-visibility rule).
