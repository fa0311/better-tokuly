//! From one key of an account to the next, server by server.
//!
//! A server believes what is signed with the key it has. Mastodon reads the actor again when a signature fails; Misskey
//! never does. So the `Update` that tells a server of a new key is signed with the key it knows, as Mastodon does for
//! its own accounts (`tootctl accounts rotate`), and so is the farewell to a server that was never told: it only takes
//! back. A replaced key may be one that leaked, so it signs nothing else: [`ReplacedKey`] gives its key to nobody and
//! signs [`LastWords`] alone.
//!
//! Everything else the account sends to that server waits until the `Update` was answered and [`AFTER_THE_UPDATE`] has
//! passed (Misskey answers first and stores the key later), and is signed with the account's own key. When the `Update`
//! is given up on, it goes all the same. Each delivery waits on its own `retry_at`, so a server that is away holds up
//! nobody else.
//!
//! Where a server stands is its row in `federation_key_handovers`. The account's row in `federation_accounts` is locked
//! before any of them changes. A replaced key goes with the last server that needs it, at the latest when a delivery is
//! given up on ([`crate::FederationConfig::gives_up_after`]); while nothing can be sent to that server, which is no
//! giving up, it stays ([`crate::missed`]).
use std::collections::HashSet;

use chrono::{DateTime, Utc};
use serde_json::Value;
use sqlx::PgConnection;
use tokuly_core::prelude::*;

use crate::{
    Federation,
    accounts::AccountRow,
    delivery::{self, Audience, DeliveryRow, Outcome, Outgoing, Signed, host_of},
    keys::SigningKey,
    known_to,
    standing::AFTER_THE_UPDATE,
};

/// How long the next `Update` waits for one with an older key that is just being sent.
const WHILE_ONE_IS_SENT: chrono::Duration = chrono::Duration::minutes(1);

/// What a replaced key may still sign: the `Update` of the actor that has the account's own key, or the actor's
/// `Delete`. There is no other way to make one than [`Self::of`], which reads the activity. An account that is off or
/// erased has no `public_key_pem` to tell of: only its farewell is left.
pub(crate) struct LastWords<'a>(&'a Value);

impl<'a> LastWords<'a> {
    pub(crate) fn of(activity: &'a Value, actor: &str, public_key_pem: Option<&str>) -> Option<Self> {
        let object = &activity["object"];
        let allowed = match activity["type"].as_str() {
            Some("Update") => object["id"] == actor && public_key_pem.is_some_and(|key| tells_key(activity, key)),
            Some("Delete") => *object == actor,
            _ => false,
        };
        (allowed && activity["actor"] == actor).then_some(Self(activity))
    }
}

/// Whether an `Update` of an actor has this key.
pub(crate) fn tells_key(activity: &Value, public_key_pem: &str) -> bool {
    activity["object"]["publicKey"]["publicKeyPem"] == public_key_pem
}

/// A key the account no longer has.
pub(crate) struct ReplacedKey {
    id: String,
    key: SigningKey,
}

impl ReplacedKey {
    pub(crate) fn sign(&self, words: &LastWords<'_>, url: &url::Url) -> AppResult<Signed> {
        Signed::with(&self.key, &self.id, words.0, url)
    }
}

/// How the account and one server stand.
pub(crate) struct Signer {
    pub account: AccountRow,
    /// The key the server knows, when it is not the account's own.
    pub replaced: Option<ReplacedKey>,
    /// Nothing goes there before.
    pub ready_at: Option<DateTime<Utc>>,
}

