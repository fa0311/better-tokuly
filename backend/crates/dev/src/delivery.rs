//! Sending webhook deliveries as Standard Webhooks (standardwebhooks.com,
//! version 1.0.0 of the specification): signing, the guard against requests into
//! private networks, retries, the delivery log and disabling dead endpoints.
//!
//! A delivery (`dev_webhook_deliveries`) is settled by attempts. Each
//! attempt is one `dev.webhook.deliver` job ([`Deliver`]), queued in the
//! transaction that stores the delivery or records the attempt before it; the
//! pause between attempts grows fourfold. Before each it is asked again
//! whether the webhook may be told of the event ([`Dev::hears`]). An endpoint that fails is not a job
//! that fails: the attempt was made, and the next one is another job. A job
//! fails when we could not make or record the attempt, and is then retried
//! like any other.
//!
//! The URL is the owner's, so the request must not be usable to reach
//! anything the owner could not reach themselves: only `https`, never a
//! redirect, no proxy, and the connection goes to an address that was
//! checked to be public *at connection time* and again on the connected
//! peer (`tokuly_core::egress`, the guard every outbound request shares; it
//! also defeats names that re-resolve to an inside address after
//! validation). How much may be sent to a host is counted by where webhooks go
//! (`webhook_destinations.rs`): what finds a budget used up is not sent, says so
//! in the log and is tried again like any failed one, but does not count
//! against the endpoint, which was not asked.
use std::time::{Duration, Instant, SystemTime};

use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use standardwebhooks::{
    HEADER_WEBHOOK_CHALLENGE, HEADER_WEBHOOK_CHALLENGE_RESPONSE, HEADER_WEBHOOK_ID, HEADER_WEBHOOK_SIGNATURE,
    HEADER_WEBHOOK_TIMESTAMP,
};
use tokuly_core::{
    egress::{self, is_public},
    jobs::{self, EnqueueOptions, JobKind, Kind},
    outbound::{self, Localized, NotificationRequest},
    pages,
    prelude::*,
};
use tokuly_proto::dev::{Delivery, DeliveryAttempt, DeliveryStatus, WebhookBudget};

use crate::{
    Dev, DevConfig,
    events::DeliverJob,
    webhook_destinations::{Budget, Purpose},
    webhook_holders::{Holder, shown_host},
    webhooks::{PING, WebhookRow, select_webhooks},
};

/// The job that makes one attempt at a delivery. A delivery has one at a time.
pub struct Deliver;

impl Kind for Deliver {
    type Payload = DeliverJob;
    const KIND: JobKind = JobKind::worker("dev.webhook.deliver");

    fn key(job: &DeliverJob) -> Option<String> {
        Some(job.delivery_id.to_string())
    }
}

/// How much of an endpoint's answer is kept in the log.
const SNIPPET_CHARS: usize = 500;
/// How much of it is read at all.
const MAX_RESPONSE_BYTES: usize = 16 * 1024;

// ───────────────────────────── where a delivery may go ─────────────────────────────

/// Checks a webhook URL as far as it can be without connecting. `Err`
/// completes the sentence "the URL …".
pub fn check_url(url: &str, allow_private: bool) -> Result<url::Url, &'static str> {
    let url = url::Url::parse(url).map_err(|_| "is not a valid URL")?;
    if !url.username().is_empty() || url.password().is_some() {
        return Err("must not contain credentials");
    }
    if url.fragment().is_some() {
        return Err("must not have a fragment");
    }
    let host = url.host().ok_or("has no host")?;
    if allow_private {
        return if matches!(url.scheme(), "https" | "http") { Ok(url) } else { Err("must be http or https") };
    }
    if url.scheme() != "https" {
        return Err("must use https");
    }
    let public = match host {
        url::Host::Ipv4(ip) => is_public(ip.into()),
        url::Host::Ipv6(ip) => is_public(ip.into()),
        // Names are judged for real when they are resolved; this only turns
        // away the obvious at registration.
        url::Host::Domain(name) => {
            let name = name.trim_end_matches('.').to_ascii_lowercase();
            const INTERNAL: &[&str] = &[
                "localhost",
                "local",
                "internal",
                "lan",
                "home",
                "corp",
                "intranet",
                "test",
                "invalid",
                "example",
                "onion",
            ];
            name.rsplit_once('.').is_some_and(|(_, tld)| !INTERNAL.contains(&tld))
        }
    };
    if public { Ok(url) } else { Err("must point to a public host") }
}

