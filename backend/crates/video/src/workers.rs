//! Background work of the video domain: reacting to other domains' events,
//! the subscriber notification fan-out, and the periodic workers.
//!
//! | Worker | Cadence | What |
//! |---|---|---|
//! | event consumer `video` | — | [`Video::handle_event`] |
//! | job `video.announce` | — | [`Video::announce`]: one batch of subscriber notifications |
//! | job `video.publish` | `publish_interval_seconds` | publishes scheduled videos that are due |
//! | job `video.catch_up` | 5 min | catches up videos and replacements whose processing result was missed, and deletes files replaced more than [`replace::RETIRED_GRACE`] ago |
//! | job `video.trending` | `trending_interval_seconds` | recomputes trending scores |
//! | job `video.owner_locks` | hourly | applies locks and unlocks that videos and playlists missed ([`locks::sync_owners`]) |
//! | job `video.moved_subtitles` | — | deletes the subtitle files a narrowed video left at their old addresses |
//! | job `video.parties` | 10 s | drops silent members, ends over-long parties, purges old ones |
use std::time::Duration;

use tokuly_core::{
    events::{self as core_events, ConsumeOptions, Event},
    jobs::{self, EnqueueOptions, JobKind, Kind, Schedule, ServeOptions, Tick},
    outbound::{self, SUBJECT_RESTRICTED_TOPIC, SubjectDeleted},
    prelude::*,
    takedown::{self, EXPUNGED_TOPIC, RESTORED_TOPIC, Restored},
};
use tokuly_media::events::{AssetEvent, AssetRef};
use tokuly_proto::common::SubjectType;
use tokuly_social::{
    graph,
    lock_copies::{self, Hold},
};

use crate::{
    Video, access,
    channels::{self, ChannelRow, channel_columns},
    events::{
        ASSET_DELETED, ASSET_FAILED, ASSET_PUT_AWAY, ASSET_READY, Announce, AnnounceJob, CONTENT_REMOVED,
        ContentRemoved, FOLLOW_SETTINGS_CHANGED, FollowSettingsChanged, OWNER_SUSPENDED, OwnerSuspended, USER_BANNED,
        USER_BLOCKED, USER_DELETED, USER_UNBANNED, UserBlocked, UserRef, VIDEO_PUBLISHED, VideoEvent,
    },
    feeds, locks, party, playlists, replace, search, subtitles,
    videos::{self, VideoRow, video_columns},
};

/// A subscriber "keeps watching" a channel if they watched it this recently.
const ENGAGED_WINDOW: &str = "30 days";
/// `announce_cursor` of a video whose subscribers have all been told.
const ANNOUNCE_FINISHED: Uuid = Uuid::max();

/// Publishes the scheduled videos that are due, every `publish_interval_seconds`.
struct Publish;

impl Kind for Publish {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("video.publish");
}

/// Catches up what was missed of processed uploads, and deletes replaced files, every five minutes.
struct CatchUp;

impl Kind for CatchUp {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("video.catch_up");
}

/// Recomputes the trending scores, every `trending_interval_seconds`.
struct Trending;

impl Kind for Trending {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("video.trending");
}

/// Finds the accounts whose lock or suspension did not reach all of their channels, videos and playlists
/// ([`locks::sync_owners`], [`Video::sync_owner_suspensions`]), every hour.
struct OwnerLocks;

impl Kind for OwnerLocks {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("video.owner_locks");
}

/// Looks after watch parties ([`party::sweep`]), every ten seconds.
struct Parties;

impl Kind for Parties {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("video.parties");
}

impl Video {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let video = self.clone();
        // Run again: the video says how far the telling got, and that is moved
        // in the transaction that tells a page.
        self.core.jobs.serve(Announce, ServeOptions::default(), move |job: AnnounceJob| {
            let video = video.clone();
            async move { video.announce(job).await.map(drop) }
        });

        let video = self.clone();
        // Run again: a video is published once.
        self.core.jobs.every(Publish, Schedule::about(self.cfg.publish_interval_seconds, 0), move || {
            let video = video.clone();
            async move {
                match videos::publish_due(&video.core).await? {
                    0 => {}
                    count => tracing::info!(count, "published scheduled videos"),
                }
                Ok(())
            }
        });

