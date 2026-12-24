//! Connecting a service (Spotify): whose a begun connection is, and that it is finished once.
use std::sync::{
    Arc,
    atomic::{AtomicUsize, Ordering},
};

use crate::common;

use common::{Browser, Ext, WebAnswer, start, unique};
use serde_json::{Value, json};
use tokuly_identity::IdentityConfig;

const AUTH: &str = "tokuly.identity.v1.AuthService";
const ACCOUNT: &str = "tokuly.identity.v1.AccountService";

/// An app connected to a Spotify of its own, and how many codes that one redeemed.
async fn with_spotify() -> (Ext, Arc<AtomicUsize>) {
    let redeemed = Arc::new(AtomicUsize::new(0));
    let count = redeemed.clone();
    let spotify = axum::Router::new()
        .route(
            "/api/token",
            axum::routing::post(move || async move {
                count.fetch_add(1, Ordering::SeqCst);
                axum::Json(json!({ "access_token": "a", "refresh_token": "r", "expires_in": 3600, "scope": "" }))
            }),
        )
        .route("/v1/me", axum::routing::get(|| async { axum::Json(json!({ "id": "x", "display_name": "listener" })) }));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move { axum::serve(listener, spotify).await.unwrap() });
    let ext = start(IdentityConfig {
        spotify_client_id: "id".into(),
        spotify_client_secret: "secret".into(),
        spotify_api_url: address.clone(),
        spotify_accounts_url: address,
        ..Default::default()
    })
    .await;
    (ext, redeemed)
}

/// Signs a new account up in `browser`, beside the ones there; its handle and access token.
async fn sign_up(browser: &mut Browser, name: &str, beside: Option<&str>) -> (String, String) {
    let handle = unique(name);
    let body = json!({
        "email": format!("{handle}@example.com"), "password": "correct horse battery", "handle": handle,
        "displayName": "テスト", "birthdate": "2000-04-02", "acceptTerms": true, "addAccount": beside.is_some(),
    });
    let answer = browser.call(&format!("{AUTH}/SignUp"), beside, body).await;
    assert_eq!(answer.status, 200, "{}", answer.reason);
    (handle, answer.body["accessToken"].as_str().unwrap().to_owned())
}

async fn begin(browser: &mut Browser, token: &str) -> String {
    let redirect = "http://localhost:8080/settings/connections/callback/spotify";
    let begun = browser
        .call(
            &format!("{ACCOUNT}/BeginConnection"),
            Some(token),
            json!({ "provider": "spotify", "redirectUri": redirect }),
        )
        .await;
    assert_eq!(begun.status, 200, "{}", begun.reason);
    begun.body["state"].as_str().unwrap().to_owned()
}

async fn finish(browser: &mut Browser, token: &str, provider: &str, state: &str) -> WebAnswer {
    let body = json!({ "provider": provider, "code": "c", "state": state });
    browser.call(&format!("{ACCOUNT}/FinishConnection"), Some(token), body).await
}

/// The accounts of a browser, and the handle of the one told to have begun `state`.
async fn asked_who_began(browser: &mut Browser, state: &str) -> (Vec<Value>, Option<String>) {
    let listed = browser.call(&format!("{AUTH}/ListDeviceAccounts"), None, json!({ "connectionState": state })).await;
    let accounts = listed.body["accounts"].as_array().unwrap().clone();
    let mut began = accounts.iter().filter(|account| account["beganConnection"] == json!(true));
    let named = began.next().map(|account| account["user"]["handle"].as_str().unwrap().to_owned());
    assert!(began.next().is_none());
    (accounts, named)
}

