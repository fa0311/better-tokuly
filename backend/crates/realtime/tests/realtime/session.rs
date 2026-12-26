//! The session protocol over WebSocket: handshake, authentication, liveness,
//! delivery, subscriptions, limits and connection hygiene.
use std::{sync::Arc, time::Duration};

use tokio::io::{AsyncReadExt as _, AsyncWriteExt as _};
use tokio_tungstenite::tungstenite::Message;
use tokuly_core::{
    AppError, AppResult, presence,
    realtime::TopicGuard,
    session_state::{AccountRecord, SessionRecord, SessionSource},
};
use tokuly_proto::{
    common::{LatLng, Platform},
    geo::{FriendLocation, GeoEvent, geo_event::Event as GeoEventKind},
    realtime::{Hello, client_frame::Body as ClientBody, server_frame::Body},
};
use tokuly_realtime::RealtimeConfig;
use uuid::Uuid;

use crate::support;
use support::*;

/// A small pushed event that is easy to recognise (and must not be lost).
fn marker(text: &str) -> GeoEvent {
    GeoEvent { event: Some(GeoEventKind::LocationRemovedUserId(text.to_owned())), ..Default::default() }
}

fn marker_text(frame: &tokuly_proto::realtime::ServerFrame) -> Option<String> {
    match frame.event::<GeoEvent>()?.event {
        Some(GeoEventKind::LocationRemovedUserId(text)) => Some(text),
        _ => None,
    }
}

// ───────────────────────────── Hello / Welcome ─────────────────────────────

#[tokio::test]
async fn anonymous_hello_is_welcomed() {
    let harness = Harness::start().await;
    let mut client = harness.ws().await;
    let welcome = client.hello("", true).await;
    assert_eq!(welcome.user_id, "");
    assert_eq!(welcome.transport, "websocket");
    assert!(Uuid::parse_str(&welcome.connection_id).is_ok());
    assert!(welcome.server_time.is_set());
    assert_eq!(welcome.ping_interval_seconds, 25);
    assert_eq!(welcome.api_version, tokuly_api_version::API_VERSION.to_string());
    assert_eq!((welcome.moving_interval_seconds, welcome.stationary_interval_seconds), (5, 60));

    let stats = harness.gateway.stats();
    assert_eq!((stats.websocket_connections, stats.authenticated_connections, stats.user_subscriptions), (1, 0, 0));
}

fn hello_of(api_version: &str, token: &str) -> ClientBody {
    let hello = Hello { access_token: token.to_owned(), api_version: api_version.to_owned(), ..Default::default() };
    ClientBody::Hello(Box::new(hello))
}

/// The version is asked before the token: a client of another one is not told that its session ended.
#[tokio::test]
async fn a_client_of_another_version_is_refused_before_anything_else() {
    let harness = Harness::start().await;
    let own = tokuly_api_version::API_VERSION;
    for (version, reason) in [
        (format!("{}.0", own.major - 1), "CLIENT_OUTDATED"),
        ("nonsense".to_owned(), "CLIENT_OUTDATED"),
        (format!("{}.{}", own.major, own.minor + 1), "SERVER_OUTDATED"),
    ] {
        let mut client = harness.ws().await;
        let answer = client.request(hello_of(&version, "not a token")).await;
        let error = error_of(&answer);
        assert_eq!((error.code.as_str(), error.message.as_str()), ("failed_precondition", reason), "{version}");
        assert!(error.fatal);
        assert!(client.closed().await.is_some());
    }
    // A page of Tokuly's web that names none is one from before pages did.
    let mut client = harness.ws().await;
    let page = Hello { platform: Platform::PLATFORM_WEB.into(), ..Default::default() };
    assert_eq!(error_of(&client.request(ClientBody::Hello(Box::new(page))).await).message, "CLIENT_OUTDATED");

    let mut client = harness.ws().await;
    let welcomed = client.request(hello_of(&own.to_string(), "")).await;
    assert!(matches!(welcomed.body, Some(Body::Welcome(_))));
}

/// A client that only listens for now has the answer to its refresh all the same.
#[tokio::test]
async fn a_hello_with_the_token_of_a_refresh_says_that_its_answer_arrived() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let source = Arc::new(AwaitsConfirmation {
        session: SessionRecord { user_id: alice.id, revoked: false, used_rotation: 0 },
        confirmed: true.into(),
        used_rotation: 0.into(),
    });
    let tokens = &harness.app.core.tokens;
    tokens.register_source(source.clone());
    let (token, _) = tokens.issue(alice.id, alice.session_id, 1).unwrap();
    harness.ws().await.hello(&token, true).await;
    assert_eq!(source.used_rotation.load(std::sync::atomic::Ordering::SeqCst), 1);
}

#[tokio::test]
async fn signed_in_hello_is_welcomed_as_the_user() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let mut client = harness.ws().await;
    let welcome = client.hello(&alice.token, true).await;
    assert_eq!(welcome.user_id, alice.id.to_string());

    let stats = harness.gateway.stats();
    assert_eq!((stats.websocket_connections, stats.authenticated_connections, stats.user_subscriptions), (1, 1, 1));
    assert!(stats.frames_in >= 1 && stats.frames_out >= 1);
}