impl Federation {
    /// The account's key and how it stands with `host`, both read at one moment. `None`: the account is gone.
    pub(crate) async fn signer(&self, user_id: Uuid, host: &str) -> AppResult<Option<Signer>> {
        #[derive(sqlx::FromRow)]
        struct Row {
            #[sqlx(flatten)]
            account: AccountRow,
            former_name: Option<String>,
            former_key: Option<Vec<u8>>,
            ready_at: Option<DateTime<Utc>>,
        }
        let row: Option<Row> = sqlx::query_as(
            "SELECT a.user_id, a.actor_id, a.enabled, a.key_name, a.private_key, a.public_key_pem, a.key_created_at,
                    k.key_name AS former_name, k.private_key AS former_key, h.ready_at
             FROM federation_accounts a
             LEFT JOIN federation_key_handovers h ON h.user_id = a.user_id AND h.host = $2
             LEFT JOIN federation_former_keys k ON k.id = h.former_key_id AND h.owed_since > now() - $3
             WHERE a.user_id = $1",
        )
        .bind(user_id)
        .bind(host)
        .bind(self.cfg.gives_up_after())
        .fetch_optional(&self.core.db)
        .await?;
        let Some(Row { account, former_name, former_key, ready_at }) = row else { return Ok(None) };
        let replaced = match former_name.zip(former_key) {
            Some((name, sealed)) => Some(ReplacedKey {
                id: self.urls.key_id(account.actor_id, &name),
                key: self.unsealed(user_id, &sealed)?,
            }),
            None => None,
        };
        Ok(Some(Signer { account, replaced, ready_at }))
    }

    /// When a delivery that waits for `host` to be told looks again: after the next attempt to tell it, at whichever
    /// of its addresses that is. The server has the key once one of them took it.
    pub(crate) async fn after_telling(&self, user_id: Uuid, host: &str) -> AppResult<DateTime<Utc>> {
        let telling: Vec<(String, Option<DateTime<Utc>>)> = sqlx::query_as(
            "SELECT inbox, retry_at FROM federation_deliveries
             WHERE user_id = $1 AND kind IN ('update_actor', 'delete_actor') AND status IN ('pending', 'retrying')",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        let now = Utc::now();
        let there = telling.into_iter().filter(|(inbox, _)| host_of(inbox).as_deref() == Some(host));
        // Without a time it is due now.
        let next = there.map(|(_, retry_at)| retry_at.map_or(now, |at| at.max(now))).min();
        Ok(next.unwrap_or(now) + AFTER_THE_UPDATE)
    }

    /// Until when the `Update` with the newest key waits because one with an older key is on its way to the same
    /// inbox, and the farewell because any `Update` is: which key that server has is known once that is answered.
    pub(crate) async fn while_one_is_sent(
        &self,
        delivery: &DeliveryRow,
        public_key_pem: &str,
    ) -> AppResult<Option<DateTime<Utc>>> {
        let being_sent: bool = sqlx::query_scalar(
            "SELECT EXISTS (
                 SELECT 1 FROM federation_deliveries
                 WHERE user_id = $1 AND inbox = $2 AND id <> $3 AND kind = 'update_actor'
                   AND status IN ('pending', 'retrying') AND claimed_at > now() - interval '5 minutes'
                   AND ($5 OR activity -> 'object' -> 'publicKey' ->> 'publicKeyPem' <> $4))",
        )
        .bind(delivery.user_id)
        .bind(&delivery.inbox)
        .bind(delivery.id)
        .bind(public_key_pem)
        .bind(delivery.kind == "delete_actor")
        .fetch_one(&self.core.db)
        .await?;
        Ok(being_sent.then(|| Utc::now() + WHILE_ONE_IS_SENT))
    }

    /// Lets go of what no server needs any more, hourly: what the settling of a delivery did not see to.
    pub(crate) async fn forget_handovers(&self) -> AppResult<()> {
        // A server nothing can be sent to is not given up on: its time begins when it is told ([`crate::missed`]).
        let missing: Vec<Uuid> = sqlx::query_scalar(
            "SELECT DISTINCT user_id FROM federation_key_handovers h JOIN federation_accounts a USING (user_id)
             WHERE a.enabled AND former_key_id IS NOT NULL AND EXISTS (
                 SELECT 1 FROM federation_known_to k WHERE k.user_id = h.user_id AND k.missed_since IS NOT NULL)",
        )
        .fetch_all(&self.core.db)
        .await?;
        for user_id in missing {
            let mut tx = self.core.db.begin().await?;
            lock(&mut tx, user_id).await?;
            let hosts: Vec<String> = known_to::missing(&mut tx, user_id).await?.into_iter().collect();
            owe_again(&mut tx, user_id, Some(&hosts)).await?;
            tx.commit().await?;
        }
        sqlx::query(
            "DELETE FROM federation_key_handovers
             WHERE CASE WHEN former_key_id IS NULL THEN ready_at <= now() ELSE owed_since <= now() - $1 END",
        )
        .bind(self.cfg.gives_up_after())
        .execute(&self.core.db)
        .await?;
        let waiting: Vec<Uuid> = sqlx::query_scalar(
            "SELECT DISTINCT user_id FROM federation_former_keys
             UNION SELECT user_id FROM federation_key_handovers WHERE former_key_id IS NOT NULL",
        )
        .fetch_all(&self.core.db)
        .await?;
        for user_id in waiting {
            let mut tx = self.core.db.begin().await?;
            lock(&mut tx, user_id).await?;
            forget_unowed(&mut tx, user_id).await?;
            tx.commit().await?;
        }
        Ok(())
    }

