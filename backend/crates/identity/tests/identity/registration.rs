//! Who may sign up: anyone, someone invited, nobody.
use crate::common;

use common::{start, unique};
use tokuly_identity::IdentityConfig;
use tokuly_proto::identity::*;

fn sign_up_request(tag: &str, invite_code: &str) -> SignUpRequest {
    SignUpRequest {
        email: format!("{tag}@example.com"),
        password: "correct horse battery".into(),
        handle: tag.to_owned(),
        display_name: "テスト".into(),
        birthdate: "2000-04-02".into(),
        accept_terms: true,
        invite_code: invite_code.to_owned(),
        ..Default::default()
    }
}

async fn registration(ext: &common::Ext) -> Registration {
    let response: GetAuthCapabilitiesResponse = ext
        .app
        .call("tokuly.identity.v1.AuthService/GetAuthCapabilities", None, &GetAuthCapabilitiesRequest::default())
        .await
        .unwrap();
    response.capabilities.as_option().unwrap().registration.as_known().unwrap()
}

#[tokio::test]
async fn by_invitation_only_a_sign_up_needs_the_code_of_an_account_in_good_standing() {
    let ext = start(IdentityConfig { registration_invite_only: true, ..Default::default() }).await;
    let app = &ext.app;
    assert_eq!(registration(&ext).await, Registration::REGISTRATION_INVITE_ONLY);

    let (member, banned) = (app.user(&unique("in")).await, app.user(&unique("ib")).await);
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(banned.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    ext.social.invite_code("goodcode", member.id);
    ext.social.invite_code("bannedcode", banned.id);

    // No code, a code nobody has, the code of a banned account: one answer.
    for code in ["", "nosuchcode", "bannedcode"] {
        let refused = app
            .call::<_, AuthResponse>(
                "tokuly.identity.v1.AuthService/SignUp",
                None,
                &sign_up_request(&unique("ir"), code),
            )
            .await
            .unwrap_err();
        assert_eq!(
            (refused.code.as_str(), refused.reason.as_str()),
            ("permission_denied", "INVITE_REQUIRED"),
            "{code:?}"
        );
    }

    let tag = unique("iv");
    let auth: AuthResponse =
        app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&tag, " goodcode ")).await.unwrap();
    assert_eq!(auth.me.as_option().unwrap().user.as_option().unwrap().handle, tag);
}

#[tokio::test]
async fn the_sign_up_screen_is_told_who_may_sign_up() {
    assert_eq!(registration(&start(IdentityConfig::default()).await).await, Registration::REGISTRATION_OPEN);
    // Closed is closed, invitation or not.
    let closed =
        start(IdentityConfig { registration_open: false, registration_invite_only: true, ..Default::default() }).await;
    assert_eq!(registration(&closed).await, Registration::REGISTRATION_CLOSED);
    let refused = closed
        .app
        .call::<_, AuthResponse>("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&unique("rc"), ""))
        .await
        .unwrap_err();
    assert_eq!(refused.reason, "REGISTRATION_CLOSED");
}

#[tokio::test]
async fn raised_terms_are_agreed_to_again_once() {
    let ext = start(IdentityConfig { terms_version: 3, ..Default::default() }).await;
    let app = &ext.app;

    // Sign-up agrees to the current version.
    let auth: AuthResponse =
        app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&unique("tv"), "")).await.unwrap();
    let me = auth.me.as_option().unwrap();
    assert_eq!(me.terms_agreed_version, 3);
    assert!(me.terms_agreed_at.as_option().is_some() && !me.terms_agreement_required);

    // An account that agreed to an older version is asked, and agreeing records the current one.
    let old = app.user(&unique("to")).await;
    let got: GetMeResponse =
        app.call("tokuly.identity.v1.AccountService/GetMe", Some(&old), &GetMeRequest::default()).await.unwrap();
    let me = got.me.as_option().unwrap();
    assert!(me.terms_agreement_required);
    assert_eq!(me.terms_agreed_version, 0);
    let agreed: AgreeToTermsResponse = app
        .call("tokuly.identity.v1.AccountService/AgreeToTerms", Some(&old), &AgreeToTermsRequest::default())
        .await
        .unwrap();
    let me = agreed.me.as_option().unwrap();
    assert_eq!(me.terms_agreed_version, 3);
    assert!(me.terms_agreed_at.as_option().is_some() && !me.terms_agreement_required);
}
