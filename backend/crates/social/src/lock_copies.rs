//! The copies other domains keep of whether an account is locked.
//!
//! What a locked account posted reaches only its followers and friends. A
//! domain whose lists are SQL copies the lock onto its rows
//! (`owner_locked`), and a pass over them applies a change: the copy, the
//! search document and an event per row, in batches. This is how such a pass
//! and everything beside it stay consistent, whatever the domain:
//!
//! - whoever writes the copy holds the owner's lock in the domain ([`hold`])
//!   and reads the account's under it, never from an event or from before:
//!   a pass exclusively, batch by batch, what adds one row (posting, a
//!   restored takedown) shared. Of two passes, whoever comes later therefore
//!   reads the later state, and the last one holds whatever their order;
//! - it is the first lock of its transaction, before any row, so that a pass,
//!   which holds many rows, and whoever holds one never wait for each other;
//! - a row, its document and its event change in one transaction, so a row
//!   whose copy disagrees with the account is exactly one that a missed event
//!   or a broken-off pass left behind. An hourly job of the domain finds the
//!   owners of such rows ([`owners_behind`]) and runs the pass for each of them,
//!   whether or not another's fails ([`bring_in_line`]).
//!
//! A suspension is copied the same way (`suspended`), under the same hold:
//! [`hold_account`] answers both, and [`owners_suspended_behind`] finds whom it
//! missed.
//!
//! Whoever tells people about something goes by how it is where the telling is
//! written, never by what was read before that transaction, batch by batch:
//!
//! 1. it holds the owner the same way ([`Hold::Row`]) and tells nobody while
//!    they are suspended;
//! 2. it reads the thing again, locked, and stops when it is not to be told any
//!    more;
//! 3. it asks who of the batch is reached by the audience it has now
//!    ([`crate::graph::reached_among_in`]), by the stricter of the account as it
//!    is now and the copy on the row ([`Standing::or`]).
//!
//! Both, because nobody is told of what they cannot open at that moment. After a
//! lock the account is ahead: reads ask it too, and shut strangers out before
//! the pass. After an unlock the copy is behind: reads go by it until the pass
//! has rewritten the row. Whoever that leaves out of an announcement is not told
//! later; whoever a short mentions is, by the pass that opens the short.
//!
//! Told before a lock or a narrower audience, the event of that takes it back;
//! told after, nobody outside the audience is.
//!
//! The notes domain takes the lock with a suspension in the same pass, and
//! keeps per author what it applied (`note_authors`): it shares [`hold`] and
//! finds who is behind by that.
use std::collections::HashSet;

use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::prelude::*;

use crate::audience::{is_locked_in, locked_among};

/// Owners compared at a time by [`owners_behind`].
const OWNERS_PER_LOOK: i64 = 1000;

/// How a transaction holds an owner ([`hold`]).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Hold {
    /// A pass over many of the owner's rows: alone.
    Pass,
    /// One row is added: beside others that do, not beside a pass.
    Row,
}

/// Holds `owner` in `domain` for the rest of `tx`, and says whether their
/// account is locked now. Call it before anything else of `tx` locks.
pub async fn hold(tx: &mut Transaction<'_, Postgres>, domain: &str, owner: Uuid, how: Hold) -> AppResult<bool> {
    let sql = match how {
        Hold::Pass => "SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
        Hold::Row => "SELECT pg_advisory_xact_lock_shared(hashtextextended($1, 0))",
    };
    sqlx::query(sql).bind(format!("{domain}:author:{owner}")).execute(&mut **tx).await?;
    // A statement of its own: it must see what was committed while it waited.
    is_locked_in(tx, owner).await
}

/// What decides besides its own audience whom something of an account reaches:
/// how the account is, or what a copy on a row says of it. The default keeps
/// nobody out.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Standing {
    pub locked: bool,
    pub suspended: bool,
}

