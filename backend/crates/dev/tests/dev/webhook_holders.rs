//! Webhooks made with a credential: an application's belong to what the person
//! allowed it, a token's to the token. Who sees them, what they may be told,
//! and that they end with what made them.
use tokuly_core::{
    ids,
    outbound::{Localized, NotificationRequest},
};
use tokuly_proto::dev::*;
use tokuly_testkit::{RpcError, TestUser};
use uuid::Uuid;

use crate::{
    common::*,
    mini_app_authorization::{PUBLIC, access, redeem_public, world},
    mini_apps::{LAUNCH_URL, authorize_it, clear, developer_mode, grant_draft, manifest, redeem, set},
};

const CONFIDENTIAL: AppClientType = AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL;
const FRIENDS: &[&str] = &["friend.request_received"];
const MAY_HOOK: &[&str] = &["dev:write", "social:read"];

/// `person`, calling as `app`, to which they allow `scopes`.
async fn as_app(ctx: &Ctx, person: &TestUser, app: &OAuthApp, scopes: &str) -> TestUser {
    with_token(person, &obtain_tokens(ctx, person, app, scopes).await.0)
}

async fn as_token(ctx: &Ctx, person: &TestUser, scopes: &[&str]) -> TestUser {
    with_token(person, &personal_token(ctx, person, scopes).await.1)
}

async fn listed(ctx: &Ctx, caller: &TestUser) -> Vec<String> {
    let listed: ListWebhooksResponse = ctx
        .app
        .call(&format!("{WEBHOOK_SERVICE}/ListWebhooks"), Some(caller), &ListWebhooksRequest::default())
        .await
        .unwrap();
    listed.webhooks.into_iter().map(|webhook| webhook.id).collect()
}

async fn withdraw(ctx: &Ctx, person: &TestUser, app: &OAuthApp) -> Result<(), RpcError> {
    let request = RevokeAuthorizedAppRequest { app_id: app.id.clone(), ..Default::default() };
    ctx.app
        .call::<_, RevokeAuthorizedAppResponse>(
            &format!("{AUTHORIZATION_SERVICE}/RevokeAuthorizedApp"),
            Some(person),
            &request,
        )
        .await
        .map(drop)
}

async fn revoke(ctx: &Ctx, person: &TestUser, token: &AccessToken) {
    let request = RevokeTokenRequest { token_id: token.id.clone(), ..Default::default() };
    let _: RevokeTokenResponse =
        ctx.app.call(&format!("{TOKEN_SERVICE}/RevokeToken"), Some(person), &request).await.unwrap();
}

/// The application as its owner registers it anew, asking for `scopes`.
async fn ask_for(ctx: &Ctx, owner: &TestUser, app: &OAuthApp, scopes: &[&str]) {
    let as_registered = app_request("Hooked", scopes, CONFIDENTIAL);
    let request = UpdateAppRequest {
        app_id: app.id.clone(),
        name: as_registered.name,
        description: as_registered.description,
        homepage_url: as_registered.homepage_url,
        redirect_uris: as_registered.redirect_uris,
        scopes: as_registered.scopes,
        ..Default::default()
    };
    let _: UpdateAppResponse = ctx.app.call(&format!("{APP_SERVICE}/UpdateApp"), Some(owner), &request).await.unwrap();
}

async fn authorized(ctx: &Ctx, person: &TestUser) -> Vec<AuthorizedApp> {
    let listed: ListAuthorizedAppsResponse = ctx
        .app
        .call(
            &format!("{AUTHORIZATION_SERVICE}/ListAuthorizedApps"),
            Some(person),
            &ListAuthorizedAppsRequest::default(),
        )
        .await
        .unwrap();
    listed.apps
}

