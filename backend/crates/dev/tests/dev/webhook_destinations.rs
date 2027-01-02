//! How much webhooks send to one host, and how a host proves that it wants
//! more. Every test has hosts of its own: the budget of a host is one for all
//! of them.
use std::time::Duration;

use tokuly_dev::DevConfig;
use tokuly_proto::dev::*;
use tokuly_testkit::{RpcError, TestUser};
use uuid::Uuid;

use crate::{
    bots::{bot_id, create_bot},
    common::*,
};

const FRIENDS: &[&str] = &["friend.request_received"];
const MAY_HOOK: &[&str] = &["dev:write", "social:read"];
const CONFIDENTIAL: AppClientType = AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL;
use WebhookChallengeResult as Came;

/// At most so many deliveries a minute for a person and for a host.
fn budgets(person: u32, host: u32) -> DevConfig {
    DevConfig { webhook_rate_per_minute: person, webhook_host_rate_per_minute: host, ..config() }
}

/// A name nobody else has, where nothing answers.
fn a_name() -> String {
    format!("{}.invalid", Uuid::new_v4().simple())
}

async fn as_app(ctx: &Ctx, person: &TestUser, app: &OAuthApp) -> TestUser {
    with_token(person, &obtain_tokens(ctx, person, app, "dev:write social:read").await.0)
}

async fn webhook(ctx: &Ctx, caller: &TestUser, webhook_id: &str) -> Webhook {
    let request = GetWebhookRequest { webhook_id: webhook_id.into(), ..Default::default() };
    let got: GetWebhookResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/GetWebhook"), Some(caller), &request).await.unwrap();
    got.webhook.into_option().unwrap()
}

async fn prove(ctx: &Ctx, caller: &TestUser, webhook_id: &str) -> Result<ProveWebhookHostResponse, RpcError> {
    let request = ProveWebhookHostRequest { webhook_id: webhook_id.into(), ..Default::default() };
    ctx.app.call(&format!("{WEBHOOK_SERVICE}/ProveWebhookHost"), Some(caller), &request).await
}

async fn result(ctx: &Ctx, caller: &TestUser, webhook_id: &str) -> WebhookChallengeResult {
    prove(ctx, caller, webhook_id).await.unwrap().result.as_known().unwrap()
}

async fn ping(ctx: &Ctx, caller: &TestUser, webhook_id: &str) -> Delivery {
    let request = PingWebhookRequest { webhook_id: webhook_id.into(), ..Default::default() };
    let pinged: PingWebhookResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/PingWebhook"), Some(caller), &request).await.unwrap();
    pinged.delivery.into_option().unwrap()
}

/// Which budget turned the last attempt away, if one did.
fn over(delivery: &Delivery) -> Option<WebhookBudget> {
    let budget = delivery.attempts.last().expect("an attempt").over_budget.as_known().unwrap();
    (budget != WebhookBudget::WEBHOOK_BUDGET_UNSPECIFIED).then_some(budget)
}

const HOST: Option<WebhookBudget> = Some(WebhookBudget::WEBHOOK_BUDGET_HOST);
const PERSON: Option<WebhookBudget> = Some(WebhookBudget::WEBHOOK_BUDGET_PERSON);

/// Tells `person` of a friend request and makes the attempts at what is stored for these webhooks.
async fn tell(ctx: &Ctx, person: &TestUser, from: &TestUser, webhooks: &[&Webhook]) -> Vec<Delivery> {
    ctx.dev.fan_out(&friend_request(person, from)).await.unwrap();
    let mut told = Vec::new();
    for webhook in webhooks {
        let id = *delivery_ids(ctx, &webhook.id).await.last().expect("a delivery");
        told.push(ctx.dev.deliver(id).await.unwrap().expect("an attempt"));
    }
    told
}

async fn hosts(ctx: &Ctx, owner: &TestUser, app: &OAuthApp) -> Vec<(String, bool, i32)> {
    let request = ListAppWebhookHostsRequest { app_id: app.id.clone(), ..Default::default() };
    let listed: ListAppWebhookHostsResponse =
        ctx.app.call(&format!("{APP_SERVICE}/ListAppWebhookHosts"), Some(owner), &request).await.unwrap();
    listed.hosts.into_iter().map(|host| (host.host, host.proved_at.is_set(), host.webhook_count)).collect()
}

async fn prove_for_app(
    ctx: &Ctx,
    owner: &TestUser,
    app: &OAuthApp,
    host: &str,
) -> Result<ProveAppWebhookHostResponse, RpcError> {
    let request = ProveAppWebhookHostRequest { app_id: app.id.clone(), host: host.into(), ..Default::default() };
    ctx.app.call(&format!("{APP_SERVICE}/ProveAppWebhookHost"), Some(owner), &request).await
}

fn host_of(receiver: &Receiver) -> String {
    url::Url::parse(&receiver.url).unwrap().host_str().unwrap().to_owned()
}

/// Unless the operator sets one, no budget is shared: people who send to one
/// host, which never proved anything, have what each of them has.
#[tokio::test]
async fn by_default_nobody_waits_for_what_others_send_to_a_host() {
    let ctx = start_with(config()).await;
    let receiver = Receiver::on_its_own_host().await;
    let bob = ctx.app.user("bob").await;
    let mut waiting = Vec::new();
    for _ in 0..3 {
        let person = ctx.app.user("person").await;
        let mut hooks = Vec::new();
        for _ in 0..10 {
            let (hook, _) = create_webhook(&ctx, &person, &receiver.url, FRIENDS).await;
            assert!(!hook.host_proved_at.is_set() && !hook.unproved_hosts_limited);
            hooks.push(hook);
        }
        for _ in 0..5 {
            ctx.dev.fan_out(&friend_request(&person, &bob)).await.unwrap();
        }
        for hook in &hooks {
            waiting.extend(delivery_ids(&ctx, &hook.id).await);
        }
    }
    let made = at_once(waiting.len(), |index| ctx.dev.deliver(waiting[index])).await;
    assert!(made.into_iter().all(|delivery| over(&delivery.unwrap().unwrap()).is_none()));
    assert_eq!(receiver.hits().len(), 150);
}

