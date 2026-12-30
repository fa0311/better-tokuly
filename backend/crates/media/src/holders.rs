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
//! A holder also says who it shows the asset to ([`Shown`], which for open
//! content comes from `crate::gate`): a picture the classifier flagged is a
//! moderation case once somebody means it for people who did not choose to see
//! it, and none while it only goes to chosen ones (`crate::screening`).
//!
//! And until when it shows it ([`attach_until`]). The database keeps on the
//! asset whether everything that shows it has an end (`media_assets.timed`, by a
//! trigger on the holders). Attaching and withdrawing have its objects follow at once; when a
//! detach changes it, the sweep of the next minute does (`crate::screening::placement`).
//!
//! The same trigger sees when the last holder that showed the asset to everyone
//! is gone or narrowed, and gives it a new place (`media_assets.next_place`).
use chrono::{DateTime, Utc};
use sqlx::{Acquire, PgConnection, Postgres};
use tokuly_core::prelude::*;
use tokuly_proto::common::SubjectType;

use crate::{
    gate::{Shown, being_checked, forbidden},
    screening::{self, placement},
};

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

/// Records that `holder` uses the asset and who it shows it to. Attaching the
/// same holder again changes nothing but that. Fails with `ASSET_NOT_FOUND`
/// when the asset does not exist, was deleted or withdrawn, and with
/// `ASSET_BEING_CHECKED` when it is withheld and `holder` did not use it
/// before, or when it may not be shown openly (yet) and the gate was not asked
/// or something changed since (`crate::gate`).
pub async fn attach<'a, A>(db: A, asset_id: Uuid, holder: &str, shown: Shown) -> AppResult<()>
where
    A: Acquire<'a, Database = Postgres>,
{
    hold(db, asset_id, holder, shown, Shows::Until(None)).await
}

/// [`attach`] for content that is over at `ends_at` (`None`: it has no end).
/// The addresses that whoever shows the content hands out stop answering at
/// that moment, whether or not a job has run ([`crate::assets`], "Uploads with an end").
pub async fn attach_until<'a, A>(
    db: A,
    asset_id: Uuid,
    holder: &str,
    shown: Shown,
    ends_at: Option<DateTime<Utc>>,
) -> AppResult<()>
where
    A: Acquire<'a, Database = Postgres>,
{
    hold(db, asset_id, holder, shown, Shows::Until(ends_at)).await
}

/// [`attach_until`] for content that shows the asset to one person at a time
/// and for moments (a photo that opens once): it hands out no address but such
/// that end by themselves ([`crate::assets::refresh_attachments_until`]), also
/// while the content itself has no end.
pub async fn attach_addressed<'a, A>(
    db: A,
    asset_id: Uuid,
    holder: &str,
    shown: Shown,
    ends_at: Option<DateTime<Utc>>,
) -> AppResult<()>
where
    A: Acquire<'a, Database = Postgres>,
{
    hold(db, asset_id, holder, shown, Shows::Addressed(ends_at)).await
}

/// Records that `holder` keeps the files of the asset without showing them to
/// anyone: the evidence of a case, a file that was replaced. Works for a
/// withheld asset too; otherwise like [`attach`].
pub async fn keep<'a, A>(db: A, asset_id: Uuid, holder: &str) -> AppResult<()>
where
    A: Acquire<'a, Database = Postgres>,
{
    hold(db, asset_id, holder, Shown::CHOSEN, Shows::Nothing).await
}

/// `holder`, a report, takes an upload that was made for it, and nobody else has
/// it from now on, whoever uploaded it included: it is withdrawn
/// ([`crate::assets`], "Withdrawn assets") and goes when what it was handed to
/// lets go of it. Fails like [`keep`].
pub async fn hand_in(conn: &mut PgConnection, asset_id: Uuid, holder: &str) -> AppResult<()> {
    keep(&mut *conn, asset_id, holder).await?;
    withdraw(conn, &[holder.to_owned()]).await
}

