//! The pass over what was deleted before deleting withdrew it: uploads that
//! only a case, a report or the domain of deleted content still keeps, and that
//! are at their public address all the same. A migration queues it once; since
//! then [`crate::assets::detach`] and [`crate::assets::withdraw`] leave none.
use futures::{StreamExt as _, stream};
use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};

use crate::{Media, screening::placement};

/// Holds looked at per job.
const PAGE: i64 = 2000;

/// Uploads moved at once. Each has a database connection to itself while the
/// storage copies, and the pool is everybody's.
const MOVES_AT_ONCE: usize = 4;

/// `media.withdraw_kept`: one page of the pass, which queues the next.
pub struct WithdrawKept;

/// Where the pass has got to is its waiting job.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct KeptPage {
    /// The last upload of the page before.
    pub after: Option<Uuid>,
}

impl Kind for WithdrawKept {
    type Payload = KeptPage;
    const KIND: JobKind = JobKind::worker("media.withdraw_kept");

    fn key(_: &KeptPage) -> Option<String> {
        Some("pass".to_owned())
    }
}

impl Media {
    /// One page of the pass. Run again, it does what is left of the page: an
    /// upload that was withdrawn and not moved yet is moved. (What is under
    /// review and was never used may still be used after that, and stays.)
    pub async fn withdraw_kept(&self, page: KeptPage) -> AppResult<()> {
        let core = &self.core;
        let holds: Vec<Uuid> = sqlx::query_scalar(
            "SELECT asset_id FROM media_asset_holders WHERE $1::uuid IS NULL OR asset_id > $1
             ORDER BY asset_id, holder LIMIT $2",
        )
        .bind(page.after)
        .bind(PAGE)
        .fetch_all(&core.db)
        .await?;
        let Some(last) = holds.last().copied() else {
            tracing::info!("every upload that is only kept is off its public address");
            return Ok(());
        };
        let mut seen = holds;
        seen.dedup();

        let mut tx = core.db.begin().await?;
        // Locked first, so that the next statement sees whoever attached one meanwhile.
        let kept: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM media_assets a
             WHERE id = ANY($1) AND withdrawn_at IS NULL AND deleted_at IS NULL
               AND NOT EXISTS (SELECT 1 FROM media_asset_holders h WHERE h.asset_id = a.id AND NOT h.keeps)
             ORDER BY id FOR UPDATE",
        )
        .bind(&seen)
        .fetch_all(&mut *tx)
        .await?;
        let withdrawn = sqlx::query(
            "UPDATE media_assets a SET withdrawn_at = now()
             WHERE id = ANY($1) AND holder_count > 0
               AND NOT EXISTS (SELECT 1 FROM media_asset_holders h
                               WHERE h.asset_id = a.id AND (NOT h.keeps OR h.holder = 'media:review'))",
        )
        .bind(&kept)
        .execute(&mut *tx)
        .await?
        .rows_affected();
        tx.commit().await?;

        // Moved here and not through the event of each: they would stand in line
        // before what somebody deletes now.
        let to_move: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM media_assets
             WHERE id = ANY($1) AND withdrawn_at IS NOT NULL AND NOT objects_held AND purged_at IS NULL",
        )
        .bind(&seen)
        .fetch_all(&core.db)
        .await?;
        stream::iter(to_move)
            .for_each_concurrent(MOVES_AT_ONCE, |asset_id| async move {
                if let Err(error) = placement::place(core, asset_id).await {
                    tracing::warn!(%asset_id, %error, "the files of a deleted upload are moved a little later");
                }
            })
            .await;

        if withdrawn > 0 {
            tracing::info!(withdrawn, after = %last, "uploads of deleted content are off their public addresses");
        }
        let mut tx = core.db.begin().await?;
        jobs::enqueue(&mut tx, WithdrawKept, &KeptPage { after: Some(last) }, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(())
    }
}