/// The HTTP client deliveries are sent with: only to public addresses
/// unless the deployment allows private ones (development).
pub(crate) fn http_client(cfg: &DevConfig) -> anyhow::Result<reqwest::Client> {
    egress::client_builder(guard(cfg), cfg.webhook_timeout())
        .user_agent("Tokuly-Webhooks/1.0")
        .build()
        .map_err(|e| anyhow::anyhow!("webhook http client: {e}"))
}

/// What deliveries may reach; `None` is anything (`webhook_allow_private`).
fn guard(cfg: &DevConfig) -> Option<egress::Policy> {
    (!cfg.webhook_allow_private).then(egress::Policy::default)
}

// ───────────────────────────── signatures ─────────────────────────────

/// A new secret deliveries are signed with, in the form of Standard Webhooks:
/// `whsec_` and the key in base64.
pub(crate) struct SigningSecret([u8; 48]);

const SECRET_PREFIX: &str = "whsec_";

impl SigningSecret {
    pub(crate) fn generate() -> Self {
        Self(rand::random())
    }

    pub(crate) fn key(&self) -> &[u8] {
        &self.0
    }

    /// What its owner is given, once.
    pub(crate) fn shown(&self) -> String {
        format!("{SECRET_PREFIX}{}", BASE64.encode(self.0))
    }

    /// What is shown of it afterwards: `whsec_…x7Qd`.
    pub(crate) fn hint(&self) -> String {
        let shown = self.shown();
        format!("{SECRET_PREFIX}…{}", &shown[shown.len() - 4..])
    }
}

/// The `webhook-signature` of a message: one signature per key, space separated.
fn signatures(keys: &[Vec<u8>], message_id: &str, timestamp: i64, body: &str) -> anyhow::Result<String> {
    let sign = |key: &Vec<u8>| {
        Ok(standardwebhooks::Webhook::from_bytes(key.clone())?.sign(message_id, timestamp, body.as_bytes())?)
    };
    Ok(keys.iter().map(sign).collect::<anyhow::Result<Vec<String>>>()?.join(" "))
}

// ───────────────────────────── the log ─────────────────────────────

/// One try, as kept in the log.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Attempt {
    pub at: Time,
    /// 0 when the endpoint gave no answer.
    pub status_code: u16,
    pub latency_ms: i64,
    #[serde(default)]
    pub response_snippet: String,
    #[serde(default)]
    pub error: String,
    /// The budget that was used up, when nothing was sent because of one.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub over_budget: Option<Budget>,
    /// How long the endpoint asked to be left alone (`Retry-After`), or the budget is used up.
    #[serde(skip)]
    pub retry_after: Option<Duration>,
}

impl Attempt {
    /// One that got no answer, or was not made.
    fn without_answer(at: Time, error: String) -> Self {
        Self {
            at,
            status_code: 0,
            latency_ms: 0,
            response_snippet: String::new(),
            error,
            over_budget: None,
            retry_after: None,
        }
    }

    /// One that waits, because `budget` opens again in `wait`.
    fn over(at: Time, purpose: Purpose<'_>, budget: Budget, wait: Duration) -> Self {
        let error = match (purpose, budget) {
            (Purpose::Message, Budget::Person) => {
                "not sent: this person's webhooks sent as much to this host as they may in a minute"
            }
            (Purpose::Message, Budget::Host) => {
                "not sent: this host was sent as much as one that has not proved that it wants webhooks gets in a minute"
            }
            (Purpose::Challenge { .. }, Budget::Person) => {
                "not sent: this person had this host challenged as often as they may in an hour"
            }
            (Purpose::Challenge { .. }, Budget::Host) => {
                "not sent: this host was challenged as often as any is in an hour"
            }
        };
        Self { over_budget: Some(budget), retry_after: Some(wait), ..Self::without_answer(at, error.to_owned()) }
    }

    /// The endpoint is gone for good and says so.
    fn is_gone(&self) -> bool {
        self.status_code == 410
    }

    /// Any 2xx answer is a delivery.
    pub fn succeeded(&self) -> bool {
        (200..300).contains(&self.status_code)
    }

