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
//! What knows the account is an inbox, one row each, as it was reached or heard from: where accounts share an
//! inbox that is one row, and where each has its own, one may take what another refuses (the inbox of somebody
//! who blocked the account), so none stands for the others. Nor does a host stand for a server: the sites of one
//! network share a host and keep their own accounts. Where each is told is chosen when it is told ([`inboxes`]),
//! and when an account elsewhere is no longer stored here, what it was reached at is carried to the inbox it
//! shared ([`accounts_gone`]).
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

/// The farewell of `user_id` was taken at `inbox`: whoever is reached there has nothing of the account any more.
/// That is the row of the inbox itself, and the rows of accounts that name it as the inbox they share. Other
/// inboxes of the same host stay: a host is not always one server (sites of one network each keep their own
/// accounts), and each of them is sent the farewell itself. Unless the account is federated again by now: a
/// farewell that was on its way when it was turned on again cannot be called back, and what was done there since
/// (a follow) may be older or newer than its taking the farewell. Then it stays known, which costs one delivery
/// and loses nobody.
pub(crate) async fn gone_from(tx: &mut PgConnection, user_id: Uuid, inbox: &str) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM federation_known_to k WHERE k.user_id = $1
         AND (k.inbox = $2 OR EXISTS (SELECT 1 FROM federation_remote_actors a
                                      WHERE a.inbox = k.inbox AND a.shared_inbox = $2))
         AND NOT EXISTS (SELECT 1 FROM federation_accounts f WHERE f.user_id = $1 AND f.enabled)",
    )
    .bind(user_id)
    .bind(inbox)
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

/// Accounts elsewhere are not stored here any more (deleted there, or idle): `gone` has the inbox of each and the
/// inbox it said it shared. What knew an account here through such an inbox is known by the shared one from now
/// on, which outlives the account; an inbox of its own with no shared one stays, as the only way there.
pub(crate) async fn accounts_gone(tx: &mut PgConnection, gone: &[(String, Option<String>)]) -> AppResult<()> {
    let (own, shared): (Vec<&str>, Vec<&str>) =
        gone.iter().filter_map(|(own, shared)| Some((own.as_str(), shared.as_deref()?))).unzip();
    if own.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "INSERT INTO federation_known_to (user_id, host, inbox)
         SELECT DISTINCT k.user_id, k.host, g.shared FROM unnest($1::text[], $2::text[]) AS g (own, shared)
         JOIN federation_known_to k ON k.inbox = g.own
         ORDER BY k.host, g.shared
         ON CONFLICT DO NOTHING",
    )
    .bind(&own)
    .bind(&shared)
    .execute(&mut *tx)
    .await?;
    sqlx::query("DELETE FROM federation_known_to WHERE inbox = ANY($1)").bind(&own).execute(&mut *tx).await?;
    Ok(())
}

/// Where those that know `user_id` are told: at every inbox the account is known by, and in place of the inbox
/// of an account stored here, at the inbox that account says it shares. One delivery stands only for the accounts
/// that name the same shared inbox (ActivityPub, 7.1.3), never for a host: accounts of one host may belong to
/// servers that keep their own (the sites of one network), and where each account has its own inbox, one may
/// refuse what another takes. An inbox that is gone ends only its own delivery.
pub(crate) async fn inboxes(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT DISTINCT COALESCE(a.shared_inbox, k.inbox)
         FROM federation_known_to k LEFT JOIN federation_remote_actors a ON a.inbox = k.inbox
         WHERE k.user_id = $1",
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
