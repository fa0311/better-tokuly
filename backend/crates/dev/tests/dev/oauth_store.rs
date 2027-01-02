//! The OAuth store's own properties: what the conformance harness
//! (`oauth_contract.rs`) does not look at.
use std::time::{Duration, SystemTime};

use oauth_as::{
    ClientId, DeviceGrant, DeviceGrantState,
    authorization::AuthorizationCodeRecord,
    scope::ScopeSet,
    store::{RevocationWindow, Storage, WriteOutcome},
    token::{IssuedToken, RefreshTokenRecord},
};
use tokuly_core::keys::Keys;
use tokuly_dev::oauth_store::{ConsentKind, OAuthStore};

use crate::common::*;

fn device_grant(device_code: &str, user_code: &str) -> DeviceGrant {
    let now = SystemTime::now();
    DeviceGrant {
        device_code: device_code.to_owned(),
        user_code: user_code.to_owned(),
        client_id: ClientId::new("app-rotation"),
        scope: ScopeSet::parse("profile:read").expect("a scope"),
        state: DeviceGrantState::Pending,
        created_at: now,
        expires_at: now + Duration::from_secs(600),
        interval: Duration::from_secs(5),
        last_poll_at: None,
    }
}

#[tokio::test]
async fn records_survive_a_change_of_the_server_secret() {
    let Ctx { app, .. } = start().await;
    let old = OAuthStore::new(
        app.core.db.clone(),
        Keys::new("old-secret-old-secret-old-secret!"),
        app.core.api_tokens.clone(),
    );
    let grant = device_grant("dc-rotation", "WDJB-MJHT");
    old.put_device_grant(grant.clone()).await.unwrap();

    // TOKULY_SECRET changed; the old one is kept as TOKULY_SECRET_PREVIOUS.
    let new = OAuthStore::new(
        app.core.db.clone(),
        Keys::new("new-secret-new-secret-new-secret!").with_previous("old-secret-old-secret-old-secret!"),
        app.core.api_tokens.clone(),
    );
    assert_eq!(new.find_device_grant_by_user_code("WDJBMJHT").await.unwrap(), Some(grant.clone()));
    let approved = DeviceGrant { state: DeviceGrantState::Approved { subject: "u1".into() }, ..grant.clone() };
    assert!(new.compare_and_swap_device_grant(&DeviceGrantState::Pending, approved.clone()).await.unwrap());
    assert_eq!(new.take_device_grant("dc-rotation").await.unwrap(), Some(approved));
    assert_eq!(new.take_device_grant("dc-rotation").await.unwrap(), None, "single use across the change");

    // Without the previous secret, a row nobody touched is out of reach
    // until `tokuly rekey` has run (the test below).
    old.put_device_grant(device_grant("dc-orphan", "BCDF-GHJK")).await.unwrap();
    let only_new = OAuthStore::new(
        app.core.db.clone(),
        Keys::new("new-secret-new-secret-new-secret!"),
        app.core.api_tokens.clone(),
    );
    assert_eq!(only_new.get_device_grant("dc-orphan").await.unwrap(), None);
}

#[tokio::test]
async fn nothing_readable_is_stored() {
    let Ctx { app, .. } = start().await;
    let store = OAuthStore::new(app.core.db.clone(), app.core.keys.clone(), app.core.api_tokens.clone());
    store.put_device_grant(device_grant("dc-secret-value", "LMNP-QRST")).await.unwrap();
    let row: (String, String, Vec<u8>) = sqlx::query_as(
        "SELECT code_hash, user_code_hash, sealed FROM dev_oauth_device_grants WHERE client_id = 'app-rotation' AND code_hash = $1",
    )
    .bind(app.core.keys.token_hash("dc-secret-value"))
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    let stored = format!("{} {} {}", row.0, row.1, String::from_utf8_lossy(&row.2));
    for secret in ["dc-secret-value", "LMNPQRST", "LMNP-QRST"] {
        assert!(!stored.contains(secret), "{secret} is stored readable");
    }
    store.take_device_grant("dc-secret-value").await.unwrap();
}