    /// Deletes the replaced keys at once, of one account (its handle) or of all; how many. Servers not told yet get
    /// everything signed with the account's own key from now on. The operator's `tokuly forget-replaced-keys`.
    pub async fn forget_replaced_keys(&self, handle: Option<&str>) -> AppResult<u64> {
        let user_id: Option<Uuid> = match handle {
            Some(handle) => Some(
                sqlx::query_scalar("SELECT id FROM users WHERE handle = $1::citext")
                    .bind(handle.trim_start_matches('@'))
                    .fetch_optional(&self.core.db)
                    .await?
                    .ok_or_else(|| AppError::not_found("USER_NOT_FOUND", "no such account"))?,
            ),
            None => None,
        };
        Ok(sqlx::query("DELETE FROM federation_former_keys WHERE $1::uuid IS NULL OR user_id = $1")
            .bind(user_id)
            .execute(&self.core.db)
            .await?
            .rows_affected())
    }
}

/// Queues `update`, the `Update` of the account's actor, for every server the account is known to
/// ([`Audience::KnownTo`]). It has the account's key: those that were not told of that are told with this one.
pub(crate) async fn tell_everyone(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    user_id: Uuid,
    update: &Value,
) -> AppResult<()> {
    let inboxes = delivery::inboxes(tx, user_id, Audience::KnownTo).await?;
    owe_again(tx, user_id, None).await?;
    delivery::queue(tx, &Outgoing { user_id, kind: "update_actor", activity: update, note: None }, &inboxes).await
}

/// Queues `update`, the `Update` of the account's actor, for the servers of `inboxes`, which missed the last one
/// ([`crate::missed`]).
pub(crate) async fn tell_again(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    user_id: Uuid,
    update: &Value,
    inboxes: &[String],
) -> AppResult<()> {
    let hosts: Vec<String> = inboxes.iter().filter_map(|inbox| host_of(inbox)).collect();
    owe_again(tx, user_id, Some(&hosts)).await?;
    delivery::queue(tx, &Outgoing { user_id, kind: "update_actor", activity: update, note: None }, inboxes).await
}

