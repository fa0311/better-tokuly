//! Several accounts on one device and switching between them, as a browser
//! (cookies) and as a native app (tokens in the body).
use crate::common;

use common::{Browser, Ext, start, unique};
use serde_json::json;
use tokuly_core::auth::ClientMeta;
use tokuly_identity::IdentityConfig;
use tokuly_proto::identity::*;
use tokuly_testkit::TestUser;

const PASSWORD: &str = "correct horse battery";

fn sign_up_json(tag: &str, add_account: bool) -> serde_json::Value {
    json!({
        "email": format!("{tag}@example.com"), "password": PASSWORD, "handle": tag, "displayName": "テスト",
        "birthdate": "2000-04-02", "acceptTerms": true, "addAccount": add_account,
    })
}

fn sign_up_request(tag: &str) -> SignUpRequest {
    SignUpRequest {
        email: format!("{tag}@example.com"),
        password: PASSWORD.into(),
        handle: tag.to_owned(),
        display_name: "テスト".into(),
        birthdate: "2000-04-02".into(),
        accept_terms: true,
        ..Default::default()
    }
}

async fn security_log(ext: &Ext, user_id: &str) -> Vec<String> {
    sqlx::query_scalar("SELECT type FROM security_events WHERE user_id = $1::uuid ORDER BY id")
        .bind(user_id)
        .fetch_all(&ext.app.core.db)
        .await
        .unwrap()
}

/// Whether each live session of an account is parked.
async fn parked(ext: &Ext, user_id: &str) -> Vec<bool> {
    sqlx::query_scalar("SELECT parked_at IS NOT NULL FROM sessions WHERE user_id = $1::uuid AND revoked_at IS NULL")
        .bind(user_id)
        .fetch_all(&ext.app.core.db)
        .await
        .unwrap()
}

fn user_id(answer: &serde_json::Value) -> String {
    answer["me"]["user"]["id"].as_str().unwrap().to_owned()
}

#[tokio::test]
async fn a_browser_holds_several_accounts_and_switches_between_them() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    let (a, b) = (unique("main"), unique("ura"));

    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&a, false)).await;
    assert_eq!(first.status, 200, "{}", first.reason);
    let a_id = user_id(&first.body);
    let a_token = first.body["accessToken"].as_str().unwrap().to_owned();
    let a_refresh = browser.jar["tokuly_rt"].clone();

    // A second account, added beside the first: the first is parked.
    let second = browser.call("tokuly.identity.v1.AuthService/SignUp", Some(&a_token), sign_up_json(&b, true)).await;
    assert_eq!(second.status, 200, "{}", second.reason);
    let b_id = user_id(&second.body);
    assert_eq!(second.cookie("tokuly_ra").as_deref(), Some(a_refresh.as_str()));
    assert_ne!(browser.jar["tokuly_rt"], a_refresh);
    let b_token = second.body["accessToken"].as_str().unwrap().to_owned();

    // The parked token is not good for a plain refresh.
    let mut thief = Browser::new(&ext);
    thief.jar.insert("tokuly_rt".into(), a_refresh.clone());
    let refused = thief.call("tokuly.identity.v1.AuthService/RefreshToken", None, json!({})).await;
    assert_eq!(refused.reason, "SWITCH_REQUIRED");

    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let accounts = listed.body["accounts"].as_array().unwrap();
    assert_eq!(accounts.len(), 2);
    assert_eq!(accounts[0]["user"]["id"], json!(b_id));
    assert_eq!(accounts[0]["active"], json!(true));
    assert_eq!(accounts[1]["user"]["id"], json!(a_id));
    assert_eq!(listed.body["limit"], json!(5));
    let a_session = accounts[1]["sessionId"].as_str().unwrap().to_owned();

    // Switch back to A, no password asked.
    let switched = browser
        .call("tokuly.identity.v1.AuthService/SwitchAccount", Some(&b_token), json!({ "sessionId": a_session }))
        .await;
    assert_eq!(switched.status, 200, "{}", switched.reason);
    assert_eq!(user_id(&switched.body), a_id);
    assert_eq!(switched.body["sessionId"], json!(a_session), "the same session, rotated");
    assert_ne!(browser.jar["tokuly_rt"], a_refresh);
    let refreshed = browser.call("tokuly.identity.v1.AuthService/RefreshToken", None, json!({})).await;
    assert_eq!(user_id(&refreshed.body), a_id);
    assert!(security_log(&ext, &a_id).await.contains(&"ACCOUNT_SWITCHED".to_owned()));
    let a_access = refreshed.body["accessToken"].as_str().unwrap().to_owned();

    // A's device list shows the switch; nothing of A names B.
    let a_user = TestUser {
        id: a_id.parse().unwrap(),
        handle: a.clone(),
        token: a_access.clone(),
        session_id: a_session.parse().unwrap(),
    };
    let sessions: ListSessionsResponse = ext
        .app
        .call("tokuly.identity.v1.AccountService/ListSessions", Some(&a_user), &ListSessionsRequest::default())
        .await
        .unwrap();
    assert_eq!(sessions.sessions.len(), 1);
    assert!(sessions.sessions[0].last_switched_at.as_option().is_some() && !sessions.sessions[0].parked);
    let a_rows: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM security_events WHERE user_id = $1::uuid AND (attrs::text LIKE '%' || $2 || '%' OR attrs::text LIKE '%' || $3 || '%')",
    )
    .bind(&a_id)
    .bind(&b_id)
    .bind(&b)
    .fetch_one(&ext.app.core.db)
    .await
    .unwrap();
    assert_eq!(a_rows, 0, "A's security log does not name B");
    let b_sessions: Vec<bool> =
        sqlx::query_scalar("SELECT added_by_switch FROM sessions WHERE user_id = $1::uuid AND revoked_at IS NULL")
            .bind(&b_id)
            .fetch_all(&ext.app.core.db)
            .await
            .unwrap();
    assert_eq!(b_sessions, [true], "B shows it was added beside another account");

    // Signing A out leaves B on the device.
    let _ = browser.call("tokuly.identity.v1.AuthService/SignOut", Some(&a_access), json!({})).await;
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let accounts = listed.body["accounts"].as_array().unwrap();
    assert_eq!(accounts.len(), 1);
    assert_eq!(accounts[0]["user"]["id"], json!(b_id));
    assert!(!accounts[0]["active"].as_bool().unwrap_or(false));
    let b_session = accounts[0]["sessionId"].as_str().unwrap().to_owned();
    let switched =
        browser.call("tokuly.identity.v1.AuthService/SwitchAccount", None, json!({ "sessionId": b_session })).await;
    assert_eq!(user_id(&switched.body), b_id);

    // Removing a parked account signs it out of this device only.
    let c = unique("creator");
    let third = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&c, true)).await;
    let c_id = user_id(&third.body);
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let parked_b = listed.body["accounts"].as_array().unwrap().iter().find(|a| a["user"]["id"] == json!(b_id)).unwrap()
        ["sessionId"]
        .clone();
    let removed = browser
        .call("tokuly.identity.v1.AuthService/RemoveDeviceAccount", None, json!({ "sessionId": parked_b }))
        .await;
    assert_eq!(removed.status, 200, "{}", removed.reason);
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let ids: Vec<&str> =
        listed.body["accounts"].as_array().unwrap().iter().map(|a| a["user"]["id"].as_str().unwrap()).collect();
    assert_eq!(ids, [c_id.as_str()]);
    let again =
        browser.call("tokuly.identity.v1.AuthService/SwitchAccount", None, json!({ "sessionId": parked_b })).await;
    assert_eq!(again.reason, "ACCOUNT_NOT_ON_DEVICE");
}

