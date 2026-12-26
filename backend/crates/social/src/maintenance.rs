//! Reactions to other domains' events, periodic pruning and the personal
//! data export.
use async_trait::async_trait;
use tokuly_core::{
    events::{self, ConsumeOptions, Event},
    export::DataExporter,
    jobs::{self, EnqueueOptions, JobKind, Kind, Tick, Turns},
    prelude::*,
};
use tokuly_identity::maintenance::{UserCreated, UserRef};
use tokuly_proto::social::social_event::Event as Push;

use crate::{
    Social, circles,
    events::{
        ApproveWaiting, ApproveWaitingJob, BlockChanged, CIRCLE_DELETED, CIRCLE_MEMBERS_CHANGED, CircleDeleted,
        CircleMembersChanged, FOLLOW_CREATED, FOLLOW_REMOVED, FOLLOW_SETTINGS_CHANGED, FRIEND_ACCEPTED,
        FRIEND_PREFS_CHANGED, FRIEND_REMOVED, FollowCreated, FollowRemoved, FollowSettingsChanged, FollowStates,
        FollowStatesJob, FriendAccepted, FriendPrefsChanged, FriendRemoved, USER_BLOCKED, USER_UNBLOCKED,
    },
    follow_counts, idcache, map_reactions, nearby, ranking,
};

const USER_CREATED: &str = "identity.user.created";
const USER_DELETED: &str = "identity.user.deleted";
const USER_BANNED: &str = "identity.user.banned";
const USER_UNBANNED: &str = "identity.user.unbanned";
const PRIVACY_CHANGED: &str = "identity.user.privacy_changed";
const MUTE_CHANGED: &str = "notify.mute.changed";

/// Payload of `notify.mute.changed`: `user_id` muted or unmuted
/// `muted_user_id` from the notification settings.
#[derive(Debug, serde::Deserialize)]
struct MuteChanged {
    user_id: Uuid,
    muted_user_id: Uuid,
    muted: bool,
}

/// Scores the friendships that saw something since the last run, every `ranking_interval_seconds`.
pub(crate) struct Ranking;

impl Kind for Ranking {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("social.ranking");
}

/// Deletes what ran out ([`Social::prune`]), every five minutes.
pub(crate) struct Prune;

impl Kind for Prune {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("social.prune");
}

/// Day buckets are kept a little longer than the scoring window needs.
const INTERACTION_RETENTION_DAYS: i64 = ranking::WINDOW_DAYS + 15;
/// A declined request keeps looking pending to its sender for this long;
/// after that it is dropped and they may ask again.
const DECLINED_REQUEST_RETENTION_DAYS: i32 = 90;

impl Social {
    /// Consumes the events this domain reacts to until shutdown.
    pub(crate) async fn run_event_consumer(&self) {
        let social = self.clone();
        events::consume(
            self.core.bus.clone(),
            "social",
            &[
                USER_CREATED,
                USER_DELETED,
                USER_BANNED,
                USER_UNBANNED,
                PRIVACY_CHANGED,
                MUTE_CHANGED,
                FRIEND_ACCEPTED,
                FRIEND_REMOVED,
                FRIEND_PREFS_CHANGED,
                USER_BLOCKED,
                USER_UNBLOCKED,
                FOLLOW_CREATED,
                FOLLOW_REMOVED,
                FOLLOW_SETTINGS_CHANGED,
                CIRCLE_MEMBERS_CHANGED,
                CIRCLE_DELETED,
            ],
            ConsumeOptions::default(),
            self.core.shutdown.clone(),
            move |event| {
                let social = social.clone();
                async move { social.handle_event(&event).await }
            },
        )
        .await;
    }

