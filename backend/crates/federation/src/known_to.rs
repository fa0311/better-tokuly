//! The servers an account is known to (`federation_known_to`).
//!
//! A server that has read an account's actor has its key, and goes on believing that key whatever becomes of
//! the follow or the note it read the actor for. So which servers know an account is written down where it
//! happens, and not worked out from what still points there: with every delivery that is queued for the account,
//! before its first attempt and in the transaction that decides it ([`sent_to`]), and with what an account
//! elsewhere did to it that this server took ([`heard_from`]: it asked to follow or blocked it, answered, liked or
//! boosted a note, or voted in a poll). A row goes when that server took the account's farewell ([`gone_from`]), and with
//! the account's federation ([`forget`]).
//!
//! Where such a server is told is chosen when it is told ([`inboxes`]): whoever something went to first may be
//! gone, and an inbox that answers 404 or 410 ends a delivery for good. The row keeps where the server was last
//! reached, for the day no account of it is stored here any more.
//!
//! Not known: a server that only looked the account up and was sent nothing. What reads the actor without a
//! signature leaves no name, and one with a signature that nothing else follows is no reason to write to it.
use sqlx::PgConnection;
use tokuly_core::prelude::*;

use crate::{delivery::host_of, remote::RemoteActor};

/// Something of `user_id` is queued for `inboxes`.
pub(crate) async fn sent_to(tx: &mut PgConnection, user_id: Uuid, inboxes: &[&str]) -> AppResult<()> {
    let (hosts, inboxes): (Vec<String>, Vec<&str>) =
        inboxes.iter().filter_map(|inbox| Some((host_of(inbox)?, *inbox))).unzip();
    write(tx, user_id, &hosts, &inboxes).await
}

/// `actor` did something to `user_id` that this server took.
pub(crate) async fn heard_from(tx: &mut PgConnection, user_id: Uuid, actor: &RemoteActor) -> AppResult<()> {
    write(tx, user_id, std::slice::from_ref(&actor.host), &[actor.delivery_inbox()]).await
}

/// The account `actor_uri` did something to `user_id` that this server took, and only its name is at hand.
pub(crate) async fn heard_from_uri(tx: &mut PgConnection, user_id: Uuid, actor_uri: &str) -> AppResult<()> {
    let found: Option<(String, String)> =
        sqlx::query_as("SELECT host, COALESCE(shared_inbox, inbox) FROM federation_remote_actors WHERE uri = $1")
            .bind(actor_uri)
            .fetch_optional(&mut *tx)
            .await?;
    match found {
        Some((host, inbox)) => write(tx, user_id, &[host], &[&inbox]).await,
        None => Ok(()),
    }
}

/// A row keeps where its server was reached last: the shared inbox of its accounts if one stored here has one (a
/// person's own inbox goes with the person), otherwise the inbox at hand.
///
/// A row that says so already is not touched: `ON CONFLICT DO UPDATE` locks a row also when it changes nothing, every
/// delivery comes here, and whoever turns federation off holds the rows while waiting for the notes a publication
/// holds. The others are written in the order of their hosts, so that two transactions that meet the same servers
/// wait for each other in one direction.
async fn write(tx: &mut PgConnection, user_id: Uuid, hosts: &[String], inboxes: &[&str]) -> AppResult<()> {
    if hosts.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "INSERT INTO federation_known_to AS k (user_id, host, inbox)
         SELECT $1, t.host, t.inbox FROM (
             SELECT DISTINCT ON (g.host) g.host,
                    COALESCE((SELECT a.shared_inbox FROM federation_remote_actors a
                              WHERE a.host = g.host AND a.shared_inbox IS NOT NULL ORDER BY a.fetched_at DESC, a.uri LIMIT 1),
                             g.inbox) AS inbox
             FROM unnest($2::text[], $3::text[]) AS g (host, inbox)
             ORDER BY g.host, g.inbox) t
         WHERE NOT EXISTS (SELECT 1 FROM federation_known_to o WHERE o.user_id = $1 AND o.host = t.host AND o.inbox = t.inbox)
         ORDER BY t.host
         ON CONFLICT (user_id, host) DO UPDATE SET inbox = EXCLUDED.inbox WHERE k.inbox IS DISTINCT FROM EXCLUDED.inbox",
    )
    .bind(user_id)
    .bind(hosts)
    .bind(inboxes)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// The server of `inbox` took the farewell of `user_id`: it has nothing of the account any more. Unless the
/// account is federated again by now: a farewell that was on its way when it was turned on again cannot be
/// called back, and what the server did since (a follow) may be older or newer than its taking the farewell.
/// Then it stays known, which costs one delivery and loses nobody.
pub(crate) async fn gone_from(tx: &mut PgConnection, user_id: Uuid, inbox: &str) -> AppResult<()> {
    let Some(host) = host_of(inbox) else { return Ok(()) };
    sqlx::query(
        "DELETE FROM federation_known_to WHERE user_id = $1 AND host = $2
         AND NOT EXISTS (SELECT 1 FROM federation_accounts f WHERE f.user_id = $1 AND f.enabled)",
    )
    .bind(user_id)
    .bind(host)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// The federation of `user_ids` is gone, with their actors: the next actor of such an account is another one,
/// with a key of its own, and nobody knows it yet.
pub(crate) async fn forget(tx: &mut PgConnection, user_ids: &[Uuid]) -> AppResult<()> {
    sqlx::query("DELETE FROM federation_known_to WHERE user_id = ANY($1)").bind(user_ids).execute(&mut *tx).await?;
    Ok(())
}

/// Where each server that knows `user_id` is told, by what is known of the server now: the shared inbox of its
/// accounts as last read; without one the inbox of the account of it read last (an account that was deleted
/// there is not stored here any more); and with no account of it stored, where it was reached last.
pub(crate) async fn inboxes(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT DISTINCT COALESCE(
                    (SELECT COALESCE(a.shared_inbox, a.inbox) FROM federation_remote_actors a
                     WHERE a.host = k.host ORDER BY a.shared_inbox IS NULL, a.fetched_at DESC, a.uri LIMIT 1),
                    k.inbox)
         FROM federation_known_to k WHERE k.user_id = $1",
    )
    .bind(user_id)
    .fetch_all(&mut *tx)
    .await?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_server_has_one_name_however_its_inbox_is_written() {
        for inbox in [
            "https://xn--y8j6b9ett.xn--w8j2f.com/inbox",
            "https://とくりー.ゆき.com/users/bob/inbox",
            "https://とくりー.ゆき.com./inbox",
            "https://とくりー.ゆき.com:443/inbox",
        ] {
            assert_eq!(host_of(inbox).as_deref(), Some("xn--y8j6b9ett.xn--w8j2f.com"), "{inbox}");
        }
        for inbox in ["https://とくりー.ゆき.com:8443/inbox", "https://XN--Y8J6B9ETT.xn--w8j2f.com.:8443/inbox"] {
            assert_eq!(host_of(inbox).as_deref(), Some("xn--y8j6b9ett.xn--w8j2f.com:8443"), "{inbox}");
        }
    }
}