#[tokio::test]
async fn invalid_tokens_are_fatal_and_say_why() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;

    let mut client = harness.ws().await;
    let reply = client.request(hello_body("not-a-token", true, &[])).await;
    let error = error_of(&reply);
    assert_eq!((error.code.as_str(), error.message.as_str(), error.fatal), ("unauthenticated", "TOKEN_INVALID", true));
    assert_eq!(u16::from(client.closed().await.expect("close frame").code), 4002);

    let expired = short_lived_token(&harness.app, &alice, -60);
    let mut client = harness.ws().await;
    let reply = client.request(hello_body(&expired, true, &[])).await;
    assert_eq!(error_of(&reply).message, "TOKEN_EXPIRED");

    harness.app.identity.revoke_session(alice.id, alice.session_id).await.unwrap();
    let mut client = harness.ws().await;
    let reply = client.request(hello_body(&alice.token, true, &[])).await;
    assert_eq!(error_of(&reply).message, "SESSION_REVOKED");
    assert!(error_of(&reply).fatal);
}

#[tokio::test]
async fn only_ping_works_before_hello() {
    let harness = Harness::start().await;
    let mut client = harness.ws().await;

    let reply = client.request(subscribe_body(&["live:1"])).await;
    let error = error_of(&reply);
    assert_eq!(
        (error.code.as_str(), error.message.as_str(), error.fatal),
        ("failed_precondition", "HELLO_REQUIRED", false)
    );

    let reply = client.request(ping_body(7)).await;
    assert!(matches!(reply.body, Some(Body::Pong(ref pong)) if pong.nonce == 7));

    // The connection is still usable.
    client.hello("", false).await;
}

#[tokio::test]
async fn a_connection_that_never_says_hello_is_closed() {
    let harness =
        Harness::start_with(RealtimeConfig { hello_timeout: Duration::from_millis(300), ..test_config() }).await;
    let mut client = harness.ws().await;
    let frame = client.next().await;
    let error = error_of(&frame);
    assert_eq!((error.message.as_str(), error.fatal), ("HELLO_TIMEOUT", true));
    assert_eq!(u16::from(client.closed().await.expect("close frame").code), 4002);
}

#[tokio::test]
async fn a_connection_can_sign_in_later_but_not_change_user() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let bob = harness.app.user("bob").await;

    let mut client = harness.ws_as(None, true).await;
    harness.app.core.rt.to_user(alice.id, &marker("before sign-in")).await.unwrap();
    assert!(client.stays_quiet().await);

    // Anonymous → signed in, on the same connection.
    let welcome = client.hello(&alice.token, true).await;
    assert_eq!(welcome.user_id, alice.id.to_string());
    harness.app.core.rt.to_user(alice.id, &marker("after sign-in")).await.unwrap();
    assert_eq!(marker_text(&client.next().await).as_deref(), Some("after sign-in"));

    // Presenting the same user again (a refreshed token) is fine.
    let again = harness.app.sign_in(alice.id).await;
    assert_eq!(client.hello(&again.token, true).await.user_id, alice.id.to_string());
    assert_eq!(harness.gateway.stats().authenticated_connections, 1);

    // Becoming someone else is not.
    let reply = client.request(hello_body(&bob.token, true, &[])).await;
    let error = error_of(&reply);
    assert_eq!(
        (error.code.as_str(), error.message.as_str(), error.fatal),
        ("permission_denied", "USER_MISMATCH", true)
    );
}

// ───────────────────────────── Liveness ─────────────────────────────

#[tokio::test]
async fn pings_keep_a_connection_alive_and_silence_ends_it() {
    let cfg = RealtimeConfig {
        ping_interval: Duration::from_millis(200),
        idle_timeout: Duration::from_millis(700),
        ..test_config()
    };
    let harness = Harness::start_with(cfg).await;
    let mut client = harness.ws_as(None, true).await;

    // Twice the idle timeout, but pinging: still connected.
    for nonce in 1..=7u64 {
        tokio::time::sleep(Duration::from_millis(200)).await;
        let reply = client.request(ping_body(nonce)).await;
        let Some(Body::Pong(pong)) = reply.body else { panic!("expected Pong") };
        assert_eq!(pong.nonce, nonce);
        assert!(pong.server_time.is_set());
    }

    // Silent: told why, then closed.
    let frame = client.next().await;
    let error = error_of(&frame);
    assert_eq!((error.message.as_str(), error.fatal), ("IDLE_TIMEOUT", true));
    assert_eq!(u16::from(client.closed().await.expect("close frame").code), 4003);
    eventually("the connection is gone from the stats", async || harness.gateway.stats().websocket_connections == 0)
        .await;
}

// ───────────────────────────── Token lifetime ─────────────────────────────

#[tokio::test]
async fn an_expired_token_can_be_replaced_on_the_same_connection() {
    let harness = Harness::start_with(RealtimeConfig { auth_grace: Duration::from_secs(2), ..test_config() }).await;
    let alice = harness.app.user("alice").await;
    let mut client = harness.ws().await;
    client.hello(&short_lived_token(&harness.app, &alice, 1), true).await;

    // At expiry the gateway asks for a new Hello without dropping the connection.
    let frame = client.next().await;
    let error = error_of(&frame);
    assert_eq!((error.code.as_str(), error.message.as_str(), error.fatal), ("unauthenticated", "TOKEN_EXPIRED", false));
    assert_eq!(frame.reply_to, 0);

    // During the grace period events still flow.
    harness.app.core.rt.to_user(alice.id, &marker("during grace")).await.unwrap();
    assert_eq!(marker_text(&client.next().await).as_deref(), Some("during grace"));

    // A fresh token settles it: well past the grace period the connection lives.
    client.hello(&alice.token, true).await;
    tokio::time::sleep(Duration::from_millis(2500)).await;
    harness.app.core.rt.to_user(alice.id, &marker("after refresh")).await.unwrap();
    assert_eq!(marker_text(&client.next().await).as_deref(), Some("after refresh"));
}

