//! Migration 0302: minors who already shared their location keep what friends
//! see; nobody else is written down as sharing, a rule for one friend
//! included. A test binary of its own: the migration touches every account of
//! the database.
#[path = "geo/common/mod.rs"]
mod common;

use common::*;
use tokuly_proto::geo::*;
use tokuly_testkit::TestUser;

async fn sql(ctx: &Ctx, query: &'static str, user: &TestUser) {
    sqlx::query(query).bind(user.id).execute(&ctx.app.core.db).await.unwrap();
}

async fn stored_default(ctx: &Ctx, user: &TestUser) -> Option<(i16, bool)> {
    sqlx::query_as("SELECT mode, by_default FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id = $2")
        .bind(user.id)
        .bind(uuid::Uuid::nil())
        .fetch_optional(&ctx.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn existing_minors_keep_what_they_shared_and_the_others_are_unseen() {
    let ctx = start().await;
    let (never, imported, walked, ruled, frozen, adult, friend) = (
        ctx.app.user("never").await,
        ctx.app.user("imported").await,
        ctx.app.user("walked").await,
        ctx.app.user("ruled").await,
        ctx.app.user("frozen").await,
        ctx.app.user("adult").await,
        ctx.app.user("friend").await,
    );
    let minors = [&never, &imported, &walked, &ruled, &frozen];
    for user in minors {
        sql(&ctx, "UPDATE users SET birthdate = (current_date - interval '15 years')::date WHERE id = $1", user).await;
        ctx.befriend(user, &friend).await;
    }
    const CELL: &str =
        "INSERT INTO geo_cells (user_id, res, cell, lat, lng, first_at) VALUES ($1, 9, 1, 35, 139, now())";
    sql(&ctx, CELL, &walked).await;
    sql(&ctx, CELL, &adult).await;
    sql(
        &ctx,
        "INSERT INTO geo_cells (user_id, res, cell, lat, lng, first_at, import_id) VALUES ($1, 9, 1, 35, 139, now(), gen_random_uuid())",
        &imported,
    )
    .await;
    sql(&ctx, "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode) VALUES ($1, gen_random_uuid(), 2)", &ruled)
        .await;
    sql(
        &ctx,
        "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode) VALUES ($1, '00000000-0000-0000-0000-000000000000', 3)",
        &frozen,
    )
    .await;

    sqlx::raw_sql(include_str!("../../../migrations/0302_geo_minor_sharing_settled.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    assert_eq!(stored_default(&ctx, &walked).await, Some((1, false)));
    assert_eq!(stored_default(&ctx, &frozen).await, Some((3, false)), "their own choice stays");
    for user in [&never, &imported, &ruled, &adult] {
        assert_eq!(stored_default(&ctx, user).await, None);
    }

    // The next report of each, from a client that asks nothing.
    for user in minors {
        ctx.at(user, somewhere()).await;
    }
    for (user, seen) in [(&never, false), (&imported, false), (&walked, true), (&ruled, false), (&frozen, false)] {
        assert_eq!(ctx.seen_by(&friend, user).await.is_some(), seen, "{}", user.handle);
        let settings: GetGhostSettingsResponse =
            ctx.location("GetGhostSettings", user, &GetGhostSettingsRequest::default()).await.unwrap();
        assert_eq!(
            settings.everyone_by_default,
            [never.id, imported.id, ruled.id].contains(&user.id),
            "{}",
            user.handle
        );
    }
}