fn told_of(webhook: &HeldWebhook) -> Vec<&str> {
    webhook.event_types.iter().map(|event_type| event_type.r#type.as_str()).collect()
}

#[tokio::test]
async fn each_maker_sees_and_changes_only_its_own_webhooks() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let receiver = Receiver::start().await;
    let (one, two) =
        (create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await, create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await);
    let scopes = MAY_HOOK.join(" ");
    let makers = [
        alice.clone(),
        as_app(&ctx, &alice, &one, &scopes).await,
        as_app(&ctx, &alice, &two, &scopes).await,
        as_token(&ctx, &alice, MAY_HOOK).await,
        as_token(&ctx, &alice, MAY_HOOK).await,
        // The same application, allowed by somebody else.
        as_app(&ctx, &bob, &one, &scopes).await,
    ];
    let mut webhooks = Vec::new();
    for maker in &makers {
        webhooks.push(create_webhook(&ctx, maker, &receiver.url, FRIENDS).await.0);
    }
    // Each hears what is about its person.
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &dana)).await.unwrap(), 5);
    assert_eq!(ctx.dev.fan_out(&friend_request(&bob, &dana)).await.unwrap(), 1);

    for (i, maker) in makers.iter().enumerate() {
        assert_eq!(listed(&ctx, maker).await, [webhooks[i].id.clone()], "maker {i}");
        for (j, webhook) in webhooks.iter().enumerate().filter(|(j, _)| *j != i) {
            let delivery = delivery_ids(&ctx, &webhook.id).await[0];
            let of_webhook = serde_json::json!({ "webhookId": webhook.id });
            let of_delivery = serde_json::json!({ "deliveryId": delivery });
            let update =
                serde_json::json!({ "webhookId": webhook.id, "url": "http://127.0.0.1:9/x", "eventTypes": FRIENDS });
            for (procedure, request, reason) in [
                ("GetWebhook", &of_webhook, "WEBHOOK_NOT_FOUND"),
                ("UpdateWebhook", &update, "WEBHOOK_NOT_FOUND"),
                ("DeleteWebhook", &of_webhook, "WEBHOOK_NOT_FOUND"),
                ("RotateWebhookSecret", &of_webhook, "WEBHOOK_NOT_FOUND"),
                ("PingWebhook", &of_webhook, "WEBHOOK_NOT_FOUND"),
                ("ListDeliveries", &of_webhook, "WEBHOOK_NOT_FOUND"),
                ("GetDelivery", &of_delivery, "DELIVERY_NOT_FOUND"),
                ("ReplayDelivery", &of_delivery, "DELIVERY_NOT_FOUND"),
            ] {
                let path = format!("{WEBHOOK_SERVICE}/{procedure}");
                let refused = ctx.app.call::<_, serde_json::Value>(&path, Some(maker), request).await.unwrap_err();
                assert_eq!(refused.reason, reason, "{procedure} by {i} of {j}'s");
            }
        }
    }
    assert!(receiver.hits().is_empty(), "nobody pinged another's endpoint");

    // Its own an application runs from end to end.
    let (app, webhook) = (&makers[1], &webhooks[1]);
    let of_webhook = serde_json::json!({ "webhookId": webhook.id });
    let delivery = delivery_ids(&ctx, &webhook.id).await[0];
    let update = serde_json::json!({ "webhookId": webhook.id, "url": receiver.url, "eventTypes": ["friend.added"] });
    for (procedure, request) in [
        ("GetWebhook", &of_webhook),
        ("PingWebhook", &of_webhook),
        ("RotateWebhookSecret", &of_webhook),
        ("GetDelivery", &serde_json::json!({ "deliveryId": delivery })),
        ("ReplayDelivery", &serde_json::json!({ "deliveryId": delivery })),
        ("UpdateWebhook", &update),
        ("DeleteWebhook", &of_webhook),
    ] {
        let path = format!("{WEBHOOK_SERVICE}/{procedure}");
        ctx.app.call::<_, serde_json::Value>(&path, Some(app), request).await.expect(procedure);
    }
    assert!(listed(&ctx, app).await.is_empty());
    assert_eq!(webhooks_about(&ctx, alice.id).await, 4, "the others' are untouched");
}

#[tokio::test]
async fn a_token_sets_up_only_what_it_can_read_itself() {
    let ctx = start().await;
    let (alice, dana) = (ctx.app.user("alice").await, ctx.app.user("dana").await);
    let app = create_app(&ctx, &dana, &["dev:write", "social:read", "notify:read"], CONFIDENTIAL).await;
    let hooks = as_app(&ctx, &alice, &app, "dev:write social:read notify:read").await;
    let refused = |caller: TestUser, types: &'static [&'static str]| {
        let ctx = &ctx;
        async move {
            let error = try_create_webhook(ctx, &caller, "http://127.0.0.1:9/hook", types).await.unwrap_err();
            (error.status, error.reason)
        }
    };
    let lacks = (403, "INSUFFICIENT_SCOPE".to_owned());
    // The inbox quotes messages and says where friends are.
    for types in [&["chat.message_received"][..], &["friend.added", "place.alert"], &["notification.created"]] {
        assert_eq!(refused(hooks.clone(), types).await, lacks, "{types:?}");
    }
    let (webhook, _) = create_webhook(&ctx, &hooks, "http://127.0.0.1:9/hook", &["friend.added"]).await;
    let more =
        serde_json::json!({ "webhookId": webhook.id, "url": webhook.url, "eventTypes": ["wallet.balance_changed"] });
    let path = format!("{WEBHOOK_SERVICE}/UpdateWebhook");
    let widened = ctx.app.call::<_, serde_json::Value>(&path, Some(&hooks), &more).await.unwrap_err();
    assert_eq!((widened.status, widened.reason), lacks);
    // Seeing webhooks is not setting them up.
    assert_eq!(refused(as_token(&ctx, &alice, &["dev:read", "social:read"]).await, &["friend.added"]).await, lacks);
}

#[tokio::test]
async fn a_scope_the_application_loses_stops_its_events_those_waiting_too() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let receiver = Receiver::start().await;
    let all = ["dev:write", "social:read", "notes:read"];
    let app = create_app(&ctx, &dana, &all, CONFIDENTIAL).await;
    let hooks = as_app(&ctx, &alice, &app, &all.join(" ")).await;
    let (webhook, _) = create_webhook(&ctx, &hooks, &receiver.url, &["friend.request_received", "note.created"]).await;
    let note = || event("notes.note.created", serde_json::json!({ "note_id": Uuid::now_v7(), "author_id": alice.id }));
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 1);
    assert_eq!(told_of(&authorized(&ctx, &alice).await[0].webhooks[0]), ["friend.request_received", "note.created"]);

    ask_for(&ctx, &dana, &app, &["dev:write", "notes:read"]).await;
    let waiting = delivery_ids(&ctx, &webhook.id).await[0];
    let withheld = ctx.dev.deliver(waiting).await.unwrap().unwrap();
    assert_eq!(withheld.status.as_known(), Some(DeliveryStatus::DELIVERY_STATUS_FAILED));
    assert!(withheld.attempts[0].error.starts_with("not sent"), "{}", withheld.attempts[0].error);
    assert!(receiver.hits().is_empty() && withheld.attempt_count == 0);
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 0);
    assert_eq!(ctx.dev.fan_out(&note()).await.unwrap(), 1, "what is still allowed goes on");
    assert_eq!(
        told_of(&authorized(&ctx, &alice).await[0].webhooks[0]),
        ["note.created"],
        "the person sees what is left"
    );

    // Suspended by moderation, it is told nothing at all.
    ctx.dev.disable_app(Uuid::parse_str(&app.id).unwrap(), "spam").await.unwrap();
    assert_eq!(ctx.dev.fan_out(&note()).await.unwrap(), 0);
    let waiting = *delivery_ids(&ctx, &webhook.id).await.last().unwrap();
    ctx.dev.deliver(waiting).await.unwrap();
    assert!(receiver.hits().is_empty());
}

