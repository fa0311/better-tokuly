//! Migration 1315 gives the recordings made before it the place of their live.
//! (Alone with its database: the migration goes over every recording in it.)
use crate::wheres::{SPOT, World};

#[tokio::test]
async fn recordings_made_before_get_their_lives_place() {
    let world = World::start().await;
    let world = &world;
    let db = &world.app.core.db;
    let channel = world.channel(&world.author).await;
    let (live, recording) = world.recorded(&channel, "VISIBILITY_FRIENDS", true).await;
    let (_, nowhere) = world.recorded(&channel, "VISIBILITY_FRIENDS", false).await;
    let (_, own) = world.recorded(&channel, "VISIBILITY_FRIENDS", true).await;
    for subject in [&recording, &nowhere, &own] {
        world.seen_at(&world.near, subject).await; // Their entries are stored.
    }
    let kept = world.where_id(&world.near, &own).await;
    // As they were: a recording had no place, except one published with its own.
    let back = async || {
        sqlx::raw_sql(sqlx::AssertSqlSafe(format!(
            "DELETE FROM geo_wheres WHERE subject_id = '{recording}';
             UPDATE activities SET where_id = NULL WHERE subject_id = '{recording}';"
        )))
        .execute(db)
        .await
        .unwrap();
    };
    let migrate = async || {
        sqlx::raw_sql(include_str!("../../../../migrations/1315_feed_recordings_where_the_live_was.sql"))
            .execute(db)
            .await
            .unwrap();
    };
    back().await;
    assert!(world.seen_at(&world.near, &recording).await.is_none());

    // Who shows nothing on the map gets nothing recorded. (Stored settings leave out what is off.)
    let settings: serde_json::Value = sqlx::query_scalar("SELECT privacy FROM users WHERE id = $1")
        .bind(world.author.id)
        .fetch_one(db)
        .await
        .unwrap();
    world.show_posts_on_map(false).await;
    migrate().await;
    assert!(world.seen_at(&world.author, &recording).await.is_none());
    sqlx::query("UPDATE users SET privacy = $2 WHERE id = $1")
        .bind(world.author.id)
        .bind(settings)
        .execute(db)
        .await
        .unwrap();

    for _ in 0..2 {
        migrate().await;
        let place = world.seen_at(&world.near, &recording).await.expect("on the map and in the reel");
        let lives = world.seen_at(&world.near, &live.to_string()).await.expect("the live");
        assert_eq!((place["point"]["lat"].as_f64(), place["point"]["lng"].as_f64()), (Some(SPOT.0), Some(SPOT.1)));
        assert_eq!(place["at"], lives["at"]);
        assert!(world.seen_at(&world.author, &nowhere).await.is_none());
        assert_eq!(world.where_id(&world.near, &own).await, kept);
    }
}