/// An access token of a refresh family, as the server would issue one. The
/// record is `#[non_exhaustive]`, so it is built the way the store reads it.
fn family_token(access_token: &str, family_id: &str) -> IssuedToken {
    let at = |t: SystemTime| {
        let since = t.duration_since(SystemTime::UNIX_EPOCH).unwrap();
        serde_json::json!({ "secs_since_epoch": since.as_secs(), "nanos_since_epoch": since.subsec_nanos() })
    };
    let now = SystemTime::now();
    serde_json::from_value(serde_json::json!({
        "access_token": access_token,
        "client_id": "app-race",
        "subject": "u1",
        "scope": "profile:read",
        "resource": [],
        "issued_at": at(now),
        "grant_established_at": at(now - Duration::from_secs(60)),
        "expires_at": at(now + Duration::from_secs(3600)),
        "family_id": family_id,
    }))
    .expect("an IssuedToken")
}

/// An authorization code waiting to be redeemed. The record is
/// `#[non_exhaustive]`, so it is built the way the store reads it.
fn issued_code(code: &str) -> AuthorizationCodeRecord {
    let at = |t: SystemTime| {
        let since = t.duration_since(SystemTime::UNIX_EPOCH).unwrap();
        serde_json::json!({ "secs_since_epoch": since.as_secs(), "nanos_since_epoch": since.subsec_nanos() })
    };
    let now = SystemTime::now();
    serde_json::from_value(serde_json::json!({
        "code": code,
        "client_id": "app-rekey",
        "redirect_uri": "https://app.example/callback",
        "redirect_uri_was_explicit": true,
        "scope": "profile:read",
        "subject": "u1",
        "code_challenge": "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
        "code_challenge_method": "S256",
        "resource": [],
        "issued_at": at(now),
        "expires_at": at(now + Duration::from_secs(60)),
        "state": "Issued",
    }))
    .expect("an AuthorizationCodeRecord")
}

/// A refresh token of a chain without an absolute lifetime: what nobody may
/// lose to a change of the server secret.
fn lasting_refresh_token(refresh_token: &str, family_id: &str) -> RefreshTokenRecord {
    let since = SystemTime::now().duration_since(SystemTime::UNIX_EPOCH).unwrap();
    serde_json::from_value(serde_json::json!({
        "refresh_token": refresh_token,
        "client_id": "app-rekey",
        "subject": "u1",
        "scope": "profile:read",
        "resource": [],
        "grant_established_at": { "secs_since_epoch": since.as_secs(), "nanos_since_epoch": since.subsec_nanos() },
        "expires_at": null,
        "family_id": family_id,
        "state": "Active",
    }))
    .expect("a RefreshTokenRecord")
}

#[tokio::test]
async fn tokuly_rekey_moves_every_record_to_the_new_secret() {
    let Ctx { app, .. } = start().await;
    let (old_secret, new_secret) = ("rekey-old-rekey-old-rekey-old-rekey", "rekey-new-rekey-new-rekey-new-rekey");
    let old = OAuthStore::new(app.core.db.clone(), Keys::new(old_secret), app.core.api_tokens.clone());
    let grant = device_grant("dc-rekey", "XRKY-VWXZ");
    old.put_device_grant(grant.clone()).await.unwrap();
    let access = family_token("at-rekey", "family-rekey");
    assert!(old.put_token(access.clone()).await.unwrap().is_applied());
    let refresh = lasting_refresh_token("rt-rekey", "family-rekey");
    assert!(old.put_refresh_token(refresh.clone()).await.unwrap().is_applied());
    let code = issued_code("ac-rekey");
    old.put_authorization_code(code.clone()).await.unwrap();

    // TOKULY_SECRET changed, the old one is the previous one, `tokuly rekey` ran ...
    let rotated = Keys::new(new_secret).with_previous(old_secret);
    for column in tokuly_dev::SEALED {
        tokuly_core::rekey::rekey(&app.core.db, &rotated, column).await.unwrap();
    }
    // ... and the previous one is gone: everything is found under the new one alone.
    let new = OAuthStore::new(app.core.db.clone(), Keys::new(new_secret), app.core.api_tokens.clone());
    assert_eq!(new.find_device_grant_by_user_code("XRKYVWXZ").await.unwrap(), Some(grant.clone()));
    assert_eq!(new.get_token("at-rekey").await.unwrap().as_deref(), Some(&access));
    assert_eq!(new.get_refresh_token("rt-rekey").await.unwrap().as_deref(), Some(&refresh));
    assert_eq!(new.take_device_grant("dc-rekey").await.unwrap(), Some(grant));
    assert_eq!(new.take_device_grant("dc-rekey").await.unwrap(), None, "still single use");
    assert_eq!(new.take_refresh_token("rt-rekey").await.unwrap(), Some(refresh));
    assert_eq!(new.take_refresh_token("rt-rekey").await.unwrap(), None);
    assert_eq!(new.take_authorization_code("ac-rekey").await.unwrap(), Some(code));
    assert_eq!(new.take_authorization_code("ac-rekey").await.unwrap(), None);
    new.delete_token("at-rekey").await.unwrap();
}