impl Standing {
    /// The stricter of the two: who either keeps out is kept out.
    pub fn or(self, other: Self) -> Self {
        Self { locked: self.locked || other.locked, suspended: self.suspended || other.suspended }
    }

    /// Whether it keeps nobody out.
    pub fn is_open(self) -> bool {
        !self.locked && !self.suspended
    }
}

/// [`hold`] for whoever needs to know of a suspension too.
pub async fn hold_account(
    tx: &mut Transaction<'_, Postgres>,
    domain: &str,
    owner: Uuid,
    how: Hold,
) -> AppResult<Standing> {
    let locked = hold(tx, domain, owner, how).await?;
    Ok(Standing { locked, suspended: is_suspended_in(tx, owner).await? })
}

/// Whether `owner`'s account is suspended, read on the caller's transaction,
/// which holds them.
pub async fn is_suspended_in(conn: &mut PgConnection, owner: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar("SELECT COALESCE((SELECT banned_at IS NOT NULL FROM users WHERE id = $1), false)")
        .bind(owner)
        .fetch_one(conn)
        .await?)
}

/// Runs `pass` for each of `owners` once, and says how many there were. One that
/// fails keeps no other from its turn: it is logged, and the first failure is
/// returned at the end, so that the job fails and is seen.
pub async fn bring_in_line<P, T>(mut owners: Vec<Uuid>, mut pass: impl FnMut(Uuid) -> P) -> AppResult<usize>
where
    P: Future<Output = AppResult<T>>,
{
    owners.sort_unstable();
    owners.dedup();
    let mut failures = 0;
    let mut failed = Ok(());
    for owner in &owners {
        if let Err(e) = pass(*owner).await {
            tracing::error!(%owner, error = %e, "an account could not be brought in line with its lock or suspension");
            failures += 1;
            failed = failed.and(Err(e));
        }
    }
    if failures > 0 {
        tracing::error!(failures, accounts = owners.len(), "accounts are not in line with their lock or suspension");
    }
    failed.map(|()| owners.len())
}

/// The owners in `rows` whose copy of a suspension says something else than
/// their account. `rows` is a table of the calling domain with `owner_id` and
/// `suspended`.
pub async fn owners_suspended_behind(core: &Core, rows: &'static str) -> AppResult<Vec<Uuid>> {
    let sql = format!(
        "SELECT DISTINCT r.owner_id FROM {rows} r JOIN users u ON u.id = r.owner_id
         WHERE r.suspended <> (u.banned_at IS NOT NULL) ORDER BY r.owner_id"
    );
    Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).fetch_all(&core.db).await?)
}

/// The owners in `rows` for whom a copy says something else than their account.
/// `rows` is a table of the calling domain with `owner_id` and `owner_locked`,
/// or a subquery of one, and is read through an index on `owner_id`.
pub async fn owners_behind(core: &Core, rows: &'static str) -> AppResult<Vec<Uuid>> {
    let sql = format!(
        "SELECT owner_id, bool_or(owner_locked), bool_or(NOT owner_locked) FROM {rows} r
         WHERE owner_id > $1 GROUP BY owner_id ORDER BY owner_id LIMIT $2"
    );
    let mut behind = Vec::new();
    let mut after = Uuid::nil();
    loop {
        let owners: Vec<(Uuid, bool, bool)> = sqlx::query_as(sqlx::AssertSqlSafe(sql.as_str()))
            .bind(after)
            .bind(OWNERS_PER_LOOK)
            .fetch_all(&core.db)
            .await?;
        let Some((last, ..)) = owners.last() else { return Ok(behind) };
        after = *last;
        let ids: Vec<Uuid> = owners.iter().map(|(owner, ..)| *owner).collect();
        let locked: HashSet<Uuid> = locked_among(core, &ids).await?;
        behind.extend(
            owners
                .into_iter()
                .filter(
                    |(owner, says_locked, says_open)| if locked.contains(owner) { *says_open } else { *says_locked },
                )
                .map(|(owner, ..)| owner),
        );
    }
}
