//! Where an account is known (`federation_known_to`).
//!
//! A server that has read an account's actor has its key, and goes on believing that key whatever becomes of
//! the follow or the note it read the actor for. So where an account is known is written down where it
//! happens, and not only worked out from what still points there: with every delivery that is queued for the
//! account, before its first attempt and in the transaction that decides it ([`sent_to`]), and with what an
//! account elsewhere did to it that this server took ([`heard_from`]: it asked to follow or blocked it, answered,
//! liked or boosted a note, or voted in a poll). A row goes when the account's farewell was taken there
//! ([`gone_from`]), and with the account's federation ([`forget`]).
//!
//! A row is an address, and nothing more: the inbox the account that was written to or heard from named as
//! shared at that moment, or its own where it named none (an answer to a follow goes to the follower's own
//! inbox, and a hundred followers of one server are one server). After that no account stored here is found by
//! it and none is tied to it: accounts elsewhere change the inbox they name, begin or stop sharing one, and are
//! dropped here when idle, and a row that followed them would have to be moved each time by whoever changes
//! them. Instead, where the account is known is two things read together when it is told ([`inboxes`]): every
//! address written down, and the address, as it is now, of every account elsewhere that still has to do with
//! this one. The first remembers a server nothing points to any more; the second finds one that moved.
//!
//! An address is not a host and not a server: the sites of one network share a host and keep their own
//! accounts, and where each account has its own inbox, one may take what another refuses (the inbox of somebody
//! who blocked the account). So each address is told by itself, and one that took the farewell says nothing of
//! another.
//!
//! Not known: a server that only looked the account up and was sent nothing. What reads the actor without a
//! signature leaves no name, and one with a signature that nothing else follows is no reason to write to it.
//! And a server that nothing here points to any more, at an address it has left: nobody can know where it is.
use std::collections::HashSet;

use sqlx::PgConnection;
use tokuly_core::prelude::*;

use crate::delivery::host_of;
use crate::remote::RemoteActor;

/// Something of `user_id` is queued for `inboxes`.
pub(crate) async fn sent_to(tx: &mut PgConnection, user_id: Uuid, inboxes: &[&str]) -> AppResult<()> {
    write(tx, user_id, inboxes).await
}

/// `actor` did something to `user_id` that this server took.
pub(crate) async fn heard_from(tx: &mut PgConnection, user_id: Uuid, actor: &RemoteActor) -> AppResult<()> {
    write(tx, user_id, &[actor.delivery_inbox()]).await
}

/// The account `actor_uri` did something to `user_id` that this server took, and only its name is at hand.
pub(crate) async fn heard_from_uri(tx: &mut PgConnection, user_id: Uuid, actor_uri: &str) -> AppResult<()> {
    let inbox: Option<String> =
        sqlx::query_scalar("SELECT COALESCE(shared_inbox, inbox) FROM federation_remote_actors WHERE uri = $1")
            .bind(actor_uri)
            .fetch_optional(&mut *tx)
            .await?;
    match inbox {
        Some(inbox) => write(tx, user_id, &[&inbox]).await,
        None => Ok(()),
    }
}

/// Each inbox is written as the shared inbox its account names now, or as it is. A row that is there already is
/// neither written nor locked (`DO NOTHING` takes no lock on the row it meets): every delivery comes here, and an
/// edit that has its note would wait here for whoever turns federation off, who has been here and waits for the
/// notes. New ones are written in one order, so that two transactions that meet the same addresses for the first
/// time wait for each other in one direction.
async fn write(tx: &mut PgConnection, user_id: Uuid, inboxes: &[&str]) -> AppResult<()> {
    if inboxes.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "INSERT INTO federation_known_to (user_id, inbox)
         SELECT $1, t.inbox FROM (
             SELECT DISTINCT COALESCE(a.shared_inbox, g.inbox) AS inbox
             FROM unnest($2::text[]) AS g (inbox) LEFT JOIN federation_remote_actors a ON a.inbox = g.inbox) t
         ORDER BY t.inbox
         ON CONFLICT DO NOTHING",
    )
    .bind(user_id)
    .bind(inboxes)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// The farewell of `user_id` was taken at `inbox`: whoever is reached there has nothing of the account any more.
