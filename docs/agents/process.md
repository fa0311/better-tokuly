# How the work flows

The lead agent keeps the project moving and writes the changes that set a design; delegated agents implement
the rest and review, each in its own worktree. The Mac agent works through issues and pull requests
([`collaboration.md`](collaboration.md)).

## Who writes what

- **The lead writes it itself**, in a worktree of its own, when the change sets a design that others follow: a
  rule of [`docs/product.md`](../product.md) enforced across domains, a policy or a type several domains use, a
  protocol contract, the shape of a schema. A brief cannot carry what such a decision needs to know, and a
  delegate builds what the brief lists, not what the brief forgot.
- **A delegate gets work with a clear end inside one area**: a port of a web page to the app, small fixes,
  dependency updates, tests, a check on the emulator, a survey. Waiting (builds, the emulator, browsers) costs
  the lead a turn and a delegate nothing.
- **Before a brief for anything larger than a small fix, the lead reads the code it is about** and writes into
  the brief what it found (the places, the helper that exists, the decision), not only the issue's text.
- Speed is measured by what stays fixed, not by pull requests merged: a change that comes back as findings
  cost more than the one that took longer.

## A requirement is questioned before it is built

- The lead asks of every requirement that limits what a person may do, before writing a brief for it: who is
  better off, is that the person Tokuly is for, and what does everybody else pay. A requirement that binds only
  honest people, that needs a disguise to hold, or that makes the daily use of a high-school student with friends
  worse is not built: the lead writes the simpler rule in the issue and builds that
  ([`docs/product.md`](../product.md#rules), "One Tokuly for every age").
- An issue's text is somebody's idea of a solution, an agent's often; it is not the owner's word. The same holds
  for a line of product.md that no owner decision stands behind.
- A rule of product.md changes by a decision (the owner's, or the lead's said to the owner in plain words), never
  as the fix of a finding ([`review.md`](review.md#a-read-does-not-make-the-product-stricter)).
- A brief for a read names what the change decides and what must hold. It does not tell the reader to play an
  attacker against a rule, and it does not ask for limits.

## A rule is enforced once

- An issue, a brief or a pull request about a rule names **the rule**, never a list of places. A list in an
  issue says where the gap was noticed; the scope is every place the same state is written or read. Whoever
  takes it searches all domains for those places and lists them in the pull request, each covered or with its
  reason.
- The rule is then enforced where every writer and reader passes
  ([`checklist.md`](../develop/backend/checklist.md#what-reviewers-find), "a rule each service has to
  remember"), so the next thing someone adds follows it without anyone remembering.

## Every hour

Run `tools/agent/watchdog.sh`, then act on what it shows (what it checks of the machine itself is in your
[environment's file](environments)):

- **New issues and comments**: check the author first. Give each issue an area label, a priority label and, if
  someone asked something, an answer. Assigning follows [`CONTRIBUTING.md`](../../CONTRIBUTING.md); an agent's
  issue gets its `agent:*` label and assignee when the agent starts.
- **Pull requests ready for review**: every open pull request has someone on it, a reviewer or its author
  fixing; none waits unassigned. One that waits for a read in a risky area is read in the same turn.
- **Failed runs on `main`**: the nightly runs and the ones started by hand (nothing runs per push). One issue per
  failure, fixed in batches. Judge End to end by its pass rate over the last finished runs, not the latest one:
  under half green, finding the causes comes first.
- **Idle agents**: list every delegate thread, not only running ones. An agent that is not running gets its
  next item at once, within the limits of your environment's file. A completion report is answered in the same
  turn with the next item; a turn that only states a plan counts as idle.
- **Stuck agents**: a running delegate whose last update is over 30 minutes old: read its last items; if it
  hangs on a command, restart it in its own thread with what to do next rather than starting over.
- **Idle capacity**: fewer agents running than the environment's lower limit, reviewers included: start the
  next issues by priority, at least half of them new features. No delegate running never means nothing to do.

## Delegating

One agent per area, with the issues of that area in sequence, in its own worktree and build directory. Small
issues of one area share a pull request (a section and `Closes #n` for each), together with the other small
flaws the agent sees while it is there; a change in a risky area ([below](#reviewing-and-merging)) is alone in
its pull request, so it can be read and, if wrong, taken back by itself. The brief is written by `tools/agent/brief.sh`, never by hand: the rules themselves, whole
([`rules.md`](rules.md#rules-are-kept)), and then a task of four sections, of which the script refuses any
other: what the change decides, what must hold (at most five lines, each quoted from the issue,
`docs/product.md` or an owner decision), what is not the agent's, and the facts (files to read, what the lead
found, libraries and standards, decisions made). A line the lead cannot quote from a source is not a
requirement yet: it goes to the owner, not into a brief. The report has a fixed form
([`delegate-brief.md`](delegate-brief.md), [`review.md`](review.md#report)). Agents run long commands in the foreground: a background command's
completion does not wake them.

## Reviewing and merging

- **A change to a decision in a risky area is read before it merges**, by someone who did not write it. What
  counts is what the change decides, not what it is near:
  - who sees what: the server's rules for audiences, the visibility of a position, blocks, and what a moderator
    may see;
  - sign-in, sessions and permission checks;
  - anything that moves money;
  - a migration that rewrites or removes stored rows.

  Not read: a screen or a feature that only asks those rules and draws the answer; a migration that only adds
  tables, columns or indexes; staff screens whose rules did not change; settings, documents and development
  scripts. Their authors look at their own screens with the screenshot gallery
  ([`ui.md`](../develop/ui.md#nothing-moves-once-it-is-shown)) and merge. An author who is not sure which side
  a change is on says what it decides in the pull request and asks for a read.

  The author of a change that is read opens the pull request, says in it that it waits for a read, and goes on
  with its next item on another branch; the lead reads it against [`review.md`](review.md) (or hands it to a
  reviewer delegate, as it does with its own) and merges it or returns it with the findings. Reason: a wrong
  audience or a wrong migration on `main` is found by the person it harmed, not by a test; a reader on every
  change near those areas made every change wait.
- **What a change stops anybody from doing is named in its description**, each with what asked for it: the
  issue, `docs/product.md` or an owner decision. `tools/ci/added-refusals.sh` reads the diff for new reasons,
  RPCs closed to tokens, refusing lines and CHECK constraints, and `tools/agent/merge-pr.sh` refuses a
  description that leaves one out. A finding of a read or an agent's own judgment is not a source: the owner is
  asked first. The script sees forms, not meanings; a limit it cannot see (a smaller number in a setting) is
  named all the same.
- **A change is read once.** The reader follows [`review.md`](review.md#how-a-read-goes): one pass over the
  lines that must hold, at most three small fixes, a report in the fixed form. If the change comes back, the
  lead reads what changed since; there is no third read. A change that still does not hold then is the wrong
  design: the lead rewrites it or takes the question to the owner.
- **What a read found outside the change is weighed before it is an issue.** A reader files none; its report
  lists them under `NEARBY`. The lead files one only when it can write three lines: who is harmed today, how
  (reproduced, or only read), and what the fix costs everybody else. A fault that needs several accounts
  acting together, a hostile server or a moment of a second, and costs one wrong number or one late notice, is
  not filed. A fix that adds a refusal or a limit, or reaches several domains, goes to the owner first
  ([above](#a-requirement-is-questioned-before-it-is-built)).
- **A migration that deletes or clears what people entered for a feature that stays waits for the owner**
  ([`rules.md`](rules.md#talking-to-the-owner)). Data of a requirement that was removed is dropped with it.
- **Everything else the author merges** as soon as the checks they chose pass:
  `tools/agent/merge-pr.sh <pr> --sha <head>`, after `gh pr diff <pr> --name-only` shows only their change (the
  tool refuses a pull request that puts files back to an older content of `main`, naming them before it waits
  for anything, has a check that failed or was cancelled, or has a title under 15 characters or of one word,
  since the squash commit on `main` is named after it; and it waits for the quick checks still running: a
  merge would cancel them, and what they would have found lands on `main` for everybody). It waits 25 minutes; while release
  runs fill the queue, `MERGE_WAIT_SECONDS=6000` before the command makes it wait longer. No review, no label
  and no other CI run is waited for. The quick
  checks ran against `main` as it was when they started: the tool refuses a pull request whose checks are older
  than `main`'s last change to what they check with (`apps/*/lint`, `biome.json*`, `tools/ci` but for its lists of the clients' copies and calls), which is rebased.
  None of them compiles the backend, so for a pull request that touches `backend/` or `proto/`, and for no other, the
  tool does it before it merges: `cargo check` of the workspace with all its tests, as merged into the `main` of that
  moment (`tools/agent/backend-compiles.sh`). It says how long that took last time, refuses with the first error when it
  fails, and refuses on a machine without Rust or with too little room on the disk: such a change is merged from the Linux
  box or a Mac that builds.
  Two that each pass can still break `main` together in other ways, which the nightly run and the next author
  find.
- **A dependency pull request's lockfile diff is read before it merges.** Dependabot resolves the whole pnpm
  lockfile under the cooldown of `.github/dependabot.yml`, so it takes packages that `main` holds in a younger
  version back to an older one. When anything but the named packages moves, merge `main` into the branch, take
  `main`'s `pnpm-lock.yaml`, and resolve again (`pnpm install --lockfile-only`).
- **Which checks to run is the author's judgment**: the ones the change can break (the type check and lint of
  the area, the tests of what was touched), not every suite, every Maestro flow or a walk of the whole product.
  They are the only gate before merging: CI does not run per pull request or per push (in a repository this
  size that is waste), only the quick checks do. `main` is verified by the nightly runs and before a release
  ([`testing.md`](../develop/testing.md#ci)); a failure that reaches `main` is fixed forward by whoever sees it.
- **Tests are written where a wrong result harms someone or cannot be seen by looking**: the risky areas, every
  refusal (a negative test that fails without the change), two requests at once, deletion and purge. For an
  ordinary screen or a refactor the gate is the narrow type check, the lint and the screen watched working
  once; a browser spec or a Maestro flow is not written for each of them.
- **What merged without a read is read on `main`, in batches**: after a day of many merges, before a release,
  and when the lead asks, one reviewer reads what was merged since the last review ([`review.md`](review.md);
  backend changes also against [`docs/develop/backend/checklist.md`](../develop/backend/checklist.md)) and
  fixes what it finds in further pull requests. Everything is green and reviewed before a release
  ([`release.md`](release.md)).

## Stacked pull requests

A pure move of shared code goes first, the feature on top. Review and merge the move as soon as it is ready:
moves of several areas touch the same index files and conflict while they wait. After the squash merge, move
the feature onto main with `git rebase --onto origin/main <old head of the move>`.

Reviewers push onto authors' branches and `main` moves while you work, and a fetch moves both
`origin/main` and the lease of a bare `--force-with-lease`. So note the SHAs before you start and use only
those: rebase onto a fixed base (`git rebase <sha>`), and push with
`--force-with-lease=<branch>:<sha of the remote branch you started from>`. A refused push means someone pushed
meanwhile: fetch, take their commits into yours, and push again against the new SHA. Before pushing a fix onto
an older branch, check that its pull request is still open (`gh pr view <pr> --json state`): a merged one never
reaches `main`.
