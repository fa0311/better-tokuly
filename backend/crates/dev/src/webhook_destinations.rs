//! Where webhooks go (`dev_webhook_destinations`): how much may be sent to a
//! host, and the proof that it wants what is sent.
//!
//! Everything Tokuly sends to the address of a webhook (a delivery, a retry, a
//! repeated one, a ping, a challenge) takes its place in the budgets it counts
//! in first ([`Dev::take_turn`], called by the one function that sends,
//! [`Dev::post`]). All are counted for the registered name, so that neither
//! another spelling nor another subdomain is another host.
//!
//! What tells an endpoint something has two, per minute: one for the person
//! whose events they are, and, where the operator has set one
//! (`webhook_host_rate_per_minute`), one that everybody's webhooks share. The
//! second holds until the host has proved, once for the application or person,
//! that it wants them; after that each person who allowed the application brings
//! a budget of their own.
//!
//! The proof is the endpoint verification of Standard Webhooks: a challenge in
//! a header, and an answer that only who holds the signing secret of that
//! webhook can give. It is the way out of the shared budget, so nothing anybody
//! else sends may close it: challenges have two budgets apart from those, per
//! hour, one for the person who asks ([`CHALLENGES_OF_A_PERSON`]) and one for
//! everybody ([`CHALLENGES_OF_ALL`]). Only the owner of what is proved asks.
use std::time::Duration;

use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use sqlx::PgConnection;
use tokuly_core::{host::Host, prelude::*};
use tokuly_proto::dev::{AppWebhookHost, WebhookChallengeResult};

use crate::{
    Dev, DevConfig,
    delivery::{Attempt, envelope},
    webhook_holders::Holder,
    webhooks::{PING, WebhookRow, select_webhooks, webhook_not_found},
};

const MINUTE: Duration = Duration::from_secs(60);
const HOUR: Duration = Duration::from_secs(3600);
/// Challenges an hour that one person can ask for towards a registered name,
/// whatever they own.
const CHALLENGES_OF_A_PERSON: u32 = 3;
/// Challenges an hour that a registered name gets from this server. It takes
/// this many people's shares together to keep somebody else's from it.
const CHALLENGES_OF_ALL: u32 = 20 * CHALLENGES_OF_A_PERSON;
/// How many webhooks one statement of an upgrade reads.
const PLACED_AT_A_TIME: i64 = 1000;

/// A budget of a destination, as the delivery log keeps it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Budget {
    /// Of one person towards the host.
    Person,
    /// Of everybody towards the host: of deliveries, while it has not proved itself.
    Host,
}

/// What a request to an endpoint is for.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Purpose<'a> {
    /// To tell it something.
    Message,
    /// To have it answer this challenge, which the person `asked_by` asked for.
    Challenge { challenge: &'a str, asked_by: Uuid },
}

/// What a challenge came to.
pub(crate) struct Challenged {
    pub result: WebhookChallengeResult,
    pub attempt: Attempt,
}

impl Challenged {
    /// When another can be asked for, if this one was not sent for a budget.
    pub(crate) fn retry_at(&self) -> Option<Time> {
        self.attempt.over_budget?;
        Some(self.attempt.at + self.attempt.retry_after?)
    }
}

/// The host of a webhook's URL as a destination has it.
fn host_of(url: &str) -> Option<String> {
    Some(Host::of(&url::Url::parse(url).ok()?)?.to_string())
}

/// The name the budgets of `host` are kept for: what somebody registered, or
/// an address as it is.
fn budget_name(host: &str) -> String {
    Host::parse(host).map_or_else(|| host.to_owned(), |host| host.registrable().unwrap_or(host.as_str()).to_owned())
}

fn result_of(attempt: &Attempt, answer: Option<&str>, is_right: impl Fn(&str) -> bool) -> WebhookChallengeResult {
    match answer {
        _ if attempt.over_budget.is_some() => WebhookChallengeResult::WEBHOOK_CHALLENGE_RESULT_OVER_BUDGET,
        _ if attempt.status_code == 0 => WebhookChallengeResult::WEBHOOK_CHALLENGE_RESULT_NO_ANSWER,
        _ if !attempt.succeeded() => WebhookChallengeResult::WEBHOOK_CHALLENGE_RESULT_STATUS_NOT_OK,
        None => WebhookChallengeResult::WEBHOOK_CHALLENGE_RESULT_HEADER_MISSING,
        Some(answer) if is_right(answer) => WebhookChallengeResult::WEBHOOK_CHALLENGE_RESULT_PASSED,
        Some(_) => WebhookChallengeResult::WEBHOOK_CHALLENGE_RESULT_HEADER_WRONG,
    }
}