/// An asset that was made for a report, and that nothing ever showed, is
/// withdrawn like one that was handed in ([`hand_in`]), now that it is there.
pub(crate) async fn withdraw_kept(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT 1 FROM media_assets WHERE id = $1 FOR UPDATE").bind(asset_id).execute(&mut *conn).await?;
    withdraw_unshown(conn, &[asset_id]).await
}

/// The content behind each of `holders` was deleted and its domain keeps it for
/// a while, for reports: from now on they only keep the files, until
/// [`detach_holder`]. An asset that no other holder shows is withdrawn with it
/// ([`crate::assets`], "Withdrawn assets").
pub async fn withdraw(conn: &mut PgConnection, holders: &[String]) -> AppResult<()> {
    let assets = lock_held_by(&mut *conn, holders).await?;
    if assets.is_empty() {
        return Ok(());
    }
    sqlx::query("UPDATE media_asset_holders SET keeps = true WHERE holder = ANY($1)")
        .bind(holders)
        .execute(&mut *conn)
        .await?;
    withdraw_unshown(conn, &assets).await
}

/// The other way round: the content behind each of `holders` is there again,
/// because the takedown that removed it was reversed. (Those that the takedown
/// itself has marked come back with [`crate::takedown::put_back`].)
pub async fn show_again(conn: &mut PgConnection, holders: &[String]) -> AppResult<()> {
    let assets = lock_held_by(&mut *conn, holders).await?;
    sqlx::query(
        "UPDATE media_asset_holders SET keeps = false WHERE holder = ANY($1) AND keeps AND taken_down_by IS NULL",
    )
    .bind(holders)
    .execute(&mut *conn)
    .await?;
    end_withdrawal(conn, &assets).await
}

/// Those of `assets` that something shows after all are at their address again.
/// The caller has them locked.
pub(crate) async fn end_withdrawal(conn: &mut PgConnection, assets: &[Uuid]) -> AppResult<()> {
    let back: Vec<Uuid> = sqlx::query_scalar(
        "UPDATE media_assets a SET withdrawn_at = NULL
         WHERE id = ANY($1) AND withdrawn_at IS NOT NULL AND deleted_at IS NULL
           AND EXISTS (SELECT 1 FROM media_asset_holders h WHERE h.asset_id = a.id AND NOT h.keeps)
         RETURNING id",
    )
    .bind(assets)
    .fetch_all(&mut *conn)
    .await?;
    for asset_id in &back {
        // What was found in it meanwhile counts now.
        screening::settle(&mut *conn, *asset_id, None).await?;
    }
    placement::follow(conn, &back).await
}

/// Withdraws those of `assets` that nothing shows (any more). The caller has
/// them locked since before the statement that let go of them.
async fn withdraw_unshown(conn: &mut PgConnection, assets: &[Uuid]) -> AppResult<()> {
    if assets.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "UPDATE media_assets a SET withdrawn_at = now()
         WHERE id = ANY($1) AND withdrawn_at IS NULL AND deleted_at IS NULL
           AND NOT EXISTS (SELECT 1 FROM media_asset_holders h WHERE h.asset_id = a.id AND NOT h.keeps)",
    )
    .bind(assets)
    .execute(&mut *conn)
    .await?;
    // Also of those that only content with an end shows from now on.
    placement::follow(conn, assets).await
}

/// `holder` shows exactly `assets` from now on: a new picture in the place of
/// the old one, or the same again. What it showed before and does not any more
/// is let go of as by [`detach`].
pub async fn replace(conn: &mut PgConnection, holder: &str, assets: &[Uuid], shown: Shown) -> AppResult<()> {
    // All of them at once and in ID order, like every other statement here.
    sqlx::query(
        "SELECT 1 FROM media_assets
         WHERE id = ANY($2) OR id IN (SELECT asset_id FROM media_asset_holders WHERE holder = $1)
         ORDER BY id FOR UPDATE",
    )
    .bind(holder)
    .bind(assets)
    .execute(&mut *conn)
    .await?;
    for asset_id in assets {
        attach(&mut *conn, *asset_id, holder, shown).await?;
    }
    let before: Vec<Uuid> =
        sqlx::query_scalar("SELECT asset_id FROM media_asset_holders WHERE holder = $1 AND asset_id <> ALL($2)")
            .bind(holder)
            .bind(assets)
            .fetch_all(&mut *conn)
            .await?;
    for asset_id in before {
        detach(&mut *conn, asset_id, holder).await?;
    }
    Ok(())
}

