//! Migrations 0810, 0904, 1003 and 2505 take the copies of a video's
//! description out of the domains and keep its poster. They run here on
//! temporary tables of the same names, which come first in the search path.
use serde_json::{Value, json};
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

#[tokio::test]
async fn the_posters_of_videos_from_before_are_carried_over() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    sqlx::raw_sql(
        "CREATE TEMP TABLE videos (id int, playback jsonb);
         CREATE TEMP TABLE shorts (LIKE videos);
         CREATE TEMP TABLE moment_vlogs (id int, video jsonb NOT NULL);
         CREATE TEMP TABLE live_clips (title text, status int, updated_at timestamptz, playback jsonb);
         CREATE TRIGGER live_clips_updated_at BEFORE UPDATE OF title, status, playback ON live_clips
             FOR EACH ROW EXECUTE FUNCTION set_updated_at();",
    )
    .execute(&mut conn)
    .await
    .unwrap();
    let poster = json!({ "url": "https://media.test/poster.webp", "width": 720, "height": 1280 });
    let described = json!({ "hlsUrl": "https://media.test/master.m3u8", "poster": poster });
    for insert in [
        "INSERT INTO videos VALUES (1, $1), (2, NULL)",
        "INSERT INTO shorts VALUES (1, $1), (2, NULL)",
        "INSERT INTO moment_vlogs VALUES (1, $1), (2, '{}')",
        "INSERT INTO live_clips VALUES ('clip', 2, NULL, $1)",
    ] {
        sqlx::query(insert).bind(&described).execute(&mut conn).await.unwrap();
    }

    for migration in [
        include_str!("../../../../migrations/0810_video_poster.sql"),
        include_str!("../../../../migrations/0904_live_clip_media.sql"),
        include_str!("../../../../migrations/1003_shorts_poster.sql"),
        include_str!("../../../../migrations/2505_moments_vlog_poster.sql"),
    ] {
        sqlx::raw_sql(migration).execute(&mut conn).await.unwrap();
    }

    for table in ["videos", "shorts", "moment_vlogs"] {
        let select = sqlx::AssertSqlSafe(format!("SELECT poster FROM {table} ORDER BY id"));
        let posters: Vec<Option<Value>> = sqlx::query_scalar(select).fetch_all(&mut conn).await.unwrap();
        assert_eq!(posters, [Some(poster.clone()), None], "{table}");
    }
    let touched: bool = sqlx::query_scalar("UPDATE live_clips SET title = 'new' RETURNING updated_at IS NOT NULL")
        .fetch_one(&mut conn)
        .await
        .unwrap();
    assert!(touched);
}
