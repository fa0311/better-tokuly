//! `tokuly sessions revoke-all` while an application goes on working. A module
//! of its own: it revokes every token of the database.
use tokuly_proto::dev::AppClientType;

use crate::common::*;

/// The command takes its moment first (two seconds ahead) and comes to the tokens after every session of the
/// server: until then a token from before works, and what it sets up is made after that moment.
#[tokio::test]
#[ignore = "fails: read of #2881, finding 1"]
async fn a_webhook_an_old_token_makes_while_every_token_is_revoked_does_not_stay() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let scopes = ["dev:write", "social:read"];
    let app = create_app(&ctx, &dana, &scopes, AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL).await;
    let leaked = with_token(&alice, &obtain_tokens(&ctx, &alice, &app, &scopes.join(" ")).await.0);
    let url = "https://hooks.example.com/hook";

    let started = chrono::Utc::now();
    create_webhook(&ctx, &leaked, url, &["friend.request_received"]).await;
    ctx.dev.revoke_every_token(started).await.unwrap();

    assert_eq!(whoami(&ctx, &leaked).await.unwrap_err().reason, "TOKEN_INVALID");
    assert_eq!(webhooks_about(&ctx, alice.id).await, 0, "the token is gone, and what it had set up is not");
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 0);
}
