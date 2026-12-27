//! From the notes domain's events to deliveries for the followers and the
//! accounts elsewhere a note names ([`crate::mentions`]).
//!
//! A note is published (`Create`) when it becomes everyone's, whenever that is ([`Opening`]), once: as it reads then,
//! with the time it was posted. Edited publications are sent again (`Update`); one that is deleted, or that nobody
//! outside its audience may see any more (narrowed, for adults only, the account locked), is withdrawn (`Delete`). That is
//! final for the object other servers had: a note that becomes everyone's once more is published as another one, with an
//! ID of its own ([`Published`]), and nothing said of the one before is taken back or repeated. Not sent, only listed in the outbox: notes older than
//! the opt-in (a server that never took the farewell from before it still has some: their edits and withdrawals go
//! there), those that became everyone's after their author's account moved away, and those that only an unlock of
//! the account opens and that no other server had before.
//!
//! The new counts of its poll go out as an `Update` too ([`crate::polls`] says when). Of several `Update`s on their way
//! to a server only the newest is sent.
//!
//! Other servers take a post's files once, when it arrives. A note whose video
//! is still being made therefore waits for its file ([`Publish`]), for
//! [`VIDEO_WAIT`] at most; then it goes out with a link in the video's place.
//!
//! While its author is suspended a note is hidden, not withdrawn: nothing goes out for that. One that was to
//! go out meanwhile (it was scheduled, its video was still being made, an edit was on its way) is kept in
//! `federation_held_notes` and goes out when the suspension ends ([`crate::standing`]). What is withdrawn for
//! another reason meanwhile is withdrawn at once.
//!
//! Before it is published nothing about a note is told: a vote, an edit or a withdrawal that comes while it goes out
//! finds nothing other servers have. The note is therefore looked at once more when it is published
//! ([`Federation::look_once_more`]), and what it says otherwise by then is told. A change that is written in one
//! transaction with the question whether the note is published takes [`lock`] for it.
//!
//! Every handler reads the note as it is now through [`crate::PublicNotes`]
//! and moves `federation_notes` with one conditional statement, so an event
//! that comes twice, late, or after the note is gone changes nothing.
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::PgConnection;
use tokuly_core::{
    events::Event,
    jobs::{self, EnqueueOptions, JobKind, Kind},
    outbound::{SUBJECT_RESTRICTED_TOPIC, SUBJECT_UNRESTRICTED_TOPIC, SubjectDeleted},
    prelude::*,
};
use tokuly_proto::common::SubjectType;

use crate::{
    Federation,
    delivery::{self, Audience, Outgoing},
    documents::{self, Published},
    mentions,
    notes::PublicNote,
    polls,
};

/// The notes events this domain follows.
pub(crate) const NOTE_TOPICS: &[&str] = &[
    "notes.note.created",
    "notes.note.visibility_changed",
    "notes.note.edited",
    "notes.note.deleted",
    SUBJECT_RESTRICTED_TOPIC,
    SUBJECT_UNRESTRICTED_TOPIC,
];

#[derive(Debug, Deserialize)]
struct NoteEvent {
    note_id: Uuid,
    author_id: Uuid,
    #[serde(default)]
    version: Option<i32>,
    /// `notes.note.visibility_changed`: it comes from a lock or an unlock of the account.
    #[serde(default)]
    by_lock: Option<bool>,
}

/// How long a note waits for its video's file, and how often it is looked at.
/// A clip is made in minutes; the queue before it can be long.
pub(crate) const VIDEO_WAIT: chrono::Duration = chrono::Duration::hours(6);
const LOOK_AGAIN: chrono::Duration = chrono::Duration::seconds(20);

/// What made a note everyone's.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Opening {
    /// It was posted.
    Posted,
    /// Something about the note itself changed then: whom it is for, or its mark for adults.
    Changed { at: Time },
    /// Its author's account was unlocked. That opens all its notes at once, which are not all news to other servers:
    /// only those go out that they had before.
    Unlocked,
}

/// How a note goes out.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum Publication {
    /// The whole note, where it does not stand: never sent, or withdrawn.
    Whole(Opening),
    /// Its text or pictures changed; the version tells edits apart.
    Edit { version: i32 },
    /// The counts of its poll changed; `ended`: for the last time.
    Counts { ended: bool },
}

/// The job that publishes a note once its video's file is there. A note has one
/// at a time; what it says is read when it goes out.
pub(crate) struct Publish;

impl Kind for Publish {
    type Payload = PublishJob;
    const KIND: JobKind = JobKind::worker("federation.publish_note");