#[tokio::test]
async fn an_expired_token_without_refresh_ends_the_connection() {
    let harness = Harness::start_with(RealtimeConfig { auth_grace: Duration::from_millis(500), ..test_config() }).await;
    let alice = harness.app.user("alice").await;
    let mut client = harness.ws().await;
    client.hello(&short_lived_token(&harness.app, &alice, 1), true).await;

    let warning = client.next().await;
    assert!(!error_of(&warning).fatal);
    let last = client.next().await;
    let error = error_of(&last);
    assert_eq!((error.code.as_str(), error.message.as_str(), error.fatal), ("unauthenticated", "TOKEN_EXPIRED", true));
    assert_eq!(u16::from(client.closed().await.expect("close frame").code), 4002);
}

#[tokio::test]
async fn revoking_a_session_ends_its_connections() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let other_session = harness.app.sign_in(alice.id).await;
    let mut revoked = harness.ws_as(Some(&alice), true).await;
    let mut unaffected = harness.ws_as(Some(&other_session), true).await;

    harness.app.identity.revoke_session(alice.id, alice.session_id).await.unwrap();
    let frame = revoked.next().await;
    let error = error_of(&frame);
    assert_eq!(
        (error.code.as_str(), error.message.as_str(), error.fatal),
        ("unauthenticated", "SESSION_REVOKED", true)
    );
    revoked.closed().await;

    // The user's other session is untouched.
    assert!(matches!(unaffected.request(ping_body(1)).await.body, Some(Body::Pong(_))));
}

/// Corrects a birthdate as staff do.
async fn correct_birthdate(harness: &Harness, user: Uuid, birthdate: chrono::NaiveDate) {
    let mut tx = harness.app.core.db.begin().await.unwrap();
    let stored = harness.app.identity.correct_birthdate_on(&mut tx, user, birthdate, None, "").await.unwrap();
    tx.commit().await.unwrap();
    harness.app.identity.account_changed(stored.changed).await;
}

/// An account that turns out to be under the minimum age loses the
/// connections it has, on every device, and opens none until that is put
/// right (#2062).
#[tokio::test]
async fn an_account_that_becomes_too_young_loses_its_connections() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let other_device = harness.app.sign_in(alice.id).await;
    let bob = harness.app.user("bob").await;
    let mut phone = harness.ws_as(Some(&alice), true).await;
    let mut tablet = harness.ws_as(Some(&other_device), true).await;
    let mut unaffected = harness.ws_as(Some(&bob), true).await;

    let today = chrono::Utc::now().date_naive();
    correct_birthdate(&harness, alice.id, today - chrono::Duration::days(3000)).await;
    for client in [&mut phone, &mut tablet] {
        let frame = client.next().await;
        let error = error_of(&frame);
        assert_eq!(
            (error.code.as_str(), error.message.as_str(), error.fatal),
            ("permission_denied", "ACCOUNT_TOO_YOUNG", true)
        );
        client.closed().await;
    }
    assert!(matches!(unaffected.request(ping_body(1)).await.body, Some(Body::Pong(_))));

    let mut client = harness.ws().await;
    let reply = client.request(hello_body(&alice.token, true, &[])).await;
    let error = error_of(&reply);
    assert_eq!((error.message.as_str(), error.fatal), ("ACCOUNT_TOO_YOUNG", true));

    correct_birthdate(&harness, alice.id, today - chrono::Duration::days(9000)).await;
    harness.ws_as(Some(&alice), true).await;
}

/// The database of a server that asks for a confirmed address first, with an
/// account that has not confirmed its (or has, meanwhile).
struct AwaitsConfirmation {
    session: SessionRecord,
    confirmed: std::sync::atomic::AtomicBool,
    /// The rotation it was told of last.
    used_rotation: std::sync::atomic::AtomicI32,
}

#[async_trait::async_trait]
impl SessionSource for AwaitsConfirmation {
    async fn session(&self, _: Uuid) -> AppResult<Option<SessionRecord>> {
        Ok(Some(self.session.clone()))
    }

    async fn account(&self, user_id: Uuid) -> AppResult<Option<AccountRecord>> {
        let unverified = !self.confirmed.load(std::sync::atomic::Ordering::SeqCst);
        Ok(Some(AccountRecord { user_id, unverified, ..Default::default() }))
    }

    async fn cut_off(&self) -> AppResult<Option<tokuly_core::time::Time>> {
        Ok(None)
    }

    async fn rotation_used(&self, _: uuid::Uuid, rotation: i32) -> AppResult<()> {
        self.used_rotation.store(rotation, std::sync::atomic::Ordering::SeqCst);
        Ok(())
    }
}

/// An account held until it confirms its address loses the connection it
/// has, opens none, and is let in with the token it had once it did.
#[tokio::test]
async fn an_account_with_an_unconfirmed_address_has_no_connection_until_it_confirms() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let mut connected = harness.ws_as(Some(&alice), true).await;
    let source = Arc::new(AwaitsConfirmation {
        session: SessionRecord { user_id: alice.id, revoked: false, used_rotation: 0 },
        confirmed: Default::default(),
        used_rotation: Default::default(),
    });
    let tokens = &harness.app.core.tokens;
    tokens.register_source(source.clone());
    tokens.forget_accounts(&[alice.id]).await;

    let expected = ("permission_denied", "EMAIL_UNVERIFIED", true);
    let frame = connected.next().await;
    let error = error_of(&frame);
    assert_eq!((error.code.as_str(), error.message.as_str(), error.fatal), expected);
    connected.closed().await;
    let mut client = harness.ws().await;
    let reply = client.request(hello_body(&alice.token, true, &[])).await;
    let error = error_of(&reply);
    assert_eq!((error.code.as_str(), error.message.as_str(), error.fatal), expected);

    source.confirmed.store(true, std::sync::atomic::Ordering::SeqCst);
    tokens.forget_accounts(&[alice.id]).await;
    harness.ws_as(Some(&alice), true).await;
}