/// With a budget of the server's: what an application that many people allow
/// could do otherwise, each with a budget of their own towards whatever host it
/// names.
#[tokio::test]
async fn an_application_cannot_aim_everybody_at_one_host() {
    let ctx = start_with(budgets(100, 4)).await;
    let (dana, bob) = (ctx.app.user("dana").await, ctx.app.user("bob").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let name = a_name();
    let mut told = Vec::new();
    for index in 0..6 {
        let person = ctx.app.user("person").await;
        // Under a name of its own each: they are one host.
        let url = format!("https://p{index}.{name}/hook");
        let (hook, _) = create_webhook(&ctx, &as_app(&ctx, &person, &app).await, &url, FRIENDS).await;
        told.extend(tell(&ctx, &person, &bob, &[&hook]).await);
    }
    let turned_away: Vec<_> = told.iter().map(over).collect();
    assert_eq!(turned_away, [None, None, None, None, HOST, HOST]);
    let request = ListAppWebhookHostsRequest { app_id: app.id.clone(), ..Default::default() };
    let listed: ListAppWebhookHostsResponse =
        ctx.app.call(&format!("{APP_SERVICE}/ListAppWebhookHosts"), Some(&dana), &request).await.unwrap();
    assert!(listed.hosts.len() == 6 && listed.hosts.iter().all(|host| host.unproved_hosts_limited));
    // Somebody else's, and a ping, find the same budget.
    let (hers, _) = create_webhook(&ctx, &bob, &format!("https://{name}/other"), FRIENDS).await;
    assert!(hers.unproved_hosts_limited);
    assert_eq!(over(&tell(&ctx, &bob, &dana, &[&hers]).await[0]), HOST);
    let pinged = ping(&ctx, &bob, &hers.id).await;
    assert_eq!((over(&pinged), pinged.status.as_known()), (HOST, Some(DeliveryStatus::DELIVERY_STATUS_FAILED)));
    // Another host has its own.
    let (elsewhere, _) = create_webhook(&ctx, &dana, &format!("https://{}/", a_name()), FRIENDS).await;
    assert_eq!(over(&ping(&ctx, &dana, &elsewhere.id).await), None);
}

/// Every spelling of a host's name spends one budget.
#[tokio::test]
async fn a_host_has_one_budget_however_it_is_spelled() {
    let ctx = start_with(budgets(100, 3)).await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let tail = Uuid::new_v4().simple().to_string();
    let ascii = url::Url::parse(&format!("https://とくりー{tail}.invalid")).unwrap().host_str().unwrap().to_owned();
    let mut hooks = Vec::new();
    for host in [
        format!("とくりー{tail}.invalid"),
        ascii.clone(),
        ascii.to_uppercase(),
        format!("とくりー{tail}。invalid."),
        format!("hooks.{ascii}:8443"),
    ] {
        hooks.push(create_webhook(&ctx, &alice, &format!("https://{host}/hook"), FRIENDS).await.0);
    }
    let told = tell(&ctx, &alice, &bob, &hooks.iter().collect::<Vec<_>>()).await;
    assert_eq!(told.iter().map(over).collect::<Vec<_>>(), [None, None, None, HOST, HOST]);
}

#[tokio::test]
async fn one_persons_webhooks_share_a_budget_towards_a_host() {
    let ctx = start_with(budgets(3, 1000)).await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let url = format!("https://{}/hook", a_name());
    let app = create_app(&ctx, &bob, MAY_HOOK, CONFIDENTIAL).await;
    let bot = create_bot(&ctx, &alice, "Echo").await;
    let request = CreateWebhookRequest {
        url: url.clone(),
        event_types: vec![FRIENDS[0].into()],
        bot_id: bot_id(&bot),
        ..Default::default()
    };
    let for_bot: CreateWebhookResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/CreateWebhook"), Some(&alice), &request).await.unwrap();
    let for_bot = for_bot.webhook.into_option().unwrap();
    let (own, _) = create_webhook(&ctx, &alice, &url, FRIENDS).await;
    let hers_by_app = as_app(&ctx, &alice, &app).await;
    let (by_app, _) = create_webhook(&ctx, &hers_by_app, &url, FRIENDS).await;
    for (caller, hook, turned_away) in [
        (&alice, &for_bot, None),
        (&alice, &own, None),
        (&hers_by_app, &by_app, None),
        (&alice, &for_bot, PERSON),
        (&hers_by_app, &by_app, PERSON),
    ] {
        assert_eq!(over(&ping(&ctx, caller, &hook.id).await), turned_away);
    }
    // Somebody else has a budget of their own.
    let (his, _) = create_webhook(&ctx, &bob, &url, FRIENDS).await;
    assert_eq!(over(&ping(&ctx, &bob, &his.id).await), None);
}

/// Nothing is dropped: it is in the log with its reason, waits like a failed
/// one, and says nothing against the endpoint, which was not asked.
#[tokio::test]
async fn what_a_budget_turns_away_is_in_the_log_and_goes_later() {
    let ctx = start_with(DevConfig {
        webhook_disable_after_failures: 1,
        webhook_disable_after_hours: 0,
        webhook_max_attempts: 3,
        ..budgets(100, 1)
    })
    .await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let receiver = Receiver::on_its_own_host().await;
    let (hook, _) = create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    assert_eq!(over(&tell(&ctx, &alice, &bob, &[&hook]).await[0]), None);
    let waits = tell(&ctx, &alice, &bob, &[&hook]).await.remove(0);
    assert_eq!(receiver.hits().len(), 1, "nothing was sent");
    assert_eq!((over(&waits), waits.attempt_count), (HOST, 1));
    assert_eq!(waits.status.as_known(), Some(DeliveryStatus::DELIVERY_STATUS_RETRYING));
    assert!(waits.attempts[0].error.starts_with("not sent: this host "), "{}", waits.attempts[0].error);
    let id = Uuid::parse_str(&waits.id).unwrap();
    let queued = jobs_of(&ctx, id).await;
    assert!(queued.len() == 1 && (55..=66).contains(&queued[0]), "as after any failure: {queued:?}");
    let listed = deliveries(&ctx, &alice, &hook.id).await;
    assert_eq!((listed.len(), over(&listed[0])), (2, HOST));
    let state = webhook(&ctx, &alice, &hook.id).await;
    assert_eq!(state.consecutive_failures, 0);
    assert_eq!(state.status.as_known(), Some(WebhookStatus::WEBHOOK_STATUS_ACTIVE));

    // Given up after as many attempts as any other, in the log all the same; it can be sent again.
    ctx.dev.deliver(id).await.unwrap();
    let last = ctx.dev.deliver(id).await.unwrap().unwrap();
    assert_eq!((last.status.as_known(), last.attempts.len()), (Some(DeliveryStatus::DELIVERY_STATUS_FAILED), 3));
    // The minute is over.
    let key = format!("rl:dev-webhook-host:{}", host_of(&receiver));
    ctx.app.core.cache.del(&key).await.unwrap();
    let request = ReplayDeliveryRequest { delivery_id: waits.id.clone(), ..Default::default() };
    let again: ReplayDeliveryResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/ReplayDelivery"), Some(&alice), &request).await.unwrap();
    let again = Uuid::parse_str(&again.delivery.as_option().unwrap().id).unwrap();
    let sent = ctx.dev.deliver(again).await.unwrap().unwrap();
    assert_eq!(sent.status.as_known(), Some(DeliveryStatus::DELIVERY_STATUS_SUCCEEDED));
    assert_eq!(receiver.hits().len(), 2);
}

#[tokio::test]
async fn many_workers_at_once_send_no_more_than_the_budget() {
    let ctx = start_with(budgets(1000, 10)).await;
    let receiver = Receiver::on_its_own_host().await;
    let bob = ctx.app.user("bob").await;
    let mut waiting = Vec::new();
    for _ in 0..4 {
        let person = ctx.app.user("person").await;
        let (hook, _) = create_webhook(&ctx, &person, &receiver.url, FRIENDS).await;
        for _ in 0..6 {
            ctx.dev.fan_out(&friend_request(&person, &bob)).await.unwrap();
        }
        waiting.extend(delivery_ids(&ctx, &hook.id).await);
    }
    let made = at_once(waiting.len(), |index| ctx.dev.deliver(waiting[index])).await;
    let made: Vec<Delivery> = made.into_iter().map(|delivery| delivery.unwrap().unwrap()).collect();
    assert_eq!(made.iter().filter(|delivery| over(delivery).is_none()).count(), 10);
    assert_eq!(receiver.hits().len(), 10);
}

#[tokio::test]
async fn a_host_proved_once_is_proved_for_everybody_who_allows_the_application() {
    let ctx = start_with(budgets(3, 1)).await;
    let (dana, bob) = (ctx.app.user("dana").await, ctx.app.user("bob").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let other_app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let receiver = Receiver::on_its_own_host().await;
    let people = [ctx.app.user("one").await, ctx.app.user("two").await, ctx.app.user("three").await];
    let first = as_app(&ctx, &people[0], &app).await;
    let (hook, secret) = create_webhook(&ctx, &first, &receiver.url, FRIENDS).await;
    let mut hooks = vec![hook.clone()];
    for person in &people[1..] {
        hooks.push(create_webhook(&ctx, &as_app(&ctx, person, &app).await, &receiver.url, FRIENDS).await.0);
    }
    assert!(!hook.host_proved_at.is_set());
    // One waits when the proof comes.
    assert_eq!(over(&tell(&ctx, &people[0], &bob, &[&hooks[0]]).await[0]), None);
    let waits = tell(&ctx, &people[1], &bob, &[&hooks[1]]).await.remove(0);
    assert_eq!(over(&waits), HOST);

    receiver.knows(&secret);
    let proved = prove_for_app(&ctx, &dana, &app, &host_of(&receiver)).await.unwrap();
    assert_eq!(proved.result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_PASSED), "the full budget is not its own");
    assert!(webhook(&ctx, &first, &hook.id).await.host_proved_at.is_set());
    let challenge = receiver.hits().pop().unwrap();
    assert!(challenge.is_signed_with(&secret), "signed like anything else");
    assert_eq!(challenge.header("webhook-challenge").len(), 44, "32 bytes in base64");
    assert_eq!(challenge.json()["type"], "ping");
    assert!(receiver.hits().iter().rev().skip(1).all(|hit| hit.header("webhook-challenge").is_empty()));

    // The one that waited goes, and everybody has what a person has, however much that is together.
    let sent = ctx.dev.deliver(Uuid::parse_str(&waits.id).unwrap()).await.unwrap().unwrap();
    assert_eq!(over(&sent), None);
    let mut turned_away = Vec::new();
    for (person, hook) in people.iter().zip(&hooks) {
        for _ in 0..4 {
            turned_away.push(over(&tell(&ctx, person, &bob, &[hook]).await[0]));
        }
    }
    // Three a minute each, what went before counted and the challenge not.
    assert_eq!(turned_away[..4], [None, None, PERSON, PERSON]);
    assert_eq!(turned_away[4..8], [None, None, PERSON, PERSON]);
    assert_eq!(turned_away[8..], [None, None, None, PERSON]);
    assert_eq!(hosts(&ctx, &dana, &app).await, [(host_of(&receiver), true, 3)]);

    // Not for another application, nor for a person's own.
    let late = ctx.app.user("late").await;
    let by_other = as_app(&ctx, &late, &other_app).await;
    let (elsewhere, _) = create_webhook(&ctx, &by_other, &receiver.url, FRIENDS).await;
    let (own, _) = create_webhook(&ctx, &late, &receiver.url, FRIENDS).await;
    for (caller, hook) in [(&by_other, &elsewhere), (&late, &own)] {
        assert!(!hook.host_proved_at.is_set());
        assert_eq!(over(&ping(&ctx, caller, &hook.id).await), HOST);
    }
}

#[tokio::test]
async fn only_an_answer_with_the_secret_proves_a_host() {
    let ctx = start_with(budgets(100, 100)).await;
    // More challenges than anybody gets in an hour.
    ctx.app.core.cache.set_rate_limits(false);
    let alice = ctx.app.user("alice").await;
    let receiver = Receiver::on_its_own_host().await;
    let (hook, secret) = create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    let right = {
        let webhook = standardwebhooks::Webhook::new(&secret).unwrap();
        move |challenge: &str| webhook.endpoint_verification_response(challenge)
    };
    let not_proved = async || !webhook(&ctx, &alice, &hook.id).await.host_proved_at.is_set();

    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_HEADER_MISSING);
    // Says back what it hears, as many endpoints do.
    receiver.answer_challenges(|challenge| vec![challenge.to_owned()]);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_HEADER_WRONG);
    // The secret of somebody else's webhook to the same address.
    let (_, others) = create_webhook(&ctx, &ctx.app.user("bob").await, &receiver.url, FRIENDS).await;
    receiver.knows(&others);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_HEADER_WRONG);
    let twice = right.clone();
    receiver.answer_challenges(move |challenge| vec![twice(challenge), twice(challenge)]);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_HEADER_MISSING);
    receiver.knows(&secret);
    for status in [302, 404, 500] {
        receiver.answer_with(status);
        let answer = prove(&ctx, &alice, &hook.id).await.unwrap();
        assert_eq!(answer.result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_STATUS_NOT_OK));
        assert_eq!(answer.attempt.as_option().unwrap().status_code, i32::from(status));
    }
    assert!(receiver.hits().iter().all(|hit| hit.path == "/hook"), "no redirect is followed");
    assert!(not_proved().await);
    // It is no delivery: neither in the log nor counted against the endpoint.
    assert!(deliveries(&ctx, &alice, &hook.id).await.is_empty());
    assert_eq!(webhook(&ctx, &alice, &hook.id).await.consecutive_failures, 0);

    receiver.answer_with(204);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_PASSED);
    // A later failure takes nothing away.
    receiver.answer_with(500);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_STATUS_NOT_OK);
    assert!(!not_proved().await);
}

