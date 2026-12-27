//! Between whom a picture was sent without a name: what site moderation asks
//! when screening opens a case about it. Neither the one who sent it nor the
//! one who got it may learn from the case who the other is.
//!
//! Written down when the picture is sent, since the question or the response
//! may be deleted before screening looks at it. What no case was asked about
//! goes with the picture.
use sqlx::PgConnection;
use tokuly_core::prelude::*;

/// `item_id` (a question, a prompt response) shows `asset_id` to `people`
/// without saying who sent it.
pub(crate) async fn keep(
    conn: &mut PgConnection,
    asset_id: Uuid,
    item_id: Uuid,
    people: [Option<Uuid>; 2],
) -> AppResult<()> {
    let people: Vec<Uuid> = people.into_iter().flatten().collect();
    sqlx::query(
        "INSERT INTO ask_unnamed_uploads (asset_id, item_id, people) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
    )
    .bind(asset_id)
    .bind(item_id)
    .bind(people)
    .execute(conn)
    .await?;
    Ok(())
}

/// The picture is gone: no case can be opened about it any more.
pub(crate) async fn forget(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM ask_unnamed_uploads WHERE asset_id = $1 AND NOT asked")
        .bind(asset_id)
        .execute(conn)
        .await?;
    Ok(())
}

/// An erased account sent nothing and got nothing.
pub(crate) async fn erase(conn: &mut PgConnection, account: Uuid) -> AppResult<()> {
    sqlx::query("UPDATE ask_unnamed_uploads SET people = array_remove(people, $1) WHERE $1 = ANY(people)")
        .bind(account)
        .execute(conn)
        .await?;
    Ok(())
}

/// Site moderation only: a case is opened about this upload. What is known of
/// it stays with the case.
pub async fn asked_for_moderation(core: &Core, asset_id: Uuid) -> AppResult<()> {
    sqlx::query("UPDATE ask_unnamed_uploads SET asked = true WHERE asset_id = $1 AND NOT asked")
        .bind(asset_id)
        .execute(&core.db)
        .await?;
    Ok(())
}

/// Site moderation only: whether `user_id` sent or got this upload in a
/// question or a response that did not say who sent it.
pub async fn is_party_to_upload(conn: &mut PgConnection, asset_id: Uuid, user_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM ask_unnamed_uploads WHERE asset_id = $1 AND $2 = ANY(people))")
        .bind(asset_id)
        .bind(user_id)
        .fetch_one(conn)
        .await?)
}