/// Has `holder` keep every upload that this content shows now, or that its
/// domain still keeps of it ([`crate::shown`]): what a report or a case is
/// about. Returns how many there were.
pub async fn keep_shown_by(
    conn: &mut PgConnection,
    subject_type: SubjectType,
    subject_id: Uuid,
    holder: &str,
) -> AppResult<usize> {
    let shown_as = crate::shown::holders_showing(subject_type, subject_id);
    let assets = lock_held_by(&mut *conn, &shown_as).await?;
    let mut kept = 0;
    for asset_id in assets {
        match keep(&mut *conn, asset_id, holder).await {
            Ok(()) => kept += 1,
            // Taken down.
            Err(error) if error.is_not_found() => {}
            Err(error) => return Err(error),
        }
    }
    Ok(kept)
}

/// What `from` shows of the asset is shown by `to` from now on, to the same
/// people. Does nothing when `from` does not hold it.
pub async fn move_to(conn: &mut PgConnection, asset_id: Uuid, from: &str, to: &str) -> AppResult<()> {
    check_holder(to)?;
    sqlx::query("SELECT 1 FROM media_assets WHERE id = $1 FOR UPDATE").bind(asset_id).execute(&mut *conn).await?;
    sqlx::query("UPDATE media_asset_holders SET holder = $3 WHERE asset_id = $1 AND holder = $2")
        .bind(asset_id)
        .bind(from)
        .bind(to)
        .execute(&mut *conn)
        .await?;
    Ok(())
}

/// What `from` holds is kept by `to` from now on, without a moment in between
/// in which nothing does.
pub async fn hand_over(conn: &mut PgConnection, from: &str, to: &str) -> AppResult<()> {
    check_holder(to)?;
    let assets = lock_held_by(&mut *conn, &[from.to_owned()]).await?;
    if assets.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "INSERT INTO media_asset_holders (asset_id, holder, open, unnamed, keeps)
         SELECT asset_id, $2, open, unnamed, true FROM media_asset_holders WHERE holder = $1
         ON CONFLICT (asset_id, holder) DO NOTHING",
    )
    .bind(from)
    .bind(to)
    .execute(&mut *conn)
    .await?;
    sqlx::query("DELETE FROM media_asset_holders WHERE holder = $1").bind(from).execute(&mut *conn).await?;
    sqlx::query(
        "UPDATE media_assets a SET holder_count = (SELECT count(*) FROM media_asset_holders h WHERE h.asset_id = a.id)
         WHERE id = ANY($1)",
    )
    .bind(&assets)
    .execute(&mut *conn)
    .await?;
    Ok(())
}

/// Locks what any of `holders` holds, in ID order like every other statement here.
async fn lock_held_by(conn: &mut PgConnection, holders: &[String]) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT id FROM media_assets
         WHERE id IN (SELECT asset_id FROM media_asset_holders WHERE holder = ANY($1))
         ORDER BY id FOR UPDATE",
    )
    .bind(holders)
    .fetch_all(conn)
    .await?)
}

/// What a holder does with the asset.
#[derive(Debug, Clone, Copy)]
enum Shows {
    /// It only keeps the files.
    Nothing,
    /// Until then; `None`: until it lets go.
    Until(Option<DateTime<Utc>>),
    /// The same, at addresses that each have an end.
    Addressed(Option<DateTime<Utc>>),
}

