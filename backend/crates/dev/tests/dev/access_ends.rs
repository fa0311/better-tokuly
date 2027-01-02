//! Every way the access of a credential ends, or a part of it, passes one
//! place (`ApiTokens::end_access`), where the domains that handed something
//! out to it end that: a stream key, a webhook. A way that is not in this list,
//! or does not pass there, leaves such a thing behind. A module of its own:
//! one of the ways revokes every token of the database.
use std::sync::Arc;

use async_trait::async_trait;
use parking_lot::Mutex;
use sqlx::PgConnection;
use tokuly_core::{
    api_tokens::{AccessEnd, HandedOut, Left},
    error::AppResult,
};
use tokuly_proto::dev::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::{
    bots::{bot_id, bot_token, create_bot},
    common::*,
    mini_app_authorization::{CONFIDENTIAL, PUBLIC, World, redeem_public, world},
    mini_apps::{
        LAUNCH_URL, authorize_it, call, clear, developer_mode, grant_draft, manifest, mark, redeem, take_down,
    },
    transfers::{accept, offer},
};

const SCOPES: &[&str] = &["live:broadcast", "live:read"];

/// What is left of an access, in a word.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Rest {
    Nothing,
    Suspended,
    Less,
}

/// Something handed out, which only writes down whose access ended.
#[derive(Default)]
struct Noted(Mutex<Vec<(Uuid, Rest, Option<Uuid>)>>);

#[async_trait]
impl HandedOut for Noted {
    async fn access_ended(&self, _tx: &mut PgConnection, end: &AccessEnd<'_>) -> AppResult<()> {
        let rest = match end.left {
            Left::Nothing => Rest::Nothing,
            Left::Suspended => Rest::Suspended,
            Left::Scopes(scopes) => {
                assert!(!scopes.allows("live:broadcast") && scopes.allows("live:read"));
                Rest::Less
            }
        };
        self.0.lock().extend(end.ids.iter().map(|id| (*id, rest, end.by)));
        Ok(())
    }
}

async fn id_of(w: &World, token: &str) -> Uuid {
    w.ctx.app.core.api_tokens.verify(token).await.expect("a token that stands").id
}

async fn event_about(w: &World, topic: &str, person: &TestUser) {
    let about = event(topic, serde_json::json!({ "user_id": person.id }));
    w.ctx.dev.on_account_event(&about).await.unwrap();
}

async fn refresh(w: &World, app: &OAuthApp, token: &str) -> HttpReply {
    w.ctx.form("/oauth/token", app.basic(), &[("grant_type", "refresh_token"), ("refresh_token", token)]).await
}

