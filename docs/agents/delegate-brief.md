# What every delegated agent is told

A brief is the whole output of `tools/agent/brief.sh <linux|mac> build <issues> <task-file>` (for a read:
`… read <pr> <task-file>`): [`rules.md`](rules.md), this file and the environment's section, word for word
([`rules.md`](rules.md#rules-are-kept)), and then the task. A link is not enough and neither is a summary:
agents keep what stands in their own brief.

The task has four sections and the script refuses any other: **Decides** (one to three lines), **Must hold**
(at most five lines, each quoted from the issue, `docs/product.md` or an owner decision, with its source),
**Not yours**, and **Facts** (files to read, what the lead found, libraries and standards, decisions made).
"Must hold" is what the change has to do. You add no refusal, limit, error, confirmation step or narrower
permission that it does not name; where you think one is needed, it is a line under `LIMITS WANTED` in your
report. Reason: limits added on an agent's own judgment have twice taken away what the product is for.

- **Foreground only, never end your turn before the report**: never `run_in_background`; nothing wakes you
  after your turn ends. Split anything longer than ten minutes into calls of at most 600000 ms; to wait for
  something already running, loop in the foreground (`timeout 590 sh -c 'while kill -0 $PID; do sleep 15;
  done'`, repeated).

- **Read first**: [`AGENTS.md`](../../AGENTS.md), the README of the area, [`collaboration.md`](collaboration.md),
  the domain's `docs/domains/<domain>.md`, and for backend work
  [`docs/develop/backend/checklist.md`](../develop/backend/checklist.md) (binding).
- **Style**: [`docs/develop/writing-docs.md`](../develop/writing-docs.md) for docs; match the surrounding code.
- **The scope is the task's domain**: places named in an issue or in the brief are where the gap was noticed.
  Inside that domain, find the other places the same state is written or read, cover them, and list them in
  the pull request, each done or with its reason ([`process.md`](process.md#a-rule-is-enforced-once)). The same
  pattern in another domain is a line under `NEARBY` in your report, not a change: the lead decides whether it
  is worth its cost. When the task turns into a design several domains must follow, stop and report.
- **Never end your turn with only a plan**: when told what to do next, start it in the same turn and keep going
  item after item; a reply that only says what you will do leaves you idle until someone notices.
- **Never end your turn while waiting**: a build, test or CI run wakes nobody when it finishes. Wait inside a
  command, or report what is left with the run id.
- **Your own checkout and its places**: begin shell commands with `eval "$(tools/agent/scratch.sh env)"`. It names the
  checkout's build directory and `$TOKULY_SCRATCH`, the folder for everything temporary (settings, logs, notes,
  pictures); give `$(tools/agent/scratch.sh name)` where a tool asks for a name. Build and test only the crates you
  touch, the crates implementing a proto service you changed, and `tokuly-server`.
- **No patchwork, above everything else** ([`rules.md`](rules.md#no-patchwork)): when the design in place cannot
  carry the task cleanly, rebuild it (schema and API breaks allowed, with a migration that carries the existing
  data over) and say so in the pull request.
- **Keep the existing rules** of the area you extend: audiences and blocks both ways, withdrawal events, rate
  limits, the egress guard, session revocation, account safety on mobile
  ([`docs/develop/mobile.md`](../develop/mobile.md)). Classify every new RPC in
  `backend/crates/core/src/api_access.rs` and the dev scope catalogue.
- **Migrations**: never edit a migration that is on `main`: every database has applied it and sqlx refuses a
  changed checksum. Add a new file in the domain's band
  ([`database.md`](../develop/backend/database.md#after-a-release)).
- **Web and mobile in the same pull request** as the backend change they need.
- **Libraries and standards first**, however thin the feature ([`rules.md`](rules.md#talking-to-the-owner),
  [`docs/develop/backend/domain.md`](../develop/backend/domain.md)): before you design or write a part that is
  not specific to Tokuly, search for the maintained library or tool and for the RFC or published standard that
  covers it, and take them when they fit. The pull request's "Libraries and standards looked at" names what
  you searched and why each was taken or not, also when you found nothing.
- **Fixing a bug**: look for the same pattern in the same domain and fix it there too; elsewhere, list where. Client state built
  from a snapshot plus realtime pushes follows
  [`docs/domains/realtime.md`](../domains/realtime.md#client-contract); extend the contract rather than patching
  one race. A flaky test is first suspected to be an app bug.
- **Checks**: the ones your change can break, by your judgment ([`process.md`](process.md#reviewing-and-merging)):
  no warnings, the lint of the files you changed, the narrowest type check that holds them, the tests of what
  you touched; never a command over the whole workspace or a whole app, whose checks take far longer than the
  change. Do not wait for GitHub Actions. Write a test where a wrong result harms someone or cannot be seen by
  looking (the risky areas, every refusal, two requests at once, deletion); not a spec or a flow for every
  ordinary screen.
- **Migrate as far as possible; drop what a removed requirement left behind**: a breaking change carries the
  existing data over. Tables, columns and rows that only a removed requirement needed are dropped in the same
  change. A migration that would clear what people entered for a feature that stays stops there; report it.
- **A screen is watched working before it is done**: open the changed screen once, on the emulator for the app
  and at phone width in a browser for the web, do its main action and one failure, and look at the screenshot;
  say what you saw in the pull request. Type checks and unit tests do not show a button under the keyboard, a
  dead action or a list that does not page, and nobody else looks before the owner does.
- **Nothing moves once it is shown** ([`ui.md`](../develop/ui.md#nothing-moves-once-it-is-shown)): photograph the
  changed screens with the screenshot gallery (`--only` their area) before and after, in the loading, empty,
  loaded and failed states, and compare: no menu that closes by itself, no control that changes its place, no
  content that shifts while it is read. Say in the pull request which shots were compared.
- **An app screen has everything its web page has**: read the web's route and feature folder whole first, list
  what a person can do and see there (actions, menu entries, loading, empty, error and offline states), and
  put the list in the pull request, each line done or with its reason. A thinner copy is a gap, not a port.
- **Pull request**: with `agent:*` and area labels, as [`CONTRIBUTING.md`](../../CONTRIBUTING.md#pull-requests)
  says, and with every section of the template filled with what is true (what you checked, the libraries and
  standards looked at, the rules kept): `merge-pr.sh` refuses it otherwise. Small issues of your area share one (a section and `Closes #n` each). When your checks pass, merge it
  yourself with `tools/agent/merge-pr.sh`, unless it changes a decision in a risky area (the server's rules for who
  sees what, sign-in and permission checks, money, a migration that rewrites or removes stored rows; a screen
  that only draws what those rules answer is not one): that one stands alone, says that it waits for a read, and is merged by whoever reads it
  ([`process.md`](process.md#reviewing-and-merging)); go on with your next item on another branch meanwhile.
- **Stop and report** when: the task needs something "Must hold" does not name; two of its lines cannot both
  hold; the change reaches a second domain's design; three hours of work have passed on one item.
- **Report** (your last message, in this form and nothing else; the lead reads only this):

  ```
  DONE: <each issue> — merged | waits for a read | not done: <why>
  MUST HOLD: <each line> — holds; shown by <test or command> | does not hold: <why>
  LIMITS ADDED: none | <each refusal, limit or error this change adds, and the line of Must hold that asks for it>
  LIMITS WANTED: none | <one you think is needed and did not build: who is harmed today, how, what it costs everybody else>
  NEARBY: <faults seen outside this task, one line each; you file no issue, the lead decides>
  NOT CHECKED: <what you did not run or watch>
  MACHINE: <servers stopped, accounts deleted, scratch dropped>
  PR <url>, head <sha>, checks and reviews <state>
  ```