#[tokio::test]
async fn a_device_holds_at_most_the_limit() {
    let ext = start(IdentityConfig { device_account_limit: 2, ..Default::default() }).await;
    let mut browser = Browser::new(&ext);
    assert_eq!(
        browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("one"), true)).await.status,
        200
    );
    assert_eq!(
        browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("two"), true)).await.status,
        200
    );
    let third = unique("three");
    let _: AuthResponse =
        ext.app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&third)).await.unwrap();
    let refused = browser
        .call(
            "tokuly.identity.v1.AuthService/SignIn",
            None,
            json!({ "identifier": third, "password": PASSWORD, "addAccount": true }),
        )
        .await;
    assert_eq!(refused.reason, "TOO_MANY_ACCOUNTS");
    // Signing in to an account already on the device replaces its session instead.
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let handle = listed.body["accounts"][1]["user"]["handle"].as_str().unwrap().to_owned();
    let again = browser
        .call(
            "tokuly.identity.v1.AuthService/SignIn",
            None,
            json!({ "identifier": handle, "password": PASSWORD, "addAccount": true }),
        )
        .await;
    assert_eq!(again.status, 200, "{}", again.reason);
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    assert_eq!(listed.body["accounts"].as_array().unwrap().len(), 2);
}

/// TOTP code for a base32 secret, `steps` time steps from now.
fn totp_at(secret_base32: &str, steps: i64) -> String {
    use totp_rs::{Builder, Secret};
    let now_secs = || std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs() as i64;
    if now_secs() % 30 >= 27 {
        std::thread::sleep(std::time::Duration::from_secs(4));
    }
    Builder::new()
        .with_secret(Secret::try_from_base32(secret_base32).unwrap())
        .with_account_name("test".to_owned())
        .with_issuer(Some("Tokuly"))
        .build()
        .unwrap()
        .generate((now_secs() + steps * 30) as u64)
        .to_string()
}