    pub(crate) fn to_proto(&self) -> DeliveryAttempt {
        let over_budget = match self.over_budget {
            None => WebhookBudget::WEBHOOK_BUDGET_UNSPECIFIED,
            Some(Budget::Person) => WebhookBudget::WEBHOOK_BUDGET_PERSON,
            Some(Budget::Host) => WebhookBudget::WEBHOOK_BUDGET_HOST,
        };
        DeliveryAttempt {
            at: ts(self.at),
            status_code: self.status_code as i32,
            latency_ms: self.latency_ms.min(i32::MAX as i64) as i32,
            response_snippet: self.response_snippet.clone(),
            error: self.error.clone(),
            over_budget: over_budget.into(),
            ..Default::default()
        }
    }
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct DeliveryRow {
    pub id: Uuid,
    pub webhook_id: Uuid,
    pub event_id: Uuid,
    pub event_type: String,
    pub payload: serde_json::Value,
    pub status: String,
    pub attempts: serde_json::Value,
    pub attempt_count: i32,
    pub retry_at: Option<Time>,
    pub replay_of: Option<Uuid>,
    pub created_at: Time,
    pub completed_at: Option<Time>,
}

pub(crate) const DELIVERY_COLUMNS: &str = "id, webhook_id, event_id, event_type, payload, status, attempts, attempt_count, retry_at, replay_of, created_at, completed_at";

impl DeliveryRow {
    fn attempts(&self) -> Vec<Attempt> {
        serde_json::from_value(self.attempts.clone()).unwrap_or_default()
    }

    /// `full` adds the payload and every attempt; otherwise just the last one.
    pub(crate) fn to_proto(&self, full: bool) -> Delivery {
        let attempts = self.attempts();
        let shown =
            if full { attempts.as_slice() } else { attempts.last().map(std::slice::from_ref).unwrap_or_default() };
        let status = match self.status.as_str() {
            "pending" => DeliveryStatus::DELIVERY_STATUS_PENDING,
            "succeeded" => DeliveryStatus::DELIVERY_STATUS_SUCCEEDED,
            "retrying" => DeliveryStatus::DELIVERY_STATUS_RETRYING,
            _ => DeliveryStatus::DELIVERY_STATUS_FAILED,
        };
        Delivery {
            id: self.id.to_string(),
            webhook_id: self.webhook_id.to_string(),
            event_id: self.event_id.to_string(),
            event_type: self.event_type.clone(),
            status: status.into(),
            attempt_count: self.attempt_count,
            created_at: ts(self.created_at),
            next_attempt_at: opt_ts(self.retry_at),
            completed_at: opt_ts(self.completed_at),
            replay_of: self.replay_of.map(|id| id.to_string()).unwrap_or_default(),
            attempts: shown.iter().map(Attempt::to_proto).collect(),
            payload: if full { self.payload.to_string() } else { String::new() },
            ..Default::default()
        }
    }
}

/// The body of a delivery: `{ id, type, timestamp, data }`.
pub(crate) fn envelope(event_id: Uuid, event_type: &str, time: Time, data: serde_json::Value) -> serde_json::Value {
    let timestamp = time.to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    serde_json::json!({ "id": event_id, "type": event_type, "timestamp": timestamp, "data": data })
}

fn truncate_chars(text: &str, max: usize) -> String {
    text.chars().take(max).collect()
}

/// Why a request got no answer, in words fit for the delivery log.
fn describe_failure(error: &reqwest::Error) -> String {
    if error.is_timeout() {
        return "timeout".to_owned();
    }
    if error.is_redirect() {
        return "redirects are not followed".to_owned();
    }
    if egress::refusal_of(error).is_some() {
        return "address not allowed: the host does not resolve to a public address".to_owned();
    }
    if error.is_connect() { "connection failed".to_owned() } else { "request failed".to_owned() }
}

impl Dev {
    /// Makes one attempt at a delivery to its `webhook`.
    async fn send(&self, webhook: &WebhookRow, delivery: &DeliveryRow) -> AppResult<Attempt> {
        // What its receiver knows a message by: the same for every attempt, and for the same sent again. Not the
        // event's: one event can be two messages, each of its own type.
        let message_id = delivery.replay_of.unwrap_or(delivery.id).to_string();
        Ok(self.post(webhook, &message_id, delivery.payload.to_string(), Purpose::Message).await?.0)
    }