async fn hold<'a, A>(db: A, asset_id: Uuid, holder: &str, shown: Shown, shows: Shows) -> AppResult<()>
where
    A: Acquire<'a, Database = Postgres>,
{
    check_holder(holder)?;
    let (only_keeps, addressed, ends_at) = match shows {
        Shows::Nothing => (true, false, None),
        Shows::Until(ends_at) => (false, false, ends_at),
        Shows::Addressed(ends_at) => (false, true, ends_at),
    };
    let mut tx = db.begin().await?;
    let asset: Option<(bool, bool)> = sqlx::query_as(
        "SELECT status IN (3, 5) AND screening_since IS NOT NULL, held_at IS NOT NULL FROM media_assets
         WHERE id = $1 AND deleted_at IS NULL AND ($2 OR (withdrawn_at IS NULL AND taken_down_by IS NULL)) FOR UPDATE",
    )
    .bind(asset_id)
    .bind(only_keeps)
    .fetch_optional(&mut *tx)
    .await?;
    let (unscreened, withheld) = asset.or_not_found("ASSET_NOT_FOUND", "asset not found")?;
    let shown = shown.audience();
    if shown.open && (unscreened || forbidden(&mut tx, &[asset_id]).await?) {
        return Err(being_checked());
    }
    let added = sqlx::query(
        "INSERT INTO media_asset_holders (asset_id, holder, open, unnamed, keeps, ends_at, addressed)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (asset_id, holder) DO NOTHING",
    )
    .bind(asset_id)
    .bind(holder)
    .bind(shown.open)
    .bind(shown.unnamed)
    .bind(only_keeps)
    .bind(ends_at)
    .bind(addressed)
    .execute(&mut *tx)
    .await?
    .rows_affected()
        == 1;
    if added && withheld && !only_keeps {
        return Err(being_checked());
    }
    if shown.unnamed {
        screening::shown_unnamed(&mut tx, &[asset_id]).await?;
    }
    if added {
        sqlx::query("UPDATE media_assets SET holder_count = holder_count + 1, detached_at = NULL WHERE id = $1")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
    } else if only_keeps {
        // To whom, until when and how it showed the asset is not touched: it may show it again.
        sqlx::query("UPDATE media_asset_holders SET keeps = true WHERE asset_id = $1 AND holder = $2")
            .bind(asset_id)
            .bind(holder)
            .execute(&mut *tx)
            .await?;
    } else {
        sqlx::query(
            "UPDATE media_asset_holders
             SET open = $3, unnamed = $4, keeps = false, ends_at = $5, addressed = $6, taken_down_by = NULL
             WHERE asset_id = $1 AND holder = $2",
        )
        .bind(asset_id)
        .bind(holder)
        .bind(shown.open)
        .bind(shown.unnamed)
        .bind(ends_at)
        .bind(addressed)
        .execute(&mut *tx)
        .await?;
    }
    if !only_keeps {
        // Whoever read its addresses before it was moved, and stores them only now, has them put right.
        sqlx::query("UPDATE media_assets SET strays_at = now() WHERE id = $1 AND place <> ''")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
    }
    screening::settle(&mut tx, asset_id, None).await?;
    placement::follow(&mut tx, &[asset_id]).await?;
    tx.commit().await?;
    Ok(())
}

/// Records that everything `holder` holds is now shown to `shown`: call it
/// where the visibility of the holding thing changes, on that transaction.
/// Fails with `ASSET_BEING_CHECKED` like [`attach`]
/// ([`crate::assets::admit_held_by`] is asked before); what is withheld stays so whoever it is shown to.
pub async fn set_shown(conn: &mut PgConnection, holder: &str, shown: Shown) -> AppResult<()> {
    let shown = shown.audience();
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
    if shown.open {
        let ids: Vec<Uuid> = changed.iter().map(|(id, _)| *id).collect();
        if changed.iter().any(|(_, unscreened)| *unscreened) || forbidden(&mut *conn, &ids).await? {
            return Err(being_checked());
        }
    }
    sqlx::query("UPDATE media_asset_holders SET open = $2, unnamed = $3 WHERE holder = $1")
        .bind(holder)
        .bind(shown.open)
        .bind(shown.unnamed)
        .execute(&mut *conn)
        .await?;
    if shown.unnamed {
        let ids: Vec<Uuid> = changed.iter().map(|(id, _)| *id).collect();
        screening::shown_unnamed(&mut *conn, &ids).await?;
    }
    for (asset_id, _) in &changed {
        screening::settle(&mut *conn, *asset_id, None).await?;
    }
    // Narrowed, it leaves the addresses everyone had ([`crate::assets`], "Narrowed assets").
    let changed: Vec<Uuid> = changed.into_iter().map(|(asset_id, _)| asset_id).collect();
    placement::follow(conn, &changed).await
}