#[tokio::test]
async fn switching_to_an_account_with_two_factor_asks_for_it_when_stale() {
    let ext = start(IdentityConfig::default()).await;
    // A native app: it holds the refresh tokens itself.
    let main = unique("native");
    let first: AuthResponse =
        ext.app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&main)).await.unwrap();
    let main_user = TestUser {
        id: first.me.as_option().unwrap().user.as_option().unwrap().id.parse().unwrap(),
        handle: main.clone(),
        token: first.access_token.clone(),
        session_id: first.session_id.parse().unwrap(),
    };
    // The second account turns TOTP on (on its own device first).
    let secure = unique("secure");
    let _: AuthResponse =
        ext.app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&secure)).await.unwrap();
    let secure_id: uuid::Uuid = sqlx::query_scalar("SELECT id FROM users WHERE handle = $1::citext")
        .bind(&secure)
        .fetch_one(&ext.app.core.db)
        .await
        .unwrap();
    let elsewhere = ext.app.sign_in(secure_id).await;
    let setup: BeginTotpSetupResponse = ext
        .app
        .call("tokuly.identity.v1.AccountService/BeginTotpSetup", Some(&elsewhere), &BeginTotpSetupRequest::default())
        .await
        .unwrap();
    let _: EnableTotpResponse = ext
        .app
        .call(
            "tokuly.identity.v1.AccountService/EnableTotp",
            Some(&elsewhere),
            &EnableTotpRequest {
                code: totp_at(&setup.secret, -1),
                current_password: PASSWORD.into(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    // Added on the app with its password and code: the session passed the second factor.
    let added: AuthResponse = ext
        .app
        .call(
            "tokuly.identity.v1.AuthService/SignIn",
            Some(&main_user),
            &SignInRequest {
                identifier: secure.clone(),
                password: PASSWORD.into(),
                totp_code: totp_at(&setup.secret, 0),
                add_account: true,
                ..Default::default()
            },
        )
        .await
        .unwrap();
    let secure_user = TestUser {
        id: secure_id,
        handle: secure.clone(),
        token: added.access_token.clone(),
        session_id: added.session_id.parse().unwrap(),
    };

    // The main account is parked; the app lists both from its tokens.
    let err = ext
        .app
        .call::<_, AuthResponse>(
            "tokuly.identity.v1.AuthService/RefreshToken",
            None,
            &RefreshTokenRequest { refresh_token: first.refresh_token.clone(), ..Default::default() },
        )
        .await
        .unwrap_err();
    assert_eq!(err.reason, "SWITCH_REQUIRED");
    let listed: ListDeviceAccountsResponse = ext
        .app
        .call(
            "tokuly.identity.v1.AuthService/ListDeviceAccounts",
            Some(&secure_user),
            &ListDeviceAccountsRequest { refresh_tokens: vec![first.refresh_token.clone()], ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(listed.accounts.len(), 2);
    assert!(listed.accounts[0].active && listed.accounts[0].user.as_option().unwrap().handle == secure);

    let switch = |token: &str, code: &str, auth: &TestUser| {
        let request =
            SwitchAccountRequest { refresh_token: token.to_owned(), totp_code: code.to_owned(), ..Default::default() };
        let (app, auth) = (&ext.app, auth.clone());
        async move {
            app.call::<_, AuthResponse>("tokuly.identity.v1.AuthService/SwitchAccount", Some(&auth), &request).await
        }
    };
    // To the main account (no two-factor): no code asked.
    let back = switch(&first.refresh_token, "", &secure_user).await.unwrap();
    assert!(!back.mfa_required && !back.access_token.is_empty());
    let main_now = TestUser { token: back.access_token.clone(), ..main_user.clone() };
    // Back to the secure one: its session passed TOTP just now, so no code either.
    let to_secure = switch(&added.refresh_token, "", &main_now).await.unwrap();
    assert!(!to_secure.mfa_required);
    let secure_now = TestUser { token: to_secure.access_token.clone(), ..secure_user.clone() };
    let back = switch(&back.refresh_token, "", &secure_now).await.unwrap();
    let main_now = TestUser { token: back.access_token.clone(), ..main_user.clone() };

    // Half a day later the secure account asks again.
    sqlx::query("UPDATE sessions SET mfa_at = now() - interval '13 hours' WHERE id = $1")
        .bind(secure_user.session_id)
        .execute(&ext.app.core.db)
        .await
        .unwrap();
    let asked = switch(&to_secure.refresh_token, "", &main_now).await.unwrap();
    assert!(asked.mfa_required && asked.access_token.is_empty());
    assert_eq!(switch(&to_secure.refresh_token, "000000", &main_now).await.unwrap_err().reason, "INVALID_TOTP");
    let passed = switch(&to_secure.refresh_token, &totp_at(&setup.secret, 1), &main_now).await.unwrap();
    assert!(!passed.mfa_required && !passed.access_token.is_empty());
    let log = security_log(&ext, &secure_id.to_string()).await;
    assert!(log.contains(&"ACCOUNT_SWITCHED".to_owned()) && log.contains(&"SIGN_IN_FAILED".to_owned()));
}

#[tokio::test]
async fn a_password_change_takes_the_parked_session_off_the_device() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("pa"), false)).await;
    let a_id = user_id(&first.body);
    let second = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("pb"), true)).await;
    assert_eq!(second.status, 200);
    // A changes the password on another device: every other session of A ends, the parked one too.
    let elsewhere = ext.app.sign_in(a_id.parse().unwrap()).await;
    let _: ChangePasswordResponse = ext
        .app
        .call(
            "tokuly.identity.v1.AccountService/ChangePassword",
            Some(&elsewhere),
            &ChangePasswordRequest {
                current_password: PASSWORD.into(),
                new_password: "another long secret".into(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let accounts = listed.body["accounts"].as_array().unwrap();
    assert_eq!(accounts.len(), 1, "{accounts:?}");
    assert_ne!(accounts[0]["user"]["id"], json!(a_id));
    assert_eq!(listed.cookie("tokuly_ra").as_deref(), Some(""), "the dead token leaves the cookie");
}

#[tokio::test]
async fn concurrent_switches_settle_on_one_active_account() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("ca"), false)).await;
    browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("cb"), true)).await;
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let parked = listed.body["accounts"][1]["sessionId"].as_str().unwrap().to_owned();
    // Two tabs press the same switch at once (as many requests as the pool has connections).
    let jar = browser.jar.clone();
    let tabs =
        (0..5).map(|_| {
            let mut tab = Browser::new(&ext);
            tab.jar = jar.clone();
            let parked = parked.clone();
            async move {
                tab.call("tokuly.identity.v1.AuthService/SwitchAccount", None, json!({ "sessionId": parked })).await
            }
        });
    let answers = futures::future::join_all(tabs).await;
    assert!(
        answers.iter().any(|a| a.status == 200),
        "{:?}",
        answers.iter().map(|a| a.reason.clone()).collect::<Vec<_>>()
    );
    for answer in &answers {
        assert!(answer.status == 200 || !answer.reason.is_empty(), "every answer is a clean one");
    }
    let parked_now: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM sessions WHERE id = $1::uuid AND parked_at IS NULL AND revoked_at IS NULL",
    )
    .bind(&parked)
    .fetch_one(&ext.app.core.db)
    .await
    .unwrap();
    assert_eq!(parked_now, 1, "the target ends up active");
}