/// Suspended on another domain's transaction: refused from the commit on,
/// whatever became of signing the account out.
#[tokio::test]
async fn a_suspended_account_loses_its_connections_before_it_is_signed_out() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let mut connected = harness.ws_as(Some(&alice), true).await;
    let mut tx = harness.app.core.db.begin().await.unwrap();
    let changed = tokuly_identity::moderation::set_banned_on(&mut tx, alice.id, Some("spam")).await.unwrap();
    tx.commit().await.unwrap();
    harness.app.identity.account_changed(changed).await;
    assert_eq!(error_of(&connected.next().await).message, "SESSION_REVOKED");
    connected.closed().await;
}

/// Neither Valkey nor the database says what the session may do: the client
/// is told to come back, not that it is signed out.
#[tokio::test]
async fn a_session_that_cannot_be_checked_is_told_to_come_back() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let mut connected = harness.ws_as(Some(&alice), true).await;
    harness.app.core.tokens.register_source(Arc::new(Unreachable));
    harness.app.core.tokens.forget_accounts(&[alice.id]).await;

    let expected = ("unavailable", "SESSION_UNVERIFIABLE", true);
    let frame = connected.next().await;
    let error = error_of(&frame);
    assert_eq!((error.code.as_str(), error.message.as_str(), error.fatal), expected);
    connected.closed().await;
    let mut client = harness.ws().await;
    let reply = client.request(hello_body(&alice.token, true, &[])).await;
    let error = error_of(&reply);
    assert_eq!((error.code.as_str(), error.message.as_str(), error.fatal), expected);
    // A guest has no session to check.
    harness.ws_as(None, true).await;
}

struct Unreachable;

#[async_trait::async_trait]
impl SessionSource for Unreachable {
    async fn session(&self, _: Uuid) -> AppResult<Option<SessionRecord>> {
        Err(AppError::internal(anyhow::anyhow!("the database is down")))
    }

    async fn account(&self, _: Uuid) -> AppResult<Option<AccountRecord>> {
        Err(AppError::internal(anyhow::anyhow!("the database is down")))
    }

    async fn cut_off(&self) -> AppResult<Option<tokuly_core::time::Time>> {
        Err(AppError::internal(anyhow::anyhow!("the database is down")))
    }

    async fn rotation_used(&self, _: uuid::Uuid, _: i32) -> AppResult<()> {
        Err(AppError::internal(anyhow::anyhow!("the database is down")))
    }
}

// ───────────────────────────── Delivery ─────────────────────────────

#[tokio::test]
async fn user_events_reach_every_connection_of_that_user_only() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let bob = harness.app.user("bob").await;
    let mut phone = harness.ws_as(Some(&alice), true).await;
    let mut laptop = harness.ws_as(Some(&alice), false).await;
    let mut bobs = harness.ws_as(Some(&bob), true).await;
    let mut anonymous = harness.ws_as(None, true).await;

    harness.app.core.rt.to_user(alice.id, &marker("for alice")).await.unwrap();
    for client in [&mut phone, &mut laptop] {
        let frame = client.next().await;
        assert_eq!(marker_text(&frame).as_deref(), Some("for alice"));
        assert_eq!((frame.reply_to, frame.topic.as_str()), (0, ""));
    }
    assert!(bobs.stays_quiet().await);
    assert!(anonymous.stays_quiet().await);

    // Two connections of one user share a single bus subscription.
    let stats = harness.gateway.stats();
    assert_eq!((stats.authenticated_connections, stats.user_subscriptions), (3, 2));

    // The subscription goes when the last connection of the user does.
    phone.close().await;
    laptop.close().await;
    eventually("alice's bus subscription is dropped", async || harness.gateway.stats().user_subscriptions == 1).await;
}

#[tokio::test]
async fn topic_events_follow_subscriptions() {
    let harness = Harness::start().await;
    let topic = unique_topic("live");
    let mut viewer = harness.ws_as(None, true).await;
    let mut bystander = harness.ws_as(None, true).await;

    assert!(is_ack(&viewer.request(subscribe_body(&[&topic])).await));
    harness.app.core.rt.to_topic(&topic, &marker("on air")).await.unwrap();
    let frame = viewer.next_where(|frame| !is_topic_stats(frame)).await;
    assert_eq!((marker_text(&frame).as_deref(), frame.topic.as_str()), (Some("on air"), topic.as_str()));
    assert!(bystander.stays_quiet().await);

    // Subscribing twice changes nothing: one copy per event.
    assert!(is_ack(&viewer.request(subscribe_body(&[&topic])).await));
    harness.app.core.rt.to_topic(&topic, &marker("once")).await.unwrap();
    assert_eq!(marker_text(&viewer.next_where(|frame| !is_topic_stats(frame)).await).as_deref(), Some("once"));
    assert!(viewer.stays_quiet().await);

    assert!(is_ack(&viewer.request(unsubscribe_body(&[&topic])).await));
    harness.app.core.rt.to_topic(&topic, &marker("missed")).await.unwrap();
    assert!(viewer.stays_quiet().await);
    eventually("the topic's bus subscription is dropped", async || harness.gateway.stats().topic_subscriptions == 0)
        .await;
}

