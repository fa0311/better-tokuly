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
//! A server is known by the inboxes it was reached at or heard from, one row each: where its accounts share an
//! inbox that is one row, and where each account has its own, a server may take at one what it refuses at
//! another (the inbox of somebody who blocked the account), so none stands for the others. Where a server is
//! told is chosen when it is told ([`inboxes`]): the inbox its accounts share now, or every inbox it is known by.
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

/// A row that is there already is neither written nor locked (`DO NOTHING` takes no lock on the row it meets):
/// every delivery comes here, and an edit that has its note would wait here for whoever turns federation off, who
/// has been here and waits for the notes. New ones are written in one order, so that two transactions that meet the same servers for
/// the first time wait for each other in one direction.
async fn write(tx: &mut PgConnection, user_id: Uuid, hosts: &[String], inboxes: &[&str]) -> AppResult<()> {
    if hosts.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "INSERT INTO federation_known_to (user_id, host, inbox)
         SELECT $1, t.host, t.inbox FROM (SELECT DISTINCT g.host, g.inbox FROM unnest($2::text[], $3::text[]) AS g (host, inbox)) t
         ORDER BY t.host, t.inbox
         ON CONFLICT DO NOTHING",
    )
    .bind(user_id)
    .bind(hosts)
    .bind(inboxes)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// The server of `inbox` took the farewell of `user_id`: it has nothing of the account any more, at whichever of
/// its inboxes it took it. Unless the account is federated again by now: a farewell that was on its way when it was
/// turned on again cannot be called back, and what the server did since (a follow) may be older or newer than its
/// taking the farewell. Then it stays known, which costs one delivery and loses nobody.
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

/// Where each server that knows `user_id` is told. A server whose account read last here names an inbox its
/// accounts share is told there, once: that is what the server says of itself now. Any other is told at every
/// inbox it is known by: its accounts have their own (or none of them is stored here any more), one of them may
/// refuse what another takes, and one that is gone ends only its own delivery.
pub(crate) async fn inboxes(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Vec<String>> {
    Ok(sqlx::query_scalar(
        "WITH now AS (
             SELECT h.host, (SELECT a.shared_inbox FROM federation_remote_actors a
                             WHERE a.host = h.host ORDER BY a.fetched_at DESC, a.uri LIMIT 1) AS shared
             FROM (SELECT DISTINCT host FROM federation_known_to WHERE user_id = $1) h)
         SELECT DISTINCT COALESCE(n.shared, k.inbox)
         FROM federation_known_to k JOIN now n USING (host) WHERE k.user_id = $1",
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