#[tokio::test]
async fn withdrawing_an_application_ends_its_webhooks_and_nothing_is_sent_after() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let receiver = Receiver::start().await;
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    // Whoever holds a leaked token of the application is the application to us.
    let leaked = as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
    let others = as_app(&ctx, &bob, &app, &MAY_HOOK.join(" ")).await;
    let (webhook, _) = create_webhook(&ctx, &leaked, &receiver.url, FRIENDS).await;
    create_webhook(&ctx, &others, &receiver.url, FRIENDS).await;
    for _ in 0..2 {
        ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap();
    }
    let [sending, waiting] = delivery_ids(&ctx, &webhook.id).await[..] else { panic!("two deliveries") };

    // Withdrawn while the endpoint takes its time over one of them.
    let held = receiver.hold().await;
    let in_flight = tokio::spawn({
        let dev = ctx.dev.clone();
        async move { dev.deliver(sending).await }
    });
    eventually("the request arrives", || async { receiver.hits().len() == 1 }).await;
    withdraw(&ctx, &alice, &app).await.unwrap();
    assert_eq!(webhooks_about(&ctx, alice.id).await, 0, "at once, not when the request ends");
    drop(held);
    in_flight.await.unwrap().expect("the attempt ends in peace");

    for id in [sending, waiting] {
        assert!(ctx.dev.deliver(id).await.unwrap().is_none());
    }
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 0);
    assert_eq!(receiver.hits().len(), 1);
    assert_eq!(try_create_webhook(&ctx, &leaked, &receiver.url, FRIENDS).await.unwrap_err().status, 401);
    // Bob's stays; allowed again, the application starts with none.
    assert_eq!(webhooks_about(&ctx, bob.id).await, 1);
    assert!(listed(&ctx, &as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await).await.is_empty());

    // With the application go everybody's.
    let request = DeleteAppRequest { app_id: app.id.clone(), ..Default::default() };
    let _: DeleteAppResponse = ctx.app.call(&format!("{APP_SERVICE}/DeleteApp"), Some(&dana), &request).await.unwrap();
    assert_eq!(ctx.dev.fan_out(&friend_request(&bob, &alice)).await.unwrap(), 0, "told nothing from the answer on");
    clear(&ctx, &app.id).await;
    assert_eq!(webhooks_about(&ctx, bob.id).await, 0);
}

/// Whichever comes first, a withdrawal or a revocation leaves no webhook behind.
#[tokio::test]
async fn a_webhook_made_while_its_maker_ends_does_not_stay() {
    let ctx = start().await;
    let dana = ctx.app.user("dana").await;
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let url = "http://127.0.0.1:9/hook";
    for _ in 0..6 {
        let alice = ctx.app.user("alice").await;
        let hooks = as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
        let (token, secret) = personal_token(&ctx, &alice, MAY_HOOK).await;
        let scripted = with_token(&alice, &secret);
        let made = at_once(8, |i| {
            let (ctx, alice, app, token) = (&ctx, &alice, &app, &token);
            let maker = if i % 2 == 0 { &hooks } else { &scripted };
            async move {
                match i {
                    3 => revoke(ctx, alice, token).await,
                    4 => withdraw(ctx, alice, app).await.unwrap(),
                    _ => {
                        if let Err(refused) = try_create_webhook(ctx, maker, url, FRIENDS).await {
                            assert_eq!(refused.status, 401, "{}", refused.reason);
                        }
                    }
                }
            }
        });
        made.await;
        assert_eq!(webhooks_about(&ctx, alice.id).await, 0);
    }
}

#[tokio::test]
async fn a_tokens_webhooks_end_when_it_is_revoked_or_runs_out() {
    let ctx = start().await;
    let (alice, bob) = (user_with_password(&ctx, "alice").await, ctx.app.user("bob").await);
    let receiver = Receiver::start().await;
    let hear = || async { ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap() };
    let (token, secret) = personal_token(&ctx, &alice, MAY_HOOK).await;
    create_webhook(&ctx, &with_token(&alice, &secret), &receiver.url, FRIENDS).await;
    assert_eq!(hear().await, 1);
    revoke(&ctx, &alice, &token).await;
    assert_eq!((hear().await, webhooks_about(&ctx, alice.id).await), (0, 0));

    // Run out: silent from that moment, removed by the hourly housekeeping.
    let (token, secret) = personal_token(&ctx, &alice, MAY_HOOK).await;
    let (webhook, _) = create_webhook(&ctx, &with_token(&alice, &secret), &receiver.url, FRIENDS).await;
    assert_eq!(hear().await, 1);
    sqlx::query("UPDATE dev_tokens SET expires_at = now() WHERE id = $1")
        .bind(Uuid::parse_str(&token.id).unwrap())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(hear().await, 0);
    ctx.dev.deliver(delivery_ids(&ctx, &webhook.id).await[0]).await.unwrap();
    assert!(receiver.hits().is_empty());
    ctx.dev.purge_ended_webhooks().await.unwrap();
    assert_eq!(webhooks_about(&ctx, alice.id).await, 0);

    // A new password ends it with the token, before anybody handled the event about it.
    let (_, secret) = personal_token(&ctx, &alice, MAY_HOOK).await;
    create_webhook(&ctx, &with_token(&alice, &secret), &receiver.url, FRIENDS).await;
    create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    assert_eq!(hear().await, 2);
    let alice = secure(&ctx, &alice, NewPassword::Changed).await;
    assert_eq!(hear().await, 1, "the one alice made herself goes on");
    assert_eq!(webhooks_about(&ctx, alice.id).await, 1);
}

