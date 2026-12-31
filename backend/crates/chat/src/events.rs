//! Domain events of the chat domain (see `docs/domains/chat.md`).
//!
//! Emitted events are written in the same transaction as the change they
//! describe; consumers deserialize the payloads with
//! [`tokuly_core::events::Event::data`]. Sending a message emits no domain
//! event (it happens far too often): messages are counted through analytics
//! (`chat.message.send`).
use serde::{Deserialize, Serialize};
use uuid::Uuid;

// ── emitted ──

pub const CONVERSATION_CREATED: &str = "chat.conversation.created";
pub const MEMBER_LEFT: &str = "chat.member.left";
pub const INVITATION_ENDED: &str = "chat.invitation.ended";
pub const GROUP_ENDED: &str = "chat.group.ended";
pub const MESSAGE_DELETED: &str = "chat.message.deleted";
pub const CALL_ENDED: &str = "chat.call.ended";
pub const REQUEST_SEEN: &str = "chat.request.seen";

/// `chat.conversation.created`: a direct conversation was opened or a group
/// was created. The actor is the user who did it (nobody for conversations
/// opened by the server).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ConversationCreated {
    pub conversation_id: Uuid,
    /// `tokuly.chat.v1.ConversationKind` as its number.
    pub kind: i32,
    pub member_ids: Vec<Uuid>,
    /// Its members come by accepting (たまり場).
    #[serde(default)]
    pub asks_first: bool,
}

/// `chat.member.left`: a user left a group (`removed_by` unset), was removed
/// from it, or lost the membership with their account.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MemberLeft {
    pub conversation_id: Uuid,
    pub user_id: Uuid,
    pub removed_by: Option<Uuid>,
}

/// `chat.invitation.ended`: somebody was asked into a group by name and is not in it: they declined, or the invitation was
/// taken back.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InvitationEnded {
    pub conversation_id: Uuid,
    pub user_id: Uuid,
}

/// `chat.group.ended`: a group that is neither anonymous nor secret is gone for good, closed by its owner or because
/// nobody was left in it.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GroupEnded {
    pub conversation_id: Uuid,
    pub name: String,
    pub emoji: String,
    /// Whose it was at the end.
    pub owner_id: Uuid,
    /// Who was asked into it and had not answered; `chat.member.left` told of everyone in it.
    pub asked: Vec<Uuid>,
}

/// `chat.message.deleted`: a message was deleted for everyone, by its sender,
/// a group admin (`deleted_by`) or moderation (`moderated`), or it disappeared
/// because its time was over (neither).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MessageDeleted {
    pub message_id: Uuid,
    pub conversation_id: Uuid,
    pub sender_id: Option<Uuid>,
    pub deleted_by: Option<Uuid>,
    pub moderated: bool,
}

/// `chat.call.ended`: a call ended.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CallEnded {
    pub call_id: Uuid,
    pub conversation_id: Uuid,
    /// `tokuly.chat.v1.CallEndReason` as its number.
    pub end_reason: i32,
    pub duration_seconds: i32,
    /// Everyone who was connected at some point.
    pub participant_ids: Vec<Uuid>,
}

/// `chat.request.seen`: somebody read a message request in its talk, or
/// answered it (also by writing back or becoming friends); or their invitation
/// to a group is over, answered or not. What they were told of it is read. For themselves only: its sender is not told.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RequestSeen {
    pub conversation_id: Uuid,
    /// Who got the request or the invitation.
    pub user_id: Uuid,
}

// ── consumed ──

pub const USER_DELETED: &str = "identity.user.deleted";
pub const USER_BLOCKED: &str = "social.user.blocked";
pub const USER_UNBLOCKED: &str = "social.user.unblocked";
pub const FRIEND_ACCEPTED: &str = "social.friend.accepted";
pub const ASSET_PLAYABLE: &str = "media.asset.playable";
pub const ASSET_READY: &str = "media.asset.ready";
pub const ASSET_FAILED: &str = "media.asset.failed";
pub const ASSET_DELETED: &str = "media.asset.deleted";
pub const CONTENT_REMOVED: &str = "admin.content.removed";
pub const NOTE_ASKED: &str = "notes.note.asked";
pub const NOTE_DELETED: &str = "notes.note.deleted";

/// `media.asset.*`: only the field the chat domain needs.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AssetRef {
    pub asset_id: Uuid,
}

/// `admin.content.removed`: a moderator took content down. The chat domain
/// acts on chat messages and ignores everything else.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContentRemoved {
    /// `tokuly.common.v1.SubjectType`.
    pub subject_type: i32,
    pub subject_id: Uuid,
    #[serde(default)]
    pub reason: String,
    #[serde(default)]
    pub moderator_id: Option<Uuid>,
}
