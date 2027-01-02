//! Account deletion, and the personal data export.
use async_trait::async_trait;
use serde::Deserialize;
use tokuly_core::{events::Event, export::DataExporter, prelude::*};

use crate::{Federation, handover};

pub(crate) const ACCOUNT_TOPICS: &[&str] = &["identity.user.deleted", "identity.user.banned", "identity.user.unbanned"];

#[derive(Deserialize)]
struct AccountEvent {
    user_id: Uuid,
}

impl Federation {
    /// `identity.user.banned` and `identity.user.unbanned`: other servers are told
    /// how the account stands now ([`Self::sync_standing`]), whichever of the two came.
    ///
    /// `identity.user.deleted`: the account leaves the fediverse like one turned off
    /// (its followers' servers are told, and drop its notes). What this domain keeps of
    /// it goes: its blocks (both ways), hidden servers and what accounts elsewhere did
    /// to it now; its key, publications and deliveries once the farewell is out
    /// (`delivery::purge`). A key it replaced stays only while the farewell is owed to a server that knows no newer one,
    /// which would otherwise keep the account ([`crate::handover`]). Idempotent.
    pub async fn on_account_event(&self, event: &Event) -> AppResult<()> {
        let Ok(AccountEvent { user_id }) = event.data::<AccountEvent>() else { return Ok(()) };
        if event.topic != "identity.user.deleted" {
            return self.sync_standing(user_id).await;
        }
        let mut tx = self.core.db.begin().await?;
        self.withdraw(&mut tx, user_id).await?;
        for sql in [
            "DELETE FROM federation_blocked_actors WHERE user_id = $1",
            "DELETE FROM federation_blocked_by WHERE user_id = $1",
            "DELETE FROM federation_hidden_hosts WHERE user_id = $1",
            "DELETE FROM federation_interactions WHERE user_id = $1",
            "DELETE FROM federation_account_aliases WHERE user_id = $1",
        ] {
            sqlx::query(sql).bind(user_id).execute(&mut *tx).await?;
        }
        // Also of an account that was off already.
        handover::forget_unowed(&mut tx, user_id).await?;
        tx.commit().await?;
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
        let moved = tokuly_identity::moves::last_move(db, user_id).await?;
        Ok(serde_json::json!({
            "moved": moved.map(|moved| serde_json::json!({
                "to": moved.target_uri, "address": moved.target_address, "moved_at": moved.moved_at,
                "undone_at": moved.undone_at,
            })),
            "own_other_accounts": section(
                "SELECT jsonb_build_object('actor', actor_uri, 'address', address, 'named_at', created_at)
                 FROM federation_account_aliases WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            // The key itself stays out: it is the server's to keep sealed.
            "account": section(
                "SELECT jsonb_build_object('enabled', enabled, 'public_key_pem', public_key_pem, 'key_created_at', key_created_at,
                        'created_at', created_at, 'enabled_since', enabled_since, 'disabled_at', disabled_at)
                 FROM federation_accounts WHERE user_id = $1"
            ).await?,
            "replaced_keys": section(
                "SELECT jsonb_build_object('public_key_pem', public_key_pem, 'replaced_at', replaced_at)
                 FROM federation_former_keys WHERE user_id = $1 ORDER BY replaced_at"
            ).await?,
            "remote_following": section(
                "SELECT jsonb_build_object('actor', actor_uri, 'state', state, 'followed_at', created_at)
                 FROM federation_current_following WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "remote_followers": section(
                "SELECT jsonb_build_object('actor', actor_uri, 'followed_at', created_at)
                 FROM federation_followers
                 WHERE user_id = $1 AND NOT federation_being_cleared(actor_uri) ORDER BY created_at"
            ).await?,
            "remote_follow_requests": section(
                "SELECT jsonb_build_object('actor', actor_uri, 'asked_at', created_at)
                 FROM federation_follow_requests
                 WHERE user_id = $1 AND NOT federation_being_cleared(actor_uri) ORDER BY created_at"
            ).await?,
            "hidden_remote_servers": section(
                "SELECT jsonb_build_object('host', host, 'hidden_at', created_at)
                 FROM federation_hidden_hosts WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "remote_interactions": section(
                "SELECT jsonb_build_object('kind', kind, 'note_id', note_id, 'actor', actor_uri, 'url', url, 'at', created_at)
                 FROM federation_interactions
                 WHERE user_id = $1 AND NOT federation_being_cleared(actor_uri) ORDER BY created_at"
            ).await?,
            "blocked_remote_accounts": section(
                "SELECT jsonb_build_object('actor', actor_uri, 'blocked_at', created_at)
                 FROM federation_blocked_actors WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "mentioned_remote_accounts": section(
                "SELECT jsonb_build_object('note_id', m.note_id, 'address', m.address, 'actor', m.actor_uri)
                 FROM federation_note_mentions m JOIN federation_notes n USING (note_id)
                 WHERE n.author_id = $1 ORDER BY n.published_at, m.address"
            ).await?,
            // Not where a note is known only because somebody there voted: who did is told to nobody. For the same
            // reason the servers the account is known to (`federation_known_to`) are no section here: a voter's is
            // among them, and nothing in a row says why it is.
            "published_notes": section(
                "SELECT jsonb_build_object('note_id', note_id, 'state', state, 'publication', generation, 'published_at', published_at,
                        'held_at', ARRAY(SELECT DISTINCT inbox FROM federation_note_inboxes i
                                         WHERE i.note_id = n.note_id AND NOT i.by_vote ORDER BY inbox))
                 FROM federation_notes n WHERE author_id = $1 ORDER BY published_at"
            ).await?,
        }))
    }
}
