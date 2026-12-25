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
//!   owners of such rows ([`owners_behind`]) and runs the pass for them.
//!
//! The notes domain takes the lock with a suspension in the same pass, and
//! keeps per author what it applied (`note_authors`): it shares [`hold`] and
//! finds who is behind by that.
use std::collections::HashSet;

use sqlx::{Postgres, Transaction};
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
