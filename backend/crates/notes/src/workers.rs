//! Background work of the notes domain: reacting to other domains' events,
//! expiring stories and ranking hashtags.
use std::time::Duration;

use tokuly_core::{
    events::{self, ConsumeOptions, Event},
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick, Turns},
    outbound::{SUBJECT_RESTRICTED_TOPIC, SUBJECT_UNRESTRICTED_TOPIC, SubjectDeleted},
    prelude::*,
    takedown::RESTORED_TOPIC,
};
use tokuly_identity::maintenance::UserRef;
use tokuly_proto::common::SubjectType;
use tokuly_social::events::BlockChanged;

use crate::{
    Notes,
    events::{
        ASSET_DELETED, AssetDeleted, CONTENT_REMOVED, FOLLOW_SETTINGS_CHANGED, NOTE_ANSWER_REMOVED, NOTE_ASKED,
        NoteAnswerRemoved, NoteAsked, STORY_EXPIRED, StoryExpired, USER_BANNED, USER_BLOCKED, USER_DELETED,
        USER_UNBANNED,
    },
    posting::{AntennaMatch, AntennaMatchJob, PostNotify, PostNotifyJob},
};

/// Drops posts from other servers past `remote_retention_days`, every hour.
struct RemoteRetention;

impl Kind for RemoteRetention {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("notes.remote_retention");
}

/// Closes the polls, the answers nobody gave and posts the scheduled notes whose time has come, every `schedule_interval_seconds`.
struct Due;

impl Kind for Due {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("notes.due");
}

/// Moves the stories that are over to the archive, every `story_expiry_interval_seconds`.
struct ExpireStories;

impl Kind for ExpireStories {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("notes.expire_stories");
}

/// Lists or unlists the notes of accounts whose suspension, or its end, was not heard of, every hour.
struct AuthorStanding;

impl Kind for AuthorStanding {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("notes.author_standing");
}

/// Ranks the hashtags, every `trend_interval_seconds`.
struct Trends;

impl Kind for Trends {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("notes.trends");
}

impl Notes {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let time_limit = Duration::from_secs(5 * 60);
        let notes = self.clone();
        // Run again: `note_recipients` says who was told, in the transaction that tells them.
        self.core.jobs.serve(PostNotify, ServeOptions::default(), move |job: PostNotifyJob| {
            let notes = notes.clone();
            async move { notes.notify_post(job.note_id).await.map(drop) }
        });

        let notes = self.clone();
        // Run again: a note that an antenna has is neither collected nor announced again.
        self.core.jobs.serve(AntennaMatch, ServeOptions { concurrency: 4, time_limit }, move |job: AntennaMatchJob| {
            let notes = notes.clone();
            async move { notes.match_antennas(job.note_id).await.map(drop) }
        });

        let notes = self.clone();
        // Run again: what is past its retention is gone.
        self.core.jobs.every(RemoteRetention, Schedule::HourlyAt(13), move || {
            let notes = notes.clone();
            async move {
                match notes.purge_remote().await? {
                    0 => {}
                    purged => tracing::info!(purged, "posts from other servers past their retention dropped"),
                }
                Ok(())
            }
        });

        let notes = self.clone();
        // Run again: a poll is closed once, and a draft that was posted is gone.
        self.core.jobs.every(Due, Schedule::about(self.cfg.schedule_interval_seconds, 0), move || {
            let notes = notes.clone();
            async move {
                let mut turns = Turns::new("notes that are due");
                let closed = turns.took("polls", notes.close_polls().await).unwrap_or(0)
                    + turns.took("polls of other servers", notes.close_remote_polls().await).unwrap_or(0);
                turns.took("answers of Tokuly Bot nobody gave", notes.close_answers().await);
                let posted = turns.took("scheduled notes", notes.publish_due_drafts().await).unwrap_or(0);
                if closed + posted > 0 {
                    tracing::info!(closed, posted, "polls closed and scheduled notes posted");
                }
                turns.end()
            }
        });

        let notes = self.clone();
        // Run again: they are in the archive.
        self.core.jobs.every(ExpireStories, Schedule::about(self.cfg.story_expiry_interval_seconds, 1), move || {
            let notes = notes.clone();
            async move {
                match notes.expire_stories().await? {
                    0 => {}
                    expired => tracing::info!(expired, "stories moved to the archive"),
                }
                Ok(())
            }
        });

        let notes = self.clone();
        // Run again: they are in line.
        self.core.jobs.every(AuthorStanding, Schedule::HourlyAt(43), move || {
            let notes = notes.clone();
            async move {
                match notes.sync_standings().await? {
                    0 => {}
                    accounts => {
                        tracing::info!(accounts, "notes brought in line with their authors' lock or suspension")
                    }
                }
                Ok(())
            }
        });