#[tokio::test]
async fn a_receiver_in_the_middle_of_a_rotation_can_answer_with_either_secret() {
    let ctx = start_with(budgets(100, 100)).await;
    let alice = ctx.app.user("alice").await;
    let receiver = Receiver::on_its_own_host().await;
    let (hook, old) = create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    let request = RotateWebhookSecretRequest { webhook_id: hook.id.clone(), ..Default::default() };
    let _: RotateWebhookSecretResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/RotateWebhookSecret"), Some(&alice), &request).await.unwrap();
    receiver.knows(&old);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_PASSED);
}

#[tokio::test]
async fn a_challenge_goes_only_where_a_delivery_may() {
    let ctx = start_with(DevConfig { webhook_allow_private: false, ..budgets(100, 100) }).await;
    let alice = ctx.app.user("alice").await;
    let receiver = Receiver::on_its_own_host().await;
    let (hook, secret) = create_webhook(&ctx, &alice, "https://hooks.example.com/hook", FRIENDS).await;
    receiver.knows(&secret);
    for url in [receiver.url.clone(), receiver.url.replace("http://", "https://"), "https://localhost/hook".into()] {
        sqlx::query("UPDATE dev_webhooks SET url = $2 WHERE id = $1")
            .bind(Uuid::parse_str(&hook.id).unwrap())
            .bind(&url)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let answer = prove(&ctx, &alice, &hook.id).await.unwrap();
        assert_eq!(answer.result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_NO_ANSWER), "{url}");
        assert_eq!(answer.attempt.as_option().unwrap().error, "address not allowed");
    }
    assert!(receiver.hits().is_empty());
}

