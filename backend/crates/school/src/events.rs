//! Domain events the school domain reacts to (see `docs/domains/school.md`).
use serde::Deserialize;
use uuid::Uuid;

pub(crate) const USER_DELETED: &str = "identity.user.deleted";
pub(crate) const USER_BANNED: &str = "identity.user.banned";
pub(crate) const FRIEND_REMOVED: &str = tokuly_social::events::FRIEND_REMOVED;
pub(crate) const USER_BLOCKED: &str = tokuly_social::events::USER_BLOCKED;
pub(crate) const CONTENT_REMOVED: &str = "admin.content.removed";

/// `admin.content.removed`, as far as this domain reads it.
#[derive(Debug, Clone, Deserialize)]
pub(crate) struct ContentRemoved {
    #[serde(default)]
    pub subject_type: i32,
    pub subject_id: Uuid,
}
