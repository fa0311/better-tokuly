//! Suspended accounts: hidden on other servers until the suspension ends, never said farewell to.
//!
//! ActivityPub has no word for it. Its only way to take an account back, `Delete`, is for good (6.4), and servers
//! drop the account, its posts and every follow with it. Mastodon defined one, and this server says and hears the
//! same: the actor's document stays, has `suspended` (`toot:suspended`) and shows nothing else of the account, and an
//! `Update` of it tells every server that knows the account ([`Audience::KnownTo`]). When the suspension
//! ends the document is whole again and another `Update` tells the same servers. Followers and follows stay on both
//! sides all along. The farewell is for an account that is erased, or turned off by its owner.
//!
//! Meanwhile nothing of the account goes out but what takes something back (the `Delete` of a note, the `Undo` of a
//! follow, the `Reject` of a follower). What was to go out waits here and goes out afterwards: deliveries already queued
//! (`held`), and notes that were not (`federation_held_notes`). Each looks again then at whether it is still wanted, and
//! a note whether that server is still to be sent it. A suspension may never end, so notes and votes wait [`KEPT_DAYS`] at most.
//!
//! What other servers were told is kept with the account: whether it is suspended (`told_suspended`) and where it
//! lives (`told_moved_to`, see [`crate::leaving`]). [`Federation::sync_standing`] compares both with how the account
//! stands now, under the row's lock, so events that come twice, late or in the other order change nothing, and a
//! pass every hour finds what no event brought, and a move that ended while nobody could be told. A server that nothing
//! could be sent to is told later ([`crate::missed`]): the two say what was queued for everyone.
use serde_json::Value;
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions},
    prelude::*,
};
use tokuly_identity::moves;
use tokuly_social::lock_copies;

use crate::{
    Federation,
    accounts::digest_of,
    delivery::{self, Audience, Deliver, DeliverJob, DeliveryRow},
    documents::{self, LocalActor, Published},
    handover,
    publishing::{Publication, Publish, PublishJob, VIDEO_WAIT},
};

/// How long after the `Update` that ends a suspension the rest follows: a server drops what an account it still
/// takes for suspended sends. The same after one with a new key ([`crate::handover`]). By then the `Update` was tried three times, so a server that restarts misses nothing.
pub(crate) const AFTER_THE_UPDATE: chrono::Duration = chrono::Duration::minutes(10);
/// How long after a note an edit of it follows, where both waited.
const EDITS_AFTER_NOTES: chrono::Duration = chrono::Duration::minutes(1);
/// How many days a note or a vote waits for the end of a suspension. Mastodon deletes what it has of an account after as many
/// days of suspension.
const KEPT_DAYS: i32 = 30;

/// An account that other servers may know, as it stands while `tx` holds its row.
pub(crate) struct Standing {
    pub tx: Transaction<'static, Postgres>,
    pub account: LocalActor,
    /// Its actor document.
    pub person: Value,
    /// What other servers were last told.
    told_suspended: bool,
    told_moved_to: Option<String>,
}