#[tokio::test]
async fn an_endpoint_that_does_not_answer_in_time_proves_nothing() {
    let ctx = start_with(DevConfig { webhook_timeout_seconds: 1, ..budgets(100, 100) }).await;
    let alice = ctx.app.user("alice").await;
    let receiver = Receiver::on_its_own_host().await;
    let (hook, secret) = create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    receiver.knows(&secret);
    let silent = receiver.hold().await;
    let answer = prove(&ctx, &alice, &hook.id).await.unwrap();
    assert_eq!(answer.result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_NO_ANSWER));
    assert_eq!(answer.attempt.as_option().unwrap().error, "timeout");
    drop(silent);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_PASSED);
}

/// What a challenge came to, and which limit it met.
fn came(answer: &ProveWebhookHostResponse) -> (WebhookChallengeResult, Option<WebhookBudget>) {
    let budget = answer.attempt.as_option().unwrap().over_budget.as_known().unwrap();
    (answer.result.as_known().unwrap(), (budget != WebhookBudget::WEBHOOK_BUDGET_UNSPECIFIED).then_some(budget))
}

const MISSING: (Came, Option<WebhookBudget>) = (Came::WEBHOOK_CHALLENGE_RESULT_HEADER_MISSING, None);
const UNSENT: (Came, Option<WebhookBudget>) = (Came::WEBHOOK_CHALLENGE_RESULT_OVER_BUDGET, PERSON);