    /// Reacts to one event from another domain. Every reaction is idempotent
    /// (events are delivered at least once). Public so tests can deliver
    /// events directly.
    pub async fn handle_event(&self, event: &Event) -> AppResult<()> {
        match event.topic.as_str() {
            USER_CREATED => {
                let created: UserCreated = event.data()?;
                self.record_intro(created.user_id, &created.invite_code).await
            }
            USER_DELETED => self.forget_user(event.data::<UserRef>()?.user_id).await,
            USER_BANNED | USER_UNBANNED => {
                let job = FollowStatesJob { user_id: Some(event.data::<UserRef>()?.user_id) };
                let mut tx = self.core.db.begin().await?;
                jobs::enqueue(&mut tx, FollowStates, &job, EnqueueOptions::default()).await?;
                tx.commit().await?;
                Ok(())
            }
            PRIVACY_CHANGED => {
                let user_id = event.data::<UserRef>()?.user_id;
                if !tokuly_identity::settings::privacy_of(&self.core, user_id).await?.nearby_discoverable {
                    self.end_nearby_discovery(user_id).await?;
                }
                self.refresh_presence(user_id).await
            }
            MUTE_CHANGED => self.mirror_mute(event.data()?).await,
            // Our own changes to the graph. The request that made them drops
            // the cached lists right after its commit, but a request can be
            // cut off there (client deadline, lost connection): these events
            // come from the same transaction and arrive at least once, so
            // the lists are dropped whatever became of the request.
            FRIEND_ACCEPTED => {
                let accepted: FriendAccepted = event.data()?;
                idcache::friendships_changed(&self.core, &[accepted.user_id, accepted.friend_id]).await;
                Ok(())
            }
            FRIEND_REMOVED => {
                let removed: FriendRemoved = event.data()?;
                idcache::friendships_changed(&self.core, &[removed.user_id, removed.friend_id]).await;
                Ok(())
            }
            FRIEND_PREFS_CHANGED => {
                let changed: FriendPrefsChanged = event.data()?;
                idcache::FRIEND_LINKS.invalidate(&self.core, &[changed.user_id]).await;
                Ok(())
            }
            USER_BLOCKED | USER_UNBLOCKED => {
                let block: BlockChanged = event.data()?;
                idcache::blocks_changed(&self.core, &[block.user_id, block.blocked_id]).await;
                Ok(())
            }
            FOLLOW_CREATED => {
                let created: FollowCreated = event.data()?;
                idcache::follows_changed(&self.core, &[created.follower_id], &[created.followee_id]).await;
                Ok(())
            }
            FOLLOW_REMOVED => {
                let removed: FollowRemoved = event.data()?;
                idcache::follows_changed(&self.core, &[removed.follower_id], &[removed.followee_id]).await;
                Ok(())
            }
            FOLLOW_SETTINGS_CHANGED => {
                let changed: FollowSettingsChanged = event.data()?;
                if !changed.locked {
                    let job = ApproveWaitingJob { user_id: changed.user_id };
                    let mut tx = self.core.db.begin().await?;
                    jobs::enqueue(&mut tx, ApproveWaiting, &job, EnqueueOptions::default()).await?;
                    tx.commit().await?;
                }
                Ok(())
            }
            CIRCLE_MEMBERS_CHANGED => {
                let changed: CircleMembersChanged = event.data()?;
                let members: Vec<Uuid> = changed.added.into_iter().chain(changed.removed).collect();
                circles::circles_changed(&self.core, &[changed.circle_id], &members).await;
                Ok(())
            }
            CIRCLE_DELETED => {
                let deleted: CircleDeleted = event.data()?;
                circles::circles_changed(&self.core, &[deleted.circle_id], &deleted.member_ids).await;
                Ok(())
            }
            _ => Ok(()),
        }
    }

    /// Keeps a friend's `muted` flag in step with a mute made in the
    /// notification settings. Deliberately silent: announcing it as
    /// `social.friend.prefs_changed` would send the change straight back to
    /// the notify domain it came from.
    async fn mirror_mute(&self, change: MuteChanged) -> AppResult<()> {
        sqlx::query("UPDATE friendships SET muted = $3 WHERE user_id = $1 AND friend_id = $2 AND muted <> $3")
            .bind(change.user_id)
            .bind(change.muted_user_id)
            .bind(change.muted)
            .execute(&self.core.db)
            .await?;
        idcache::FRIEND_LINKS.invalidate(&self.core, &[change.user_id]).await;
        Ok(())
    }

    /// Removes everything this domain holds about a deleted account and
    /// makes the account disappear from its former friends' apps.
    async fn forget_user(&self, user_id: Uuid) -> AppResult<()> {
        let core = &self.core;
        // A follow that is being made right now counts for nobody.
        follow_counts::note_state(core, user_id).await?;
        let in_a_block: Vec<Uuid> = sqlx::query_scalar(
            "SELECT blocked_id FROM user_blocks WHERE blocker_id = $1 UNION SELECT blocker_id FROM user_blocks WHERE blocked_id = $1",
        )
        .bind(user_id)
        .fetch_all(&core.db)
        .await?;
        let followers: Vec<Uuid> = sqlx::query_scalar("SELECT follower_id FROM follows WHERE followee_id = $1")
            .bind(user_id)
            .fetch_all(&core.db)
            .await?;
        let following: Vec<Uuid> = sqlx::query_scalar("SELECT followee_id FROM follows WHERE follower_id = $1")
            .bind(user_id)
            .fetch_all(&core.db)
            .await?;
        // (circles the user owns or is in, members of the user's circles)
        let touched_circles: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM circles WHERE owner_id = $1 UNION SELECT circle_id FROM circle_members WHERE member_id = $1",
        )
        .bind(user_id)
        .fetch_all(&core.db)
        .await?;
        let their_members: Vec<Uuid> =
            sqlx::query_scalar("SELECT DISTINCT member_id FROM circle_members WHERE owner_id = $1")
                .bind(user_id)
                .fetch_all(&core.db)
                .await?;