#[tokio::test]
async fn a_bots_token_has_webhooks_about_the_bot() {
    let ctx = start().await;
    let (owen, bob) = (ctx.app.user("owen").await, ctx.app.user("bob").await);
    let receiver = Receiver::start().await;
    let handle = format!("hooked_{}", ids::random_base62(6).to_lowercase());
    let request = CreateBotRequest { handle, display_name: "Hooked".into(), ..Default::default() };
    let created: CreateBotResponse =
        ctx.app.call(&format!("{BOT_SERVICE}/CreateBot"), Some(&owen), &request).await.unwrap();
    let bot_id = created.bot.as_option().unwrap().user.as_option().unwrap().id.clone();
    let request = CreateBotTokenRequest {
        bot_id: bot_id.clone(),
        name: "runner".into(),
        scopes: MAY_HOOK.iter().map(|scope| (*scope).to_owned()).collect(),
        ..Default::default()
    };
    let token: CreateBotTokenResponse =
        ctx.app.call(&format!("{BOT_SERVICE}/CreateBotToken"), Some(&owen), &request).await.unwrap();
    let bot = TestUser { id: Uuid::parse_str(&bot_id).unwrap(), ..with_token(&owen, &token.secret) };
    let (webhook, _) = create_webhook(&ctx, &bot, &receiver.url, FRIENDS).await;
    assert_eq!(webhook.account_id, bot_id);
    assert_eq!(ctx.dev.fan_out(&friend_request(&bot, &bob)).await.unwrap(), 1);
    assert_eq!(ctx.dev.fan_out(&friend_request(&owen, &bob)).await.unwrap(), 0);

    // Its owner sees it at the token, not among the webhooks they manage.
    let request = ListBotTokensRequest { bot_id: bot_id.clone(), ..Default::default() };
    let tokens: ListBotTokensResponse =
        ctx.app.call(&format!("{BOT_SERVICE}/ListBotTokens"), Some(&owen), &request).await.unwrap();
    assert_eq!((tokens.tokens[0].webhooks[0].host.as_str(), tokens.tokens[0].webhooks.len()), ("127.0.0.1", 1));
    let of_bot: ListWebhooksResponse = ctx
        .app
        .call(
            &format!("{WEBHOOK_SERVICE}/ListWebhooks"),
            Some(&owen),
            &ListWebhooksRequest { bot_id, ..Default::default() },
        )
        .await
        .unwrap();
    assert!(of_bot.webhooks.is_empty());

    // Switched off by Tokuly, its owner hears which token to go to.
    receiver.answer_with(410);
    ctx.dev.deliver(delivery_ids(&ctx, &webhook.id).await[0]).await.unwrap();
    let told = ctx.notifications(owen.id, "dev.webhook_disabled").await;
    assert!(told.len() == 1 && told[0]["body"]["ja"].as_str().unwrap().contains("runner"), "{told:?}");
}

#[tokio::test]
async fn the_person_sees_the_webhook_of_an_application_where_they_see_what_they_allowed() {
    let ctx = start().await;
    let (alice, dana) = (ctx.app.user("alice").await, ctx.app.user("dana").await);
    let receiver = Receiver::start().await;
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let hooks = as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
    assert!(authorized(&ctx, &alice).await[0].webhooks.is_empty());
    let (webhook, _) = create_webhook(&ctx, &hooks, "https://www.xn--y8j6b9ett.com/hook?key=secret", FRIENDS).await;
    let shown = &authorized(&ctx, &alice).await[0].webhooks;
    assert_eq!(
        (shown.len(), shown[0].id.as_str(), shown[0].host.as_str()),
        (1, webhook.id.as_str(), "www.とくりー.com")
    );
    assert_eq!(told_of(&shown[0]), FRIENDS);
    assert_eq!(shown[0].status.as_known(), Some(WebhookStatus::WEBHOOK_STATUS_ACTIVE));

    // Disabled, only its maker can do something about it: the person is not sent to a page that is not theirs.
    let update = serde_json::json!({ "webhookId": webhook.id, "url": receiver.url, "eventTypes": FRIENDS });
    let path = format!("{WEBHOOK_SERVICE}/UpdateWebhook");
    ctx.app.call::<_, serde_json::Value>(&path, Some(&hooks), &update).await.unwrap();
    receiver.answer_with(410);
    ctx.dev.fan_out(&friend_request(&alice, &dana)).await.unwrap();
    ctx.dev.deliver(delivery_ids(&ctx, &webhook.id).await[0]).await.unwrap();
    assert_eq!(
        authorized(&ctx, &alice).await[0].webhooks[0].status.as_known(),
        Some(WebhookStatus::WEBHOOK_STATUS_DISABLED)
    );
    assert!(ctx.notifications(alice.id, "dev.webhook_disabled").await.is_empty());
}

