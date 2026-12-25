//! Suspended accounts: hidden on other servers until the suspension ends, never said farewell to.
//!
//! ActivityPub has no word for it. Its only way to take an account back, `Delete`, is for good (6.4), and servers
//! drop the account, its posts and every follow with it. Mastodon defined one, and this server says and hears the
//! same: the actor's document stays, has `suspended` (`toot:suspended`) and shows nothing else of the account, and an
//! `Update` of it tells whoever may hold something of the account ([`Audience::EveryoneTold`]). When the suspension
//! ends the document is whole again and another `Update` tells the same servers. Followers and follows stay on both
//! sides all along. The farewell is for an account that is erased, or turned off by its owner.
//!
//! Meanwhile nothing of the account goes out but what takes something back (the `Delete` of a note, the `Undo` of a
//! follow). What was to go out waits here and goes out afterwards: deliveries already queued (`held`), and notes that
//! were not (`federation_held_notes`). Each looks again then at whether it is still wanted.
//!
//! What other servers were told is kept with the account (`told_suspended`). [`Federation::sync_standing`] compares
//! it with how the account stands now, under the row's lock, so events that come twice, late or in the other order
//! change nothing, and a pass every hour finds what no event brought.
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions},
    prelude::*,
};

use crate::{
    Federation,
    accounts::digest_of,
    delivery::{self, Audience, Deliver, DeliverJob, DeliveryRow, Outgoing},
    documents,
    publishing::{Publication, Publish, PublishJob, VIDEO_WAIT},
};

/// How long after the `Update` that ends a suspension the rest follows: a server drops what an account it still
/// takes for suspended sends. Where the `Update` has to be tried again, the rest is tried again after it too.
const AFTER_THE_UPDATE: chrono::Duration = chrono::Duration::minutes(1);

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

/// The account leaves the fediverse: nothing that waited goes out.
pub(crate) async fn drop_held(tx: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    for sql in [
        "DELETE FROM federation_held_notes WHERE author_id = $1",
        "UPDATE federation_deliveries
         SET status = 'cancelled', last_error = 'the account does not federate', completed_at = now()
         WHERE user_id = $1 AND status = 'held'",
    ] {
        sqlx::query(sql).bind(user_id).execute(&mut *tx).await?;
    }
    Ok(())
}

/// What waited for the end of the suspension goes out.
async fn release(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
    let due = chrono::Utc::now() + AFTER_THE_UPDATE;
    let soon = || EnqueueOptions { run_at: Some(due) };
    let mut batches: Vec<Uuid> = sqlx::query_scalar(
        "UPDATE federation_deliveries SET status = 'pending', retry_at = $2 WHERE user_id = $1 AND status = 'held'
         RETURNING batch",
    )
    .bind(user_id)
    .bind(due)
    .fetch_all(&mut **tx)
    .await?;
    batches.sort_unstable();
    batches.dedup();
    let deliver: Vec<DeliverJob> = batches.into_iter().map(|batch| DeliverJob { batch }).collect();
    jobs::enqueue_all(tx, Deliver, &deliver, soon()).await?;
    let notes: Vec<(Uuid, sqlx::types::Json<Publication>)> =
        sqlx::query_as("DELETE FROM federation_held_notes WHERE author_id = $1 RETURNING note_id, publication")
            .bind(user_id)
            .fetch_all(&mut **tx)
            .await?;
    let until = due + VIDEO_WAIT;
    let publish: Vec<PublishJob> = notes
        .into_iter()
        .map(|(note_id, publication)| PublishJob { note_id, author_id: user_id, publication: publication.0, until })
        .collect();
    jobs::enqueue_all(tx, Publish, &publish, soon()).await
}

impl Federation {
    /// Tells the servers that may hold something of the account that it is suspended, or no longer is, if they were
    /// last told otherwise; with the end, what waited for it goes out. Idempotent.
    pub async fn sync_standing(&self, user_id: Uuid) -> AppResult<()> {
        loop {
            // While the server does not federate nobody is told; the hourly pass does once it federates again.
            let Some(account) = self.presented(user_id).await? else { return Ok(()) };
            let person = self.actor_document(&account).await?;
            let mut tx = self.core.db.begin().await?;
            let kept: Option<(bool, String)> = sqlx::query_as(
                "SELECT told_suspended, public_key_pem FROM federation_accounts WHERE user_id = $1 AND enabled FOR UPDATE",
            )
            .bind(user_id)
            .fetch_optional(&mut *tx)
            .await?;
            let (Some((told, key)), Some(suspended)) = (kept, suspended_now(&mut tx, user_id).await?) else {
                return Ok(());
            };
            if suspended != account.suspended || key != account.public_key_pem {
                continue; // changed since the document was made
            }
            if told != suspended {
                sqlx::query("UPDATE federation_accounts SET told_suspended = $2, announced = $3 WHERE user_id = $1")
                    .bind(user_id)
                    .bind(suspended)
                    .bind(digest_of(&person))
                    .execute(&mut *tx)
                    .await?;
                let update = documents::update_actor(&self.urls, account.actor_id, person, new_id());
                let inboxes = delivery::inboxes(&mut tx, user_id, Audience::EveryoneTold).await?;
                let out = Outgoing { user_id, kind: "update_actor", activity: &update, note: None };
                delivery::queue(&mut tx, &out, &inboxes).await?;
            }
            if !suspended {
                release(&mut tx, user_id).await?;
            }
            tx.commit().await?;
            return Ok(());
        }
    }

    /// [`Self::sync_standing`] for every account whose servers were told otherwise than it stands, or for which
    /// something still waits after its suspension. Every hour (`workers`).
    pub async fn sync_standings(&self) -> AppResult<()> {
        let behind: Vec<Uuid> = sqlx::query_scalar(
            "SELECT a.user_id FROM federation_accounts a JOIN users u ON u.id = a.user_id
             WHERE a.enabled AND u.deleted_at IS NULL
               AND (a.told_suspended <> (u.banned_at IS NOT NULL)
                    OR (u.banned_at IS NULL
                        AND (EXISTS (SELECT 1 FROM federation_held_notes h WHERE h.author_id = a.user_id)
                             OR EXISTS (SELECT 1 FROM federation_deliveries d
                                        WHERE d.user_id = a.user_id AND d.status = 'held'))))",
        )
        .fetch_all(&self.core.db)
        .await?;
        for user_id in behind {
            self.sync_standing(user_id).await?;
        }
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
    /// looked at, it is due again.
    pub(crate) async fn hold_delivery(&self, delivery: &DeliveryRow) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let suspended = match delivery.user_id {
            Some(user_id) => share_standing(&mut tx, user_id).await?,
            None => None,
        };
        sqlx::query(
            "UPDATE federation_deliveries SET claimed_at = NULL, retry_at = NULL,
                    status = CASE WHEN $2 THEN 'held' ELSE 'pending' END
             WHERE id = $1 AND status IN ('pending', 'retrying')",
        )
        .bind(delivery.id)
        .bind(suspended == Some(true))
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
             ON CONFLICT (note_id) DO UPDATE SET publication = EXCLUDED.publication",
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
