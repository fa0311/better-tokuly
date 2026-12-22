# How the work flows

The lead agent keeps the project moving; delegated agents implement and review, each in its own worktree.
The Mac agent works through issues and pull requests ([`collaboration.md`](collaboration.md)).

## Every hour

Run `tools/agent/watchdog.sh`, then act on what it shows (what it checks of the machine itself is in your
[environment's file](environments)):

- **New issues and comments**: check the author first. Give each issue an area label, a priority label and, if
  someone asked something, an answer. Assigning follows [`CONTRIBUTING.md`](../../CONTRIBUTING.md); an agent's
  issue gets its `agent:*` label and assignee when the agent starts.
- **Pull requests ready for review**: every open pull request has someone on it, a reviewer or its author
  fixing; none waits unassigned.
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

One issue per agent, in its own worktree and build directory. The brief names the issue, the files to read,
the decisions already made, the checks and the report format; the standing part is
[`delegate-brief.md`](delegate-brief.md). Agents run long commands in the foreground: a background command's
completion does not wake them.

## Reviewing and merging

- The author merges their own pull request as soon as the checks they chose pass:
  `tools/agent/merge-pr.sh <pr> --sha <head>`, after `gh pr diff <pr> --name-only` shows only their change (the
  tool refuses a pull request that puts files back to an older content of `main`). No review, no label and no
  CI run is waited for, whatever the change touches.
- Which checks to run is the author's judgment: the ones the change can break (the type check and lint of the
  area, the tests of what was touched), not every suite, every Maestro flow or a walk of the whole product.
  They are the only gate before merging: CI does not run per pull request or per push (in a repository this
  size that is waste), only the quick checks do. `main` is verified by the nightly runs and before a release
  ([`testing.md`](../develop/testing.md#ci)); a failure that reaches `main` is fixed forward by whoever sees it.
- Review happens on `main`, in batches: before a release, and when the lead asks, one reviewer reads what was
  merged since the last review ([`review.md`](review.md); backend changes also against
  [`docs/develop/backend/checklist.md`](../develop/backend/checklist.md)), risky areas first (auth, money,
  location, privacy, minors, stored data), looks through the screenshot gallery of the areas the batch touched
  ([`testing.md`](../develop/testing.md#screenshot-gallery)), and fixes what it finds in further pull requests. Everything is green
  and reviewed before a release ([`release.md`](release.md)).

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