/// A bot's webhooks have two holders as well: the bot (its owner, at a screen) and the bot's token.
#[tokio::test]
async fn a_bots_webhooks_are_its_owners_or_its_tokens_and_nobody_elses() {
    let ctx = start().await;
    let (owen, mallory) = (ctx.app.user("owen").await, ctx.app.user("mallory").await);
    let app = create_app(&ctx, &mallory, MAY_HOOK, CONFIDENTIAL).await;
    let handle = format!("paired_{}", ids::random_base62(6).to_lowercase());
    let request = CreateBotRequest { handle, display_name: "Paired".into(), ..Default::default() };
    let created: CreateBotResponse =
        ctx.app.call(&format!("{BOT_SERVICE}/CreateBot"), Some(&owen), &request).await.unwrap();
    let bot_id = created.bot.as_option().unwrap().user.as_option().unwrap().id.clone();
    let bot_token = async |name: &str| {
        let scopes = MAY_HOOK.iter().map(|scope| (*scope).to_owned()).collect();
        let request = CreateBotTokenRequest { bot_id: bot_id.clone(), name: name.into(), scopes, ..Default::default() };
        let token: CreateBotTokenResponse =
            ctx.app.call(&format!("{BOT_SERVICE}/CreateBotToken"), Some(&owen), &request).await.unwrap();
        TestUser { id: Uuid::parse_str(&bot_id).unwrap(), ..with_token(&owen, &token.secret) }
    };
    let (runner, spare) = (bot_token("runner").await, bot_token("spare").await);
    let url = "http://127.0.0.1:9/hook";
    let create = format!("{WEBHOOK_SERVICE}/CreateWebhook");
    let for_the_bot = serde_json::json!({ "url": url, "eventTypes": FRIENDS, "botId": bot_id });
    let made: serde_json::Value = ctx.app.call(&create, Some(&owen), &for_the_bot).await.unwrap();
    let the_bots = made["webhook"]["id"].as_str().unwrap().to_owned();
    let the_tokens = create_webhook(&ctx, &runner, url, FRIENDS).await.0.id;
    let the_owners = create_webhook(&ctx, &owen, url, FRIENDS).await.0.id;

    let owens_token = as_token(&ctx, &owen, MAY_HOOK).await;
    let owens_app = as_app(&ctx, &owen, &app, &MAY_HOOK.join(" ")).await;
    let all = [&the_bots, &the_tokens, &the_owners];
    for (who, caller, may) in [
        ("the owner", &owen, vec![&the_bots, &the_owners]),
        ("the bot's token", &runner, vec![&the_tokens]),
        ("another token of the bot", &spare, vec![]),
        ("the owner's own token", &owens_token, vec![]),
        ("an application of the owner's", &owens_app, vec![]),
        ("somebody else", &mallory, vec![]),
    ] {
        for webhook in all {
            let of_webhook = serde_json::json!({ "webhookId": webhook });
            let update = serde_json::json!({ "webhookId": webhook, "url": url, "eventTypes": FRIENDS });
            for (procedure, request) in [
                ("GetWebhook", &of_webhook),
                ("ListDeliveries", &of_webhook),
                ("UpdateWebhook", &update),
                ("RotateWebhookSecret", &of_webhook),
                ("PingWebhook", &of_webhook),
            ] {
                let path = format!("{WEBHOOK_SERVICE}/{procedure}");
                let answer = ctx.app.call::<_, serde_json::Value>(&path, Some(caller), request).await;
                if may.contains(&webhook) {
                    answer.unwrap_or_else(|e| panic!("{procedure} by {who}: {}", e.reason));
                } else {
                    assert_eq!(answer.unwrap_err().reason, "WEBHOOK_NOT_FOUND", "{procedure} by {who}");
                }
            }
        }
    }
    // Naming a bot takes a session, whoever's the token is.
    for caller in [&runner, &owens_token, &owens_app] {
        let refused = ctx.app.call::<_, serde_json::Value>(&create, Some(caller), &for_the_bot).await.unwrap_err();
        assert_eq!(refused.reason, "SESSION_REQUIRED");
    }
}

async fn at_token_endpoint(ctx: &Ctx, app: &OAuthApp, refresh_token: &str) -> HttpReply {
    let params = [("grant_type", "refresh_token"), ("refresh_token", refresh_token)];
    ctx.form("/oauth/token", app.basic(), &params).await
}

/// `dev:write` is the permission to have things sent. Without it the application can no longer see, change or
/// end its webhook, and what the person reads of its permissions no longer says that anything is sent.
#[tokio::test]
async fn an_application_that_loses_dev_write_has_nothing_sent_any_more() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let receiver = Receiver::start().await;
    let (app, other) =
        (create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await, create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await);
    let hooks = as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
    let (webhook, _) = create_webhook(&ctx, &hooks, &receiver.url, FRIENDS).await;
    let mut kept = Vec::new();
    for maker in
        [alice.clone(), as_app(&ctx, &alice, &other, &MAY_HOOK.join(" ")).await, as_token(&ctx, &alice, MAY_HOOK).await]
    {
        kept.push((create_webhook(&ctx, &maker, &receiver.url, FRIENDS).await.0.id, maker));
    }
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 4);
    let waiting = delivery_ids(&ctx, &webhook.id).await[0];

    ask_for(&ctx, &dana, &app, &["social:read"]).await;
    assert_eq!(webhooks_about(&ctx, alice.id).await, 3, "at once, with the change");
    assert!(ctx.dev.deliver(waiting).await.unwrap().is_none());
    assert!(receiver.hits().is_empty());
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 3);
    for (id, maker) in &kept {
        assert_eq!(listed(&ctx, maker).await, std::slice::from_ref(id));
    }
    // A token from before still carries the scope for up to an hour. It sets up nothing.
    let refused = try_create_webhook(&ctx, &hooks, &receiver.url, FRIENDS).await.unwrap_err();
    assert_eq!((refused.status, refused.reason.as_str()), (403, "INSUFFICIENT_SCOPE"));

    ask_for(&ctx, &dana, &app, MAY_HOOK).await;
    assert!(listed(&ctx, &hooks).await.is_empty(), "asking again brings nothing back");
    create_webhook(&ctx, &hooks, &receiver.url, FRIENDS).await;
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 4);
}

