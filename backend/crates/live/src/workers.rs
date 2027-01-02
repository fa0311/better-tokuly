//! Background work of the live domain: reacting to events, the jobs and
//! the timers.
//!
//! | Worker | Cadence | What |
//! |---|---|---|
//! | event consumer `live` | — | [`Live::handle_event`] |
//! | job `live.announce` | — | [`Live::announce`]: one batch of "went live" notifications |
//! | job `live.archive` | — | [`Live::archive`]: recording → asset → video |
//! | job `live.clip` | — | [`Live::cut_clip`]: cuts a clip |
//! | job `live.reconcile` | `reconcile_interval_seconds` | [`Live::reconcile`]: follows the media server, ends abandoned streams, samples viewers |
//! | job `live.polls` | 1 s | [`Live::tick_polls`]: closes polls whose time is up, pushes held-back vote counts |
//! | job `live.owner_locks` | hourly | [`Live::sync_owner_locks`], [`Live::sync_owner_suspensions`]: applies locks, suspensions and their ends that streams and clips missed |
//! | job `live.sweep` | 5 min | [`Live::sweep_recordings`] |
//!
//! The reconciler holds a short lock in Valkey: a process that stood still long
//! enough to be taken for dead, and wakes up in the middle of its look at the
//! media server, must not apply it beside the one that took over. Should the
//! lock run out before, the next look, seconds later, puts right what an old one changed.
use std::{collections::HashMap, time::Duration};

use tokuly_core::{
    events::{self as core_events, ConsumeOptions, Event},
    ids::Ref,
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick},
    outbound::{SUBJECT_RESTRICTED_TOPIC, SubjectDeleted},
    prelude::*,
};
use tokuly_media::events::AssetEvent;
use tokuly_proto::{
    common::SubjectType,
    live::{Alert, AlertKind, EndReason, OverlayKind, live_event},
};
use tokuly_video::{
    events::{ChannelEvent, SubscriptionEvent, VideoEvent},
    videos,
};

use tokuly_social::lock_copies::{self, Hold};

use crate::{
    Live, chat, clips,
    events::{
        ASSET_DELETED, ASSET_FAILED, ASSET_PLAYABLE, ASSET_READY, Announce, AnnounceJob, Archive, ArchiveJob,
        CHANNEL_DELETED, CHANNEL_SUBSCRIBED, CIRCLE_DELETED, CIRCLE_MEMBERS_CHANGED, CONTENT_REMOVED, CircleChanged,
        ClipJob, ContentRemoved, CutClip, FOLLOW_REMOVED, FOLLOW_SETTINGS_CHANGED, FRIEND_REMOVED, FollowRemoved,
        FriendRemoved, GIFT_SENT, GiftSent, Ladder, LadderJob, OVERLAY_ADDRESS_ENDED, OWNER_SUSPENDED,
        OverlayAddressEnded, OwnerSuspended, STREAM_KEY_ENDED, STREAM_STARTED, StreamEvent, StreamKeyEnded,
        USER_BANNED, USER_BLOCKED, USER_DELETED, USER_UNBANNED, UserBlocked, UserRef, VIDEO_DELETED, VIDEO_PROCESSED,
        VIDEO_PUBLISHED, VIDEO_UNPUBLISHED, VIDEO_VISIBILITY_CHANGED,
    },
    overlay_addresses, overlays, search,
    streams::{self, ARCHIVE_FAILED, ARCHIVE_NONE, Aftermath, StreamRow, stream_columns},
};

const RECONCILE_LOCK: &str = "live:reconcile";
/// Little longer than it takes until another process has the job of one that
/// died: abandoned streams wait for this lock then.
const RECONCILE_LOCK_TTL: Duration = Duration::from_secs(10);

/// Follows the media server and ends abandoned streams, every `reconcile_interval_seconds`.
struct Reconcile;

impl Kind for Reconcile {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("live.reconcile");
}

/// Closes the polls whose time is up and pushes held-back votes, every second.
struct Polls;

impl Kind for Polls {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("live.polls");
}

/// Recordings, stuck archives and clips, deleted streams, unfinished gifts, every five minutes.
struct Sweep;

impl Kind for Sweep {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("live.sweep");
}

/// Finds the accounts whose lock or suspension did not reach all of their streams and clips
/// ([`Live::sync_owner_locks`], [`Live::sync_owner_suspensions`]), every hour.
struct OwnerLocks;