    /// Sends `body` to the endpoint of `webhook`, signed, unless a budget is
    /// used up. Nothing else sends anything to the address of a webhook. Also
    /// returns the answer to a challenge: the one header of that name.
    pub(crate) async fn post(
        &self,
        webhook: &WebhookRow,
        message_id: &str,
        body: String,
        purpose: Purpose<'_>,
    ) -> AppResult<(Attempt, Option<String>)> {
        let at = Utc::now();
        let failed = |error: &str| Attempt::without_answer(at, error.to_owned());
        // The rules may be stricter now than when the URL was registered.
        let url = match check_url(&webhook.url, self.cfg.webhook_allow_private) {
            Ok(url) => url,
            Err(_) => return Ok((failed("address not allowed"), None)),
        };
        let signature = match signatures(&webhook.signing_keys(self), message_id, at.timestamp(), &body) {
            Ok(signature) => signature,
            Err(e) => {
                tracing::error!(webhook_id = %webhook.id, error = %e, "a webhook delivery could not be signed");
                return Ok((failed("could not be signed"), None));
            }
        };
        if let Some((budget, wait)) = self.take_turn(webhook, purpose).await? {
            return Ok((Attempt::over(at, purpose, budget, wait), None));
        }
        let mut request = self
            .webhook_http
            .post(url)
            .header("content-type", "application/json")
            .header(HEADER_WEBHOOK_ID, message_id)
            .header(HEADER_WEBHOOK_TIMESTAMP, at.timestamp())
            .header(HEADER_WEBHOOK_SIGNATURE, signature)
            .body(body);
        if let Purpose::Challenge { challenge, .. } = purpose {
            request = request.header(HEADER_WEBHOOK_CHALLENGE, challenge);
        }
        let started = Instant::now();
        let result = request.send().await;
        let latency_ms = started.elapsed().as_millis() as i64;
        Ok(match result {
            Ok(mut response) => {
                // Belt and braces behind the guarded resolver.
                if let Some(policy) = guard(&self.cfg)
                    && egress::check_peer(&response, policy).is_err()
                {
                    return Ok((Attempt { latency_ms, ..failed("address not allowed") }, None));
                }
                let status_code = response.status().as_u16();
                let retry_after = egress::retry_after(response.headers(), SystemTime::now());
                let mut answers = response.headers().get_all(HEADER_WEBHOOK_CHALLENGE_RESPONSE).iter();
                let answer = answers.next().filter(|_| answers.next().is_none());
                let answer = answer.and_then(|answer| answer.to_str().ok()).map(str::to_owned);
                // The other end is not ours: read a bounded amount.
                let bytes = egress::read_capped(&mut response, MAX_RESPONSE_BYTES).await.unwrap_or_default();
                let error = if (300..400).contains(&status_code) {
                    "redirects are not followed".to_owned()
                } else {
                    String::new()
                };
                let attempt = Attempt {
                    at,
                    status_code,
                    latency_ms,
                    response_snippet: truncate_chars(String::from_utf8_lossy(&bytes).trim(), SNIPPET_CHARS),
                    error,
                    over_budget: None,
                    retry_after,
                };
                (attempt, answer)
            }
            Err(e) => (Attempt { latency_ms, ..failed(&describe_failure(&e)) }, None),
        })
    }

    /// Stores a delivery to be made and queues its first attempt. `None` when
    /// the webhook has the event already, or is gone.
    pub(crate) async fn queue_delivery(
        &self,
        webhook_id: Uuid,
        event_id: Uuid,
        event_type: &str,
        payload: &serde_json::Value,
        replay_of: Option<Uuid>,
    ) -> AppResult<Option<Uuid>> {
        let mut tx = self.core.db.begin().await?;
        let id: Option<Uuid> = sqlx::query_scalar(
            "INSERT INTO dev_webhook_deliveries (webhook_id, event_id, event_type, payload, replay_of)
             SELECT w.id, $2, $3, $4, $5 FROM dev_webhooks w WHERE w.id = $1 FOR KEY SHARE
             ON CONFLICT (webhook_id, event_id, event_type) WHERE replay_of IS NULL DO NOTHING RETURNING id",
        )
        .bind(webhook_id)
        .bind(event_id)
        .bind(event_type)
        .bind(payload)
        .bind(replay_of)
        .fetch_optional(&mut *tx)
        .await?;
        if let Some(delivery_id) = id {
            jobs::enqueue(&mut tx, Deliver, &DeliverJob { delivery_id }, EnqueueOptions::default()).await?;
        }
        tx.commit().await?;
        Ok(id)
    }

