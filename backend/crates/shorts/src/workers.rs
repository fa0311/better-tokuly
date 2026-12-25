//! Background work of the shorts domain: reacting to other domains'
//! events, and the jobs.
//!
//! | Worker | Cadence | What |
//! |---|---|---|
//! | event consumer `shorts` | — | [`Shorts::handle_event`] |
//! | job `shorts.announce` | — | [`Shorts::announce`]: subscriber notifications for a new short |
//! | job `shorts.cover` | — | [`Shorts::cut_cover`]: a cover frame |
//! | job `shorts.reindex` | — | [`Shorts::reindex`]: republishes search documents |
//! | job `shorts.flush` | `flush_interval_seconds` | buffered playback counters to PostgreSQL ([`Shorts::flush_all_signals`]) |
//! | job `shorts.ranking` | `ranking_interval_seconds` | [`Shorts::run_ranking`] |
//! | job `shorts.catch_up` | 5 min | [`Shorts::reconcile`]: missed processing results |
//! | job `shorts.owner_locks` | 1 h | [`Shorts::sync_owner_locks`]: applies locks and unlocks that shorts missed |
//! | job `shorts.housekeeping` | 1 h | [`Shorts::housekeeping`] |
//!
//! # Events arrive at least once, and in order only per key
//!
//! Every handler gives the same result when its event comes twice, late
//! (redriven, or about another entity than the one it crosses with), or after
//! the row it is about is gone. Three kinds of handler:
//!
//! - *State the truth.* Where the current state can be read, the event is
//!   only a hint that it changed: a ban or its lifting reads the account,
//!   a subscription or its end asks the video domain, an asset event reads
//!   the asset. Two events in the wrong order end in the right state.
//! - *Last change wins.* A like's state lives in another domain and cannot
//!   be read, so the copy keeps the time of the latest change it has seen
//!   and ignores older ones ([`Shorts::mirror_like`]).
//! - *Count once.* What adds to a number is claimed first: a marker per
//!   account for ranking signals ([`Shorts::count_signal`]), a durable
//!   cursor for the subscriber notifications ([`Shorts::announce`]).
use std::{collections::HashMap, time::Duration};

use tokuly_core::{
    events::{self as core_events, ConsumeOptions, Event},
    jobs::{self, EnqueueOptions, JobKind, Kind, Schedule, ServeOptions, Tick},
    outbound,
    prelude::*,
    takedown::{self, RESTORED_TOPIC, Restored},
    text::excerpt,
};
use tokuly_media::events::AssetEvent;
use tokuly_proto::common::SubjectType;
use tokuly_social::{graph, lock_copies::Hold};
use tokuly_video::channels::{self, ChannelRow, NotifyLevel};

use crate::{
    Shorts,
    access::{self, FRIENDS, PUBLIC},
    events::{
        ASSET_DELETED, ASSET_FAILED, ASSET_PLAYABLE, ASSET_READY, Announce, AnnounceJob, CHANNEL_DELETED,
        CHANNEL_SUBSCRIBED, CHANNEL_UNSUBSCRIBED, CLIP_DELETED, COMMENT_PUBLISHED, CONTENT_REMOVED, ChannelDeleted,
        ChannelSubscribed, ClipDeleted, CommentPublished, ContentRemoved, Cover, CoverJob, FOLLOW_SETTINGS_CHANGED,
        REACTION_CHANGED, REINDEX_REQUESTED, REPORT_CREATED, ReactionChanged, Reindex, ReindexJob, ReindexRequested,
        ReportCreated, SHORT_PUBLISHED, ShortEvent, USER_BANNED, USER_BLOCKED, USER_DELETED, USER_UNBANNED,
        UserBlocked, UserRef,
    },
    hashtags, listing,
    listing::Context,
    locks, ranking,
    shorts::{self, Removal, ShortRow, short_columns},
    signals::{self, Engagement},
};

/// "Not interested" marks stop mattering after 90 days and are deleted
/// after this many.
const HIDDEN_RETENTION_DAYS: i32 = 180;
/// How long a like that was taken back is remembered, so that the event of
/// the like itself cannot arrive late and bring it back.
const UNLIKE_MEMORY_DAYS: i32 = 7;
/// A subscriber "keeps watching" a channel's shorts if they liked or saved
/// one this recently.
const ENGAGED_DAYS: i32 = 30;
/// Batches of subscribers one `shorts.announce` job handles before it
/// queues its successor.
const ANNOUNCE_BATCHES_PER_JOB: usize = 20;
/// Search documents republished per `shorts.reindex` job.
const REINDEX_BATCH: i64 = 500;
/// The engagement domain's number for a like (`ReactionKind`).
const REACTION_LIKE: i32 = 1;
/// `announce_cursor` of a short whose subscribers are being told, before
/// the first of them has been, and of one that is finished with.
const ANNOUNCE_STARTED: Uuid = Uuid::nil();
const ANNOUNCE_FINISHED: Uuid = Uuid::max();

