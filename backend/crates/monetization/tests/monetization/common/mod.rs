//! Shared setup for the monetization integration tests.
#![allow(dead_code)]

use chrono::Utc;
use tokuly_core::events::Event;
use tokuly_monetization::{Monetization, MonetizationConfig};
use tokuly_testkit::{TestApp, TestUser};
use tokuly_wallet::ledger;
use uuid::Uuid;

pub const MIGRATIONS: &[&str] = &["0001", "0100", "0400", "1400", "2700"];

/// Settlement is global to the module's shared database, so settlement tests
/// take turns; ingestion tests do not settle and may run beside them.
static SETTLEMENT_TESTS: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

pub async fn settlement_test_lock() -> tokio::sync::MutexGuard<'static, ()> {
    SETTLEMENT_TESTS.lock().await
}

pub async fn app_with(cfg: MonetizationConfig) -> (TestApp, Monetization) {
    let mut monetization = None;
    let app = TestApp::start(MIGRATIONS, |core, identity, router| {
        let domain = Monetization::new(core.clone(), identity.clone(), cfg).expect("monetization");
        monetization = Some(domain);
        router
    })
    .await;
    (app, monetization.expect("setup ran"))
}

/// The program switched on, as an operator would, with no minimum viewer age
/// and room for many impressions of one viewer.
pub fn enabled() -> MonetizationConfig {
    MonetizationConfig {
        enabled: true,
        min_viewer_account_age_hours: 0,
        max_viewer_creator_impressions_per_day: 500,
        ..Default::default()
    }
}

pub async fn app() -> (TestApp, Monetization) {
    app_with(enabled()).await
}

pub async fn verify(app: &TestApp, user: &TestUser) {
    sqlx::query("UPDATE users SET verified = true WHERE id = $1").bind(user.id).execute(&app.core.db).await.unwrap();
}

pub async fn unverify(app: &TestApp, user: &TestUser) {
    sqlx::query("UPDATE users SET verified = false WHERE id = $1").bind(user.id).execute(&app.core.db).await.unwrap();
}

/// A verified creator: only their views are admitted.
pub async fn creator(app: &TestApp) -> TestUser {
    let creator = app.user("creator").await;
    verify(app, &creator).await;
    creator
}

pub async fn backdate(app: &TestApp, user: &TestUser, hours: i64) {
    sqlx::query("UPDATE users SET created_at = now() - ($2::int * interval '1 hour') WHERE id = $1")
        .bind(user.id)
        .bind(hours)
        .execute(&app.core.db)
        .await
        .unwrap();
}

pub fn viewed(creator: &TestUser, viewer: &TestUser, content_type: &str) -> Event {
    let content_id = Uuid::now_v7();
    let data = match content_type {
        "note" => serde_json::json!({ "note_id": content_id, "author_id": creator.id, "viewer_id": viewer.id }),
        "video" => serde_json::json!({ "video_id": content_id, "owner_id": creator.id, "viewer_id": viewer.id }),
        "short" => serde_json::json!({ "short_id": content_id, "owner_id": creator.id, "viewer_id": viewer.id }),
        "live" => serde_json::json!({ "stream_id": content_id, "owner_id": creator.id, "viewer_id": viewer.id }),
        _ => panic!("unknown type"),
    };
    let topic = match content_type {
        "note" => "notes.note.viewed",
        "video" => "video.video.viewed",
        "short" => "shorts.short.viewed",
        "live" => "live.stream.viewed",
        _ => unreachable!(),
    };
    Event { id: Uuid::now_v7(), topic: topic.into(), actor_id: Some(viewer.id), occurred_at: Utc::now(), data }
}

pub async fn admit(monetization: &Monetization, creator: &TestUser, viewer: &TestUser, content_type: &str) -> Event {
    let event = viewed(creator, viewer, content_type);
    monetization.handle_event(event.clone()).await.unwrap();
    event
}

pub async fn impression_count(app: &TestApp, creator: &TestUser) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM monetization_impressions WHERE creator_id = $1")
        .bind(creator.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

pub async fn settled_count(app: &TestApp, creator: &TestUser) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM monetization_impressions WHERE creator_id = $1 AND settled_at IS NOT NULL")
        .bind(creator.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

pub async fn earnings(app: &TestApp, user: &TestUser) -> i64 {
    ledger::balance(&app.core, user.id).await.unwrap().earnings
}

pub async fn carry(app: &TestApp, creator: &TestUser, content_type: &str) -> i64 {
    sqlx::query_scalar(
        "SELECT COALESCE((SELECT remainder FROM monetization_carry WHERE creator_id = $1 AND content_type = $2), 0)::bigint",
    )
    .bind(creator.id)
    .bind(content_type)
    .fetch_one(&app.core.db)
    .await
    .unwrap()
}

pub async fn earning_entries(app: &TestApp, creator: &TestUser) -> i64 {
    sqlx::query_scalar(
        "SELECT count(*) FROM wallet_entries e
         WHERE e.to_user_id = $1 AND e.kind = 'grant'
           AND EXISTS (SELECT 1 FROM wallet_postings p WHERE p.entry_id = e.id AND p.account = 'user:' || $1::text || ':earnings')",
    )
    .bind(creator.id)
    .fetch_one(&app.core.db)
    .await
    .unwrap()
}