impl Kind for OwnerLocks {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("live.owner_locks");
}

impl Live {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let live = self.clone();
        // Run again: the stream says how far the telling got, and that is moved
        // in the transaction that tells a batch.
        self.core.jobs.serve(Announce, ServeOptions::default(), move |job: AnnounceJob| {
            let live = live.clone();
            async move { live.announce(job).await.map(drop) }
        });

        let live = self.clone();
        // Joining and storing hours of video takes a while. Again after success,
        // or twice at once: one attempt has the stream, which gets one video.
        let options = ServeOptions { concurrency: 2, time_limit: Duration::from_secs(12 * 3600) };
        self.core.jobs.serve(Archive, options, move |job: ArchiveJob| {
            let live = live.clone();
            async move { live.archive(job).await }
        });

        let live = self.clone();
        // Again after success: a clip that has its upload is not cut again.
        let options = ServeOptions { concurrency: 2, time_limit: Duration::from_secs(3600) };
        self.core.jobs.serve(CutClip, options, move |job: ClipJob| {
            let live = live.clone();
            async move { live.cut_clip(job).await }
        });

        let live = self.clone();
        // As long as a stream is on air. Again after success, or twice at once:
        // one run holds the stream, and one whose encoder is gone does nothing.
        let options = ServeOptions {
            concurrency: self.cfg.ladder_streams.max(1),
            time_limit: Duration::from_secs((self.cfg.max_hours.max(1) as u64 + 1) * 3600),
        };
        self.core.jobs.serve(Ladder, options, move |job: LadderJob| {
            let live = live.clone();
            async move { live.make_ladder(job).await }
        });

        let live = self.clone();
        // Again after success: the streams are as the media server says, and one ends once.
        self.core.jobs.every(Reconcile, Schedule::about(self.cfg.reconcile_interval_seconds, 0), move || {
            let live = live.clone();
            async move { live.reconcile_alone().await }
        });

        let live = self.clone();
        // Again after success: a poll is closed once. The pushes follow: a run
        // that dies in between tells nobody, and players count the time down themselves.
        self.core.jobs.every(Polls, Schedule::EverySeconds(1), move || {
            let live = live.clone();
            async move { live.tick_polls().await.map(drop) }
        });

        let live = self.clone();
        // Again after success: they are in line.
        self.core.jobs.every(OwnerLocks, Schedule::HourlyAt(51), move || {
            let live = live.clone();
            async move {
                // Each whether or not the other works.
                let locks = live.sync_owner_locks().await;
                let suspensions = live.sync_owner_suspensions().await;
                match locks? {
                    0 => {}
                    accounts => tracing::info!(accounts, "streams brought in line with their owners' lock"),
                }
                match suspensions? {
                    0 => {}
                    accounts => tracing::info!(accounts, "streams brought in line with their owners' suspension"),
                }
                Ok(())
            }
        });