/// Other addresses stay, those of the same host too: each was sent the farewell itself and answers for itself.
/// Unless the account was turned on again since that farewell (`farewell` is its delivery), whether or not it is
/// off once more: a farewell that was on its way then cannot be called back, and what was done there since (a
/// follow) may be older or newer than its taking the farewell. Then it stays known, which costs one delivery and
/// loses nobody, and the farewell that is owed now answers for it.
pub(crate) async fn gone_from(tx: &mut PgConnection, user_id: Uuid, inbox: &str, farewell: Uuid) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM federation_known_to k WHERE k.user_id = $1 AND k.inbox = $2
         AND NOT EXISTS (SELECT 1 FROM federation_accounts f WHERE f.user_id = $1 AND f.enabled)
         AND NOT EXISTS (
             SELECT 1 FROM federation_deliveries taken JOIN federation_deliveries later
               ON later.user_id = taken.user_id AND later.inbox = taken.inbox AND later.kind = 'delete_actor'
              AND later.created_at > taken.created_at
             WHERE taken.id = $3)",
    )
    .bind(user_id)
    .bind(inbox)
    .bind(farewell)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// Of each of these accounts an `Update` for this inbox was cancelled because nothing could be sent
/// there ([`crate::missed`]).
pub(crate) async fn missed(tx: &mut PgConnection, cancelled: &[(Uuid, String)]) -> AppResult<()> {
    let (user_ids, inboxes): (Vec<Uuid>, Vec<&str>) = cancelled.iter().map(|(id, inbox)| (*id, inbox.as_str())).unzip();
    sqlx::query(
        "UPDATE federation_known_to k SET missed_since = now() FROM (
             SELECT user_id, inbox FROM federation_known_to JOIN unnest($1::uuid[], $2::text[]) AS t (user_id, inbox)
                 USING (user_id, inbox)
             WHERE missed_since IS NULL ORDER BY user_id, inbox FOR UPDATE OF federation_known_to) locked
         WHERE k.user_id = locked.user_id AND k.inbox = locked.inbox",
    )
    .bind(user_ids)
    .bind(inboxes)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// Every account known at one of `inboxes` has something to say there.
pub(crate) async fn missed_at(tx: &mut PgConnection, inboxes: &[String]) -> AppResult<()> {
    sqlx::query(
        "UPDATE federation_known_to k SET missed_since = now() FROM (
             SELECT user_id, inbox FROM federation_known_to WHERE inbox = ANY($1) AND missed_since IS NULL
             ORDER BY user_id, inbox FOR UPDATE) locked
         WHERE k.user_id = locked.user_id AND k.inbox = locked.inbox",
    )
    .bind(inboxes)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// An `Update` or the farewell of the account is queued for `inboxes`: it says all that they missed.
pub(crate) async fn telling(tx: &mut PgConnection, user_id: Uuid, inboxes: &[String]) -> AppResult<()> {
    sqlx::query(
        "UPDATE federation_known_to k SET missed_since = NULL FROM (
             SELECT inbox FROM federation_known_to WHERE user_id = $1 AND inbox = ANY($2) AND missed_since IS NOT NULL
             ORDER BY inbox FOR UPDATE) locked
         WHERE k.user_id = $1 AND k.inbox = locked.inbox",
    )
    .bind(user_id)
    .bind(inboxes)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// Those of `inboxes` that still have something to hear. The caller holds the account's lock, as everyone does who
/// queues it.
pub(crate) async fn still_missed(tx: &mut PgConnection, user_id: Uuid, inboxes: &[String]) -> AppResult<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT inbox FROM federation_known_to WHERE user_id = $1 AND inbox = ANY($2) AND missed_since IS NOT NULL",
    )
    .bind(user_id)
    .bind(inboxes)
    .fetch_all(&mut *tx)
    .await?)
}