#[tokio::test]
async fn rows_rekey_cannot_move_are_kept_and_counted_not_lost() {
    let Ctx { app, .. } = start().await;
    let (old_secret, new_secret) = ("kept-old-kept-old-kept-old-kept-old", "kept-new-kept-new-kept-new-kept-new");
    let (old_keys, new_keys) = (Keys::new(old_secret), Keys::new(new_secret));
    let old = OAuthStore::new(app.core.db.clone(), old_keys.clone(), app.core.api_tokens.clone());
    let new = OAuthStore::new(app.core.db.clone(), new_keys.clone(), app.core.api_tokens.clone());
    // A user code held twice, once under each secret (the index cannot see across them) ...
    old.put_device_grant(device_grant("dc-kept-old", "KPTC-DDZZ")).await.unwrap();
    new.put_device_grant(device_grant("dc-kept-new", "KPTC-DDZZ")).await.unwrap();
    // ... and a code row whose record does not hold its code.
    let broken = old_keys.seal("oauth/code", br#"{"no_code_here":true}"#);
    sqlx::query(
        "INSERT INTO dev_oauth_codes (code_hash, client_id, subject, expires_at_ns, sealed, consent_kind) VALUES ($1, 'app-kept', 'u1', 0, $2, 'screen')",
    )
    .bind(old_keys.token_hash("ac-kept"))
    .bind(&broken)
    .execute(&app.core.db)
    .await
    .unwrap();
    // A row that moves as usual, next to them.
    old.put_device_grant(device_grant("dc-kept-moves", "KPTM-VVSS")).await.unwrap();

    let rotated = Keys::new(new_secret).with_previous(old_secret);
    let mut kept = 0;
    for column in tokuly_dev::SEALED {
        // Neither row stops the run.
        kept += tokuly_core::rekey::rekey(&app.core.db, &rotated, column).await.unwrap().kept;
    }
    assert_eq!(kept, 2, "each is counted: it still needs the previous secret");
    // Both still open with the previous secret, and only with it.
    assert!(new.get_device_grant("dc-kept-old").await.unwrap().is_none());
    let both = OAuthStore::new(app.core.db.clone(), rotated, app.core.api_tokens.clone());
    assert!(both.get_device_grant("dc-kept-old").await.unwrap().is_some());
    let sealed: Vec<u8> = sqlx::query_scalar("SELECT sealed FROM dev_oauth_codes WHERE client_id = 'app-kept'")
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    assert_eq!(sealed, broken, "left as it was");
    // The rest moved.
    assert!(new.get_device_grant("dc-kept-moves").await.unwrap().is_some());
    assert!(new.get_device_grant("dc-kept-new").await.unwrap().is_some());
    for device_code in ["dc-kept-old", "dc-kept-new", "dc-kept-moves"] {
        both.take_device_grant(device_code).await.unwrap();
    }
    sqlx::query("DELETE FROM dev_oauth_codes WHERE client_id = 'app-kept'").execute(&app.core.db).await.unwrap();
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_token_written_while_its_family_is_revoked_does_not_survive() {
    let Ctx { app, .. } = start().await;
    let store = OAuthStore::new(app.core.db.clone(), app.core.keys.clone(), app.core.api_tokens.clone());
    for round in 0..20 {
        let family = format!("family-race-{round}-{}", uuid::Uuid::now_v7());
        let token = family_token(&format!("at-race-{family}"), &family);
        let window =
            RevocationWindow { recorded_at: SystemTime::now(), until: SystemTime::now() + Duration::from_secs(3600) };
        let (writer, revoker) = (store.clone(), store.clone());
        let (put, family_id) = (token.clone(), family.clone());
        let (written, revoked) = tokio::join!(
            tokio::spawn(async move { writer.put_token(put).await }),
            tokio::spawn(async move { revoker.revoke_token_family(&family_id, window).await })
        );
        let (written, revoked) = (written.unwrap().unwrap(), revoked.unwrap().unwrap());
        // Whichever came first, the revocation stands: refused, or written and then removed.
        assert_eq!(store.get_token(&token.access_token).await.unwrap(), None, "round {round}: {written:?}, {revoked}");
        assert_eq!(store.put_token(token).await.unwrap(), WriteOutcome::RefusedRevoked, "the family stays closed");
    }
}

/// Migration 2404 turns every row of `dev_authorizations` into a consent
/// record it builds in SQL; this is its expression over one such row, and
/// the library must read what it builds.
#[tokio::test]
async fn an_authorization_moved_by_the_migration_is_a_consent_the_library_reads() {
    let Ctx { app, .. } = start().await;
    let (id, app_id, user_id) = (uuid::Uuid::now_v7(), uuid::Uuid::now_v7(), uuid::Uuid::now_v7());
    let created_at = chrono::DateTime::parse_from_rfc3339("2026-11-02T03:04:05.123456Z").unwrap().to_utc();
    let (record, granted_at_ns): (serde_json::Value, i64) = sqlx::query_as(
        "SELECT jsonb_build_object(
                    'consent_id', replace(a.id::text, '-', ''),
                    'client_id', a.app_id::text,
                    'subject', a.user_id::text,
                    'scope', array_to_string(a.scopes, ' '),
                    'resource', '[]'::jsonb,
                    'granted_at', jsonb_build_object(
                        'secs_since_epoch', floor(extract(epoch FROM a.created_at))::bigint,
                        'nanos_since_epoch', extract(microseconds FROM a.created_at)::bigint % 1000000 * 1000),
                    'authentication', NULL),
                (floor(extract(epoch FROM a.created_at)) * 1000000000 + extract(microseconds FROM a.created_at)::bigint % 1000000 * 1000)::bigint
         FROM (VALUES ($1::uuid, $2::uuid, $3::uuid, $4::text[], $5::timestamptz)) AS a(id, app_id, user_id, scopes, created_at)",
    )
    .bind(id)
    .bind(app_id)
    .bind(user_id)
    .bind(vec!["chat:read".to_owned(), "identity:read".to_owned()])
    .bind(created_at)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    let consent: oauth_as::consent::ConsentRecord = serde_json::from_value(record).expect("a consent record");
    assert_eq!(consent.consent_id.as_ref(), id.simple().to_string());
    assert_eq!(
        (consent.client_id.as_str(), consent.subject.as_ref()),
        (app_id.to_string().as_str(), user_id.to_string().as_str())
    );
    assert!(consent.scope.contains("chat:read") && consent.scope.contains("identity:read") && consent.scope.len() == 2);
    let granted: SystemTime = created_at.into();
    assert_eq!(consent.granted_at, granted, "to the microsecond");
    assert_eq!(granted_at_ns, granted.duration_since(SystemTime::UNIX_EPOCH).unwrap().as_nanos() as i64);
    assert!(consent.resource.is_empty() && consent.authentication.is_none());
}

/// A consent record of `client_id` and `subject`, as the library keeps one.
fn consent(consent_id: &str, client_id: &str, subject: &str) -> oauth_as::consent::ConsentRecord {
    serde_json::from_value(serde_json::json!({
        "consent_id": consent_id,
        "client_id": client_id,
        "subject": subject,
        "scope": "chat:read",
        "resource": [],
        "granted_at": { "secs_since_epoch": 1_795_000_000u64, "nanos_since_epoch": 0 },
        "authentication": null,
    }))
    .expect("a consent record")
}

#[tokio::test]
async fn a_pair_taken_while_comparing_is_a_lost_race_not_an_error() {
    let Ctx { app, .. } = start().await;
    let store = OAuthStore::new(app.core.db.clone(), app.core.keys.clone(), app.core.api_tokens.clone());
    let (client_id, subject) = (uuid::Uuid::now_v7().to_string(), uuid::Uuid::now_v7().to_string());
    let theirs = consent("theirs", &client_id, &subject);

    // A writer outside the store's lock creates the pair's record and has not
    // committed yet: the store does not see it, and its insert waits on it at
    // the one-per-kind index.
    let mut other = app.core.db.begin().await.unwrap();
    sqlx::query(
        "INSERT INTO dev_oauth_consents (consent_id, client_id, subject, granted_at_ns, record, kind) VALUES ($1, $2, $3, 0, $4, 'screen')",
    )
    .bind("theirs")
    .bind(&client_id)
    .bind(&subject)
    .bind(serde_json::to_value(&theirs).unwrap())
    .execute(&mut *other)
    .await
    .unwrap();
    let racing = {
        let (store, ours) = (store, consent("ours", &client_id, &subject));
        tokio::spawn(async move { store.compare_and_swap_consent(None, ours).await })
    };
    tokio::time::timeout(Duration::from_secs(30), async {
        loop {
            let waiting: i64 = sqlx::query_scalar(
                "SELECT count(*) FROM pg_stat_activity
                 WHERE wait_event_type = 'Lock' AND query LIKE 'INSERT INTO dev_oauth_consents%'",
            )
            .fetch_one(&app.core.db)
            .await
            .unwrap();
            if waiting > 0 {
                break;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
    })
    .await
    .expect("the store's insert waits on the other writer's record");
    other.commit().await.unwrap();

    assert_eq!(racing.await.unwrap().map_err(|e| e.to_string()), Ok(false), "lost, not failed");
    let held: Vec<String> =
        sqlx::query_scalar("SELECT consent_id FROM dev_oauth_consents WHERE client_id = $1 AND subject = $2")
            .bind(&client_id)
            .bind(&subject)
            .fetch_all(&app.core.db)
            .await
            .unwrap();
    assert_eq!(held, ["theirs"]);
}

fn window() -> RevocationWindow {
    RevocationWindow { recorded_at: SystemTime::now(), until: SystemTime::now() + Duration::from_secs(3600) }
}

/// A token of a grant made now.
fn token_of(client_id: &str, subject: &str, scope: &str) -> IssuedToken {
    let now = SystemTime::now();
    let mut token = IssuedToken::new(
        format!("at-{}", uuid::Uuid::now_v7()),
        ClientId::new(client_id),
        Some(subject.to_owned()),
        ScopeSet::parse(scope).unwrap(),
        now,
        now + Duration::from_secs(3600),
    );
    token.grant_established_at = now;
    token
}

async fn allow(db: &sqlx::PgPool, store: &OAuthStore, client_id: &str, subject: &str, scope: &str) {
    let (client, scope) = (ClientId::new(client_id), ScopeSet::parse(scope).unwrap());
    let mut tx = db.begin().await.unwrap();
    store.allow_mini_app(&mut tx, &client, subject, "https://a.example", &scope, window()).await.unwrap();
    tx.commit().await.unwrap();
}

/// What the job does, a few at a time.
async fn clear(db: &sqlx::PgPool, store: &OAuthStore, client_id: &str) -> Result<(), oauth_as::store::StorageError> {
    loop {
        let mut tx = db.begin().await.unwrap();
        let more = store.clear_ended(&mut tx, client_id, 3, None).await?;
        tx.commit().await.unwrap();
        if !more {
            return Ok(());
        }
    }
}

/// The barriers of `scope` there are for `client_id`.
async fn barriers(db: &sqlx::PgPool, client_id: &str, scope: &str) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM dev_oauth_revocation_barriers WHERE client_id = $1 AND scope = $2")
        .bind(client_id)
        .bind(scope)
        .fetch_one(db)
        .await
        .unwrap()
}

/// The barrier is what ends the consents: swept while there are any, they would stand again.
#[tokio::test]
async fn a_barrier_for_everyone_is_kept_until_what_it_ended_is_taken_away() {
    let Ctx { app, .. } = start().await;
    let (db, client) = (&app.core.db, uuid::Uuid::now_v7().to_string());
    let screen = OAuthStore::new(db.clone(), app.core.keys.clone(), app.core.api_tokens.clone());
    let store = screen.of(ConsentKind::MiniApp);
    let people: Vec<String> = (0..7).map(|_| uuid::Uuid::now_v7().to_string()).collect();
    for person in &people {
        allow(db, &store, &client, person, "chat:read").await;
    }
    // One of them by a clock that is ahead of the one that ends it.
    sqlx::query("UPDATE dev_oauth_consents SET granted_at_ns = granted_at_ns + 5000000000 WHERE client_id = $1 AND subject = $2")
        .bind(&client)
        .bind(&people[0])
        .execute(db)
        .await
        .unwrap();
    let mut tx = db.begin().await.unwrap();
    let long_ago = RevocationWindow { until: SystemTime::now() - Duration::from_secs(1), ..window() };
    assert!(store.end_for_everyone(&mut tx, &client, long_ago).await.unwrap());
    assert!(!store.end_for_everyone(&mut tx, &client, long_ago).await.unwrap(), "once is enough");
    tx.commit().await.unwrap();
    let standing = async || {
        let client = ClientId::new(client.as_str());
        let mut standing = 0;
        for person in &people {
            standing += usize::from(store.find_consent(&client, person).await.unwrap().is_some());
        }
        standing
    };
    assert_eq!(standing().await, 0);
    // Allowed anew before the row is gone: later than the end, whatever the clock says.
    allow(db, &store, &client, &people[0], "chat:read").await;
    assert_eq!(standing().await, 1);
    store.sweep_expired(SystemTime::now()).await.unwrap();
    assert_eq!(standing().await, 1, "its time is over, and it holds");
    clear(db, &store, &client).await.unwrap();
    let rows: i64 = sqlx::query_scalar("SELECT count(*) FROM dev_oauth_consents WHERE client_id = $1")
        .bind(&client)
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!((rows, standing().await), (1, 1));
    store.sweep_expired(SystemTime::now()).await.unwrap();
    assert_eq!(barriers(db, &client, "everyone").await, 0, "swept");
    assert_eq!(standing().await, 1);
}

/// Who was no adult on the day a mini app became one for adults only is asked again, whatever day it is by the time
/// somebody looks; the barrier goes once all of them are gone, and not before.
#[tokio::test]
async fn a_barrier_for_minors_goes_by_the_day_it_was_made() {
    let Ctx { app, .. } = start().await;
    let (db, client) = (&app.core.db, uuid::Uuid::now_v7().to_string());
    let screen = OAuthStore::new(db.clone(), app.core.keys.clone(), app.core.api_tokens.clone());
    let store = screen.of(ConsentKind::MiniApp);
    let (adult, turned, unsaid, owner) = (
        app.user_aged("adult", Some(30)).await,
        app.user_aged("turned", Some(18)).await,
        app.user_aged("unsaid", None).await,
        app.user_aged("owner", None).await,
    );
    // 18 today, and not yet when the mini app was marked two days ago.
    sqlx::query("UPDATE users SET birthdate = current_date - interval '18 years' WHERE id = $1")
        .bind(turned.id)
        .execute(db)
        .await
        .unwrap();
    let people = [&adult, &turned, &unsaid, &owner].map(|person| person.id.to_string());
    for person in &people {
        allow(db, &store, &client, person, "chat:read").await;
    }
    let days = |days: u64| Duration::from_secs(days * 86_400);
    sqlx::query("UPDATE dev_oauth_consents SET granted_at_ns = granted_at_ns - 259200000000000 WHERE client_id = $1")
        .bind(&client)
        .execute(db)
        .await
        .unwrap();
    let mut tx = db.begin().await.unwrap();
    let then = RevocationWindow { recorded_at: SystemTime::now() - days(2), until: SystemTime::now() - days(1) };
    assert!(store.end_for_minors(&mut tx, &client, &people[3], then).await.unwrap());
    assert!(!screen.end_for_minors(&mut tx, &client, &people[3], then).await.unwrap(), "nothing of this kind");
    tx.commit().await.unwrap();
    let standing = async || {
        let client = ClientId::new(client.as_str());
        let mut standing = Vec::new();
        for person in &people {
            standing.push(store.find_consent(&client, person).await.unwrap().is_some());
        }
        standing
    };
    assert_eq!(standing().await, [true, false, false, true]);
    allow(db, &store, &client, &people[1], "chat:read").await;
    store.sweep_expired(SystemTime::now()).await.unwrap();
    assert_eq!(barriers(db, &client, "minors").await, 1, "its time is over, and it holds");
    assert_eq!(standing().await, [true, true, false, true], "asked again, and allowed since");
    clear(db, &store, &client).await.unwrap();
    assert_eq!(barriers(db, &client, "minors").await, 0);
    assert_eq!(standing().await, [true, true, false, true]);
    let rows: i64 = sqlx::query_scalar("SELECT count(*) FROM dev_oauth_consents WHERE client_id = $1")
        .bind(&client)
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!(rows, 3);
}

/// A scope that goes, comes back and goes again while the consents are still as they were written: each holds what its
/// person allowed since, and the same once the job has written it down.
#[tokio::test]
async fn a_scope_dropped_twice_is_out_of_what_was_allowed_before_each_time() {
    let Ctx { app, .. } = start().await;
    let (db, client) = (&app.core.db, uuid::Uuid::now_v7().to_string());
    let store = OAuthStore::new(app.core.db.clone(), app.core.keys.clone(), app.core.api_tokens.clone())
        .of(ConsentKind::MiniApp);
    let [both, once, late] = [(); 3].map(|()| uuid::Uuid::now_v7().to_string());
    let drop = async |scopes: &[&str]| {
        let scopes: Vec<String> = scopes.iter().map(|scope| (*scope).to_owned()).collect();
        let mut tx = db.begin().await.unwrap();
        let written = store.drop_scopes(&mut tx, &client, &scopes, window()).await.unwrap();
        tx.commit().await.unwrap();
        written
    };
    let held = async |subject: &str| -> Option<String> {
        sqlx::query_scalar(
            "SELECT record->>'scope' FROM dev_oauth_standing_consents WHERE client_id = $1 AND subject = $2",
        )
        .bind(&client)
        .bind(subject)
        .fetch_optional(db)
        .await
        .unwrap()
    };
    assert!(!drop(&["chat:write"]).await, "nobody allowed anything");
    for person in [&both, &once] {
        allow(db, &store, &client, person, "account chat:write").await;
    }
    assert!(drop(&["account", "chat:write"]).await);
    for person in [&both, &once] {
        assert_eq!(held(person).await.as_deref(), Some("chat:read"), "writing leaves reading");
    }
    allow(db, &store, &client, &both, "chat:write").await;
    allow(db, &store, &client, &late, "account").await;
    assert_eq!(held(&both).await.as_deref(), Some("chat:read chat:write"), "allowed since");
    assert!(drop(&["chat:read", "chat:write"]).await);
    for cleared in [false, true] {
        if cleared {
            clear(db, &store, &client).await.unwrap();
        }
        assert_eq!(held(&both).await, None);
        assert_eq!(held(&once).await, None);
        assert_eq!(held(&late).await.as_deref(), Some("account"), "dropped before it was allowed");
    }
    allow(db, &store, &client, &once, "chat:write").await;
    assert_eq!(held(&once).await.as_deref(), Some("chat:write"));
}

/// A redemption that was under way when a mini app's consent ended or lost a
/// scope writes nothing, and one for the consent screen's consent of the same
/// person is not in its way.
#[tokio::test]
async fn a_write_in_flight_is_refused_by_the_end_of_its_own_consent_alone() {
    let Ctx { app, .. } = start().await;
    let screen = OAuthStore::new(app.core.db.clone(), app.core.keys.clone(), app.core.api_tokens.clone());
    let mini_app = screen.of(ConsentKind::MiniApp);
    let (client, eve) = (uuid::Uuid::now_v7().to_string(), uuid::Uuid::now_v7().to_string());
    let of_mini_app = |scope: &str| token_of(&client, &eve, scope);
    assert_eq!(
        mini_app.put_token(of_mini_app("chat:read")).await.unwrap(),
        WriteOutcome::RefusedRevoked,
        "allowed by nobody"
    );
    allow(&app.core.db, &mini_app, &client, &eve, "chat:write account").await;
    assert_eq!(mini_app.put_token(of_mini_app("chat:read miniapp:account")).await.unwrap(), WriteOutcome::Applied);
    let (reads, writes, web) = (of_mini_app("chat:read"), of_mini_app("chat:write"), of_mini_app("chat:write"));

    let mut tx = app.core.db.begin().await.unwrap();
    assert!(mini_app.drop_scopes(&mut tx, &client, &["chat:write".to_owned()], window()).await.unwrap());
    tx.commit().await.unwrap();
    assert_eq!(mini_app.put_token(writes).await.unwrap(), WriteOutcome::RefusedRevoked, "the scope is gone");
    assert_eq!(mini_app.put_token(reads.clone()).await.unwrap(), WriteOutcome::Applied, "this one is not");

    let mut tx = app.core.db.begin().await.unwrap();
    assert!(mini_app.end_for_everyone(&mut tx, &client, window()).await.unwrap());
    assert!(!screen.of(ConsentKind::MiniAppDraft).end_for_everyone(&mut tx, &client, window()).await.unwrap());
    tx.commit().await.unwrap();
    let late = mini_app.put_token(reads.clone()).await.unwrap();
    assert_eq!(late, WriteOutcome::RefusedRevoked, "the consent is still in the table and stands no more");
    // Allowed again since: what was made before that is still over.
    allow(&app.core.db, &mini_app, &client, &eve, "chat:read").await;
    assert_eq!(mini_app.put_token(reads).await.unwrap(), WriteOutcome::RefusedRevoked, "from before the end");
    assert_eq!(mini_app.put_token(of_mini_app("chat:read")).await.unwrap(), WriteOutcome::Applied, "from after it");
    assert_eq!(screen.put_token(web).await.unwrap(), WriteOutcome::Applied, "from another consent");
}

/// The erasure of accounts, the end of a mini app and the deletion of an
/// application meet in the same rows. Whichever comes first, none of them
/// fails: PostgreSQL ends a deadlock by failing one side.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn erasing_people_while_their_mini_apps_end_deadlocks_nowhere() {
    let Ctx { app, .. } = start().await;
    let store = OAuthStore::new(app.core.db.clone(), app.core.keys.clone(), app.core.api_tokens.clone());
    // A developer has both: the approved copy's and the draft's.
    let kinds = ConsentKind::MINI_APP.map(|kind| store.of(kind));
    for round in 0..12 {
        let new_ids = || (0..4).map(|_| uuid::Uuid::now_v7().to_string()).collect::<Vec<_>>();
        let (clients, people) = (new_ids(), new_ids());
        for client in &clients {
            for person in &people {
                for copy in &kinds {
                    allow(&app.core.db, copy, client, person, "chat:read").await;
                    for _ in 0..3 {
                        let written = copy.put_token(token_of(client, person, "chat:read")).await.unwrap();
                        assert_eq!(written, WriteOutcome::Applied);
                    }
                }
            }
        }
        let mut running = tokio::task::JoinSet::new();
        for person in people {
            let store = store.clone();
            running.spawn(async move { store.remove_subject(&person).await.map(|_| ()) });
        }
        // One application is deleted, one mini app taken out, and two end in one go (developer mode).
        for (n, ending) in
            [&clients[..1], &clients[1..2], &clients[2..]].map(<[String]>::to_vec).into_iter().enumerate()
        {
            let (store, db) = (store.clone(), app.core.db.clone());
            running.spawn(async move {
                if n == 0 {
                    let mut tx = db.begin().await.unwrap();
                    store.end_client(&mut tx, &ending[0], window()).await?;
                    tx.commit().await.unwrap();
                    return clear(&db, &store, &ending[0]).await;
                }
                let mut tx = db.begin().await.unwrap();
                for client in &ending {
                    for kind in ConsentKind::MINI_APP {
                        store.of(kind).end_for_everyone(&mut tx, client, window()).await?;
                    }
                }
                tx.commit().await.unwrap();
                for client in &ending {
                    clear(&db, &store, client).await?;
                }
                Ok(())
            });
        }
        for ended in running.join_all().await {
            ended.unwrap_or_else(|e| panic!("round {round}: {e}"));
        }
        let left: i64 = sqlx::query_scalar(
            "SELECT (SELECT count(*) FROM dev_oauth_access_tokens WHERE client_id = ANY($1))
                  + (SELECT count(*) FROM dev_oauth_consents WHERE client_id = ANY($1))",
        )
        .bind(&clients)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
        assert_eq!(left, 0, "round {round}");
    }
}