/// Moves the buffered playback counters into PostgreSQL, every `flush_interval_seconds`.
struct Flush;

impl Kind for Flush {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("shorts.flush");
}

/// Recomputes scores and trending hashtags, every `ranking_interval_seconds`.
struct Ranking;

impl Kind for Ranking {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("shorts.ranking");
}

/// Catches up what was missed of processed uploads, every five minutes.
struct CatchUp;

impl Kind for CatchUp {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("shorts.catch_up");
}

/// Deletes old marks and withdrawn shorts past their retention, every hour.
struct Housekeeping;

impl Kind for Housekeeping {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("shorts.housekeeping");
}

/// Finds the accounts whose lock did not reach all of their shorts ([`Shorts::sync_owner_locks`]), every hour.
struct OwnerLocks;

impl Kind for OwnerLocks {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("shorts.owner_locks");
}

impl Shorts {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let shorts = self.clone();
        // Run again: the short says how far the telling got, and that is moved
        // in the transaction that tells a batch.
        self.core.jobs.serve(Announce, ServeOptions::default(), move |job: AnnounceJob| {
            let shorts = shorts.clone();
            async move { shorts.announce(job).await.map(drop) }
        });

        let shorts = self.clone();
        // Cutting a frame downloads the upload and runs ffmpeg. Again after
        // success, or twice at once: the short takes one frame.
        let options = ServeOptions { concurrency: 2, time_limit: Duration::from_secs(3600) };
        self.core.jobs.serve(Cover, options, move |job: CoverJob| {
            let shorts = shorts.clone();
            async move { shorts.cut_cover(job).await }
        });

        let shorts = self.clone();
        // Run again: the same documents are written from the same rows.
        let options = ServeOptions { concurrency: 1, ..Default::default() };
        self.core.jobs.serve(Reindex, options, move |job: ReindexJob| {
            let shorts = shorts.clone();
            async move { shorts.reindex(job).await }
        });

        let shorts = self.clone();
        // Again after success: a counter that was moved is gone from the
        // buffer. It is taken out before it is written, so a process that dies
        // in between loses the plays of one batch: counted twice would be worse.
        self.core.jobs.every(Flush, Schedule::about(self.cfg.flush_interval_seconds, 0), move || {
            let shorts = shorts.clone();
            async move { shorts.flush_all_signals().await.map(drop) }
        });

        let shorts = self.clone();
        // Again after success: the same scores.
        self.core.jobs.every(Ranking, Schedule::about(self.cfg.ranking_interval_seconds.max(5), 14), move || {
            let shorts = shorts.clone();
            async move { shorts.run_ranking().await }
        });

        let shorts = self.clone();
        // Again after success: nothing is left to catch up with.
        self.core.jobs.every(CatchUp, Schedule::EveryMinutes(5, 4), move || {
            let shorts = shorts.clone();
            async move {
                match shorts.reconcile().await? {
                    0 => {}
                    count => tracing::info!(count, "caught up shorts with their processed media"),
                }
                Ok(())
            }
        });

        let shorts = self.clone();
        // Again after success: they are in line.
        self.core.jobs.every(OwnerLocks, Schedule::HourlyAt(48), move || {
            let shorts = shorts.clone();
            async move {
                match shorts.sync_owner_locks().await? {
                    0 => {}
                    accounts => tracing::info!(accounts, "shorts brought in line with their owners' lock"),
                }
                Ok(())
            }
        });

