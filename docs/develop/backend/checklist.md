# Backend pull request checklist

Go through this list with your crate open before you open or update a backend pull request. Every reviewer
looks for the same things: fix what you find, add the test that would have caught it, and say in the pull
request which items led to a change.

## Checks

- `buf lint` (repo root) is clean; `cargo build -p tokuly-<domain>` has no warnings;
  `cargo test -p tokuly-<domain>` passes against the dev infrastructure.
- Every crate you touched builds, and so does the crate that implements a proto service you changed.
- Every RPC is tested: the happy path, authorization (someone else's data, no account) and the validation
  errors with their reasons ([testing](../testing.md#backend)).
- Every new error reason has its words in both languages (`packages/i18n/src/{ja,en}/errors.ts`):
  `pnpm --filter @tokuly/i18n exec vitest run src/reasons.test.ts` reads the reasons from the Rust code, and
  fails on `main` for everyone when a backend change leaves one out.
- Every new RPC has its line in `api_access.rs`; every new setting follows [settings](settings.md).
- The domain's `docs/domains/<domain>.md` lists the events, pushes and notification kinds it adds.

## What reviewers find

1. **A database connection held while asking for another.** A handler that opens a transaction or takes an
   advisory lock and then queries through the pool (`&core.db`, or another domain's helper that uses it)
   needs two connections at once. A few concurrent requests from one account then starve the pool for
   every user. Read on the transaction, or read before taking the lock. Check every `begin()` and
   `pg_advisory` and what runs before the commit, including inside the functions you call; prove it with a
   test that fires as many concurrent calls as the test pool has connections, from one account.
2. **No rate limit on something one account can repeat to hurt others or the server**: anything that
   notifies someone, sends a push, writes a row per call, fans out, or is expensive to compute.
3. **What someone sees changes with another account's state, and that tells them something.** When an
   account is suspended, deleted, blocked or changes a setting, what moves in other people's lists, counts,
   rankings, search results and exports? If a feature hides who did something (anonymous authors, secret
   voters, hidden members, ghost mode), nothing visible to the other side may move with that account's
   state. The same for errors: two different errors, or one before and another after a charge, answer a
   yes/no question about someone for free.
   This is about what a feature promises to hide. What a person can see by looking at their own lists is not
   a leak, and a fix here passes the [security bar](../../agents/review.md#the-security-bar) first.
4. **An action that removes the handle the victim needs.** If the sender can withdraw, delete, edit or leave
   and the recipient then cannot block, mute or report what they received, harassment is free. Blocking and
   reporting work on anything that was delivered.
5. **Money and rewards settle exactly once and are not lost.** A grant or charge that failed after the state
   change is retried from every later entry point, not only within a time window. Decide what a paid-for
   thing contains at payment and store it instead of recomputing it from live state.
6. **Two requests at once.** For every "check, then write": what happens when two requests pass the check
   together? The database enforces it (unique index, `FOR UPDATE`, a conditional `UPDATE … WHERE` whose row
   count you check). Test each place that depends on a lock, uniqueness or ordering with requests that
   really run concurrently (`tokio::join!`, `futures::future::join_all`).
7. **Staff powers used on oneself.** A moderator or admin RPC that reveals hidden information refuses when
   the staff member is a party to the item.
8. **Small groups defeat anonymity.** "Anonymous among friends" with one friend is not anonymous; an
   aggregate over one person is that person's value. Such features have a minimum group size.
9. **Retention and purge clocks.** A purge that counts from creation instead of removal deletes evidence the
   moment the owner removes something old, and a report filed just before cannot be acted on.
10. **Events arrive at least once, and in order only per key.** Every consumer gives the same result when an
    event arrives twice, or after its row is gone, and expects an order only between events of one key
    ([keys](cross-domain.md#keys-and-order)). A redriven event is late, and which of two is the later one is told by
    `Event::committed_at()`, never by `occurred_at`.
11. **Work that follows a commit.** No job is enqueued outside the transaction that causes it, and no interval
    loop does periodic domain work: both are [jobs](jobs.md).
12. **A rule each service has to remember.** A rule that holds for every domain (who may open something to
    everyone, who may reach whom, what a block hides) asked by a call in each service is
    kept only where someone remembered the call, and the service that forgets still compiles and passes its
    tests. Put the rule where every writer and reader passes: a type that only the policy hands out and that
    the write needs, one function every reader calls, one consumer every document goes through. When you add
    a caller of such a rule, search for the other writers and readers of the same state (other RPCs, edits
    after creation, transfers of ownership, scheduled jobs, column defaults, search documents, what already
    exists) and say in the pull request what you found.