/// The servers that have something to hear of the account and were not sent it; none of one that is off
/// ([`crate::missed`]).
pub(crate) async fn missing(tx: &mut PgConnection, user_id: Uuid) -> AppResult<HashSet<String>> {
    let inboxes: Vec<String> = sqlx::query_scalar(
        "SELECT k.inbox FROM federation_known_to k JOIN federation_accounts a USING (user_id)
             WHERE user_id = $1 AND k.missed_since IS NOT NULL AND a.enabled",
    )
    .bind(user_id)
    .fetch_all(&mut *tx)
    .await?;
    Ok(inboxes.iter().filter_map(|inbox| host_of(inbox)).collect())
}

/// The federation of `user_ids` is gone, with their actors: the next actor of such an account is another one,
/// with a key of its own, and nobody knows it yet.
pub(crate) async fn forget(tx: &mut PgConnection, user_ids: &[Uuid]) -> AppResult<()> {
    sqlx::query("DELETE FROM federation_known_to WHERE user_id = ANY($1)").bind(user_ids).execute(&mut *tx).await?;
    Ok(())
}

/// Where those that know `user_id` are told: at every address written down, and at the inbox, as it is now, of
/// every account elsewhere that has to do with the account (it follows or is followed, asked to, blocked it, did
/// something to a note of it, or is named in one). One delivery stands for the accounts that name the same
/// shared inbox (ActivityPub, 7.1.3) and for nobody else. An account that moved its inbox since it was written
/// to is told at both: the old address ends its own delivery and costs nothing more.
///
/// A block and what was done to a note are kept here when the account stops federating, the others are not. So
/// these two say where the account is known only while an address of their server is written down: each wrote
/// one when it was taken, and the row goes when the farewell was taken there, after which that server has
/// nothing of the account. One the farewell never reached keeps its row, and is found where it is now.
pub(crate) async fn inboxes(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Vec<String>> {
    // Whether the row of an account elsewhere outlasts the account's federation here.
    let linked: Vec<(String, bool)> = sqlx::query_as(
        "WITH linked AS (
             SELECT actor_uri, false AS kept FROM federation_followers WHERE user_id = $1
             UNION SELECT actor_uri, false FROM federation_following WHERE user_id = $1
             UNION SELECT actor_uri, false FROM federation_follow_requests WHERE user_id = $1
             UNION SELECT m.actor_uri, false FROM federation_notes n JOIN federation_note_mentions m USING (note_id)
                   WHERE n.author_id = $1 AND n.state = 'published'
             UNION SELECT actor_uri, true FROM federation_blocked_by WHERE user_id = $1
             UNION SELECT actor_uri, true FROM federation_interactions WHERE user_id = $1)
         SELECT COALESCE(a.shared_inbox, a.inbox), bool_and(linked.kept)
         FROM linked JOIN federation_remote_actors a ON a.uri = linked.actor_uri GROUP BY 1",
    )
    .bind(user_id)
    .fetch_all(&mut *tx)
    .await?;
    // After the accounts, never before: what comes in between the two writes its address with it, and is found here.
    let written: Vec<String> = sqlx::query_scalar("SELECT inbox FROM federation_known_to WHERE user_id = $1")
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
    let hosts: HashSet<String> = written.iter().filter_map(|inbox| host_of(inbox)).collect();
    let mut inboxes: HashSet<String> = written.into_iter().collect();
    inboxes.extend(
        linked
            .into_iter()
            .filter(|(inbox, kept)| !kept || host_of(inbox).is_some_and(|host| hosts.contains(&host)))
            .map(|(inbox, _)| inbox),
    );
    Ok(inboxes.into_iter().collect())
}

#[cfg(test)]
mod tests {
    use super::host_of;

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