#[tokio::test]
async fn a_shared_computer_signs_every_account_out_at_once() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("sa"), false)).await;
    let first_id = user_id(&first.body);
    let second = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("sb"), true)).await;
    let token = second.body["accessToken"].as_str().unwrap().to_owned();
    let out = browser
        .call("tokuly.identity.v1.AuthService/SignOut", Some(&token), json!({ "allAccountsOnDevice": true }))
        .await;
    assert_eq!(out.status, 200, "{}", out.reason);
    assert_eq!(out.cookie("tokuly_rt").as_deref(), Some(""));
    assert_eq!(out.cookie("tokuly_ra").as_deref(), Some(""));
    let live: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM sessions WHERE user_id IN ($1::uuid, $2::uuid) AND revoked_at IS NULL",
    )
    .bind(&first_id)
    .bind(user_id(&second.body))
    .fetch_one(&ext.app.core.db)
    .await
    .unwrap();
    assert_eq!(live, 0, "the parked account is signed out too");
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    assert!(listed.body["accounts"].as_array().is_none_or(|a| a.is_empty()));
}

#[tokio::test]
async fn cookies_split_over_several_header_fields_keep_every_account() {
    // The Compose edge reaches the API over HTTP/2, which may carry each
    // cookie in a header field of its own. The active account's refresh
    // cookie must be found whichever comes first.
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    browser.split_cookies = true;
    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("ha"), false)).await;
    let second = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("hb"), true)).await;
    assert_eq!(second.status, 200, "{}", second.reason);
    let refreshed = browser.call("tokuly.identity.v1.AuthService/RefreshToken", None, json!({})).await;
    assert_eq!(refreshed.status, 200, "{}", refreshed.reason);
    assert_eq!(user_id(&refreshed.body), user_id(&second.body));
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let accounts = listed.body["accounts"].as_array().cloned().unwrap_or_default();
    assert_eq!(accounts.len(), 2, "{accounts:?}");
    assert_eq!(accounts[0]["user"]["id"], json!(user_id(&second.body)));
    assert_eq!(accounts[1]["user"]["id"], json!(user_id(&first.body)));
}

