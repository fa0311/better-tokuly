//! Events the shorts domain emits, the payloads of the ones it consumes,
//! and the payloads of its background jobs.
//!
//! Emitted (all in the transaction of the change they describe):
//!
//! | Topic | Payload | When |
//! |---|---|---|
//! | `shorts.short.published` | [`ShortEvent`] | a short went live, or reached an audience for the first time |
//! | `shorts.short.deleted` | [`ShortEvent`] | a short is gone (owner, channel or account deletion, takedown, deleted upload) |
//! | `shorts.short.visibility_changed` | [`ShortVisibilityChanged`] | a published short got another audience, or its owner locked or unlocked their account |
//! | `shorts.short.viewed` | [`ShortViewed`] | a signed-in non-owner viewer's view counted |
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{JobKind, Kind, Retries},
    prelude::*,
};

pub const SHORT_PUBLISHED: &str = "shorts.short.published";
pub const SHORT_DELETED: &str = "shorts.short.deleted";
pub const SHORT_VISIBILITY_CHANGED: &str = "shorts.short.visibility_changed";
pub const SHORT_VIEWED: &str = "shorts.short.viewed";

// Topics of other domains this one consumes.
pub const USER_DELETED: &str = "identity.user.deleted";
pub const USER_BANNED: &str = "identity.user.banned";
pub const USER_UNBANNED: &str = "identity.user.unbanned";
pub const USER_BLOCKED: &str = "social.user.blocked";
pub const FOLLOW_SETTINGS_CHANGED: &str = "social.follow.settings_changed";
pub const CONTENT_REMOVED: &str = "admin.content.removed";
pub const ASSET_PLAYABLE: &str = tokuly_media::events::ASSET_PLAYABLE;
pub const ASSET_READY: &str = tokuly_media::events::ASSET_READY;
pub const ASSET_FAILED: &str = tokuly_media::events::ASSET_FAILED;
pub const ASSET_DELETED: &str = tokuly_media::events::ASSET_DELETED;
/// The live domain's; this crate does not depend on it.
pub const CLIP_DELETED: &str = "live.clip.deleted";
pub const CHANNEL_DELETED: &str = tokuly_video::events::CHANNEL_DELETED;
pub const CHANNEL_SUBSCRIBED: &str = tokuly_video::events::CHANNEL_SUBSCRIBED;
pub const CHANNEL_UNSUBSCRIBED: &str = tokuly_video::events::CHANNEL_UNSUBSCRIBED;
pub const REACTION_CHANGED: &str = "engagement.reaction.changed";
pub const BOOKMARK_CHANGED: &str = "engagement.bookmark.changed";
pub const COMMENT_PUBLISHED: &str = "engagement.comment.published";
pub const REPORT_CREATED: &str = "engagement.report.created";
pub const REINDEX_REQUESTED: &str = "search.reindex.requested";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ShortEvent {
    /// The short's UUID.
    pub id: Uuid,
    /// Its 11-character public ID.
    pub short_id: String,
    pub channel_id: Uuid,
    pub owner_id: Uuid,
    /// `tokuly.common.v1.Visibility` as its number.
    pub visibility: i32,
    /// Only on `shorts.short.published`: the first time this short reached
    /// an audience (subscribers and friends are told once).
    #[serde(default)]
    pub first_publication: bool,
    /// Only on `shorts.short.deleted`: `owner`, `channel_deleted`,
    /// `account_deleted`, `moderation` (the short or its channel was taken
    /// down), `asset_deleted` or `source_deleted`.
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub reason: String,
}

/// Payload of `shorts.short.viewed`: a signed-in non-owner viewer claimed the
/// view marker. Emitted for monetization; anonymous and owner views have no event.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ShortViewed {
    pub short_id: Uuid,
    pub owner_id: Uuid,
    pub viewer_id: Uuid,
}

/// Payload of `shorts.short.visibility_changed`: the short, with
/// `visibility` the audience now in effect (an open short of a locked owner
/// reads as FOLLOWERS), and who besides the owner may still watch it.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ShortVisibilityChanged {
    #[serde(flatten)]
    pub short: ShortEvent,
    /// `None` (JSON `null`): everyone may. Otherwise the people in the
    /// audience as the social graph gives them. **Never forward to outside
    /// parties: it is the owner's friend and follower list.**
    pub visible_to: Option<Vec<Uuid>>,
    /// When the change was made, taken while the short was locked.
    pub changed_at: Time,
}

/// Payload of the `identity.user.*` events consumed here.
#[derive(Debug, Clone, Deserialize)]
pub struct UserRef {
    pub user_id: Uuid,
}

