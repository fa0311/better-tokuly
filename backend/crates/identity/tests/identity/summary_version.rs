//! `UserSummary.version`: raised by the trigger `users_version` with every change of what a summary shows, and by
//! nothing else, so that a client can tell the newer of two copies.
use crate::common;

use common::start;
use tokuly_identity::{IdentityConfig, users};
use uuid::Uuid;

async fn version(db: &sqlx::PgPool, id: Uuid) -> i64 {
    sqlx::query_scalar("SELECT version FROM users WHERE id = $1").bind(id).fetch_one(db).await.unwrap()
}

#[tokio::test]
async fn each_thing_a_summary_shows_raises_it_by_one_and_nothing_else_does() {
    let ext = start(IdentityConfig::default()).await;
    let core = &ext.app.core;
    let user = ext.app.user("aoi").await;
    let mut last = version(&core.db, user.id).await;
    assert!(last > 0, "0 says that a summary has no version");

    for (change, raises) in [
        ("handle = 'v' || substr(replace(id::text, '-', ''), 13)", true),
        ("handle = upper(handle::text)::citext", true),
        ("display_name = 'あおい改'", true),
        (r#"avatar = '{"url": "/media/a.webp"}'"#, true),
        ("avatar_video_url = '/media/a.mp4'", true),
        ("verified = true", true),
        ("bot = true", true),
        ("bot = false", true),
        // Said again, it is no change.
        ("display_name = display_name, handle = handle, avatar = avatar, verified = verified", false),
        ("bio = 'こんにちは', status_text = 'ねむい', status_emoji = '😴'", false),
        ("profile_view_count = profile_view_count + 1", false),
        ("banned_at = now()", false),
        ("banned_at = NULL, locale = 'en-US', roles = '{staff}'", false),
        // Two at once are one change of the row.
        ("display_name = 'ふたつ', avatar = NULL", true),
        ("deleted_at = now()", true),
        ("deleted_at = now() + interval '1 second'", false),
    ] {
        sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE users SET {change} WHERE id = $1")))
            .bind(user.id)
            .execute(&core.db)
            .await
            .unwrap();
        let now = version(&core.db, user.id).await;
        assert_eq!(now - last, i64::from(raises), "{change}");
        last = now;
        let shown = users::summary(core, user.id).await.unwrap();
        assert_eq!(shown.version, now, "{change}: every reader gets the row's version");
        assert_eq!(users::get(core, user.id).await.unwrap().summary(), shown, "{change}");
    }
    let gone = users::summary(core, user.id).await.unwrap();
    assert!(gone.deleted && gone.display_name.is_empty(), "the placeholder is newer than the name it replaces");

    let unknown = users::summary(core, Uuid::now_v7()).await.unwrap();
    assert_eq!((unknown.deleted, unknown.version), (true, 0), "a placeholder of nobody has no version");
}

#[tokio::test]
async fn two_changes_at_once_get_different_versions() {
    let ext = start(IdentityConfig::default()).await;
    let db = &ext.app.core.db;
    let user = ext.app.user("aoi").await;
    let before = version(db, user.id).await;
    let rename = |name: &'static str| {
        sqlx::query_scalar::<_, i64>("UPDATE users SET display_name = $2 WHERE id = $1 RETURNING version")
            .bind(user.id)
            .bind(name)
            .fetch_one(db)
    };
    let (one, two) = tokio::join!(rename("ひとつめ"), rename("ふたつめ"));
    let mut versions = [one.unwrap(), two.unwrap()];
    versions.sort();
    assert_eq!(versions, [before + 1, before + 2]);
}
