//! A refresh whose answer never reached the client can be repeated for a
//! short while; any other second use of a refresh token ends the session.
use crate::common;

use common::{Browser, Ext, start, unique};
use serde_json::json;
use tokuly_core::auth::ClientMeta;
use tokuly_identity::{IdentityConfig, sessions::Issued};
use uuid::Uuid;

const REFRESH: &str = "tokuly.identity.v1.AuthService/RefreshToken";

/// The app on a phone, on whichever network it is.
fn phone(ip: &str) -> ClientMeta {
    ClientMeta { ip: ip.into(), user_agent: "Tokuly/1 (Android 16)".into(), ..Default::default() }
}

struct Device {
    user: Uuid,
    issued: Issued,
}

/// An account signed in on the phone.
async fn signed_in(ext: &Ext) -> Device {
    let user = ext.app.user("refresh").await.id;
    let row = tokuly_identity::users::get(&ext.app.core, user).await.unwrap();
    let issued = ext.identity.create_session(&row, None, &phone("192.0.2.1")).await.unwrap();
    Device { user, issued }
}

async fn refresh(ext: &Ext, token: &str, client: &ClientMeta) -> Result<Issued, String> {
    ext.identity.refresh_session(token, client).await.map(|(issued, _)| issued).map_err(|e| e.reason.into_owned())
}

/// The last rotation of the session was `seconds` ago.
async fn rotated_ago(ext: &Ext, session: Uuid, seconds: i32) {
    sqlx::query("UPDATE sessions SET rotated_at = now() - make_interval(secs => $2) WHERE id = $1")
        .bind(session)
        .bind(f64::from(seconds))
        .execute(&ext.app.core.db)
        .await
        .unwrap();
}

async fn revoked(ext: &Ext, session: Uuid) -> bool {
    sqlx::query_scalar("SELECT revoked_at IS NOT NULL FROM sessions WHERE id = $1")
        .bind(session)
        .fetch_one(&ext.app.core.db)
        .await
        .unwrap()
}

