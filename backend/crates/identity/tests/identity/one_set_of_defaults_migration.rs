//! Migration 0115: the settings an account has stay as they were when the
//! defaults change. A module of its own: the migration touches every
//! account of the database.
use serde_json::{Value, json};
use tokuly_identity::settings::{default_privacy, privacy_of};
use tokuly_proto::{
    common::Visibility,
    identity::{Audience, PrivacySettings},
};
use tokuly_testkit::TestApp;

#[tokio::test]
async fn nobodys_settings_change_with_the_defaults() {
    let app = TestApp::start(&["0001", "0100", "0400"], |_core, identity, router| identity.register(router)).await;
    let (untouched, chose) = (app.user("untouched").await, app.user("chose").await);
    let narrow = PrivacySettings {
        discoverable_to: Audience::AUDIENCE_NOBODY.into(),
        default_note_visibility: Visibility::VISIBILITY_PRIVATE.into(),
        ..default_privacy()
    };
    let mut stored = serde_json::to_value(&narrow).unwrap();
    stored["birthdayShowYear"] = json!(true);
    sqlx::query("UPDATE users SET privacy = $2 WHERE id = $1")
        .bind(chose.id)
        .bind(stored)
        .execute(&app.core.db)
        .await
        .unwrap();
    for _ in 0..2 {
        sqlx::raw_sql(include_str!("../../../../migrations/0115_identity_one_set_of_defaults.sql"))
            .execute(&app.core.db)
            .await
            .unwrap();
    }
    // What an account without stored settings had until then.
    let earlier = PrivacySettings {
        nearby_discoverable: true,
        default_note_visibility: Visibility::VISIBILITY_PUBLIC.into(),
        ..default_privacy()
    };
    assert_eq!(privacy_of(&app.core, untouched.id).await.unwrap(), earlier);
    assert_eq!(privacy_of(&app.core, chose.id).await.unwrap(), narrow);
    let left: Value = sqlx::query_scalar("SELECT privacy FROM users WHERE id = $1")
        .bind(chose.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    assert!(left.get("birthdayShowYear").is_none(), "{left}");
}
