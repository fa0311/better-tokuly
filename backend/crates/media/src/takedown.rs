//! The uploads of content a moderator took down, while the takedown can still
//! be reversed (`tokuly_core::takedown`).
//!
//! Nothing about who shows an upload is copied for that: the holders of the
//! content stay where they are, marked with the takedown
//! (`media_asset_holders.taken_down_by`), and only keep the files. Their domain
//! deletes the content and lets go of them as always, which leaves the marked
//! ones alone (`crate::holders`). A holder of the takedown's own keeps the files
//! as well; it has the mark where the upload itself was taken down, or was
//! deleted by force by the domain of the content ([`crate::lifecycle::delete`]).
//!
//! Whether a takedown withholds an upload follows from these rows alone
//! ([`withholder`]), and is looked at again whenever one begins or ends
//! ([`settle`]). A takedown ends in one of two ways: reversed, the marked holders
//! show the upload again, to whom, until when and how they did ([`put_back`]);
//! past appeal, they are gone and what it withheld is deleted ([`expunge`]).
//! Where the files are then is not decided here but from the row of the upload
//! (`crate::screening::placement`), as after every other change.
//!
//! What let go of an upload while the upload itself was taken down (a message
//! that was unsent) has no holder any more, and gets none back.
use sqlx::PgConnection;
use tokuly_core::{prelude::*, takedown::HandedOver};

use crate::{holders, lifecycle, screening};

/// What the holders of takedowns start with.
const PREFIX: &str = "admin:takedown:";

/// The holder string of a takedown.
pub fn holder(action_id: Uuid) -> String {
    format!("{PREFIX}{action_id}")
}

/// Keeps the assets that `used_by` hold, and `upload` itself where that is what
/// was taken down, on the transaction that decides the takedown.
pub async fn keep(conn: &mut PgConnection, action_id: Uuid, used_by: &[String], upload: Option<Uuid>) -> AppResult<()> {
    // In ID order, like every other statement that takes several.
    let assets: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM media_assets
         WHERE deleted_at IS NULL
           AND (id = $2 OR id IN (SELECT asset_id FROM media_asset_holders WHERE holder = ANY($1)))
         ORDER BY id FOR UPDATE",
    )
    .bind(used_by)
    .bind(upload)
    .fetch_all(&mut *conn)
    .await?;
    sqlx::query(
        "UPDATE media_asset_holders SET keeps = true, taken_down_by = $1
         WHERE asset_id = ANY($2) AND holder = ANY($3) AND NOT keeps",
    )
    .bind(action_id)
    .bind(&assets)
    .bind(used_by)
    .execute(&mut *conn)
    .await?;
    for asset_id in assets {
        holders::keep(&mut *conn, asset_id, &holder(action_id)).await?;
        if upload == Some(asset_id) {
            mark_itself(&mut *conn, asset_id, action_id).await?;
        }
        settle(&mut *conn, asset_id).await?;
    }
    Ok(())
}

/// The takedown is about the upload itself, whatever shows it.
async fn mark_itself(conn: &mut PgConnection, asset_id: Uuid, action_id: Uuid) -> AppResult<()> {
    sqlx::query("UPDATE media_asset_holders SET taken_down_by = $2 WHERE asset_id = $1 AND holder = $3")
        .bind(asset_id)
        .bind(action_id)
        .bind(holder(action_id))
        .execute(conn)
        .await?;
    Ok(())
}

/// The takedown that withholds the asset, by who holds it now: one of the upload
/// itself does; one of content that showed it does while nothing else shows it.
async fn withholder(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<Option<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT substr(h.holder, length($2) + 1)::uuid FROM media_asset_holders h
         WHERE h.asset_id = $1 AND h.holder LIKE $2 || '%'
           AND (h.taken_down_by IS NOT NULL
                OR NOT EXISTS (SELECT 1 FROM media_asset_holders s WHERE s.asset_id = $1 AND NOT s.keeps))
         ORDER BY h.taken_down_by IS NULL, h.holder LIMIT 1",
    )
    .bind(asset_id)
    .bind(PREFIX)
    .fetch_optional(conn)
    .await?)
}

