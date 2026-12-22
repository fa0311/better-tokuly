//! Account deletion and suspension, and the personal data export.
use async_trait::async_trait;
use serde::Deserialize;
use tokuly_core::{events::Event, export::DataExporter, prelude::*};

use crate::Federation;

pub(crate) const ACCOUNT_TOPICS: &[&str] = &["identity.user.deleted", "identity.user.banned", BIRTHDATE_GIVEN];

const BIRTHDATE_GIVEN: &str = "identity.user.birthdate_given";

#[derive(Deserialize)]
struct AccountEvent {
    user_id: Uuid,
    /// Of [`BIRTHDATE_GIVEN`]: under 18 by it.
    #[serde(default)]
    minor: bool,
}

impl Federation {
    /// `identity.user.deleted` and `identity.user.banned`: the account leaves
    /// the fediverse like one turned off (its followers' servers are told,
    /// and drop its notes). A suspended account stays off when the
    /// suspension is lifted, until its owner turns it on again. Of an erased
    /// account, what this domain keeps goes: its blocks (both ways), hidden servers and what accounts elsewhere did to it now, its key,
    /// publications and deliveries once the farewell is out
    /// (`delivery::purge`). `identity.user.birthdate_given`: an account that
    /// federated as an adult's and turns out to be a minor's leaves too, with
    /// the bots it owns, and stays off like a suspended one. Idempotent.
    pub async fn on_account_event(&self, event: &Event) -> AppResult<()> {
        let Ok(AccountEvent { user_id, minor }) = event.data::<AccountEvent>() else { return Ok(()) };
        if event.topic == BIRTHDATE_GIVEN {
            // As it is now: corrected back meanwhile, it stays.
            if minor && tokuly_identity::age::is_minor(&self.core, user_id).await? {
                self.withdraw_with_bots(user_id).await?;
            }
            return Ok(());
        }
        self.withdraw(user_id).await?;
        if event.topic != "identity.user.deleted" {
            return Ok(());
        }
        for sql in [
            "DELETE FROM federation_blocked_actors WHERE user_id = $1",
            "DELETE FROM federation_blocked_by WHERE user_id = $1",
            "DELETE FROM federation_hidden_hosts WHERE user_id = $1",
            "DELETE FROM federation_interactions WHERE user_id = $1",
        ] {
            sqlx::query(sql).bind(user_id).execute(&self.core.db).await?;
        }
        Ok(())
    }
}

impl Federation {
    /// [`Self::withdraw`] for an account and every bot that goes by its age.
    async fn withdraw_with_bots(&self, owner: Uuid) -> AppResult<()> {
        let accounts: Vec<Uuid> = sqlx::query_scalar(
            "SELECT a.user_id FROM federation_accounts a JOIN users u ON u.id = a.user_id
             WHERE a.enabled AND (u.id = $1 OR u.bot_owner_id = $1)",
        )
        .bind(owner)
        .fetch_all(&self.core.db)
        .await?;
        for account in accounts {
            self.withdraw(account).await?;
        }
        Ok(())
    }
}

/// The `federation` section of the personal data export.
pub(crate) struct FederationExporter(pub Federation);

#[async_trait]
impl DataExporter for FederationExporter {
    fn name(&self) -> &'static str {
        "federation"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let db = &self.0.core.db;
        let section = |sql: &'static str| async move {
            let rows: Vec<serde_json::Value> = sqlx::query_scalar(sql).bind(user_id).fetch_all(db).await?;
            AppResult::Ok(serde_json::Value::Array(rows))
        };
        Ok(serde_json::json!({
            // The key itself stays out: it is the server's to keep sealed.
            "account": section(
                "SELECT jsonb_build_object('enabled', enabled, 'public_key_pem', public_key_pem, 'key_created_at', key_created_at,
                        'created_at', created_at, 'disabled_at', disabled_at)
                 FROM federation_accounts WHERE user_id = $1"
            ).await?,
            "remote_following": section(
                "SELECT jsonb_build_object('actor', actor_uri, 'state', state, 'followed_at', created_at)
                 FROM federation_following WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "remote_followers": section(
                "SELECT jsonb_build_object('actor', actor_uri, 'followed_at', created_at)
                 FROM federation_followers WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "hidden_remote_servers": section(
                "SELECT jsonb_build_object('host', host, 'hidden_at', created_at)
                 FROM federation_hidden_hosts WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "remote_interactions": section(
                "SELECT jsonb_build_object('kind', kind, 'note_id', note_id, 'actor', actor_uri, 'url', url, 'at', created_at)
                 FROM federation_interactions WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "blocked_remote_accounts": section(
                "SELECT jsonb_build_object('actor', actor_uri, 'blocked_at', created_at)
                 FROM federation_blocked_actors WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "published_notes": section(
                "SELECT jsonb_build_object('note_id', note_id, 'state', state, 'published_at', published_at)
                 FROM federation_notes WHERE author_id = $1 ORDER BY published_at"
            ).await?,
        }))
    }
}