        let video = self.clone();
        // Run again: what is gone is gone.
        self.core.jobs.serve(subtitles::Moved, ServeOptions::default(), move |files: subtitles::MovedFiles| {
            let video = video.clone();
            async move { subtitles::delete_moved(&video.core, files).await }
        });

        let video = self.clone();
        // Run again: nothing is left to catch up with.
        self.core.jobs.every(CatchUp, Schedule::EveryMinutes(5, 2), move || {
            let video = video.clone();
            async move { video.catch_up().await }
        });

        let video = self.clone();
        // Run again: the same scores.
        self.core.jobs.every(Trending, Schedule::about(self.cfg.trending_interval_seconds.max(10), 49), move || {
            let video = video.clone();
            async move { feeds::refresh_trending(&video.core, video.cfg.trending_half_life_hours).await.map(drop) }
        });

        let video = self.clone();
        // Run again: they are in line.
        self.core.jobs.every(OwnerLocks, Schedule::HourlyAt(46), move || {
            let video = video.clone();
            async move {
                // Each whether or not the other works.
                let locks = locks::sync_owners(&video.core).await;
                let suspensions = video.sync_owner_suspensions().await;
                match locks? {
                    0 => {}
                    accounts => tracing::info!(accounts, "videos brought in line with their owners' lock"),
                }
                match suspensions? {
                    0 => {}
                    accounts => tracing::info!(accounts, "videos brought in line with their owners' suspension"),
                }
                Ok(())
            }
        });

