//! A refresh whose answer never reached the client can be repeated until the
//! client has one, however long that takes; any other second use of a refresh token ends the session.
use crate::common;

use common::{Browser, Ext, start, unique};
use serde_json::json;
use tokuly_core::auth::{AuthState, ClientMeta};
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

/// A request with an access token, as every process of the server lets it in.
async fn request_with(ext: &Ext, access_token: &str) {
    let state = ext.app.core.tokens.authenticate(access_token).await;
    assert!(matches!(state, AuthState::Authenticated(_)), "{state:?}");
}

/// `seconds` pass for the session.
async fn passed(ext: &Ext, session: Uuid, seconds: i32) {
    sqlx::query(
        "UPDATE sessions SET rotation_used_at = rotation_used_at - make_interval(secs => $2),
                last_active_at = last_active_at - make_interval(secs => $2),
                expires_at = expires_at - make_interval(secs => $2)
         WHERE id = $1",
    )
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
    for (later, ip) in [(0, "192.0.2.1"), (61, "198.51.100.7"), (20 * 24 * 3600, "198.51.100.7")] {
        passed(&ext, issued.session_id, later).await;
        // What it still had from before the rotation says nothing about the answer.
        request_with(&ext, &issued.access_token).await;
        let again = refresh(&ext, &issued.refresh_token, &phone(ip)).await.unwrap();
        assert_eq!(again.refresh_token, lost.refresh_token, "{later} s later");
        assert_eq!(again.session_id, issued.session_id);
    }
    assert_eq!(reuse_logged(&ext, user).await, 0);
    let (active, expires): (bool, bool) = sqlx::query_as(
        "SELECT last_active_at > now() - interval '1 minute', expires_at > now() + interval '20 days'
         FROM sessions WHERE id = $1",
    )
    .bind(issued.session_id)
    .fetch_one(&ext.app.core.db)
    .await
    .unwrap();
    assert!(active && expires, "a repeat counts as being here, like any refresh");
}

/// Every way a refresh is answered: by the rotation, or by a repeat of it.
#[tokio::test]
async fn once_the_answer_is_used_the_replaced_token_is_over_a_moment_later() {
    let ext = start(IdentityConfig::default()).await;
    let phone = phone("192.0.2.1");
    for repeated in [false, true] {
        let Device { user, issued } = signed_in(&ext).await;
        let mut answer = refresh(&ext, &issued.refresh_token, &phone).await.unwrap();
        if repeated {
            answer = refresh(&ext, &issued.refresh_token, &phone).await.unwrap();
        }
        request_with(&ext, &answer.access_token).await;
        // Another tab's request that was under way.
        passed(&ext, issued.session_id, 50).await;
        request_with(&ext, &answer.access_token).await;
        let tab = refresh(&ext, &issued.refresh_token, &phone).await.unwrap();
        assert_eq!(tab.refresh_token, answer.refresh_token);
        // Neither that nor another request prolongs the period.
        request_with(&ext, &tab.access_token).await;
        passed(&ext, issued.session_id, 11).await;
        assert_eq!(refresh(&ext, &issued.refresh_token, &phone).await.unwrap_err(), "REFRESH_INVALID");
        assert!(revoked(&ext, issued.session_id).await);
        assert_eq!(reuse_logged(&ext, user).await, 1);
        assert_eq!(refresh(&ext, &answer.refresh_token, &phone).await.unwrap_err(), "SESSION_EXPIRED");
    }
}

/// Every rotation starts anew: what was used of the one before says nothing of it.
#[tokio::test]
async fn an_answer_lost_after_others_arrived_is_repeated_too() {
    let ext = start(IdentityConfig::default()).await;
    let Device { issued, .. } = signed_in(&ext).await;
    let phone = phone("192.0.2.1");
    let arrived = refresh(&ext, &issued.refresh_token, &phone).await.unwrap();
    request_with(&ext, &arrived.access_token).await;
    passed(&ext, issued.session_id, 900).await;
    let lost = refresh(&ext, &arrived.refresh_token, &phone).await.unwrap();
    passed(&ext, issued.session_id, 3600).await;
    let again = refresh(&ext, &arrived.refresh_token, &phone).await.unwrap();
    assert_eq!(again.refresh_token, lost.refresh_token);
}