/// Three an hour, whatever the person asks with and whatever name under the registered one it is.
#[tokio::test]
async fn a_person_has_a_host_challenged_three_times_an_hour() {
    let ctx = start_with(budgets(1, 1)).await;
    let alice = ctx.app.user("alice").await;
    let receiver = Receiver::on_its_own_host().await;
    let (own, _) = create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    let scripted = with_token(&alice, &personal_token(&ctx, &alice, MAY_HOOK).await.1);
    let (by_token, _) = create_webhook(&ctx, &scripted, &receiver.url, FRIENDS).await;
    let bot = create_bot(&ctx, &alice, "Echo").await;
    let request = CreateWebhookRequest {
        url: receiver.url.clone(),
        event_types: vec![FRIENDS[0].into()],
        bot_id: bot_id(&bot),
        ..Default::default()
    };
    let for_bot: CreateWebhookResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/CreateWebhook"), Some(&alice), &request).await.unwrap();
    let for_bot = for_bot.webhook.into_option().unwrap();
    for (caller, hook) in [(&alice, &own), (&scripted, &by_token), (&alice, &for_bot)] {
        let answer = prove(&ctx, caller, &hook.id).await.unwrap();
        assert_eq!(came(&answer), MISSING);
        assert!(!answer.retry_at.is_set());
    }
    let refused = prove(&ctx, &scripted, &by_token.id).await.unwrap();
    assert_eq!(came(&refused), UNSENT);
    let attempt = refused.attempt.as_option().unwrap();
    assert!(attempt.error.ends_with("as often as they may in an hour"), "{}", attempt.error);
    let wait = refused.retry_at.as_option().unwrap().seconds - attempt.at.as_option().unwrap().seconds;
    assert!((3500..=3600).contains(&wait), "{wait}");
    assert_eq!(receiver.hits().len(), 3);
    // Deliveries have what they had.
    assert_eq!(over(&ping(&ctx, &alice, &own.id).await), None);
    assert_eq!(over(&ping(&ctx, &alice, &own.id).await), PERSON);

    let name = a_name();
    for (index, expected) in [None, None, None, PERSON].into_iter().enumerate() {
        let (hook, _) = create_webhook(&ctx, &alice, &format!("https://h{index}.{name}/"), FRIENDS).await;
        assert_eq!(came(&prove(&ctx, &alice, &hook.id).await.unwrap()).1, expected);
    }
}

/// What a host gets of challenges in an hour, however many people ask: it takes twenty of them to use that up.
#[tokio::test]
async fn a_host_is_challenged_sixty_times_an_hour() {
    let ctx = start_with(budgets(1000, 1000)).await;
    let receiver = Receiver::on_its_own_host().await;
    let mut people = Vec::new();
    for _ in 0..21 {
        let person = ctx.app.user("person").await;
        let (hook, secret) = create_webhook(&ctx, &person, &receiver.url, FRIENDS).await;
        people.push((person, hook, secret));
    }
    // The last of each is refused for the person, and takes nothing from the host.
    let asked = at_once(80, |index| prove(&ctx, &people[index / 4].0, &people[index / 4].1.id)).await;
    let asked: Vec<_> = asked.into_iter().map(|answer| came(&answer.unwrap())).collect();
    assert_eq!(asked.iter().filter(|came| **came == MISSING).count(), 60);
    assert_eq!(asked.iter().filter(|came| **came == UNSENT).count(), 20);
    let (late, hook, _) = &people[20];
    let refused = prove(&ctx, late, &hook.id).await.unwrap();
    assert_eq!(came(&refused), (Came::WEBHOOK_CHALLENGE_RESULT_OVER_BUDGET, HOST));
    let attempt = refused.attempt.as_option().unwrap();
    assert!(attempt.error.ends_with("as often as any is in an hour"), "{}", attempt.error);
    assert!(refused.retry_at.is_set());
    assert_eq!(receiver.hits().len(), 60);
    assert_eq!(over(&ping(&ctx, late, &hook.id).await), None);
}