        let shorts = self.clone();
        // Again after success: the rows are gone.
        self.core.jobs.every(Housekeeping, Schedule::HourlyAt(36), move || {
            let shorts = shorts.clone();
            async move { shorts.housekeeping().await.map(drop) }
        });
    }

    /// Starts the event consumer. Call once, in worker processes.
    pub fn spawn_workers(&self) {
        let shorts = self.clone();
        tokio::spawn(async move {
            let handler = shorts.clone();
            core_events::consume(
                shorts.core.bus.clone(),
                "shorts",
                &[
                    ASSET_PLAYABLE,
                    ASSET_READY,
                    ASSET_FAILED,
                    ASSET_DELETED,
                    USER_DELETED,
                    USER_BANNED,
                    USER_UNBANNED,
                    USER_BLOCKED,
                    FOLLOW_SETTINGS_CHANGED,
                    CONTENT_REMOVED,
                    RESTORED_TOPIC,
                    CHANNEL_DELETED,
                    CLIP_DELETED,
                    CHANNEL_SUBSCRIBED,
                    CHANNEL_UNSUBSCRIBED,
                    REACTION_CHANGED,
                    COMMENT_PUBLISHED,
                    REPORT_CREATED,
                    REINDEX_REQUESTED,
                    SHORT_PUBLISHED,
                ],
                // Deleting a creator's whole catalogue takes a while.
                ConsumeOptions { time_limit: Duration::from_secs(15 * 60), ..Default::default() },
                shorts.core.shutdown.clone(),
                move |event| {
                    let shorts = handler.clone();
                    async move { shorts.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// One run of `shorts.ranking`: scores, trending hashtags, and the
    /// search documents of hashtags whose count moved. Public so tests and
    /// tooling can run it on demand.
    pub async fn run_ranking(&self) -> AppResult<()> {
        let core = &self.core;
        ranking::refresh_scores(core, self.cfg.ranking_half_life_hours).await?;
        hashtags::refresh_trending(core).await?;
        // Bounded: a reindex of every hashtag is spread over several runs.
        for _ in 0..10 {
            if hashtags::refresh_search(core).await? == 0 {
                break;
            }
        }
        Ok(())
    }

    /// The hourly clean-up: "not interested" marks and taken-back likes
    /// that are too old to matter, and withdrawn shorts whose retention
    /// period (counted from the withdrawal) is over. Returns how many
    /// withdrawn shorts were deleted for good.
    pub async fn housekeeping(&self) -> AppResult<u64> {
        let core = &self.core;
        sqlx::query("DELETE FROM short_hidden WHERE created_at < now() - make_interval(days => $1)")
            .bind(HIDDEN_RETENTION_DAYS)
            .execute(&core.db)
            .await?;
        sqlx::query("DELETE FROM short_likes WHERE NOT liked AND changed_at < now() - make_interval(days => $1)")
            .bind(UNLIKE_MEMORY_DAYS)
            .execute(&core.db)
            .await?;
        shorts::purge_withdrawn(core, self.cfg.reported_retention_days).await
    }

    /// Dispatches a consumed event. Every reaction is idempotent and
    /// indifferent to the order of events (see the module documentation).
    /// Public so tests can deliver events without a running relay.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            ASSET_PLAYABLE | ASSET_READY | ASSET_FAILED => {
                self.on_asset_processed(event.data::<AssetEvent>()?.asset_id).await
            }
            ASSET_DELETED => self.on_asset_deleted(event.data::<AssetEvent>()?.asset_id).await,
            USER_DELETED => self.on_user_deleted(event.data::<UserRef>()?.user_id).await,
            USER_BANNED | USER_UNBANNED => self.on_user_standing_changed(event.data::<UserRef>()?.user_id).await,
            USER_BLOCKED => {
                let blocked: UserBlocked = event.data()?;
                self.on_user_blocked(blocked.user_id, blocked.blocked_id).await
            }
            FOLLOW_SETTINGS_CHANGED => self.sync_owner_lock(event.data::<UserRef>()?.user_id).await.map(drop),
            CONTENT_REMOVED => self.on_content_removed(event.data()?).await,
            RESTORED_TOPIC => self.on_content_restored(event.data()?).await,
            CHANNEL_DELETED => self.on_channel_deleted(event.data()?).await,
            // What was posted from a clip goes with it.
            CLIP_DELETED => {
                let clip: ClipDeleted = event.data()?;
                shorts::delete_of_clip(&self.core, &clip, event.actor_id).await.map(drop)
            }
            CHANNEL_SUBSCRIBED | CHANNEL_UNSUBSCRIBED => {
                let change: ChannelSubscribed = event.data()?;
                self.on_subscription_changed(change.user_id, change.channel_id, event.topic == CHANNEL_SUBSCRIBED).await
            }
            REACTION_CHANGED => self.on_reaction_changed(event.data()?, event.committed_at()).await,
            COMMENT_PUBLISHED => self.on_comment_published(event.data()?).await,
            REPORT_CREATED => self.on_report_created(event.data()?, event.occurred_at).await,
            REINDEX_REQUESTED => {
                let requested: ReindexRequested = event.data()?;
                if matches!(requested.kind.as_str(), "short" | "hashtag") {
                    let job = ReindexJob { kind: requested.kind, after: None };
                    let mut tx = self.core.db.begin().await?;
                    jobs::enqueue(&mut tx, Reindex, &job, EnqueueOptions::default()).await?;
                    tx.commit().await?;
                }
                Ok(())
            }
            SHORT_PUBLISHED => {
                let published: ShortEvent = event.data()?;
                if published.first_publication {
                    let job = AnnounceJob { short_id: published.id, after: None };
                    let mut tx = self.core.db.begin().await?;
                    jobs::enqueue(&mut tx, Announce, &job, EnqueueOptions::default()).await?;
                    tx.commit().await?;
                }
                Ok(())
            }
            _ => Ok(()),
        }
    }

    /// An asset finished processing (or failed): the short that plays it
    /// goes live (or fails), and a short waiting for it as its cover frame
    /// gets its cover. Both read the asset's current state.
    async fn on_asset_processed(&self, asset_id: Uuid) -> AppResult<()> {
        let short: Option<ShortRow> =
            sqlx::query_as(concat!("SELECT ", short_columns!(), " FROM shorts s WHERE s.asset_id = $1"))
                .bind(asset_id)
                .fetch_optional(&self.core.db)
                .await?;
        if let Some(short) = short {
            self.sync_processing(&short).await?;
        }
        self.sync_cover(asset_id).await?;
        Ok(())
    }

    /// An asset was deleted under us (a takedown of the file, or the media
    /// domain cleaning up): the short that played it goes with it; a cover
    /// image falls back to the poster frame.
    async fn on_asset_deleted(&self, asset_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        let short: Option<ShortRow> =
            sqlx::query_as(concat!("SELECT ", short_columns!(), " FROM shorts s WHERE s.asset_id = $1"))
                .bind(asset_id)
                .fetch_optional(&core.db)
                .await?;
        if let Some(short) = short {
            shorts::delete(core, &short, None, Removal::AssetDeleted).await?;
        }
        let covered: Vec<ShortRow> =
            sqlx::query_as(concat!("SELECT ", short_columns!(), " FROM shorts s WHERE s.cover_asset_id = $1"))
                .bind(asset_id)
                .fetch_all(&core.db)
                .await?;
        for short in covered {
            let context = listing::Context::load(self, &short).await?;
            let mut tx = core.db.begin().await?;
            sqlx::query(
                "UPDATE shorts SET cover_asset_id = NULL, cover_kind = 1, cover_offset_ms = NULL, cover = poster
                 WHERE id = $1 AND cover_asset_id = $2",
            )
            .bind(short.id)
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
            if after_change_if_present(core, &mut tx, short.id, &context).await? {
                tx.commit().await?;
            }
        }
        // A frame that vanished while it was being processed.
        self.sync_cover(asset_id).await?;
        Ok(())
    }

    /// An account was erased: its shorts, and every trace it left on other
    /// people's.
    async fn on_user_deleted(&self, user_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        shorts::delete_of_owner(core, user_id, Removal::AccountDeleted).await?;
        let mut tx = core.db.begin().await?;
        // Other people's shorts lose this user's saves. (Their likes are the
        // engagement domain's to take back, which moves the counts.)
        sqlx::query(
            "WITH gone AS (DELETE FROM short_saves WHERE user_id = $1 RETURNING short_id)
             UPDATE shorts s SET save_count = GREATEST(s.save_count - 1, 0) FROM gone WHERE s.id = gone.short_id",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        for table in ["short_likes", "short_hidden", "short_follows"] {
            sqlx::query(sqlx::AssertSqlSafe(format!("DELETE FROM {table} WHERE user_id = $1")))
                .bind(user_id)
                .execute(&mut *tx)
                .await?;
        }
        // Captions that mentioned them keep their text and lose the link.
        sqlx::query(
            "UPDATE shorts SET mentions = (
                 SELECT COALESCE(jsonb_agg(m), '[]'::jsonb) FROM jsonb_array_elements(mentions) m
                 WHERE m ->> 'user_id' <> $1::text
             )
             WHERE mentions @> jsonb_build_array(jsonb_build_object('user_id', $1::text))",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query("UPDATE shorts SET mentions_told = array_remove(mentions_told, $1) WHERE $1 = ANY(mentions_told)")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        signals::forget_viewer(core, user_id).await
    }

    /// An account was suspended or reinstated: its shorts disappear from
    /// (or return to) everyone else's view, the hashtag and sound pages and
    /// the search index. The event only says that something changed; what
    /// the account's standing is now is read from the account, so a ban and
    /// its lifting arriving in the wrong order still end right.
    async fn on_user_standing_changed(&self, user_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        let standing: Option<bool> = sqlx::query_scalar("SELECT banned_at IS NOT NULL FROM users WHERE id = $1")
            .bind(user_id)
            .fetch_optional(&core.db)
            .await?;
        let Some(suspended) = standing else { return Ok(()) };
        let affected: Vec<ShortRow> = sqlx::query_as(concat!(
            "SELECT ",
            short_columns!(),
            " FROM shorts s WHERE s.owner_id = $1 AND s.suspended <> $2 ORDER BY s.id"
        ))
        .bind(user_id)
        .bind(suspended)
        .fetch_all(&core.db)
        .await?;
        for short in affected {
            let context = listing::Context::load(self, &short).await?;
            let mut tx = core.db.begin().await?;
            sqlx::query("UPDATE shorts SET suspended = $2 WHERE id = $1")
                .bind(short.id)
                .bind(suspended)
                .execute(&mut *tx)
                .await?;
            if after_change_if_present(core, &mut tx, short.id, &context).await? {
                tx.commit().await?;
            }
        }
        Ok(())
    }

    /// Two users blocked each other: neither keeps the other's shorts in
    /// their saved or liked list. (Feeds, pages and lookups hide the other's
    /// shorts immediately, without waiting for the event; the video domain
    /// ends the subscriptions between the two.) A block that was lifted
    /// again before its event arrived takes nothing away.
    async fn on_user_blocked(&self, user_id: Uuid, blocked_id: Uuid) -> AppResult<()> {
        if !graph::is_blocked_either(&self.core, user_id, blocked_id).await? {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        sqlx::query(
            "WITH gone AS (
                 DELETE FROM short_saves v USING shorts s
                 WHERE s.id = v.short_id
                   AND ((v.user_id = $1 AND s.owner_id = $2) OR (v.user_id = $2 AND s.owner_id = $1))
                 RETURNING v.short_id
             )
             UPDATE shorts s SET save_count = GREATEST(s.save_count - 1, 0) FROM gone WHERE s.id = gone.short_id",
        )
        .bind(user_id)
        .bind(blocked_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query(
            "DELETE FROM short_likes l USING shorts s
             WHERE s.id = l.short_id
               AND ((l.user_id = $1 AND s.owner_id = $2) OR (l.user_id = $2 AND s.owner_id = $1))",
        )
        .bind(user_id)
        .bind(blocked_id)
        .execute(&mut *tx)
        .await?;
        // Nor do they come back with a short that a moderator took down.
        for table in ["short_saves", "short_likes"] {
            takedown::forget_copies(
                table,
                "EXISTS (SELECT 1 FROM content_takedown_rows s
                         WHERE s.action_id = k.action_id AND s.table_name = 'shorts' AND NOT s.is_link
                           AND s.data ->> 'id' = r.short_id::text
                           AND ((s.data ->> 'owner_id' = $1::text AND r.user_id = $2)
                                OR (s.data ->> 'owner_id' = $2::text AND r.user_id = $1)))",
            )
            .bind(user_id)
            .bind(blocked_id)
            .execute(&mut *tx)
            .await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// A moderator took a short down: it is deleted for good, withdrawn or
    /// not, and its upload with it. The admin domain notifies the owner.
    async fn on_content_removed(&self, removed: ContentRemoved) -> AppResult<()> {
        if removed.subject_type == SubjectType::SUBJECT_TYPE_SHORT as i32
            && let Some(short) = shorts::find_by_id(&self.core, removed.subject_id).await?
        {
            shorts::delete(&self.core, &short, None, Removal::Moderation).await?;
        }
        Ok(())
    }

    /// The takedown of a short was reversed: it is back with its likes, saves
    /// and figures, listed and found again as far as it may be now. Nobody is
    /// told of it a second time.
    async fn on_content_restored(&self, restored: Restored) -> AppResult<()> {
        // Counted by `after_change_in`, like any short that becomes public.
        let uncounted = [("shorts", serde_json::json!({ "listed": false }))];
        let mut tx = self.core.db.begin().await?;
        let owners = takedown::values(&mut tx, restored.action_id, "shorts", "owner_id").await?;
        let locked = match owners.first() {
            Some(owner_id) => locks::hold_owner(&mut tx, *owner_id, Hold::Row).await?,
            None => false, // handled before: nothing comes back
        };
        if takedown::put_back(&mut tx, restored.action_id, "shorts", &uncounted).await? > 0 {
            // Without the saves and remixes that ended meanwhile (a block, an erased account). The likes and
            // comments are the engagement domain's to count again (`counter_changed`).
            sqlx::query(
                "UPDATE shorts SET save_count = (SELECT count(*) FROM short_saves WHERE short_id = $1),
                        (remix_count, adults_only_remix_count) =
                            (SELECT count(*), count(*) FILTER (WHERE r.adults_only) FROM shorts r
                             WHERE r.remix_of_id = $1 AND r.listed),
                        owner_locked = $2
                 WHERE id = $1",
            )
            .bind(restored.subject_id)
            .bind(locked)
            .execute(&mut *tx)
            .await?;
            // Its hashtags are counted again with it.
            sqlx::query("DELETE FROM short_hashtag_uses WHERE short_id = $1")
                .bind(restored.subject_id)
                .execute(&mut *tx)
                .await?;
            sqlx::query(
                "UPDATE short_sounds d SET (use_count, adults_only_count) =
                     (SELECT count(*), count(*) FILTER (WHERE s.adults_only) FROM shorts s WHERE s.sound_id = d.id AND s.listed)
                 WHERE d.id = (SELECT sound_id FROM shorts WHERE id = $1)",
            )
            .bind(restored.subject_id)
            .execute(&mut *tx)
            .await?;
        }
        tx.commit().await?;
        let Some(short) = shorts::find_by_id(&self.core, restored.subject_id).await? else { return Ok(()) };
        // Also when the event comes twice: listing a listed short changes nothing.
        let context = Context::load(self, &short).await?;
        let mut tx = self.core.db.begin().await?;
        listing::after_change_in(&self.core, &mut tx, short.id, false, &context).await?;
        tx.commit().await?;
        Ok(())
    }

    /// A channel was deleted: its shorts go with it, and nobody follows it
    /// or holds marks against it any more. When a moderator took the channel
    /// down, its shorts go as taken down too.
    async fn on_channel_deleted(&self, channel: ChannelDeleted) -> AppResult<()> {
        let core = &self.core;
        let channel_id = channel.channel_id;
        let removal = if channel.taken_down { Removal::Moderation } else { Removal::ChannelDeleted };
        shorts::delete_of_channel(core, channel_id, removal).await?;
        sqlx::query("DELETE FROM short_follows WHERE channel_id = $1").bind(channel_id).execute(&core.db).await?;
        sqlx::query("DELETE FROM short_hidden WHERE channel_id = $1").bind(channel_id).execute(&core.db).await?;
        Ok(())
    }

    /// A subscription began or ended. The copy in `short_follows` is set to
    /// what the video domain says *now*, not to what the event says: the
    /// two events of a quick subscribe-and-unsubscribe may arrive in either
    /// order. A new subscription also credits the short the user just
    /// watched, if any (once: the credit is claimed).
    async fn on_subscription_changed(&self, user_id: Uuid, channel_id: Uuid, began: bool) -> AppResult<()> {
        let core = &self.core;
        if channels::is_subscribed(core, user_id, channel_id).await? {
            sqlx::query(
                "INSERT INTO short_follows (user_id, channel_id)
                 SELECT $1, $2 WHERE EXISTS (SELECT 1 FROM users WHERE id = $1)
                 ON CONFLICT DO NOTHING",
            )
            .bind(user_id)
            .bind(channel_id)
            .execute(&core.db)
            .await?;
            if began {
                self.credit_follow(user_id, channel_id).await?;
            }
        } else {
            sqlx::query("DELETE FROM short_follows WHERE user_id = $1 AND channel_id = $2")
                .bind(user_id)
                .bind(channel_id)
                .execute(&core.db)
                .await?;
        }
        Ok(())
    }

    /// A reaction changed in the engagement domain at `at`: keep the copy
    /// of who likes which short, and count a new like towards the short's
    /// ranking (once per account).
    async fn on_reaction_changed(&self, changed: ReactionChanged, at: Time) -> AppResult<()> {
        if changed.subject_type != SubjectType::SUBJECT_TYPE_SHORT as i32 {
            return Ok(());
        }
        let (likes, liked) = (changed.kind == REACTION_LIKE, changed.previous_kind == REACTION_LIKE);
        if likes == liked {
            return Ok(());
        }
        let applied = self.mirror_like(changed.user_id, changed.subject_id, likes, at).await?;
        if applied && likes {
            self.count_engagement(changed.subject_id, Engagement::Like, changed.user_id).await?;
        }
        Ok(())
    }

    /// A comment entered public view: it counts towards the short's ranking
    /// once per commenter, however many comments they write.
    async fn on_comment_published(&self, comment: CommentPublished) -> AppResult<()> {
        if comment.subject_type != SubjectType::SUBJECT_TYPE_SHORT as i32 {
            return Ok(());
        }
        self.count_engagement(comment.subject_id, Engagement::Comment, comment.author_id).await
    }

    /// Adds a like or comment of `user_id` to the hourly statistics of a
    /// short, if it is the first of that account this week.
    async fn count_engagement(&self, short_id: Uuid, engagement: Engagement, user_id: Uuid) -> AppResult<()> {
        let Some(short) = shorts::find_by_id(&self.core, short_id).await? else { return Ok(()) };
        // A write that failed is counted by the event's redelivery (or the account's next like).
        let db = self.core.db.clone();
        self.count_signal(&short, engagement, user_id, async move {
            signals::bump_hourly(&db, short_id, engagement, 1).await
        })
        .await?;
        Ok(())
    }

    /// A short was reported: from now on its owner cannot delete it out of
    /// the moderators' reach (see [`shorts::delete_by_owner`]).
    async fn on_report_created(&self, report: ReportCreated, at: Time) -> AppResult<()> {
        if report.subject_type != SubjectType::SUBJECT_TYPE_SHORT as i32 {
            return Ok(());
        }
        sqlx::query("UPDATE shorts SET reported_at = GREATEST(COALESCE(reported_at, $2), $2) WHERE id = $1")
            .bind(report.subject_id)
            .bind(at)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }

    /// Decides, once per short, whether its subscribers are told, and
    /// returns the cursor to continue from: [`ANNOUNCE_STARTED`], or
    /// [`ANNOUNCE_FINISHED`] when the channel has used up its allowance for
    /// the day (subscribers still find the short in their following feed).
    /// A decision that was already made is returned as it stands.
    async fn start_announcement(&self, short: &ShortRow) -> AppResult<Uuid> {
        let mut tx = self.core.db.begin().await?;
        // One decision per channel at a time, so the allowance holds when
        // several shorts go out together. Everything runs on this transaction.
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
            .bind(format!("shorts:announce:{}", short.channel_id.simple()))
            .execute(&mut *tx)
            .await?;
        let decided: Option<Option<Uuid>> =
            sqlx::query_scalar("SELECT announce_cursor FROM shorts WHERE id = $1 FOR UPDATE")
                .bind(short.id)
                .fetch_optional(&mut *tx)
                .await?;
        match decided {
            None => return Ok(ANNOUNCE_FINISHED), // deleted meanwhile
            Some(Some(cursor)) => return Ok(cursor),
            Some(None) => {}
        }
        let told_today: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM shorts
             WHERE channel_id = $1 AND subscribers_told AND announced_at > now() - interval '24 hours'",
        )
        .bind(short.channel_id)
        .fetch_one(&mut *tx)
        .await?;
        let tell = told_today < self.cfg.announcements_per_day;
        let cursor = if tell { ANNOUNCE_STARTED } else { ANNOUNCE_FINISHED };
        sqlx::query("UPDATE shorts SET announce_cursor = $2, subscribers_told = $3 WHERE id = $1")
            .bind(short.id)
            .bind(cursor)
            .bind(tell)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(cursor)
    }

    /// Handles one `shorts.announce` job: notifies subscribers of the
    /// channel about a newly published short, in batches by user ID, and
    /// queues its successor when subscribers are left. Returns how many
    /// notifications were requested.
    ///
    /// Who hears what: level ALL gets inbox and push; PERSONALIZED gets the
    /// inbox entry, and the push only if they liked or saved one of the
    /// channel's shorts recently; NONE gets nothing. A short shared with an
    /// audience (friends, followers, close friends, a circle — or a public
    /// short of a locked account, which reaches followers) is announced to
    /// the subscribers in that audience only. A channel
    /// announces a few shorts a day (`announcements_per_day`), not every one.
    ///
    /// How far the notifications got is stored with the short
    /// (`announce_cursor`) and moved in the transaction that requests a
    /// batch. The job's own `after` is only a hint: a job that is retried,
    /// or queued twice, continues from the stored cursor, so no subscriber
    /// is told twice.
    pub async fn announce(&self, job: AnnounceJob) -> AppResult<u64> {
        let core = &self.core;
        let Some(short) = shorts::find_by_id(core, job.short_id).await? else { return Ok(0) };
        let audience_exists = short.is_published()
            && !short.suspended
            && matches!(
                short.visibility,
                PUBLIC | FRIENDS | access::FOLLOWERS | access::CLOSE_FRIENDS | access::CIRCLE
            );
        if !audience_exists || !short.notify_subscribers {
            return Ok(0);
        }
        let Some(channel) = channels::find_by_id(core, short.channel_id).await? else { return Ok(0) };
        let mut cursor = match short.announce_cursor {
            Some(cursor) => cursor,
            None => self.start_announcement(&short).await?,
        };
        if cursor == ANNOUNCE_FINISHED {
            return Ok(0);
        }
        // Both lists are sorted by user ID; everyone at ALL is also in the wider one.
        let listeners = channels::subscriber_ids(core, channel.id, NotifyLevel::Personalized).await?;
        let pushed = channels::subscriber_ids(core, channel.id, NotifyLevel::All).await?;
        // Who is in the short's audience now (the lock as the social domain knows it).
        let context = listing::Context::load(self, &short).await?;

        let batch_size = self.cfg.announce_batch_size.max(1) as usize;
        let mut notified = 0;
        for nth in 1..=ANNOUNCE_BATCHES_PER_JOB {
            let start = listeners.partition_point(|user_id| *user_id <= cursor);
            let batch = &listeners[start..listeners.len().min(start + batch_size)];
            let Some(last) = batch.last().copied() else {
                // Nobody (left) to tell.
                sqlx::query("UPDATE shorts SET announce_cursor = $2 WHERE id = $1 AND announce_cursor = $3")
                    .bind(short.id)
                    .bind(ANNOUNCE_FINISHED)
                    .bind(cursor)
                    .execute(&core.db)
                    .await?;
                break;
            };
            let more = start + batch.len() < listeners.len();
            let engaged: Vec<Uuid> = sqlx::query_scalar(
                "SELECT l.user_id FROM short_likes l JOIN shorts s ON s.id = l.short_id
                 WHERE s.channel_id = $1 AND l.user_id = ANY($2) AND l.liked
                   AND l.created_at > now() - make_interval(days => $3)
                 UNION
                 SELECT v.user_id FROM short_saves v JOIN shorts s ON s.id = v.short_id
                 WHERE s.channel_id = $1 AND v.user_id = ANY($2) AND v.created_at > now() - make_interval(days => $3)",
            )
            .bind(channel.id)
            .bind(batch)
            .bind(ENGAGED_DAYS)
            .fetch_all(&core.db)
            .await?;
            let mut tx = core.db.begin().await?;
            // Claim the batch: whoever moves the cursor past it tells it.
            let claimed = sqlx::query("UPDATE shorts SET announce_cursor = $2 WHERE id = $1 AND announce_cursor = $3")
                .bind(short.id)
                .bind(if more { last } else { ANNOUNCE_FINISHED })
                .bind(cursor)
                .execute(&mut *tx)
                .await?
                .rows_affected()
                == 1;
            if !claimed {
                // Another run of this job is ahead of us (or the short is gone).
                return Ok(notified);
            }
            let reached = context.reached_among(&mut tx, &short, batch).await?;
            for user_id in batch.iter().filter(|user_id| reached.contains(user_id)) {
                let push = pushed.binary_search(user_id).is_ok() || engaged.contains(user_id);
                outbound::notify(&mut *tx, &published_notification(*user_id, &short, &channel, push)).await?;
                notified += 1;
            }
            if more && nth == ANNOUNCE_BATCHES_PER_JOB {
                let next = AnnounceJob { short_id: short.id, after: Some(last) };
                jobs::enqueue(&mut tx, Announce, &next, EnqueueOptions::default()).await?;
            }
            tx.commit().await?;
            if !more {
                break;
            }
            cursor = last;
        }
        Ok(notified)
    }

    /// Handles one `shorts.reindex` job: republishes a batch of search
    /// documents of `job.kind` and queues its successor.
    pub async fn reindex(&self, job: ReindexJob) -> AppResult<()> {
        let core = &self.core;
        let last: Option<Uuid> = match job.kind.as_str() {
            "hashtag" => hashtags::mark_for_reindex(core, job.after).await?,
            "short" => {
                let rows: Vec<ShortRow> = sqlx::query_as(concat!(
                    "SELECT ",
                    short_columns!(),
                    " FROM shorts s WHERE s.listed AND ($1::uuid IS NULL OR s.id > $1) ORDER BY s.id LIMIT $2"
                ))
                .bind(job.after)
                .bind(REINDEX_BATCH)
                .fetch_all(&core.db)
                .await?;
                let mut channel_ids: Vec<Uuid> = rows.iter().map(|row| row.channel_id).collect();
                channel_ids.sort_unstable();
                channel_ids.dedup();
                let mut known: HashMap<Uuid, ChannelRow> = HashMap::new();
                for channel_id in channel_ids {
                    if let Some(channel) = channels::find_by_id(core, channel_id).await? {
                        known.insert(channel_id, channel);
                    }
                }
                // The documents are written from rows read again under a
                // lock: a short that stops being public meanwhile (an edit,
                // a suspension) writes its own change after ours, not before.
                let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
                let mut tx = core.db.begin().await?;
                let current: Vec<ShortRow> = sqlx::query_as(concat!(
                    "SELECT ",
                    short_columns!(),
                    " FROM shorts s WHERE s.id = ANY($1) AND s.listed ORDER BY s.id FOR SHARE"
                ))
                .bind(&ids)
                .fetch_all(&mut *tx)
                .await?;
                for row in &current {
                    if let Some(channel) = known.get(&row.channel_id) {
                        outbound::index(&mut *tx, listing::search_doc(row, channel)).await?;
                    }
                }
                tx.commit().await?;
                rows.last().map(|row| row.id).filter(|_| rows.len() as i64 == REINDEX_BATCH)
            }
            _ => None,
        };
        if let Some(last) = last {
            let next = ReindexJob { kind: job.kind.clone(), after: Some(last) };
            let mut tx = core.db.begin().await?;
            jobs::enqueue(&mut tx, Reindex, &next, EnqueueOptions::default()).await?;
            tx.commit().await?;
        }
        Ok(())
    }
}

/// Brings what is derived from a short up to date inside `tx`. Returns
/// `false` (nothing to commit) when the short was deleted meanwhile.
async fn after_change_if_present(
    core: &Core,
    tx: &mut shorts::Tx<'_>,
    short_id: Uuid,
    context: &listing::Context,
) -> AppResult<bool> {
    match listing::after_change_in(core, tx, short_id, false, context).await {
        Ok(_) => Ok(true),
        Err(error) if error.is_not_found() => Ok(false),
        Err(error) => Err(error),
    }
}

/// The notification that tells a subscriber about a new short. It speaks
/// for the channel: there is no actor, because a channel does not reveal
/// the account behind it.
fn published_notification(
    user_id: Uuid,
    short: &ShortRow,
    channel: &ChannelRow,
    push: bool,
) -> outbound::NotificationRequest {
    let caption = excerpt(&short.caption, 60);
    let body = if caption.is_empty() {
        outbound::Localized::new("新しいショートを投稿したよ！", "posted a new short")
    } else {
        outbound::Localized::new(format!("新しいショートを投稿したよ！「{caption}」"), format!("New short: {caption}"))
    };
    let mut request = outbound::NotificationRequest::new(
        user_id,
        "shorts.published",
        outbound::Localized::same(channel.name.clone()),
        body,
        short.path(),
    )
    .subject(SubjectType::SUBJECT_TYPE_SHORT, short.id)
    .collapse(format!("shorts.published:{}", short.id))
    .data(listing::short_data(short, channel));
    if let Some(url) = short.cover_url() {
        request = request.image(url);
    }
    if !push {
        request = request.inbox_only();
    }
    request
}
