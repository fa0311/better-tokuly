//! Housekeeping: everything that has to happen eventually even when the
//! request or job that should have done it did not finish.
//!
//! - unfinished uploads older than the upload lifetime are aborted;
//! - failed assets that nothing holds are removed after a week;
//! - finished assets that nothing has held for the unattached lifetime are
//!   deleted (uploads that were never used, media of deleted content), and
//!   withdrawn ones that nothing keeps at once;
//! - deleted assets whose objects could not be removed at once are purged,
//!   and those purged while an upload URL was still valid are purged again;
//! - what a late PUT stored under the upload key of a completed upload is
//!   removed once the URL has expired;
//! - assets stuck in PROCESSING without a live worker are queued again, and
//!   a turn for the videos to be remade when nobody is on one;
//! - stale link preview cache rows are dropped, and cached preview pictures
//!   older than a day are removed with their objects; so are the pictures of
//!   other servers (`crate::remote`);
//! - when an account is deleted, its assets that nothing holds go at once;
//!   the rest follow when their holders let go.
use std::sync::atomic::{AtomicU64, Ordering};

use serde::Deserialize;
use tokuly_core::{events::Event, jobs::Turns, prelude::*};

use crate::{Media, lifecycle, link_preview, remote};

/// Rows listed at a time by a step of the sweep, which goes on until it ran dry.
const BATCH: i64 = 200;

/// FAILED assets are kept this long (so the owner can see what went wrong).
const FAILED_RETENTION_SECONDS: i64 = 7 * 24 * 3600;

/// The deletion, counted in `gone` if there was something to delete.
async fn counted(gone: &AtomicU64, deletion: impl Future<Output = AppResult<bool>>) -> AppResult<()> {
    gone.fetch_add(u64::from(deletion.await?), Ordering::Relaxed);
    Ok(())
}

/// What one janitor sweep did.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct Sweep {
    pub expired_uploads: u64,
    pub expired_failures: u64,
    /// READY assets deleted because nothing held them for too long, or because their content is over.
    pub unattached_assets: u64,
    pub purged_assets: u64,
    pub requeued_assets: u64,
    /// Cached link preview pictures that expired.
    pub expired_link_images: u64,
    /// Files of other servers that are asked for anew at the next look.
    pub expired_remote_files: u64,
}

#[derive(Deserialize)]
struct UserDeleted {
    user_id: Uuid,
}

/// Gives each thing that `page` lists its turn ([`Turns`]), whose IDs come in
/// order, a page at a time and each page after the last ID of the one before:
/// what fails is still listed, and stands in nobody's way. Returns how many
/// turns were done.
pub(crate) async fn each<T, P, A, R>(
    work: &'static str,
    mut page: impl FnMut(Uuid) -> P,
    id: impl Fn(&T) -> Uuid,
    mut act: impl FnMut(T) -> A,
) -> AppResult<u64>
where
    P: Future<Output = AppResult<Vec<T>>>,
    A: Future<Output = AppResult<R>>,
{
    let mut turns = Turns::new(work);
    let (mut done, mut after) = (0, Uuid::nil());
    loop {
        let things = page(after).await?;
        let Some(last) = things.last() else { break };
        after = id(last);
        for thing in things {
            let thing_id = id(&thing);
            done += u64::from(turns.took(thing_id, act(thing).await).is_some());
        }
    }
    turns.end().map(|()| done)
}