/// `holder` does not use the asset any more, and what it showed is over: the
/// message was deleted, the picture replaced. An asset that nothing else shows
/// is withdrawn ([`crate::assets`], "Withdrawn assets"): it leaves its address
/// even if a case still keeps it, and is deleted as soon as nothing does.
/// Does nothing when `holder` did not hold it.
///
/// This is what letting go means unless a domain says otherwise. The one
/// exception has a name of its own, [`release`].
pub async fn detach(conn: &mut PgConnection, asset_id: Uuid, holder: &str) -> AppResult<()> {
    let shown = let_go(&mut *conn, Some(asset_id), &[holder.to_owned()]).await?.shown;
    withdraw_unshown(conn, &shown).await
}

/// [`detach`] for every asset `holder` uses, for when the holding thing itself
/// is deleted. Returns how many assets it held.
pub async fn detach_holder(conn: &mut PgConnection, holder: &str) -> AppResult<u64> {
    detach_holders(conn, &[holder.to_owned()]).await
}

/// [`detach_holder`] for many at once.
pub async fn detach_holders(conn: &mut PgConnection, holders: &[String]) -> AppResult<u64> {
    let gone = let_go(&mut *conn, None, holders).await?;
    withdraw_unshown(conn, &gone.shown).await?;
    Ok(gone.holds)
}

/// `holder` does not use the asset any more, and its owner may use it again
/// right away: a picture taken out of a draft. Nobody but the owner can have
/// seen it there. It stays usable for the lifetime of an unused upload.
pub async fn release(conn: &mut PgConnection, asset_id: Uuid, holder: &str) -> AppResult<()> {
    let_go(&mut *conn, Some(asset_id), &[holder.to_owned()]).await?;
    placement::follow(conn, &[asset_id]).await
}

struct LetGo {
    holds: u64,
    /// What was shown by one of the holders, not only kept.
    shown: Vec<Uuid>,
}

/// Drops the holds of `holders`, on one asset or on all of theirs. An asset
/// without any becomes collectable (after the unattached lifetime). Those of
/// content that was taken down stay until that is final (`crate::takedown`).
async fn let_go(conn: &mut PgConnection, only: Option<Uuid>, holders: &[String]) -> AppResult<LetGo> {
    // Assets are locked in ID order, so two bulk releases that overlap
    // cannot wait on each other in a circle.
    let released: Vec<(Uuid, bool)> = sqlx::query_as(
        "WITH asset AS (
             SELECT id FROM media_assets
             WHERE id IN (SELECT asset_id FROM media_asset_holders
                          WHERE holder = ANY($1) AND ($2::uuid IS NULL OR asset_id = $2) AND taken_down_by IS NULL)
             ORDER BY id FOR UPDATE
         ), released AS (
             DELETE FROM media_asset_holders
             WHERE holder = ANY($1) AND asset_id IN (SELECT id FROM asset) AND taken_down_by IS NULL
             RETURNING asset_id, keeps
         ), counted AS (
             UPDATE media_assets a
             SET holder_count = GREATEST(a.holder_count - r.holds, 0),
                 detached_at = CASE WHEN a.holder_count <= r.holds THEN now() ELSE a.detached_at END
             FROM (SELECT asset_id, count(*)::int AS holds FROM released GROUP BY asset_id) r
             WHERE a.id = r.asset_id
         )
         SELECT asset_id, keeps FROM released",
    )
    .bind(holders)
    .bind(only)
    .fetch_all(conn)
    .await?;
    let shown = released.iter().filter(|(_, keeps)| !keeps).map(|(asset_id, _)| *asset_id).collect();
    Ok(LetGo { holds: released.len() as u64, shown })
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
