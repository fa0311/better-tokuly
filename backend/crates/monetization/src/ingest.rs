//! Admission of view events.
//!
//! Producing domains count views before they emit. This consumer decides only
//! whether a counted view is monetizable: the program is on, signed-in
//! producer, not the creator, a verified creator whose account is active, a
//! viewer who is a person (not a bot), active (neither suspended nor
//! deleted) and old enough, no more than the rolling daily cap of monetizable
//! impressions per viewer, and no more than the smaller daily cap per viewer
//! and creator. Invalid events are acknowledged, not retried: redelivery
//! cannot make them valid.
use chrono::Duration;
use serde::Deserialize;
use tokuly_core::prelude::*;
use tokuly_identity::{maintenance::UserRef, users};
use uuid::Uuid;

use crate::Monetization;

pub const NOTE_VIEWED: &str = "notes.note.viewed";
pub const VIDEO_VIEWED: &str = "video.video.viewed";
pub const SHORT_VIEWED: &str = "shorts.short.viewed";
pub const LIVE_VIEWED: &str = "live.stream.viewed";
pub const USER_DELETED: &str = "identity.user.deleted";

pub const TOPICS: &[&str] = &[NOTE_VIEWED, VIDEO_VIEWED, SHORT_VIEWED, LIVE_VIEWED, USER_DELETED];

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

impl Monetization {
    /// Handles one consumed event. Database failures are transient; every
    /// business-rule rejection returns success because retrying cannot help.
    pub async fn handle_event(&self, event: tokuly_core::events::Event) -> AppResult<()> {
        if event.topic == USER_DELETED {
            let Ok(user) = event.data::<UserRef>() else { return Ok(()) };
            return self.on_user_deleted(user.user_id).await;
        }
        let Some(viewed) = viewed(&event) else { return Ok(()) };
        self.admit(&event, viewed).await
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