/// Every address of a server that was not told of the account's key yet. The row of such a server names its host;
/// where it is reached is where the account is known there ([`known_to::inboxes`]), which finds a server that moved
/// its inboxes since. A changed profile goes to these too, and never to one inbox that stands for such a server.
pub(crate) async fn untold(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Vec<String>> {
    let hosts: HashSet<String> = sqlx::query_scalar(
        "SELECT host FROM federation_key_handovers WHERE user_id = $1 AND former_key_id IS NOT NULL",
    )
    .bind(user_id)
    .fetch_all(&mut *tx)
    .await?
    .into_iter()
    .collect();
    if hosts.is_empty() {
        return Ok(Vec::new());
    }
    let mut inboxes = known_to::inboxes(tx, user_id).await?;
    inboxes.retain(|inbox| host_of(inbox).is_some_and(|host| hosts.contains(&host)));
    Ok(inboxes)
}

/// Locks the account's row; its public key.
pub(crate) async fn lock(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Option<String>> {
    Ok(sqlx::query_scalar("SELECT public_key_pem FROM federation_accounts WHERE user_id = $1 FOR NO KEY UPDATE")
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?)
}

/// The account's key was replaced (`former` is the one before): the servers of `inboxes` are to be told of the new one
/// with the newest key each has taken. An `Update` with a key in between is not sent any more.
pub(crate) async fn begin(tx: &mut PgConnection, user_id: Uuid, former: Uuid, inboxes: &[String]) -> AppResult<()> {
    let hosts: Vec<String> = inboxes.iter().filter_map(|inbox| host_of(inbox)).collect();
    sqlx::query(
        "INSERT INTO federation_key_handovers AS h (user_id, host, former_key_id)
         SELECT DISTINCT $1::uuid, host, $2::uuid FROM unnest($3::text[]) AS t (host)
         ORDER BY host
         ON CONFLICT (user_id, host) DO UPDATE SET
             owed_since = CASE WHEN h.former_key_id IS NULL THEN now() ELSE h.owed_since END,
             former_key_id = COALESCE(h.former_key_id, EXCLUDED.former_key_id)",
    )
    .bind(user_id)
    .bind(former)
    .bind(hosts)
    .execute(&mut *tx)
    .await?;
    cancel_updates(tx, user_id, "the key was replaced again").await?;
    forget_unused(tx, user_id).await
}

/// The farewell is owed to every server: also to those not told of the account's key, with the key they know. No
/// `Update` goes out any more.
pub(crate) async fn farewell_owed(tx: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    cancel_updates(tx, user_id, "the account does not federate").await?;
    owe_again(tx, user_id, None).await
}

async fn cancel_updates(tx: &mut PgConnection, user_id: Uuid, why: &str) -> AppResult<()> {
    sqlx::query(
        "UPDATE federation_deliveries SET status = 'cancelled', last_error = $2, retry_at = NULL, completed_at = now(),
                activity = jsonb_build_object('id', activity -> 'id', 'type', activity -> 'type')
         WHERE user_id = $1 AND kind = 'update_actor' AND status IN ('pending', 'retrying') AND claimed_at IS NULL",
    )
    .bind(user_id)
    .bind(why)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// Lets go of the servers that neither an `Update` nor a farewell is on its way to, or will be ([`crate::missed`]),
/// and of the replaced keys no other one needs. The caller holds the account's lock, if it has a row.
pub(crate) async fn forget_unowed(tx: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    let owed: Vec<String> = owed(tx, user_id, None).await?.into_iter().collect();
    sqlx::query(
        "DELETE FROM federation_key_handovers WHERE user_id = $1 AND former_key_id IS NOT NULL AND host <> ALL($2)",
    )
    .bind(user_id)
    .bind(owed)
    .execute(&mut *tx)
    .await?;
    forget_unused(tx, user_id).await
}

/// An `Update` or a farewell is owed anew to the servers that were not told of the account's key (of `hosts`, if
/// given): the key they know is kept for it.
async fn owe_again(tx: &mut PgConnection, user_id: Uuid, hosts: Option<&[String]>) -> AppResult<()> {
    sqlx::query(
        "UPDATE federation_key_handovers SET owed_since = now()
         WHERE user_id = $1 AND former_key_id IS NOT NULL AND ($2::text[] IS NULL OR host = ANY($2))",
    )
    .bind(user_id)
    .bind(hosts)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// An attempt at an `Update` of the actor or at its farewell ended with `outcome`, for good if `is_over`: what that
/// server knows now. The caller holds the account's lock ([`lock`], which gave `public_key_pem`).
pub(crate) async fn settle(
    tx: &mut PgConnection,
    delivery: &DeliveryRow,
    outcome: &Outcome,
    is_over: bool,
    public_key_pem: &str,
) -> AppResult<()> {
    let (Some(user_id), Some(host)) = (delivery.user_id, host_of(&delivery.inbox)) else { return Ok(()) };
    let let_go = match outcome {
        Outcome::Delivered if delivery.kind == "update_actor" => {
            // One that was on its way when the key was replaced again told of a key that is replaced too.
            let told = delivery.activity["object"]["publicKey"]["publicKeyPem"].as_str().unwrap_or_default();
            let former: Option<Uuid> =
                sqlx::query_scalar("SELECT id FROM federation_former_keys WHERE user_id = $1 AND public_key_pem = $2")
                    .bind(user_id)
                    .bind(told)
                    .fetch_optional(&mut *tx)
                    .await?;
            let took = sqlx::query(
                "UPDATE federation_key_handovers SET former_key_id = $3, ready_at = $4
                 WHERE user_id = $1 AND host = $2 AND former_key_id IS NOT NULL",
            )
            .bind(user_id)
            .bind(&host)
            .bind(former)
            .bind(Utc::now() + AFTER_THE_UPDATE)
            .execute(&mut *tx)
            .await?;
            took.rows_affected() == 1 && former.is_none() && told != public_key_pem
        }
        Outcome::Delivered => true,
        // Whoever cancelled it saw to what follows, or the hourly pass does.
        Outcome::Cancelled(_) => false,
        _ => is_over && !owed(tx, user_id, Some(delivery.id)).await?.contains(&host),
    };
    if let_go {
        // One given up on does not end the pause after another that was taken: that server is storing the key.
        sqlx::query(
            "DELETE FROM federation_key_handovers WHERE user_id = $1 AND host = $2 AND ($3 OR former_key_id IS NOT NULL)",
        )
            .bind(user_id)
            .bind(&host)
            .bind(*outcome == Outcome::Delivered)
            .execute(&mut *tx)
            .await?;
    }
    forget_unused(tx, user_id).await
}

/// The servers an `Update` of the account's actor or its farewell is still to reach, by another delivery than `but`,
/// or an `Update` once something can be sent there again.
async fn owed(tx: &mut PgConnection, user_id: Uuid, but: Option<Uuid>) -> AppResult<HashSet<String>> {
    let inboxes: Vec<String> = sqlx::query_scalar(
        "SELECT DISTINCT inbox FROM federation_deliveries
         WHERE user_id = $1 AND kind IN ('update_actor', 'delete_actor') AND status IN ('pending', 'retrying')
           AND id IS DISTINCT FROM $2",
    )
    .bind(user_id)
    .bind(but)
    .fetch_all(&mut *tx)
    .await?;
    let mut owed = known_to::missing(tx, user_id).await?;
    owed.extend(inboxes.iter().filter_map(|inbox| host_of(inbox)));
    Ok(owed)
}

/// Deletes the account's replaced keys that no server took last, nor is being told of just now.
async fn forget_unused(tx: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM federation_former_keys k WHERE k.user_id = $1
         AND NOT EXISTS (SELECT 1 FROM federation_key_handovers h WHERE h.former_key_id = k.id)
         AND NOT EXISTS (
             SELECT 1 FROM federation_deliveries d
             WHERE d.user_id = k.user_id AND d.kind = 'update_actor' AND d.status IN ('pending', 'retrying')
               AND d.activity -> 'object' -> 'publicKey' ->> 'publicKeyPem' = k.public_key_pem)",
    )
    .bind(user_id)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    #[test]
    fn a_replaced_key_has_words_for_two_things_only() {
        let (actor, key) = ("https://t.example/ap/users/1", "NEW");
        let is_allowed = |activity: &Value| LastWords::of(activity, actor, Some(key)).is_some();
        let person = |key: &str| json!({ "id": actor, "type": "Person", "publicKey": { "publicKeyPem": key } });
        let of = |kind: &str, object: Value| json!({ "type": kind, "actor": actor, "object": object });
        assert!(is_allowed(&of("Update", person("NEW"))));
        assert!(is_allowed(&of("Delete", json!(actor))));
        // Off or erased, the account has its farewell only.
        assert!(LastWords::of(&of("Update", person("NEW")), actor, None).is_none());
        assert!(LastWords::of(&of("Delete", json!(actor)), actor, None).is_some());

        assert!(!is_allowed(&of("Update", person("OLD"))), "it tells of no newer key");
        let note = json!({ "id": "https://t.example/ap/notes/1", "type": "Note" });
        for kind in ["Create", "Update", "Delete", "Like", "Announce", "Follow", "Undo", "Accept", "Reject", "Move"] {
            assert!(!is_allowed(&of(kind, note.clone())), "{kind}");
        }
        for kind in ["Follow", "Accept", "Undo", "Move", "Block", "Flag"] {
            assert!(!is_allowed(&of(kind, json!(actor))) && !is_allowed(&of(kind, person("NEW"))), "{kind}");
        }
        let mut anothers = of("Delete", json!(actor));
        anothers["actor"] = json!("https://t.example/ap/users/2");
        assert!(!is_allowed(&anothers));
    }
}