/// Whether `answer` is the one to `challenge` under one of these keys, by the
/// library of the standard (it compares in constant time).
fn answers(keys: &[Vec<u8>], challenge: &str, answer: &str) -> bool {
    keys.iter().any(|key| {
        standardwebhooks::Webhook::from_bytes(key.clone())
            .is_ok_and(|webhook| webhook.verify_endpoint_verification_response(challenge, answer).is_ok())
    })
}

/// A host an application's webhooks go to.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct AppHostRow {
    pub id: Uuid,
    host: String,
    proved_at: Option<Time>,
    webhooks: i64,
}

impl AppHostRow {
    pub(crate) fn to_proto(&self, cfg: &DevConfig) -> AppWebhookHost {
        AppWebhookHost {
            host: self.host.clone(),
            proved_at: opt_ts(self.proved_at),
            webhook_count: self.webhooks.min(i32::MAX as i64) as i32,
            unproved_hosts_limited: cfg.webhook_host_rate_per_minute > 0,
            ..Default::default()
        }
    }
}

impl Dev {
    /// The destination a webhook of `holder` to `url` has, made when there is
    /// none yet, on the caller's transaction. `None` when the holder is gone or
    /// `url` has no host.
    pub(crate) async fn aim(tx: &mut PgConnection, holder: &Holder, url: &str) -> sqlx::Result<Option<Uuid>> {
        let Some(host) = host_of(url) else { return Ok(None) };
        // The change of `aimed_at` also keeps the row from `purge_unused_destinations` running beside this.
        sqlx::query_scalar(
            "INSERT INTO dev_webhook_destinations (app_id, account_id, host)
             SELECT p.id, CASE WHEN p.id IS NULL THEN COALESCE(u.bot_owner_id, u.id) END, $3
             FROM users u
             LEFT JOIN dev_oauth_consents c ON c.listed_id = $2
             LEFT JOIN dev_apps p ON p.id::text = c.client_id
             WHERE u.id = $1 AND ($2::uuid IS NULL OR p.id IS NOT NULL)
             ON CONFLICT (app_id, account_id, host) DO UPDATE SET aimed_at = now()
             RETURNING id",
        )
        .bind(holder.account_id)
        .bind(holder.consent_id)
        .bind(host)
        .fetch_optional(tx)
        .await
    }

    /// Takes the place of one request to the endpoint of `webhook` in every
    /// budget it counts in, or in none: then which is used up, and how long
    /// until it opens.
    pub(crate) async fn take_turn(
        &self,
        webhook: &WebhookRow,
        purpose: Purpose<'_>,
    ) -> AppResult<Option<(Budget, Duration)>> {
        let name = budget_name(&webhook.host);
        let (window, person, host) = match purpose {
            Purpose::Message => (
                MINUTE,
                (limits::DEV_WEBHOOK_OUT, format!("{}:{name}", webhook.person_id), self.cfg.webhook_rate_per_minute),
                (limits::DEV_WEBHOOK_HOST, name, self.cfg.webhook_host_rate_per_minute),
            ),
            Purpose::Challenge { asked_by, .. } => (
                HOUR,
                (limits::DEV_WEBHOOK_CHALLENGE, format!("{asked_by}:{name}"), CHALLENGES_OF_A_PERSON),
                (limits::DEV_WEBHOOK_CHALLENGE_HOST, name, CHALLENGES_OF_ALL),
            ),
        };
        let shared = purpose != Purpose::Message || webhook.host_proved_at.is_none();
        // The setting 0 is no limit.
        let (kinds, budgets): (Vec<Budget>, Vec<(Limit, String, u32)>) =
            [Some((Budget::Person, person)), shared.then_some((Budget::Host, host))]
                .into_iter()
                .flatten()
                .filter(|(_, (_, _, max))| *max > 0)
                .unzip();
        let full = self.core.cache.allowance_in_all(&budgets, window).await?;
        Ok(full.map(|(index, wait)| (kinds[index], wait)))
    }