/// The app, the browser or the system was updated while the device was offline.
#[tokio::test]
async fn an_updated_client_is_still_the_one_that_lost_the_answer() {
    let ext = start(IdentityConfig::default()).await;
    let Device { issued, .. } = signed_in(&ext).await;
    let lost = refresh(&ext, &issued.refresh_token, &phone("192.0.2.1")).await.unwrap();
    let updated = ClientMeta { user_agent: "Tokuly/2.1 (Android 17)".into(), ..phone("192.0.2.1") };
    let again = refresh(&ext, &issued.refresh_token, &updated).await.unwrap();
    assert_eq!(again.refresh_token, lost.refresh_token);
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

/// The browser asks with the only cookies it has, those from before the answers it lost.
#[tokio::test]
async fn signing_out_after_a_lost_answer_ends_the_sessions_all_the_same() {
    let ext = start(IdentityConfig::default()).await;
    let phone = phone("192.0.2.1");
    let (active, parked) = (signed_in(&ext).await, signed_in(&ext).await);
    for device in [&active, &parked] {
        refresh(&ext, &device.issued.refresh_token, &phone).await.unwrap();
    }
    let mut browser = Browser::new(&ext);
    browser.jar.insert("tokuly_rt".into(), active.issued.refresh_token);
    browser.jar.insert("tokuly_ra".into(), parked.issued.refresh_token);
    let out =
        browser.call("tokuly.identity.v1.AuthService/SignOut", None, json!({ "allAccountsOnDevice": true })).await;
    assert_eq!(out.status, 200, "{}", out.reason);
    assert!(revoked(&ext, active.issued.session_id).await);
    assert!(revoked(&ext, parked.issued.session_id).await);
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

    // Sent once more a while after the answer was used it is a replay: refused for good, so the dead cookie goes.
    let session = answered.body["sessionId"].as_str().unwrap().parse().unwrap();
    request_with(&ext, answered.body["accessToken"].as_str().unwrap()).await;
    passed(&ext, session, 61).await;
    tab.jar.insert("tokuly_rt".into(), before);
    let refused = tab.call(REFRESH, None, json!({})).await;
    assert_eq!((refused.status, refused.reason.as_str()), (401, "REFRESH_INVALID"));
    assert!(!tab.jar.contains_key("tokuly_rt"));
    assert!(revoked(&ext, session).await);
}

/// The phone hangs up as soon as the database has the end of the session: its access token stops all the same.
#[tokio::test]
async fn a_sign_out_whose_request_is_dropped_goes_to_its_end() {
    let ext = start(IdentityConfig::default()).await;
    for all in [false, true] {
        let Device { user, issued } = signed_in(&ext).await;
        request_with(&ext, &issued.access_token).await;
        let sign_out = async {
            if all {
                ext.identity.revoke_all_sessions(user, None).await.map(drop)
            } else {
                ext.identity.revoke_session(user, issued.session_id).await.map(drop)
            }
        };
        let mut sign_out = Box::pin(sign_out);
        while !revoked(&ext, issued.session_id).await {
            let _ = futures::poll!(&mut sign_out);
        }
        drop(sign_out);
        let refused = async {
            while matches!(ext.app.core.tokens.authenticate(&issued.access_token).await, AuthState::Authenticated(_)) {
                tokio::time::sleep(std::time::Duration::from_millis(20)).await;
            }
        };
        tokio::time::timeout(std::time::Duration::from_secs(5), refused).await.expect("the access token stops");
    }
}
