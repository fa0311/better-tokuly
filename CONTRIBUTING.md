# Contributing

Welcome. [`README.md`](README.md) shows how to run Tokuly; each area's README holds its rules:
[`backend/`](backend/README.md), [`apps/web/`](apps/web/README.md), [`apps/mobile/`](apps/mobile/README.md),
[`apps/studio/`](apps/studio/README.md), [`packages/`](packages/README.md). What the product is and the rules every
feature follows: [`docs/product.md`](docs/product.md). The repository is public.

## Choosing an issue

- Start with [`good first issue`](https://github.com/fa0311/better-tokuly/labels/good%20first%20issue); work that
  needs hands is [`help wanted`](https://github.com/fa0311/better-tokuly/labels/help%20wanted).
- Issues stay unassigned until someone takes one: comment that you are doing it and you are assigned. Issues
  labelled `agent:linux` or `agent:mac` belong to the development agents ([`docs/agents/collaboration.md`](docs/agents/collaboration.md)).
- One issue is one outcome. If yours grows, discuss the split on the issue first.

## Pull requests

- Open it against `main`, one concern per PR. The description says `Fixes #n` (or `Part of #n`) and fills the
  template's sections: what changed, what you checked, the libraries and standards you looked at, the rules kept.
- Review fixes go on the same PR as further commits.
- Run what your change touches before pushing:
  - `pnpm lint`, `pnpm typecheck`, `pnpm test` for web, mobile and shared packages;
  - `buf lint` and `tools/ci/api-version.py` when `proto/` changed;
  - `cargo test -p <crate>` from `backend/` for each crate you changed, and the crates that implement a changed
    proto service ([`backend/README.md`](backend/README.md)).
- A pull request gets only the quick checks (what is read without a build, the client packages' unit tests, and the web's startup size and unit tests); the full CI runs nightly on `main`, before a
  release and by hand ([`docs/develop/testing.md`](docs/develop/testing.md#ci)). Before merging an outside
  contributor's pull request, a maintainer reads its code, pushes its head to a branch of this repository and
  starts the workflows the change can break there (`gh workflow run ci.yml --ref <branch>`); a run by hand has
  the repository's permissions, so the code is read first.
- Screenshots are optional and generally not needed. If you add one, show test data only.
- Never put secrets, personal data or local paths in a commit, issue or PR.

## Conventions

- UI copy follows the product rules ([`docs/product.md`](docs/product.md#rules)).
- Docs follow [`docs/develop/writing-docs.md`](docs/develop/writing-docs.md): English, present state, each fact once;
  it also says why readability beats a small diff before the first release.
- Use a maintained library rather than hand-writing what it does ([`docs/develop/backend/domain.md`](docs/develop/backend/domain.md)).
