//! Events the feed domain consumes (see `docs/domains/feed.md`).
//!
//! The payloads of identity and social come from those crates
//! (`tokuly_identity::maintenance::{UserCreated, UserRef}`,
//! `tokuly_social::events::{FriendRemoved, BlockChanged}`); the admin domain
//! is not a dependency, so its payload is mirrored here.
//!
//! The one event the feed domain emits is for itself
//! ([`crate::gone::KIND_HIDDEN`]). It uses the outbound requests of
//! `tokuly_core::outbound` (`notify.requested` for the recap notice,
//! `search.changed` for news articles).
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tokuly_core::jobs::{JobKind, Kind, Retries};
use uuid::Uuid;

pub use tokuly_core::outings::PEOPLE_CHANGED as PLAN_PEOPLE_CHANGED;
pub use tokuly_core::{outbound::ACTIVITY_TOPIC, takedown::RESTORED_TOPIC};
pub use tokuly_geo::{
    drops::{DROP_OPENED, DROP_PLACED, DropOpened, DropPlaced},
    wheres::{RECAP_DELETED, RecapDeleted},
};
pub use tokuly_social::events::{FRIEND_REMOVED, USER_BLOCKED};

pub const USER_CREATED: &str = "identity.user.created";
pub const USER_DELETED: &str = "identity.user.deleted";
pub const CONTENT_REMOVED: &str = "admin.content.removed";
pub const NOTE_EDITED: &str = "notes.note.edited";
pub const MOMENT_POSTED: &str = "moments.moment.posted";
pub const VLOG_POSTED: &str = "moments.vlog.posted";
pub const PARTY_REACH_CHANGED: &str = "video.party.reach_changed";
pub const PLAN_MAP_CHANGED: &str = "plans.plan.map_changed";

/// Durable consumer name on the event stream.
pub const CONSUMER_NAME: &str = "feed";
/// Topics the consumer subscribes to, besides those of
/// [`crate::withdrawals::RULES`] (content that went away or narrowed) and
/// [`crate::gone::TOPICS`] (what may leave somebody's map).
pub const TOPICS: &[&str] = &[
    ACTIVITY_TOPIC,
    USER_CREATED,
    USER_DELETED,
    FRIEND_REMOVED,
    USER_BLOCKED,
    CONTENT_REMOVED,
    RESTORED_TOPIC,
    NOTE_EDITED,
    MOMENT_POSTED,
    VLOG_POSTED,
    RECAP_DELETED,
    DROP_PLACED,
    DROP_OPENED,
    PARTY_REACH_CHANGED,
    PLAN_MAP_CHANGED,
    PLAN_PEOPLE_CHANGED,
];

/// Every topic the consumer subscribes to.
pub fn consumed_topics() -> Vec<&'static str> {
    let mut topics: Vec<&str> =
        TOPICS.iter().chain(crate::gone::TOPICS).copied().chain(crate::withdrawals::topics()).collect();
    topics.sort_unstable();
    topics.dedup();
    topics
}

/// `notes.note.edited`: the author changed a note's words. Mirrored from
/// the notes domain (not a dependency): only what the entry shows.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NoteEdited {
    pub note_id: Uuid,
    pub author_id: Uuid,
    /// The note's edit count now: an older edit never replaces a newer one.
    pub version: i32,
    /// The excerpt entries show, as on `note.posted`.
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub content_warning: bool,
}

/// `video.party.reach_changed`, mirrored from the video domain (not a
/// dependency): a watch party on the map was started, or is there for others now.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PartyReachChanged {
    pub party_id: Uuid,
    pub owner_id: Uuid,
    /// For whom it may have changed; `None`: for everybody.
    pub people: Option<Vec<Uuid>>,
}

/// `plans.plan.map_changed`, mirrored from the plans domain (not a
/// dependency), and the same of [`PLAN_PEOPLE_CHANGED`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlanOnMap {
    pub plan_id: Uuid,
}

/// `admin.content.removed`: a moderator took a piece of content down.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContentRemoved {
    /// `tokuly.common.v1.SubjectType`.
    pub subject_type: i32,
    pub subject_id: Uuid,
}

/// Payload of the `feed.news.fetch` job: fetch one news source now.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FetchSourceJob {
    pub source_id: Uuid,
}

/// Fetches one news source.
pub struct FetchSource;

impl Kind for FetchSource {
    type Payload = FetchSourceJob;
    const KIND: JobKind = JobKind::worker("feed.news.fetch");
    // For a source someone else is fetching: together longer than its lock
    // outlives a process that died (75 seconds, unless the time limit is raised).
    const RETRIES: Retries = Retries { tries: 5, first: Duration::from_secs(10), longest: Duration::from_secs(600) };

    fn key(job: &FetchSourceJob) -> Option<String> {
        Some(job.source_id.to_string())
    }
}
/// Kind of the "your recap is ready" notification.
pub const RECAP_READY_KIND: &str = "feed.recap_ready";