/// The answer to a switch never arrives: the browser still has the cookies from before it.
#[tokio::test]
async fn a_switch_whose_answer_was_lost_is_asked_again() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("la"), false)).await;
    let second = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("lb"), true)).await;
    let (a_id, b_id) = (user_id(&first.body), user_id(&second.body));
    let b_token = second.body["accessToken"].as_str().unwrap().to_owned();
    let to_a = json!({ "sessionId": first.body["sessionId"] });
    let before = browser.jar.clone();
    let lost = browser.call("tokuly.identity.v1.AuthService/SwitchAccount", Some(&b_token), to_a.clone()).await;
    assert_eq!(lost.status, 200, "{}", lost.reason);
    browser.jar = before;

    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    assert_eq!(listed.body["accounts"].as_array().unwrap().len(), 2, "{}", listed.body);
    let again = browser.call("tokuly.identity.v1.AuthService/SwitchAccount", Some(&b_token), to_a).await;
    assert_eq!(again.status, 200, "{}", again.reason);
    assert_eq!(user_id(&again.body), a_id);
    assert_eq!(again.cookie("tokuly_rt"), lost.cookie("tokuly_rt"), "the same token as the lost answer had");
    // The account that was left is still there, once.
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let ids: Vec<&str> =
        listed.body["accounts"].as_array().unwrap().iter().map(|a| a["user"]["id"].as_str().unwrap()).collect();
    assert_eq!(ids, [a_id.as_str(), b_id.as_str()]);
}

/// The answer to a switch never arrives and the person goes on as before: the account that was
/// left is parked, and the browser takes it back with the cookie it still has.
#[tokio::test]
async fn the_account_before_a_switch_whose_answer_was_lost_is_taken_back() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("ta"), false)).await;
    let second = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("tb"), true)).await;
    let (a_id, b_id) = (user_id(&first.body), user_id(&second.body));
    let b_token = second.body["accessToken"].as_str().unwrap().to_owned();
    let before = browser.jar.clone();
    let to_a = json!({ "sessionId": first.body["sessionId"] });
    let lost = browser.call("tokuly.identity.v1.AuthService/SwitchAccount", Some(&b_token), to_a).await;
    assert_eq!(lost.status, 200, "{}", lost.reason);
    browser.jar = before;

    let refused = browser.call("tokuly.identity.v1.AuthService/RefreshToken", None, json!({})).await;
    assert_eq!(refused.reason, "SWITCH_REQUIRED");
    assert_eq!(refused.cookie("tokuly_rt"), None, "a parked session has not ended: its cookie stays");
    // Named by nothing but the cookie, as a page that just loaded knows no session.
    let back = browser.call("tokuly.identity.v1.AuthService/SwitchAccount", None, json!({})).await;
    assert_eq!(back.status, 200, "{}", back.reason);
    assert_eq!(user_id(&back.body), b_id);
    let refreshed = browser.call("tokuly.identity.v1.AuthService/RefreshToken", None, json!({})).await;
    assert_eq!(user_id(&refreshed.body), b_id, "{}", refreshed.reason);
    // The other account is still beside it, parked again.
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    let ids: Vec<&str> =
        listed.body["accounts"].as_array().unwrap().iter().map(|a| a["user"]["id"].as_str().unwrap()).collect();
    assert_eq!(ids, [b_id.as_str(), a_id.as_str()]);
    assert_eq!(parked(&ext, &a_id).await, [true]);
    assert_eq!(parked(&ext, &b_id).await, [false]);
}

/// Two tabs of the browser find the account parked at the same time.
#[tokio::test]
async fn two_tabs_that_take_an_account_back_at_once_keep_both_accounts() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("wa"), false)).await;
    let second = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("wb"), true)).await;
    let (a_id, b_id) = (user_id(&first.body), user_id(&second.body));
    let before = browser.jar.clone();
    let to_a = json!({ "sessionId": first.body["sessionId"] });
    let lost = browser.call("tokuly.identity.v1.AuthService/SwitchAccount", None, to_a).await;
    assert_eq!(lost.status, 200, "{}", lost.reason);

    let (mut one, mut two) = (Browser::new(&ext), Browser::new(&ext));
    (one.jar, two.jar) = (before.clone(), before);
    let (a, b) = tokio::join!(
        one.call("tokuly.identity.v1.AuthService/SwitchAccount", None, json!({})),
        two.call("tokuly.identity.v1.AuthService/SwitchAccount", None, json!({})),
    );
    assert_eq!((a.status, b.status), (200, 200), "{} {}", a.reason, b.reason);
    // Whichever answer the browser keeps the cookies of.
    for tab in [&mut one, &mut two] {
        let refreshed = tab.call("tokuly.identity.v1.AuthService/RefreshToken", None, json!({})).await;
        assert_eq!(user_id(&refreshed.body), b_id, "{}", refreshed.reason);
        let listed = tab.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
        assert_eq!(listed.body["accounts"].as_array().unwrap().len(), 2);
    }
    assert_eq!(parked(&ext, &a_id).await, [true]);
    assert_eq!(parked(&ext, &b_id).await, [false]);
}

