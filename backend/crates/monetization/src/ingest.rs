//! Admission of view events.
//!
//! Producing domains count views before they emit. This consumer decides only
//! whether a counted view is monetizable: the program is on, signed-in
//! producer, not the creator, a verified creator whose account is active, a
//! viewer who is a person (not a bot), active (neither suspended nor
//! deleted) and old enough, no more than the rolling daily cap of monetizable
//! impressions per viewer, and no more than the smaller daily cap per viewer
//! and creator, and content that was not taken down. Invalid events are
//! acknowledged, not retried: redelivery cannot make them valid.
//!
//! A takedown closes the content's pending impressions without payout: a
//! moderator's removal (`admin.content.removed`, every content type), an
//! upload deleted by force (`notes.note.deleted` with reason `media_deleted`,
//! `shorts.short.deleted` with `asset_deleted`), or a video, stream or short
//! that went with a channel a moderator removed (`video.video.deleted` and
//! `live.stream.deleted` with `taken_down`, `shorts.short.deleted` with
//! `moderation`: the admin event names the channel only).
//! A deletion by the creator closes nothing: those views were real. A settled
//! impression, or one already claimed into a settlement, is never taken back.
use chrono::Duration;
use serde::Deserialize;
use tokuly_core::{prelude::*, takedown::RESTORED_TOPIC};
use tokuly_identity::{maintenance::UserRef, users};
use uuid::Uuid;

use crate::Monetization;

pub const NOTE_VIEWED: &str = "notes.note.viewed";
pub const VIDEO_VIEWED: &str = "video.video.viewed";
pub const SHORT_VIEWED: &str = "shorts.short.viewed";
pub const LIVE_VIEWED: &str = "live.stream.viewed";
pub const USER_DELETED: &str = "identity.user.deleted";
pub const CONTENT_REMOVED: &str = "admin.content.removed";
pub const NOTE_DELETED: &str = "notes.note.deleted";
pub const SHORT_DELETED: &str = "shorts.short.deleted";
pub const VIDEO_DELETED: &str = "video.video.deleted";
pub const STREAM_DELETED: &str = "live.stream.deleted";

pub const TOPICS: &[&str] = &[
    NOTE_VIEWED,
    VIDEO_VIEWED,
    SHORT_VIEWED,
    LIVE_VIEWED,
    USER_DELETED,
    CONTENT_REMOVED,
    RESTORED_TOPIC,
    NOTE_DELETED,
    SHORT_DELETED,
    VIDEO_DELETED,
    STREAM_DELETED,
];

/// `tokuly.common.v1.SubjectType` numbers of the monetized content types.
const SUBJECT_NOTE: i32 = 3;
const SUBJECT_VIDEO: i32 = 5;
const SUBJECT_SHORT: i32 = 6;
const SUBJECT_LIVE_STREAM: i32 = 7;

/// The fields of `admin.content.removed` this domain reads.
#[derive(Debug, Deserialize)]
struct ContentRemoved {
    subject_type: i32,
    subject_id: Uuid,
}

/// The fields of `notes.note.deleted` this domain reads.
#[derive(Debug, Deserialize)]
struct NoteDeleted {
    note_id: Uuid,
    #[serde(default)]
    reason: String,
}

/// The fields of `shorts.short.deleted` this domain reads.
#[derive(Debug, Deserialize)]
struct ShortDeleted {
    id: Uuid,
    #[serde(default)]
    reason: String,
}

/// The fields of `video.video.deleted` this domain reads.
#[derive(Debug, Deserialize)]
struct VideoDeleted {
    video_id: Uuid,
    #[serde(default)]
    taken_down: bool,
}

/// The fields of `live.stream.deleted` this domain reads.
#[derive(Debug, Deserialize)]
struct StreamDeleted {
    stream_id: Uuid,
    #[serde(default)]
    taken_down: bool,
}

/// What this domain calls content of this subject type, where its views are paid.
fn paid_content(subject_type: i32) -> Option<&'static str> {
    Some(match subject_type {
        SUBJECT_NOTE => "note",
        SUBJECT_VIDEO => "video",
        SUBJECT_SHORT => "short",
        SUBJECT_LIVE_STREAM => "live",
        _ => return None,
    })
}

/// The content a takedown event names, if it is one: `(content_type, id)`.
fn taken_down(event: &tokuly_core::events::Event) -> Option<(&'static str, Uuid)> {
    match event.topic.as_str() {
        CONTENT_REMOVED => {
            let removed = event.data::<ContentRemoved>().ok()?;
            Some((paid_content(removed.subject_type)?, removed.subject_id))
        }
        // `moderation` of the content itself arrives as `admin.content.removed`
        // too, in either order; a short that went with its channel only here.
        NOTE_DELETED => {
            let deleted = event.data::<NoteDeleted>().ok()?;
            matches!(deleted.reason.as_str(), "moderation" | "media_deleted").then_some(("note", deleted.note_id))
        }
        SHORT_DELETED => {
            let deleted = event.data::<ShortDeleted>().ok()?;
            matches!(deleted.reason.as_str(), "moderation" | "asset_deleted").then_some(("short", deleted.id))
        }
        VIDEO_DELETED => {
            let deleted = event.data::<VideoDeleted>().ok()?;
            deleted.taken_down.then_some(("video", deleted.video_id))
        }
        STREAM_DELETED => {
            let deleted = event.data::<StreamDeleted>().ok()?;
            deleted.taken_down.then_some(("live", deleted.stream_id))
        }
        _ => None,
    }
}