    /// Makes the next attempt at a delivery. This is the body of the
    /// `dev.webhook.deliver` job. Returns the delivery as it stands
    /// afterwards, or `None` when it is settled or gone. Fails when somebody
    /// else is making the attempt, who may yet die of it: the job looks again
    /// later.
    pub async fn deliver(&self, delivery_id: Uuid) -> AppResult<Option<Delivery>> {
        let claimed: Option<DeliveryRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE dev_webhook_deliveries SET claimed_at = now()
             WHERE id = $1 AND status IN ('pending', 'retrying') AND (claimed_at IS NULL OR claimed_at < now() - interval '5 minutes')
             RETURNING {DELIVERY_COLUMNS}"
        )))
        .bind(delivery_id)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(delivery) = claimed else {
            let waits: bool = sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM dev_webhook_deliveries WHERE id = $1 AND status IN ('pending', 'retrying'))",
            )
            .bind(delivery_id)
            .fetch_one(&self.core.db)
            .await?;
            ensure!(!waits, unavailable, "DELIVERY_CLAIMED", "another attempt at this delivery has not ended");
            return Ok(None);
        };
        let webhook: Option<WebhookRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(format!("{} WHERE w.id = $1", select_webhooks("dev_webhooks"))))
                .bind(delivery.webhook_id)
                .fetch_optional(&self.core.db)
                .await?;
        // Gone since the claim, and its log with it.
        let Some(webhook) = webhook else { return Ok(None) };
        // Asked now, not when the event came in: days may lie between.
        let withheld = if !webhook.is_active() {
            Some(format!("not sent: the webhook is {}", webhook.status))
        } else if !self.hears(&webhook.holder).await?.allows_named(&delivery.event_type) {
            Some(format!("not sent: the webhook may not be told of {} events now", delivery.event_type))
        } else {
            None
        };
        let settled = match withheld {
            Some(why) => self.settle(&delivery, &webhook, Attempt::without_answer(Utc::now(), why), true).await?,
            None => self.settle(&delivery, &webhook, self.send(&webhook, &delivery).await?, false).await?,
        };
        Ok(Some(settled.to_proto(true)))
    }

    /// Records an attempt and decides what happens to the delivery and the
    /// webhook. `give_up` settles the delivery as failed without counting
    /// against the endpoint. An attempt that found a budget used up is one of
    /// those a delivery gets, but says nothing of the endpoint either.
    ///
    /// Attempts at different deliveries of one webhook finish at the same
    /// time, and one of them may disable it. They are therefore settled one
    /// after the other, each holding the webhook's row lock and reading its
    /// state afresh: the webhook is disabled — and its owner told — exactly
    /// once, and an attempt that was in flight meanwhile is recorded but not
    /// retried. Everything inside runs on this one transaction.
    async fn settle(
        &self,
        delivery: &DeliveryRow,
        webhook: &WebhookRow,
        attempt: Attempt,
        give_up: bool,
    ) -> AppResult<DeliveryRow> {
        let succeeded = !give_up && attempt.succeeded();
        let attempt_count = delivery.attempt_count + i32::from(!give_up);
        // A ping is a single try; it says how the endpoint answers, nothing more.
        let is_ping = delivery.event_type == PING;
        let attempt_json =
            serde_json::to_value(&attempt).map_err(|e| AppError::internal(anyhow::anyhow!("attempt encode: {e}")))?;
        let mut tx = self.core.db.begin().await?;
        // `None`: the webhook was deleted while the attempt was in flight, and its log with it.
        let state: Option<(String, i32)> =
            sqlx::query_as("SELECT status, consecutive_failures FROM dev_webhooks WHERE id = $1 FOR UPDATE")
                .bind(webhook.id)
                .fetch_optional(&mut *tx)
                .await?;
        let Some((webhook_status, failures)) = state else {
            return Ok(DeliveryRow { status: "failed".to_owned(), ..delivery.clone() });
        };
        let counts = !give_up && !is_ping && attempt.over_budget.is_none();
        let mut disabled = false;
        if counts && succeeded {
            sqlx::query("UPDATE dev_webhooks SET consecutive_failures = 0, failing_since = NULL, last_success_at = now() WHERE id = $1").bind(webhook.id).execute(&mut *tx).await?;
        } else if counts {
            // Disabled once it has failed often enough for long enough, or at once when it says that it is gone.
            let now_disabled: bool = sqlx::query_scalar(
                "UPDATE dev_webhooks SET consecutive_failures = consecutive_failures + 1, failing_since = COALESCE(failing_since, now()), last_failure_at = now(),
                        status = CASE WHEN status = 'active' AND ($4 OR (consecutive_failures + 1 >= $2 AND COALESCE(failing_since, now()) <= now() - make_interval(hours => $3)))
                                      THEN 'disabled' ELSE status END
                 WHERE id = $1
                 RETURNING status = 'disabled'",
            )
            .bind(webhook.id)
            .bind(self.cfg.webhook_disable_after_failures)
            .bind(self.cfg.webhook_disable_after_hours as i32)
            .bind(attempt.is_gone())
            .fetch_one(&mut *tx)
            .await?;
            disabled = now_disabled && webhook_status == "active";
        }
        // No retries towards a webhook that is not active (any more).
        let exhausted = give_up
            || is_ping
            || disabled
            || webhook_status != "active"
            || attempt_count >= self.cfg.webhook_max_attempts;
        let (status, retry_at) = match (succeeded, exhausted) {
            (true, _) => ("succeeded", None),
            (false, true) => ("failed", None),
            (false, false) => ("retrying", Some(Utc::now() + self.cfg.retry_wait(attempt_count, attempt.retry_after))),
        };
        sqlx::query(
            "UPDATE dev_webhook_deliveries SET status = $2, attempts = attempts || $3::jsonb, attempt_count = $4, retry_at = $5, claimed_at = NULL,
                    completed_at = CASE WHEN $5::timestamptz IS NULL THEN now() END
             WHERE id = $1",
        )
        .bind(delivery.id)
        .bind(status)
        .bind(serde_json::Value::Array(vec![attempt_json]))
        .bind(attempt_count)
        .bind(retry_at)
        .execute(&mut *tx)
        .await?;
        if retry_at.is_some() {
            let job = DeliverJob { delivery_id: delivery.id };
            jobs::enqueue(&mut tx, Deliver, &job, EnqueueOptions { run_at: retry_at }).await?;
        }
        if disabled {
            let reason = if attempt.is_gone() {
                "the endpoint answered that it is gone (HTTP 410)".to_owned()
            } else {
                format!("{} attempts in a row failed; the last error was: {}", failures + 1, attempt_summary(&attempt))
            };
            sqlx::query("UPDATE dev_webhooks SET disabled_reason = $2 WHERE id = $1")
                .bind(webhook.id)
                .bind(&reason)
                .execute(&mut *tx)
                .await?;
            // What is still waiting will not be sent; its jobs find nothing to do. Attempts in flight settle themselves.
            sqlx::query(
                "UPDATE dev_webhook_deliveries SET status = 'failed', retry_at = NULL, completed_at = now()
                 WHERE webhook_id = $1 AND status IN ('pending', 'retrying') AND claimed_at IS NULL",
            )
            .bind(webhook.id)
            .execute(&mut *tx)
            .await?;
            self.announce_disabled(&mut tx, webhook).await?;
        }
        let settled: DeliveryRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {DELIVERY_COLUMNS} FROM dev_webhook_deliveries WHERE id = $1"
        )))
        .bind(delivery.id)
        .fetch_one(&mut *tx)
        .await?;
        tx.commit().await?;
        if disabled {
            self.subscribed.invalidate();
        }
        Ok(settled)
    }

    /// Tells the person behind a webhook that it was switched off, if it is
    /// theirs to fix: their own, or one made with a token of theirs. An
    /// application finds the state of its webhook through the API.
    async fn announce_disabled(&self, tx: &mut sqlx::PgConnection, webhook: &WebhookRow) -> AppResult<()> {
        let Holder { account_id, consent_id, token_id } = webhook.holder;
        if consent_id.is_none() {
            // A bot's webhook is its owner's to fix.
            let (owner, token): (Option<Uuid>, Option<String>) = sqlx::query_as(
                "SELECT u.bot_owner_id, (SELECT t.name FROM dev_tokens t WHERE t.id = $2) FROM users u WHERE u.id = $1",
            )
            .bind(account_id)
            .bind(token_id)
            .fetch_one(&mut *tx)
            .await?;
            let host = shown_host(&webhook.url);
            let (body, path) = match token {
                None => (
                    Localized::new(
                        format!(
                            "{host} へ配信できなくなったため、Webhookを停止したよ。エンドポイントを確認して再開してね！"
                        ),
                        format!(
                            "{host} no longer accepts deliveries, so the webhook was disabled. Check the endpoint and resume it."
                        ),
                    ),
                    pages::developer_webhook(webhook.id),
                ),
                Some(token) => (
                    Localized::new(
                        format!(
                            "トークン「{token}」で作った {host} へのWebhookを、配信できなくなったため停止したよ。エンドポイントを確認して、同じトークンで再開してね！"
                        ),
                        format!(
                            "{host} no longer accepts deliveries, so the webhook made with the token \"{token}\" was disabled. Check the endpoint and resume it with that token."
                        ),
                    ),
                    match owner {
                        Some(_) => pages::developer_bot(account_id),
                        None => pages::DEVELOPERS_TOKENS,
                    },
                ),
            };
            let title = Localized::new("Webhookを停止したよ", "A webhook was disabled");
            let notice =
                NotificationRequest::new(owner.unwrap_or(account_id), "dev.webhook_disabled", title, body, path)
                    .data(serde_json::json!({ "webhook_id": webhook.id }));
            outbound::notify(&mut *tx, &notice).await?;
        }
        Ok(())
    }

    /// Sends a `ping` now and returns how the endpoint answered. `None` when
    /// the webhook is gone.
    pub(crate) async fn ping(&self, webhook: &WebhookRow) -> AppResult<Option<DeliveryRow>> {
        let event_id = new_id();
        let payload = envelope(event_id, PING, Utc::now(), serde_json::json!({ "webhook_id": webhook.id }));
        let delivery: Option<DeliveryRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO dev_webhook_deliveries (webhook_id, event_id, event_type, payload, claimed_at)
             SELECT w.id, $2, $3, $4, now() FROM dev_webhooks w WHERE w.id = $1 FOR KEY SHARE RETURNING {DELIVERY_COLUMNS}"
        )))
        .bind(webhook.id)
        .bind(event_id)
        .bind(PING)
        .bind(&payload)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(delivery) = delivery else { return Ok(None) };
        let attempt = match self.send(webhook, &delivery).await {
            Ok(attempt) => attempt,
            Err(e) => {
                // Nothing would ever come back to it.
                let why = Attempt::without_answer(Utc::now(), "not sent: something went wrong at Tokuly".to_owned());
                self.settle(&delivery, webhook, why, true).await?;
                return Err(e);
            }
        };
        Ok(Some(self.settle(&delivery, webhook, attempt, false).await?))
    }

    /// Queues the event of an earlier delivery again, as a new delivery.
    /// `None` when the webhook is gone.
    pub(crate) async fn replay(&self, original: &DeliveryRow) -> AppResult<Option<DeliveryRow>> {
        let id = self
            .queue_delivery(
                original.webhook_id,
                original.event_id,
                &original.event_type,
                &original.payload,
                Some(original.replay_of.unwrap_or(original.id)),
            )
            .await?;
        let Some(id) = id else { return Ok(None) };
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {DELIVERY_COLUMNS} FROM dev_webhook_deliveries WHERE id = $1"
        )))
        .bind(id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// Drops log entries older than the retention.
    pub(crate) async fn purge_old_deliveries(&self) -> AppResult<u64> {
        let done = sqlx::query("DELETE FROM dev_webhook_deliveries WHERE created_at < now() - make_interval(days => $1) AND retry_at IS NULL")
            .bind(self.cfg.webhook_log_days as i32)
            .execute(&self.core.db)
            .await?;
        Ok(done.rows_affected())
    }
}