    fn key(job: &PublishJob) -> Option<String> {
        Some(job.note_id.to_string())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct PublishJob {
    pub note_id: Uuid,
    pub author_id: Uuid,
    pub publication: Publication,
    /// Until when it waits.
    pub until: Time,
}

/// What a transaction does while it holds [`lock`].
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Lock {
    /// Changes what the note says, and asks whether other servers have it.
    Change,
    /// Publishes it.
    Publish,
}

/// Until the transaction ends: a change to a note is there when it is published, or finds it published. For a note
/// that has no row to lock yet. Taken before the row.
pub(crate) async fn lock(tx: &mut PgConnection, note_id: Uuid, what: Lock) -> AppResult<()> {
    sqlx::query(match what {
        Lock::Change => "SELECT pg_advisory_xact_lock_shared(hashtextextended('federation-note:' || $1::text, 0))",
        Lock::Publish => "SELECT pg_advisory_xact_lock(hashtextextended('federation-note:' || $1::text, 0))",
    })
    .bind(note_id)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

impl Federation {
    pub async fn on_note_event(&self, event: &Event) -> AppResult<()> {
        // Withdrawals are handled even once the server stopped federating.
        let publishes = matches!(event.topic.as_str(), "notes.note.created" | "notes.note.edited");
        if publishes && !self.cfg.enabled {
            return Ok(());
        }
        if [SUBJECT_RESTRICTED_TOPIC, SUBJECT_UNRESTRICTED_TOPIC].contains(&event.topic.as_str()) {
            let marked: SubjectDeleted = event.data()?;
            return match marked.subject_type == SubjectType::SUBJECT_TYPE_NOTE as i32 {
                true => self.note_mark_changed(marked.subject_id, event.occurred_at).await,
                false => Ok(()),
            };
        }
        let Ok(payload) = event.data::<NoteEvent>() else {
            tracing::warn!(topic = %event.topic, "federation: unreadable notes event ignored");
            return Ok(());
        };
        match event.topic.as_str() {
            "notes.note.created" => self.note_posted(payload.note_id, payload.author_id).await,
            "notes.note.visibility_changed" => {
                let opening = match payload.by_lock {
                    Some(false) => Opening::Changed { at: event.occurred_at },
                    Some(true) | None => Opening::Unlocked,
                };
                self.note_reach_changed(payload.note_id, payload.author_id, opening).await
            }
            "notes.note.edited" => self.note_edited(payload.note_id, payload.author_id, payload.version).await,
            "notes.note.deleted" => self.note_deleted(payload.note_id, payload.author_id).await,
            _ => Ok(()),
        }
    }

    /// A new note: published if the author federates and everyone may see it.
    pub async fn note_posted(&self, note_id: Uuid, author_id: Uuid) -> AppResult<()> {
        self.publish(note_id, author_id, Publication::Whole(Opening::Posted), None).await
    }

    /// Who may see the note changed: withdrawn if it was published and is no longer everyone's, published if it is
    /// and does not stand elsewhere (`opening`: what made it so, if it is).
    pub async fn note_reach_changed(&self, note_id: Uuid, author_id: Uuid, opening: Opening) -> AppResult<()> {
        if self.withdraw_unless_everyones(note_id, author_id).await? {
            return Ok(());
        }
        self.publish(note_id, author_id, Publication::Whole(opening), None).await
    }

    /// A note became for adults only, or was no longer, at that time: other servers do not know their readers'
    /// ages, so with the mark it is nobody's there.
    pub async fn note_mark_changed(&self, note_id: Uuid, at: Time) -> AppResult<()> {
        let sent: Option<Uuid> = sqlx::query_scalar("SELECT author_id FROM federation_notes WHERE note_id = $1")
            .bind(note_id)
            .fetch_optional(&self.core.db)
            .await?;
        // The event does not name the author. Of a note that was never sent only one that is everyone's matters.
        let author = match (sent, self.notes().note(note_id).await?) {
            (Some(author_id), _) => Some(author_id),
            (None, Some(note)) => Some(note.author_id),
            (None, None) => self.notes().hidden_by_suspension(note_id).await?,
        };
        match author {
            Some(author_id) => self.note_reach_changed(note_id, author_id, Opening::Changed { at }).await,
            None => Ok(()),
        }
    }

    /// An edit of a published note goes out as an Update. It changes nothing about who may see the note: an edit that
    /// takes the mark for adults off is told as that too ([`Self::note_mark_changed`]).
    pub async fn note_edited(&self, note_id: Uuid, author_id: Uuid, version: Option<i32>) -> AppResult<()> {
        self.publish(note_id, author_id, Publication::Edit { version: version.unwrap_or_default() }, None).await
    }

    /// The body of the `federation.publish_note` job.
    pub(crate) async fn publish_waiting(&self, job: PublishJob) -> AppResult<()> {
        self.publish(job.note_id, job.author_id, job.publication, Some(job.until)).await
    }

    async fn everyones_note(&self, note_id: Uuid, author_id: Uuid) -> AppResult<Option<PublicNote>> {
        Ok(self.notes().note(note_id).await?.filter(|note| note.author_id == author_id))
    }

    /// Sends the note as it is now, if this publication is due: the whole note only where it does not stand, an edit
    /// only of what does. `waited_until`: it waited for its video, until then at most.
    pub(crate) async fn publish(
        &self,
        note_id: Uuid,
        author_id: Uuid,
        publication: Publication,
        waited_until: Option<Time>,
    ) -> AppResult<()> {
        let Some(actor) = self.presented(author_id).await? else { return Ok(()) };
        // Before the note is read: whether an `Update` was stored since is asked again under the lock.
        let known: Option<(Time, Option<String>, Option<String>)> = sqlx::query_as(
            "SELECT a.enabled_since, n.state, n.newest_update
             FROM federation_accounts a LEFT JOIN federation_notes n ON n.note_id = $1 WHERE a.user_id = $2",
        )
        .bind(note_id)
        .bind(author_id)
        .fetch_optional(&self.core.db)
        .await?;
        let Some((federates_since, state, newest_update)) = known else { return Ok(()) };
        let due = match (publication, state.as_deref()) {
            (Publication::Whole(opening), None) => opening != Opening::Unlocked,
            (Publication::Whole(_), Some(state)) => state == "withdrawn",
            (Publication::Edit { .. }, state) => matches!(state, Some("published" | "left")),
            (Publication::Counts { .. }, state) => state == Some("published"),
        };
        if !due {
            // Published already: this may be the repeat of a publication that broke off before it looked once more.
            return match state.as_deref() {
                Some("published") => self.look_once_more(note_id, author_id, actor.actor_id).await,
                _ => Ok(()),
            };
        }
        let until = waited_until.unwrap_or_else(|| chrono::Utc::now() + VIDEO_WAIT);
        let job = PublishJob { note_id, author_id, publication, until };
        let Some(note) = self.everyones_note(note_id, author_id).await? else {
            if self.notes().hidden_by_suspension(note_id).await? != Some(author_id) {
                return Ok(());
            }
            // Over, and the notes domain is still at showing the account's notes again.
            if !self.hold_note(&job).await? && chrono::Utc::now() < until {
                self.look_again(&job).await?;
            }
            return Ok(());
        };
        if let Publication::Whole(opening) = publication {
            // Everyone's since the account moved away: the notes domain lets nobody do that, but it may have been on
            // its way, or a mark was taken off. What was everyone's before still goes out, once its video is made, say.
            let opened_after = |moved: Time| match opening {
                Opening::Posted => note.created_at > moved,
                Opening::Changed { at } => at > moved,
                Opening::Unlocked => false,
            };
            let too_late = state.is_none() && actor.moved.as_ref().is_some_and(|moved| opened_after(moved.at));
            if note.created_at < federates_since || too_late {
                return Ok(());
            }
        }
        // Suspended since the note was read: nothing of it goes out.
        if actor.suspended {
            if !self.hold_note(&job).await? {
                self.look_again(&job).await?;
            }
            return Ok(());
        }
        if let Publication::Counts { ended } = publication {
            // Counts nobody is shown yet stay here, and of a poll that is over the end tells them.
            let due = note.poll.as_ref().is_some_and(|poll| poll.results_visible && (ended || !poll.closed));
            if !due {
                return Ok(());
            }
        } else if note.is_being_made() && chrono::Utc::now() < until {
            return self.look_again(&job).await;
        }
        let (mentioned, found) = match publication {
            Publication::Counts { .. } => {
                (self.mentioned_in([&note]).await?.remove(&note_id).unwrap_or_default(), Vec::new())
            }
            // Other servers may be asked who is named: before the transaction.
            _ => self.find_mentioned(&note).await?,
        };
        let mut tx = self.core.db.begin().await?;
        if matches!(publication, Publication::Whole(_)) {
            lock(&mut tx, note_id, Lock::Publish).await?;
        }
        // Decided by one conditional statement, whatever came in between.
        let standing: Option<(i32, bool, Option<String>)> = match publication {
            // `$3`: it was withdrawn when it was read. One that was published and withdrawn since is not what was read.
            Publication::Whole(_) => sqlx::query_as(
                "INSERT INTO federation_notes AS n (note_id, author_id, state)
                 SELECT $1, $2, 'published'
                 WHERE EXISTS (SELECT 1 FROM federation_accounts WHERE user_id = $2 AND enabled AND enabled_since = $4)
                 ON CONFLICT (note_id) DO UPDATE SET state = 'published', generation = n.generation + 1, newest_update = NULL
                 WHERE $3 AND n.author_id = $2 AND n.state = 'withdrawn' AND NOT n.deleted
                 RETURNING generation, true, newest_update",
            )
            .bind(note_id)
            .bind(author_id)
            .bind(state.is_some())
            .bind(federates_since),
            Publication::Edit { .. } | Publication::Counts { .. } => sqlx::query_as(
                "SELECT generation, state = 'published', newest_update FROM federation_notes
                 WHERE note_id = $1 AND author_id = $2 AND state <> 'withdrawn' FOR UPDATE",
            )
            .bind(note_id)
            .bind(author_id),
        }
        .fetch_optional(&mut *tx)
        .await?;
        let Some((generation, stands, newest_now)) = standing else { return Ok(()) };
        let published = Published { note_id, generation };
        // Nothing that says the poll runs is stored after its results, and no text or counts from before an `Update`
        // after that one, which would not be sent any more.
        let updated_since = !matches!(publication, Publication::Whole(_)) && newest_now != newest_update;
        if polls::ended_since(&note) || updated_since {
            tx.rollback().await?;
            return Box::pin(self.publish(note_id, author_id, publication, waited_until)).await;
        }
        mentions::remember(&mut tx, note_id, &found).await?;
        let (kind, activity, audience) = match publication {
            Publication::Edit { version } => {
                // One Update per edit and publication, however often the event comes.
                let update = documents::update(&self.urls, actor.actor_id, &note, &mentioned, generation, version);
                // Gone with the farewell of its account, it is only where that was not taken.
                ("update", update, if stands { Audience::NoteEdited(published) } else { Audience::NoteHeld(published) })
            }
            Publication::Counts { ended } => {
                let stamp = if ended { "ended".to_owned() } else { new_id().to_string() };
                let update = documents::update(&self.urls, actor.actor_id, &note, &mentioned, generation, stamp);
                ("update", update, Audience::NoteEdited(published))
            }
            _ => {
                let create = documents::create(&self.urls, actor.actor_id, &note, &mentioned, generation);
                ("create", create, Audience::Note(note_id))
            }
        };
        if kind == "update" {
            let newer = sqlx::query(
                "UPDATE federation_notes SET newest_update = $2
                 WHERE note_id = $1 AND NOT EXISTS (SELECT 1 FROM federation_deliveries WHERE activity_id = $2)",
            )
            .bind(note_id)
            .bind(activity["id"].as_str().unwrap_or_default())
            .execute(&mut *tx)
            .await?;
            if newer.rows_affected() == 0 {
                return Ok(()); // its event came again: it was sent
            }
        }
        let inboxes = delivery::inboxes(&mut tx, author_id, audience).await?;
        let out = Outgoing { user_id: author_id, kind, activity: &activity, note: Some(published) };
        delivery::queue(&mut tx, &out, &inboxes).await?;
        tx.commit().await?;
        // The note was read before, and other servers may have been asked since.
        self.look_once_more(note_id, author_id, actor.actor_id).await
    }

    /// Looks at a published note again. Whoever narrowed it, locked the account, edited it or voted while it went out
    /// found nothing published to withdraw or to send again: that is done now.
    async fn look_once_more(&self, note_id: Uuid, author_id: Uuid, actor_id: Uuid) -> AppResult<()> {
        if self.withdraw_unless_everyones(note_id, author_id).await? {
            return Ok(());
        }
        // Hidden with its suspended author: what it says goes out when that ends.
        let Some(note) = self.everyones_note(note_id, author_id).await? else { return Ok(()) };
        // What was said last, in this publication. Nothing: nobody was told, or it is long ago.
        let said: Option<(Option<Value>, i32)> = sqlx::query_as(
            "SELECT d.activity -> 'object', n.generation FROM federation_deliveries d JOIN federation_notes n USING (note_id, generation)
             WHERE d.user_id = $1 AND d.note_id = $2 AND d.kind IN ('create', 'update') AND n.state <> 'withdrawn'
             ORDER BY d.id DESC LIMIT 1",
        )
        .bind(author_id)
        .bind(note_id)
        .fetch_optional(&self.core.db)
        .await?;
        let Some((Some(mut said), generation)) = said else { return Ok(()) };
        let mentioned = self.mentioned_in([&note]).await?.remove(&note_id).unwrap_or_default();
        let mut says = documents::note_object(&self.urls, actor_id, &note, &mentioned, generation);
        if said == says {
            return Ok(());
        }
        for object in [&mut said, &mut says].into_iter().filter_map(Value::as_object_mut) {
            object.retain(|part, _| !polls::POLL_PARTS.contains(&part.as_str()));
        }
        if said == says {
            return self.counts_went_out_old(&note).await;
        }
        // Its event may still come: the same version is sent once.
        Box::pin(self.publish(note_id, author_id, Publication::Edit { version: note.version }, None)).await
    }

    /// Withdraws the note if it is no longer everyone's. Says whether it is not.
    async fn withdraw_unless_everyones(&self, note_id: Uuid, author_id: Uuid) -> AppResult<bool> {
        // Hidden with its suspended author it is still everyone's.
        let closed = self.everyones_note(note_id, author_id).await?.is_none()
            && self.notes().hidden_by_suspension(note_id).await?.is_none();
        if closed {
            self.withdraw_note(note_id, author_id, false).await?;
        }
        Ok(closed)
    }

    /// Has the job look at the note again a little later.
    async fn look_again(&self, job: &PublishJob) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let later = EnqueueOptions { run_at: Some(chrono::Utc::now() + LOOK_AGAIN) };
        jobs::enqueue(&mut tx, Publish, job, later).await?;
        tx.commit().await?;
        Ok(())
    }

    /// The note is gone for good, and so is what other servers did to it.
    pub async fn note_deleted(&self, note_id: Uuid, author_id: Uuid) -> AppResult<()> {
        self.withdraw_note(note_id, author_id, true).await?;
        for sql in [
            "DELETE FROM federation_interactions WHERE note_id = $1",
            "DELETE FROM federation_note_mentions WHERE note_id = $1",
            "DELETE FROM federation_held_notes WHERE note_id = $1",
        ] {
            sqlx::query(sql).bind(note_id).execute(&self.core.db).await?;
        }
        Ok(())
    }

    /// Sends a Delete for the note if it is published (`deleted`: it never
    /// comes back). Goes out whatever the account's standing. A publication that does not stand any more may still be held
    /// somewhere: its own `Delete` was given up on there, or the farewell of its account was not taken and is not sent any
    /// more once the account is on again. There another `Delete` goes.
    async fn withdraw_note(&self, note_id: Uuid, author_id: Uuid, deleted: bool) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let withdrawn: Option<(bool, i32)> = sqlx::query_as(
            "UPDATE federation_notes f SET state = 'withdrawn', deleted = f.deleted OR $3
             FROM (SELECT note_id, state FROM federation_notes WHERE note_id = $1 AND author_id = $2 FOR UPDATE) before
             WHERE f.note_id = before.note_id
             RETURNING before.state = 'published', f.generation",
        )
        .bind(note_id)
        .bind(author_id)
        .bind(deleted)
        .fetch_optional(&mut *tx)
        .await?;
        let Some((stood, generation)) = withdrawn else { return Ok(()) };
        // What the note said leaves the delivery log at once.
        delivery::forget_notes(&mut tx, author_id, Some(note_id)).await?;
        let actor_id: Option<Uuid> = sqlx::query_scalar("SELECT actor_id FROM federation_accounts WHERE user_id = $1")
            .bind(author_id)
            .fetch_optional(&mut *tx)
            .await?;
        if let Some(actor_id) = actor_id {
            let standing = stood.then_some(Published { note_id, generation });
            let ended = delivery::held_publications(&mut tx, note_id).await?;
            let gone = ended
                .into_iter()
                .filter(|publication| Some(*publication) != standing)
                .map(|publication| (publication, Audience::NoteHeld(publication)))
                .chain(standing.map(|publication| (publication, Audience::NoteGone(publication))));
            for (publication, audience) in gone {
                let mut inboxes = delivery::inboxes(&mut tx, author_id, audience).await?;
                delivery::not_being_told(&mut tx, publication, &mut inboxes).await?;
                let delete = documents::delete(&self.urls, actor_id, publication, new_id());
                let out = Outgoing { user_id: author_id, kind: "delete", activity: &delete, note: Some(publication) };
                delivery::queue(&mut tx, &out, &inboxes).await?;
            }
        }
        tx.commit().await?;
        Ok(())
    }
}
