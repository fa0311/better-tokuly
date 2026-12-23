//! Usage tracking: who holds an asset. The model and its rules are
//! described at the top of [`crate::assets`], which re-exports these
//! functions; this file is about keeping the bookkeeping exact.
//!
//! Two things record a hold: a row in `media_asset_holders`, and the
//! `holder_count` on the asset itself. The count exists so that "does
//! anything hold this asset?" is a property of the asset's own row. A delete
//! is `UPDATE … WHERE holder_count = 0`, and PostgreSQL re-checks such a
//! condition against the latest version of a row it had to wait for —
//! something it does not do for a subquery on another table.
//!
//! Every function here first locks the asset row and only then touches the
//! holder rows. With that order, attaching and deleting the same asset at
//! the same moment has exactly two outcomes: the attach wins and the delete
//! is refused, or the delete wins and the attach reports that the asset is
//! gone. It also means concurrent attaches and detaches of one asset queue
//! up instead of deadlocking.
//!
//! A holder also says who it shows the asset to ([`Shown`]): a picture the
//! classifier flagged is a moderation case once it reaches people who did not
//! choose to see it, and none while it only went to chosen ones
//! (`crate::screening`).
use sqlx::{Acquire, PgConnection, PgExecutor, Postgres};
use tokuly_core::prelude::*;
use tokuly_proto::common::Visibility;

use crate::screening;

/// Longest holder reference accepted.
const MAX_HOLDER_LENGTH: usize = 200;

fn check_holder(holder: &str) -> AppResult<()> {
    ensure!(
        !holder.is_empty() && holder.len() <= MAX_HOLDER_LENGTH,
        invalid,
        "HOLDER_INVALID",
        "a holder is a short reference like `chat:message:<id>`"
    );
    Ok(())
}

/// Who a holder shows the asset to.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Shown {
    open: bool,
    unnamed: bool,
}

impl Shown {
    /// To people who did not choose to see this person's content: whatever
    /// anyone may find, follow or join (a public note, a profile picture, a
    /// community post, a followers' post).
    pub const OPEN: Self = Self { open: true, unnamed: false };
    /// To people the uploader chose (a chat, friends, a circle), or to nobody
    /// yet (a draft).
    pub const CHOSEN: Self = Self { open: false, unnamed: false };

    /// The audience of content with this `tokuly.common.v1.Visibility`. One
    /// this build does not know counts as open.
    pub fn with_visibility(visibility: i32) -> Self {
        let chosen = [
            Visibility::VISIBILITY_FRIENDS,
            Visibility::VISIBILITY_PRIVATE,
            Visibility::VISIBILITY_CLOSE_FRIENDS,
            Visibility::VISIBILITY_CIRCLE,
        ];
        if chosen.iter().any(|v| *v as i32 == visibility) { Self::CHOSEN } else { Self::OPEN }
    }

    /// Shown without its uploader's name, which a case then hides as well.
    pub fn unnamed_if(self, unnamed: bool) -> Self {
        Self { unnamed, ..self }
    }
}

/// The refusal of an upload whose check is not over: the same whether it waits
/// or is withheld, and whatever was found.
pub(crate) fn being_checked() -> AppError {
    AppError::precondition("ASSET_BEING_CHECKED", "the upload is being checked and cannot be used yet")
}

/// Records that `holder` uses the asset and who it shows it to. Attaching the
/// same holder again changes nothing but that. Fails with `ASSET_NOT_FOUND`
/// when the asset does not exist or was deleted, and with
/// `ASSET_BEING_CHECKED` when it is withheld and `holder` did not use it
/// before, or when an upload sent to chosen people is opened to others before
/// it was screened.
pub async fn attach<'a, A>(db: A, asset_id: Uuid, holder: &str, shown: Shown) -> AppResult<()>
where
    A: Acquire<'a, Database = Postgres>,
{
    hold(db, asset_id, holder, shown, false).await
}

/// Records that `holder` keeps the files of the asset without showing them to
/// anyone: the evidence of a case, a file that was replaced. Works for a
/// withheld asset too; otherwise like [`attach`].
pub async fn keep<'a, A>(db: A, asset_id: Uuid, holder: &str) -> AppResult<()>
where
    A: Acquire<'a, Database = Postgres>,
{
    hold(db, asset_id, holder, Shown::CHOSEN, true).await
}