#[tokio::test]
async fn a_connection_waits_for_the_account_that_began_it() {
    let (ext, redeemed) = with_spotify().await;
    let mut browser = Browser::new(&ext);
    let (main, main_token) = sign_up(&mut browser, "main", None).await;
    let state = begin(&mut browser, &main_token).await;
    let (_, other_token) = sign_up(&mut browser, "other", Some(&main_token)).await;

    // The other account of this browser is in use when the provider sends the person back.
    let refused = finish(&mut browser, &other_token, "spotify", &state).await;
    assert_eq!(refused.reason, "CONNECTION_OF_ANOTHER_ACCOUNT");
    assert!(!refused.body.to_string().contains(&main));
    let (accounts, named) = asked_who_began(&mut browser, &state).await;
    assert_eq!((accounts.len(), named.as_deref()), (2, Some(main.as_str())));
    assert_eq!(asked_who_began(&mut browser, "unknown").await.1, None);

    // Elsewhere the same link is refused as well, and nothing says whose it is.
    let mut elsewhere = Browser::new(&ext);
    let (_, stranger_token) = sign_up(&mut elsewhere, "stranger", None).await;
    let refused = finish(&mut elsewhere, &stranger_token, "spotify", &state).await;
    assert_eq!(refused.reason, "CONNECTION_OF_ANOTHER_ACCOUNT");
    let (accounts, named) = asked_who_began(&mut elsewhere, &state).await;
    assert_eq!((accounts.len(), named), (1, None));

    // Switched back, it is finished: the refusals did not use it up.
    let (accounts, _) = asked_who_began(&mut browser, &state).await;
    let session =
        accounts.iter().find(|account| account["user"]["handle"] == json!(main)).unwrap()["sessionId"].clone();
    let switched =
        browser.call(&format!("{AUTH}/SwitchAccount"), Some(&other_token), json!({ "sessionId": session })).await;
    let main_token = switched.body["accessToken"].as_str().unwrap().to_owned();
    assert_eq!(finish(&mut browser, &main_token, "other", &state).await.reason, "PROVIDER_UNKNOWN");
    assert_eq!(redeemed.load(Ordering::SeqCst), 0);
    let finished = finish(&mut browser, &main_token, "spotify", &state).await;
    assert_eq!(finished.status, 200, "{}", finished.reason);
    assert_eq!(finished.body["connection"]["accountName"], json!("listener"));
    assert_eq!(finish(&mut browser, &main_token, "spotify", &state).await.reason, "CONNECTION_EXPIRED");
    assert_eq!(asked_who_began(&mut browser, &state).await.1, None);
}

#[tokio::test]
async fn of_two_finishes_at_once_one_connects() {
    let (ext, redeemed) = with_spotify().await;
    let (mut one, mut two) = (Browser::new(&ext), Browser::new(&ext));
    let (_, token) = sign_up(&mut one, "main", None).await;
    let state = begin(&mut one, &token).await;
    let (first, second) =
        tokio::join!(finish(&mut one, &token, "spotify", &state), finish(&mut two, &token, "spotify", &state));
    let (won, lost) = if first.status == 200 { (first, second) } else { (second, first) };
    assert_eq!((won.status, lost.reason.as_str()), (200, "CONNECTION_EXPIRED"));
    assert_eq!(redeemed.load(Ordering::SeqCst), 1);
}

#[tokio::test]
async fn what_several_people_listen_to_is_asked_of_the_provider_for_each() {
    let spotify = axum::Router::new().route(
        "/v1/me/player/currently-playing",
        axum::routing::get(|headers: axum::http::HeaderMap| async move {
            let token = headers["authorization"].to_str().unwrap().trim_start_matches("Bearer ").to_owned();
            if token == "broken" {
                return Err(axum::http::StatusCode::BAD_GATEWAY);
            }
            Ok(axum::Json(json!({ "is_playing": token != "paused", "item": { "name": token } })))
        }),
    );
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move { axum::serve(listener, spotify).await.unwrap() });
    let ext = start(IdentityConfig {
        spotify_client_id: "id".into(),
        spotify_client_secret: "secret".into(),
        spotify_api_url: address,
        ..Default::default()
    })
    .await;
    let mut ids = vec![ext.app.user("unconnected").await.id];
    for token in ["one", "two", "paused", "broken"] {
        let user = ext.app.user(token).await;
        sqlx::query("INSERT INTO connections (user_id, provider, access_token) VALUES ($1, 'spotify', $2)")
            .bind(user.id)
            .bind(ext.app.core.keys.seal("connection", token.as_bytes()))
            .execute(&ext.app.core.db)
            .await
            .unwrap();
        ids.push(user.id);
    }
    let mut titles: Vec<String> =
        ext.identity.now_playing_among(&ids).await.unwrap().into_iter().map(|(_, playing)| playing.title).collect();
    titles.sort();
    assert_eq!(titles, ["one", "two"], "who pauses, has no answer or connected nothing is left out");
}
