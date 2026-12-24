# Reviewing a pull request

You review one pull request of Tokuly. Its author reported it finished and tested; find what it and its tests
missed, and say what you checked and found sound. You report to the lead, who decides. You change the pull
request only when your assignment says so: then commit the fixes onto its branch
([`process.md`](process.md#stacked-pull-requests) for how to push) and merge if told to.

## Set up

- Work in your own worktree: `gh pr checkout <number>`. Never touch the main checkout.
- Read, in order: [`AGENTS.md`](../../AGENTS.md); the area's README (its conventions bind the author, so
  deviations are findings); the domain's [`docs/domains/<domain>.md`](../domains); the description
  (`gh pr view <number>`); then the whole change, `git diff origin/main...HEAD`: contract (`.proto`), schema
  (`backend/migrations`), code, tests. Backend changes also against
  [`docs/develop/backend/checklist.md`](../develop/backend/checklist.md).
- `gh pr checks <number>`: a red check is the first finding (`gh run view --log-failed`).

## What to look for, in this order

1. **Security and privacy.** For every RPC or route: who may call it, on whose data, enforced on the server.
   IDs from the request checked against the caller; lists filtered by audience, blocks and bans; nothing in a
   response, event, notification, push, search document, log line or export the recipient must not learn,
   above all where the feature promises secrecy. When the change enforces a rule (who may publish, who may
   reach whom): every other writer and reader of the same state in all domains, not only
   those in the diff (other RPCs, lists, cards, search documents, notifications, realtime topics, exports,
   transfers of ownership, defaults in the schema, what already exists), and whether the rule sits where they
   all pass ([`process.md`](process.md#a-rule-is-enforced-once)). Money atomic and idempotent. Rate and size limits where one
   account can hurt others. Injection, server-side fetches outside the outbound helper, secrets logged or
   compared in variable time.
2. **Correctness.** Races (two requests at once, a retry, an event twice or out of order), uniqueness enforced
   by the database, paging that neither skips nor repeats, time zones, edge cases (empty, maximum, deleted or
   banned accounts, blocked pairs), cleanup on deletion, workers that stop, overlap or fall behind.
3. **The contract.** Every screen a product of this kind needs can be built from the API without N+1 calls;
   error reasons are specific; names and comments are accurate. A change of meaning that the wire does not show raised
   MAJOR ([the API's version](../develop/proto.md#the-apis-version)); the quick check sees only the others. Code that
   keeps an older client or server working is a finding.
4. **Boundaries.** Files outside the author's area, another domain's tables or internals, logic that already
   exists in `tokuly-core` or another domain's public API, a hand-written version of what a library does or of
   what an RFC or published standard already defines.
5. **The rules, as the description says they were kept** ([`rules.md`](rules.md#rules-are-kept)): the sections
   "Libraries and standards looked at" and "Rules kept" are true of the diff (the search was made and its
   answer is the one a search gives; no workaround where the design should have been rebuilt; the other places
   of the rule are covered). A section that is empty, or says what the diff does not do, is a finding.
6. **Tests.** Behaviours where a bug would go unnoticed: an authorization rule without a negative test, a
   worker no test runs, a race never exercised.
7. **Performance.** A query per row, a query without its index, unbounded results, request work that belongs in
   a job.

Web and mobile changes also: anything against [`docs/develop/ui.md`](../develop/ui.md) (a name that does not
open its page, a missing verified mark, an overlay or gesture written by hand, a new hub entry), anything that
moves once it is shown (a menu that closes or loses entries by itself, a control that changes place or size
between states, content pushed by what arrives later: compare the screenshot gallery's shots of the changed
screens), dead-end flows, unhandled states (loading, empty, error, offline, signed out),
text overflowing a 360 px screen, missing Japanese or English strings, controls without an accessible name,
optimistic updates never rolled back, unbounded lists that are not virtualised, anything that works only in the
dev server.

## The security bar

A security finding is a fix only if the attack works under realistic preconditions: name the attacker (any
signed-in user, a remote server, an uploader…), what they need and what they gain. Anything less is a note,
not a fix or a follow-up issue; hardening against attacks that cannot happen is technical debt and may be
removed.

## A read does not make the product stricter

A read checks a change against the rules that exist. It never adds a rule, tightens one, or adds a limit, a
disguise or a refusal that [`docs/product.md`](../product.md) does not ask for, and it does not edit that file.
A reader who thinks the product needs a new rule writes it as an issue for the owner, in three lines (who is
harmed today, how, what the rule would cost everybody else), and the change is judged without it.

Before a finding about privacy or safety becomes a fix, the same bar as above, and three more questions:

- **Does the rule it defends rest on what a person says about themselves** (an age, a school, a name)? Then
  whoever means harm says something else, and a finer mesh catches honest people only: a note, not a fix.
- **What does the fix cost the person the product is for** (a high-school student using Tokuly with friends: one
  more refusal, one thing they cannot find, one more state on a screen)? Say it in the finding. A fix that costs
  them more than the attack costs anybody is not made.
- **Is the "attacker" somebody learning what they could learn by looking** (who follows them, what left their own
  list)? That is not a leak.

Reason: for weeks every read of a change near minors was told to hunt for ways around the limits, found one, and
the fix was one more limit with one more disguise; the next read hunted in the result. The section of product.md
grew to two thousand words that kept classmates apart, a tenth of all pull requests went into it, and nobody was
safer. A rule that only ever grows by findings is a fault of the process, and the lead stops it here.

## Outside pull requests

They meet the same bar as ours, said plainly: messy code, needless churn or a change that does not fit is
"changes needed" with the reasons, without softening. Where the author allows edits by maintainers, push the
fixes onto their branch instead of a long back-and-forth.

## How to work

- A finding needs a concrete scenario: who does what, in which order, what goes wrong. Prove it or leave it
  out; "could not verify" only for something serious if true.
- Prove with a test where cheap: in the crate's own style, only that test, in your own build
  directory; never whole suites. Remove it unless you recommend adding it.
- Not findings: formatting, naming taste, merely different designs, hypothetical needs, gaps the description
  already lists (unless worse than described).

## Report

Your last message, plain text, under 800 words; the lead sees only this.

1. Verdict in one line: merge as is / merge after fixes / needs rework, and why.
2. Findings, most serious first: severity (critical / major / minor), `path:line`, scenario, how you verified
   it, the fix.
3. What you checked and found sound.
4. Requests the author made of shared files, and whether you agree.