impl Media {
    /// Runs every housekeeping step once. What fails keeps nothing else from
    /// its turn; the first failure is returned at the end.
    pub async fn sweep(&self) -> AppResult<Sweep> {
        let core = &self.core;
        let mut sweep = Sweep::default();
        let mut turns = Turns::new("media housekeeping");

        let gone = AtomicU64::new(0);
        let went = each(
            "deleting an unfinished upload",
            |after| self.stale_uploads(after, BATCH),
            |asset| asset.id,
            |asset| counted(&gone, lifecycle::delete(core, asset.id, None)),
        );
        turns.took("unfinished uploads", went.await);
        sweep.expired_uploads = gone.load(Ordering::Relaxed);

        let gone = AtomicU64::new(0);
        let went = each(
            "deleting a failed upload",
            |after| lifecycle::old_failures(core, FAILED_RETENTION_SECONDS, after, BATCH),
            |asset| asset.id,
            |asset| counted(&gone, lifecycle::delete_if_unheld(core, asset.id)),
        );
        turns.took("failed uploads", went.await);
        sweep.expired_failures = gone.load(Ordering::Relaxed);

        let gone = AtomicU64::new(0);
        let went = each(
            "deleting a withdrawn upload",
            |after| lifecycle::withdrawn(core, after, BATCH),
            |asset| asset.id,
            |asset| counted(&gone, lifecycle::delete_if_unheld(core, asset.id)),
        );
        turns.took("withdrawn uploads", went.await);
        if let Some(ttl) = self.cfg.unattached_ttl() {
            let went = each(
                "deleting an upload nothing holds",
                |after| lifecycle::unattached(core, ttl.as_secs_f64(), after, BATCH),
                |asset| asset.id,
                // Something may have attached it since the query ran.
                |asset| counted(&gone, lifecycle::delete_if_unheld(core, asset.id)),
            );
            turns.took("uploads nothing holds", went.await);
        }
        sweep.unattached_assets = gone.load(Ordering::Relaxed);

        sweep.purged_assets = turns.took("deleted uploads", self.purge_deleted(None).await).unwrap_or(0);
        let went = each(
            "removing the objects of an upload again",
            |after| lifecycle::due_for_repurge(core, after, BATCH),
            |asset| asset.id,
            |asset| async move { lifecycle::purge(core, &asset).await },
        );
        sweep.purged_assets += turns.took("late objects of deleted uploads", went.await).unwrap_or(0);

        let went = each(
            "removing what came late for an upload",
            |after| lifecycle::due_for_upload_cleanup(core, after, BATCH),
            |asset| asset.id,
            |asset| async move { lifecycle::remove_upload_object(core, &asset).await },
        );
        turns.took("late objects of uploads", went.await);

        let went = each(
            "queueing a stalled upload again",
            |after| lifecycle::stalled(core, after, BATCH),
            |asset| asset.id,
            |asset| async move { lifecycle::enqueue_again(core, &asset).await },
        );
        sweep.requeued_assets = turns.took("stalled uploads", went.await).unwrap_or(0);
        let queued = crate::remake::queue_waiting(core).await;
        sweep.requeued_assets += u64::from(turns.took("videos to be remade", queued).unwrap_or(false));

        turns.took("old bookkeeping", self.forget_old_bookkeeping().await);
        let expired = link_preview::image_proxy::expire(core, BATCH).await;
        sweep.expired_link_images = turns.took("link preview pictures", expired).unwrap_or(0);
        let expired = remote::expire(core, BATCH).await;
        sweep.expired_remote_files = turns.took("files of other servers", expired).unwrap_or(0);
        turns.end().map(|()| sweep)
    }

    async fn forget_old_bookkeeping(&self) -> AppResult<()> {
        let db = &self.core.db;
        // The daily transcoding budget looks back 24 hours.
        sqlx::query("DELETE FROM media_transcode_usage WHERE created_at < now() - interval '2 days'")
            .execute(db)
            .await?;
        sqlx::query("DELETE FROM media_transcode_turns WHERE last_turn_at < now() - interval '1 day'")
            .execute(db)
            .await?;
        sqlx::query("DELETE FROM link_previews WHERE fetched_at < now() - make_interval(days => $1)")
            .bind(link_preview::CACHE_RETENTION_DAYS)
            .execute(db)
            .await?;
        Ok(())
    }

    /// Removes the objects of deleted assets (of one owner, or of everyone).
    /// An asset whose objects cannot be removed right now is left for the
    /// next sweep.
    async fn purge_deleted(&self, owner_id: Option<Uuid>) -> AppResult<u64> {
        let core = &self.core;
        each(
            "removing the objects of a deleted upload",
            |after| lifecycle::unpurged(core, owner_id, after, BATCH),
            |asset| asset.id,
            |asset| async move { lifecycle::purge(core, &asset).await },
        )
        .await
    }

    /// `identity.user.deleted`: the account is gone, and so is its media —
    /// except what other things still hold (art in a stamp pack that
    /// outlives its creator). Those assets are collected like any other once
    /// their holders detach.
    pub async fn on_user_deleted(&self, event: Event) -> AppResult<()> {
        let UserDeleted { user_id } = event.data()?;
        let deleted = lifecycle::delete_unheld_of(&self.core, user_id).await?;
        // What could not be removed now is logged and left for the sweep.
        let purged = self.purge_deleted(Some(user_id)).await.unwrap_or(0);
        if deleted > 0 {
            tracing::info!(%user_id, deleted, purged, "removed the media of a deleted account");
        }
        Ok(())
    }
}