/// The mini app asks by its manifest, the approved copy and the draft each for itself.
#[tokio::test]
async fn a_mini_app_whose_manifest_loses_dev_write_loses_its_webhooks() {
    let w = world().await;
    let receiver = Receiver::start().await;
    let app = w.mini_app(MAY_HOOK, CONFIDENTIAL).await;
    let authorize = async |person: &TestUser, draft: bool| {
        let (verifier, challenge) = pkce();
        let request = AuthorizeMiniAppRequest {
            app_id: app.id.clone(),
            code_challenge: challenge,
            scopes: MAY_HOOK.iter().map(|scope| (*scope).to_owned()).collect(),
            draft,
            ..Default::default()
        };
        let path = "tokuly.dev.v1.MiniAppService/AuthorizeMiniApp";
        let answer: AuthorizeMiniAppResponse = w.ctx.app.call(path, Some(person), &request).await.unwrap();
        with_token(person, &access(&redeem(&w.ctx, &app, &answer.code, &verifier).await))
    };
    crate::mini_apps::grant(&w.ctx, &w.dana, &app.id, MAY_HOOK).await.unwrap();
    let approved = authorize(&w.dana, false).await;
    developer_mode(&w.ctx, &w.dana, true).await;
    grant_draft(&w.ctx, &w.dana, &app.id, MAY_HOOK).await.unwrap();
    let draft = authorize(&w.dana, true).await;
    let (of_approved, _) = create_webhook(&w.ctx, &approved, &receiver.url, FRIENDS).await;
    let (of_draft, _) = create_webhook(&w.ctx, &draft, &receiver.url, FRIENDS).await;
    create_webhook(&w.ctx, &w.dana, &receiver.url, FRIENDS).await;
    assert_eq!(w.ctx.dev.fan_out(&friend_request(&w.dana, &w.eve)).await.unwrap(), 3);

    // A new draft is not what people use.
    let without = manifest(&app.id, LAUNCH_URL, &["social:read"]);
    set(&w.ctx, &w.dana, &without).await;
    // It hears nothing from now on, and the job takes it away.
    assert_eq!(w.ctx.dev.fan_out(&friend_request(&w.dana, &w.eve)).await.unwrap(), 2);
    clear(&w.ctx, &app.id).await;
    assert_eq!(webhooks_about(&w.ctx, w.dana.id).await, 2);
    assert!(w.ctx.dev.deliver(delivery_ids(&w.ctx, &of_approved.id).await[0]).await.unwrap().is_some());
    assert_eq!(receiver.hits().len(), 1);
    assert!(delivery_ids(&w.ctx, &of_draft.id).await.is_empty(), "its log goes with it");
    assert_eq!(try_create_webhook(&w.ctx, &draft, &receiver.url, FRIENDS).await.unwrap_err().status, 401);

    w.approve(&without).await;
    assert_eq!(w.ctx.dev.fan_out(&friend_request(&w.dana, &w.eve)).await.unwrap(), 1);
    clear(&w.ctx, &app.id).await;
    assert_eq!(webhooks_about(&w.ctx, w.dana.id).await, 1, "the one dana made herself");
    assert_eq!(try_create_webhook(&w.ctx, &approved, &receiver.url, FRIENDS).await.unwrap_err().status, 401);
    assert_eq!(w.ctx.dev.fan_out(&friend_request(&w.dana, &w.eve)).await.unwrap(), 1);
    // What is left of the consent still stands.
    let left = authorize_it(&w.ctx, &w.dana, &app.id, &["social:read"], &pkce().1).await.unwrap();
    assert!(left.to_allow.is_empty() && !left.code.is_empty());
}

/// Whichever comes first, the application's change leaves no webhook behind.
#[tokio::test]
async fn a_webhook_made_while_its_application_loses_dev_write_does_not_stay() {
    let ctx = start().await;
    let dana = ctx.app.user("dana").await;
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    for _ in 0..6 {
        let alice = ctx.app.user("alice").await;
        let hooks = as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
        at_once(8, |i| {
            let (ctx, dana, app, hooks) = (&ctx, &dana, &app, &hooks);
            async move {
                if i == 3 {
                    ask_for(ctx, dana, app, &["social:read"]).await;
                } else if let Err(refused) = try_create_webhook(ctx, hooks, "http://127.0.0.1:9/hook", FRIENDS).await {
                    assert_eq!(refused.reason, "INSUFFICIENT_SCOPE");
                }
            }
        })
        .await;
        assert_eq!(webhooks_about(&ctx, alice.id).await, 0);
        ask_for(&ctx, &dana, &app, MAY_HOOK).await;
    }
}

/// What Tokuly's own rules take from a credential happens in no transaction: it is silent from that moment, and the
/// housekeeping removes it. A suspension ends, so it removes nothing.
#[tokio::test]
async fn the_housekeeping_removes_what_lost_dev_write_and_leaves_what_is_only_suspended() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let url = "http://127.0.0.1:9/hook";
    let suspended = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let (token, secret) = personal_token(&ctx, &alice, MAY_HOOK).await;
    create_webhook(&ctx, &with_token(&alice, &secret), url, FRIENDS).await;
    let (of_suspended, _) =
        create_webhook(&ctx, &as_app(&ctx, &alice, &suspended, &MAY_HOOK.join(" ")).await, url, FRIENDS).await;
    let (own, _) = create_webhook(&ctx, &alice, url, FRIENDS).await;
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 3);

    sqlx::query("UPDATE dev_tokens SET scopes = '{social:read}' WHERE id = $1")
        .bind(Uuid::parse_str(&token.id).unwrap())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.dev.disable_app(Uuid::parse_str(&suspended.id).unwrap(), "spam").await.unwrap();
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 1);
    ctx.dev.purge_ended_webhooks().await.unwrap();
    let mut left: Vec<Uuid> = sqlx::query_scalar(
        "SELECT w.id FROM dev_webhooks w JOIN dev_webhook_holders h ON h.id = w.holder_id WHERE h.account_id = $1",
    )
    .bind(alice.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    left.sort_unstable();
    let mut expected = [&of_suspended, &own].map(|webhook| Uuid::parse_str(&webhook.id).unwrap());
    expected.sort_unstable();
    assert_eq!(left, expected);
}