#[tokio::test]
async fn whatever_ends_an_access_passes_the_one_place() {
    let w = world().await;
    let noted = Arc::new(Noted::default());
    w.ctx.app.core.api_tokens.when_access_ends(noted.clone());
    let scope = SCOPES.join(" ");
    let dana = &w.dana;
    // One end: of this access, leaving this, by this person.
    let ends = |id: Uuid, rest: Rest, by: Option<Uuid>, how: &str| {
        let ended = std::mem::take(&mut *noted.0.lock());
        assert!(ended.contains(&(id, rest, by)), "{how}: {ended:?}");
    };

    // ── personal tokens and bot tokens ──
    for how in ["revoked", "password changed", "banned", "account deleted"] {
        let alice = user_with_password(&w.ctx, "alice").await;
        let (token, secret) = personal_token(&w.ctx, &alice, SCOPES).await;
        let id = id_of(&w, &secret).await;
        let by = match how {
            "revoked" => {
                let request = RevokeTokenRequest { token_id: token.id, ..Default::default() };
                let _: RevokeTokenResponse =
                    w.ctx.app.call(&format!("{TOKEN_SERVICE}/RevokeToken"), Some(&alice), &request).await.unwrap();
                Some(alice.id)
            }
            "password changed" => {
                secure(&w.ctx, &alice, NewPassword::Changed).await;
                w.ctx.dev.on_account_event(&password_event(&w.ctx, &alice).await).await.unwrap();
                Some(alice.id)
            }
            "banned" => {
                event_about(&w, "identity.user.banned", &alice).await;
                None
            }
            _ => {
                event_about(&w, "identity.user.deleted", &alice).await;
                Some(alice.id)
            }
        };
        ends(id, Rest::Nothing, by, how);
    }
    // One made under the password before, met before the event about the new one came.
    let alice = user_with_password(&w.ctx, "alice").await;
    let id = id_of(&w, &personal_token(&w.ctx, &alice, SCOPES).await.1).await;
    sqlx::query("UPDATE users SET password_hash = 'another' WHERE id = $1")
        .bind(alice.id)
        .execute(&w.ctx.app.core.db)
        .await
        .unwrap();
    assert!(!w.ctx.app.core.api_tokens.gives(id, "live:broadcast").await.unwrap());
    ends(id, Rest::Nothing, Some(alice.id), "met with a changed password");

    for how in ["revoked", "switched off", "handed over", "deleted"] {
        let (owen, mia) = (w.ctx.app.user("owen").await, w.ctx.app.user("mia").await);
        let made = create_bot(&w.ctx, &owen, "Caster").await;
        let (token, secret) = bot_token(&w.ctx, &owen, &made, SCOPES).await;
        let bot = bot_id(&made);
        let id = id_of(&w, &secret).await;
        let bots = |method: &str| format!("{BOT_SERVICE}/{method}");
        let (rest, by) = match how {
            "revoked" => {
                let request = RevokeBotTokenRequest { token_id: token.id, ..Default::default() };
                let _: RevokeBotTokenResponse =
                    w.ctx.app.call(&bots("RevokeBotToken"), Some(&owen), &request).await.unwrap();
                (Rest::Nothing, owen.id)
            }
            "switched off" => {
                let request = SetBotDisabledRequest { bot_id: bot, disabled: true, ..Default::default() };
                let _: SetBotDisabledResponse =
                    w.ctx.app.call(&bots("SetBotDisabled"), Some(&owen), &request).await.unwrap();
                (Rest::Suspended, owen.id)
            }
            "handed over" => {
                let offered = offer(&w.ctx, &owen, &bot, &mia.id.to_string()).await.unwrap();
                accept(&w.ctx, &mia, &offered.id).await.unwrap();
                (Rest::Nothing, mia.id)
            }
            _ => {
                let request = DeleteBotRequest { bot_id: bot, ..Default::default() };
                let _: DeleteBotResponse = w.ctx.app.call(&bots("DeleteBot"), Some(&owen), &request).await.unwrap();
                (Rest::Nothing, owen.id)
            }
        };
        ends(id, rest, Some(by), how);
    }

    // ── what a person allowed an application on the consent screen ──
    for how in
        ["withdrawn", "asks for less", "taken down", "owner banned", "person banned", "person deleted", "deleted"]
    {
        let (alice, owner) = (w.ctx.app.user("alice").await, w.ctx.app.user("owner").await);
        let app = create_app(&w.ctx, &owner, SCOPES, CONFIDENTIAL).await;
        let id = id_of(&w, &obtain_tokens(&w.ctx, &alice, &app, &scope).await.0).await;
        let app_id = app.id.clone();
        let (rest, by) = match how {
            "withdrawn" => {
                let request = RevokeAuthorizedAppRequest { app_id: app.id, ..Default::default() };
                let path = format!("{AUTHORIZATION_SERVICE}/RevokeAuthorizedApp");
                let _: RevokeAuthorizedAppResponse = w.ctx.app.call(&path, Some(&alice), &request).await.unwrap();
                (Rest::Nothing, Some(alice.id))
            }
            "asks for less" => {
                let less = app_request("Less", &["live:read"], CONFIDENTIAL);
                let request = UpdateAppRequest {
                    app_id: app.id,
                    name: less.name,
                    redirect_uris: less.redirect_uris,
                    scopes: less.scopes,
                    ..Default::default()
                };
                let _: UpdateAppResponse =
                    w.ctx.app.call(&format!("{APP_SERVICE}/UpdateApp"), Some(&owner), &request).await.unwrap();
                (Rest::Less, Some(owner.id))
            }
            "taken down" => {
                w.ctx.dev.disable_app(app.id.parse().unwrap(), "spam").await.unwrap();
                (Rest::Suspended, None)
            }
            "owner banned" => {
                event_about(&w, "identity.user.banned", &owner).await;
                (Rest::Suspended, None)
            }
            "person banned" => {
                event_about(&w, "identity.user.banned", &alice).await;
                (Rest::Nothing, None)
            }
            "person deleted" => {
                event_about(&w, "identity.user.deleted", &alice).await;
                (Rest::Nothing, Some(alice.id))
            }
            _ => {
                let request = DeleteAppRequest { app_id: app.id, ..Default::default() };
                let _: DeleteAppResponse =
                    w.ctx.app.call(&format!("{APP_SERVICE}/DeleteApp"), Some(&owner), &request).await.unwrap();
                // For everybody at once: the access is over already, and the job tells of each.
                assert!(!noted.0.lock().iter().any(|(ended, ..)| *ended == id));
                clear(&w.ctx, &app_id).await;
                (Rest::Nothing, Some(owner.id))
            }
        };
        ends(id, rest, by, how);
    }

    // ── a token somebody else turned out to hold (RFC 9700, 4.14.2; RFC 6749, 4.1.2) ──
    let app = create_app(&w.ctx, dana, SCOPES, CONFIDENTIAL).await;
    let (token, refresh_token) = obtain_tokens(&w.ctx, &w.eve, &app, &scope).await;
    let id = id_of(&w, &token).await;
    assert_eq!(refresh(&w, &app, &refresh_token).await.status, 200);
    assert!(noted.0.lock().is_empty(), "a refresh ends nothing");
    assert_eq!(refresh(&w, &app, &refresh_token).await.error(), "invalid_grant");
    ends(id, Rest::Nothing, None, "refresh token used twice");
    let (code, verifier) = authorize(&w.ctx, &w.eve, &app, &scope).await;
    assert_eq!(exchange(&w.ctx, &app, &code, &verifier).await.status, 200);
    assert_eq!(exchange(&w.ctx, &app, &code, &verifier).await.error(), "invalid_grant");
    ends(id, Rest::Nothing, None, "code used twice");

    // ── what a person allowed a mini app ──
    for how in ["asks for less", "moved", "taken down", "for adults only", "deleted", "code used twice"] {
        let teen = w.ctx.app.user_aged("teen", Some(17)).await;
        let app = w.mini_app(SCOPES, PUBLIC).await;
        let id = id_of(&w, &w.token(&teen, &app, SCOPES).await).await;
        let app_id = app.id.clone();
        let (rest, by) = match how {
            "asks for less" => {
                w.approve(&manifest(&app.id, LAUNCH_URL, &["live:read"])).await;
                (Rest::Less, None)
            }
            "moved" => {
                w.approve(&manifest(&app.id, "https://elsewhere.example/", SCOPES)).await;
                (Rest::Nothing, None)
            }
            "taken down" => {
                take_down(&w.ctx, &w.mod_, &app.id, "spam").await.unwrap();
                (Rest::Nothing, None)
            }
            "for adults only" => {
                mark(&w.ctx, &w.mod_, &app.id, true).await.unwrap();
                (Rest::Nothing, None)
            }
            "deleted" => {
                let request = DeleteMiniAppRequest { app_id: app.id, ..Default::default() };
                let _: DeleteMiniAppResponse = call(&w.ctx, "DeleteMiniApp", dana, &request).await.unwrap();
                (Rest::Nothing, None)
            }
            _ => {
                let (verifier, challenge) = pkce();
                let code = authorize_it(&w.ctx, &teen, &app.id, SCOPES, &challenge).await.unwrap().code;
                assert_eq!(redeem_public(&w.ctx, &app, &code, &verifier).await.status, 200);
                assert_eq!(redeem_public(&w.ctx, &app, &code, &verifier).await.error(), "invalid_grant");
                (Rest::Nothing, None)
            }
        };
        // For many at once: the access is over already, and the job tells of each.
        if matches!(how, "asks for less" | "moved" | "taken down" | "for adults only" | "deleted") {
            assert!(!noted.0.lock().iter().any(|(ended, ..)| *ended == id), "{how}");
            clear(&w.ctx, &app_id).await;
        }
        ends(id, rest, by, how);
    }
    // The draft, which only its owner opens.
    for how in ["asks for less", "developer mode off"] {
        let app = w.mini_app(SCOPES, CONFIDENTIAL).await;
        developer_mode(&w.ctx, dana, true).await;
        grant_draft(&w.ctx, dana, &app.id, SCOPES).await.unwrap();
        let (verifier, challenge) = pkce();
        let request = AuthorizeMiniAppRequest {
            app_id: app.id.clone(),
            code_challenge: challenge,
            scopes: SCOPES.iter().map(|scope| (*scope).to_owned()).collect(),
            draft: true,
            ..Default::default()
        };
        let answer: AuthorizeMiniAppResponse = call(&w.ctx, "AuthorizeMiniApp", dana, &request).await.unwrap();
        let reply = redeem(&w.ctx, &app, &answer.code, &verifier).await;
        let id = id_of(&w, reply.json()["access_token"].as_str().unwrap()).await;
        let rest = if how == "asks for less" {
            crate::mini_apps::set(&w.ctx, dana, &manifest(&app.id, LAUNCH_URL, &["live:read"])).await;
            clear(&w.ctx, &app.id).await;
            Rest::Less
        } else {
            developer_mode(&w.ctx, dana, false).await;
            clear(&w.ctx, &app.id).await;
            Rest::Nothing
        };
        ends(id, rest, Some(dana.id), how);
    }

    // ── everybody's (`tokuly sessions revoke-all`) ──
    let app = create_app(&w.ctx, dana, SCOPES, CONFIDENTIAL).await;
    let consent = id_of(&w, &obtain_tokens(&w.ctx, &w.eve, &app, &scope).await.0).await;
    let personal = id_of(&w, &personal_token(&w.ctx, &w.eve, SCOPES).await.1).await;
    w.ctx.dev.revoke_every_token(chrono::Utc::now()).await.unwrap();
    let ended = noted.0.lock().clone();
    for id in [consent, personal] {
        assert!(ended.contains(&(id, Rest::Nothing, None)), "revoke-all: {ended:?}");
    }
}