    /// Asks the endpoint of `webhook` whether it wants what is sent to it, and
    /// keeps a right answer as the proof of its destination. `asked_by` is the
    /// person who owns what is proved: the application, or the webhook.
    pub(crate) async fn challenge(&self, webhook: &WebhookRow, asked_by: Uuid) -> AppResult<Challenged> {
        let challenge = BASE64.encode(rand::random::<[u8; 32]>());
        // The standard leaves the body open. That of a ping is one every receiver knows to do nothing about.
        let id = new_id();
        let body = envelope(id, PING, Utc::now(), serde_json::json!({ "webhook_id": webhook.id })).to_string();
        let (attempt, answer) =
            self.post(webhook, &id.to_string(), body, Purpose::Challenge { challenge: &challenge, asked_by }).await?;
        let keys = webhook.signing_keys(self);
        let result = result_of(&attempt, answer.as_deref(), |answer| answers(&keys, &challenge, answer));
        if result == WebhookChallengeResult::WEBHOOK_CHALLENGE_RESULT_PASSED {
            // Of the host that answered, wherever the webhook points by now. The first proof is the one kept.
            sqlx::query("UPDATE dev_webhook_destinations SET proved_at = now() WHERE id = $1 AND proved_at IS NULL")
                .bind(webhook.destination_id)
                .execute(&self.core.db)
                .await?;
        }
        Ok(Challenged { result, attempt })
    }