/// A refresh token presented twice is in two hands, and either may have set up webhooks.
#[tokio::test]
async fn a_replayed_refresh_token_takes_the_consents_webhooks_and_leaves_the_consent() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let receiver = Receiver::start().await;
    let (app, other) =
        (create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await, create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await);
    let scopes = MAY_HOOK.join(" ");
    let (_, stolen) = obtain_tokens(&ctx, &alice, &app, &scopes).await;
    let rotated = at_token_endpoint(&ctx, &app, &stolen).await;
    let thief = with_token(&alice, &access(&rotated));
    let (webhook, _) = create_webhook(&ctx, &thief, &receiver.url, FRIENDS).await;
    let mut kept = Vec::new();
    for maker in [alice.clone(), as_app(&ctx, &alice, &other, &scopes).await, as_app(&ctx, &bob, &app, &scopes).await] {
        kept.push((create_webhook(&ctx, &maker, &receiver.url, FRIENDS).await.0.id, maker));
    }
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &dana)).await.unwrap(), 3);
    let waiting = delivery_ids(&ctx, &webhook.id).await[0];

    assert_eq!(at_token_endpoint(&ctx, &app, &stolen).await.error(), "invalid_grant");
    assert_eq!((webhooks_about(&ctx, alice.id).await, webhooks_about(&ctx, bob.id).await), (2, 1));
    assert!(ctx.dev.deliver(waiting).await.unwrap().is_none());
    assert!(receiver.hits().is_empty());
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &dana)).await.unwrap(), 2);
    for (id, maker) in &kept {
        assert_eq!(listed(&ctx, maker).await, std::slice::from_ref(id));
    }
    assert_eq!(try_create_webhook(&ctx, &thief, &receiver.url, FRIENDS).await.unwrap_err().status, 401);
    assert_eq!(authorized(&ctx, &alice).await.len(), 2, "the consent stays");

    // With a new token it starts again, and the old one sent once more takes nothing of that.
    let again = as_app(&ctx, &alice, &app, &scopes).await;
    let (webhook, _) = create_webhook(&ctx, &again, &receiver.url, FRIENDS).await;
    assert_eq!(at_token_endpoint(&ctx, &app, &stolen).await.error(), "invalid_grant");
    assert_eq!(listed(&ctx, &again).await, [webhook.id]);
}

