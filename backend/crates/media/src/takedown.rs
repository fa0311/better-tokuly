//! The uploads of content a moderator took down, while the takedown can still
//! be reversed (`tokuly_core::takedown`).
//!
//! Before any domain lets go of them, each is kept under a holder of the
//! takedown's own, so that neither the domain nor the janitor deletes it, and
//! withheld (`crate::screening::placement`) once nothing else shows it. A
//! domain that deletes one by force takes it away from everyone all the same:
//! it is withheld then, too ([`crate::lifecycle::delete`]).
//!
//! The takedown ends in one of two ways: reversed, the assets are shown again
//! by whatever showed them ([`put_back`]); past appeal, they are deleted
//! ([`expunge`]).
use sqlx::PgConnection;
use tokuly_core::prelude::*;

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
        "INSERT INTO media_takedown_holders (action_id, asset_id, holder, open, unnamed, ends_at)
         SELECT $1, asset_id, holder, open, unnamed, ends_at FROM media_asset_holders
         WHERE asset_id = ANY($2) AND (holder = ANY($3) OR asset_id = $4) AND NOT keeps
         ON CONFLICT DO NOTHING",
    )
    .bind(action_id)
    .bind(&assets)
    .bind(used_by)
    .bind(upload)
    .execute(&mut *conn)
    .await?;
    for asset_id in assets {
        holders::keep(&mut *conn, asset_id, &holder(action_id)).await?;
        let shown_elsewhere: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM media_asset_holders h
                            WHERE h.asset_id = $2 AND NOT h.keeps
                              AND NOT EXISTS (SELECT 1 FROM media_takedown_holders t
                                              WHERE t.action_id = $1 AND t.asset_id = $2 AND t.holder = h.holder))",
        )
        .bind(action_id)
        .bind(asset_id)
        .fetch_one(&mut *conn)
        .await?;
        if !shown_elsewhere {
            withhold(&mut *conn, asset_id, action_id).await?;
        }
    }
    Ok(())
}

/// Withholds the asset for the takedown, unless another one does already.
async fn withhold(conn: &mut PgConnection, asset_id: Uuid, action_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE media_assets SET taken_down_by = $2, held_before_takedown = held_at IS NOT NULL
         WHERE id = $1 AND taken_down_by IS NULL",
    )
    .bind(asset_id)
    .bind(action_id)
    .execute(&mut *conn)
    .await?;
    screening::set_held(conn, asset_id, true).await
}

/// Withholds the asset where a takedown keeps it. `false` when none does, and
/// then whoever deletes it by force goes on.
pub(crate) async fn withhold_kept(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<bool> {
    let Some(action_id) = keeper(conn, asset_id).await? else { return Ok(false) };
    withhold(conn, asset_id, action_id).await?;
    Ok(true)
}

/// A takedown that keeps the asset.
async fn keeper(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<Option<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT substr(h.holder, length($2) + 1)::uuid
         FROM media_assets a JOIN media_asset_holders h ON h.asset_id = a.id
         WHERE a.id = $1 AND a.deleted_at IS NULL AND h.holder LIKE $2 || '%'
         ORDER BY h.holder LIMIT 1 FOR UPDATE OF a",
    )
    .bind(asset_id)
    .bind(PREFIX)
    .fetch_optional(conn)
    .await?)
}

/// Whether the takedown is the one that withholds the asset.
async fn withholds(conn: &mut PgConnection, asset_id: Uuid, action_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM media_assets WHERE id = $1 AND taken_down_by = $2)")
        .bind(asset_id)
        .bind(action_id)
        .fetch_one(conn)
        .await?)
}

/// The takedown that withholds the asset is over: `next` does from now on, or
/// none.
async fn pass_on(conn: &mut PgConnection, asset_id: Uuid, next: Option<Uuid>) -> AppResult<()> {
    sqlx::query("UPDATE media_assets SET taken_down_by = $2 WHERE id = $1")
        .bind(asset_id)
        .bind(next)
        .execute(conn)
        .await?;
    Ok(())
}

async fn kept_by(core: &Core, action_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar("SELECT asset_id FROM media_asset_holders WHERE holder = $1 ORDER BY asset_id")
        .bind(holder(action_id))
        .fetch_all(&core.db)
        .await?)
}