#[tokio::test]
async fn a_topic_frame_skips_the_users_it_leaves_out() {
    let harness = Harness::start().await;
    let topic = unique_topic("live");
    let (blocked, banned, fan) =
        (harness.app.user("blocked").await, harness.app.user("banned").await, harness.app.user("fan").await);
    let mut viewers = Vec::new();
    for user in [&blocked, &banned, &fan] {
        let mut viewer = harness.ws_as(Some(user), true).await;
        assert!(is_ack(&viewer.request(subscribe_body(&[&topic])).await));
        viewers.push(viewer);
    }
    let mut guest = harness.ws_as(None, true).await;
    assert!(is_ack(&guest.request(subscribe_body(&[&topic])).await));

    let except = [blocked.id, banned.id, blocked.id];
    harness.app.core.rt.to_topic_except(&topic, &marker("hello"), &except).await.unwrap();
    let [to_blocked, to_banned, to_fan] = &mut viewers[..] else { unreachable!() };
    assert_eq!(marker_text(&to_fan.next_where(|frame| !is_topic_stats(frame)).await).as_deref(), Some("hello"));
    assert_eq!(marker_text(&guest.next_where(|frame| !is_topic_stats(frame)).await).as_deref(), Some("hello"));
    for left_out in [to_blocked, to_banned] {
        assert!(left_out.stays_quiet().await, "a left-out user gets nothing");
    }
    // An empty list is an ordinary publish.
    harness.app.core.rt.to_topic_except(&topic, &marker("everyone"), &[]).await.unwrap();
    for viewer in &mut viewers {
        let frame = viewer.next_where(|frame| !is_topic_stats(frame)).await;
        assert_eq!(marker_text(&frame).as_deref(), Some("everyone"));
    }
    // For some alone: nobody else gets it, nor a visitor.
    harness.app.core.rt.to_topic_only(&topic, &marker("for one"), &[fan.id]).await.unwrap();
    let [to_blocked, to_banned, to_fan] = &mut viewers[..] else { unreachable!() };
    assert_eq!(marker_text(&to_fan.next_where(|frame| !is_topic_stats(frame)).await).as_deref(), Some("for one"));
    assert_eq!(marker_text(&guest.next_where(|frame| !is_topic_stats(frame)).await).as_deref(), Some("everyone"));
    for other in [to_blocked, to_banned, &mut guest] {
        assert!(other.stays_quiet().await, "it is not for them");
    }
    // Bounded: a longer list is refused, not sent to everyone.
    let many: Vec<Uuid> = (0..=tokuly_core::realtime::MAX_EXCEPT).map(|_| Uuid::now_v7()).collect();
    let refused = harness.app.core.rt.to_topic_except(&topic, &marker("too many"), &many).await.unwrap_err();
    assert_eq!(refused.reason, "TOO_MANY_EXCEPTIONS");
}

#[tokio::test]
async fn hello_can_subscribe_right_away() {
    let harness = Harness::start().await;
    let (first, second) = (unique_topic("live"), unique_topic("party"));
    let mut client = harness.ws().await;
    let reply = client.request(hello_body("", true, &[&first, &second])).await;
    assert!(matches!(reply.body, Some(Body::Welcome(_))));

    harness.app.core.rt.to_topic(&second, &marker("party time")).await.unwrap();
    assert_eq!(marker_text(&client.next_where(|frame| !is_topic_stats(frame)).await).as_deref(), Some("party time"));

    // A Hello with a bad topic is refused as a whole, but may be corrected.
    let mut client = harness.ws().await;
    let reply = client.request(hello_body("", true, &[&first, "not a topic"])).await;
    let error = error_of(&reply);
    assert_eq!(
        (error.code.as_str(), error.message.as_str(), error.fatal),
        ("invalid_argument", "TOPIC_INVALID", false)
    );
    let reply = client.request(ping_body(1)).await;
    assert!(matches!(reply.body, Some(Body::Pong(_))));
    let reply = client.request(subscribe_body(&[&first])).await;
    assert_eq!(error_of(&reply).message, "HELLO_REQUIRED");
    client.hello("", true).await;
}

#[tokio::test]
async fn subscriptions_are_validated_and_limited() {
    let harness = Harness::start_with(RealtimeConfig { max_topics: 3, ..test_config() }).await;
    let mut client = harness.ws_as(None, true).await;
    let topics: Vec<String> = (0..4).map(|_| unique_topic("live")).collect();
    let names: Vec<&str> = topics.iter().map(String::as_str).collect();

    for invalid in ["live", "live:", "LIVE:1", "live:a b", "live:*", "live:>", "live:a.b"] {
        let reply = client.request(subscribe_body(&[invalid])).await;
        let error = error_of(&reply);
        assert_eq!(
            (error.code.as_str(), error.message.as_str(), error.fatal),
            ("invalid_argument", "TOPIC_INVALID", false),
            "{invalid}"
        );
    }

    // One bad name spoils the request: nothing of it is subscribed.
    let reply = client.request(subscribe_body(&[names[0], "nope"])).await;
    assert_eq!(error_of(&reply).message, "TOPIC_INVALID");
    harness.app.core.rt.to_topic(names[0], &marker("unheard")).await.unwrap();
    assert!(client.stays_quiet().await);

    // More than the limit in one request, or in total.
    let reply = client.request(subscribe_body(&names)).await;
    let error = error_of(&reply);
    assert_eq!((error.code.as_str(), error.message.as_str()), ("resource_exhausted", "TOO_MANY_TOPICS"));
    assert!(is_ack(&client.request(subscribe_body(&names[..3])).await));
    let reply = client.request(subscribe_body(&names[3..])).await;
    assert_eq!(error_of(&reply).message, "TOO_MANY_TOPICS");

    // Unsubscribing makes room again; unknown topics are ignored.
    assert!(is_ack(&client.request(unsubscribe_body(&[names[0], "live:unknown"])).await));
    assert!(is_ack(&client.request(subscribe_body(&names[3..])).await));
    assert_eq!(harness.gateway.stats().topic_subscriptions, 3);
}

struct OnlyFor(Uuid);

