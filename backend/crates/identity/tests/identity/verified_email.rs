//! A server that asks for a confirmed address before an account acts
//! (`require_verified_email`).
use crate::common;

use common::{start, unique};
use tokuly_identity::{IdentityConfig, config::RequireVerifiedEmail};
use tokuly_proto::identity::*;
use tokuly_testkit::{TestApp, TestUser};

fn sign_up_request(tag: &str) -> SignUpRequest {
    SignUpRequest {
        email: format!("{tag}@example.com"),
        password: "correct horse battery".into(),
        handle: tag.to_owned(),
        display_name: "テスト".into(),
        birthdate: "2000-04-02".into(),
        accept_terms: true,
        ..Default::default()
    }
}

fn session_of(auth: &AuthResponse) -> TestUser {
    let user = auth.me.as_option().unwrap().user.as_option().unwrap();
    TestUser {
        id: user.id.parse().unwrap(),
        handle: user.handle.clone(),
        token: auth.access_token.clone(),
        session_id: uuid::Uuid::nil(),
    }
}

async fn settings(app: &TestApp, user: &TestUser) -> Result<GetSettingsResponse, tokuly_testkit::RpcError> {
    app.call("tokuly.identity.v1.AccountService/GetSettings", Some(user), &GetSettingsRequest::default()).await
}

/// A link for `purpose` mailed to `email`, as the mail carries it.
async fn mailed_link(app: &TestApp, user: &TestUser, purpose: &str, email: &str) -> String {
    let token = tokuly_core::keys::random_token(32);
    sqlx::query("INSERT INTO email_tokens (token_hash, user_id, purpose, email, expires_at) VALUES ($1, $2, $4, $3::citext, now() + interval '1 hour')")
        .bind(app.core.keys.token_hash(&token))
        .bind(user.id)
        .bind(email)
        .bind(purpose)
        .execute(&app.core.db)
        .await
        .unwrap();
    token
}

#[tokio::test]
async fn an_unconfirmed_account_reaches_its_confirmation_and_itself_until_the_link_is_opened() {
    let ext = start(IdentityConfig { require_verified_email: RequireVerifiedEmail::On, ..Default::default() }).await;
    let app = &ext.app;
    let tag = unique("ve");
    let auth: AuthResponse =
        app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&tag)).await.unwrap();
    let account = auth.me.as_option().unwrap();
    assert!(!account.email_verified && account.email_verification_required);
    let held = session_of(&auth);
    let in_force = async || ext.identity.answers_of(&[held.id]).await.unwrap()[&held.id].in_force();
    assert!(!in_force().await, "no say over what they answered before the server asked for this");

    // Nothing of the app: the same answer whatever is asked.
    let refused = settings(app, &held).await.unwrap_err();
    assert_eq!((refused.code.as_str(), refused.reason.as_str()), ("permission_denied", "EMAIL_UNVERIFIED"));
    let refused = app
        .call::<_, UpdateProfileResponse>(
            "tokuly.identity.v1.ProfileService/UpdateProfile",
            Some(&held),
            &UpdateProfileRequest::default(),
        )
        .await
        .unwrap_err();
    assert_eq!(refused.reason, "EMAIL_UNVERIFIED");

    // Its own account, the mail again, and a session signed in afterwards is held too.
    let me: GetMeResponse =
        app.call("tokuly.identity.v1.AccountService/GetMe", Some(&held), &GetMeRequest::default()).await.unwrap();
    assert!(me.me.as_option().unwrap().email_verification_required);
    app.call::<_, RequestEmailVerificationResponse>(
        "tokuly.identity.v1.AuthService/RequestEmailVerification",
        Some(&held),
        &RequestEmailVerificationRequest::default(),
    )
    .await
    .unwrap();
    let elsewhere: AuthResponse = app
        .call(
            "tokuly.identity.v1.AuthService/SignIn",
            None,
            &SignInRequest { identifier: tag.clone(), password: "correct horse battery".into(), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(settings(app, &session_of(&elsewhere)).await.unwrap_err().reason, "EMAIL_UNVERIFIED");

    // The link is opened, wherever: every session goes on as it is.
    let link = mailed_link(app, &held, "verify", &format!("{tag}@example.com")).await;
    app.call::<_, VerifyEmailResponse>(
        "tokuly.identity.v1.AuthService/VerifyEmail",
        None,
        &VerifyEmailRequest { token: link, ..Default::default() },
    )
    .await
    .unwrap();
    settings(app, &held).await.unwrap();
    assert!(in_force().await);
    settings(app, &session_of(&elsewhere)).await.unwrap();
    let refreshed: AuthResponse = app
        .call(
            "tokuly.identity.v1.AuthService/RefreshToken",
            None,
            &RefreshTokenRequest { refresh_token: auth.refresh_token.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let account = refreshed.me.as_option().unwrap();
    assert!(account.email_verified && !account.email_verification_required);
    settings(app, &session_of(&refreshed)).await.unwrap();
}

#[tokio::test]
async fn a_server_whose_mail_reaches_nobody_holds_no_account() {
    // The default: mail is not delivered here, so nobody could confirm.
    let ext = start(IdentityConfig::default()).await;
    let tag = unique("vn");
    let auth: AuthResponse =
        ext.app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&tag)).await.unwrap();
    let account = auth.me.as_option().unwrap();
    assert!(!account.email_verified && !account.email_verification_required);
    settings(&ext.app, &session_of(&auth)).await.unwrap();
}

#[tokio::test]
async fn a_password_reset_confirms_the_address_and_every_domain_hears_of_it_once() {
    let ext = start(IdentityConfig { require_verified_email: RequireVerifiedEmail::On, ..Default::default() }).await;
    let app = &ext.app;
    let tag = unique("vr");
    let auth: AuthResponse =
        app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&tag)).await.unwrap();
    let held = session_of(&auth);
    let told = async || {
        let events = app.events("identity.user.email_verified").await;
        events.iter().filter(|event| event.data["user_id"] == held.id.to_string()).count()
    };
    let reset = async |password: &str| {
        let token = mailed_link(app, &held, "reset", &format!("{tag}@example.com")).await;
        app.call::<_, ResetPasswordResponse>(
            "tokuly.identity.v1.AuthService/ResetPassword",
            None,
            &ResetPasswordRequest { token, new_password: password.into(), ..Default::default() },
        )
        .await
        .unwrap();
    };
    assert_eq!(told().await, 0);
    reset("a much better secret").await;
    assert_eq!(told().await, 1);
    let auth: AuthResponse = app
        .call(
            "tokuly.identity.v1.AuthService/SignIn",
            None,
            &SignInRequest { identifier: tag.clone(), password: "a much better secret".into(), ..Default::default() },
        )
        .await
        .unwrap();
    settings(app, &session_of(&auth)).await.unwrap();
    // Confirmed already: nothing new to tell.
    reset("an even better secret").await;
    assert_eq!(told().await, 1);
}