        // Each statement removes the rows in which the user is either party.
        // (`friend_interaction_days` goes with `friend_pairs`.)
        const DELETES: &[&str] = &[
            "DELETE FROM friend_requests WHERE from_user_id = $1 OR to_user_id = $1",
            "DELETE FROM user_blocks WHERE blocker_id = $1 OR blocked_id = $1",
            "DELETE FROM friend_suggestions WHERE user_id = $1 OR suggested_id = $1",
            "DELETE FROM friend_suggestion_dismissals WHERE user_id = $1 OR dismissed_id = $1",
            "DELETE FROM friend_invites WHERE user_id = $1",
            "DELETE FROM friend_intros WHERE invitee_id = $1 OR inviter_id = $1",
            "DELETE FROM friend_pairs WHERE user_lo = $1 OR user_hi = $1",
            "DELETE FROM bumps WHERE user_lo = $1 OR user_hi = $1",
            "DELETE FROM map_reactions WHERE from_user_id = $1 OR to_user_id = $1",
            "DELETE FROM map_views WHERE viewed_id = $1 OR viewer_id = $1",
            "DELETE FROM follows WHERE follower_id = $1 OR followee_id = $1",
            "DELETE FROM follow_requests WHERE follower_id = $1 OR followee_id = $1",
            "DELETE FROM follow_settings WHERE user_id = $1",
            "DELETE FROM follow_suggestion_dismissals WHERE user_id = $1 OR dismissed_id = $1",
            "DELETE FROM circle_members WHERE owner_id = $1 OR member_id = $1",
            "DELETE FROM circles WHERE owner_id = $1",
        ];
        let mut tx = core.db.begin().await?;
        follow_counts::lock_state(&mut tx, user_id).await?;
        // Each friendship ends as an unfriend by the account would, so every
        // domain takes the two apart as it does then (the geo domain numbers
        // the removal from the map). Taken from the rows deleted, in the same
        // transaction: a redelivery finds none and announces nothing again.
        let mut friends: Vec<Uuid> = sqlx::query_scalar(
            "DELETE FROM friendships WHERE user_id = $1 OR friend_id = $1
             RETURNING CASE WHEN user_id = $1 THEN friend_id ELSE user_id END",
        )
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        friends.sort_unstable();
        friends.dedup();
        for friend_id in &friends {
            let removed = FriendRemoved { user_id, friend_id: *friend_id, blocked: false };
            events::emit(&mut *tx, FRIEND_REMOVED, Key::pair(user_id, *friend_id), Some(user_id), &removed).await?;
        }
        for delete in DELETES {
            sqlx::query(*delete).bind(user_id).execute(&mut *tx).await?;
        }
        tx.commit().await?;

        let mut stale_friend_lists = friends.clone();
        stale_friend_lists.push(user_id);
        idcache::friendships_changed(core, &stale_friend_lists).await;
        let mut stale_hidden_lists = in_a_block;
        stale_hidden_lists.push(user_id);
        idcache::blocks_changed(core, &stale_hidden_lists).await;
        idcache::follows_changed(core, &[&followers[..], &[user_id]].concat(), &[&following[..], &[user_id]].concat())
            .await;
        idcache::FOLLOWERS.invalidate(core, &[user_id]).await;
        idcache::FOLLOWING.invalidate(core, &[user_id]).await;
        circles::circles_changed(core, &touched_circles, &[&their_members[..], &[user_id]].concat()).await;
        // Valkey entries expire by themselves; failing here must not make the
        // whole cleanup retry.
        let _ = nearby::NEARBY.leave(&core.cache, user_id).await;
        let _ = self.bump_attempts().leave(&core.cache, user_id).await;

