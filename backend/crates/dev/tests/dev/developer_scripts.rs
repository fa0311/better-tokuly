//! What a developer's own token does with what they run on Tokuly
//! (`dev:apps`), and everything it does not: what only their session does,
//! what is another person's, and every other kind of token.
use serde_json::{Value, json};
use tokuly_proto::dev::AppClientType;
use tokuly_testkit::TestUser;

use crate::{
    bots::{bot_id, create_bot},
    common::*,
    mini_apps::LAUNCH_URL,
};

const CONFIDENTIAL: AppClientType = AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL;

async fn ask(ctx: &Ctx, by: &TestUser, method: &str, request: &Value) -> Result<Value, String> {
    ctx.app.call(&format!("tokuly.dev.v1.{method}"), Some(by), request).await.map_err(|refused| refused.reason)
}

/// The RPCs of `dev:apps` with a request about `app` and `bot`, and what somebody who owns neither is told.
fn opened(app: &str, bot: &str) -> Vec<(&'static str, Value, Option<&'static str>)> {
    let manifest = json!({ "appId": app, "name": "割り勘", "launchUrl": LAUNCH_URL, "scopes": ["profile"] });
    vec![
        ("AppService/ListApps", json!({}), None),
        ("AppService/GetApp", json!({ "appId": app }), Some("APP_NOT_FOUND")),
        ("BotService/ListBots", json!({}), None),
        ("BotService/GetBot", json!({ "botId": bot }), Some("BOT_NOT_FOUND")),
        ("BotService/UpdateBot", json!({ "botId": bot, "displayName": "Renamed" }), Some("BOT_NOT_FOUND")),
        ("BotService/SetBotDisabled", json!({ "botId": bot, "disabled": true }), Some("BOT_NOT_FOUND")),
        ("MiniAppService/SetMiniAppManifest", manifest, Some("APP_NOT_FOUND")),
        ("MiniAppService/GetMiniAppReview", json!({ "appId": app }), Some("APP_NOT_FOUND")),
        ("MiniAppService/SubmitMiniApp", json!({ "appId": app }), Some("APP_NOT_FOUND")),
    ]
}

#[tokio::test]
async fn a_developers_own_token_reads_what_they_run_and_submits_a_manifest() {
    let ctx = start().await;
    let (dana, eve) = (ctx.app.user("dana").await, ctx.app.user("eve").await);
    let app = create_app(&ctx, &dana, &["notes:read"], CONFIDENTIAL).await;
    let bot = bot_id(&create_bot(&ctx, &dana, "Helper").await);
    let script = with_token(&dana, &personal_token(&ctx, &dana, &["dev:apps"]).await.1);
    let stranger = with_token(&eve, &personal_token(&ctx, &eve, &["dev:apps"]).await.1);
    let (_, secret) = app.basic().expect("a confidential client");

    for (method, request, hidden) in opened(&app.id, &bot) {
        let answer = ask(&ctx, &script, method, &request).await.unwrap_or_else(|reason| panic!("{method}: {reason}"));
        assert!(!answer.to_string().contains(secret), "{method}");
        let theirs = ask(&ctx, &stranger, method, &request).await;
        match hidden {
            Some(reason) => assert_eq!(theirs.unwrap_err(), reason, "{method}"),
            None => assert!(!theirs.unwrap().to_string().contains(&dana.handle), "{method}"),
        }
    }
    let listed = ask(&ctx, &script, "AppService/ListApps", &json!({})).await.unwrap();
    assert_eq!(listed["apps"][0]["id"], app.id.as_str());
    let bots = ask(&ctx, &dana, "BotService/ListBots", &json!({})).await.unwrap();
    assert_eq!((&bots["bots"][0]["user"]["displayName"], &bots["bots"][0]["disabled"]), (&json!("Renamed"), &json!(true)));
    let review = ask(&ctx, &dana, "MiniAppService/GetMiniAppReview", &json!({ "appId": app.id })).await.unwrap();
    assert_eq!(review["review"]["state"], "MINI_APP_REVIEW_STATE_IN_REVIEW", "submitted, and nobody opens it yet");
    let opened = ask(&ctx, &eve, "MiniAppService/GetMiniApp", &json!({ "appId": app.id })).await;
    assert_eq!(opened.unwrap_err(), "MINI_APP_NOT_FOUND");

    // What stays with the session.
    let fields =
        json!({ "appId": app.id, "name": "Mine", "redirectUris": ["https://eve.example/"], "scopes": ["notes:read"] });
    let about_bot = json!({ "botId": bot });
    let about_app = json!({ "appId": app.id });
    for (method, request) in [
        ("AppService/CreateApp", &fields),
        ("AppService/UpdateApp", &fields),
        ("AppService/DeleteApp", &about_app),
        ("AppService/RotateClientSecret", &about_app),
        ("AppService/ListAppUsers", &about_app),
        ("BotService/CreateBot", &json!({ "handle": "another_bot", "displayName": "Bot" })),
        ("BotService/DeleteBot", &about_bot),
        ("BotService/CreateBotToken", &about_bot),
        ("BotService/ListBotTokens", &about_bot),
        ("MiniAppService/DeleteMiniApp", &about_app),
        ("MiniAppService/SetDeveloperMode", &json!({ "on": true })),
    ] {
        assert_eq!(ask(&ctx, &script, method, request).await.unwrap_err(), "SESSION_REQUIRED", "{method}");
    }
}

#[tokio::test]
async fn no_other_token_manages_what_a_developer_runs() {
    let ctx = start().await;
    let dana = ctx.app.user("dana").await;
    let app = create_app(&ctx, &dana, &["dev:read", "notes:write"], CONFIDENTIAL).await;
    let bot = bot_id(&create_bot(&ctx, &dana, "Helper").await);

    // Without the scope: `dev:read` never said a word of applications. Nor does the owner's consent to an
    // application of their own make it them.
    let reader = with_token(&dana, &personal_token(&ctx, &dana, &["dev:read", "notes:write"]).await.1);
    let acting = with_token(&dana, &obtain_tokens(&ctx, &dana, &app, "dev:read notes:write").await.0);
    for (method, request, _) in opened(&app.id, &bot) {
        for by in [&reader, &acting] {
            assert_eq!(ask(&ctx, by, method, &request).await.unwrap_err(), "INSUFFICIENT_SCOPE", "{method}");
        }
    }

    // Nor does an application the owner allows it, theirs or not; and no bot holds it.
    let app = create_app(&ctx, &dana, &["dev:apps"], CONFIDENTIAL).await;
    let acting = with_token(&dana, &obtain_tokens(&ctx, &dana, &app, "dev:apps").await.0);
    for (method, request, _) in opened(&app.id, &bot) {
        assert_eq!(ask(&ctx, &acting, method, &request).await.unwrap_err(), "OWN_TOKEN_REQUIRED", "{method}");
    }
    let token = json!({ "botId": bot, "name": "ci", "scopes": ["dev:apps"] });
    assert_eq!(ask(&ctx, &dana, "BotService/CreateBotToken", &token).await.unwrap_err(), "SCOPE_NOT_FOR_BOTS");
}
