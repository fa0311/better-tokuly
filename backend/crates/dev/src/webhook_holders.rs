//! Who a webhook belongs to (`dev_webhook_holders`), and what it may hear.
//!
//! A webhook made at a screen is the account's (a person's, or a bot's
//! through its owner). One made with a credential is that credential's: an
//! application's under what the person allowed it, or a personal or bot
//! token's. Only the holder sees and changes its webhooks, and they end with
//! it: a consent and a token take their holder along
//! ([`Dev::end_token_webhooks`]; the consent's row by its foreign key), in the
//! transaction that ends them.
//!
//! What the webhook of a credential may hear is what the credential could
//! read through the API at that moment ([`Dev::hears`]), asked when an event
//! comes in and again before each attempt.
use std::collections::{HashMap, hash_map::Entry};

use connectrpc::RequestContext;
use sqlx::PgConnection;
use tokuly_core::{
    api_tokens::{ApiTokenKind, Scopes, TokenRejection},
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
    /// transaction. The consent or token is held until that ends: one that is
    /// taken back at the same moment either finds this row and ends it, or is
    /// gone here.
    pub(crate) async fn hold_webhooks(&self, tx: &mut PgConnection, holder: Holder) -> AppResult<Uuid> {
        let held: Option<Uuid> = if let Some(consent_id) = holder.consent_id {
            sqlx::query_scalar("SELECT listed_id FROM dev_oauth_consents WHERE listed_id = $1 FOR KEY SHARE")
                .bind(consent_id)
                .fetch_optional(&mut *tx)
                .await?
        } else if let Some(token_id) = holder.token_id {
            sqlx::query_scalar("SELECT id FROM dev_tokens WHERE id = $1 AND revoked_at IS NULL FOR SHARE")
                .bind(token_id)
                .fetch_optional(&mut *tx)
                .await?
        } else {
            Some(holder.account_id)
        };
        if held.is_none() {
            return Err(AppError::unauthenticated(TokenRejection::Revoked.reason(), "this token was taken back"));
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

    /// Ends the webhooks of tokens that end, in the transaction that ends them.
    pub(crate) async fn end_token_webhooks(tx: &mut PgConnection, token_ids: &[Uuid]) -> AppResult<()> {
        sqlx::query("DELETE FROM dev_webhook_holders WHERE token_id = ANY($1)").bind(token_ids).execute(tx).await?;
        Ok(())
    }

    /// Ends the webhooks of applications that were made by `made_before`:
    /// `tokuly sessions revoke-all` leaves the consents and takes back all that
    /// was made with them.
    pub(crate) async fn end_application_webhooks(&self, made_before: Time) -> AppResult<()> {
        sqlx::query(
            "DELETE FROM dev_webhooks w USING dev_webhook_holders h
             WHERE h.id = w.holder_id AND h.consent_id IS NOT NULL AND w.created_at <= $1",
        )
        .bind(made_before)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// Ends the webhooks of tokens past their time. They hear nothing from
    /// that moment on ([`Self::hears`]).
    pub async fn purge_webhooks_of_expired_tokens(&self) -> AppResult<u64> {
        let done = sqlx::query(
            "DELETE FROM dev_webhook_holders h USING dev_tokens t WHERE t.id = h.token_id AND t.expires_at <= now()",
        )
        .execute(&self.core.db)
        .await?;
        Ok(done.rows_affected())
    }

    /// What the webhooks of `holder` may be told now. A credential's hear what
    /// it could read now: nothing once it is taken back, has run out or is
    /// suspended with its application, and no event of a scope it lost.
    pub(crate) async fn hears(&self, holder: &Holder) -> AppResult<Hears> {
        let scopes = if let Some(consent_id) = holder.consent_id {
            self.scopes_of_consent(consent_id).await?
        } else if let Some(token_id) = holder.token_id {
            self.scopes_of_token(token_id).await?
        } else {
            return self.account_hears(holder.account_id).await;
        };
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
