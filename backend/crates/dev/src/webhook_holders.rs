//! Who a webhook belongs to (`dev_webhook_holders`), and what it may hear.
//!
//! A webhook made at a screen is the account's (a person's, or a bot's
//! through its owner). One made with a credential is that credential's: an
//! application's under what the person allowed it, or a personal or bot
//! token's. Only the holder sees and changes its webhooks, and they end with
//! its access, or its `dev:write` ([`may_have_webhooks`]), in the transaction
//! that ends that ([`HeldWebhooks`], one of the things `ApiTokens::end_access`
//! ends).
//!
//! What the webhook of a credential may hear is what the credential could
//! read through the API at that moment ([`Dev::hears`]), asked when an event
//! comes in and again before each attempt. What ends without an event is
//! found by the same question once an hour ([`Dev::purge_ended_webhooks`]).
use std::collections::{HashMap, hash_map::Entry};

use async_trait::async_trait;
use connectrpc::RequestContext;
use sqlx::PgConnection;
use tokuly_core::{
    api_tokens::{AccessEnd, ApiTokenKind, HandedOut, Left, Scopes},
    host::Host,
    prelude::*,
};
use tokuly_proto::dev::{HeldWebhook, WebhookEventType};

use crate::{
    Dev,
    webhooks::{EventType, PING, event_type, status_of},
};

/// A holder, as the database names it. Neither a consent nor a token: the account itself.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, sqlx::FromRow)]
pub(crate) struct Holder {
    pub account_id: Uuid,
    pub consent_id: Option<Uuid>,
    pub token_id: Option<Uuid>,
}

/// What a credential needs to have anything sent.
const HAVING_WEBHOOKS: &str = "dev:write";
/// Holders one step of the housekeeping asks about.
const HOLDERS_AT_A_TIME: i64 = 500;

/// Whether a credential with these scopes may have webhooks at all.
pub(crate) fn may_have_webhooks(scopes: &Scopes) -> bool {
    scopes.allows(HAVING_WEBHOOKS)
}

/// The webhooks of credentials, as something that was handed out to them.
pub(crate) struct HeldWebhooks;

#[async_trait]
impl HandedOut for HeldWebhooks {
    async fn access_ended(&self, tx: &mut PgConnection, end: &AccessEnd<'_>) -> AppResult<()> {
        // A suspended one hears nothing ([`Dev::hears`]), and goes on afterwards.
        if matches!(end.left, Left::Suspended) || end.left.allows(HAVING_WEBHOOKS) {
            return Ok(());
        }
        sqlx::query("DELETE FROM dev_webhook_holders WHERE consent_id = ANY($1) OR token_id = ANY($1)")
            .bind(end.ids)
            .execute(tx)
            .await?;
        Ok(())
    }
}

/// What a holder's webhooks may be told.
pub(crate) enum Hears {
    Nothing,
    /// The person decided at a screen: every event of the account.
    Everything,
    /// The event types whose scopes are among these.
    Within(Scopes),
}

impl Hears {
    pub(crate) fn allows(&self, event_type: &EventType) -> bool {
        match self {
            Self::Nothing => false,
            Self::Everything => true,
            Self::Within(scopes) => event_type.scopes.iter().all(|scope| scopes.allows(scope)),
        }
    }

    /// The same by name. A `ping` says nothing of anybody.
    pub(crate) fn allows_named(&self, name: &str) -> bool {
        match event_type(name) {
            Some(event_type) => self.allows(event_type),
            None => name == PING && !matches!(self, Self::Nothing),
        }
    }
}

/// The standing of an account whose own webhooks are asked about.
#[derive(sqlx::FromRow)]
struct AccountStanding {
    silent: bool,
    birthdate: Option<chrono::NaiveDate>,
    time_zone: String,
    confirmed: bool,
}

impl Dev {
    /// Whose webhooks a request is about: those of the credential it was made
    /// with; with a session the caller's own, or those of a bot they own.
    pub(crate) async fn calling_holder(&self, ctx: &RequestContext, bot_id: &str) -> AppResult<Holder> {
        if !bot_id.is_empty() {
            let owner = ctx.require_session()?.user_id;
            let bot = self.owned_bot(parse_id(bot_id)?, owner).await?.user_id;
            return Ok(Holder { account_id: bot, consent_id: None, token_id: None });
        }
        let auth = ctx.auth()?;
        let (consent_id, token_id) = match &auth.api_token {
            None => (None, None),
            Some(token) if token.kind == ApiTokenKind::OAuth => (Some(token.id), None),
            Some(token) => (None, Some(token.id)),
        };
        Ok(Holder { account_id: auth.user_id, consent_id, token_id })
    }