/// The same with a stale second factor: the account is offered on the sign-in screen, by its session.
#[tokio::test]
async fn taking_an_account_back_asks_for_its_second_factor_when_stale() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("fa"), false)).await;
    let b_id = user_id(&first.body);
    let session = first.body["sessionId"].clone();
    sqlx::query("UPDATE users SET totp_enabled_at = now() WHERE id = $1::uuid")
        .bind(&b_id)
        .execute(&ext.app.core.db)
        .await
        .unwrap();
    sqlx::query("UPDATE sessions SET parked_at = now() WHERE user_id = $1::uuid")
        .bind(&b_id)
        .execute(&ext.app.core.db)
        .await
        .unwrap();
    for named in [json!({}), json!({ "sessionId": session })] {
        let asked = browser.call("tokuly.identity.v1.AuthService/SwitchAccount", None, named).await;
        assert_eq!(asked.status, 200, "{}", asked.reason);
        assert_eq!(asked.body["mfaRequired"], json!(true));
        assert_eq!(asked.body["sessionId"], session, "which account asks");
        assert!(asked.body.get("accessToken").is_none());
        assert!(!browser.jar.contains_key("tokuly_rt"), "set aside, not in use");
    }
    let listed = browser.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, json!({})).await;
    assert_eq!(listed.body["accounts"].as_array().unwrap().len(), 1, "still on the device");
    assert_eq!(parked(&ext, &b_id).await, [true]);
}

/// The app: it has no access token any more, and names the accounts that stay beside this one.
#[tokio::test]
async fn an_app_that_takes_an_account_back_parks_the_others_it_holds() {
    let ext = start(IdentityConfig::default()).await;
    let app = ClientMeta::default();
    let (a, b) = (ext.app.user("back").await.id, ext.app.user("beside").await.id);
    let session = async |id| {
        let row = tokuly_identity::users::get(&ext.app.core, id).await.unwrap();
        ext.identity.create_session(&row, None, &app).await.unwrap()
    };
    let (a_issued, b_issued) = (session(a).await, session(b).await);
    // Somebody else's session, of which only the ID is known.
    let other = session(ext.app.user("elsewhere").await.id).await;
    let guessed = format!("{}.{}", other.session_id.simple(), "x".repeat(43));
    sqlx::query("UPDATE sessions SET parked_at = now() WHERE id = $1")
        .bind(a_issued.session_id)
        .execute(&ext.app.core.db)
        .await
        .unwrap();
    let request = SwitchAccountRequest {
        refresh_token: a_issued.refresh_token,
        parked_refresh_tokens: vec![guessed, b_issued.refresh_token],
        ..Default::default()
    };
    let back: AuthResponse =
        ext.app.call("tokuly.identity.v1.AuthService/SwitchAccount", None, &request).await.unwrap();
    assert_eq!(back.session_id, a_issued.session_id.to_string());
    let is_parked = async |id: uuid::Uuid| -> bool {
        sqlx::query_scalar("SELECT parked_at IS NOT NULL FROM sessions WHERE id = $1")
            .bind(id)
            .fetch_one(&ext.app.core.db)
            .await
            .unwrap()
    };
    assert!(!is_parked(a_issued.session_id).await && is_parked(b_issued.session_id).await);
    assert!(!is_parked(other.session_id).await, "a session is parked only by a token of it");
}

/// An app ends an account it has set aside with the token it holds: no access token, no second factor.
#[tokio::test]
async fn an_app_signs_an_account_it_set_aside_out_here_or_everywhere() {
    let ext = start(IdentityConfig::default()).await;
    let user = ext.app.user("aside").await.id;
    let row = tokuly_identity::users::get(&ext.app.core, user).await.unwrap();
    let session = async || ext.identity.create_session(&row, None, &ClientMeta::default()).await.unwrap();
    let live = async || -> Vec<uuid::Uuid> {
        sqlx::query_scalar("SELECT id FROM sessions WHERE user_id = $1 AND revoked_at IS NULL ORDER BY id")
            .bind(user)
            .fetch_all(&ext.app.core.db)
            .await
            .unwrap()
    };
    let remove = async |token: &str, all_sessions: bool| {
        let request =
            RemoveDeviceAccountRequest { refresh_token: token.to_owned(), all_sessions, ..Default::default() };
        ext.app
            .call::<_, RemoveDeviceAccountResponse>(
                "tokuly.identity.v1.AuthService/RemoveDeviceAccount",
                None,
                &request,
            )
            .await
    };
    let (first, second) = (session().await, session().await);
    sqlx::query("UPDATE sessions SET parked_at = now() WHERE id = ANY($1)")
        .bind(vec![first.session_id, second.session_id])
        .execute(&ext.app.core.db)
        .await
        .unwrap();
    assert_eq!(live().await.len(), 3, "the one it signed up with, and two devices");

    remove(&first.refresh_token, false).await.unwrap();
    let left = live().await;
    assert!(left.len() == 2 && left.contains(&second.session_id), "this device only");
    assert_eq!(remove(&first.refresh_token, true).await.unwrap_err().reason, "ACCOUNT_NOT_ON_DEVICE");
    assert_eq!(live().await.len(), 2, "a token of an ended session ends nothing");

    remove(&second.refresh_token, true).await.unwrap();
    assert!(live().await.is_empty());
}