/// Neither takes the last place of the other.
#[tokio::test]
async fn at_the_edge_of_the_budget_a_delivery_and_a_challenge_both_go() {
    let ctx = start_with(budgets(1000, 5)).await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let receiver = Receiver::on_its_own_host().await;
    let (others, _) = create_webhook(&ctx, &bob, &receiver.url, FRIENDS).await;
    for _ in 0..4 {
        assert_eq!(over(&ping(&ctx, &bob, &others.id).await), None);
    }
    let (hook, secret) = create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    receiver.knows(&secret);
    ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap();
    let waiting = delivery_ids(&ctx, &hook.id).await[0];
    // Both are on the way at once: the endpoint answers neither until it has both.
    let held = receiver.hold().await;
    let (delivered, proved, ()) = tokio::join!(ctx.dev.deliver(waiting), prove(&ctx, &alice, &hook.id), async {
        tokio::time::timeout(Duration::from_secs(5), async {
            while receiver.hits().len() < 6 {
                tokio::time::sleep(Duration::from_millis(20)).await;
            }
        })
        .await
        .expect("the delivery and the challenge are both sent");
        drop(held);
    });
    let delivered = delivered.unwrap().unwrap();
    assert_eq!(delivered.status.as_known(), Some(DeliveryStatus::DELIVERY_STATUS_SUCCEEDED));
    assert_eq!(proved.unwrap().result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_PASSED));
    // That was the last place of the shared budget.
    assert_eq!(over(&ping(&ctx, &bob, &others.id).await), HOST);
    assert_eq!(over(&ping(&ctx, &alice, &hook.id).await), None, "proved");
}

#[tokio::test]
async fn proofs_at_once_are_one_and_deliveries_meanwhile_go_on() {
    let ctx = start_with(budgets(1000, 100)).await;
    let (dana, bob) = (ctx.app.user("dana").await, ctx.app.user("bob").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let receiver = Receiver::on_its_own_host().await;
    let caller = as_app(&ctx, &bob, &app).await;
    let (hook, secret) = create_webhook(&ctx, &caller, &receiver.url, FRIENDS).await;
    receiver.knows(&secret);
    for _ in 0..5 {
        ctx.dev.fan_out(&friend_request(&bob, &dana)).await.unwrap();
    }
    let waiting = delivery_ids(&ctx, &hook.id).await;
    let host = host_of(&receiver);
    let (proofs, delivered) = tokio::join!(
        at_once(8, |_| prove_for_app(&ctx, &dana, &app, &host)),
        at_once(waiting.len(), |index| ctx.dev.deliver(waiting[index])),
    );
    let came_to =
        |result| proofs.iter().filter(|proof| proof.as_ref().unwrap().result.as_known() == Some(result)).count();
    assert_eq!(came_to(Came::WEBHOOK_CHALLENGE_RESULT_PASSED), 3);
    assert_eq!(came_to(Came::WEBHOOK_CHALLENGE_RESULT_OVER_BUDGET), 5);
    assert!(delivered.iter().all(|made| made.as_ref().unwrap().as_ref().unwrap().attempt_count == 1));
    assert_eq!(receiver.hits().len(), 8);
    assert_eq!(hosts(&ctx, &dana, &app).await, [(host, true, 1)]);
}

/// Everybody who allows an application at once is one destination of it, and none waits for another for good.
#[tokio::test]
async fn webhooks_made_at_once_share_their_destination() {
    let ctx = start_with(budgets(100, 100)).await;
    let dana = ctx.app.user("dana").await;
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let name = a_name();
    let mut callers = Vec::new();
    for _ in 0..POOL_SIZE + 3 {
        let person = ctx.app.user("person").await;
        callers.push(as_app(&ctx, &person, &app).await);
    }
    let url = format!("https://{name}/hook");
    at_once(callers.len(), |index| create_webhook(&ctx, &callers[index], &url, FRIENDS)).await;
    assert_eq!(hosts(&ctx, &dana, &app).await, [(name, false, callers.len() as i32)]);
}

#[tokio::test]
async fn a_proof_is_of_one_host_and_moves_with_no_webhook() {
    let ctx = start_with(budgets(100, 100)).await;
    let alice = ctx.app.user("alice").await;
    let (here, there) = (Receiver::on_its_own_host().await, Receiver::on_its_own_host().await);
    let (hook, secret) = create_webhook(&ctx, &alice, &here.url, FRIENDS).await;
    here.knows(&secret);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_PASSED);
    let update = async |url: &str| -> Webhook {
        let request = UpdateWebhookRequest {
            webhook_id: hook.id.clone(),
            url: url.into(),
            event_types: vec![FRIENDS[0].into()],
            ..Default::default()
        };
        let updated: UpdateWebhookResponse =
            ctx.app.call(&format!("{WEBHOOK_SERVICE}/UpdateWebhook"), Some(&alice), &request).await.unwrap();
        updated.webhook.into_option().unwrap()
    };
    assert!(!update(&there.url).await.host_proved_at.is_set(), "whoever runs the other host has agreed to nothing");
    // Another path or port of the same host is the same host; so is it for the person's bot and token.
    assert!(update(&format!("http://{}:1/elsewhere", host_of(&here))).await.host_proved_at.is_set());
    let scripted = with_token(&alice, &personal_token(&ctx, &alice, MAY_HOOK).await.1);
    assert!(create_webhook(&ctx, &scripted, &here.url, FRIENDS).await.0.host_proved_at.is_set());
    let bob = ctx.app.user("bob").await;
    assert!(!create_webhook(&ctx, &bob, &here.url, FRIENDS).await.0.host_proved_at.is_set());
}

/// Whoever moves a webhook while its challenge is on the way has the host proved that answered.
#[tokio::test]
async fn a_webhook_moved_during_its_challenge_does_not_take_the_proof_along() {
    let ctx = start_with(budgets(100, 100)).await;
    let alice = ctx.app.user("alice").await;
    let receiver = Receiver::on_its_own_host().await;
    let (hook, secret) = create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    receiver.knows(&secret);
    let waits = receiver.hold().await;
    let (answer, ()) = tokio::join!(prove(&ctx, &alice, &hook.id), async {
        while receiver.hits().is_empty() {
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        let request = UpdateWebhookRequest {
            webhook_id: hook.id.clone(),
            url: format!("https://{}/victim", a_name()),
            event_types: vec![FRIENDS[0].into()],
            ..Default::default()
        };
        let _: UpdateWebhookResponse =
            ctx.app.call(&format!("{WEBHOOK_SERVICE}/UpdateWebhook"), Some(&alice), &request).await.unwrap();
        drop(waits);
    });
    let answer = answer.unwrap();
    assert_eq!(answer.result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_PASSED));
    assert!(!answer.webhook.as_option().unwrap().host_proved_at.is_set(), "where it points now has said nothing");
}