    /// The row of `holder`, made when it has none yet, on the caller's
    /// transaction, which holds what the request was made with (`ApiTokens::hold`).
    pub(crate) async fn hold_webhooks(
        &self,
        tx: &mut PgConnection,
        ctx: &RequestContext,
        holder: Holder,
    ) -> AppResult<Uuid> {
        if let Some(token) = &ctx.auth()?.api_token {
            self.core.api_tokens.hold(tx, ctx.headers(), token, HAVING_WEBHOOKS).await?;
        }
        sqlx::query(
            "INSERT INTO dev_webhook_holders (account_id, consent_id, token_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
        )
        .bind(holder.account_id)
        .bind(holder.consent_id)
        .bind(holder.token_id)
        .execute(&mut *tx)
        .await?;
        Ok(sqlx::query_scalar(
            "SELECT id FROM dev_webhook_holders
             WHERE account_id = $1 AND consent_id IS NOT DISTINCT FROM $2 AND token_id IS NOT DISTINCT FROM $3",
        )
        .bind(holder.account_id)
        .bind(holder.consent_id)
        .bind(holder.token_id)
        .fetch_one(&mut *tx)
        .await?)
    }

    /// Ends the webhooks of credentials that ended, or lost
    /// [`HAVING_WEBHOOKS`], without anything happening: a token past its time,
    /// a scope Tokuly no longer gives to bots. They hear nothing from that
    /// moment on ([`Self::hears`]). A suspension is not an end.
    pub async fn purge_ended_webhooks(&self) -> AppResult<u64> {
        #[derive(sqlx::FromRow)]
        struct Row {
            id: Uuid,
            #[sqlx(flatten)]
            holder: Holder,
            webhooks: Vec<Uuid>,
        }
        let mut tx = self.core.db.begin().await?;
        let expired: Vec<Uuid> = sqlx::query_scalar(
            "SELECT t.id FROM dev_webhook_holders h JOIN dev_tokens t ON t.id = h.token_id
             WHERE t.expires_at <= now() ORDER BY t.id FOR UPDATE OF t",
        )
        .fetch_all(&mut *tx)
        .await?;
        self.core.api_tokens.end_access(&mut tx, &AccessEnd { ids: &expired, left: Left::Nothing, by: None }).await?;
        tx.commit().await?;
        let mut ended = expired.len() as u64;
        let mut after = Uuid::nil();
        loop {
            let rows: Vec<Row> = sqlx::query_as(
                "SELECT h.id, h.account_id, h.consent_id, h.token_id, array_agg(w.id) AS webhooks
                 FROM dev_webhook_holders h JOIN dev_webhooks w ON w.holder_id = h.id
                 WHERE h.id > $1 AND num_nonnulls(h.consent_id, h.token_id) = 1
                 GROUP BY h.id ORDER BY h.id LIMIT $2",
            )
            .bind(after)
            .bind(HOLDERS_AT_A_TIME)
            .fetch_all(&self.core.db)
            .await?;
            let Some(last) = rows.last() else { return Ok(ended) };
            after = last.id;
            for row in rows {
                let scopes = self.scopes_of(&row.holder).await?;
                if scopes.is_some_and(|scopes| !may_have_webhooks(&scopes)) {
                    // Those that were there when it was asked: given the scope again, it may have made another.
                    sqlx::query("DELETE FROM dev_webhooks WHERE id = ANY($1)")
                        .bind(&row.webhooks)
                        .execute(&self.core.db)
                        .await?;
                    ended += 1;
                }
            }
        }
    }

    /// What the credential of `holder` may do now; `None` when nothing, also
    /// while it is suspended.
    async fn scopes_of(&self, holder: &Holder) -> AppResult<Option<Scopes>> {
        if let Some(consent_id) = holder.consent_id {
            let mut db = self.core.db.acquire().await?;
            self.scopes_of_consent(&mut db, consent_id).await
        } else if let Some(token_id) = holder.token_id {
            self.scopes_of_token(token_id).await
        } else {
            Ok(None)
        }
    }

