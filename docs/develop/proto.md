# Proto

`proto/` is the API contract: Protobuf over Connect RPC, the source of every client and the backend.
`buf lint` and `buf build` (repo root) stay clean, because every Rust build depends on them.

## Conventions

- `proto3`, package `tokuly.<domain>.v1`, file `proto/tokuly/<domain>/v1/<domain>.proto`.
- IDs are strings holding UUIDs. Shareable content also has an 11-character `short_id`; RPCs accept either
  (`tokuly_core::ids::Ref`).
- Times are `google.protobuf.Timestamp`; durations are `*_seconds` / `*_ms` integers.
- Lists take `tokuly.common.v1.PageRequest page` and return `PageInfo page`.
- Reuse the shared types of `tokuly/common/v1/common.proto` (`UserSummary`, `ChannelSummary`, `Author`,
  `Image`, `Visibility`, `SubjectRef`, `StampRef`, `LatLng`) and `tokuly.media.v1.Attachment` /
  `LinkPreview` for media.
- Enum values are `TYPE_NAME_VALUE`, with `TYPE_NAME_UNSPECIFIED = 0`.
- Errors are a Connect code plus a SCREAMING_SNAKE reason in the `x-tokuly-error` header; clients localize
  by the reason.
- Rules about one request field (lengths, ranges, formats, list sizes, IDs) are `buf.validate` annotations
  with a `(tokuly.common.v1.reason)`, not handler code ([validation](validation.md)).
- A domain's realtime pushes are a `oneof` inside its `<Domain>Event` message. The gateway carries it by its
  full name (`tokuly.realtime.v1.Event { type, payload }`): keep the name. A first event message is
  registered in three places ([realtime pushes](backend/cross-domain.md#realtime-pushes)).
- A change to `proto/` raises the API's version (below).

## The API's version

`proto/VERSION` holds one version for the whole API, `MAJOR.MINOR`, with the meaning
[semantic versioning](https://semver.org) gives the two numbers: a client works with a server of its own MAJOR
whose MINOR is its own or higher, and with no other. Breaking the API is ordinary work that costs a MAJOR; nothing is
kept for clients of another one. The build puts the version into the server (`backend/crates/api-version`) and into
`@tokuly/api` (`API_VERSION`).

| The change | The version |
|---|---|
| a call, message, field or enum value is removed, renamed, renumbered, or changes its type | MAJOR up, MINOR to 0 |
| the wire stays, the meaning changes: a field, a value or a default means something else, a call that worked is refused (a stricter `buf.validate` rule, a reason clients act on renamed), a realtime push is sent under another type or topic | MAJOR up, MINOR to 0 |
| a call, message, field or enum value is added; a rule is loosened | MINOR up |
| comments only | none |

- `tools/ci/api-version.py` holds a branch to it, against the point where it left `origin/main`: `buf breaking` finds
  what is gone (the rules `PACKAGE` of `buf.yaml`), and asked the other way round what is new. It is a quick check, and
  `merge-pr.sh` asks again against `main` as it is then, since two branches may each have taken the same step.
- What the second row names is in no file: the author raises MAJOR, and a reviewer looks for it. The check sees that a
  field's rule changed, not that it became stricter, and asks for a MINOR.
- One step per pull request, however much it changes.

A client says its version with every call, in the header `tokuly-api-version`, and on the realtime connection in
`Hello.api_version`, since a browser sets no headers there; every answer carries the server's in the same header, and
`Welcome` in `api_version`. `createApi`, `checkServer` and the realtime client do it, so no app does; a call the web sends
past them (one that outlives its page, `apps/web/src/lib/leaving-call.ts`) names it too. The server refuses another
version before anything else runs, the token included (`backend/crates/server/src/api_version.rs`, the gateway's
`on_hello`), with `failed_precondition` and one of two reasons:

- `CLIENT_OUTDATED`: a lower MAJOR, something that is no version, or none from what says it is Tokuly's web
  (`x-tokuly-client: web`, `PLATFORM_WEB`);
- `SERVER_OUTDATED`: a higher MAJOR, or a higher MINOR of the same one.

The refusal is never cached (`no-store`), and says nothing about the session: a client keeps its tokens.

A client that is refused stops: `VersionGate` (`packages/api/src/version-gate.ts`), which every `Api` has and the realtime
connection tells too, fails its later calls with the same reason and sends none. Each app follows the
gate in one place and says what to do: the web in `apps/web/src/lib/deploy.ts`
([its README](../../apps/web/README.md)), the app and the Studio on a screen over everything
(`src/features/app-update/` of each). What an app keeps of the API's messages on the device
carries the MAJOR in its version (`API_MAJOR` of `@tokuly/api/version`): another one starts without it.

Who else names no version is outside the rule and is served: other servers, crawlers, webhooks, the player inside other
sites, and programs written against the API (bots, API tokens, the SDKs, a `curl` by hand), which keep to its version
themselves by reading it in the answers. A test or a script that calls as the web (`x-tokuly-client: web`) names the
version as the web does.

## Comments

The comments are the API reference: the generated reference and the TypeScript types carry them.

- **Package header** (file top, before `package`): purpose in one sentence; conventions of the package (who
  may call, time zone/date formats, pagination, ordering) as bullets; reasons every RPC may return besides
  its own. Model: `school.proto`.
- **Service**: one sentence. **RPC**: what it does and who may call it when not "any signed-in user";
  `Errors: REASON, REASON.` listing every reason the handler can return that is **not** already carried by
  a `buf.validate` rule's reason (rules show in the reference). Same format in all packages. Verify reasons
  against `backend/crates/<d>/src` (`bail!`/`ensure!`/`AppError::…`), not by guessing.
- **Message**: one sentence when its purpose is not its name; requests/responses of simple RPCs need none.
- **Field**: only what the name does not say: unit, default semantics, who sees it, lifetime, nullability,
  relation to another field. Do **not** restate length/range/format rules a `buf.validate` annotation
  carries.
- **Enum**: one sentence on the enum; values only when not obvious; `_UNSPECIFIED = 0` stays uncommented.
- **Realtime events** (`oneof` in `<Domain>Event`): when it is sent and to whom.
- No history, dates, issue numbers, UI wording or implementation tours; English; Japanese only as product
  names. Links to docs use repo paths (`docs/domains/<d>.md`, `docs/develop/validation.md`).
- A comment-only change leaves the descriptors identical apart from source info: `tools/ci/api-version.py` asks for no
  new version, and the generated API changes only in its comments.