        let live = self.clone();
        // Again after success: what is gone is gone, what was queued or settled is marked.
        self.core.jobs.every(Sweep, Schedule::EveryMinutes(5, 3), move || {
            let live = live.clone();
            async move {
                let sweep = live.sweep_recordings().await?;
                if sweep != Default::default() {
                    tracing::info!(?sweep, "recordings swept");
                }
                Ok(())
            }
        });
    }

    /// [`Live::reconcile`], unless another process is at it: the lock is held
    /// until the run is over, so two looks at the media server are never
    /// applied in the wrong order. (It expires by itself if its holder dies.)
    async fn reconcile_alone(&self) -> AppResult<()> {
        let live = self.clone();
        let reconciled = self
            .core
            .cache
            .locked(RECONCILE_LOCK.to_owned(), RECONCILE_LOCK_TTL, Duration::ZERO, move |_| async move {
                live.reconcile().await
            })
            .await?;
        let Some(report) = reconciled else { return Ok(()) };
        if report != Default::default() {
            tracing::info!(?report, "live streams reconciled");
        }
        Ok(())
    }

    /// Starts the event consumer. Call once, in worker processes.
    pub fn spawn_workers(&self) {
        let live = self.clone();
        tokio::spawn(async move {
            let handler = live.clone();
            core_events::consume(
                live.core.bus.clone(),
                "live",
                &[
                    USER_DELETED,
                    USER_BANNED,
                    USER_UNBANNED,
                    USER_BLOCKED,
                    FOLLOW_SETTINGS_CHANGED,
                    FOLLOW_REMOVED,
                    CIRCLE_MEMBERS_CHANGED,
                    CIRCLE_DELETED,
                    FRIEND_REMOVED,
                    CONTENT_REMOVED,
                    SUBJECT_RESTRICTED_TOPIC,
                    ASSET_PLAYABLE,
                    ASSET_READY,
                    ASSET_FAILED,
                    ASSET_DELETED,
                    CHANNEL_DELETED,
                    CHANNEL_SUBSCRIBED,
                    VIDEO_PUBLISHED,
                    VIDEO_UNPUBLISHED,
                    VIDEO_VISIBILITY_CHANGED,
                    VIDEO_PROCESSED,
                    VIDEO_DELETED,
                    STREAM_STARTED,
                    GIFT_SENT,
                    STREAM_KEY_ENDED,
                    OVERLAY_ADDRESS_ENDED,
                ],
                ConsumeOptions::default(),
                live.core.shutdown.clone(),
                move |event| {
                    let live = handler.clone();
                    async move { live.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Dispatches a consumed event. Every reaction is idempotent. Public so
    /// tests can deliver events without a running relay.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            ASSET_PLAYABLE | ASSET_READY | ASSET_FAILED => {
                self.sync_clip_asset(event.data::<AssetEvent>()?.asset_id).await
            }
            ASSET_DELETED => self.on_asset_deleted(event.data::<AssetEvent>()?.asset_id).await,
            USER_DELETED => self.on_user_deleted(event.data::<UserRef>()?.user_id).await,
            USER_BANNED | USER_UNBANNED => self.sync_owner_suspension(event.data::<UserRef>()?.user_id).await,
            USER_BLOCKED => {
                let blocked: UserBlocked = event.data()?;
                self.on_user_blocked(blocked.user_id, blocked.blocked_id).await
            }
            FRIEND_REMOVED => {
                let removed: FriendRemoved = event.data()?;
                self.cut_lost_viewers(&[removed.user_id, removed.friend_id]).await
            }
            FOLLOW_SETTINGS_CHANGED => self.sync_owner_lock(event.data::<UserRef>()?.user_id).await.map(drop),
            // A follow that ended, or a circle that lost members: followers,
            // close friends and circle streams may have lost viewers.
            FOLLOW_REMOVED => {
                let removed: FollowRemoved = event.data()?;
                self.cut_lost_viewers(&[removed.followee_id, removed.follower_id]).await
            }
            CIRCLE_MEMBERS_CHANGED | CIRCLE_DELETED => {
                self.cut_lost_viewers(&[event.data::<CircleChanged>()?.owner_id]).await
            }
            SUBJECT_RESTRICTED_TOPIC => {
                let restricted: SubjectDeleted = event.data()?;
                match restricted.subject_type == streams::SUBJECT as i32 {
                    true => self.after_marked(restricted.subject_id).await,
                    false => Ok(()),
                }
            }
            STREAM_KEY_ENDED => {
                let ended: StreamKeyEnded = event.data()?;
                match streams::find_by_id(&self.core, ended.stream_id).await? {
                    Some(stream) => self.send_away(&stream).await.map(drop),
                    None => Ok(()),
                }
            }
            OVERLAY_ADDRESS_ENDED => {
                let ended: OverlayAddressEnded = event.data()?;
                self.close_addresses(ended.channel_id, ended.overlay_id, &[ended.topic_key]).await;
                Ok(())
            }
            CONTENT_REMOVED => self.on_content_removed(event.data()?).await,
            CHANNEL_DELETED => {
                let channel = event.data::<ChannelEvent>()?;
                self.on_channel_deleted(channel.channel_id, event.actor_id, channel.taken_down).await
            }
            CHANNEL_SUBSCRIBED => self.on_channel_subscribed(event.data()?).await,
            VIDEO_PUBLISHED | VIDEO_UNPUBLISHED | VIDEO_VISIBILITY_CHANGED => {
                let video_id = event.data::<VideoEvent>()?.video_id;
                self.reindex_clips_of_video(video_id).await?;
                self.on_archive_changed(video_id).await
            }
            VIDEO_PROCESSED => self.on_archive_changed(event.data::<VideoEvent>()?.video_id).await,
            VIDEO_DELETED => {
                let video = event.data::<VideoEvent>()?;
                self.on_video_deleted(video.video_id, event.actor_id, video.taken_down).await
            }
            STREAM_STARTED => self.start_announcing(event.data::<StreamEvent>()?.stream_id).await,
            GIFT_SENT => self.show_gift(event.data::<GiftSent>()?.gift_id).await,
            _ => Ok(()),
        }
    }

    /// Ends a stream if it is on air and deletes it. With `erase` nothing
    /// is kept (an account is being erased); otherwise the row and its chat
    /// stay for the retention period, as for any deleted stream. `actor` is
    /// who caused it (`None` for the system); `taken_down` says a moderator
    /// did, and the clips cut from it go as taken down.
    async fn remove_stream(
        &self,
        stream: &StreamRow,
        actor: Option<Uuid>,
        erase: bool,
        taken_down: bool,
    ) -> AppResult<()> {
        self.finish_stream(stream.id, EndReason::END_REASON_REMOVED, None).await?;
        let mut tx = self.core.db.begin().await?;
        let aftermath = match streams::lock(&mut tx, stream.id).await? {
            Some(current) => streams::delete_in(&mut tx, &current, actor, taken_down).await?,
            // Deleted earlier: only the erasure is left to do.
            None => Aftermath::default(),
        };
        if erase {
            streams::erase_in(&mut tx, stream.id).await?;
        }
        tx.commit().await?;
        self.clean_up(aftermath).await;
        Ok(())
    }

    /// Streams by owner or channel, deleted ones included.
    async fn streams_where(&self, column: &str, id: Uuid) -> AppResult<Vec<StreamRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {} FROM live_streams s WHERE s.{column} = $1 ORDER BY s.id",
            stream_columns!()
        )))
        .bind(id)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// Deletes the clips matching `condition`; `actor` is who caused it
    /// (whoever posted from a clip hears of it unless it was them).
    async fn delete_clips_where(&self, condition: &str, id: Uuid, actor: Option<Uuid>, force: bool) -> AppResult<()> {
        let core = &self.core;
        let mut tx = core.db.begin().await?;
        let rows: Vec<clips::ClipRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {} FROM live_clips c WHERE {condition} ORDER BY c.id FOR UPDATE",
            clips::clip_columns!()
        )))
        .bind(id)
        .fetch_all(&mut *tx)
        .await?;
        let mut aftermath = Aftermath::default();
        for clip in &rows {
            aftermath.assets.extend(clips::delete_in(&mut tx, clip, actor, force).await?);
        }
        tx.commit().await?;
        self.clean_up(aftermath).await;
        Ok(())
    }

    /// An upload was deleted under us: what showed it follows.
    async fn on_asset_deleted(&self, asset_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        sqlx::query(
            "UPDATE live_streams SET thumbnail = NULL, thumbnail_asset_id = NULL WHERE thumbnail_asset_id = $1",
        )
        .bind(asset_id)
        .execute(&core.db)
        .await?;
        // A recording's upload that is gone before its video exists cannot become one.
        sqlx::query(
            "UPDATE live_streams SET archive_asset_id = NULL,
                    archive_status = CASE WHEN archive_video_id IS NULL AND archive_status IN (2, 3) THEN $2 ELSE archive_status END,
                    archive_error = CASE WHEN archive_video_id IS NULL AND archive_status IN (2, 3)
                                         THEN 'the recording''s upload was deleted' ELSE archive_error END
             WHERE archive_asset_id = $1",
        )
        .bind(asset_id)
        .bind(ARCHIVE_FAILED)
        .execute(&core.db)
        .await?;
        // Nobody but a moderator deletes an upload in use, so its clip counts as taken down.
        self.delete_clips_where("c.asset_id = $1", asset_id, None, true).await
    }

    /// An account was erased: its streams with everything on them, the
    /// clips it cut, and every trace it left on other people's streams.
    /// Gifts stay as bookkeeping, without the name.
    async fn on_user_deleted(&self, user_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        self.settle_gifts_of(user_id).await?;
        for stream in self.streams_where("owner_id", user_id).await? {
            self.remove_stream(&stream, None, true, false).await?;
        }
        self.delete_clips_where("c.creator_id = $1 OR c.owner_id = $1", user_id, None, false).await?;

        // Their pinned messages go with their messages.
        sqlx::query(
            "UPDATE live_streams s SET pinned_message_id = NULL
             FROM live_chat_messages m WHERE m.id = s.pinned_message_id AND m.user_id = $1",
        )
        .bind(user_id)
        .execute(&core.db)
        .await?;
        let mut tx = core.db.begin().await?;
        chat::erase_lines_of(&mut tx, user_id).await?;
        for table in [
            "live_reminders",
            "live_moderators",
            "live_chat_restrictions",
            "live_poll_votes",
            "live_stream_subscribers",
        ] {
            sqlx::query(sqlx::AssertSqlSafe(format!("DELETE FROM {table} WHERE user_id = $1")))
                .bind(user_id)
                .execute(&mut *tx)
                .await?;
        }
        for table in ["live_overlays", "live_channel_settings"] {
            sqlx::query(sqlx::AssertSqlSafe(format!("DELETE FROM {table} WHERE owner_id = $1")))
                .bind(user_id)
                .execute(&mut *tx)
                .await?;
        }
        sqlx::query("UPDATE live_chat_restrictions SET moderator_id = NULL WHERE moderator_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE live_polls SET created_by = NULL WHERE created_by = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE live_gifts SET sender_id = NULL WHERE sender_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE live_gifts SET recipient_id = NULL WHERE recipient_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(())
    }

    /// Applies whether `owner_id`'s account is locked to their streams, as
    /// [`tokuly_social::lock_copies`] describes: the
    /// copy in `live_streams.owner_locked`, search, one
    /// `live.stream.visibility_changed` per open stream whose reach changed,
    /// and — for a lock — the realtime subscriptions and media sessions of
    /// people who are no longer in the audience. The handler of
    /// `social.follow.settings_changed`. Idempotent; returns how many open
    /// streams changed reach.
    pub async fn sync_owner_lock(&self, owner_id: Uuid) -> AppResult<u64> {
        let core = &self.core;
        // Everything from elsewhere is read before the transaction.
        let tied = streams::audience_members(core, owner_id, tokuly_social::graph::ContentAudience::Followers).await?;
        let mut channels = HashMap::new();
        for channel in tokuly_video::channels::owned_by(core, owner_id).await? {
            channels.insert(channel.id, channel);
        }
        let mut tx = core.db.begin().await?;
        let locked = streams::hold_owner(&mut tx, owner_id, Hold::Pass).await?.locked;
        let behind: Vec<StreamRow> = sqlx::query_as(concat!(
            "SELECT ",
            stream_columns!(),
            " FROM live_streams s WHERE s.owner_id = $1 AND s.owner_locked <> $2 AND s.deleted_at IS NULL
              ORDER BY s.id FOR UPDATE"
        ))
        .bind(owner_id)
        .bind(locked)
        .fetch_all(&mut *tx)
        .await?;
        let mut changed = 0;
        for current in behind {
            sqlx::query("UPDATE live_streams SET owner_locked = $2 WHERE id = $1")
                .bind(current.id)
                .bind(locked)
                .execute(&mut *tx)
                .await?;
            let updated = StreamRow { owner_locked: locked, ..current };
            search::sync_stream(&mut tx, &updated, channels.get(&updated.channel_id)).await?;
            if crate::access::is_open(updated.visibility) {
                let visible_to = if locked {
                    tied.clone().map(|members| tokuly_core::events::bounded_audience(members, None))
                } else {
                    None
                };
                streams::emit_visibility_changed_in(&mut tx, &updated, visible_to).await?;
                changed += 1;
            }
        }
        tx.commit().await?;
        // The clips cut from their channels leave (or rejoin) search with them.
        self.sync_clips_of(owner_id).await?;
        // What follows is done for every open stream, whether or not this run
        // changed it: a run that broke off here left it to the next.
        let open: Vec<StreamRow> = self
            .streams_where("owner_id", owner_id)
            .await?
            .into_iter()
            .filter(|stream| !stream.is_deleted() && crate::access::is_open(stream.visibility))
            .collect();
        if locked && !open.is_empty() {
            // Strangers stop following and watching the streams at once.
            for stream in &open {
                core.rt.recheck_topic(&stream.topic()).await;
            }
            self.access_changed(&[owner_id]).await?;
            for stream in open.iter().filter(|stream| stream.is_live()) {
                if let Err(error) = self.enforce_access(stream, true).await {
                    tracing::warn!(stream_id = %stream.id, %error, "could not cut viewers after a lock");
                }
            }
        }
        Ok(changed)
    }

    /// Runs [`Self::sync_owner_lock`] for every account whose streams or clips say
    /// something else than the account. Returns how many there were.
    pub async fn sync_owner_locks(&self) -> AppResult<usize> {
        let kept = "(SELECT owner_id, owner_locked FROM live_streams WHERE deleted_at IS NULL)";
        let mut behind = lock_copies::owners_behind(&self.core, kept).await?;
        behind.extend(lock_copies::owners_behind(&self.core, "live_clips").await?);
        lock_copies::bring_in_line(behind, |owner_id| self.sync_owner_lock(owner_id)).await
    }

    /// Runs [`Self::sync_owner_suspension`] for every account whose streams or
    /// clips say something else than the account. Returns how many there were.
    pub async fn sync_owner_suspensions(&self) -> AppResult<usize> {
        let mut behind = lock_copies::owners_suspended_behind(&self.core, "live_streams").await?;
        behind.extend(lock_copies::owners_suspended_behind(&self.core, "live_clips").await?);
        lock_copies::bring_in_line(behind, |owner_id| self.sync_owner_suspension(owner_id)).await
    }

    /// An account was suspended or reinstated: its streams and the clips cut
    /// from its channels disappear from (or return to) everyone else's view;
    /// a stream that is on air ends. Idempotent.
    ///
    /// The two events can arrive late or in the wrong order, so they only
    /// say "look again": what counts is whether the account is banned now,
    /// read under the hold like a lock.
    pub async fn sync_owner_suspension(&self, owner_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        // Read before the transaction, which then needs no second connection.
        let mut channels = HashMap::new();
        for channel in tokuly_video::channels::owned_by(core, owner_id).await? {
            channels.insert(channel.id, channel);
        }
        let mut tx = core.db.begin().await?;
        let suspended = streams::hold_owner(&mut tx, owner_id, Hold::Pass).await?.suspended;
        let behind: Vec<StreamRow> = sqlx::query_as(concat!(
            "SELECT ",
            stream_columns!(),
            " FROM live_streams s WHERE s.owner_id = $1 AND s.suspended <> $2 ORDER BY s.id FOR UPDATE"
        ))
        .bind(owner_id)
        .bind(suspended)
        .fetch_all(&mut *tx)
        .await?;
        sqlx::query("UPDATE live_streams SET suspended = $2 WHERE id = ANY($1)")
            .bind(behind.iter().map(|stream| stream.id).collect::<Vec<_>>())
            .bind(suspended)
            .execute(&mut *tx)
            .await?;
        // Said from here, not left to `identity.user.banned`: a reader of that
        // event may come before this transaction and find the streams open.
        if suspended && !behind.is_empty() {
            let withheld = OwnerSuspended { user_id: owner_id };
            core_events::emit(&mut *tx, OWNER_SUSPENDED, Key::of("user", owner_id), None, &withheld).await?;
        }
        let updated: Vec<StreamRow> = behind
            .into_iter()
            .filter(|stream| !stream.is_deleted())
            .map(|stream| StreamRow { suspended, ..stream })
            .collect();
        search::sync_streams(&mut tx, &updated, &channels).await?;
        tx.commit().await?;
        self.sync_clips_of(owner_id).await?;
        if suspended {
            // For every stream, whether or not this run changed it: a run that
            // broke off here left it to the next.
            let owned = self.streams_where("owner_id", owner_id).await?;
            for stream in owned.iter().filter(|stream| !stream.is_deleted()) {
                if stream.is_live() {
                    self.finish_stream(stream.id, EndReason::END_REASON_REMOVED, None).await?;
                } else if stream.encoder_connected {
                    // The reconciler sends away one that comes back.
                    self.kick_quietly(stream).await;
                }
                // Nobody but the owner may follow a suspended stream.
                core.rt.recheck_topic(&stream.topic()).await;
            }
        }
        Ok(())
    }

    /// Two users blocked each other: neither moderates the other's chats
    /// nor waits for the other's streams. (That a blocked user cannot write
    /// in the blocker's chat is checked when they try.)
    async fn on_user_blocked(&self, user_id: Uuid, blocked_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        for (owner, other) in [(user_id, blocked_id), (blocked_id, user_id)] {
            sqlx::query(
                "DELETE FROM live_moderators m
                 WHERE m.user_id = $2 AND m.channel_id IN (SELECT DISTINCT channel_id FROM live_streams WHERE owner_id = $1
                                                           UNION SELECT channel_id FROM live_channel_settings WHERE owner_id = $1
                                                           UNION SELECT channel_id FROM live_overlays WHERE owner_id = $1)",
            )
            .bind(owner)
            .bind(other)
            .execute(&core.db)
            .await?;
            sqlx::query(
                "DELETE FROM live_reminders r USING live_streams s WHERE s.id = r.stream_id AND s.owner_id = $1 AND r.user_id = $2",
            )
            .bind(owner)
            .bind(other)
            .execute(&core.db)
            .await?;
        }
        self.cut_lost_viewers(&[user_id, blocked_id]).await
    }

    /// Two people stopped being friends or blocked each other: on the
    /// streams either of them has on air that are not open to everyone, whoever
    /// may no longer watch is cut off now instead of when their playback token runs out.
    async fn cut_lost_viewers(&self, owners: &[Uuid]) -> AppResult<()> {
        // First of all the hook stops trusting what it remembers about these owners' streams.
        self.access_changed(owners).await?;
        // Each of them may follow streams of the other (a block hides them
        // from each other, a friends stream needs the friendship): the
        // gateway asks the guard again about their `live:` topics.
        for owner in owners {
            self.core.rt.revoke_prefix(*owner, "live").await;
        }
        if !self.cfg.media_server_configured() {
            return Ok(());
        }
        let on_air: Vec<StreamRow> = sqlx::query_as(concat!(
            "SELECT ",
            stream_columns!(),
            " FROM live_streams s WHERE s.owner_id = ANY($1) AND s.status = 2"
        ))
        .bind(owners)
        .fetch_all(&self.core.db)
        .await?;
        for stream in &on_air {
            // The hook already refuses them; a media server that does not answer right now is asked
            // again by the reconciler's regular pass.
            if let Err(error) = self.enforce_access(stream, true).await {
                tracing::warn!(stream_id = %stream.id, %error, "could not cut viewers who lost access");
            }
        }
        Ok(())
    }

    /// A moderator took content down. The admin domain notifies the owner.
    async fn on_content_removed(&self, removed: ContentRemoved) -> AppResult<()> {
        let core = &self.core;
        if removed.subject_type == SubjectType::SUBJECT_TYPE_LIVE_STREAM as i32 {
            if let Some(stream) = streams::find_by_id(core, removed.subject_id).await? {
                self.remove_stream(&stream, None, false, true).await?;
            }
            self.take_down_archive(removed.subject_id).await?;
        } else if removed.subject_type == SubjectType::SUBJECT_TYPE_CLIP as i32 {
            self.delete_clips_where("c.id = $1", removed.subject_id, None, true).await?;
        } else if removed.subject_type == SubjectType::SUBJECT_TYPE_LIVE_CHAT_MESSAGE as i32
            && let Some(message) = chat::find(core, removed.subject_id).await?
            && let Some(stream) = streams::find_by_id(core, message.stream_id).await?
        {
            self.remove_chat_message(&stream, &message).await?;
        }
        Ok(())
    }

    /// Deletes the archive of a stream that was taken down: it shows the same
    /// footage. Runs once the stream is deleted, because from then on no
    /// archive is recorded for it (an archive still being made discards
    /// itself), and also for a stream its owner had deleted before, which
    /// left the archive standing. The clips that moved to the video follow
    /// `video.video.deleted`.
    async fn take_down_archive(&self, stream_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        let stream = streams::find_with_deleted(core, &Ref::Id(stream_id)).await?;
        if let Some(video_id) = stream.and_then(|stream| stream.archive_video_id)
            && let Some(video) = videos::find_by_id(core, video_id).await?
        {
            videos::delete(core, &video, None, true).await?;
        }
        Ok(())
    }

    /// A channel is gone: its streams, clips, widgets and chat rules follow.
    /// `taken_down`: a moderator removed it, and so its clips go as taken down.
    async fn on_channel_deleted(&self, channel_id: Uuid, actor: Option<Uuid>, taken_down: bool) -> AppResult<()> {
        let core = &self.core;
        for stream in self.streams_where("channel_id", channel_id).await?.iter().filter(|stream| !stream.is_deleted()) {
            self.remove_stream(stream, actor, false, taken_down).await?;
        }
        self.delete_clips_where("c.channel_id = $1", channel_id, actor, taken_down).await?;
        for table in ["live_overlays", "live_moderators", "live_chat_restrictions", "live_channel_settings"] {
            sqlx::query(sqlx::AssertSqlSafe(format!("DELETE FROM {table} WHERE channel_id = $1")))
                .bind(channel_id)
                .execute(&core.db)
                .await?;
        }
        Ok(())
    }

    /// Someone subscribed to a channel: its stream on air counts them, its
    /// alert boxes announce them and its subscriber goals move.
    async fn on_channel_subscribed(&self, subscribed: SubscriptionEvent) -> AppResult<()> {
        let core = &self.core;
        // Counted and announced once per person and stream: the event may
        // be delivered twice, and someone who subscribes, leaves and
        // subscribes again must not get an alert on air each time.
        let first =
            match streams::current_of_channel(core, subscribed.channel_id).await?.filter(|stream| stream.is_live()) {
                None => false,
                Some(stream) => {
                    let mut tx = core.db.begin().await?;
                    let first = sqlx::query(
                    "INSERT INTO live_stream_subscribers (stream_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
                )
                .bind(stream.id)
                .bind(subscribed.user_id)
                .execute(&mut *tx)
                .await?
                .rows_affected()
                    == 1;
                    if first {
                        sqlx::query("UPDATE live_streams SET new_subscribers = new_subscribers + 1 WHERE id = $1")
                            .bind(stream.id)
                            .execute(&mut *tx)
                            .await?;
                    }
                    tx.commit().await?;
                    first
                }
            };
        // Subscriber goals follow the channel's count whether or not it is on air.
        overlays::push_goal_progress(self, subscribed.channel_id).await;
        let has_alert_box = overlay_addresses::widgets(self, subscribed.channel_id)
            .await?
            .iter()
            .any(|widget| widget.kind == overlays::KIND_ALERT_BOX);
        if first && has_alert_box {
            let user = tokuly_identity::summary(core, subscribed.user_id).await?;
            let alert = Alert {
                kind: AlertKind::ALERT_KIND_SUBSCRIBER.into(),
                name: if user.display_name.is_empty() { user.handle } else { user.display_name },
                avatar: user.avatar,
                ..Default::default()
            };
            self.push_to_overlays(
                subscribed.channel_id,
                &[OverlayKind::OVERLAY_KIND_ALERT_BOX],
                live_event::Event::Alert(Box::new(alert)),
            )
            .await;
        }
        Ok(())
    }

    /// A video is gone: clips cut from it go with it, and a stream it was
    /// the archive of has no archive any more. `taken_down`: a moderator
    /// removed it. Its clips show the same footage, so they go as taken down:
    /// their media whatever holds it, and what was posted from them without
    /// the payout a deletion by the creator leaves standing.
    /// The page of a stream says how far its archive is (`recordings::archive_for`): it changed with the video.
    async fn on_archive_changed(&self, video_id: Uuid) -> AppResult<()> {
        let stream_id: Option<Uuid> =
            sqlx::query_scalar("SELECT id FROM live_streams WHERE archive_video_id = $1 AND deleted_at IS NULL")
                .bind(video_id)
                .fetch_optional(&self.core.db)
                .await?;
        self.tell_stream_changed(stream_id).await
    }

    async fn tell_stream_changed(&self, stream_id: Option<Uuid>) -> AppResult<()> {
        if let Some(stream_id) = stream_id
            && let Some(stream) = streams::find_by_id(&self.core, stream_id).await?
        {
            self.push_stream_updated(&stream).await;
        }
        Ok(())
    }

    async fn on_video_deleted(&self, video_id: Uuid, actor: Option<Uuid>, taken_down: bool) -> AppResult<()> {
        let stream_id: Option<Uuid> = sqlx::query_scalar(
            "UPDATE live_streams SET archive_video_id = NULL, archive_asset_id = NULL, archive_status = $2, archive_changed_at = now()
             WHERE archive_video_id = $1
             RETURNING id",
        )
        .bind(video_id)
        .bind(ARCHIVE_NONE)
        .fetch_optional(&self.core.db)
        .await?;
        self.tell_stream_changed(stream_id).await?;
        self.delete_clips_where("c.video_id = $1", video_id, actor, taken_down).await
    }
}