async fn hold<'a, A>(db: A, asset_id: Uuid, holder: &str, shown: Shown, only_keeps: bool) -> AppResult<()>
where
    A: Acquire<'a, Database = Postgres>,
{
    check_holder(holder)?;
    let mut tx = db.begin().await?;
    let asset: Option<(bool, bool)> = sqlx::query_as(
        "SELECT status IN (3, 5) AND screening_since IS NOT NULL, held_at IS NOT NULL FROM media_assets
         WHERE id = $1 AND deleted_at IS NULL FOR UPDATE",
    )
    .bind(asset_id)
    .fetch_optional(&mut *tx)
    .await?;
    let (unscreened, withheld) = asset.or_not_found("ASSET_NOT_FOUND", "asset not found")?;
    if unscreened && shown.open {
        return Err(being_checked());
    }
    let added = sqlx::query(
        "INSERT INTO media_asset_holders (asset_id, holder, open, unnamed) VALUES ($1, $2, $3, $4)
         ON CONFLICT (asset_id, holder) DO NOTHING",
    )
    .bind(asset_id)
    .bind(holder)
    .bind(shown.open)
    .bind(shown.unnamed)
    .execute(&mut *tx)
    .await?
    .rows_affected()
        == 1;
    if added && withheld && !only_keeps {
        return Err(being_checked());
    }
    if added {
        sqlx::query("UPDATE media_assets SET holder_count = holder_count + 1, detached_at = NULL WHERE id = $1")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
    } else {
        sqlx::query("UPDATE media_asset_holders SET open = $3, unnamed = $4 WHERE asset_id = $1 AND holder = $2")
            .bind(asset_id)
            .bind(holder)
            .bind(shown.open)
            .bind(shown.unnamed)
            .execute(&mut *tx)
            .await?;
    }
    screening::settle(&mut tx, asset_id).await?;
    tx.commit().await?;
    Ok(())
}

/// Records that everything `holder` holds is now shown to `shown`: call it
/// where the visibility of the holding thing changes, on that transaction.
/// Fails with `ASSET_BEING_CHECKED` where an upload was not screened yet, like
/// [`attach`]; what is withheld stays so whoever it is shown to.
pub async fn set_shown(conn: &mut PgConnection, holder: &str, shown: Shown) -> AppResult<()> {
    // The assets first and in ID order, like every other statement here.
    let changed: Vec<(Uuid, bool)> = sqlx::query_as(
        "SELECT id, status IN (3, 5) AND screening_since IS NOT NULL FROM media_assets
         WHERE id IN (SELECT asset_id FROM media_asset_holders
                      WHERE holder = $1 AND (open IS DISTINCT FROM $2 OR unnamed <> $3))
         ORDER BY id FOR UPDATE",
    )
    .bind(holder)
    .bind(shown.open)
    .bind(shown.unnamed)
    .fetch_all(&mut *conn)
    .await?;
    let unscreened = changed.iter().any(|(_, unscreened)| *unscreened);
    if unscreened && shown.open {
        return Err(being_checked());
    }
    sqlx::query("UPDATE media_asset_holders SET open = $2, unnamed = $3 WHERE holder = $1")
        .bind(holder)
        .bind(shown.open)
        .bind(shown.unnamed)
        .execute(&mut *conn)
        .await?;
    for (asset_id, _) in changed {
        screening::settle(&mut *conn, asset_id).await?;
    }
    Ok(())
}

/// Records that `holder` no longer uses the asset. Does nothing when it did
/// not. When this was the last holder the asset becomes collectable (after
/// the unattached lifetime).
pub async fn detach<'e, E: PgExecutor<'e>>(executor: E, asset_id: Uuid, holder: &str) -> AppResult<()> {
    sqlx::query(
        "WITH asset AS (
             SELECT id FROM media_assets WHERE id = $1 FOR UPDATE
         ), released AS (
             DELETE FROM media_asset_holders WHERE asset_id IN (SELECT id FROM asset) AND holder = $2
             RETURNING asset_id
         )
         UPDATE media_assets
         SET holder_count = GREATEST(holder_count - 1, 0),
             detached_at = CASE WHEN holder_count <= 1 THEN now() ELSE detached_at END
         WHERE id IN (SELECT asset_id FROM released)",
    )
    .bind(asset_id)
    .bind(holder)
    .execute(executor)
    .await?;
    Ok(())
}

/// Releases every asset `holder` uses, for when the holding thing itself is
/// deleted. Returns how many assets it held.
pub async fn detach_holder<'e, E: PgExecutor<'e>>(executor: E, holder: &str) -> AppResult<u64> {
    // Assets are locked in ID order, so two bulk releases that overlap
    // cannot wait on each other in a circle.
    let released: i64 = sqlx::query_scalar(
        "WITH asset AS (
             SELECT id FROM media_assets
             WHERE id IN (SELECT asset_id FROM media_asset_holders WHERE holder = $1)
             ORDER BY id FOR UPDATE
         ), released AS (
             DELETE FROM media_asset_holders WHERE holder = $1 AND asset_id IN (SELECT id FROM asset)
             RETURNING asset_id
         ), counted AS (
             UPDATE media_assets
             SET holder_count = GREATEST(holder_count - 1, 0),
                 detached_at = CASE WHEN holder_count <= 1 THEN now() ELSE detached_at END
             WHERE id IN (SELECT asset_id FROM released)
         )
         SELECT count(*) FROM released",
    )
    .bind(holder)
    .fetch_one(executor)
    .await?;
    Ok(released as u64)
}

/// Whether anything holds the asset right now. `false` for assets that do
/// not exist.
pub async fn is_attached(core: &Core, asset_id: Uuid) -> AppResult<bool> {
    let attached: Option<bool> =
        sqlx::query_scalar("SELECT holder_count > 0 FROM media_assets WHERE id = $1 AND deleted_at IS NULL")
            .bind(asset_id)
            .fetch_optional(&core.db)
            .await?;
    Ok(attached.unwrap_or(false))
}
