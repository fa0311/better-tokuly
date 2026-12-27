//! Events the community domain emits, and the parts it reads of the events
//! it consumes.
//!
//! | Topic | Payload | When |
//! |---|---|---|
//! | `community.updated` | [`CommunityChanged`] | its profile, visibility or owner changed |
//! | `community.deleted` | [`CommunityChanged`] | it was closed |
//! | `community.member.left` | [`MemberChanged`] | someone left, was removed or banned |
//! | `community.thread.deleted` | [`PostDeleted`] | a thread was deleted or taken down |
use serde::{Deserialize, Serialize};
use tokuly_core::prelude::*;

pub const COMMUNITY_UPDATED: &str = "community.updated";
pub const COMMUNITY_DELETED: &str = "community.deleted";
pub const MEMBER_LEFT: &str = "community.member.left";
pub const THREAD_DELETED: &str = "community.thread.deleted";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CommunityChanged {
    pub community_id: Uuid,
    pub owner_id: Uuid,
    /// `tokuly.community.v1.CommunityVisibility` as its number.
    pub visibility: i32,
    /// `tokuly.community.v1.CommunityCategory` as its number.
    pub category: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MemberChanged {
    pub community_id: Uuid,
    pub user_id: Uuid,
    /// The community is public (its memberships may be talked about).
    pub public: bool,
    /// `left`, `removed`, `banned` or `account_deleted`.
    pub cause: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PostDeleted {
    pub community_id: Uuid,
    pub thread_id: Uuid,
}

// ───────────────────────────── consumed ─────────────────────────────

/// `identity.user.deleted`.
#[derive(Debug, Clone, Deserialize)]
pub(crate) struct UserDeleted {
    pub user_id: Uuid,
}

/// `engagement.report.created`, as far as this domain reads it.
#[derive(Debug, Clone, Deserialize)]
pub(crate) struct ReportCreated {
    pub report_id: Uuid,
    pub reporter_id: Uuid,
    pub subject_type: i32,
    pub subject_id: Uuid,
}

/// `admin.content.removed`.
#[derive(Debug, Clone, Deserialize)]
pub(crate) struct ContentRemoved {
    pub subject_type: i32,
    pub subject_id: Uuid,
    #[serde(default)]
    pub reason: String,
    #[serde(default)]
    pub moderator_id: Option<Uuid>,
}

/// `media.asset.deleted`.
#[derive(Debug, Clone, Deserialize)]
pub(crate) struct AssetDeleted {
    pub asset_id: Uuid,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn consumed_payloads_tolerate_extra_and_missing_fields() {
        let report: ReportCreated = serde_json::from_value(serde_json::json!({
            "report_id": Uuid::nil(), "reporter_id": Uuid::nil(), "subject_type": 22, "subject_id": Uuid::nil(),
            "subject_owner_id": null, "category": "SPAM", "text": "", "subject_title": "t", "subject_path": "/p",
            "something_new": 1
        }))
        .unwrap();
        assert_eq!(report.subject_type, 22);
        let removed: ContentRemoved =
            serde_json::from_value(serde_json::json!({ "subject_type": 23, "subject_id": Uuid::nil() })).unwrap();
        assert!(removed.reason.is_empty() && removed.moderator_id.is_none());
    }
}
