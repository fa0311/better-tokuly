# AGENT_RESULT — Tokuly Vim script SDK (Tier 3)

## Scope

Implemented the Vim script SDK as a Tier 3 transport client for issue #1284.
All work is inside `sdk/vimscript/`; no other files were modified.

## Layout

- `plugin/tokuly.vim` — defaults (`g:tokuly_default_*`, `g:tokuly_curl`), `:TokulyCall`
- `autoload/tokuly.vim` — core client (unary sync/async, streaming sync/async,
  headers, error model, Connect envelope decoding via `readblob()`)
- `autoload/tokuly/catalog.vim` — coverage queries over the generated catalog
- `generated/catalog.vim` — generated, all 123 services / 1154 RPCs (do not edit)
- `tools/generate.py` — regenerates the catalog from `sdk/catalog/rpcs.json`
- `doc/tokuly.txt` — Vim help doc
- `example/basic.vim`, `example/stream.vim` — minimal examples
- `test/unit.vim` — 49 network-free unit tests (run in `vim -Es`)
- `test/mock.py` — local Connect-JSON mock mirroring `sdk/contract/cases.json`
- `test/e2e.vim` — 18 end-to-end tests driving the real client via curl
- `test/contract.py` — orchestrator (mock + unit + e2e + catalog drift checks)

## Commands run (from `sdk/vimscript/`)

```
python3 tools/generate.py            # regenerates generated/catalog.vim
python3 tools/generate.py --check    # drift check -> "up to date"
python3 test/contract.py             # full suite -> CONTRACT PASS
```

Direct equivalents:

```
TOKULY_VIM_TEST_OUT=/tmp/u.out vim -Nu NONE -n -Es -S test/unit.vim
TOKULY_MOCK_URL=http://127.0.0.1:$PORT TOKULY_VIM_E2E_OUT=/tmp/e.out \
  vim -Nu NONE -n -Es -S test/e2e.vim   # with test/mock.py running
```

Examples / command smoke tests (against `test/mock.py`):

```
vim ... -S example/basic.vim    # capabilities OK; unknown handle -> clean [not_found] error render
vim ... -S example/stream.vim   # 2 location updates, clean end
:TokulyCall tokuly.identity.v1.AuthService/GetAuthCapabilities {}
```

## Results (final run, Vim 8.2 / curl 7.81 / Python 3.10, Linux, no credentials)

- `unit`: **pass=49 fail=0** (catalog integrity 123/1154/4-streaming,
  headers, curl argv, unary/error/gateway parsing, envelope decode,
  multibyte payloads, partial-frame resume, file decode)
- `e2e`: **pass=18 fail=0** (all 10 contract-case equivalents: path,
  bearer+Connect headers, lowerCamelCase, nested, enum, repeated, int64,
  bytes, Timestamp, oneof, Connect error incl. `x-tokuly-error` reason,
  non-JSON 502 gateway, 2-frame stream + end frame, end-frame error,
  kind-mismatch guards, async unary callback, async streaming callbacks)
- catalog checks: serviceCount==123 ok, methodCount==1154 ok,
  descriptor SHA-256 `fe531241…cd7289` matches generated file ok,
  `generate.py --check` ok
- Overall: **CONTRACT PASS**

## Coverage

- 123/123 services, 1154/1154 RPCs resolvable via `tokuly#describe()`
  (`tokuly#catalog#self_check() == 1154`, asserted in tests).
- 1150 unary RPCs via `tokuly#call()` / `tokuly#call_async()`.
- 4 server-streaming RPCs via `tokuly#collect_stream()` /
  `tokuly#stream_async()` with incremental `on_message` delivery.

## Limitations (Tier 3, documented in README)

1. Untyped protoJSON dictionaries; no generated message types or schema
   validation (Vim has no protobuf runtime).
2. Connect JSON only; no binary protobuf wire format.
3. Fixed token string or per-call Funcref; no refresh-token rotation.
4. Vim can only throw Strings/Numbers: sync failures surface as
   `'tokuly:<json>'` Strings decoded by `tokuly#decode_error()` (and
   mirrored in `g:tokuly_last_error`); async `on_error` gets the Dict.
5. No sync-call interruption (curl `--max-time` via `timeout` only);
   async streams stop with `tokuly#stream_cancel()`.
6. Async delivery relies on `job_start` + `timer_start` (+timers) with
   curl writing response files (avoids NUL-unsafe Strings and an
   exit_cb/out_cb race fixed during development by parsing the HTTP
   status from curl's header-dump file).
