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
//!
//! **The order in which a transaction of this domain takes its locks**: the
//! short's owner; the owner of the source of the clip it plays, held in the live
//! domain ([`Shorts::hold`] takes both); the short; what it is counted in
//! ([`listing::lock_counted_in`]); uploads. No transaction holds two owners in
//! one domain.
use std::collections::HashSet;

use sqlx::{Postgres, Transaction};
use tokuly_core::{adults_only, prelude::*};
use tokuly_social::{
    graph::{self, ContentAudience},
    lock_copies::{self, Hold, Standing},
};

use crate::{
    ClipReach, Shorts, listing,
    shorts::{self, ShortRow, Tx, short_columns},
};

/// Shorts re-checked per transaction.
const BATCH: i64 = 100;

/// Holds `owner_id` for the rest of `tx` and says how their account is now
/// ([`lock_copies::hold_account`]): the first lock of a transaction that writes
/// either copy.
pub(crate) async fn hold_owner(tx: &mut Transaction<'_, Postgres>, owner_id: Uuid, how: Hold) -> AppResult<Standing> {
    lock_copies::hold_account(tx, "shorts", owner_id, how).await
}

/// The accounts a short depends on, held by a transaction ([`Shorts::hold`]),
/// and how they are.
#[derive(Debug, Clone)]
pub(crate) struct Held {
    /// The short's owner.
    pub owner: Standing,
    /// Whom the clip it plays reaches.
    pub clip: Played,
}

/// The clip a short plays, as far as telling people about the short goes.
#[derive(Debug, Clone)]
pub(crate) enum Played {
    /// It plays none: its own footage follows nothing.
    None,
    /// The clip or its source is gone, and the short is about to go with it.
    Gone,
    Clip(ClipReach),
}

impl Played {
    /// Whether it lets the short reach everyone (blocks aside).
    pub fn is_open(&self) -> bool {
        match self {
            Self::None => true,
            Self::Gone => false,
            Self::Clip(clip) => clip.is_open(),
        }
    }
}

impl Held {
    /// Of `user_ids`, those besides the owner who may be told about `row`,
    /// which `tx` has locked: they can open it (what [`shorts::can_watch_now`]
    /// answers them). Whoever is told about a short is asked about here.
    pub async fn reached_among(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        row: &ShortRow,
        user_ids: &[Uuid],
    ) -> AppResult<HashSet<Uuid>> {
        if !row.is_published() || matches!(self.clip, Played::Gone) {
            return Ok(HashSet::new());
        }
        let (audience, copy) = (row.audience(row.owner_locked), row.owner_copy());
        let mut reached = graph::reached_among_in(tx, row.owner_id, audience, self.owner, copy, user_ids).await?;
        let mut adults_only = row.adults_only;
        if let Played::Clip(clip) = &self.clip {
            let mut by_clip =
                graph::reached_among_in(tx, clip.owner_id, clip.audience, clip.owner, clip.copy, user_ids).await?;
            by_clip.extend([clip.owner_id, clip.creator_id]);
            reached.retain(|user_id| by_clip.contains(user_id));
            adults_only |= clip.adults_only;
        }
        if adults_only && !reached.is_empty() {
            let asked: Vec<Uuid> = reached.into_iter().collect();
            reached = adults_only::who_may_see(&mut **tx, &asked).await?.into_iter().collect();
        }
        Ok(reached)
    }
}

impl Shorts {
    /// Holds whoever `short` depends on for the rest of `tx`, and says how they
    /// are: its owner in this domain, then the owner of the source of the clip
    /// it plays in the live domain. Every transaction that may tell people about
    /// a short begins with it, before it locks a row or an upload: a pass of the
    /// live domain holds that second owner while it waits for uploads.
    pub(crate) async fn hold(&self, tx: &mut Tx<'_>, short: &ShortRow, how: Hold) -> AppResult<Held> {
        let owner = hold_owner(tx, short.owner_id, how).await?;
        let clip = match (self.clip_directory(), short.clip_played()) {
            (Some(clips), Some(clip_id)) => clips.reach_in(tx, clip_id).await?.map_or(Played::Gone, Played::Clip),
            _ => Played::None,
        };
        Ok(Held { owner, clip })
    }

    /// Runs [`Self::sync_owner_lock`] for every account whose shorts say
    /// something else than the account. Returns how many there were.
    pub async fn sync_owner_locks(&self) -> AppResult<usize> {
        let behind = lock_copies::owners_behind(&self.core, "shorts").await?;
        lock_copies::bring_in_line(behind, |owner_id| self.sync_owner_lock(owner_id)).await
    }

    /// Runs [`Self::sync_owner_suspension`] for every account whose shorts say
    /// something else than the account. Returns how many there were.
    pub async fn sync_owner_suspensions(&self) -> AppResult<usize> {
        let behind = lock_copies::owners_suspended_behind(&self.core, "shorts").await?;
        lock_copies::bring_in_line(behind, |owner_id| self.sync_owner_suspension(owner_id)).await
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
            let context = listing::Context::load(self, &short).await?;
            let mut tx = core.db.begin().await?;
            let held = self.hold(&mut tx, &short, Hold::Pass).await?;
            let now = held.owner;
            let Some(before) = shorts::find_in(&mut tx, short.id).await? else { continue };
            if before.suspended == now.suspended {
                continue; // another pass got here first, or the account changed again
            }
            sqlx::query("UPDATE shorts SET suspended = $2 WHERE id = $1")
                .bind(short.id)
                .bind(now.suspended)
                .execute(&mut *tx)
                .await?;
            listing::after_change_in(core, &mut tx, short.id, false, &context, &held).await?;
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
                let context = listing::Context::load(self, &short).await?;
                let mut tx = core.db.begin().await?;
                let held = self.hold(&mut tx, &short, Hold::Pass).await?;
                let locked = held.owner.locked;
                let Some(before) = shorts::find_in(&mut tx, short_id).await? else { continue };
                if before.owner_locked == locked {
                    continue; // another pass got here first, or the account changed again
                }
                sqlx::query("UPDATE shorts SET owner_locked = $2 WHERE id = $1")
                    .bind(short_id)
                    .bind(locked)
                    .execute(&mut *tx)
                    .await?;
                let after = listing::after_change_in(core, &mut tx, short_id, false, &context, &held).await?;
                if after.is_published() && tokuly_video::access::is_open(after.visibility) {
                    let audience = after.audience(locked);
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