    /// The hosts the webhooks of an application go to, the newest first.
    pub(crate) async fn app_webhook_hosts(
        &self,
        app_id: Uuid,
        host: Option<&str>,
        after: Option<Uuid>,
        limit: i64,
    ) -> AppResult<Vec<AppHostRow>> {
        Ok(sqlx::query_as(
            "SELECT d.id, d.host, d.proved_at, count(*) AS webhooks
             FROM dev_webhook_destinations d JOIN dev_webhooks w ON w.destination_id = d.id
             WHERE d.app_id = $1 AND ($2::text IS NULL OR d.host = $2) AND ($3::uuid IS NULL OR d.id < $3)
             GROUP BY d.id ORDER BY d.id DESC LIMIT $4",
        )
        .bind(app_id)
        .bind(host)
        .bind(after)
        .bind(limit)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// Has `host` prove itself for the application of `owner`, by one of the
    /// webhooks that go there: one of the owner's own, if there is, else one
    /// that is received. Anybody who allows the application can make one there
    /// that its server does not know, so which it is must be the owner's to say.
    pub(crate) async fn challenge_app_host(
        &self,
        app_id: Uuid,
        owner: Uuid,
        host: &str,
    ) -> AppResult<(AppHostRow, Challenged)> {
        let host = Host::parse(host).ok_or_else(webhook_not_found)?;
        let webhook: Option<WebhookRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "{} WHERE d.app_id = $1 AND d.host = $2
             ORDER BY h.account_id = $3 DESC, w.status = 'active' DESC, w.last_success_at DESC NULLS LAST, w.id DESC LIMIT 1",
            select_webhooks("dev_webhooks")
        )))
        .bind(app_id)
        .bind(host.as_str())
        .bind(owner)
        .fetch_optional(&self.core.db)
        .await?;
        let challenged = self.challenge(&webhook.ok_or_else(webhook_not_found)?, owner).await?;
        let row = self.app_webhook_hosts(app_id, Some(host.as_str()), None, 1).await?.pop();
        Ok((row.ok_or_else(webhook_not_found)?, challenged))
    }

    /// Forgets where nothing is sent any more, and its proof with it.
    pub(crate) async fn purge_unused_destinations(&self) -> AppResult<u64> {
        let done = sqlx::query(
            "DELETE FROM dev_webhook_destinations d WHERE d.aimed_at < now() - interval '1 day'
             AND NOT EXISTS (SELECT 1 FROM dev_webhooks w WHERE w.destination_id = d.id)",
        )
        .execute(&self.core.db)
        .await?;
        Ok(done.rows_affected())
    }

    /// One step of an upgrade that SQL cannot do, after the migrations: gives
    /// webhooks from before there were destinations theirs, unproved. From then
    /// on the database knows that each has one. Fails, naming them, when there
    /// are any whose destination cannot be told: whoever runs the server deletes
    /// those, since the constraint refuses every change of a row that has none.
    pub async fn place_webhooks(&self) -> AppResult<()> {
        #[derive(sqlx::FromRow)]
        struct Row {
            id: Uuid,
            url: String,
            #[sqlx(flatten)]
            holder: Holder,
        }
        let (mut after, mut placed, mut lost) = (Uuid::nil(), 0, Vec::new());
        loop {
            let rows: Vec<Row> = sqlx::query_as(
                "SELECT w.id, w.url, h.account_id, h.consent_id, h.token_id
                 FROM dev_webhooks w JOIN dev_webhook_holders h ON h.id = w.holder_id
                 WHERE w.destination_id IS NULL AND w.id > $1 ORDER BY w.id LIMIT $2",
            )
            .bind(after)
            .bind(PLACED_AT_A_TIME)
            .fetch_all(&self.core.db)
            .await?;
            let Some(last) = rows.last() else { break };
            after = last.id;
            let mut tx = self.core.db.begin().await?;
            // Nobody edited them: `updated_at` stays.
            sqlx::query("ALTER TABLE dev_webhooks DISABLE TRIGGER dev_webhooks_updated_at").execute(&mut *tx).await?;
            for row in rows {
                let Some(destination) = Self::aim(&mut tx, &row.holder, &row.url).await? else {
                    lost.push(row.id.to_string());
                    continue;
                };
                let done = sqlx::query(
                    "UPDATE dev_webhooks SET destination_id = $2 WHERE id = $1 AND destination_id IS NULL AND url = $3",
                )
                .bind(row.id)
                .bind(destination)
                .bind(&row.url)
                .execute(&mut *tx)
                .await?;
                placed += done.rows_affected();
            }
            sqlx::query("ALTER TABLE dev_webhooks ENABLE TRIGGER dev_webhooks_updated_at").execute(&mut *tx).await?;
            tx.commit().await?;
        }
        if placed > 0 {
            tracing::info!(webhooks = placed, "webhooks from before the budgets of hosts have their destinations");
        }
        if !lost.is_empty() {
            return Err(AppError::internal(anyhow::anyhow!(
                "these webhooks (dev_webhooks.id) have a URL without a host or no application any more, so nothing can be sent to them; delete them and migrate again: {}",
                lost.join(", ")
            )));
        }
        sqlx::query("ALTER TABLE dev_webhooks VALIDATE CONSTRAINT dev_webhooks_destination_id_not_null")
            .execute(&self.core.db)
            .await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_name_under_a_registered_one_has_its_budget() {
        for url in ["https://hooks.とくりー.ゆき.com/a", "https://XN--W8J2F.com:8443/b", "https://a.b.c.ゆき.com./"]
        {
            assert_eq!(budget_name(&host_of(url).unwrap()), "xn--w8j2f.com", "{url}");
        }
        // Each customer of a service that gives them names is a host of its own.
        assert_ne!(budget_name("one.github.io"), budget_name("two.github.io"));
        assert_eq!(budget_name(&host_of("https://192.0.2.7:8443/a").unwrap()), "192.0.2.7");
        assert_eq!(budget_name(&host_of("https://[2001:DB8::1]/a").unwrap()), "[2001:db8::1]");
    }

    /// The example of the specification, with its secret, challenge and answer.
    #[test]
    fn the_answer_to_a_challenge_is_that_of_the_standard() {
        let key = BASE64.decode("MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw").unwrap();
        let challenge = "0njH7N3kV5eXPB+/eh+eoA2Ahvz2JgNp0iC/BLOl6yM=";
        let right = "v1,2WoO4Z1kjgoudcvk4PX/8LDD6FNJDEUHMtYqZpNx/FA=";
        assert!(answers(&[vec![7; 24], key.clone()], challenge, right), "either key of a rotation");
        assert!(!answers(&[vec![7; 24]], challenge, right), "another secret");
        assert!(!answers(std::slice::from_ref(&key), "0njH7N3kV5eXPB+/eh+eoA2Ahvz2JgNp0iC/BLOl6yN=", right));
        for wrong in ["", challenge, &right[3..], &format!("{right} {right}"), &right.replace("v1", "v1a")] {
            assert!(!answers(std::slice::from_ref(&key), challenge, wrong), "{wrong:?}");
        }
    }
}
