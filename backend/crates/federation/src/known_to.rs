//! The servers an account is known to (`federation_known_to`).
//!
//! A server that has read an account's actor has its key, and goes on believing that key whatever becomes of
//! the follow or the note it read the actor for. So which servers know an account is written down where it
//! happens, and not worked out from what still points there: with every delivery that is queued for the account,
//! before its first attempt and in the transaction that decides it ([`sent_to`]), and with what an account
//! elsewhere did to it that this server took ([`heard_from`]: it asked to follow or blocked it, answered, liked or
//! boosted a note, or voted in a poll). A row goes when that server took the account's farewell ([`gone_from`]), and with
//! the account.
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
    sqlx::query(
        "INSERT INTO federation_known_to (user_id, host, inbox)
         SELECT $1, host, COALESCE(shared_inbox, inbox) FROM federation_remote_actors WHERE uri = $2
         ON CONFLICT (user_id, host) DO NOTHING",
    )
    .bind(user_id)
    .bind(actor_uri)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// Rows are written in the order of their hosts, so that two transactions that meet the same servers wait for
/// each other in one direction.
async fn write(tx: &mut PgConnection, user_id: Uuid, hosts: &[String], inboxes: &[&str]) -> AppResult<()> {
    if hosts.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "INSERT INTO federation_known_to (user_id, host, inbox)
         SELECT DISTINCT ON (host) $1, host, inbox FROM unnest($2::text[], $3::text[]) AS t (host, inbox)
         ORDER BY host, inbox
         ON CONFLICT (user_id, host) DO NOTHING",
    )
    .bind(user_id)
    .bind(hosts)
    .bind(inboxes)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// The server of `inbox` took the farewell of `user_id`: it has nothing of the account any more.
pub(crate) async fn gone_from(tx: &mut PgConnection, user_id: Uuid, inbox: &str) -> AppResult<()> {
    let Some(host) = host_of(inbox) else { return Ok(()) };
    sqlx::query("DELETE FROM federation_known_to WHERE user_id = $1 AND host = $2")
        .bind(user_id)
        .bind(host)
        .execute(&mut *tx)
        .await?;
    Ok(())
}

/// Where each server that knows `user_id` is told: the shared inbox of its accounts as last read, and without
/// one the inbox something went to or came from first.
pub(crate) async fn inboxes(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT DISTINCT COALESCE(
                    (SELECT a.shared_inbox FROM federation_remote_actors a
                     WHERE a.host = k.host AND a.shared_inbox IS NOT NULL ORDER BY a.fetched_at DESC, a.uri LIMIT 1),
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