#[async_trait::async_trait]
impl TopicGuard for OnlyFor {
    async fn may_subscribe(&self, subscriber: Option<Uuid>, _topic: &str) -> AppResult<bool> {
        Ok(subscriber == Some(self.0))
    }
}

#[tokio::test]
async fn where_guests_are_kept_out_anonymous_connections_follow_only_capabilities() {
    let harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let guards = &harness.app.core.topic_guards;
    // What the server does at start-up when `guest_viewing` is off, and what
    // the domain owning `share:*` topics does when it is constructed.
    guards.let_guests_in(false);
    guards.open_to_anyone("share");
    let content = unique_topic("live");
    let share = unique_topic("share");

    let mut anonymous = harness.ws_as(None, true).await;
    let reply = anonymous.request(subscribe_body(&[&content])).await;
    let error = error_of(&reply);
    assert_eq!(
        (error.code.as_str(), error.message.as_str(), error.fatal),
        ("permission_denied", "TOPIC_FORBIDDEN", false)
    );
    harness.app.core.rt.to_topic(&content, &marker("for accounts")).await.unwrap();
    assert!(anonymous.stays_quiet().await);
    // A topic named in Hello is refused the same way, without failing the Hello.
    let mut late = harness.ws().await;
    let id = late.send(hello_body("", true, &[&content])).await;
    let mut refused = Vec::new();
    loop {
        let frame = late.next_where(|frame| !is_topic_stats(frame)).await;
        match frame.body {
            Some(Body::Welcome(_)) => {
                assert_eq!(frame.reply_to, id);
                break;
            }
            Some(Body::Unsubscribed(unsubscribed)) => refused.push((unsubscribed.topic, unsubscribed.reason)),
            other => panic!("unexpected frame before Welcome: {other:?}"),
        }
    }
    assert_eq!(refused, vec![(content.clone(), "TOPIC_FORBIDDEN".to_owned())]);
    // A share link opens to anyone.
    assert!(is_ack(&anonymous.request(subscribe_body(&[&share])).await));
    // Accounts are not affected.
    let mut signed_in = harness.ws_as(Some(&alice), true).await;
    assert!(is_ack(&signed_in.request(subscribe_body(&[&content])).await));

    // Where guests are let in, anonymous connections follow content again.
    guards.let_guests_in(true);
    assert!(is_ack(&anonymous.request(subscribe_body(&[&content])).await));
}

#[tokio::test]
async fn guarded_topics_are_only_open_to_those_the_domain_admits() {
    let harness = Harness::start().await;
    let member = harness.app.user("member").await;
    let stranger = harness.app.user("stranger").await;
    // What the domain owning `party:*` topics does when it is constructed.
    harness.app.core.topic_guards.register("party", Arc::new(OnlyFor(member.id)));
    let topic = unique_topic("party");

    for outsider in [None, Some(&stranger)] {
        let mut client = harness.ws_as(outsider, true).await;
        let reply = client.request(subscribe_body(&[&topic])).await;
        let error = error_of(&reply);
        assert_eq!(
            (error.code.as_str(), error.message.as_str(), error.fatal),
            ("permission_denied", "TOPIC_FORBIDDEN", false)
        );
        harness.app.core.rt.to_topic(&topic, &marker("members only")).await.unwrap();
        assert!(client.stays_quiet().await);
        // Other kinds of topics are unaffected.
        assert!(is_ack(&client.request(subscribe_body(&[&unique_topic("live")])).await));
    }

    let mut client = harness.ws_as(Some(&member), true).await;
    assert!(is_ack(&client.request(subscribe_body(&[&topic])).await));
    // The guard also covers topics named in Hello. A refusal there does not
    // refuse the Hello (a client reconnecting with a topic it lost access to
    // would never be welcomed again): it is told, then welcomed with the rest.
    let mut anonymous = harness.ws().await;
    let open = unique_topic("live");
    let id = anonymous.send(hello_body("", true, &[&topic, &open])).await;
    let told = anonymous.next_where(|frame| !is_topic_stats(frame)).await;
    let Some(Body::Unsubscribed(unsubscribed)) = told.body else { panic!("Unsubscribed first, got {told:?}") };
    assert!(matches!(anonymous.reply_to(id).await.body, Some(Body::Welcome(_))));
    assert_eq!(
        (told.topic.as_str(), unsubscribed.topic.as_str(), unsubscribed.reason.as_str()),
        (topic.as_str(), topic.as_str(), "TOPIC_FORBIDDEN")
    );
    harness.app.core.rt.to_topic(&topic, &marker("members only")).await.unwrap();
    harness.app.core.rt.to_topic(&open, &marker("open")).await.unwrap();
    assert_eq!(marker_text(&anonymous.next_where(|frame| marker_text(frame).is_some()).await).as_deref(), Some("open"));
}

// ───────────────────────────── Malformed input ─────────────────────────────

#[tokio::test]
async fn malformed_frames_are_answered_not_crashed_on() {
    let harness = Harness::start().await;

    // Not protobuf: an error for "frame 0", the connection stays.
    let mut client = harness.ws_as(None, true).await;
    client.send_raw(Message::Binary(vec![0xff; 12].into())).await;
    let frame = client.next().await;
    let error = error_of(&frame);
    assert_eq!(
        (frame.reply_to, error.code.as_str(), error.message.as_str(), error.fatal),
        (0, "invalid_argument", "FRAME_INVALID", false)
    );

    // A frame without a body.
    client.send_frame(tokuly_proto::realtime::ClientFrame { id: 77, ..Default::default() }).await;
    let reply = client.reply_to(77).await;
    assert_eq!(error_of(&reply).message, "FRAME_INVALID");
    assert!(harness.gateway.stats().frames_rejected >= 2);

    // Text messages are a protocol violation.
    client.send_raw(Message::text("hello?")).await;
    let frame = client.next().await;
    let error = error_of(&frame);
    assert_eq!((error.message.as_str(), error.fatal), ("BINARY_FRAMES_ONLY", true));
    client.closed().await;

    // So is a frame over the size limit.
    let mut client = harness.ws_as(None, true).await;
    client.send_raw(Message::Binary(vec![0u8; 70 * 1024].into())).await;
    let frame = client.next().await;
    let error = error_of(&frame);
    assert_eq!((error.message.as_str(), error.fatal), ("FRAME_TOO_LARGE", true));
    client.closed().await;
}