/// Whether the account is suspended now; `None`: erased. The caller holds the lock of its `federation_accounts` row,
/// so what it does with the answer comes before or after [`Federation::sync_standing`] as a whole.
async fn suspended_now(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Option<bool>> {
    Ok(sqlx::query_scalar("SELECT banned_at IS NOT NULL FROM users WHERE id = $1 AND deleted_at IS NULL")
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?)
}

/// Shares the lock of the account's row; whether it is suspended now. `None`: it does not federate any more.
async fn share_standing(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Option<bool>> {
    let enabled: Option<bool> =
        sqlx::query_scalar("SELECT enabled FROM federation_accounts WHERE user_id = $1 FOR SHARE")
            .bind(user_id)
            .fetch_optional(&mut *tx)
            .await?;
    match enabled {
        Some(true) => suspended_now(tx, user_id).await,
        _ => Ok(None),
    }
}

/// The account leaves the fediverse: nothing that waited goes out. Returns the votes among it, of which only the ID and
/// type are kept, as of every settled one.
pub(crate) async fn drop_held(tx: &mut PgConnection, user_id: Uuid) -> AppResult<Vec<Value>> {
    sqlx::query("DELETE FROM federation_held_notes WHERE author_id = $1").bind(user_id).execute(&mut *tx).await?;
    let dropped: Vec<Option<Value>> = sqlx::query_scalar(
        "UPDATE federation_deliveries d
         SET status = 'cancelled', last_error = 'the account does not federate', completed_at = now(),
             activity = CASE WHEN d.kind = 'vote'
                             THEN jsonb_build_object('id', was.activity -> 'id', 'type', was.activity -> 'type') ELSE d.activity END
         FROM (SELECT id, activity FROM federation_deliveries WHERE user_id = $1 AND status = 'held' FOR UPDATE) was
         WHERE d.id = was.id RETURNING CASE WHEN d.kind = 'vote' THEN was.activity END",
    )
    .bind(user_id)
    .fetch_all(&mut *tx)
    .await?;
    Ok(dropped.into_iter().flatten().collect())
}

/// What waited for the end of the suspension goes out.
async fn release(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
    drop_unaddressed(tx, user_id).await?;
    let due = chrono::Utc::now() + AFTER_THE_UPDATE;
    let edits_due = due + EDITS_AFTER_NOTES;
    let at = |time| EnqueueOptions { run_at: Some(time) };
    let mut batches: Vec<Uuid> = sqlx::query_scalar(
        "UPDATE federation_deliveries SET status = 'pending', retry_at = CASE WHEN kind = 'update' THEN $3 ELSE $2 END
         WHERE user_id = $1 AND status = 'held' RETURNING batch",
    )
    .bind(user_id)
    .bind(due)
    .bind(edits_due)
    .fetch_all(&mut **tx)
    .await?;
    batches.sort_unstable();
    batches.dedup();
    let deliver: Vec<DeliverJob> = batches.into_iter().map(|batch| DeliverJob { batch }).collect();
    jobs::enqueue_all(tx, Deliver, &deliver, at(due)).await?;
    let notes: Vec<(Uuid, sqlx::types::Json<Publication>)> =
        sqlx::query_as("DELETE FROM federation_held_notes WHERE author_id = $1 RETURNING note_id, publication")
            .bind(user_id)
            .fetch_all(&mut **tx)
            .await?;
    let until = due + VIDEO_WAIT;
    let (edits, publications): (Vec<PublishJob>, Vec<PublishJob>) = notes
        .into_iter()
        .map(|(note_id, publication)| PublishJob { note_id, author_id: user_id, publication: publication.0, until })
        .partition(|job| matches!(job.publication, Publication::Edit { .. } | Publication::Counts { .. }));
    jobs::enqueue_all(tx, Publish, &publications, at(due)).await?;
    jobs::enqueue_all(tx, Publish, &edits, at(edits_due)).await
}

/// Notes that waited do not go to servers that would not be sent them now: whoever followed there left, moved, or one
/// of the two blocked the other. Asked once, here: a suspension lasts longer than any other wait of a delivery.
async fn drop_unaddressed(tx: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    let waiting: Vec<(Uuid, i32, String)> = sqlx::query_as(
        "SELECT DISTINCT note_id, generation, kind FROM federation_deliveries
         WHERE user_id = $1 AND status = 'held' AND kind IN ('create', 'update') AND note_id IS NOT NULL",
    )
    .bind(user_id)
    .fetch_all(&mut *tx)
    .await?;
    for (note_id, generation, kind) in waiting {
        let note = Published { note_id, generation };
        let audience = if kind == "create" { Audience::Note(note_id) } else { Audience::NoteEdited(note) };
        let inboxes = delivery::inboxes(tx, user_id, audience).await?;
        sqlx::query(
            "UPDATE federation_deliveries
             SET status = 'cancelled', last_error = 'nobody there is sent it any more', completed_at = now()
             WHERE user_id = $1 AND note_id = $2 AND generation = $5 AND kind = $3 AND status = 'held' AND inbox <> ALL($4)",
        )
        .bind(user_id)
        .bind(note_id)
        .bind(kind)
        .bind(inboxes)
        .bind(generation)
        .execute(&mut *tx)
        .await?;
    }
    Ok(())
}

impl Federation {
    /// Tells the servers that know the account that it is suspended, or no longer is, and where it lives, if they were
    /// last told otherwise; with the end of a suspension, what waited for it goes out. Idempotent.
    pub async fn sync_standing(&self, user_id: Uuid) -> AppResult<()> {
        // While the server does not federate nobody is told; the hourly pass does once it federates again.
        let Some(Standing { mut tx, account, person, told_suspended, told_moved_to }) =
            self.as_it_stands(user_id).await?
        else {
            return Ok(());
        };
        let suspended = account.suspended;
        // The document of a suspended account does not say where it lives: that is told with the end.
        if told_suspended != suspended || (!suspended && told_moved_to.as_deref() != account.moved_to()) {
            sqlx::query(
                "UPDATE federation_accounts SET told_suspended = $2, announced = $3,
                        told_moved_to = CASE WHEN $2 THEN told_moved_to ELSE $4 END WHERE user_id = $1",
            )
            .bind(user_id)
            .bind(suspended)
            .bind(digest_of(&person))
            .bind(account.moved_to())
            .execute(&mut *tx)
            .await?;
            let update = documents::update_actor(&self.urls, account.actor_id, person, new_id());
            handover::tell_everyone(&mut tx, user_id, &update).await?;
        }
        if !suspended {
            release(&mut tx, user_id).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// The account's row, locked, and its actor as it reads at that moment. `None`: other servers may not know it now.
    pub(crate) async fn as_it_stands(&self, user_id: Uuid) -> AppResult<Option<Standing>> {
        loop {
            let Some(account) = self.presented(user_id).await? else { return Ok(None) };
            let person = self.actor_document(&account).await?;
            let mut tx = self.core.db.begin().await?;
            let kept: Option<(bool, Option<String>, String)> = sqlx::query_as(
                "SELECT told_suspended, told_moved_to, public_key_pem FROM federation_accounts
                 WHERE user_id = $1 AND enabled FOR UPDATE",
            )
            .bind(user_id)
            .fetch_optional(&mut *tx)
            .await?;
            let (Some((told_suspended, told_moved_to, key)), Some(suspended)) =
                (kept, suspended_now(&mut tx, user_id).await?)
            else {
                return Ok(None);
            };
            let moved_to = moves::moved_to(&mut *tx, user_id).await?.map(|moved| moved.target_uri);
            let is_current = suspended == account.suspended
                && key == account.public_key_pem
                && moved_to.as_deref() == account.moved_to();
            // Otherwise it changed since the document was made.
            if is_current {
                return Ok(Some(Standing { tx, account, person, told_suspended, told_moved_to }));
            }
        }
    }

    /// [`Self::sync_standing`] for every account whose servers were told otherwise than it stands, or for which
    /// something still waits after its suspension, whether or not another's fails. Every hour (`workers`).
    pub async fn sync_standings(&self) -> AppResult<()> {
        let (moved, moved_to): (Vec<Uuid>, Vec<String>) = moves::standing(&self.core.db).await?.into_iter().unzip();
        let behind: Vec<Uuid> = sqlx::query_scalar(
            "SELECT a.user_id FROM federation_accounts a JOIN users u ON u.id = a.user_id
             LEFT JOIN unnest($1::uuid[], $2::text[]) AS m (user_id, target_uri) ON m.user_id = a.user_id
             WHERE a.enabled AND u.deleted_at IS NULL
               AND (a.told_suspended <> (u.banned_at IS NOT NULL)
                    OR (u.banned_at IS NULL
                        AND (a.told_moved_to IS DISTINCT FROM m.target_uri
                             OR EXISTS (SELECT 1 FROM federation_held_notes h WHERE h.author_id = a.user_id)
                             OR EXISTS (SELECT 1 FROM federation_deliveries d
                                        WHERE d.user_id = a.user_id AND d.status = 'held'))))",
        )
        .bind(moved)
        .bind(moved_to)
        .fetch_all(&self.core.db)
        .await?;
        lock_copies::bring_in_line(behind, |user_id| self.sync_standing(user_id)).await.map(drop)
    }

    /// Drops what has waited too long for the end of a suspension, and the answers to follows that ended meanwhile
    /// (whoever follows and unfollows again and again would pile them up). Every hour (`delivery`'s purge).
    pub(crate) async fn forget_outdated(&self) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        for sql in [
            "DELETE FROM federation_deliveries WHERE status = 'held' AND kind IN ('create', 'update')
             AND created_at < now() - make_interval(days => $1)",
            "DELETE FROM federation_held_notes WHERE created_at < now() - make_interval(days => $1)",
        ] {
            sqlx::query(sql).bind(KEPT_DAYS).execute(&mut *tx).await?;
        }
        let votes: Vec<Value> = sqlx::query_scalar(
            "DELETE FROM federation_deliveries WHERE status = 'held' AND kind = 'vote'
             AND created_at < now() - make_interval(days => $1) RETURNING activity",
        )
        .bind(KEPT_DAYS)
        .fetch_all(&mut *tx)
        .await?;
        for vote in votes {
            self.vote_failed(&mut tx, &vote).await?;
        }
        sqlx::query(
            "DELETE FROM federation_deliveries d WHERE d.status = 'held' AND d.kind = 'accept' AND NOT EXISTS (
                 SELECT 1 FROM federation_followers f
                 WHERE f.user_id = d.user_id AND f.follow_id = d.activity -> 'object' ->> 'id')",
        )
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }

    /// Whether the note is one of a federating account that only its suspension hides.
    pub(crate) async fn suspended_author_of(&self, note_id: Uuid) -> AppResult<bool> {
        match self.notes().hidden_by_suspension(note_id).await? {
            Some(author) => Ok(self.presented(author).await?.is_some()),
            None => Ok(false),
        }
    }

    /// Keeps a delivery until the account is no longer suspended. If that ended since it was
    /// looked at, it goes out with the rest.
    pub(crate) async fn hold_delivery(&self, delivery: &DeliveryRow) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let suspended = match delivery.user_id {
            Some(user_id) => share_standing(&mut tx, user_id).await?,
            None => None,
        };
        sqlx::query(
            "UPDATE federation_deliveries SET claimed_at = NULL, retry_at = CASE WHEN NOT $2 THEN $3 END,
                    status = CASE WHEN $2 THEN 'held' ELSE 'pending' END
             WHERE id = $1 AND status IN ('pending', 'retrying')",
        )
        .bind(delivery.id)
        .bind(suspended == Some(true))
        .bind(chrono::Utc::now() + AFTER_THE_UPDATE)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }

    /// Keeps a note that is to go out until its author is no longer suspended. False: they are not suspended (any more).
    pub(crate) async fn hold_note(&self, job: &PublishJob) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        match share_standing(&mut tx, job.author_id).await? {
            Some(true) => {}
            Some(false) => return Ok(false),
            None => return Ok(true), // left, or erased: nothing goes out
        }
        sqlx::query(
            "INSERT INTO federation_held_notes (note_id, author_id, publication) VALUES ($1, $2, $3)
             ON CONFLICT (note_id) DO UPDATE SET publication = EXCLUDED.publication
             -- An edit that waits says the counts too.
             WHERE NOT EXCLUDED.publication ? 'counts' OR federation_held_notes.publication ? 'counts'",
        )
        .bind(job.note_id)
        .bind(job.author_id)
        .bind(sqlx::types::Json(job.publication))
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(true)
    }
}