        let notes = self.clone();
        // Run again: the same ranking is written.
        self.core.jobs.every(Trends, Schedule::about(self.cfg.trend_interval_seconds, 21), move || {
            let notes = notes.clone();
            async move { notes.refresh_trends().await.map(drop) }
        });
    }

    /// Starts the notes workers (worker processes only): the consumer of
    /// `identity.user.deleted`, `.banned`, `.unbanned`, `social.user.blocked`, `media.asset.deleted`,
    /// `admin.content.removed`, `admin.content.restored`, `subject.restricted` and `.unrestricted`, and of
    /// its own `notes.note.asked` and `.answer_removed`, for whoever is looking at the note.
    pub fn spawn_workers(&self) {
        let notes = self.clone();
        tokio::spawn(async move {
            let handler = notes.clone();
            events::consume(
                notes.core.bus.clone(),
                "notes",
                &[
                    USER_DELETED,
                    USER_BANNED,
                    USER_UNBANNED,
                    USER_BLOCKED,
                    FOLLOW_SETTINGS_CHANGED,
                    ASSET_DELETED,
                    CONTENT_REMOVED,
                    RESTORED_TOPIC,
                    SUBJECT_RESTRICTED_TOPIC,
                    SUBJECT_UNRESTRICTED_TOPIC,
                    NOTE_ASKED,
                    NOTE_ANSWER_REMOVED,
                ],
                // Erasing a prolific account takes a while.
                ConsumeOptions { time_limit: Duration::from_secs(15 * 60), ..Default::default() },
                notes.core.shutdown.clone(),
                move |event| {
                    let notes = handler.clone();
                    async move { notes.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Dispatches a consumed event (see [`cleanup`](crate::cleanup) for the
    /// reactions). Public so tests can deliver events without a running relay.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            USER_DELETED => self.on_user_deleted(event.data::<UserRef>()?.user_id).await,
            USER_BLOCKED => {
                let block: BlockChanged = event.data()?;
                self.on_user_blocked(block.user_id, block.blocked_id).await
            }
            // Which way it went is read again from the account and the social
            // domain: events may arrive late or twice.
            USER_BANNED | USER_UNBANNED | FOLLOW_SETTINGS_CHANGED => {
                self.sync_author(event.data::<UserRef>()?.user_id).await.map(|_| ())
            }
            ASSET_DELETED => self.on_asset_deleted(event.data::<AssetDeleted>()?.asset_id).await,
            NOTE_ASKED => {
                self.answer_changed(event.data::<NoteAsked>()?.note_id).await;
                Ok(())
            }
            NOTE_ANSWER_REMOVED => {
                self.answer_changed(event.data::<NoteAnswerRemoved>()?.note_id).await;
                Ok(())
            }
            CONTENT_REMOVED => self.on_content_removed(event.data()?).await,
            RESTORED_TOPIC => self.on_content_restored(event.data()?).await,
            SUBJECT_RESTRICTED_TOPIC | SUBJECT_UNRESTRICTED_TOPIC => {
                let subject: SubjectDeleted = event.data()?;
                match subject.subject_type == SubjectType::SUBJECT_TYPE_NOTE as i32 {
                    true => self.on_mark_changed(subject.subject_id).await,
                    false => Ok(()),
                }
            }
            _ => Ok(()),
        }
    }

    /// Marks stories whose day is over as archived and announces each as
    /// `notes.story.expired` (the story expiry worker; public so tools and
    /// tests can run a pass). Returns how many expired.
    ///
    /// Who sees a story never depends on this pass — `expires_at` decides
    /// that the moment it is reached. The pass exists so other domains hear
    /// about the expiry, exactly once per story.
    pub async fn expire_stories(&self) -> AppResult<u64> {
        let over: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM stories WHERE archived_at IS NULL AND expires_at <= now() ORDER BY expires_at",
        )
        .fetch_all(&self.core.db)
        .await?;
        let mut expired = 0;
        let mut turns = Turns::new("archiving a story whose day is over");
        for story_id in over {
            expired += u64::from(turns.took(story_id, self.expire_story(story_id).await).unwrap_or(false));
        }
        turns.end().map(|()| expired)
    }

    /// Archives one story and announces it; false if another worker has it.
    async fn expire_story(&self, story_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let owner_id: Option<Uuid> = sqlx::query_scalar(
            "UPDATE stories SET archived_at = now()
             WHERE id = (SELECT id FROM stories
                         WHERE id = $1 AND archived_at IS NULL AND expires_at <= now() FOR UPDATE SKIP LOCKED)
             RETURNING owner_id",
        )
        .bind(story_id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(owner_id) = owner_id else { return Ok(false) };
        let gone = StoryExpired { story_id, owner_id };
        events::emit(&mut *tx, STORY_EXPIRED, Key::of("story", story_id), None, &gone).await?;
        tx.commit().await?;
        Ok(true)
    }
}
