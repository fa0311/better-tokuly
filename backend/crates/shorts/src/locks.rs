//! Locked and suspended accounts, as this domain keeps track of them.
//!
//! The open shorts (PUBLIC, NO_FEED, UNLISTED) of a locked account reach
//! only its followers and friends. Whether an account is locked is the
//! social domain's; this domain copies it onto its rows
//! (`shorts.owner_locked`) so SQL can decide, and a public short of a
//! locked owner is not `listed`: it leaves hashtag pages, sound pages,
//! remix lists, the for-you feed and search, and their counts.
//!
//! [`Shorts::sync_owner_lock`] (on `social.follow.settings_changed`) brings
//! the rows in line as [`tokuly_social::lock_copies`] describes, one
//! short at a time through [`listing::after_change_in`], with one
//! `shorts.short.visibility_changed` per published open short. The hourly job
//! `shorts.owner_locks` ([`Shorts::sync_owner_locks`]) runs it for whoever was
//! missed. Reads do not wait for either: `Viewer::drop_locked` covers the time
//! until then.
//!
//! A suspension (`shorts.suspended`) is copied the same way, under the same
//! hold ([`Standing`]) and by a pass of its own
//! ([`Shorts::sync_owner_suspension`], on `identity.user.banned` and
//! `.unbanned`; the hourly job runs it for whoever was missed). Reads go by the
//! copy alone, so whoever adds a short reads it from the account under the hold.
use sqlx::{Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_social::{
    graph::ContentAudience,
    lock_copies::{self, Hold},
};

use crate::{
    Shorts, listing,
    shorts::{self, ShortRow, short_columns},
};

/// Shorts re-checked per transaction.
const BATCH: i64 = 100;

/// What this domain copies of an account onto its shorts.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct Standing {
    pub locked: bool,
    pub suspended: bool,
}

/// Holds `owner_id` for the rest of `tx` and says how their account is now
/// ([`lock_copies::hold`]): the first lock of a transaction that writes
/// either copy.
pub(crate) async fn hold_owner(tx: &mut Transaction<'_, Postgres>, owner_id: Uuid, how: Hold) -> AppResult<Standing> {
    let locked = lock_copies::hold(tx, "shorts", owner_id, how).await?;
    let suspended =
        sqlx::query_scalar("SELECT COALESCE((SELECT banned_at IS NOT NULL FROM users WHERE id = $1), false)")
            .bind(owner_id)
            .fetch_one(&mut **tx)
            .await?;
    Ok(Standing { locked, suspended })
}

impl Shorts {
    /// Runs [`Self::sync_owner_lock`] for every account whose shorts say
    /// something else than the account. Returns how many there were.
    pub async fn sync_owner_locks(&self) -> AppResult<usize> {
        let behind = lock_copies::owners_behind(&self.core, "shorts").await?;
        for owner_id in &behind {
            self.sync_owner_lock(*owner_id).await?;
        }
        Ok(behind.len())
    }

    /// Runs [`Self::sync_owner_suspension`] for every account whose shorts say
    /// something else than the account. Returns how many there were.
    pub async fn sync_owner_suspensions(&self) -> AppResult<usize> {
        let behind: Vec<Uuid> = sqlx::query_scalar(
            "SELECT DISTINCT s.owner_id FROM shorts s JOIN users u ON u.id = s.owner_id
             WHERE s.suspended <> (u.banned_at IS NOT NULL)",
        )
        .fetch_all(&self.core.db)
        .await?;
        for owner_id in &behind {
            self.sync_owner_suspension(*owner_id).await?;
        }
        Ok(behind.len())
    }

    /// Re-reads whether `owner_id` is suspended and applies it to their
    /// shorts: they disappear from (or return to) everyone else's view, the
    /// hashtag and sound pages and the search index. Idempotent.
    pub async fn sync_owner_suspension(&self, owner_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        // Its turn first, as in `sync_owner_lock`.
        let mut tx = core.db.begin().await?;
        let Standing { suspended, .. } = hold_owner(&mut tx, owner_id, Hold::Pass).await?;
        tx.commit().await?;
        let affected: Vec<ShortRow> = sqlx::query_as(concat!(
            "SELECT ",
            short_columns!(),
            " FROM shorts s WHERE s.owner_id = $1 AND s.suspended <> $2 ORDER BY s.id"
        ))
        .bind(owner_id)
        .bind(suspended)
        .fetch_all(&core.db)
        .await?;
        for short in affected {
            let mut context = listing::Context::load(self, &short).await?;
            let mut tx = core.db.begin().await?;
            let now = hold_owner(&mut tx, owner_id, Hold::Pass).await?;
            context.locked = now.locked;
            let Some(before) = shorts::find_in(&mut tx, short.id).await? else { continue };
            if before.suspended == now.suspended {
                continue; // another pass got here first, or the account changed again
            }
            sqlx::query("UPDATE shorts SET suspended = $2 WHERE id = $1")
                .bind(short.id)
                .bind(now.suspended)
                .execute(&mut *tx)
                .await?;
            listing::after_change_in(core, &mut tx, short.id, false, &context).await?;
            tx.commit().await?;
        }
        Ok(())
    }

    /// Re-reads whether `owner_id` is locked and applies it to their
    /// shorts. Idempotent; returns how many published open shorts changed
    /// reach.
    pub async fn sync_owner_lock(&self, owner_id: Uuid) -> AppResult<u64> {
        let core = &self.core;
        let mut changed = 0;
        loop {
            // Whoever adds a short holds the owner while they do, so once this
            // had its turn, each short is either there to be found, or added by
            // somebody who reads the lock as it is now.
            let mut tx = core.db.begin().await?;
            let Standing { locked, .. } = hold_owner(&mut tx, owner_id, Hold::Pass).await?;
            tx.commit().await?;
            // Everything from elsewhere is read before a transaction opens, but
            // the lock again within it.
            let pending: Vec<ShortRow> = sqlx::query_as(concat!(
                "SELECT ",
                short_columns!(),
                " FROM shorts s WHERE s.owner_id = $1 AND s.owner_locked <> $2 ORDER BY s.id LIMIT $3"
            ))
            .bind(owner_id)
            .bind(locked)
            .bind(BATCH)
            .fetch_all(&core.db)
            .await?;
            if pending.is_empty() {
                return Ok(changed);
            }
            for short in pending {
                let short_id = short.id;
                let mut context = listing::Context::load(self, &short).await?;
                let mut tx = core.db.begin().await?;
                context.locked = hold_owner(&mut tx, owner_id, Hold::Pass).await?.locked;
                let Some(before) = shorts::find_in(&mut tx, short_id).await? else { continue };
                if before.owner_locked == context.locked {
                    continue; // another pass got here first, or the account changed again
                }
                sqlx::query("UPDATE shorts SET owner_locked = $2 WHERE id = $1")
                    .bind(short_id)
                    .bind(context.locked)
                    .execute(&mut *tx)
                    .await?;
                let after = listing::after_change_in(core, &mut tx, short_id, false, &context).await?;
                if after.is_published() && tokuly_video::access::is_open(after.visibility) {
                    let audience = after.audience(context.locked);
                    let visible_to = match audience {
                        ContentAudience::Public => None,
                        audience => context
                            .members(audience)
                            .map(|members| tokuly_core::events::bounded_audience(members, None)),
                    };
                    listing::emit_visibility_changed_in(&mut tx, &after, visible_to).await?;
                    changed += 1;
                }
                tx.commit().await?;
            }
        }
    }
}