/// So is an authorization code presented twice.
#[tokio::test]
async fn a_replayed_code_takes_the_consents_webhooks_too() {
    let ctx = start().await;
    let (alice, dana) = (ctx.app.user("alice").await, ctx.app.user("dana").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let (code, verifier) = authorize(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
    let hooks = with_token(&alice, &access(&exchange(&ctx, &app, &code, &verifier).await));
    create_webhook(&ctx, &hooks, "http://127.0.0.1:9/hook", FRIENDS).await;
    create_webhook(&ctx, &alice, "http://127.0.0.1:9/hook", FRIENDS).await;
    assert_eq!(exchange(&ctx, &app, &code, &verifier).await.error(), "invalid_grant");
    assert_eq!(webhooks_about(&ctx, alice.id).await, 1, "the one alice made herself");
    assert_eq!(authorized(&ctx, &alice).await.len(), 1);
}

/// Giving its own token back (RFC 7009) says nothing of anybody else: what the application set up stays.
#[tokio::test]
async fn a_token_its_application_gives_back_leaves_the_webhooks() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let (token, refresh_token) = obtain_tokens(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
    let hooks = with_token(&alice, &token);
    create_webhook(&ctx, &hooks, "http://127.0.0.1:9/hook", FRIENDS).await;
    assert_eq!(ctx.form("/oauth/revoke", app.basic(), &[("token", &refresh_token)]).await.status, 200);
    assert_eq!(whoami(&ctx, &hooks).await.unwrap_err().reason, "TOKEN_INVALID");
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 1);
}

/// Whichever comes first, a replay leaves no webhook of the tokens it ends.
#[tokio::test]
async fn a_webhook_made_while_its_token_is_replayed_does_not_stay() {
    let ctx = start().await;
    let dana = ctx.app.user("dana").await;
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    for _ in 0..6 {
        let alice = ctx.app.user("alice").await;
        let (_, stolen) = obtain_tokens(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
        let thief = with_token(&alice, &access(&at_token_endpoint(&ctx, &app, &stolen).await));
        at_once(8, |i| {
            let (ctx, app, thief, stolen) = (&ctx, &app, &thief, &stolen);
            async move {
                if i == 3 {
                    assert_eq!(at_token_endpoint(ctx, app, stolen).await.error(), "invalid_grant");
                } else if let Err(refused) = try_create_webhook(ctx, thief, "http://127.0.0.1:9/hook", FRIENDS).await {
                    assert_eq!(refused.status, 401, "{}", refused.reason);
                }
            }
        })
        .await;
        assert_eq!(webhooks_about(&ctx, alice.id).await, 0);
    }
}

/// The person's data says who made each webhook about them.
#[tokio::test]
async fn an_export_names_the_maker_of_each_webhook() {
    let ctx = start().await;
    let (alice, dana) = (ctx.app.user("alice").await, ctx.app.user("dana").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let url = "http://127.0.0.1:9/hook";
    create_webhook(&ctx, &alice, url, FRIENDS).await;
    create_webhook(&ctx, &as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await, url, FRIENDS).await;
    let (token, secret) = personal_token(&ctx, &alice, MAY_HOOK).await;
    create_webhook(&ctx, &with_token(&alice, &secret), url, FRIENDS).await;
    let exporter = ctx.app.core.exporters.all().into_iter().find(|exporter| exporter.name() == "dev").unwrap();
    let exported = exporter.export(alice.id).await.unwrap();
    let makers: Vec<_> = exported["webhooks"]
        .as_array()
        .unwrap()
        .iter()
        .map(|webhook| (webhook["made_by_application"].clone(), webhook["made_with_token"].clone()))
        .collect();
    let none = serde_json::Value::Null;
    let name = &authorized(&ctx, &alice).await[0].app.as_option().unwrap().name.clone();
    assert_eq!(makers, [(none.clone(), none.clone()), (name.as_str().into(), none.clone()), (none, token.name.into())]);
}

/// A mini app's token is judged by the manifest, and its webhook with it.
#[tokio::test]
async fn a_mini_app_is_told_what_its_manifest_and_the_person_allow() {
    let w = world().await;
    let receiver = Receiver::start().await;
    let app = w.mini_app(&["dev:write", "social:read"], PUBLIC).await;
    let token = w.token(&w.eve, &app, MAY_HOOK).await;
    let (webhook, _) = create_webhook(&w.ctx, &with_token(&w.eve, &token), &receiver.url, FRIENDS).await;
    let message = NotificationRequest::new(
        w.eve.id,
        "chat.message",
        Localized::new("ダナ", "Dana"),
        Localized::new("ひみつ", "a secret"),
        tokuly_core::pages::chat_conversation("1"),
    );
    assert_eq!(w.ctx.dev.fan_out(&event("notify.requested", &message)).await.unwrap(), 0);
    assert_eq!(w.ctx.dev.fan_out(&friend_request(&w.eve, &w.dana)).await.unwrap(), 1);
    w.ctx.dev.deliver(delivery_ids(&w.ctx, &webhook.id).await[0]).await.unwrap();
    assert_eq!(receiver.hits().len(), 1);
    assert_eq!(authorized(&w.ctx, &w.eve).await[0].webhooks[0].id, webhook.id);
    withdraw(&w.ctx, &w.eve, &app).await.unwrap();
    assert_eq!(webhooks_about(&w.ctx, w.eve.id).await, 0);
}

/// The page of a public mini app gets no refresh token, so its access token is of no family: a code sent again
/// ends that token by itself.
#[tokio::test]
async fn a_replayed_code_of_a_mini_apps_page_takes_the_webhooks_too() {
    let w = world().await;
    let app = w.mini_app(MAY_HOOK, PUBLIC).await;
    crate::mini_apps::grant(&w.ctx, &w.eve, &app.id, MAY_HOOK).await.unwrap();
    let (verifier, challenge) = pkce();
    let code = authorize_it(&w.ctx, &w.eve, &app.id, MAY_HOOK, &challenge).await.unwrap().code;
    let hooks = with_token(&w.eve, &access(&redeem_public(&w.ctx, &app, &code, &verifier).await));
    create_webhook(&w.ctx, &hooks, "http://127.0.0.1:9/hook", FRIENDS).await;
    create_webhook(&w.ctx, &w.eve, "http://127.0.0.1:9/hook", FRIENDS).await;
    assert_eq!(redeem_public(&w.ctx, &app, &code, &verifier).await.error(), "invalid_grant");
    assert_eq!(whoami(&w.ctx, &hooks).await.unwrap_err().reason, "TOKEN_INVALID");
    assert_eq!(webhooks_about(&w.ctx, w.eve.id).await, 1, "the one eve made herself");
    assert_eq!(authorized(&w.ctx, &w.eve).await.len(), 1, "the consent stays");
}

/// A suspension is silence, not an end: nobody sets anything up again, and what happened meanwhile is not told late.
#[tokio::test]
async fn a_suspension_that_ends_brings_the_webhooks_back_without_what_happened_meanwhile() {
    let ctx = start().await;
    let (alice, bob, dana) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("dana").await);
    let receiver = Receiver::start().await;
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let hooks = as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
    let (webhook, _) = create_webhook(&ctx, &hooks, &receiver.url, FRIENDS).await;
    let suspended = async |yes: bool| {
        sqlx::query("UPDATE users SET banned_at = CASE WHEN $2 THEN now() END WHERE id = $1")
            .bind(dana.id)
            .bind(yes)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    };
    suspended(true).await;
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 0);
    ctx.dev.purge_ended_webhooks().await.unwrap();
    suspended(false).await;
    assert!(delivery_ids(&ctx, &webhook.id).await.is_empty(), "nothing waits from the time of the suspension");
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 1);
    ctx.dev.deliver(delivery_ids(&ctx, &webhook.id).await[0]).await.unwrap();
    assert_eq!(receiver.hits().len(), 1);
}

/// Suspended or gone, the person has nothing sent by anybody: silent from that moment, removed when the event comes.
#[tokio::test]
async fn an_applications_webhooks_end_with_the_person_they_are_about() {
    let ctx = start().await;
    let (bob, dana) = (ctx.app.user("bob").await, ctx.app.user("dana").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    for column in ["banned_at", "deleted_at"] {
        let alice = ctx.app.user("alice").await;
        let hooks = as_app(&ctx, &alice, &app, &MAY_HOOK.join(" ")).await;
        create_webhook(&ctx, &hooks, "http://127.0.0.1:9/hook", FRIENDS).await;
        assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 1);
        sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE users SET {column} = now() WHERE id = $1")))
            .bind(alice.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 0, "{column}");
        if column == "banned_at" {
            ctx.dev.on_user_banned(alice.id, chrono::Utc::now()).await.unwrap();
        } else {
            ctx.dev.on_user_deleted(alice.id).await.unwrap();
        }
        assert_eq!(webhooks_about(&ctx, alice.id).await, 0, "{column}");
    }
}
