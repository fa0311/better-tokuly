//! Migration 0309: whoever shared because nothing was stored goes on sharing.
//! A module of its own: the migration touches every account of the
//! database.
use crate::common::*;
use tokuly_proto::geo::*;
use tokuly_testkit::TestUser;

async fn stored(ctx: &Ctx, user: &TestUser) -> Option<i16> {
    sqlx::query_scalar("SELECT mode FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id = $2")
        .bind(user.id)
        .bind(uuid::Uuid::nil())
        .fetch_optional(&ctx.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn adults_keep_sharing_and_nobody_is_shown_who_was_not() {
    let ctx = start().await;
    let (adult, blurred, minor, unknown) = (
        ctx.app.user("adult").await,
        ctx.app.user("blurred").await,
        ctx.app.user_aged("minor", Some(17)).await,
        ctx.app.user_aged("unknown", None).await,
    );
    sqlx::query("DELETE FROM geo_ghost_rules").execute(&ctx.app.core.db).await.unwrap();
    ctx.ghost(&blurred, &[], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();
    for _ in 0..2 {
        sqlx::raw_sql(include_str!("../../../../migrations/0309_geo_sharing_written_down.sql"))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    assert_eq!(stored(&ctx, &adult).await, Some(1));
    assert_eq!(stored(&ctx, &blurred).await, Some(2), "a choice stays");
    assert_eq!(stored(&ctx, &minor).await, None);
    assert_eq!(stored(&ctx, &unknown).await, None);
}