#[tokio::test]
async fn the_owner_of_an_application_proves_its_hosts_and_nobody_else() {
    let ctx = start_with(budgets(100, 100)).await;
    let (dana, bob) = (ctx.app.user("dana").await, ctx.app.user("bob").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let caller = as_app(&ctx, &bob, &app).await;
    let receiver = Receiver::on_its_own_host().await;
    assert!(hosts(&ctx, &dana, &app).await.is_empty());
    let (_, secret) = create_webhook(&ctx, &caller, &receiver.url, FRIENDS).await;
    create_webhook(&ctx, &caller, "https://hooks.とくりー.ゆき.com/a", FRIENDS).await;
    let japanese = "hooks.xn--y8j6b9ett.xn--w8j2f.com";
    assert_eq!(hosts(&ctx, &dana, &app).await, [(japanese.to_owned(), false, 1), (host_of(&receiver), false, 1)]);

    let silent = prove_for_app(&ctx, &dana, &app, &host_of(&receiver)).await.unwrap();
    assert_eq!(silent.result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_HEADER_MISSING));
    assert!(!silent.host.as_option().unwrap().proved_at.is_set());
    receiver.knows(&secret);
    // By the API, with a token of the owner's own; not with one that may only read.
    let reads = with_token(&dana, &personal_token(&ctx, &dana, &["dev:read"]).await.1);
    let refused = prove_for_app(&ctx, &reads, &app, &host_of(&receiver)).await;
    assert_eq!(refused.unwrap_err().reason, "INSUFFICIENT_SCOPE");
    let writes = with_token(&dana, &personal_token(&ctx, &dana, &["dev:write"]).await.1);
    let proved = prove_for_app(&ctx, &writes, &app, &host_of(&receiver)).await.unwrap();
    assert_eq!(proved.result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_PASSED));
    assert!(proved.host.as_option().unwrap().proved_at.is_set());

    for host in ["nothing-goes-here.example.com", "", "not a host"] {
        assert_eq!(prove_for_app(&ctx, &dana, &app, host).await.unwrap_err().reason, "WEBHOOK_NOT_FOUND", "{host:?}");
    }
    assert_eq!(prove_for_app(&ctx, &bob, &app, &host_of(&receiver)).await.unwrap_err().reason, "APP_NOT_FOUND");
    let request = ListAppWebhookHostsRequest { app_id: app.id.clone(), ..Default::default() };
    let list = format!("{APP_SERVICE}/ListAppWebhookHosts");
    let listed = ctx.app.call::<_, ListAppWebhookHostsResponse>(&list, Some(&bob), &request).await;
    assert_eq!(listed.unwrap_err().reason, "APP_NOT_FOUND");
    // Not another's webhook, nor with a token that may only read.
    let (hers, _) = create_webhook(&ctx, &dana, &receiver.url, FRIENDS).await;
    assert_eq!(prove(&ctx, &bob, &hers.id).await.unwrap_err().reason, "WEBHOOK_NOT_FOUND");
    assert_eq!(prove(&ctx, &reads, &hers.id).await.unwrap_err().reason, "INSUFFICIENT_SCOPE");
    ctx.dev.disable_app(Uuid::parse_str(&app.id).unwrap(), "spam").await.unwrap();
    assert_eq!(prove_for_app(&ctx, &dana, &app, &host_of(&receiver)).await.unwrap_err().reason, "APP_DISABLED");
}

#[tokio::test]
async fn a_destination_goes_with_its_webhooks_its_application_and_its_person() {
    let ctx = start_with(budgets(100, 100)).await;
    let (dana, bob) = (ctx.app.user("dana").await, ctx.app.user("bob").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let url = format!("https://{}/hook", a_name());
    create_webhook(&ctx, &as_app(&ctx, &bob, &app).await, &url, FRIENDS).await;
    let (unused, _) = create_webhook(&ctx, &bob, &url, FRIENDS).await;
    let (_, _) = create_webhook(&ctx, &bob, &format!("https://{}/", a_name()), FRIENDS).await;
    let app_id = Uuid::parse_str(&app.id).unwrap();
    let left = async |column: &str, id: Uuid| -> i64 {
        sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT count(*) FROM dev_webhook_destinations WHERE {column} = $1"
        )))
        .bind(id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
    };
    assert_eq!((left("app_id", app_id).await, left("account_id", bob.id).await), (1, 2));
    let delete = DeleteWebhookRequest { webhook_id: unused.id, ..Default::default() };
    let _: DeleteWebhookResponse =
        ctx.app.call(&format!("{WEBHOOK_SERVICE}/DeleteWebhook"), Some(&bob), &delete).await.unwrap();
    ctx.app.tick("dev.housekeeping").await;
    assert_eq!(left("account_id", bob.id).await, 2, "it may be put back");
    sqlx::query(
        "UPDATE dev_webhook_destinations SET aimed_at = now() - interval '2 days' WHERE account_id = $1 OR app_id = $2",
    )
    .bind(bob.id)
    .bind(app_id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.app.tick("dev.housekeeping").await;
    assert_eq!((left("app_id", app_id).await, left("account_id", bob.id).await), (1, 1), "what is used stays");

    ctx.dev.on_user_deleted(bob.id).await.unwrap();
    assert_eq!(left("account_id", bob.id).await, 0);
    let delete = DeleteAppRequest { app_id: app.id.clone(), ..Default::default() };
    let _: DeleteAppResponse = ctx.app.call(&format!("{APP_SERVICE}/DeleteApp"), Some(&dana), &delete).await.unwrap();
    crate::mini_apps::clear(&ctx, &app.id).await;
    assert_eq!(left("app_id", app_id).await, 0);
}