// ───────────────────────────── HTTP surface ─────────────────────────────

#[tokio::test]
async fn foreign_origins_are_refused() {
    let harness = Harness::start().await;
    let addr = harness.addrs.websocket;

    let refused =
        WsClient::connect_with(addr, WsOptions { origin: Some("https://evil.example"), ..Default::default() })
            .await
            .err()
            .expect("refused");
    assert!(refused.contains("403"), "{refused}");
    assert_eq!(harness.gateway.stats().connections_refused, 1);

    // The app's own origin, local dev servers (development mode) and
    // clients without an Origin header (native apps) are fine.
    for origin in [Some("http://localhost:8080"), Some("http://localhost:5173"), Some("tauri://localhost"), None] {
        let mut client = WsClient::connect_with(addr, WsOptions { origin, ..Default::default() })
            .await
            .unwrap_or_else(|e| panic!("{origin:?}: {e}"));
        client.hello("", true).await;
    }
    // React Native makes up an Origin from the address it connects to.
    let own = format!("http://{addr}");
    assert!(WsClient::connect_with(addr, WsOptions { origin: Some(&own), ..Default::default() }).await.is_ok());
}

#[tokio::test]
async fn healthz_answers_and_other_paths_do_not_upgrade() {
    let harness = Harness::start().await;
    let get = |path: &'static str| async move {
        let mut tcp = tokio::net::TcpStream::connect(harness.addrs.websocket).await.unwrap();
        tcp.write_all(format!("GET {path} HTTP/1.1\r\nHost: gateway\r\nConnection: close\r\n\r\n").as_bytes())
            .await
            .unwrap();
        let mut response = String::new();
        tcp.read_to_string(&mut response).await.unwrap();
        response
    };
    let health = get("/healthz").await;
    assert!(health.starts_with("HTTP/1.1 200") && health.ends_with("ok"), "{health}");
    assert!(get("/").await.starts_with("HTTP/1.1 404"));
    // A plain GET on the WebSocket path is not an upgrade.
    assert!(!get("/rt/ws").await.starts_with("HTTP/1.1 200"));
}

#[tokio::test]
async fn connections_beyond_the_limit_are_refused() {
    let harness = Harness::start_with(RealtimeConfig { max_connections: 2, ..test_config() }).await;
    let _first = harness.ws_as(None, true).await;
    let second = harness.ws_as(None, true).await;
    let refused = WsClient::connect_with(harness.addrs.websocket, WsOptions::default()).await.err().expect("refused");
    assert!(refused.contains("503"), "{refused}");

    second.close().await;
    eventually("a slot is free again", async || harness.gateway.stats().websocket_connections == 1).await;
    harness.ws_as(None, true).await;
}

#[tokio::test]
async fn one_address_may_only_hold_so_many_connections() {
    let harness = Harness::start_with(RealtimeConfig { max_connections_per_ip: 2, ..test_config() }).await;
    let addr = harness.addrs.websocket;
    let _first = harness.ws_as(None, true).await;
    let second = harness.ws_as(None, true).await;
    let refused = WsClient::connect_with(addr, WsOptions::default()).await.err().expect("refused");
    assert!(refused.contains("429"), "{refused}");
    // WebTransport draws on the same allowance.
    let hashes = harness.endpoints().await.webtransport_cert_hashes;
    assert!(WtClient::connect(&harness.wt_url(), &hashes).await.is_err());
    assert_eq!(harness.gateway.stats().connections_refused, 2);

    // The test connects from loopback, where the gateway expects its edge
    // proxy: clients the proxy names are counted on their own...
    let via_proxy = async |forwarded_for: &'static str| {
        WsClient::connect_with(addr, WsOptions { forwarded_for: &[forwarded_for], ..Default::default() }).await
    };
    let _third = via_proxy("203.0.113.7").await.expect("another client address");
    // ...by the address the proxy saw, not by what the client claims to the left of it.
    let _fourth = via_proxy("198.51.100.1, 203.0.113.7").await.expect("second connection of that address");
    let refused = via_proxy("198.51.100.2, 203.0.113.7").await.err().expect("third connection of that address");
    assert!(refused.contains("429"), "{refused}");
    assert!(via_proxy("203.0.113.8").await.is_ok());

    // A closed connection frees its slot.
    second.close().await;
    eventually("the slot is free again", async || WsClient::connect_with(addr, WsOptions::default()).await.is_ok())
        .await;
}

#[tokio::test]
async fn forwarded_addresses_from_untrusted_peers_are_ignored() {
    // Exposed directly, no proxy in front: nobody may name their own address.
    let cfg = RealtimeConfig { max_connections_per_ip: 1, trusted_proxies: Vec::new(), ..test_config() };
    let harness = Harness::start_with(cfg).await;
    let claiming = async |forwarded_for: &'static str| {
        WsClient::connect_with(
            harness.addrs.websocket,
            WsOptions { forwarded_for: &[forwarded_for], ..Default::default() },
        )
        .await
    };
    let _held = claiming("203.0.113.7").await.expect("the first connection");
    let refused = claiming("203.0.113.8").await.err().expect("posing as someone else does not get around the limit");
    assert!(refused.contains("429"), "{refused}");
}