fn attempt_summary(attempt: &Attempt) -> String {
    if attempt.error.is_empty() { format!("HTTP {}", attempt.status_code) } else { attempt.error.clone() }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn webhook_urls_are_https_to_public_hosts() {
        for good in ["https://hooks.example.com/tokuly", "https://example.org:8443/a?b=c", "https://8.8.8.8/hook"] {
            assert!(check_url(good, false).is_ok(), "{good}");
        }
        for (bad, why) in [
            ("http://hooks.example.com/tokuly", "must use https"),
            ("ftp://hooks.example.com/", "must use https"),
            ("https://user:pw@hooks.example.com/", "must not contain credentials"),
            ("https://hooks.example.com/#x", "must not have a fragment"),
            ("https://localhost/hook", "must point to a public host"),
            ("https://intranet/hook", "must point to a public host"),
            ("https://db.internal/hook", "must point to a public host"),
            ("https://printer.local/hook", "must point to a public host"),
            ("https://127.0.0.1/hook", "must point to a public host"),
            ("https://169.254.169.254/latest/meta-data", "must point to a public host"),
            ("https://[::1]/hook", "must point to a public host"),
            ("https://[::ffff:10.0.0.1]/hook", "must point to a public host"),
            ("https://10.1.2.3:8443/hook", "must point to a public host"),
            ("not a url", "is not a valid URL"),
        ] {
            assert_eq!(check_url(bad, false).unwrap_err(), why, "{bad}");
        }
        // Development: anything over http(s).
        assert!(check_url("http://127.0.0.1:9000/hook", true).is_ok());
        assert!(check_url("file:///etc/passwd", true).is_err());
    }

    /// The example of the specification, with its secret, message and signature.
    #[test]
    fn the_signature_is_that_of_the_standard() {
        let key = BASE64.decode("MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw").unwrap();
        let signed = signatures(&[key], "msg_p5jXN8AQM9LWM0D4loKWxJek", 1_614_265_330, r#"{"test": 2432232314}"#);
        assert_eq!(signed.unwrap(), "v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=");
    }

    #[test]
    fn a_receiver_checks_a_delivery_with_the_secret_it_was_shown() {
        let (new, old, other) = (SigningSecret::generate(), SigningSecret::generate(), SigningSecret::generate());
        let (id, now, body) = ("0199c0de", Utc::now().timestamp(), r#"{"type":"ping"}"#);
        // After a rotation, with both.
        let signature = signatures(&[new.key().to_vec(), old.key().to_vec()], id, now, body).unwrap();
        let headers = |id: &str, at: i64| {
            let headers = [
                (HEADER_WEBHOOK_ID, id.to_owned()),
                (HEADER_WEBHOOK_TIMESTAMP, at.to_string()),
                (HEADER_WEBHOOK_SIGNATURE, signature.clone()),
            ];
            http::HeaderMap::from_iter(
                headers.map(|(name, value)| (http::HeaderName::from_static(name), value.parse().unwrap())),
            )
        };
        let accepts = |secret: &SigningSecret, headers: &http::HeaderMap, body: &str| {
            standardwebhooks::Webhook::new(&secret.shown()).unwrap().verify(body.as_bytes(), headers).is_ok()
        };
        assert!(accepts(&new, &headers(id, now), body) && accepts(&old, &headers(id, now), body));
        assert!(!accepts(&other, &headers(id, now), body), "another secret");
        assert!(!accepts(&new, &headers(id, now), "{}"), "another body");
        assert!(!accepts(&new, &headers("0199c0df", now), body), "another message");
        assert!(!accepts(&new, &headers(id, now + 1), body), "another time");
        assert!(new.hint().starts_with("whsec_…") && new.shown().ends_with(new.hint().rsplit('…').next().unwrap()));
    }

    #[test]
    fn the_envelope_has_id_type_timestamp_and_data() {
        let id = Uuid::now_v7();
        let body = envelope(id, "friend.added", Utc::now(), serde_json::json!({ "user_id": "u" }));
        // In any order: serde_json keeps insertion order when a dependency asks for it.
        let mut keys: Vec<&str> = body.as_object().unwrap().keys().map(String::as_str).collect();
        keys.sort_unstable();
        assert_eq!(keys, ["data", "id", "timestamp", "type"]);
        assert_eq!(body["id"], id.to_string());
        assert!(chrono::DateTime::parse_from_rfc3339(body["timestamp"].as_str().unwrap()).is_ok());
    }
}