#[derive(Debug, Deserialize)]
struct NoteViewed {
    note_id: Uuid,
    author_id: Uuid,
    viewer_id: Uuid,
}

#[derive(Debug, Deserialize)]
struct VideoViewed {
    video_id: Uuid,
    owner_id: Uuid,
    viewer_id: Uuid,
}

#[derive(Debug, Deserialize)]
struct ShortViewed {
    short_id: Uuid,
    owner_id: Uuid,
    viewer_id: Uuid,
}

#[derive(Debug, Deserialize)]
struct LiveViewed {
    stream_id: Uuid,
    owner_id: Uuid,
    viewer_id: Uuid,
}

#[derive(Debug, Clone, Copy)]
struct Viewed {
    content_type: &'static str,
    content_id: Uuid,
    creator_id: Uuid,
    viewer_id: Uuid,
}

fn viewed(event: &tokuly_core::events::Event) -> Option<Viewed> {
    match event.topic.as_str() {
        NOTE_VIEWED => event.data::<NoteViewed>().ok().map(|view| Viewed {
            content_type: "note",
            content_id: view.note_id,
            creator_id: view.author_id,
            viewer_id: view.viewer_id,
        }),
        VIDEO_VIEWED => event.data::<VideoViewed>().ok().map(|view| Viewed {
            content_type: "video",
            content_id: view.video_id,
            creator_id: view.owner_id,
            viewer_id: view.viewer_id,
        }),
        SHORT_VIEWED => event.data::<ShortViewed>().ok().map(|view| Viewed {
            content_type: "short",
            content_id: view.short_id,
            creator_id: view.owner_id,
            viewer_id: view.viewer_id,
        }),
        LIVE_VIEWED => event.data::<LiveViewed>().ok().map(|view| Viewed {
            content_type: "live",
            content_id: view.stream_id,
            creator_id: view.owner_id,
            viewer_id: view.viewer_id,
        }),
        _ => None,
    }
}

/// Serializes a takedown with the admissions of the same content.
async fn lock_content(tx: &mut sqlx::PgConnection, content_type: &str, content_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 1836))")
        .bind(format!("{content_type}:{content_id}"))
        .execute(tx)
        .await?;
    Ok(())
}

impl Monetization {
    /// Handles one consumed event. Database failures are transient; every
    /// business-rule rejection returns success because retrying cannot help.
    pub async fn handle_event(&self, event: tokuly_core::events::Event) -> AppResult<()> {
        if event.topic == USER_DELETED {
            let Ok(user) = event.data::<UserRef>() else { return Ok(()) };
            return self.on_user_deleted(user.user_id).await;
        }
        if let Some((content_type, content_id)) = taken_down(&event) {
            return self.on_taken_down(content_type, content_id).await;
        }
        if event.topic == RESTORED_TOPIC {
            let Ok(restored) = event.data::<ContentRemoved>() else { return Ok(()) };
            let Some(content_type) = paid_content(restored.subject_type) else { return Ok(()) };
            return self.on_restored(content_type, restored.subject_id).await;
        }
        let Some(viewed) = viewed(&event) else { return Ok(()) };
        self.admit(&event, viewed).await
    }

