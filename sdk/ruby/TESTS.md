# Tests

## Environment

- Ubuntu 22.04
- Ruby 3.0.2p107 (`ruby` package from Ubuntu, installed with apt in this environment)
- minitest, bundled with Ruby

No external network is used: the tests start a loopback HTTP server on `127.0.0.1`.

## Command

```sh
cd sdk/ruby
ruby -Ilib -Itest test/client_test.rb
```

## Result (2026-12-01)

```
13 runs, 51 assertions, 0 failures, 0 errors, 0 skips
```

Covered:

- POST path with the fully qualified service and method
- `content-type: application/json` and `connect-protocol-version: 1`
- `x-tokuly-client` and custom headers
- `Authorization: Bearer` from a static token and from a per-request token provider
- JSON request body and success decoding for `GetAuthCapabilities` / `CheckHandle`
- protoJSON response field names (`passkeysAvailable`, `normalized`)
- Connect error body (`code`, `message`, `details`) and `x-tokuly-error` preservation
- non-JSON error bodies, empty success bodies, invalid success bodies
- base URL path prefixes and trailing slashes
- argument validation and transport error wrapping

## Other checks

```sh
cd sdk/ruby
ruby -c lib/tokuly.rb
ruby -c lib/tokuly/client.rb
gem build tokuly.gemspec
```

`gem build` is used only to check the gemspec; the generated `.gem` is removed afterwards.
