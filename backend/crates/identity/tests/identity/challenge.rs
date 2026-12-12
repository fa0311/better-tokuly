//! The challenge in front of sign-up, the reset mail and a sign-in after failures.
use crate::common;

use altcha::{Challenge as PowChallenge, SolveChallengeOptions, solve_challenge};
use common::{Ext, start, unique};
use tokuly_identity::{IdentityConfig, config::Challenge};
use tokuly_proto::identity::*;

const PASSWORD: &str = "correct horse battery";

fn sign_up_request(tag: &str, challenge_response: String) -> SignUpRequest {
    SignUpRequest {
        email: format!("{tag}@example.com"),
        password: PASSWORD.into(),
        handle: tag.to_owned(),
        display_name: "テスト".into(),
        birthdate: "2000-04-02".into(),
        accept_terms: true,
        challenge_response,
        ..Default::default()
    }
}

/// Asks for a challenge and answers it, as a client does.
async fn answer(ext: &Ext) -> String {
    let response: GetChallengeResponse = ext
        .app
        .call("tokuly.identity.v1.AuthService/GetChallenge", None, &GetChallengeRequest::default())
        .await
        .unwrap();
    assert_eq!(response.kind.as_known().unwrap(), ChallengeKind::CHALLENGE_KIND_POW);
    let challenge: PowChallenge = serde_json::from_str(&response.pow).unwrap();
    let solution = solve_challenge(SolveChallengeOptions::new(&challenge)).unwrap().unwrap();
    serde_json::json!({ "challenge": challenge, "solution": solution }).to_string()
}

async fn sign_in(
    ext: &Ext,
    identifier: &str,
    password: &str,
    challenge_response: String,
) -> Result<AuthResponse, tokuly_testkit::RpcError> {
    ext.app
        .call(
            "tokuly.identity.v1.AuthService/SignIn",
            None,
            &SignInRequest {
                identifier: identifier.to_owned(),
                password: password.to_owned(),
                challenge_response,
                ..Default::default()
            },
        )
        .await
}

async fn with_proof_of_work() -> Ext {
    start(IdentityConfig { challenge: Challenge::Pow, challenge_work: 2_000, ..Default::default() }).await
}

#[tokio::test]
async fn a_sign_up_and_a_reset_mail_take_an_answered_challenge_once() {
    let ext = with_proof_of_work().await;
    let app = &ext.app;
    let tag = unique("ch");

    for unanswered in [String::new(), "{}".to_owned(), "not json".to_owned()] {
        let refused = app
            .call::<_, AuthResponse>("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&tag, unanswered))
            .await
            .unwrap_err();
        assert_eq!((refused.code.as_str(), refused.reason.as_str()), ("failed_precondition", "CHALLENGE_REQUIRED"));
    }

    let answered = answer(&ext).await;
    app.call::<_, AuthResponse>(
        "tokuly.identity.v1.AuthService/SignUp",
        None,
        &sign_up_request(&tag, answered.clone()),
    )
    .await
    .unwrap();
    // The same answer is no pass for a second account.
    let again = app
        .call::<_, AuthResponse>(
            "tokuly.identity.v1.AuthService/SignUp",
            None,
            &sign_up_request(&unique("ch"), answered),
        )
        .await
        .unwrap_err();
    assert_eq!(again.reason, "CHALLENGE_REQUIRED");

    let email = format!("{tag}@example.com");
    for (challenge_response, refused) in [(String::new(), true), (answer(&ext).await, false)] {
        let reset = app
            .call::<_, RequestPasswordResetResponse>(
                "tokuly.identity.v1.AuthService/RequestPasswordReset",
                None,
                &RequestPasswordResetRequest { email: email.clone(), challenge_response, ..Default::default() },
            )
            .await;
        assert_eq!(reset.err().map(|error| error.reason), refused.then(|| "CHALLENGE_REQUIRED".to_owned()));
    }
}

#[tokio::test]
async fn a_sign_in_takes_a_challenge_after_repeated_failures_only() {
    let ext = with_proof_of_work().await;
    let tag = unique("cs");
    ext.app
        .call::<_, AuthResponse>(
            "tokuly.identity.v1.AuthService/SignUp",
            None,
            &sign_up_request(&tag, answer(&ext).await),
        )
        .await
        .unwrap();

    // Signing in asks for nothing until it has failed three times.
    sign_in(&ext, &tag, PASSWORD, String::new()).await.unwrap();
    for _ in 0..3 {
        assert_eq!(
            sign_in(&ext, &tag, "wrong password", String::new()).await.unwrap_err().reason,
            "INVALID_CREDENTIALS"
        );
    }
    // From then on the password is not even looked at without an answer.
    assert_eq!(sign_in(&ext, &tag, PASSWORD, String::new()).await.unwrap_err().reason, "CHALLENGE_REQUIRED");
    assert_eq!(
        sign_in(&ext, &tag, "wrong password", answer(&ext).await).await.unwrap_err().reason,
        "INVALID_CREDENTIALS"
    );
    sign_in(&ext, &tag, PASSWORD, answer(&ext).await).await.unwrap();
}

#[tokio::test]
async fn a_server_that_asks_for_nothing_says_so() {
    let ext = start(IdentityConfig::default()).await;
    let response: GetChallengeResponse = ext
        .app
        .call("tokuly.identity.v1.AuthService/GetChallenge", None, &GetChallengeRequest::default())
        .await
        .unwrap();
    assert_eq!(response.kind.as_known().unwrap(), ChallengeKind::CHALLENGE_KIND_NONE);
    assert!(response.pow.is_empty());
    ext.app
        .call::<_, AuthResponse>(
            "tokuly.identity.v1.AuthService/SignUp",
            None,
            &sign_up_request(&unique("cn"), String::new()),
        )
        .await
        .unwrap();
}