/// Has the asset withheld by the takedown that [`withholder`] names, or by none.
/// Returns whether it is given back. The caller has it locked.
async fn settle(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<bool> {
    let before = withheld_by(&mut *conn, asset_id).await?;
    let now = withholder(&mut *conn, asset_id).await?;
    if before == now {
        return Ok(false);
    }
    sqlx::query(
        "UPDATE media_assets SET taken_down_by = $2,
             held_before_takedown = CASE WHEN taken_down_by IS NULL THEN held_at IS NOT NULL ELSE held_before_takedown END
         WHERE id = $1",
    )
    .bind(asset_id)
    .bind(now)
    .execute(&mut *conn)
    .await?;
    if now.is_some() {
        if before.is_none() {
            screening::set_held(&mut *conn, asset_id, true).await?;
        }
        return Ok(false);
    }
    if waits_for_decision(&mut *conn, asset_id).await? {
        return Ok(false);
    }
    screening::set_held(&mut *conn, asset_id, false).await?;
    // What was found in it meanwhile counts now.
    screening::settle(conn, asset_id, None).await?;
    Ok(true)
}

/// Withholds the asset, which its domain deletes by force, where a takedown
/// keeps it. `false` when none does, and then whoever deletes it goes on.
pub(crate) async fn withhold_kept(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<bool> {
    let keeper: Option<Uuid> = sqlx::query_scalar(
        "SELECT substr(h.holder, length($2) + 1)::uuid
         FROM media_assets a JOIN media_asset_holders h ON h.asset_id = a.id
         WHERE a.id = $1 AND a.deleted_at IS NULL AND h.holder LIKE $2 || '%'
         ORDER BY h.taken_down_by IS NULL, h.holder LIMIT 1 FOR UPDATE OF a",
    )
    .bind(asset_id)
    .bind(PREFIX)
    .fetch_optional(&mut *conn)
    .await?;
    let Some(action_id) = keeper else { return Ok(false) };
    mark_itself(&mut *conn, asset_id, action_id).await?;
    settle(conn, asset_id).await?;
    Ok(true)
}

/// The takedown that withholds the asset, as its row says.
async fn withheld_by(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<Option<Uuid>> {
    Ok(sqlx::query_scalar("SELECT taken_down_by FROM media_assets WHERE id = $1 FOR UPDATE")
        .bind(asset_id)
        .fetch_optional(conn)
        .await?
        .flatten())
}

/// What one takedown kept is kept by another from now on (`tokuly_core::takedown`,
/// "Taken down apart" and "Taken down twice"), and so are its uploads. Nobody
/// sees them in between.
pub async fn hand_over(conn: &mut PgConnection, handed: &HandedOver) -> AppResult<()> {
    let HandedOver { from, to, holders, same, .. } = handed;
    let assets: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM media_assets
         WHERE id IN (SELECT asset_id FROM media_asset_holders WHERE holder = $1)
           AND ($3 OR id IN (SELECT asset_id FROM media_asset_holders WHERE holder = ANY($2)))
         ORDER BY id FOR UPDATE",
    )
    .bind(holder(*from))
    .bind(holders)
    .bind(same)
    .fetch_all(&mut *conn)
    .await?;
    for asset_id in assets {
        holders::keep(&mut *conn, asset_id, &holder(*to)).await?;
        // Of the same content, also that it is about the upload itself.
        sqlx::query(
            "UPDATE media_asset_holders h SET taken_down_by = $3
             WHERE h.asset_id = $1
               AND (h.taken_down_by = $2 AND h.holder <> $5 AND ($7 OR h.holder = ANY($4))
                    OR $7 AND h.holder = $6
                       AND EXISTS (SELECT 1 FROM media_asset_holders f
                                   WHERE f.asset_id = $1 AND f.holder = $5 AND f.taken_down_by IS NOT NULL))",
        )
        .bind(asset_id)
        .bind(from)
        .bind(to)
        .bind(holders)
        .bind(holder(*from))
        .bind(holder(*to))
        .bind(same)
        .execute(&mut *conn)
        .await?;
        // Something else that `from` took may show it too.
        let shared: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM media_asset_holders WHERE asset_id = $1 AND taken_down_by = $2 AND holder <> $3)",
        )
        .bind(asset_id)
        .bind(from)
        .bind(holder(*from))
        .fetch_one(&mut *conn)
        .await?;
        if !shared {
            forget(&mut *conn, asset_id, *from).await?;
        }
        settle(&mut *conn, asset_id).await?;
    }
    // What `from` had not marked: it was reversed and shows them again, or has only just begun.
    keep(conn, *to, holders, None).await
}

async fn kept_by(core: &Core, action_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar("SELECT asset_id FROM media_asset_holders WHERE holder = $1 ORDER BY asset_id")
        .bind(holder(action_id))
        .fetch_all(&core.db)
        .await?)
}