/// `admin.content.restored`: whatever used the assets uses them again, and
/// they are shown where nothing else withholds them, until the same end as
/// before; what was over meanwhile stays over.
///
/// `upload` is the asset that was itself taken down: that decided what
/// screening asked about it.
pub(crate) async fn put_back(core: &Core, action_id: Uuid, upload: Option<Uuid>) -> AppResult<()> {
    for asset_id in kept_by(core, action_id).await? {
        let mut tx = core.db.begin().await?;
        sqlx::query("SELECT 1 FROM media_assets WHERE id = $1 FOR UPDATE").bind(asset_id).execute(&mut *tx).await?;
        sqlx::query(
            "INSERT INTO media_asset_holders (asset_id, holder, open, unnamed, ends_at)
             SELECT asset_id, holder, open, unnamed, ends_at FROM media_takedown_holders
             WHERE action_id = $1 AND asset_id = $2 AND (ends_at IS NULL OR ends_at > now())
             ON CONFLICT DO NOTHING",
        )
        .bind(action_id)
        .bind(asset_id)
        .execute(&mut *tx)
        .await?;
        // The rows its domain puts back may be older than its addresses.
        sqlx::query("UPDATE media_assets SET strays_at = now() WHERE id = $1 AND place <> ''")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
        forget_holder(&mut tx, asset_id, action_id).await?;
        // The domain let go of it when the content was removed.
        holders::end_withdrawal(&mut tx, &[asset_id]).await?;
        let mut back = false;
        if withholds(&mut tx, asset_id, action_id).await? {
            // Another takedown keeps it, and nothing shows it but what that one took down.
            let next = if is_shown(&mut tx, asset_id).await? { None } else { keeper(&mut tx, asset_id).await? };
            pass_on(&mut tx, asset_id, next).await?;
            back = next.is_none() && !waits_for_decision(&mut tx, asset_id).await?;
        }
        if back {
            screening::set_held(&mut tx, asset_id, false).await?;
            // What was found in it meanwhile counts now.
            screening::settle(&mut tx, asset_id, None).await?;
        }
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

async fn is_shown(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM media_asset_holders WHERE asset_id = $1 AND NOT keeps)")
        .bind(asset_id)
        .fetch_one(conn)
        .await?)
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
pub(crate) async fn expunge(core: &Core, action_id: Uuid) -> AppResult<()> {
    for asset_id in kept_by(core, action_id).await? {
        let mut tx = core.db.begin().await?;
        forget_holder(&mut tx, asset_id, action_id).await?;
        let withheld = withholds(&mut tx, asset_id, action_id).await?;
        // Not deleted while another takedown of the same upload can be reversed.
        let next = if withheld { keeper(&mut tx, asset_id).await? } else { None };
        if withheld {
            pass_on(&mut tx, asset_id, next).await?;
        }
        tx.commit().await?;
        if withheld && next.is_none() {
            lifecycle::delete(core, asset_id, None).await?;
        }
    }
    Ok(())
}

async fn forget_holder(conn: &mut PgConnection, asset_id: Uuid, action_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM media_takedown_holders WHERE action_id = $1 AND asset_id = $2")
        .bind(action_id)
        .bind(asset_id)
        .execute(&mut *conn)
        .await?;
    sqlx::query("DELETE FROM media_asset_holders WHERE asset_id = $1 AND holder = $2")
        .bind(asset_id)
        .bind(holder(action_id))
        .execute(&mut *conn)
        .await?;
    sqlx::query(
        "UPDATE media_assets a SET holder_count = c.count, detached_at = CASE WHEN c.count = 0 THEN now() END
         FROM (SELECT count(*)::int AS count FROM media_asset_holders WHERE asset_id = $1) c WHERE a.id = $1",
    )
    .bind(asset_id)
    .execute(&mut *conn)
    .await?;
    Ok(())
}

/// Lets go of the assets of an erased account: nobody appeals for them any more.
pub(crate) async fn let_go_of(core: &Core, owner_id: Uuid) -> AppResult<()> {
    let kept: Vec<(Uuid, String)> = sqlx::query_as(
        "SELECT a.id, h.holder FROM media_assets a JOIN media_asset_holders h ON h.asset_id = a.id
         WHERE a.owner_id = $1 AND h.holder LIKE $2 || '%'",
    )
    .bind(owner_id)
    .bind(PREFIX)
    .fetch_all(&core.db)
    .await?;
    for (asset_id, holder) in kept {
        sqlx::query("DELETE FROM media_takedown_holders WHERE asset_id = $1").bind(asset_id).execute(&core.db).await?;
        holders::detach(&mut *core.db.acquire().await?, asset_id, &holder).await?;
    }
    Ok(())
}