    /// Records a takedown and closes the content's pending impressions
    /// without payout. Impressions already linked to a settlement stay as
    /// they are: that batch's carry has moved and its grant may be on its
    /// way. Runs while the program is off too (there is nothing to close
    /// then, and the record is harmless).
    pub async fn on_taken_down(&self, content_type: &str, content_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        lock_content(&mut tx, content_type, content_id).await?;
        sqlx::query(
            "INSERT INTO monetization_takedowns (content_type, content_id) VALUES ($1, $2)
             ON CONFLICT DO NOTHING",
        )
        .bind(content_type)
        .bind(content_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query(
            "UPDATE monetization_impressions SET settled_at = now()
             WHERE content_type = $1 AND content_id = $2 AND settled_at IS NULL AND settlement_id IS NULL",
        )
        .bind(content_type)
        .bind(content_id)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }

    /// A takedown was reversed: the views it closed are paid with the next
    /// settlement after all, and later ones are taken again. Both only while
    /// the takedown is remembered (30 days).
    pub async fn on_restored(&self, content_type: &str, content_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        lock_content(&mut tx, content_type, content_id).await?;
        let taken_down_at: Option<Time> = sqlx::query_scalar(
            "DELETE FROM monetization_takedowns WHERE content_type = $1 AND content_id = $2 RETURNING taken_down_at",
        )
        .bind(content_type)
        .bind(content_id)
        .fetch_optional(&mut *tx)
        .await?;
        // Closed in the transaction that recorded the takedown, so at its time.
        // Those of an erased account stay closed.
        sqlx::query(
            "UPDATE monetization_impressions SET settled_at = NULL
             WHERE content_type = $1 AND content_id = $2 AND settled_at = $3 AND settlement_id IS NULL AND creator_id <> $4",
        )
        .bind(content_type)
        .bind(content_id)
        .bind(taken_down_at)
        .bind(Uuid::nil())
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }

    async fn admit(&self, event: &tokuly_core::events::Event, view: Viewed) -> AppResult<()> {
        if !self.cfg.enabled || view.viewer_id == view.creator_id {
            return Ok(());
        }
        let viewer = match users::get(&self.core, view.viewer_id).await {
            Ok(viewer) => viewer,
            Err(e) if e.is_not_found() => return Ok(()),
            Err(e) => return Err(e),
        };
        // `is_active` is neither suspended (`banned_at`) nor deleted.
        if !viewer.is_active() || viewer.bot {
            return Ok(());
        }
        if event.occurred_at - viewer.created_at < Duration::hours(self.cfg.min_viewer_account_age_hours) {
            return Ok(());
        }
        // A view that arrives after its creator's account was deleted (or
        // while it is suspended or unverified) leaves no row: it could never
        // be paid, and it would name a deleted account.
        if !users::verified_among(&self.core.db, &[view.creator_id]).await?.contains(&view.creator_id) {
            return Ok(());
        }

        // Serialize admissions of one viewer while the rolling cap is checked
        // and the row inserted. `FOR UPDATE` on the user would serialize
        // unrelated profile writes too; an advisory transaction lock does not.
        let mut tx = self.core.db.begin().await?;
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1::text, 1298))")
            .bind(view.viewer_id.to_string())
            .execute(&mut *tx)
            .await?;
        // A view of content taken down before this event was read: its
        // takedown has already closed the other impressions. The content
        // lock keeps a takedown from committing between this check and the
        // insert (always taken after the viewer's, never before).
        lock_content(&mut tx, view.content_type, view.content_id).await?;
        let taken_down: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM monetization_takedowns WHERE content_type = $1 AND content_id = $2)",
        )
        .bind(view.content_type)
        .bind(view.content_id)
        .fetch_one(&mut *tx)
        .await?;
        if taken_down {
            return Ok(());
        }
        let recent: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM monetization_impressions
             WHERE viewer_id = $1 AND occurred_at > $2 - interval '24 hours'",
        )
        .bind(view.viewer_id)
        .bind(event.occurred_at)
        .fetch_one(&mut *tx)
        .await?;
        if recent >= self.cfg.max_viewer_impressions_per_day {
            return Ok(());
        }
        // One viewer cannot carry one creator: a farm of a few old accounts
        // replaying one creator's content stops here.
        let recent_for_creator: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM monetization_impressions
             WHERE viewer_id = $1 AND creator_id = $2 AND occurred_at > $3 - interval '24 hours'",
        )
        .bind(view.viewer_id)
        .bind(view.creator_id)
        .bind(event.occurred_at)
        .fetch_one(&mut *tx)
        .await?;
        if recent_for_creator >= self.cfg.max_viewer_creator_impressions_per_day {
            return Ok(());
        }
        sqlx::query(
            "INSERT INTO monetization_impressions
                 (event_id, creator_id, viewer_id, content_type, content_id, occurred_at)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (event_id) DO NOTHING",
        )
        .bind(event.id)
        .bind(view.creator_id)
        .bind(view.viewer_id)
        .bind(view.content_type)
        .bind(view.content_id)
        .bind(event.occurred_at)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }

    /// Erases personal viewer/creator references while preserving the
    /// accounting rows. Unsettled rows of the deleted creator can never pay
    /// out (the wallet refuses closed accounts), so they are closed without a
    /// grant; incomplete settlement intents are closed too.
    pub async fn on_user_deleted(&self, user_id: Uuid) -> AppResult<()> {
        let anonymous = Uuid::nil();
        let mut tx = self.core.db.begin().await?;
        sqlx::query("UPDATE monetization_impressions SET viewer_id = $2 WHERE viewer_id = $1")
            .bind(user_id)
            .bind(anonymous)
            .execute(&mut *tx)
            .await?;
        sqlx::query(
            "UPDATE monetization_impressions SET settled_at = now()
             WHERE creator_id = $1 AND settled_at IS NULL",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query("UPDATE monetization_impressions SET creator_id = $2 WHERE creator_id = $1")
            .bind(user_id)
            .bind(anonymous)
            .execute(&mut *tx)
            .await?;
        sqlx::query(
            "UPDATE monetization_settlements SET completed_at = now()
             WHERE creator_id = $1 AND completed_at IS NULL",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query("UPDATE monetization_settlements SET creator_id = $2 WHERE creator_id = $1")
            .bind(user_id)
            .bind(anonymous)
            .execute(&mut *tx)
            .await?;
        sqlx::query("DELETE FROM monetization_carry WHERE creator_id = $1").bind(user_id).execute(&mut *tx).await?;
        tx.commit().await?;
        Ok(())
    }
}