/// `admin.content.restored`: whatever used the assets uses them again as
/// before, and they are shown where nothing else withholds them; what was over
/// meanwhile stays over.
///
/// `upload` is the asset that was itself taken down: that decided what
/// screening asked about it.
pub(crate) async fn put_back(core: &Core, action_id: Uuid, upload: Option<Uuid>) -> AppResult<()> {
    for asset_id in kept_by(core, action_id).await? {
        let mut tx = core.db.begin().await?;
        sqlx::query("SELECT 1 FROM media_assets WHERE id = $1 FOR UPDATE").bind(asset_id).execute(&mut *tx).await?;
        sqlx::query(
            "UPDATE media_asset_holders SET keeps = false, taken_down_by = NULL
             WHERE asset_id = $1 AND taken_down_by = $2 AND holder <> $3 AND (ends_at IS NULL OR ends_at > now())",
        )
        .bind(asset_id)
        .bind(action_id)
        .bind(holder(action_id))
        .execute(&mut *tx)
        .await?;
        // The rows its domain puts back may be older than its addresses.
        sqlx::query("UPDATE media_assets SET strays_at = now() WHERE id = $1 AND place <> ''")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
        forget(&mut tx, asset_id, action_id).await?;
        // Something else that showed it may have let go of it meanwhile.
        holders::end_withdrawal(&mut tx, &[asset_id]).await?;
        let back = settle(&mut tx, asset_id).await?;
        tx.commit().await?;
        // Back where its URLs point; the event does it again if this fails.
        screening::placement::place(core, asset_id).await?;
        screening::publish_now(core, asset_id, back).await?;
    }
    match upload {
        Some(asset_id) => screening::release(core, asset_id).await,
        None => Ok(()),
    }
}

/// Whether the asset was withheld before the takedown already, until a
/// moderator decides its case, and nobody has.
async fn waits_for_decision(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM media_assets a JOIN media_screenings s ON s.asset_id = a.id
                        WHERE a.id = $1 AND a.held_before_takedown
                          AND s.case_opened_at IS NOT NULL AND s.decided_at IS NULL)",
    )
    .bind(asset_id)
    .fetch_one(conn)
    .await?)
}

/// `admin.content.expunged`: what the takedown withheld is deleted, whatever
/// still refers to it, and the rest is let go of.
///
/// `upload` is the asset that was itself taken down: it goes for good, also
/// while the takedown of content that showed it can still be reversed.
pub(crate) async fn expunge(core: &Core, action_id: Uuid, upload: Option<Uuid>) -> AppResult<()> {
    for asset_id in kept_by(core, action_id).await? {
        let mut tx = core.db.begin().await?;
        let withheld = withheld_by(&mut tx, asset_id).await? == Some(action_id);
        let over = if upload == Some(asset_id) {
            forget_every(&mut tx, asset_id).await?;
            true
        } else {
            forget(&mut tx, asset_id, action_id).await?;
            // Not deleted while another takedown that it was in can be reversed.
            withheld && withholder(&mut tx, asset_id).await?.is_none()
        };
        if over {
            // It stays withheld until it is gone, a line further down.
            sqlx::query("UPDATE media_assets SET taken_down_by = NULL WHERE id = $1")
                .bind(asset_id)
                .execute(&mut *tx)
                .await?;
        } else {
            settle(&mut tx, asset_id).await?;
        }
        tx.commit().await?;
        if over {
            lifecycle::delete(core, asset_id, None).await?;
        }
    }
    Ok(())
}

/// Drops what the takedown still has of the asset: the holders it marked, and its own.
async fn forget(conn: &mut PgConnection, asset_id: Uuid, action_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM media_asset_holders WHERE asset_id = $1 AND (taken_down_by = $2 OR holder = $3)")
        .bind(asset_id)
        .bind(action_id)
        .bind(holder(action_id))
        .execute(&mut *conn)
        .await?;
    recount(conn, asset_id).await
}

/// Drops what every takedown still has of the asset.
async fn forget_every(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM media_asset_holders WHERE asset_id = $1 AND (taken_down_by IS NOT NULL OR holder LIKE $2 || '%')",
    )
    .bind(asset_id)
    .bind(PREFIX)
    .execute(&mut *conn)
    .await?;
    recount(conn, asset_id).await
}

async fn recount(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE media_assets a SET holder_count = c.count, detached_at = CASE WHEN c.count = 0 THEN now() END
         FROM (SELECT count(*)::int AS count FROM media_asset_holders WHERE asset_id = $1) c WHERE a.id = $1",
    )
    .bind(asset_id)
    .execute(conn)
    .await?;
    Ok(())
}

/// Lets go of the assets of an erased account: nobody appeals for them any more.
/// They stay withheld until they go.
pub(crate) async fn let_go_of(core: &Core, owner_id: Uuid) -> AppResult<()> {
    let kept: Vec<Uuid> = sqlx::query_scalar(
        "SELECT DISTINCT a.id FROM media_assets a JOIN media_asset_holders h ON h.asset_id = a.id
         WHERE a.owner_id = $1 AND h.holder LIKE $2 || '%' ORDER BY a.id",
    )
    .bind(owner_id)
    .bind(PREFIX)
    .fetch_all(&core.db)
    .await?;
    for asset_id in kept {
        let mut tx = core.db.begin().await?;
        sqlx::query("SELECT 1 FROM media_assets WHERE id = $1 FOR UPDATE").bind(asset_id).execute(&mut *tx).await?;
        forget_every(&mut tx, asset_id).await?;
        tx.commit().await?;
    }
    Ok(())
}
