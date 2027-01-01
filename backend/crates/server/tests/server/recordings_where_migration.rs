//! Migration 1315 gives the recordings nobody has published yet the place of
//! their live, and leaves those alone whose owner had the switch.
//! (Alone with its database: the migration goes over every recording in it.)
use chrono::{DateTime, Utc};

use crate::wheres::{SPOT, World};

type Place = (f64, f64, DateTime<Utc>);

#[tokio::test]
async fn recordings_not_published_yet_get_their_lives_place() {
    let world = World::start().await;
    let world = &world;
    let db = &world.app.core.db;
    let channel = world.channel(&world.author).await;
    let (live, published) = world.recorded(&channel, "VISIBILITY_FRIENDS", true).await;
    let (_, own) = world.recorded(&channel, "VISIBILITY_FRIENDS", true).await;
    let (nowhere, _) = world.recorded(&channel, "VISIBILITY_FRIENDS", false).await;
    let waiting = world.unpublished(&channel, live).await;
    let plain = world.unpublished(&channel, nowhere).await;
    let withdrawn = world.recorded(&channel, "VISIBILITY_FRIENDS", true).await.1;
    world.post("video.v1.VideoService/UnpublishVideo", serde_json::json!({ "videoId": withdrawn })).await;
    for subject in [&published, &own] {
        assert!(world.seen_at(&world.near, subject).await.is_some()); // Their entries are stored.
    }
    let places = async |subject: &str| -> Vec<Place> {
        sqlx::query_as("SELECT lat, lng, at FROM geo_wheres WHERE subject_id = $1::uuid")
            .bind(subject)
            .fetch_all(db)
            .await
            .unwrap()
    };
    let (kept, lives) = (places(&own).await, places(&live.to_string()).await);
    // As before the rule: none of these had a place.
    for subject in [&published, &waiting, &withdrawn] {
        sqlx::raw_sql(sqlx::AssertSqlSafe(format!(
            "DELETE FROM geo_wheres WHERE subject_id = '{subject}';
             UPDATE activities SET where_id = NULL WHERE subject_id = '{subject}';"
        )))
        .execute(db)
        .await
        .unwrap();
    }
    let migrate = async || {
        sqlx::raw_sql(include_str!("../../../../migrations/1315_feed_recordings_where_the_live_was.sql"))
            .execute(db)
            .await
            .unwrap();
    };

    // Who shows nothing on the map gets nothing recorded. (Stored settings leave out what is off.)
    let settings: serde_json::Value = sqlx::query_scalar("SELECT privacy FROM users WHERE id = $1")
        .bind(world.author.id)
        .fetch_one(db)
        .await
        .unwrap();
    world.show_posts_on_map(false).await;
    migrate().await;
    assert_eq!(places(&waiting).await, []);
    sqlx::query("UPDATE users SET privacy = $2 WHERE id = $1")
        .bind(world.author.id)
        .bind(settings)
        .execute(db)
        .await
        .unwrap();

    for _ in 0..2 {
        migrate().await;
        assert_eq!(places(&waiting).await, lives);
        assert_eq!((lives[0].0, lives[0].1), SPOT);
        assert_eq!(places(&own).await, kept);
        for without in [&published, &withdrawn, &plain] {
            assert_eq!(places(without).await, [], "{without}");
        }
        assert!(world.seen_at(&world.near, &published).await.is_none());
    }
}
