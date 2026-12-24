//! Where `tokuly sessions revoke-all` cuts, and that the cut holds while it
//! walks: the instant comes from the database's clock and is kept in the
//! database, so a Valkey that loses it meanwhile changes nothing. A module of its own: signing everyone out reaches every account of the
//! database.
use std::time::Duration;

use tokuly_core::{SESSIONS_CUT_OFF_MARGIN, auth::AuthState, time::Time};
use tokuly_testkit::TestApp;
use uuid::Uuid;

const MIGRATIONS: &[&str] = &["0001", "0100", "0400"];

async fn app() -> TestApp {
    TestApp::start(MIGRATIONS, |_core, identity, router| identity.register(router)).await
}

async fn accepted(server: &TestApp, access_token: &str) -> bool {
    match server.core.tokens.authenticate(access_token).await {
        AuthState::Authenticated(_) => true,
        AuthState::Invalid("SESSION_REVOKED") => false,
        state => panic!("{state:?}"),
    }
}

/// The session at `offset` in the order the walk takes them.
async fn walked_at(app: &TestApp, offset: i64) -> Uuid {
    sqlx::query_scalar("SELECT id FROM sessions WHERE revoked_at IS NULL ORDER BY id OFFSET $1 LIMIT 1")
        .bind(offset)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

/// Waits until the walk waits for a held row, `walked` revoked before it.
async fn walk_waits_after(app: &TestApp, walked: Uuid) {
    let deadline = tokio::time::Instant::now() + Duration::from_secs(10);
    loop {
        let (waiting, revoked): (bool, bool) = sqlx::query_as(
            "SELECT EXISTS (SELECT 1 FROM pg_stat_activity
                            WHERE datname = current_database() AND wait_event_type = 'Lock' AND query LIKE '%WITH batch AS%'),
                    (SELECT revoked_at IS NOT NULL FROM sessions WHERE id = $1)",
        )
        .bind(walked)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
        if waiting && revoked {
            return;
        }
        assert!(tokio::time::Instant::now() < deadline, "the walk did not get there");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

/// The emergency tool on a day Valkey is down too: every request asks the
/// database then, and the database has it.
async fn signing_everyone_out_works_without_valkey(serving: &TestApp) {
    // Who signs in within the margin of the cut-off before is signed out by it.
    tokio::time::sleep(SESSIONS_CUT_OFF_MARGIN.to_std().unwrap()).await;
    let alice = serving.user("alice").await;
    let mut cfg = serving.core.cfg.clone();
    // Nobody listens there.
    cfg.valkey_url = "redis://127.0.0.1:1".to_owned();
    let core = tokuly_core::Core::connect_valkey_later(cfg, Default::default()).await.unwrap();
    let cut_off_from = tokuly_identity::Identity::new(core.clone(), Default::default()).unwrap();
    let before = core.tokens.authenticate(&alice.token).await;
    assert!(matches!(before, AuthState::Authenticated(_)), "{before:?}");
    let done = cut_off_from.sign_everyone_out(core.sessions_cut_off().await.unwrap()).await.unwrap();
    assert!(done.sessions >= 1 && !done.valkey_told, "{done:?}");
    assert!(matches!(core.tokens.authenticate(&alice.token).await, AuthState::Invalid("SESSION_REVOKED")));
}

#[tokio::test]
async fn the_cut_off_is_the_databases_and_holds_while_valkey_loses_everything() {
    let serving = app().await;
    let alice = serving.user("alice").await;
    // Three statements' worth.
    sqlx::query(
        "INSERT INTO sessions (user_id, refresh_hash, refresh_sealed, expires_at)
         SELECT $1, 'bulk-' || gen_random_uuid(), '\\x00', now() + interval '30 days' FROM generate_series(1, 1200)",
    )
    .bind(alice.id)
    .execute(&serving.core.db)
    .await
    .unwrap();
    // The newest, so the last batch reaches it.
    let mallory = serving.user("mallory").await;

    // Not the operator's clock: one behind the database's would leave the
    // sessions of the last moments out of both the cut-off and the walk.
    let cut_off = serving.core.sessions_cut_off().await.unwrap();
    let (ahead, newest): (f64, Time) =
        sqlx::query_as("SELECT extract(epoch FROM $1 - now())::float8, max(created_at) FROM sessions")
            .bind(cut_off)
            .fetch_one(&serving.core.db)
            .await
            .unwrap();
    let margin = SESSIONS_CUT_OFF_MARGIN.as_seconds_f64();
    assert!(ahead > margin - 1.0 && ahead <= margin, "the database's now plus the margin, not {ahead}s ahead");
    assert!(newest <= cut_off, "the session made last is in");

    // The walk is held in the second batch.
    let (last_of_first, second) = (walked_at(&serving, 499).await, walked_at(&serving, 700).await);
    let mut held = serving.core.db.begin().await.unwrap();
    sqlx::query("SELECT 1 FROM sessions WHERE id = $1 FOR UPDATE").bind(second).execute(&mut *held).await.unwrap();

    let restarted_valkey_meanwhile = async {
        walk_waits_after(&serving, last_of_first).await;
        assert!(!accepted(&serving, &mallory.token).await, "a session not walked yet is refused");
        // Valkey restarts without persistence: every record is gone (of this module: all tests share Valkey).
        let ours = format!("auth:*:{}", serving.core.cfg.nats_prefix);
        let keys: Vec<String> =
            redis::cmd("KEYS").arg(&ours).query_async(&mut serving.core.cache.conn()).await.unwrap();
        assert!(!keys.is_empty());
        for key in keys {
            serving.core.cache.del(&key).await.unwrap();
        }
        assert!(!accepted(&serving, &mallory.token).await, "by the database");
        assert!(!accepted(&app().await, &mallory.token).await, "and by a server started now");
        held.commit().await.unwrap();
    };
    let (revoked, ()) = tokio::join!(serving.identity.sign_everyone_out(cut_off), restarted_valkey_meanwhile);
    let done = revoked.unwrap();
    assert!(done.sessions >= 1200 + 2 && done.valkey_told, "{done:?}");
    assert!(!accepted(&app().await, &mallory.token).await);

    // An earlier instant (a clock set back, a second operator) takes nothing back.
    serving.identity.revoke_sessions_made_before(cut_off - chrono::Duration::days(1)).await.unwrap();
    assert!(!accepted(&serving, &mallory.token).await);
    let kept: Time =
        sqlx::query_scalar("SELECT made_before FROM session_cut_off").fetch_one(&serving.core.db).await.unwrap();
    assert_eq!(kept, cut_off);

    signing_everyone_out_works_without_valkey(&serving).await;
}