#[tokio::test]
async fn the_clients_own_forwarded_field_does_not_pick_its_address() {
    // A proxy that adds its entry as a field of its own (HAProxy) leaves the
    // field the client sent first: the whole chain is read, not that field.
    let harness = Harness::start_with(RealtimeConfig { max_connections_per_ip: 1, ..test_config() }).await;
    let claiming = async |claim: &'static str| {
        let fields = [claim, "203.0.113.7"];
        WsClient::connect_with(harness.addrs.websocket, WsOptions { forwarded_for: &fields, ..Default::default() })
            .await
    };
    let _held = claiming("198.51.100.1").await.expect("the first connection");
    let refused = claiming("198.51.100.2").await.err().expect("a new claim does not get around the limit");
    assert!(refused.contains("429"), "{refused}");
}

#[tokio::test]
async fn the_per_address_limit_can_be_switched_off() {
    let harness = Harness::start_with(RealtimeConfig { max_connections_per_ip: 0, ..test_config() }).await;
    let mut clients = Vec::new();
    for _ in 0..12 {
        clients.push(harness.ws_as(None, true).await);
    }
    assert_eq!(harness.gateway.stats().websocket_connections, 12);
}

// ───────────────────────────── Slow consumers ─────────────────────────────

/// A friend's position, padded so that a few hundred of them fill the
/// socket buffers of a client that is not reading.
fn bulky_location(sequence: u32) -> GeoEvent {
    let location = FriendLocation {
        user_id: sequence.to_string(),
        position: LatLng { lat: 35.6595, lng: 139.7005, ..Default::default() }.into(),
        place_name: "x".repeat(48 * 1024),
        ..Default::default()
    };
    GeoEvent { event: Some(GeoEventKind::Location(Box::new(location))), ..Default::default() }
}

#[tokio::test]
async fn a_stalled_client_loses_positions_then_its_connection_without_slowing_others() {
    let cfg = RealtimeConfig { queue_frames: 8, queue_droppable_frames: 4, ..test_config() };
    let harness = Harness::start_with(cfg).await;
    let alice = harness.app.user("alice").await;

    // Two devices of one user: one reads, the other has a tiny receive
    // buffer and never reads, so the gateway's writes to it stall.
    let mut healthy = harness.ws_as(Some(&alice), true).await;
    let mut stalled =
        WsClient::connect_with(harness.addrs.websocket, WsOptions { receive_buffer: Some(4096), ..Default::default() })
            .await
            .unwrap();
    stalled.hello(&alice.token, true).await;

    // Positions are droppable: once the stalled client's socket is full its
    // queue sheds the oldest ones, while the healthy client gets every one.
    let mut sent = 0u32;
    while harness.gateway.stats().frames_dropped == 0 {
        assert!(sent < 2000, "the stalled client never fell behind");
        harness.app.core.rt.to_user(alice.id, &bulky_location(sent)).await.unwrap();
        let frame = healthy.next().await;
        let Some(event) = frame.event::<GeoEvent>() else { panic!("expected the position") };
        let Some(GeoEventKind::Location(location)) = event.event else { panic!("expected a location") };
        assert_eq!(location.user_id, sent.to_string(), "the healthy client misses nothing");
        sent += 1;
    }
    let stats = harness.gateway.stats();
    assert_eq!(
        (stats.slow_consumer_disconnects, stats.websocket_connections),
        (0, 2),
        "dropping positions never disconnects"
    );

    // Reliable frames cannot be shed: a backlog over the limit ends the
    // stalled connection. The healthy one keeps receiving in order.
    for sequence in 0..12 {
        harness.app.core.rt.to_user(alice.id, &marker(&format!("reliable {sequence}"))).await.unwrap();
        let frame = healthy.next_where(|frame| marker_text(frame).is_some()).await;
        assert_eq!(marker_text(&frame), Some(format!("reliable {sequence}")));
    }
    eventually("the stalled client is disconnected", async || {
        let stats = harness.gateway.stats();
        stats.slow_consumer_disconnects == 1 && stats.websocket_connections == 1
    })
    .await;
    assert!(matches!(healthy.request(ping_body(1)).await.body, Some(Body::Pong(_))));
    drop(stalled);
}

// ───────────────────────────── Shutdown ─────────────────────────────

#[tokio::test]
async fn shutdown_says_goodbye_and_cleans_up() {
    let mut harness = Harness::start().await;
    let alice = harness.app.user("alice").await;
    let topic = unique_topic("live");
    let mut client = harness.ws_as(Some(&alice), true).await;
    assert!(is_ack(&client.request(subscribe_body(&[&topic])).await));
    let cache = harness.app.core.cache.clone();
    eventually("alice is online and counted", async || {
        presence::is_online(&cache, alice.id).await.unwrap()
            && presence::topic_audience(&cache, &topic).await.unwrap() == 1
    })
    .await;

    harness.app.core.shutdown.cancel();
    let frame = client.next_where(|frame| matches!(frame.body, Some(Body::Error(_)))).await;
    let error = error_of(&frame);
    assert_eq!((error.code.as_str(), error.message.as_str(), error.fatal), ("unavailable", "SHUTTING_DOWN", true));
    assert_eq!(u16::from(client.closed().await.expect("close frame").code), 4001);

    harness.stopped().await.expect("clean shutdown");
    assert!(!presence::is_online(&cache, alice.id).await.unwrap());
    assert_eq!(presence::topic_audience(&cache, &topic).await.unwrap(), 0);
    assert_eq!(harness.gateway.stats().websocket_connections, 0);
    // The listener is gone.
    assert!(tokio::net::TcpStream::connect(harness.addrs.websocket).await.is_err());
}