/// Whoever goes on with the session has another token by then: a sign-out that was refused and left
/// it alive would be taken for done.
#[tokio::test]
async fn an_account_signed_out_with_a_spent_token_is_over_as_after_a_refresh_with_it() {
    let ext = start(IdentityConfig::default()).await;
    let user = ext.app.user("spent").await.id;
    let row = tokuly_identity::users::get(&ext.app.core, user).await.unwrap();
    let app = ClientMeta::default();
    for (rotations, parked) in [(1, false), (2, false), (1, true), (2, true)] {
        let issued = ext.identity.create_session(&row, None, &app).await.unwrap();
        let elsewhere = ext.identity.create_session(&row, None, &app).await.unwrap();
        let mut latest = issued.refresh_token.clone();
        for _ in 0..rotations {
            latest = ext.identity.refresh_session(&latest, &app).await.unwrap().0.refresh_token;
        }
        sqlx::query(
            "UPDATE sessions SET rotation_used_at = now() - interval '61 seconds',
                    parked_at = CASE WHEN $2 THEN now() END WHERE id = $1",
        )
        .bind(issued.session_id)
        .bind(parked)
        .execute(&ext.app.core.db)
        .await
        .unwrap();

        let request = RemoveDeviceAccountRequest {
            refresh_token: issued.refresh_token,
            all_sessions: true,
            ..Default::default()
        };
        let refused = ext
            .app
            .call::<_, RemoveDeviceAccountResponse>(
                "tokuly.identity.v1.AuthService/RemoveDeviceAccount",
                None,
                &request,
            )
            .await
            .unwrap_err();
        assert_eq!(refused.reason, "ACCOUNT_NOT_ON_DEVICE");
        let live = async |session: uuid::Uuid| -> bool {
            sqlx::query_scalar("SELECT revoked_at IS NULL FROM sessions WHERE id = $1")
                .bind(session)
                .fetch_one(&ext.app.core.db)
                .await
                .unwrap()
        };
        assert!(!live(issued.session_id).await, "{rotations} rotations ago, parked: {parked}");
        assert!(live(elsewhere.session_id).await, "a spent token ends its own session only");
    }
}

async fn live(ext: &Ext, session: uuid::Uuid) -> bool {
    sqlx::query_scalar("SELECT revoked_at IS NULL FROM sessions WHERE id = $1")
        .bind(session)
        .fetch_one(&ext.app.core.db)
        .await
        .unwrap()
}

/// A native client whose access token ran out: the refresh token it holds names the session, and
/// the server refuses it from then on.
#[tokio::test]
async fn an_app_signs_out_with_its_refresh_token_alone() {
    let ext = start(IdentityConfig::default()).await;
    let user = ext.app.user("expired").await.id;
    let row = tokuly_identity::users::get(&ext.app.core, user).await.unwrap();
    let app = ClientMeta::default();
    let session = async || ext.identity.create_session(&row, None, &app).await.unwrap();
    let sign_out = async |token: &str, all_sessions: bool| {
        let request = SignOutRequest { refresh_token: token.to_owned(), all_sessions, ..Default::default() };
        ext.app.call::<_, SignOutResponse>("tokuly.identity.v1.AuthService/SignOut", None, &request).await.unwrap()
    };

    let (here, elsewhere) = (session().await, session().await);
    sign_out(&here.refresh_token, false).await;
    assert!(!live(&ext, here.session_id).await && live(&ext, elsewhere.session_id).await, "this one only");
    let request = RefreshTokenRequest { refresh_token: here.refresh_token.clone(), ..Default::default() };
    let refused = ext
        .app
        .call::<_, AuthResponse>("tokuly.identity.v1.AuthService/RefreshToken", None, &request)
        .await
        .unwrap_err();
    assert_eq!(refused.status, 401, "{}", refused.reason);

    // Said again (the first answer was lost), or with what never was a token: a yes, and nothing ends.
    for token in [here.refresh_token.as_str(), "garbage", ""] {
        sign_out(token, true).await;
        assert!(live(&ext, elsewhere.session_id).await, "{token:?}");
    }

    let here = session().await;
    sign_out(&here.refresh_token, true).await;
    assert!(!live(&ext, here.session_id).await && !live(&ext, elsewhere.session_id).await, "everywhere");

    let log = security_log(&ext, &user.to_string()).await;
    assert_eq!(log.iter().filter(|kind| *kind == "SIGN_OUT").count(), 2, "{log:?}");
    assert!(!log.contains(&"REFRESH_TOKEN_REUSE".to_owned()), "{log:?}");
}

