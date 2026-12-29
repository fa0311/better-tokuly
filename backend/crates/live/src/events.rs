//! Events the live domain emits and consumes, and its jobs.
//!
//! | Topic | Payload | When |
//! |---|---|---|
//! | `live.stream.started` | [`StreamEvent`] | a stream went on air |
//! | `live.stream.deleted` | [`StreamEvent`] | a stream is gone |
//! | `live.stream.viewed` | [`StreamViewed`] | a signed-in non-streamer viewer joined the audience |
//! | `live.owner.suspended` | [`OwnerSuspended`] | the streams of a suspended account are withheld from everyone else, and so is what was made from them |
//! | `live.gift.sent` | [`GiftSent`] | a gift was paid and given; consumed here too, to show it |
//! | `live.clip.deleted` | [`ClipEvent`] | a clip is gone |
//! | `live.stream_key.ended` | [`StreamKeyEnded`] | the access a stream key belonged to ended while somebody published with it; consumed here, to disconnect them |
//! | `live.overlay_address.ended` | [`OverlayAddressEnded`] | the access an address of an overlay belonged to ended; consumed here, to stop the page behind it |
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{JobKind, Kind, Retries},
    prelude::Time,
};
use uuid::Uuid;

pub const STREAM_STARTED: &str = "live.stream.started";
pub const STREAM_DELETED: &str = "live.stream.deleted";
pub const STREAM_VIEWED: &str = "live.stream.viewed";
pub const OWNER_SUSPENDED: &str = "live.owner.suspended";
pub const GIFT_SENT: &str = "live.gift.sent";
pub const CLIP_DELETED: &str = "live.clip.deleted";
pub const STREAM_KEY_ENDED: &str = "live.stream_key.ended";
pub const OVERLAY_ADDRESS_ENDED: &str = "live.overlay_address.ended";

// Consumed from other domains.
pub const USER_DELETED: &str = "identity.user.deleted";
pub const USER_BANNED: &str = "identity.user.banned";
pub const USER_UNBANNED: &str = "identity.user.unbanned";
pub const USER_BLOCKED: &str = "social.user.blocked";
pub const FOLLOW_SETTINGS_CHANGED: &str = "social.follow.settings_changed";
pub const FOLLOW_REMOVED: &str = "social.follow.removed";
pub const CIRCLE_MEMBERS_CHANGED: &str = "social.circle.members_changed";
pub const CIRCLE_DELETED: &str = "social.circle.deleted";
pub const STREAM_VISIBILITY_CHANGED: &str = "live.stream.visibility_changed";
pub const FRIEND_REMOVED: &str = "social.friend.removed";
pub const CONTENT_REMOVED: &str = "admin.content.removed";
pub const ASSET_PLAYABLE: &str = tokuly_media::events::ASSET_PLAYABLE;
pub const ASSET_READY: &str = tokuly_media::events::ASSET_READY;
pub const ASSET_FAILED: &str = tokuly_media::events::ASSET_FAILED;
pub const ASSET_DELETED: &str = tokuly_media::events::ASSET_DELETED;
pub const CHANNEL_DELETED: &str = tokuly_video::events::CHANNEL_DELETED;
pub const CHANNEL_SUBSCRIBED: &str = tokuly_video::events::CHANNEL_SUBSCRIBED;
pub const VIDEO_PUBLISHED: &str = tokuly_video::events::VIDEO_PUBLISHED;
pub const VIDEO_UNPUBLISHED: &str = tokuly_video::events::VIDEO_UNPUBLISHED;
pub const VIDEO_PROCESSED: &str = tokuly_video::events::VIDEO_PROCESSED;
pub const VIDEO_VISIBILITY_CHANGED: &str = tokuly_video::events::VIDEO_VISIBILITY_CHANGED;
pub const VIDEO_DELETED: &str = tokuly_video::events::VIDEO_DELETED;

/// Payload of `live.stream.viewed`: a signed-in non-streamer viewer's first
/// heartbeat joined the audience. Emitted for monetization; guest and streamer
/// heartbeats have no event.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StreamViewed {
    pub stream_id: Uuid,
    pub owner_id: Uuid,
    pub viewer_id: Uuid,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StreamEvent {
    pub stream_id: Uuid,
    pub short_id: String,
    pub channel_id: Uuid,
    pub owner_id: Uuid,
    /// `tokuly.common.v1.Visibility` as its number.
    pub visibility: i32,
    /// `tokuly.live.v1.EndReason` as its number; 0 unless ended.
    #[serde(default)]
    pub end_reason: i32,
    /// Whether the stream was ever on air (an ended stream that was not is
    /// a cancelled one).
    #[serde(default)]
    pub went_live: bool,
    /// Only on `live.stream.deleted`: a moderator took the stream (or its
    /// channel) down.
    #[serde(default)]
    pub taken_down: bool,
}

/// Payload of `social.follow.removed`.
#[derive(Debug, Clone, Deserialize)]
pub struct FollowRemoved {
    pub follower_id: Uuid,
    pub followee_id: Uuid,
}

/// Payload of `social.circle.members_changed` / `social.circle.deleted`.
#[derive(Debug, Clone, Deserialize)]
pub struct CircleChanged {
    pub owner_id: Uuid,
}