/// The way out of the shared budget is nobody else's to close, whatever one account owns and sends.
#[tokio::test]
async fn one_person_cannot_keep_a_host_from_proving_itself() {
    let ctx = start_with(budgets(120, 120)).await;
    let (alice, mallory) = (ctx.app.user("alice").await, ctx.app.user("mallory").await);
    let receiver = Receiver::on_its_own_host().await;
    let (hook, secret) = create_webhook(&ctx, &alice, &receiver.url, FRIENDS).await;
    receiver.knows(&secret);
    // Mallory's own webhooks to the host of Alice, which take all that is for deliveries.
    let mut waiting = Vec::new();
    let mut hers = Vec::new();
    for _ in 0..10 {
        hers.push(create_webhook(&ctx, &mallory, &receiver.url, FRIENDS).await.0);
    }
    for _ in 0..13 {
        ctx.dev.fan_out(&friend_request(&mallory, &alice)).await.unwrap();
    }
    for hook in &hers {
        waiting.extend(delivery_ids(&ctx, &hook.id).await);
    }
    at_once(waiting.len(), |index| ctx.dev.deliver(waiting[index])).await;
    assert_eq!(receiver.hits().len(), 120);
    // And as many challenges as two applications of hers and her own webhooks get: those of one person.
    let mut asked = Vec::new();
    for _ in 0..2 {
        let app = create_app(&ctx, &mallory, MAY_HOOK, CONFIDENTIAL).await;
        create_webhook(&ctx, &as_app(&ctx, &mallory, &app).await, &receiver.url, FRIENDS).await;
        for _ in 0..10 {
            asked.push(prove_for_app(&ctx, &mallory, &app, &host_of(&receiver)).await.unwrap().result.as_known());
        }
    }
    asked.push(Some(result(&ctx, &mallory, &hers[0].id).await));
    let refused = Some(Came::WEBHOOK_CHALLENGE_RESULT_OVER_BUDGET);
    assert_eq!(asked.iter().filter(|came| **came != refused).count(), 3);
    assert_eq!(result(&ctx, &alice, &hook.id).await, Came::WEBHOOK_CHALLENGE_RESULT_PASSED);
}

/// Whoever allows an application holds a token of it, and asks for no challenge with that.
#[tokio::test]
async fn a_user_of_an_application_cannot_keep_its_owner_from_proving_a_host() {
    let ctx = start_with(budgets(120, 120)).await;
    let (dana, bob, mallory) = (ctx.app.user("dana").await, ctx.app.user("bob").await, ctx.app.user("mallory").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let receiver = Receiver::on_its_own_host().await;
    let (_, secret) = create_webhook(&ctx, &as_app(&ctx, &bob, &app).await, &receiver.url, FRIENDS).await;
    receiver.knows(&secret);
    let hers = as_app(&ctx, &mallory, &app).await;
    let (aimed, _) = create_webhook(&ctx, &hers, &format!("https://{}/", a_name()), FRIENDS).await;
    for _ in 0..10 {
        assert_eq!(prove(&ctx, &hers, &aimed.id).await.unwrap_err().reason, "OWN_TOKEN_REQUIRED");
        let for_app = prove_for_app(&ctx, &hers, &app, &host_of(&receiver)).await;
        assert_eq!(for_app.unwrap_err().reason, "OWN_TOKEN_REQUIRED");
    }
    assert!(receiver.hits().is_empty());
    let proved = prove_for_app(&ctx, &dana, &app, &host_of(&receiver)).await;
    assert_eq!(
        proved.map(|answer| answer.result.as_known()).map_err(|e| e.reason),
        Ok(Some(Came::WEBHOOK_CHALLENGE_RESULT_PASSED))
    );
}

/// A webhook a user of the application made there, with a secret its server does not know, is not in the way.
#[tokio::test]
async fn an_owner_proves_a_host_with_a_webhook_of_their_own() {
    let ctx = start_with(budgets(120, 120)).await;
    let (dana, mallory) = (ctx.app.user("dana").await, ctx.app.user("mallory").await);
    let app = create_app(&ctx, &dana, MAY_HOOK, CONFIDENTIAL).await;
    let receiver = Receiver::on_its_own_host().await;
    let (own, secret) = create_webhook(&ctx, &as_app(&ctx, &dana, &app).await, &receiver.url, FRIENDS).await;
    receiver.knows(&secret);
    let (hers, _) = create_webhook(&ctx, &as_app(&ctx, &mallory, &app).await, &receiver.url, FRIENDS).await;
    let told = tell(&ctx, &mallory, &dana, &[&hers]).await.remove(0);
    assert_eq!(told.status.as_known(), Some(DeliveryStatus::DELIVERY_STATUS_SUCCEEDED), "the one that is received");
    let proved = prove_for_app(&ctx, &dana, &app, &host_of(&receiver)).await.unwrap();
    assert_eq!(proved.result.as_known(), Some(Came::WEBHOOK_CHALLENGE_RESULT_PASSED));
    assert_eq!(receiver.hits().pop().unwrap().json()["data"]["webhook_id"], own.id.as_str());
}