/// A sign-out that overtakes a refresh brings the token that was just replaced: no replay, however
/// late. Only a token the account could go on with speaks for its other sessions.
#[tokio::test]
async fn a_sign_out_with_a_replaced_token_is_no_replay() {
    let ext = start(IdentityConfig::default()).await;
    let user = ext.app.user("replaced").await.id;
    let row = tokuly_identity::users::get(&ext.app.core, user).await.unwrap();
    let app = ClientMeta::default();
    for (used_seconds_ago, elsewhere_too) in [(None, true), (Some(61.0), false)] {
        let here = ext.identity.create_session(&row, None, &app).await.unwrap();
        let elsewhere = ext.identity.create_session(&row, None, &app).await.unwrap();
        ext.identity.refresh_session(&here.refresh_token, &app).await.unwrap();
        sqlx::query("UPDATE sessions SET rotation_used_at = now() - make_interval(secs => $2) WHERE id = $1")
            .bind(here.session_id)
            .bind(used_seconds_ago)
            .execute(&ext.app.core.db)
            .await
            .unwrap();
        let request = SignOutRequest { refresh_token: here.refresh_token, all_sessions: true, ..Default::default() };
        let _: SignOutResponse = ext.app.call("tokuly.identity.v1.AuthService/SignOut", None, &request).await.unwrap();
        assert!(!live(&ext, here.session_id).await, "used {used_seconds_ago:?} s ago");
        assert_eq!(live(&ext, elsewhere.session_id).await, !elsewhere_too, "used {used_seconds_ago:?} s ago");
    }
    let log = security_log(&ext, &user.to_string()).await;
    assert!(!log.contains(&"REFRESH_TOKEN_REUSE".to_owned()), "{log:?}");
}

/// The browser's cookie names the session as well, for every session of the account when that was asked.
#[tokio::test]
async fn a_browser_signs_out_everywhere_without_an_access_token() {
    let ext = start(IdentityConfig::default()).await;
    let mut browser = Browser::new(&ext);
    let first = browser.call("tokuly.identity.v1.AuthService/SignUp", None, sign_up_json(&unique("ew"), false)).await;
    let id = user_id(&first.body);
    let row = tokuly_identity::users::get(&ext.app.core, id.parse().unwrap()).await.unwrap();
    let phone = ext.identity.create_session(&row, None, &ClientMeta::default()).await.unwrap();
    let out = browser.call("tokuly.identity.v1.AuthService/SignOut", None, json!({ "allSessions": true })).await;
    assert_eq!(out.status, 200, "{}", out.reason);
    assert_eq!(out.cookie("tokuly_rt").as_deref(), Some(""));
    assert!(!live(&ext, phone.session_id).await);
    assert!(parked(&ext, &id).await.is_empty(), "no session is left");
    assert!(security_log(&ext, &id).await.contains(&"SIGN_OUT".to_owned()));
}

/// The app parks an account with the token it holds, whose replacement it never got.
#[tokio::test]
async fn a_replaced_token_counts_for_a_parked_account_as_long_as_for_a_refresh() {
    let ext = start(IdentityConfig::default()).await;
    let parked = ext.app.user("parked").await.id;
    let row = tokuly_identity::users::get(&ext.app.core, parked).await.unwrap();
    // The app, as the calls below come from it.
    let app = ClientMeta::default();
    let issued = ext.identity.create_session(&row, None, &app).await.unwrap();
    let (answer, _) = ext.identity.refresh_session(&issued.refresh_token, &app).await.unwrap();
    let set = async |change: &str| {
        sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE sessions SET {change} WHERE id = $1")))
            .bind(issued.session_id)
            .execute(&ext.app.core.db)
            .await
            .unwrap();
    };
    let listed = async |token: &str| {
        let request = ListDeviceAccountsRequest { refresh_tokens: vec![token.to_owned()], ..Default::default() };
        let answer: ListDeviceAccountsResponse =
            ext.app.call("tokuly.identity.v1.AuthService/ListDeviceAccounts", None, &request).await.unwrap();
        answer.accounts.len()
    };
    let switch = async |token: &str| {
        let request = SwitchAccountRequest { refresh_token: token.to_owned(), ..Default::default() };
        ext.app.call::<_, AuthResponse>("tokuly.identity.v1.AuthService/SwitchAccount", None, &request).await
    };

    set("parked_at = now()").await;
    assert_eq!(listed(&issued.refresh_token).await, 1, "the replaced token");
    assert_eq!(listed(&answer.refresh_token).await, 1, "the current one");
    assert_eq!(switch(&issued.refresh_token).await.unwrap().refresh_token, answer.refresh_token);

    // Once the answer was used a minute is left, as for a refresh.
    set("parked_at = now(), rotation_used_at = now() - interval '50 seconds'").await;
    assert_eq!(listed(&issued.refresh_token).await, 1);
    set("rotation_used_at = now() - interval '61 seconds'").await;
    assert_eq!(listed(&issued.refresh_token).await, 0);
    assert_eq!(switch(&issued.refresh_token).await.unwrap_err().reason, "ACCOUNT_NOT_ON_DEVICE");
    // Never from another client than the one that made the rotation.
    set("rotation_used_at = NULL, rotated_by = 'app curl/'").await;
    assert_eq!(listed(&issued.refresh_token).await, 0);
    assert_eq!(switch(&issued.refresh_token).await.unwrap_err().reason, "ACCOUNT_NOT_ON_DEVICE");
    assert_eq!(listed(&answer.refresh_token).await, 1, "asking ended nothing");
}