/// Payload of `live.stream.visibility_changed`: the stream, with
/// `visibility` the audience now in effect (an open stream of a locked
/// owner reads as FOLLOWERS), and who besides the owner may still watch it.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StreamVisibilityChanged {
    #[serde(flatten)]
    pub stream: StreamEvent,
    /// `None` (JSON `null`): everyone may. Otherwise the people in the
    /// audience as the social graph gives them. **Never forward to outside
    /// parties: it is the owner's friend and follower list.**
    pub visible_to: Option<Vec<Uuid>>,
    /// When the change was made, taken while the stream was locked.
    pub changed_at: Time,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GiftSent {
    pub gift_id: Uuid,
    /// `None` when the stream was gone by the time the gift settled.
    #[serde(default)]
    pub stream_id: Option<Uuid>,
    pub channel_id: Uuid,
    pub sender_id: Uuid,
    pub recipient_id: Uuid,
    pub coins: i64,
    /// What reached the recipient's earnings.
    pub net_coins: i64,
    pub tier: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClipEvent {
    pub clip_id: Uuid,
    pub short_id: String,
    pub creator_id: Uuid,
    pub channel_id: Uuid,
    #[serde(default)]
    pub stream_id: Option<Uuid>,
    #[serde(default)]
    pub video_id: Option<Uuid>,
    #[serde(default)]
    pub asset_id: Option<Uuid>,
    /// Whose upload `asset_id` is: the owner of the channel it was cut from.
    /// Absent in events from before the field.
    #[serde(default)]
    pub owner_id: Option<Uuid>,
    /// `live.clip.deleted`: a moderator took the clip down, and its upload
    /// goes whatever else holds it.
    #[serde(default)]
    pub taken_down: bool,
}

/// Payload of `social.user.blocked`.
#[derive(Debug, Clone, Deserialize)]
pub struct UserBlocked {
    pub user_id: Uuid,
    pub blocked_id: Uuid,
}

/// Payload of `social.friend.removed`.
#[derive(Debug, Clone, Deserialize)]
pub struct FriendRemoved {
    pub user_id: Uuid,
    pub friend_id: Uuid,
}

/// Payload of `admin.content.removed`.
#[derive(Debug, Clone, Deserialize)]
pub struct ContentRemoved {
    pub subject_type: i32,
    pub subject_id: Uuid,
}

/// Payload of `live.owner.suspended`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OwnerSuspended {
    pub user_id: Uuid,
}

/// Payload of `live.stream_key.ended`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StreamKeyEnded {
    pub stream_id: Uuid,
}

/// Payload of `live.overlay_address.ended`.
#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct OverlayAddressEnded {
    pub channel_id: Uuid,
    pub overlay_id: Uuid,
    /// Its realtime topic, which nobody can subscribe to any more.
    pub topic_key: String,
}

/// Payload of the `identity.user.*` events consumed here.
#[derive(Debug, Clone, Deserialize)]
pub struct UserRef {
    pub user_id: Uuid,
}

// ───────────────────────────── jobs ─────────────────────────────

/// Tells the next batch of people that a stream went on air.
pub struct Announce;

impl Kind for Announce {
    type Payload = AnnounceJob;
    const KIND: JobKind = JobKind::worker("live.announce");

    fn key(job: &AnnounceJob) -> Option<String> {
        Some(job.stream_id.to_string())
    }
}

/// Turns the recording of an ended stream into a video.
pub struct Archive;

impl Kind for Archive {
    type Payload = ArchiveJob;
    const KIND: JobKind = JobKind::media("live.archive");
    const RETRIES: Retries = Retries { tries: 4, first: Duration::from_secs(10), longest: Duration::from_secs(600) };

    fn key(job: &ArchiveJob) -> Option<String> {
        Some(job.stream_id.to_string())
    }
}

/// Cuts a clip.
pub struct CutClip;

impl Kind for CutClip {
    type Payload = ClipJob;
    const KIND: JobKind = JobKind::media("live.clip");
    const RETRIES: Retries = Retries { tries: 3, first: Duration::from_secs(10), longest: Duration::from_secs(600) };

    fn key(job: &ClipJob) -> Option<String> {
        Some(job.clip_id.to_string())
    }
}

/// Makes the lower qualities of a stream on air ([`crate::ladder`]).
pub struct Ladder;

impl Kind for Ladder {
    type Payload = LadderJob;
    const KIND: JobKind = JobKind::media("live.ladder");

    fn key(job: &LadderJob) -> Option<String> {
        Some(job.stream_id.to_string())
    }
}

/// Whom a `live.announce` job is telling.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AnnouncePhase {
    /// People who asked for a reminder (`live.reminder`).
    Reminders,
    /// Subscribers of the channel (`live.started`).
    Subscribers,
    /// Friends of the owner, for friends-only streams (`live.started`).
    Friends,
}

/// Payload of [`Announce`]. Where to go on is a hint: the stream says how far
/// the telling got (`announce_phase`, `announce_cursor`), unless the release
/// before began it.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AnnounceJob {
    pub stream_id: Uuid,
    pub phase: AnnouncePhase,
    /// Recipients up to and including this user ID have been handled.
    #[serde(default)]
    pub after: Option<Uuid>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ArchiveJob {
    pub stream_id: Uuid,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LadderJob {
    pub stream_id: Uuid,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClipJob {
    pub clip_id: Uuid,
}