        self.recompute_ranks(&friends).await?;
        self.push_many(friends, Push::FriendRemovedUserId(user_id.to_string())).await;
        Ok(())
    }

    /// Deletes what has aged out: interaction buckets beyond the scoring
    /// window, map views past their 24 hours, map reactions nobody will
    /// replay anymore, requests declined long ago, and stale members of the
    /// live GEO sets. Run by the maintenance worker; public so tests and
    /// operators can trigger it.
    ///
    /// The steps have nothing to do with each other: each has its turn.
    pub async fn prune(&self) -> AppResult<()> {
        let core = &self.core;
        let mut turns = Turns::new("pruning what friends no longer need");
        for (rows, statement, days) in [
            (
                "declined friend requests",
                "DELETE FROM friend_requests WHERE declined_at < now() - make_interval(days => $1)",
                DECLINED_REQUEST_RETENTION_DAYS,
            ),
            (
                "declined follow requests",
                "DELETE FROM follow_requests WHERE declined_at < now() - make_interval(days => $1)",
                DECLINED_REQUEST_RETENTION_DAYS,
            ),
            (
                "interactions",
                "DELETE FROM friend_interaction_days WHERE day < current_date - $1::int",
                INTERACTION_RETENTION_DAYS as i32,
            ),
            // Shown for 24 hours; a second day covers clock edges.
            ("map views", "DELETE FROM map_views WHERE viewed_at < now() - make_interval(days => $1)", 2),
            (
                "map reactions",
                "DELETE FROM map_reactions WHERE created_at < now() - make_interval(days => $1)",
                map_reactions::PENDING_DAYS,
            ),
        ] {
            turns.took(rows, sqlx::query(statement).bind(days).execute(&core.db).await.map_err(AppError::from));
        }
        for set in [nearby::NEARBY].iter().chain(&nearby::FORMER_SETS) {
            turns.took("a set of who is nearby", set.prune(&core.cache).await);
        }
        turns.took("bump attempts", self.bump_attempts().prune(&core.cache).await);
        turns.end()
    }
}

/// The `social` section of a personal data export.
pub(crate) struct SocialExporter {
    core: Core,
}

impl SocialExporter {
    pub(crate) fn new(core: Core) -> Self {
        Self { core }
    }

    /// Runs a query that aggregates its rows into one JSON array.
    async fn list(&self, sql: &'static str, user_id: Uuid) -> AppResult<serde_json::Value> {
        Ok(sqlx::query_scalar(sql).bind(user_id).fetch_one(&self.core.db).await?)
    }
}