/// Payload of `social.user.blocked`.
#[derive(Debug, Clone, Deserialize)]
pub struct UserBlocked {
    pub user_id: Uuid,
    pub blocked_id: Uuid,
}

/// Payload of `admin.content.removed`.
#[derive(Debug, Clone, Deserialize)]
pub struct ContentRemoved {
    pub subject_type: i32,
    pub subject_id: Uuid,
}

/// Payload of `video.channel.deleted`.
#[derive(Debug, Clone, Deserialize)]
pub struct ChannelDeleted {
    pub channel_id: Uuid,
    /// A moderator took the channel down, and its shorts with it.
    #[serde(default)]
    pub taken_down: bool,
}

/// Payload of `video.channel.subscribed` and `video.channel.unsubscribed`.
#[derive(Debug, Clone, Deserialize)]
pub struct ChannelSubscribed {
    pub channel_id: Uuid,
    /// The channel's owner.
    pub owner_id: Uuid,
    /// The subscriber.
    pub user_id: Uuid,
}

/// Payload of `engagement.reaction.changed`, as far as it is read here.
/// `kind` and `previous_kind` are `ReactionKind` numbers (1 = like, 0 = none).
#[derive(Debug, Clone, Deserialize)]
pub struct ReactionChanged {
    pub user_id: Uuid,
    pub subject_type: i32,
    pub subject_id: Uuid,
    #[serde(default)]
    pub kind: i32,
    #[serde(default)]
    pub previous_kind: i32,
}

/// Payload of `engagement.bookmark.changed`, as far as it is read here.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BookmarkChanged {
    pub user_id: Uuid,
    pub subject_type: i32,
    pub subject_id: Uuid,
    /// Whether it is saved now.
    pub saved: bool,
}

/// Payload of `engagement.comment.published`, as far as it is read here.
#[derive(Debug, Clone, Deserialize)]
pub struct CommentPublished {
    pub subject_type: i32,
    pub subject_id: Uuid,
    pub author_id: Uuid,
}

/// Payload of `engagement.report.created`, as far as it is read here.
#[derive(Debug, Clone, Deserialize)]
pub struct ReportCreated {
    pub subject_type: i32,
    pub subject_id: Uuid,
}

/// Payload of `search.reindex.requested`.
#[derive(Debug, Clone, Deserialize)]
pub struct ReindexRequested {
    #[serde(default)]
    pub kind: String,
}

/// `shorts.announce`: tell the next batch of a channel's subscribers about
/// a newly published short.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AnnounceJob {
    pub short_id: Uuid,
    /// Subscribers up to and including this user ID have been handled.
    #[serde(default)]
    pub after: Option<Uuid>,
}

/// `shorts.cover`: cut the frame at `offset_ms` out of a short's video and
/// make it the cover.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CoverJob {
    pub short_id: Uuid,
    pub offset_ms: i32,
}

/// `shorts.reindex`: republish the next batch of search documents of a kind
/// (`short` or `hashtag`).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReindexJob {
    pub kind: String,
    /// Rows up to and including this ID have been handled.
    #[serde(default)]
    pub after: Option<Uuid>,
}

/// Tells the next batches of a channel's subscribers about a new short.
pub struct Announce;

impl Kind for Announce {
    type Payload = AnnounceJob;
    const KIND: JobKind = JobKind::worker("shorts.announce");

    fn key(job: &AnnounceJob) -> Option<String> {
        Some(job.short_id.to_string())
    }
}

/// Goes through the search documents of a kind, a batch per job. Asked for
/// again, it starts over.
pub struct Reindex;

impl Kind for Reindex {
    type Payload = ReindexJob;
    const KIND: JobKind = JobKind::worker("shorts.reindex");

    fn key(job: &ReindexJob) -> Option<String> {
        Some(job.kind.clone())
    }
}

/// Cuts the frame a creator chose as the cover of a short.
pub struct Cover;

impl Kind for Cover {
    type Payload = CoverJob;
    const KIND: JobKind = JobKind::media("shorts.cover");
    const RETRIES: Retries = Retries { tries: 4, first: Duration::from_secs(10), longest: Duration::from_secs(600) };

    fn key(job: &CoverJob) -> Option<String> {
        Some(job.short_id.to_string())
    }
}

/// Our view of `live.clip.deleted`: a clip is gone.
#[derive(Debug, Clone, Deserialize)]
pub struct ClipDeleted {
    /// The media the clip played (`None`: it was never cut).
    #[serde(default)]
    pub asset_id: Option<Uuid>,
    /// Whose upload that is (the owner of the channel the clip was cut
    /// from); absent in events from before the field.
    #[serde(default)]
    pub owner_id: Option<Uuid>,
    /// A moderator took the clip down, and the media with it.
    #[serde(default)]
    pub taken_down: bool,
}