    /// What the webhooks of `holder` may be told now. A credential's hear what
    /// it could read now: nothing once it is taken back, has run out, lost
    /// [`HAVING_WEBHOOKS`] or is suspended with its application, and no event
    /// of a scope it lost.
    pub(crate) async fn hears(&self, holder: &Holder) -> AppResult<Hears> {
        if holder.consent_id.is_none() && holder.token_id.is_none() {
            return self.account_hears(holder.account_id).await;
        }
        let scopes = self.scopes_of(holder).await?.filter(may_have_webhooks);
        Ok(scopes.map_or(Hears::Nothing, Hears::Within))
    }

    /// Suspended and deleted accounts, and bots that are switched off or whose
    /// owner is suspended, stay silent; so do accounts under the minimum age
    /// or held until they confirm their address, and their bots.
    async fn account_hears(&self, account_id: Uuid) -> AppResult<Hears> {
        let row: Option<AccountStanding> = sqlx::query_as(
            "SELECT u.banned_at IS NOT NULL OR u.deleted_at IS NOT NULL OR b.disabled_at IS NOT NULL OR o.banned_at IS NOT NULL AS silent,
                    COALESCE(o.birthdate, u.birthdate) AS birthdate, COALESCE(o.time_zone, u.time_zone) AS time_zone,
                    CASE WHEN o.id IS NULL THEN u.email_verified_at ELSE o.email_verified_at END IS NOT NULL AS confirmed
             FROM users u
             LEFT JOIN dev_bots b ON b.user_id = u.id
             LEFT JOIN users o ON o.id = u.bot_owner_id
             WHERE u.id = $1",
        )
        .bind(account_id)
        .fetch_optional(&self.core.db)
        .await?;
        let hears = row.is_some_and(|row| {
            !row.silent
                && !self.identity.too_young(row.birthdate, &row.time_zone)
                && !self.identity.held_for_email(row.confirmed)
        });
        Ok(if hears { Hears::Everything } else { Hears::Nothing })
    }

    /// The webhooks made with each of these `credentials` (consents or
    /// tokens), as the person sees them beside it: of the events a webhook
    /// asks for, those it may be told now.
    pub(crate) async fn held_webhooks(&self, credentials: &[Uuid]) -> AppResult<HashMap<Uuid, Vec<HeldWebhook>>> {
        #[derive(sqlx::FromRow)]
        struct Row {
            #[sqlx(flatten)]
            holder: Holder,
            id: Uuid,
            url: String,
            event_types: Vec<String>,
            status: String,
            created_at: Time,
            last_success_at: Option<Time>,
        }
        let rows: Vec<Row> = sqlx::query_as(
            "SELECT h.account_id, h.consent_id, h.token_id, w.id, w.url, w.event_types, w.status, w.created_at, w.last_success_at
             FROM dev_webhook_holders h JOIN dev_webhooks w ON w.holder_id = h.id
             WHERE h.consent_id = ANY($1) OR h.token_id = ANY($1) ORDER BY w.id",
        )
        .bind(credentials)
        .fetch_all(&self.core.db)
        .await?;
        let mut told: HashMap<Holder, Hears> = HashMap::new();
        let mut held: HashMap<Uuid, Vec<HeldWebhook>> = HashMap::new();
        for row in rows {
            let Some(credential) = row.holder.consent_id.or(row.holder.token_id) else { continue };
            let hears = match told.entry(row.holder) {
                Entry::Occupied(known) => known.into_mut(),
                Entry::Vacant(new) => new.insert(self.hears(&row.holder).await?),
            };
            let events: Vec<WebhookEventType> = row
                .event_types
                .iter()
                .filter_map(|name| event_type(name))
                .filter(|event_type| hears.allows(event_type))
                .map(|event_type| event_type.to_proto())
                .collect();
            held.entry(credential).or_default().push(HeldWebhook {
                id: row.id.to_string(),
                host: shown_host(&row.url),
                event_types: events,
                status: status_of(&row.status).into(),
                created_at: ts(row.created_at),
                last_success_at: opt_ts(row.last_success_at),
                ..Default::default()
            });
        }
        Ok(held)
    }
}

/// The host of a webhook's URL as people read it.
pub(crate) fn shown_host(url: &str) -> String {
    url::Url::parse(url).ok().and_then(|url| Host::of(&url)).map(|host| host.shown()).unwrap_or_default()
}