async fn reuse_logged(ext: &Ext, user: Uuid) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM security_events WHERE user_id = $1 AND type = 'REFRESH_TOKEN_REUSE'")
        .bind(user)
        .fetch_one(&ext.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn a_refresh_whose_answer_was_lost_is_repeated_with_the_same_token() {
    let ext = start(IdentityConfig::default()).await;
    let Device { user, issued } = signed_in(&ext).await;
    let lost = refresh(&ext, &issued.refresh_token, &phone("192.0.2.1")).await.unwrap();

    // Again and again, from another network too: the phone lost the answer by leaving the first.
    for (ago, ip) in [(0, "192.0.2.1"), (20, "198.51.100.7"), (55, "198.51.100.7")] {
        rotated_ago(&ext, issued.session_id, ago).await;
        let again = refresh(&ext, &issued.refresh_token, &phone(ip)).await.unwrap();
        assert_eq!(again.refresh_token, lost.refresh_token, "{ago} s later");
        assert_eq!(again.session_id, issued.session_id);
    }
    // A repeat does not prolong the period: it still counts from the rotation.
    rotated_ago(&ext, issued.session_id, 61).await;
    assert_eq!(refresh(&ext, &issued.refresh_token, &phone("192.0.2.1")).await.unwrap_err(), "REFRESH_INVALID");
    assert!(revoked(&ext, issued.session_id).await);
    assert_eq!(reuse_logged(&ext, user).await, 1);
    assert_eq!(refresh(&ext, &lost.refresh_token, &phone("192.0.2.1")).await.unwrap_err(), "SESSION_EXPIRED");
}

#[tokio::test]
async fn the_token_a_repeat_got_goes_on_as_any_other() {
    let ext = start(IdentityConfig::default()).await;
    let Device { issued, .. } = signed_in(&ext).await;
    let phone = phone("192.0.2.1");
    refresh(&ext, &issued.refresh_token, &phone).await.unwrap();
    let repeated = refresh(&ext, &issued.refresh_token, &phone).await.unwrap();
    let next = refresh(&ext, &repeated.refresh_token, &phone).await.unwrap();
    assert_ne!(next.refresh_token, repeated.refresh_token);
    // Two rotations back is no repeat, however soon.
    assert_eq!(refresh(&ext, &issued.refresh_token, &phone).await.unwrap_err(), "REFRESH_INVALID");
    assert!(revoked(&ext, issued.session_id).await);
}

#[tokio::test]
async fn another_client_repeating_a_refresh_ends_the_session() {
    let ext = start(IdentityConfig::default()).await;
    let here = phone("192.0.2.1");
    let elsewhere = [
        ClientMeta { user_agent: "curl/8".into(), ..here.clone() },
        // The same words, but asking as a browser does.
        ClientMeta { is_web: true, ..here.clone() },
    ];
    for thief in elsewhere {
        let Device { user, issued } = signed_in(&ext).await;
        let current = refresh(&ext, &issued.refresh_token, &here).await.unwrap();
        assert_eq!(refresh(&ext, &issued.refresh_token, &thief).await.unwrap_err(), "REFRESH_INVALID");
        assert!(revoked(&ext, issued.session_id).await);
        assert_eq!(reuse_logged(&ext, user).await, 1);
        assert!(refresh(&ext, &current.refresh_token, &here).await.is_err(), "for everyone");
    }
}

#[tokio::test]
async fn requests_with_one_token_at_once_all_get_the_same_next_one() {
    let ext = start(IdentityConfig::default()).await;
    let Device { user, issued } = signed_in(&ext).await;
    let phone = phone("192.0.2.1");

    // None of them came first: one rotates, the others repeat it.
    let at_once = futures::future::join_all((0..8).map(|_| refresh(&ext, &issued.refresh_token, &phone))).await;
    let next = at_once[0].as_ref().unwrap().refresh_token.clone();
    assert_ne!(next, issued.refresh_token);
    assert!(at_once.iter().all(|answer| answer.as_ref().unwrap().refresh_token == next));

    // Two repeats of a rotation that is over.
    let (one, two) =
        tokio::join!(refresh(&ext, &issued.refresh_token, &phone), refresh(&ext, &issued.refresh_token, &phone));
    assert_eq!((one.unwrap().refresh_token, two.unwrap().refresh_token), (next.clone(), next));
    assert_eq!(reuse_logged(&ext, user).await, 0);
}

#[tokio::test]
async fn another_client_racing_the_rotation_ends_the_session_too() {
    let ext = start(IdentityConfig::default()).await;
    let Device { user, issued } = signed_in(&ext).await;
    let (here, thief) = (phone("192.0.2.1"), ClientMeta { user_agent: "curl/8".into(), ..phone("203.0.113.9") });
    let (one, two) =
        tokio::join!(refresh(&ext, &issued.refresh_token, &here), refresh(&ext, &issued.refresh_token, &thief));
    assert!(one.is_ok() != two.is_ok(), "whoever comes second is refused");
    assert!(revoked(&ext, issued.session_id).await);
    assert_eq!(reuse_logged(&ext, user).await, 1);
}

#[tokio::test]
async fn a_rotation_from_before_the_client_was_kept_can_be_repeated() {
    let ext = start(IdentityConfig::default()).await;
    let Device { issued, .. } = signed_in(&ext).await;
    let next = refresh(&ext, &issued.refresh_token, &phone("192.0.2.1")).await.unwrap();
    sqlx::query("UPDATE sessions SET rotated_by = NULL WHERE id = $1")
        .bind(issued.session_id)
        .execute(&ext.app.core.db)
        .await
        .unwrap();
    let again = refresh(&ext, &issued.refresh_token, &phone("192.0.2.1")).await.unwrap();
    assert_eq!(again.refresh_token, next.refresh_token);
}

#[tokio::test]
async fn a_browser_that_lost_the_answer_keeps_its_session() {
    let ext = start(IdentityConfig::default()).await;
    let mut tab = Browser::new(&ext);
    let tag = unique("tabs");
    let account = json!({
        "email": format!("{tag}@example.com"), "password": "correct horse battery", "handle": tag,
        "displayName": "テスト", "birthdate": "2000-04-02", "acceptTerms": true,
    });
    let signed_up = tab.call("tokuly.identity.v1.AuthService/SignUp", None, account).await;
    assert_eq!(signed_up.status, 200, "{}", signed_up.reason);
    let before = tab.jar["tokuly_rt"].clone();

    // The answer, and the cookie in it, never arrives; then another tab sends the cookie it still has.
    let lost = tab.call(REFRESH, None, json!({})).await;
    tab.jar.insert("tokuly_rt".into(), before.clone());
    let answered = tab.call(REFRESH, None, json!({})).await;
    assert_eq!(answered.status, 200, "{}", answered.reason);
    assert_eq!(answered.cookie("tokuly_rt"), lost.cookie("tokuly_rt"));
    assert_eq!(answered.body["sessionId"], signed_up.body["sessionId"]);

    // Sent once more after the period it is a replay: refused for good, so the dead cookie goes.
    let session = answered.body["sessionId"].as_str().unwrap().parse().unwrap();
    rotated_ago(&ext, session, 61).await;
    tab.jar.insert("tokuly_rt".into(), before);
    let refused = tab.call(REFRESH, None, json!({})).await;
    assert_eq!((refused.status, refused.reason.as_str()), (401, "REFRESH_INVALID"));
    assert!(!tab.jar.contains_key("tokuly_rt"));
    assert!(revoked(&ext, session).await);
}