        let video = self.clone();
        // Run again: whoever fell silent is out.
        self.core.jobs.every(Parties, Schedule::EverySeconds(10), move || {
            let video = video.clone();
            async move { video.look_after_parties().await }
        });
    }

    /// Starts the workers listed in the module documentation. Call once, in
    /// worker processes.
    pub fn spawn_workers(&self) {
        let video = self.clone();
        tokio::spawn(async move {
            let handler = video.clone();
            core_events::consume(
                video.core.bus.clone(),
                "video",
                &[
                    ASSET_READY,
                    ASSET_FAILED,
                    ASSET_DELETED,
                    ASSET_PUT_AWAY,
                    USER_DELETED,
                    USER_BANNED,
                    USER_UNBANNED,
                    USER_BLOCKED,
                    FOLLOW_SETTINGS_CHANGED,
                    CONTENT_REMOVED,
                    SUBJECT_RESTRICTED_TOPIC,
                    RESTORED_TOPIC,
                    EXPUNGED_TOPIC,
                    VIDEO_PUBLISHED,
                ],
                // Deleting a creator's whole catalogue takes a while.
                ConsumeOptions { time_limit: Duration::from_secs(15 * 60), ..Default::default() },
                video.core.shutdown.clone(),
                move |event| {
                    let video = handler.clone();
                    async move { video.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Moves the videos and replacements whose processing result was missed,
    /// and deletes the files replaced long enough ago; each whether or not the
    /// others work.
    async fn catch_up(&self) -> AppResult<()> {
        let videos = videos::reconcile_processing(&self.core).await;
        let replacements = replace::reconcile(&self.core).await;
        let retired = replace::delete_retired(&self.core).await;
        let (videos, replacements, retired) = (videos?, replacements?, retired?);
        if videos + replacements + retired > 0 {
            tracing::info!(videos, replacements, retired, "caught up with processed uploads, deleted replaced files");
        }
        Ok(())
    }

    async fn look_after_parties(&self) -> AppResult<()> {
        let sweep = party::sweep(&self.core, self.cfg.party_member_timeout_seconds, self.cfg.party_max_hours).await?;
        if sweep == party::Sweep::default() {
            return Ok(());
        }
        tracing::debug!(?sweep, "watch party sweep");
        Ok(())
    }

    /// Dispatches a consumed event. Every reaction is idempotent. Public so
    /// tests can deliver events without a running relay.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            ASSET_READY | ASSET_FAILED => self.on_asset_processed(event.data::<AssetEvent>()?.asset_id).await,
            ASSET_DELETED => self.on_asset_deleted(event.data::<AssetEvent>()?.asset_id).await,
            ASSET_PUT_AWAY => subtitles::follow_file(&self.core, event.data::<AssetRef>()?.asset_id).await,
            USER_DELETED => self.on_user_deleted(event.data::<UserRef>()?.user_id).await,
            USER_BANNED | USER_UNBANNED => self.sync_owner_suspension(event.data::<UserRef>()?.user_id).await,
            USER_BLOCKED => {
                let blocked: UserBlocked = event.data()?;
                self.on_user_blocked(blocked.user_id, blocked.blocked_id).await
            }
            FOLLOW_SETTINGS_CHANGED => {
                self.sync_owner_lock(event.data::<FollowSettingsChanged>()?.user_id).await.map(drop)
            }
            // Some in a party may no longer watch.
            SUBJECT_RESTRICTED_TOPIC => {
                let restricted: SubjectDeleted = event.data()?;
                match restricted.subject_type == SubjectType::SUBJECT_TYPE_VIDEO as i32 {
                    true => party::end_for_video(&self.core, restricted.subject_id).await,
                    false => Ok(()),
                }
            }
            CONTENT_REMOVED => self.on_content_removed(event.data()?).await,
            RESTORED_TOPIC => self.on_content_restored(event.data()?).await,
            EXPUNGED_TOPIC => self.on_content_expunged(event.data()?).await,
            VIDEO_PUBLISHED => self.on_video_published(event.data()?).await,
            _ => Ok(()),
        }
    }

    /// An upload finished processing (or failed): move the video that plays it.
    /// Or the upload replacing a video's file: switch to it, or record why not.
    async fn on_asset_processed(&self, asset_id: Uuid) -> AppResult<()> {
        let video: Option<VideoRow> = sqlx::query_as(concat!(
            "SELECT ",
            video_columns!(),
            " FROM videos v WHERE v.asset_id = $1 OR v.replacement_asset_id = $1"
        ))
        .bind(asset_id)
        .fetch_optional(&self.core.db)
        .await?;
        match video {
            Some(video) if video.replacement_asset_id == Some(asset_id) => replace::sync(&self.core, &video).await,
            Some(video) => videos::sync_processing(&self.core, &video).await,
            None => Ok(()),
        }
    }

    /// An upload was deleted under us (a takedown of the file, or the media
    /// domain cleaning up): what showed it goes with it.
    async fn on_asset_deleted(&self, asset_id: Uuid) -> AppResult<()> {
        let video: Option<VideoRow> =
            sqlx::query_as(concat!("SELECT ", video_columns!(), " FROM videos v WHERE v.asset_id = $1"))
                .bind(asset_id)
                .fetch_optional(&self.core.db)
                .await?;
        if let Some(video) = video {
            // Nobody but a moderator deletes an upload in use, so the video counts as taken down.
            videos::delete(&self.core, &video, None, true).await?;
        }
        // A file on its way in, or one kept after a replacement: the video
        // keeps playing what it plays.
        let replacing: Option<Uuid> = sqlx::query_scalar("SELECT id FROM videos WHERE replacement_asset_id = $1")
            .bind(asset_id)
            .fetch_optional(&self.core.db)
            .await?;
        if let Some(video_id) = replacing {
            replace::forget(&self.core, video_id, asset_id).await?;
        }
        replace::forget_retired(&self.core, asset_id).await?;
        // A custom thumbnail falls back to the poster frame; channel art is
        // cleared. Search documents that showed the picture show the new one.
        let mut tx = self.core.db.begin().await?;
        let videos: Vec<Uuid> = sqlx::query_scalar(
            "UPDATE videos SET thumbnail_asset_id = NULL, thumbnail = poster WHERE thumbnail_asset_id = $1
             RETURNING id",
        )
        .bind(asset_id)
        .fetch_all(&mut *tx)
        .await?;
        for video_id in videos {
            let Some(video) = videos::find_in(&mut tx, video_id).await? else { continue };
            if !video.is_public() {
                continue;
            }
            if let Some(channel) = channels::find_in(&mut tx, video.channel_id).await? {
                search::sync_video(&mut tx, true, &video, &channel).await?;
            }
        }
        let iconless: Vec<Uuid> = sqlx::query_scalar(
            "UPDATE channels SET icon = NULL, icon_asset_id = NULL WHERE icon_asset_id = $1 RETURNING id",
        )
        .bind(asset_id)
        .fetch_all(&mut *tx)
        .await?;
        for channel_id in iconless {
            if let Some(channel) = channels::find_in(&mut tx, channel_id).await? {
                search::index_channel(&mut tx, &channel).await?;
            }
        }
        sqlx::query("UPDATE channels SET banner = NULL, banner_asset_id = NULL WHERE banner_asset_id = $1")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(())
    }

    /// An account was erased: its channels with everything on them, its
    /// playlists, and every trace it left on other people's content.
    async fn on_user_deleted(&self, user_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        for channel in channels::owned_by(core, user_id).await? {
            channels::delete(core, &channel, None, false).await?;
        }

        // Seats in parties: leaving hands over hosting or ends the party.
        let seats: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT m.party_id, m.id FROM watch_party_members m JOIN watch_parties p ON p.id = m.party_id
             WHERE m.user_id = $1 AND p.ended_at IS NULL",
        )
        .bind(user_id)
        .fetch_all(&core.db)
        .await?;
        for (party_id, member_id) in seats {
            let mut tx = core.db.begin().await?;
            let Ok(open) = party::lock_open(&mut tx, party_id).await else { continue };
            let Some(member) = party::member_in(&mut tx, party_id, member_id).await? else { continue };
            let departure = party::remove_member_in(&mut tx, &open, &member).await?;
            tx.commit().await?;
            party::announce_departure(core, &departure, tokuly_proto::video::PartyLeaveReason::PARTY_LEAVE_REASON_LEFT)
                .await;
        }

        let mut tx = core.db.begin().await?;
        // Counters on other people's videos and channels lose this user's share, then the
        // user's playlists go: the order of every path (`crate::locks`).
        sqlx::query(
            "WITH rated AS (
                 SELECT v.id, r.rating FROM videos v JOIN video_reactions r ON r.video_id = v.id
                 WHERE r.user_id = $1 ORDER BY v.id FOR UPDATE OF v
             )
             UPDATE videos v SET like_count = GREATEST(v.like_count - (r.rating = 2)::int, 0),
                                 dislike_count = GREATEST(v.dislike_count - (r.rating = 3)::int, 0)
             FROM rated r WHERE r.id = v.id",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query(
            "WITH subscribed AS (
                 SELECT c.id FROM channels c JOIN channel_subscriptions s ON s.channel_id = c.id
                 WHERE s.user_id = $1 ORDER BY c.id FOR UPDATE OF c
             )
             UPDATE channels c SET subscriber_count = GREATEST(c.subscriber_count - 1, 0)
             FROM subscribed s WHERE s.id = c.id",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        let playlist_ids: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM playlists WHERE owner_id = $1 ORDER BY id")
            .bind(user_id)
            .fetch_all(&mut *tx)
            .await?;
        for playlist_id in playlist_ids {
            playlists::delete_in(&mut tx, playlist_id, user_id, None).await?;
        }
        for table in [
            "channel_subscriptions",
            "video_reactions",
            "watch_history",
            "video_user_settings",
            "video_feed_hidden",
            "watch_party_bans",
            "watch_party_messages",
            "watch_party_members",
        ] {
            sqlx::query(sqlx::AssertSqlSafe(format!("DELETE FROM {table} WHERE user_id = $1")))
                .bind(user_id)
                .execute(&mut *tx)
                .await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// An account was suspended or reinstated: its channels and everything
    /// on them disappear from (or return to) everyone else's view and search.
    /// The two events can come late or in the wrong order: what counts is
    /// whether the account is suspended now. Idempotent.
    pub async fn sync_owner_suspension(&self, user_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        // Alone, and in the order of every path (`crate::locks`).
        locks::hold_owner(&mut tx, user_id, Hold::Pass).await?;
        let suspended = lock_copies::is_suspended_in(&mut tx, user_id).await?;
        for rows in ["videos", "channels"] {
            let sql = format!("SELECT 1 FROM {rows} WHERE owner_id = $1 ORDER BY id FOR NO KEY UPDATE");
            sqlx::query(sqlx::AssertSqlSafe(sql)).bind(user_id).execute(&mut *tx).await?;
        }
        let videos = sqlx::query("UPDATE videos SET suspended = $2 WHERE owner_id = $1")
            .bind(user_id)
            .bind(suspended)
            .execute(&mut *tx)
            .await?
            .rows_affected();
        sqlx::query("UPDATE channels SET suspended = $2 WHERE owner_id = $1")
            .bind(user_id)
            .bind(suspended)
            .execute(&mut *tx)
            .await?;
        let listed: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM playlists WHERE owner_id = $1 AND kind = 1 AND visibility = 1 ORDER BY id FOR UPDATE",
        )
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        // Said from here, not left to `identity.user.banned`: a reader of that
        // event may come before this transaction and find the videos open.
        if suspended && videos > 0 {
            let withheld = OwnerSuspended { user_id };
            core_events::emit(&mut *tx, OWNER_SUSPENDED, Key::of("user", user_id), None, &withheld).await?;
        }
        let owned: Vec<ChannelRow> =
            sqlx::query_as(concat!("SELECT ", channel_columns!(), " FROM channels c WHERE c.owner_id = $1"))
                .bind(user_id)
                .fetch_all(&mut *tx)
                .await?;
        for channel in &owned {
            search::index_channel(&mut tx, channel).await?;
            let public: Vec<VideoRow> = sqlx::query_as(concat!(
                "SELECT ",
                video_columns!(),
                " FROM videos v WHERE v.channel_id = $1 AND v.status = 3 AND v.visibility = 1"
            ))
            .bind(channel.id)
            .fetch_all(&mut *tx)
            .await?;
            for video in &public {
                // `was_public` forces the write: the document is rewritten or removed.
                search::sync_video(&mut tx, true, video, channel).await?;
            }
        }
        for playlist_id in listed {
            playlists::sync_search_in(&mut tx, true, playlist_id).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// Runs [`Self::sync_owner_suspension`] for every account whose channels or
    /// videos say something else than the account. Returns how many there were.
    pub async fn sync_owner_suspensions(&self) -> AppResult<usize> {
        let mut behind = lock_copies::owners_suspended_behind(&self.core, "channels").await?;
        behind.extend(lock_copies::owners_suspended_behind(&self.core, "videos").await?);
        lock_copies::bring_in_line(behind, |owner_id| self.sync_owner_suspension(owner_id)).await
    }

    /// Two users blocked each other: neither stays subscribed to the other's channels.
    async fn on_user_blocked(&self, user_id: Uuid, blocked_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let subscriptions: Vec<(Uuid, Uuid, Uuid)> = sqlx::query_as(
            "SELECT s.user_id, s.channel_id, c.owner_id FROM channel_subscriptions s JOIN channels c ON c.id = s.channel_id
             WHERE (s.user_id = $1 AND c.owner_id = $2) OR (s.user_id = $2 AND c.owner_id = $1)
             ORDER BY s.channel_id",
        )
        .bind(user_id)
        .bind(blocked_id)
        .fetch_all(&mut *tx)
        .await?;
        for (subscriber, channel_id, owner_id) in subscriptions {
            channels::remove_subscription_in(&mut tx, subscriber, channel_id, owner_id).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// A moderator took content down. The admin domain notifies the owner.
    async fn on_content_removed(&self, removed: ContentRemoved) -> AppResult<()> {
        let core = &self.core;
        if removed.subject_type == SubjectType::SUBJECT_TYPE_VIDEO as i32 {
            if let Some(video) = videos::find_by_id(core, removed.subject_id).await? {
                videos::delete(core, &video, None, true).await?;
            }
        } else if removed.subject_type == SubjectType::SUBJECT_TYPE_CHANNEL as i32 {
            if let Some(channel) = channels::find_by_id(core, removed.subject_id).await? {
                channels::delete(core, &channel, None, true).await?;
            }
        } else if removed.subject_type == SubjectType::SUBJECT_TYPE_PLAYLIST as i32
            && let Some(playlist) = playlists::find_by_id(core, removed.subject_id).await?
        {
            let mut tx = core.db.begin().await?;
            playlists::delete_in(&mut tx, playlist.id, playlist.owner_id, None).await?;
            tx.commit().await?;
        }
        Ok(())
    }

    /// The takedown of a video was reversed: it is back with its subtitles,
    /// ratings, history and places in playlists, and found again. Clips cut
    /// from it and watch parties that ended with it do not come back.
    async fn on_content_restored(&self, restored: Restored) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let owners = takedown::values(&mut tx, restored.action_id, "videos", "owner_id").await?;
        let Some(owner_id) = owners.first() else { return Ok(()) };
        let locked = locks::hold_owner(&mut tx, *owner_id, Hold::Row).await?;
        // The channel and the playlists it comes back to count it again, in no order of their own.
        for (table, column, rows) in
            [("videos", "channel_id", "channels"), ("playlist_items", "playlist_id", "playlists")]
        {
            let ids = takedown::values(&mut tx, restored.action_id, table, column).await?;
            let sql = format!("SELECT 1 FROM {rows} WHERE id = ANY($1) ORDER BY id FOR NO KEY UPDATE");
            sqlx::query(sqlx::AssertSqlSafe(sql)).bind(ids).execute(&mut *tx).await?;
        }
        if takedown::put_back(&mut tx, restored.action_id, "video", &[]).await? == 0 {
            return Ok(());
        }
        // The owner may have been suspended or locked, or the end of either,
        // meanwhile, and whoever rated it may have erased their account.
        sqlx::query(
            "UPDATE videos v SET suspended = c.suspended, owner_locked = $2,
                 like_count = (SELECT count(*) FROM video_reactions WHERE video_id = v.id AND rating = 2),
                 dislike_count = (SELECT count(*) FROM video_reactions WHERE video_id = v.id AND rating = 3)
             FROM channels c WHERE v.id = $1 AND c.id = v.channel_id",
        )
        .bind(restored.subject_id)
        .bind(locked)
        .execute(&mut *tx)
        .await?;
        if let Some(video) = videos::find_in(&mut tx, restored.subject_id).await?
            && let Some(channel) = channels::find_in(&mut tx, video.channel_id).await?
        {
            search::sync_video(&mut tx, true, &video, &channel).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// The takedown of a video can no longer be reversed: its subtitle files go.
    async fn on_content_expunged(&self, ended: Restored) -> AppResult<()> {
        if ended.subject_type != SubjectType::SUBJECT_TYPE_VIDEO as i32
            || videos::find_by_id(&self.core, ended.subject_id).await?.is_some()
        {
            return Ok(());
        }
        videos::delete_subtitle_files(&self.core, ended.subject_id).await
    }

    /// A video reached its audience for the first time: start telling the
    /// channel's subscribers.
    async fn on_video_published(&self, published: VideoEvent) -> AppResult<()> {
        if !published.first_publication {
            return Ok(());
        }
        let job = AnnounceJob { video_id: published.video_id, after: None };
        let mut tx = self.core.db.begin().await?;
        jobs::enqueue(&mut tx, Announce, &job, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Handles one `video.announce` job: notifies the next batch of the
    /// channel's subscribers about a newly published video and queues the
    /// batch after it. Returns how many notifications were requested.
    ///
    /// Who hears what: level ALL gets inbox and push; PERSONALIZED gets the
    /// inbox entry, and the push only if they watched the channel recently;
    /// NONE gets nothing. A video shared with an audience (friends,
    /// followers, close friends, a circle — or a public video of a locked
    /// owner, which reaches followers) is announced to the subscribers in
    /// that audience only.
    ///
    /// How far it got is stored with the video (`announce_cursor`) and moved in
    /// the transaction that tells the batch and queues the next job, so no
    /// subscriber is told twice, however often a job runs.
    pub async fn announce(&self, job: AnnounceJob) -> AppResult<u64> {
        let core = &self.core;
        let Some(video) = videos::find_by_id(core, job.video_id).await? else { return Ok(0) };
        if !video.is_announceable() || !video.notify_subscribers {
            return Ok(0);
        }
        let Some(channel) = channels::find_by_id(core, video.channel_id).await? else { return Ok(0) };
        let batch_size = self.cfg.announce_batch_size;
        let told: Option<Uuid> = sqlx::query_scalar("SELECT announce_cursor FROM videos WHERE id = $1")
            .bind(video.id)
            .fetch_optional(&core.db)
            .await?
            .flatten();
        if told == Some(ANNOUNCE_FINISHED) {
            return Ok(0);
        }
        let batch: Vec<(Uuid, i32, bool)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT s.user_id, s.notify_level,
                    EXISTS (SELECT 1 FROM watch_history h JOIN videos w ON w.id = h.video_id
                            WHERE h.user_id = s.user_id AND w.channel_id = s.channel_id
                              AND h.last_watched_at > now() - interval '{ENGAGED_WINDOW}')
             FROM channel_subscriptions s
             WHERE s.channel_id = $1 AND s.notify_level >= 2 AND ($2::uuid IS NULL OR s.user_id > $2)
             ORDER BY s.user_id
             LIMIT $3"
        )))
        .bind(channel.id)
        .bind(told.or(job.after))
        .bind(batch_size)
        .fetch_all(&core.db)
        .await?;
        let next = batch.last().filter(|_| batch.len() as i64 == batch_size).map(|(user_id, _, _)| *user_id);

        let hidden = graph::blocked_ids_either(core, video.owner_id).await?;
        // Whom the video reaches right now, not by the copy. The members are read
        // before the transaction, for the account as it seems to be; under the hold
        // of every pass over its videos it is asked again.
        let mut locked = access::is_locked_now(core, video.owner_id).await?;
        let (mut tx, members) = loop {
            let audience = VideoRow { owner_locked: locked, ..video.clone() }.effective_audience();
            let members: Option<std::collections::HashSet<Uuid>> = match audience {
                graph::ContentAudience::Public => None,
                audience => {
                    Some(graph::audience_member_ids(core, video.owner_id, audience).await?.into_iter().collect())
                }
            };
            let mut tx = core.db.begin().await?;
            let locked_now = locks::hold_owner(&mut tx, video.owner_id, Hold::Row).await?;
            if lock_copies::is_suspended_in(&mut tx, video.owner_id).await? {
                return Ok(0);
            }
            if locked_now == locked {
                break (tx, members);
            }
            locked = locked_now;
        };
        // Claim the batch: whoever moves the cursor past it tells it.
        let claimed = sqlx::query(
            "UPDATE videos SET announce_cursor = $2 WHERE id = $1 AND announce_cursor IS NOT DISTINCT FROM $3",
        )
        .bind(video.id)
        .bind(next.unwrap_or(ANNOUNCE_FINISHED))
        .bind(told)
        .execute(&mut *tx)
        .await?
        .rows_affected()
            == 1;
        if !claimed {
            // Another run is ahead of this one, and queues what comes next.
            return Ok(0);
        }
        let mut notified = 0;
        for (user_id, level, engaged) in &batch {
            if hidden.contains(user_id) || members.as_ref().is_some_and(|members| !members.contains(user_id)) {
                continue;
            }
            // No actor: the notification is from the channel, which does not
            // reveal the account behind it.
            let mut request = outbound::NotificationRequest::new(
                *user_id,
                "video.published",
                outbound::Localized::same(channel.name.clone()),
                outbound::Localized::new(
                    format!("新しい動画を公開したよ！「{}」", video.title),
                    format!("New video: {}", video.title),
                ),
                video.path(),
            )
            .subject(SubjectType::SUBJECT_TYPE_VIDEO, video.id)
            .collapse(format!("video.published:{}", video.id))
            .data(serde_json::json!({
                "video_id": video.id,
                "short_id": video.short_id,
                "channel_id": channel.id,
                "channel_handle": channel.handle,
                "channel_name": channel.name,
                "channel_icon_url": channel.icon_url(),
            }));
            if let Some(url) = video.thumbnail_url() {
                request = request.image(url);
            }
            let push = *level == channels::NotifyLevel::All as i32 || *engaged;
            if !push {
                request = request.inbox_only();
            }
            outbound::notify(&mut *tx, &request).await?;
            notified += 1;
        }
        if next.is_some() {
            let job = AnnounceJob { video_id: video.id, after: next };
            jobs::enqueue(&mut tx, Announce, &job, EnqueueOptions::default()).await?;
        }
        tx.commit().await?;
        Ok(notified)
    }
}
