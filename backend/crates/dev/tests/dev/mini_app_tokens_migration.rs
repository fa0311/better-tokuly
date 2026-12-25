//! Migration 2412 with live tokens: each comes to say whether the consent
//! screen or the mini app it is from. A module of its own, like
//! `mini_app_consents_migration.rs`.
use tokuly_proto::dev::*;
use tokuly_testkit::TestUser;

use crate::{common::*, mini_app_authorization::*, mini_app_consents_migration::*, mini_apps::*};

/// Signed in to the mini app's server, as before the migration: a token of
/// `account` alone, its refresh token, and a code not redeemed yet.
async fn signed_in(ctx: &Ctx, person: &TestUser, app: &OAuthApp) -> (String, String, String, String) {
    grant(ctx, person, &app.id, &["account"]).await.unwrap();
    let (verifier, challenge) = pkce();
    let tokens = redeem(ctx, app, &sign_in(ctx, person, &app.id, &challenge).await.unwrap(), &verifier).await;
    let refresh = tokens.json()["refresh_token"].as_str().unwrap().to_owned();
    (access(&tokens), refresh, sign_in(ctx, person, &app.id, &challenge).await.unwrap(), verifier)
}

#[tokio::test]
async fn live_tokens_of_both_kinds_stand_and_end_with_the_consent_they_came_from() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    developer_mode(&ctx, &dana, true).await;
    let (web, web_refresh) = obtain_tokens(&ctx, &eve, &app, "notes:read").await;
    let (web_code, web_verifier) = authorize(&ctx, &eve, &app, "notes:read").await;
    let (access_token, refresh, code, verifier) = signed_in(&ctx, &eve, &app).await;
    // Dana had only tried the draft.
    let danas = signed_in(&ctx, &dana, &app).await;
    // Withdrawn before the migration: what was made before that stays refused after it.
    let gus = ctx.app.user("gus").await;
    signed_in(&ctx, &gus, &app).await;
    let request = RevokeMiniAppGrantRequest { app_id: app.id.clone(), ..Default::default() };
    let _: RevokeMiniAppGrantResponse = call(&ctx, "RevokeMiniAppGrant", &gus, &request).await.unwrap();

    sqlx::raw_sql(BEFORE).execute(&ctx.app.core.db).await.unwrap();
    old_grant(&ctx, &app.id, eve.id, false, &["account"], "https://warikan.example").await;
    old_grant(&ctx, &app.id, dana.id, true, &["account"], "https://warikan.example").await;
    migrate(&ctx).await;

    let kinds: Vec<(String, String, Vec<String>)> = sqlx::query_as(
        "SELECT DISTINCT subject, consent_kind, scopes FROM (
             SELECT subject, consent_kind, scopes FROM dev_oauth_access_tokens
             UNION ALL SELECT subject, consent_kind, scopes FROM dev_oauth_refresh_tokens
             UNION ALL SELECT subject, consent_kind, scopes FROM dev_oauth_codes) t
         WHERE subject = ANY($1) ORDER BY 2",
    )
    .bind(vec![eve.id.to_string(), dana.id.to_string()])
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    let carries = |person: &TestUser, kind: &str, scope: &str| (person.id.to_string(), kind.into(), vec![scope.into()]);
    assert_eq!(
        kinds,
        [
            carries(&eve, "mini_app", "miniapp:account"),
            carries(&dana, "mini_app_draft", "miniapp:account"),
            carries(&eve, "screen", "notes:read")
        ],
        "the sealed records are read, each to its consent"
    );
    let barriers: Vec<String> = sqlx::query_scalar(
        "SELECT consent_kind FROM dev_oauth_revocation_barriers WHERE subject = $1 ORDER BY consent_kind",
    )
    .bind(gus.id.to_string())
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(barriers, ["mini_app", "mini_app_draft", "screen"]);

    // All of it still works, and a renewed token stays with its consent.
    whoami(&ctx, &with_token(&eve, &web)).await.unwrap();
    assert_eq!(introspect(&ctx, &app, &access_token).await.json()["active"], true);
    assert_eq!(introspect(&ctx, &app, &danas.0).await.json()["active"], true);
    let renew = async |refresh: &str| {
        ctx.form("/oauth/token", app.basic(), &[("grant_type", "refresh_token"), ("refresh_token", refresh)]).await
    };
    let renewed = renew(&refresh).await;
    let web_renewed = renew(&web_refresh).await;
    assert_eq!((renewed.status, web_renewed.status), (200, 200));

    take_down(&ctx, &mod_, &app.id, "spam").await.unwrap();
    let inactive = serde_json::json!({ "active": false });
    assert_eq!(introspect(&ctx, &app, &access_token).await.json(), inactive);
    assert_eq!(introspect(&ctx, &app, &access(&renewed)).await.json(), inactive);
    assert_eq!(renew(renewed.json()["refresh_token"].as_str().unwrap()).await.error(), "invalid_grant");
    assert_eq!(redeem(&ctx, &app, &code, &verifier).await.error(), "invalid_grant");
    whoami(&ctx, &with_token(&eve, &web)).await.expect("the website's token");
    whoami(&ctx, &with_token(&eve, &access(&web_renewed))).await.expect("and its renewed one");
    assert_eq!(exchange(&ctx, &app, &web_code, &web_verifier).await.status, 200);
    assert_eq!(introspect(&ctx, &app, &danas.0).await.json()["active"], true, "the draft is not what was taken down");
}