#[async_trait]
impl DataExporter for SocialExporter {
    fn name(&self) -> &'static str {
        "social"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let invite_code: Option<String> = sqlx::query_scalar("SELECT code FROM friend_invites WHERE user_id = $1")
            .bind(user_id)
            .fetch_optional(&self.core.db)
            .await?;
        let invited_by: Option<Uuid> = sqlx::query_scalar("SELECT inviter_id FROM friend_intros WHERE invitee_id = $1")
            .bind(user_id)
            .fetch_optional(&self.core.db)
            .await?;
        Ok(serde_json::json!({
            "friends": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'user_id', friend_id, 'since', created_at, 'nickname', nickname, 'favorite', favorite, 'muted', muted,
                     'best_friend_rank', best_friend_rank) ORDER BY created_at), '[]'::jsonb)
                 FROM friendships WHERE user_id = $1", user_id).await?,
            "friend_requests_sent": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('to_user_id', to_user_id, 'message', message, 'sent_at', created_at) ORDER BY id), '[]'::jsonb)
                 FROM friend_requests WHERE from_user_id = $1", user_id).await?,
            "friend_requests_received": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('from_user_id', from_user_id, 'message', message, 'sent_at', created_at,
                     'declined_at', declined_at) ORDER BY id), '[]'::jsonb)
                 FROM friend_requests WHERE to_user_id = $1", user_id).await?,
            "blocked_users": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', blocked_id, 'blocked_at', created_at) ORDER BY created_at), '[]'::jsonb)
                 FROM user_blocks WHERE blocker_id = $1", user_id).await?,
            // What contact matching kept of the address book. Hints of other domains
            // (NEARBY_OFTEN) are not listed: they are stored unfiltered and may name
            // someone the suggestions would not show; invites are below.
            "contact_matches": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', suggested_id, 'matched_at', created_at) ORDER BY created_at, suggested_id), '[]'::jsonb)
                 FROM friend_suggestions WHERE user_id = $1 AND reason = 'CONTACT'", user_id).await?,
            "dismissed_suggestions": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', dismissed_id, 'dismissed_at', created_at) ORDER BY created_at), '[]'::jsonb)
                 FROM friend_suggestion_dismissals WHERE user_id = $1", user_id).await?,
            "invite_code": invite_code,
            "invited_by": invited_by,
            "intros": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', invitee_id, 'joined_at', created_at) ORDER BY created_at), '[]'::jsonb)
                 FROM friend_intros WHERE inviter_id = $1", user_id).await?,
            "shared_history": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'with_user_id', CASE WHEN user_lo = $1 THEN user_hi ELSE user_lo END, 'bump_count', bump_count,
                     'last_bump_at', last_bump_at, 'time_together_seconds', time_together_seconds, 'nights_together', nights_together,
                     'streak_weeks', streak_weeks)), '[]'::jsonb)
                 FROM friend_pairs WHERE user_lo = $1 OR user_hi = $1", user_id).await?,
            "bumps": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'id', id, 'with_user_id', CASE WHEN user_lo = $1 THEN user_hi ELSE user_lo END,
                     -- A bump with a stranger keeps each one's own position (see bumps.rs).
                     'lat', COALESCE((attrs->'own_positions'->($1::text)->>'lat')::float8, lat),
                     'lng', COALESCE((attrs->'own_positions'->($1::text)->>'lng')::float8, lng),
                     'place_name', place_name, 'at', created_at) ORDER BY id), '[]'::jsonb)
                 FROM bumps WHERE user_lo = $1 OR user_hi = $1", user_id).await?,
            "map_reactions_sent": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('to_user_id', to_user_id, 'kind', kind, 'emoji', emoji, 'stamp_id', stamp_id,
                     'at', created_at) ORDER BY id), '[]'::jsonb)
                 FROM map_reactions WHERE from_user_id = $1", user_id).await?,
            "map_reactions_received": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('from_user_id', from_user_id, 'kind', kind, 'emoji', emoji, 'stamp_id', stamp_id,
                     'at', created_at) ORDER BY id), '[]'::jsonb)
                 FROM map_reactions WHERE to_user_id = $1", user_id).await?,
            "map_views_made": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', viewed_id, 'at', viewed_at) ORDER BY viewed_at), '[]'::jsonb)
                 FROM map_views WHERE viewer_id = $1", user_id).await?,
            "follow_settings": self.list(
                "SELECT COALESCE((SELECT jsonb_build_object('locked', locked, 'updated_at', updated_at) FROM follow_settings WHERE user_id = $1), 'null'::jsonb)",
                user_id).await?,
            "following": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', followee_id, 'since', created_at, 'muted', muted,
                     'muted_until', muted_until, 'notify_level', notify_level) ORDER BY created_at), '[]'::jsonb)
                 FROM follows WHERE follower_id = $1", user_id).await?,
            "followers": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', follower_id, 'since', created_at) ORDER BY created_at), '[]'::jsonb)
                 FROM follows WHERE followee_id = $1", user_id).await?,
            "follow_requests_sent": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('to_user_id', followee_id, 'sent_at', created_at) ORDER BY id), '[]'::jsonb)
                 FROM follow_requests WHERE follower_id = $1", user_id).await?,
            "follow_requests_received": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('from_user_id', follower_id, 'sent_at', created_at, 'declined_at', declined_at)
                     ORDER BY id), '[]'::jsonb)
                 FROM follow_requests WHERE followee_id = $1", user_id).await?,
            "dismissed_follow_suggestions": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', dismissed_id, 'dismissed_at', created_at) ORDER BY created_at), '[]'::jsonb)
                 FROM follow_suggestion_dismissals WHERE user_id = $1", user_id).await?,
            // Only the user's own circles: which circles of others they are
            // in is not theirs to know.
            "circles": self.list(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'id', c.id, 'kind', CASE c.kind WHEN 1 THEN 'close_friends' ELSE 'custom' END, 'name', c.name, 'emoji', c.emoji,
                     'created_at', c.created_at,
                     'members', (SELECT COALESCE(jsonb_agg(jsonb_build_object('user_id', m.member_id, 'added_at', m.added_at) ORDER BY m.added_at), '[]'::jsonb)
                                 FROM circle_members m WHERE m.circle_id = c.id)) ORDER BY c.kind, c.position), '[]'::jsonb)
                 FROM circles c WHERE c.owner_id = $1", user_id).await?,
        }))
    }
}
