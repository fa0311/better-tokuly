//! What viewers keep and say about shorts: the shorts they saved, the copy of
//! their likes, "not interested" marks, and shares.
//!
//! What is saved is kept by the engagement domain with everything else a person
//! saves; `core.saves` says which shorts are among it.
//!
//! Likes themselves belong to the engagement domain. This domain keeps a
//! copy of who liked which short (`short_likes`, from
//! `engagement.reaction.changed`) because three things need it without a
//! call per short: the `liked` flag on every card, the "liked" list, and
//! the hashtag affinity of the for-you feed. The like *count* does not come
//! from the copy but from engagement's `counter_changed` callback.
//!
//! The copy is kept from events. Those of one short arrive in the order they
//! were committed, except one that was redriven. Each row remembers when the
//! latest change it has seen was committed, and an older one is ignored; a like taken back stays as a
//! row (`liked = false`) for a week so that the like it undid cannot
//! arrive late and resurrect it.
//!
//! What a share adds to a short's ranking is counted once per account
//! ([`Shorts::count_signal`]): sharing a hundred times moves nothing.
use tokuly_core::{prelude::*, saves::Shelf};
use tokuly_proto::common::{PageInfo, SubjectType};

use crate::{
    Shorts,
    access::{self, Viewer},
    shorts::{self, ShortRow, short_columns},
    signals::{self, Engagement},
};

/// A short with the moment the viewer liked it.
#[derive(sqlx::FromRow)]
struct Kept {
    #[sqlx(flatten)]
    short: ShortRow,
    kept_at: Time,
}

impl Shorts {
    /// The shorts the viewer saved, most recently saved first, as far as they
    /// may still see them: to play one after the other.
    pub async fn saved_page(&self, viewer: &Viewer, page: &Page) -> AppResult<(Vec<ShortRow>, PageInfo)> {
        let Some(user_id) = viewer.user_id else { return Ok((Vec::new(), PageInfo::default())) };
        let clips = self.clip_directory();
        let open = |ids: Vec<Uuid>| {
            let clips = clips.clone();
            async move {
                let rows = shorts::find_many(&self.core, &ids).await?;
                let rows = shorts::watchable_of(&self.core, clips.as_deref(), viewer, rows).await?;
                Ok(rows.into_iter().map(|row| (row.id, row)).collect())
            }
        };
        self.core.saves.page(user_id, Shelf::Saved, SubjectType::SUBJECT_TYPE_SHORT, page, open).await
    }

    /// The shorts the viewer liked, most recently liked first, as far as
    /// they may still see them.
    pub async fn liked_page(&self, viewer: &Viewer, page: &Page) -> AppResult<(Vec<ShortRow>, PageInfo)> {
        let before: Option<(Time, Uuid)> = page.decode()?;
        let mut rows: Vec<Kept> = viewer
            .query_as(concat!(
                "SELECT ",
                short_columns!(),
                ", l.created_at AS kept_at FROM short_likes l JOIN shorts s ON s.id = l.short_id
              WHERE l.user_id = $1 AND l.liked AND ",
                access::watchable!(),
                " AND ($7::timestamptz IS NULL OR (l.created_at, l.short_id) < ($7, $8))
              ORDER BY l.created_at DESC, l.short_id DESC LIMIT $9"
            ))
            .bind(before.map(|(at, _)| at))
            .bind(before.map(|(_, id)| id))
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
        let info = page.finish(&mut rows, |kept| (kept.kept_at, kept.short.id));
        viewer.drop_locked(&self.core, &mut rows, |kept| kept.short.lock_facts()).await?;
        Ok((rows.into_iter().map(|kept| kept.short).collect(), info))
    }

    /// Follows a like given or taken back in the engagement domain at `at`
    /// (when the event was committed). A change older than the latest one
    /// already seen for this user and short is ignored, so an event may
    /// arrive twice or be redriven. A like of a short that no longer exists is ignored.
    /// Returns whether the copy changed.
    pub async fn mirror_like(&self, user_id: Uuid, short_id: Uuid, liked: bool, at: Time) -> AppResult<bool> {
        let changed = sqlx::query(
            "INSERT INTO short_likes (user_id, short_id, liked, created_at, changed_at)
             SELECT $1, s.id, $3, $4, $4 FROM shorts s
             WHERE s.id = $2 AND EXISTS (SELECT 1 FROM users u WHERE u.id = $1)
             ON CONFLICT (user_id, short_id) DO UPDATE
                 SET liked = EXCLUDED.liked, changed_at = EXCLUDED.changed_at,
                     created_at = CASE WHEN EXCLUDED.liked AND NOT short_likes.liked
                                       THEN EXCLUDED.changed_at ELSE short_likes.created_at END
                 WHERE short_likes.changed_at < EXCLUDED.changed_at",
        )
        .bind(user_id)
        .bind(short_id)
        .bind(liked)
        .bind(at)
        .execute(&self.core.db)
        .await?
        .rows_affected()
            == 1;
        Ok(changed)
    }

    /// Marks a short "not interested" for `user_id`: it leaves their feeds,
    /// and its channel and hashtags (as they are now) rank lower in their
    /// for-you feed for a while.
    pub async fn hide(&self, user_id: Uuid, short: &ShortRow) -> AppResult<()> {
        sqlx::query(
            "INSERT INTO short_hidden (user_id, short_id, channel_id, hashtags) VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, short_id) DO NOTHING",
        )
        .bind(user_id)
        .bind(short.id)
        .bind(short.channel_id)
        .bind(&short.hashtags)
        .execute(&self.core.db)
        .await?;
        signals::track(&self.core, "short.not_interested", short, Some(user_id), 1.0, serde_json::json!({})).await;
        Ok(())
    }

    /// Takes a "not interested" back, with the down-weighting that came from it.
    pub async fn unhide(&self, user_id: Uuid, short_id: Uuid) -> AppResult<()> {
        sqlx::query("DELETE FROM short_hidden WHERE user_id = $1 AND short_id = $2")
            .bind(user_id)
            .bind(short_id)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }

    /// Records that `user_id` shared `short` towards `target` (a
    /// `ShareTarget` number) and returns the share count. An account counts
    /// once a week per short. A visitor's share (`None`) counts for
    /// nothing, neither in the number shown nor in the ranking: without an
    /// account there is no telling one sharer from a thousand.
    pub async fn share(&self, user_id: Option<Uuid>, short: &ShortRow, target: i32) -> AppResult<i64> {
        let core = &self.core;
        let Some(sharer) = user_id else { return Ok(short.share_count) };
        let (db, short_id) = (core.db.clone(), short.id);
        let counted = self
            .count_signal(short, Engagement::Share, sharer, async move {
                let mut tx = db.begin().await?;
                let share_count: Option<i64> = sqlx::query_scalar(
                    "UPDATE shorts SET share_count = share_count + 1 WHERE id = $1 RETURNING share_count",
                )
                .bind(short_id)
                .fetch_optional(&mut *tx)
                .await?;
                let share_count = share_count.ok_or_else(crate::shorts::not_found)?;
                signals::bump_hourly(&mut *tx, short_id, Engagement::Share, 1).await?;
                tx.commit().await?;
                Ok(share_count)
            })
            .await?;
        let Some(share_count) = counted else { return Ok(short.share_count) };
        signals::track(core, "short.share", short, user_id, 1.0, serde_json::json!({ "target": target })).await;
        Ok(share_count)
    }
}
