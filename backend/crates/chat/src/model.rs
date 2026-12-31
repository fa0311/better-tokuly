//! Database rows of the chat domain and the numbers stored in them.
//!
//! Every query in the crate uses the same table aliases — `c` for
//! `chat_conversations`, `m` for `chat_members`, `x` for `chat_messages` —
//! so the column lists below can be dropped into any of them.
use serde::{Deserialize, Serialize};
use tokuly_core::{outbound::Localized, prelude::*};
use tokuly_media::text_links;
use tokuly_proto::chat as pb;

/// `tokuly.chat.v1.ConversationKind` as stored.
pub(crate) mod kind {
    pub const DIRECT: i16 = 1;
    pub const GROUP: i16 = 2;
    pub const SECRET: i16 = 3;
    pub const ANONYMOUS: i16 = 4;
    pub const SECRET_GROUP: i16 = 5;
}

/// `tokuly.chat.v1.MemberRole` as stored.
pub(crate) mod role {
    pub const MEMBER: i16 = 1;
    pub const ADMIN: i16 = 2;
    pub const OWNER: i16 = 3;
}

/// `tokuly.chat.v1.RequestState` as stored.
pub(crate) mod request {
    pub const ACCEPTED: i16 = 1;
    pub const PENDING: i16 = 2;
    pub const DECLINED: i16 = 3;
}

/// `tokuly.chat.v1.MessageKind` as stored.
pub(crate) mod msg {
    pub const TEXT: i16 = 1;
    pub const STAMP: i16 = 2;
    pub const MEDIA: i16 = 3;
    pub const LOCATION: i16 = 4;
    pub const HELLO: i16 = 5;
    pub const SYSTEM: i16 = 6;
    pub const CALL: i16 = 7;
    pub const POV_REQUEST: i16 = 8;
    pub const ENCRYPTED: i16 = 9;
    pub const VIEW_ONCE: i16 = 10;
    pub const POLL: i16 = 11;
}

/// `tokuly.chat.v1.PovState` as stored.
pub(crate) mod pov {
    pub const OPEN: i16 = 1;
    pub const ANSWERED: i16 = 2;
    pub const DECLINED: i16 = 3;
    pub const CANCELLED: i16 = 4;
    pub const EXPIRED: i16 = 5;
}

/// `tokuly.chat.v1.CallState` as stored.
pub(crate) mod call {
    pub const RINGING: i16 = 1;
    pub const ACTIVE: i16 = 2;
    pub const ENDED: i16 = 3;
}

/// `tokuly.chat.v1.CallEndReason` as stored.
pub(crate) mod call_end {
    pub const COMPLETED: i16 = 1;
    pub const MISSED: i16 = 2;
    pub const DECLINED: i16 = 3;
    pub const CANCELLED: i16 = 4;
    pub const FAILED: i16 = 5;
}

/// `tokuly.chat.v1.CallParticipantState` as stored.
pub(crate) mod party {
    pub const RINGING: i16 = 1;
    pub const JOINED: i16 = 2;
    pub const DECLINED: i16 = 3;
    pub const LEFT: i16 = 4;
    pub const MISSED: i16 = 5;
}

/// `chat_removed_texts.reason`: how a text left its message.
pub(crate) mod removed {
    pub const EDITED: i16 = 1;
    pub const DELETED: i16 = 2;
}

/// `tokuly.chat.v1.AnswerState` as stored; `NULL` for a whole answer and every other message.
pub(crate) mod answer {
    pub const WRITING: i16 = 1;
    pub const STOPPED: i16 = 2;
    pub const INTERRUPTED: i16 = 3;
}

pub(crate) const CONV: &str = "c.id, c.kind, c.user_lo, c.user_hi, c.name, c.icon, c.icon_asset_id, \
     c.member_count, c.last_seq, c.last_message_id, c.last_activity_at, c.read_only, c.join_approval, c.members_can_invite, \
     c.disappear_after_seconds, c.disappear_set_by, c.only_managers_post, c.members_hidden, c.slow_mode_seconds, c.emoji, \
     c.asks_first, c.links_for_friends, c.owner_can_close, c.created_at";

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct ConversationRow {
    pub id: Uuid,
    pub kind: i16,
    pub user_lo: Option<Uuid>,
    pub user_hi: Option<Uuid>,
    pub name: String,
    pub icon: Option<serde_json::Value>,
    pub icon_asset_id: Option<Uuid>,
    pub member_count: i32,
    pub last_seq: i64,
    pub last_message_id: Option<Uuid>,
    pub last_activity_at: Time,
    pub read_only: bool,
    /// Groups: people who join by an invite wait for a manager's approval.
    pub join_approval: bool,
    /// Groups: every member may make invites, not only the managers.
    pub members_can_invite: bool,
    /// How long what is sent now stays, in seconds; 0 = for good.
    pub disappear_after_seconds: i32,
    /// Who turned that on; `None` also when their account is gone.
    pub disappear_set_by: Option<Uuid>,
    /// Anonymous groups: nobody but the managers posts.
    pub only_managers_post: bool,
    /// Anonymous groups: members see how many they are, not who.
    pub members_hidden: bool,
    /// Anonymous groups: how long a member waits between two messages; 0 = not at all.
    pub slow_mode_seconds: i32,
    /// This and the settings below: neither anonymous nor secret groups. Shown where the group has no icon; may be empty.
    pub emoji: String,
    /// Nobody is brought in without being asked ([`crate::asked`]).
    pub asks_first: bool,
    /// A link lets in friends of its maker and whoever was asked by name.
    pub links_for_friends: bool,
    /// The owner may close the group for everybody.
    pub owner_can_close: bool,
    pub created_at: Time,
}

impl ConversationRow {
    /// A group, anonymous, secret or neither.
    pub fn is_group(&self) -> bool {
        matches!(self.kind, kind::GROUP | kind::ANONYMOUS | kind::SECRET_GROUP)
    }

    /// A group whose members are personas to each other ([`crate::shown`]).
    /// Nothing in it may depend on what an account is to another one (a block,
    /// a friendship, a setting): the difference would tell who a persona is.
    pub fn is_anonymous(&self) -> bool {
        self.kind == kind::ANONYMOUS
    }

    /// Whether lines in the conversation tell who came, went or got a role.
    pub fn tells_of_members(&self) -> bool {
        !self.members_hidden
    }

    /// Whether `member` may bring people in where the group says who may: by a link, and by name where it asks first.
    pub fn lets_invite(&self, member: &MemberRow) -> bool {
        member.manages() || self.members_can_invite
    }

    pub fn is_direct(&self) -> bool {
        self.kind == kind::DIRECT
    }

    /// A secret talk, of two or of a group: end-to-end encrypted, its
    /// messages are ciphertext.
    pub fn is_secret(&self) -> bool {
        matches!(self.kind, kind::SECRET | kind::SECRET_GROUP)
    }

    /// A conversation of exactly two people (direct, or a secret talk of
    /// two): blocks make it read-only, and it goes when both accounts are
    /// erased.
    pub fn is_pair(&self) -> bool {
        matches!(self.kind, kind::DIRECT | kind::SECRET)
    }

    /// Direct conversations: the two users, whether or not both are still members.
    pub fn pair(&self) -> Option<(Uuid, Uuid)> {
        Some((self.user_lo?, self.user_hi?))
    }

    /// Direct conversations: the user on the other side of `user_id`.
    pub fn other_of(&self, user_id: Uuid) -> Option<Uuid> {
        let (lo, hi) = self.pair()?;
        if user_id == lo {
            Some(hi)
        } else if user_id == hi {
            Some(lo)
        } else {
            None
        }
    }
}

/// `m.unread_count` and `m.unread_mention_count` without the messages that
/// have disappeared since they were stored (`chat_unread_now`, 0618). Whoever
/// reads the counts reads them through these.
macro_rules! unread_now {
    () => {
        "chat_unread_now(m.conversation_id, m.user_id, GREATEST(m.read_seq, m.history_from_seq), m.unread_count, false) AS unread_count, \
         chat_unread_now(m.conversation_id, m.user_id, GREATEST(m.read_seq, m.history_from_seq), m.unread_mention_count, true) AS unread_mention_count"
    };
}
pub(crate) use unread_now;

pub(crate) const MEMBER: &str = "m.conversation_id, m.user_id, m.role, m.request_state, m.request_messages, m.joined_seq, m.read_seq, \
     m.read_at, m.history_from_seq, m.pinned_at, m.muted, m.muted_until, \
     m.archived_at, m.hidden_at, m.marked_unread, m.state_version, m.added_by, m.joined_at, m.ai_left_out_at, m.ai_question_put_off_at";

/// What a member has read of a conversation. The one rule for who read a message: `hasRead` of
/// `@tokuly/core/chat` is the same for the clients.
#[derive(Debug, Clone, Copy, sqlx::FromRow)]
pub(crate) struct Reads {
    /// The newest message when they came. Not where their history begins, which clearing it moves.
    pub joined_seq: i64,
    /// Up to where they read since; who comes starts at `joined_seq`.
    pub read_seq: i64,
}

impl Reads {
    /// Whether they were in the conversation when it was said: if not, they neither read it nor have it to read.
    pub fn were_there(self, seq: i64) -> bool {
        self.joined_seq < seq
    }

    pub fn have_read(self, seq: i64) -> bool {
        self.were_there(seq) && seq <= self.read_seq
    }
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct MemberRow {
    pub conversation_id: Uuid,
    pub user_id: Uuid,
    pub role: i16,
    pub request_state: i16,
    pub request_messages: i32,
    #[sqlx(flatten)]
    pub reads: Reads,
    pub read_at: Option<Time>,
    pub history_from_seq: i64,
    pub pinned_at: Option<Time>,
    pub muted: bool,
    pub muted_until: Option<Time>,
    pub archived_at: Option<Time>,
    pub hidden_at: Option<Time>,
    /// The member marked the conversation as unread themselves.
    pub marked_unread: bool,
    /// Grows with every change the member is shown (a trigger keeps it).
    pub state_version: i64,
    pub added_by: Option<Uuid>,
    pub joined_at: Time,
    /// An AI was asked here and messages of theirs were left out while they
    /// had not answered whether it may read them.
    pub ai_left_out_at: Option<Time>,
    /// They said "not now" to that question here.
    pub ai_question_put_off_at: Option<Time>,
}

impl MemberRow {
    pub fn is_accepted(&self) -> bool {
        self.request_state == request::ACCEPTED
    }

    /// Whether the mute is in force right now (a timed mute runs out by itself).
    pub fn muted_now(&self) -> bool {
        muted_now(self.muted, self.muted_until)
    }

    /// Owner or admin.
    pub fn manages(&self) -> bool {
        self.role >= role::ADMIN
    }
}

pub(crate) fn muted_now(muted: bool, muted_until: Option<Time>) -> bool {
    muted && muted_until.is_none_or(|until| until > now())
}

/// A message as it is read. The text of an answer still being written is the one its writer keeps beside
/// it ([`crate::assist::writing`]), here so that no reader has to know.
pub(crate) const MSG: &str = "x.id, x.conversation_id, x.seq, x.sender_id, x.kind, x.client_id, \
     CASE WHEN x.answer_state = 1 THEN COALESCE((SELECT w.written FROM chat_bot_replies w WHERE w.reply_message_id = x.id), '') \
          ELSE x.text END AS text, \
     x.answer_state, \
     CASE WHEN x.answer_state = 1 THEN COALESCE((SELECT w.revision FROM chat_bot_replies w WHERE w.reply_message_id = x.id), 0) \
          ELSE 0 END AS answer_revision, x.mentions, \
     x.mention_all, x.stamp_id, x.attachments, x.location, x.mini_app_card, x.link_url, x.link_preview, x.link_checked_at, x.reply_to_id, \
     x.forwarded, x.forwarded_sender_id, x.system, x.call_id, x.pov_request_id, x.edited_at, x.deleted_at, x.created_at, \
     x.mls_epoch, x.mls_device_id, x.mls_ciphertext, x.mls_control, x.expires_at, x.as_group";

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct MessageRow {
    pub id: Uuid,
    pub conversation_id: Uuid,
    pub seq: i64,
    pub sender_id: Option<Uuid>,
    pub kind: i16,
    pub client_id: Option<String>,
    pub text: String,
    pub mentions: serde_json::Value,
    pub mention_all: bool,
    pub stamp_id: Option<Uuid>,
    pub attachments: serde_json::Value,
    pub location: Option<serde_json::Value>,
    /// `common.MiniAppCard`: what the message is, with its words and link in `text`.
    pub mini_app_card: Option<serde_json::Value>,
    #[sqlx(flatten)]
    pub link: text_links::Link,
    pub reply_to_id: Option<Uuid>,
    pub forwarded: bool,
    /// Internal: the original author of a forwarded message, when known.
    pub forwarded_sender_id: Option<Uuid>,
    pub system: Option<serde_json::Value>,
    pub call_id: Option<Uuid>,
    pub pov_request_id: Option<Uuid>,
    pub edited_at: Option<Time>,
    pub deleted_at: Option<Time>,
    pub created_at: Time,
    /// ENCRYPTED messages: the MLS epoch, the sending device and the ciphertext.
    pub mls_epoch: Option<i64>,
    pub mls_device_id: Option<Uuid>,
    pub mls_ciphertext: Option<Vec<u8>>,
    /// ENCRYPTED messages that change another message (an edit, a reaction).
    pub mls_control: bool,
    /// When it disappears; fixed when it was sent.
    pub expires_at: Option<Time>,
    /// Posted as the anonymous group it is in: only the sender's own copies name them.
    pub as_group: bool,
    /// An answer of Tokuly Bot that is not whole ([`answer`]).
    pub answer_state: Option<i16>,
    /// The version of `text` while it is being written.
    pub answer_revision: i32,
}

// The one in `MSG`.
const _: () = assert!(answer::WRITING == 1);

impl MessageRow {
    /// An answer of Tokuly Bot that is still growing.
    pub fn is_being_written(&self) -> bool {
        self.answer_state == Some(answer::WRITING)
    }

    pub fn is_deleted(&self) -> bool {
        self.deleted_at.is_some()
    }

    /// Its time is over: nobody reads it any more, whether or not the row is
    /// still there ([`crate::disappearing`]).
    pub fn is_expired(&self) -> bool {
        self.expires_at.is_some_and(|at| at <= now())
    }

    /// Whether the message counts towards other members' unread totals.
    pub fn counts_as_unread(&self) -> bool {
        !self.is_expired()
            && self.sender_id.is_some()
            && self.kind != msg::SYSTEM
            && !self.is_deleted()
            && !self.mls_control
    }

    /// The media message that answers a POV request.
    pub fn is_pov_reply(&self) -> bool {
        self.kind == msg::MEDIA && self.pov_request_id.is_some()
    }

    /// Everyone whose AI-use consent and blocks cover this message's words:
    /// its sender, and for a forward also the original author. `None` when a
    /// forward's original author is unknown (copies from before authorship
    /// was recorded).
    pub(crate) fn ai_consent_authors(&self) -> Option<Vec<Uuid>> {
        let sender = self.sender_id?;
        if !self.forwarded {
            return Some(vec![sender]);
        }
        let original = self.forwarded_sender_id?;
        Some(if original == sender { vec![sender] } else { vec![sender, original] })
    }

    pub fn mentions(&self) -> Vec<MentionRef> {
        serde_json::from_value(self.mentions.clone()).unwrap_or_default()
    }

    pub fn attachments(&self) -> Vec<tokuly_proto::media::Attachment> {
        serde_json::from_value(self.attachments.clone()).unwrap_or_default()
    }

    pub fn system(&self) -> Option<SystemPayload> {
        self.system.clone().and_then(|value| serde_json::from_value(value).ok())
    }
}

/// One `@handle` mention as stored in `chat_messages.mentions`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub(crate) struct MentionRef {
    pub user_id: Uuid,
    pub handle: String,
}

/// Content of a system message as stored in `chat_messages.system`.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub(crate) struct SystemPayload {
    /// `tokuly.chat.v1.SystemEventType`.
    pub r#type: i32,
    #[serde(default)]
    pub actor_id: Option<Uuid>,
    #[serde(default)]
    pub target_ids: Vec<Uuid>,
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub message_id: Option<Uuid>,
    /// `SYSTEM_EVENT_TYPE_NOTICE`: what the notice says.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub notice: Option<Localized>,
    /// `SYSTEM_EVENT_TYPE_DISAPPEARING_CHANGED`: the new time; 0 = off.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub disappear_after_seconds: Option<i32>,
}

impl SystemPayload {
    pub fn new(event: pb::SystemEventType, actor_id: Option<Uuid>) -> Self {
        Self { r#type: event as i32, actor_id, ..Default::default() }
    }

    pub fn targets(mut self, target_ids: impl IntoIterator<Item = Uuid>) -> Self {
        self.target_ids = target_ids.into_iter().collect();
        self
    }

    pub fn text(mut self, text: impl Into<String>) -> Self {
        self.text = text.into();
        self
    }

    pub fn message(mut self, message_id: Uuid) -> Self {
        self.message_id = Some(message_id);
        self
    }

    pub fn notice(mut self, notice: Localized) -> Self {
        self.notice = Some(notice);
        self
    }

    pub fn disappearing(mut self, after_seconds: i32) -> Self {
        self.disappear_after_seconds = Some(after_seconds);
        self
    }

    /// A notice another domain posted (see [`crate::Chat::post_notice`]).
    pub fn is_notice(&self) -> bool {
        self.r#type == pb::SystemEventType::SYSTEM_EVENT_TYPE_NOTICE as i32
    }
}

pub(crate) const POV: &str = "p.id, p.conversation_id, p.requester_id, p.target_id, p.note, p.state, p.request_message_id, \
     p.reply_message_id, p.expires_at, p.answered_at, p.reply_expires_at, p.saved_at, p.reply_expired_at, p.created_at, \
     p.parent_id, ARRAY(SELECT a.target_id FROM chat_pov_requests a WHERE a.parent_id = p.id ORDER BY a.answered_at, a.id) AS answered_by";

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct PovRow {
    pub id: Uuid,
    pub conversation_id: Uuid,
    pub requester_id: Uuid,
    pub target_id: Uuid,
    pub note: String,
    pub state: i16,
    pub request_message_id: Option<Uuid>,
    pub reply_message_id: Option<Uuid>,
    pub expires_at: Time,
    pub answered_at: Option<Time>,
    pub reply_expires_at: Option<Time>,
    pub saved_at: Option<Time>,
    pub reply_expired_at: Option<Time>,
    pub created_at: Time,
    /// An answer in a group: the group's request.
    pub parent_id: Option<Uuid>,
    /// A group's request: who answered it.
    pub answered_by: Vec<Uuid>,
}

impl PovRow {
    /// A group's request, which asks every other member: it is stored with
    /// the requester as its target (0608).
    pub fn is_group(&self) -> bool {
        self.parent_id.is_none() && self.target_id == self.requester_id
    }

    pub fn to_proto(&self) -> pb::PovRequest {
        pb::PovRequest {
            id: self.id.to_string(),
            conversation_id: self.conversation_id.to_string(),
            requester_id: self.requester_id.to_string(),
            target_id: if self.is_group() { String::new() } else { self.target_id.to_string() },
            note: self.note.clone(),
            state: i32::from(self.state).into(),
            expires_at: ts(self.expires_at),
            request_message_id: self.request_message_id.map(|id| id.to_string()).unwrap_or_default(),
            reply_message_id: self.reply_message_id.map(|id| id.to_string()).unwrap_or_default(),
            created_at: ts(self.created_at),
            answered_at: opt_ts(self.answered_at),
            saved: self.saved_at.is_some(),
            reply_expires_at: opt_ts(self.reply_expires_at.filter(|_| self.saved_at.is_none())),
            reply_expired: self.reply_expired_at.is_some(),
            answered_by: self.answered_by.iter().map(Uuid::to_string).collect(),
            parent_id: self.parent_id.map(|id| id.to_string()).unwrap_or_default(),
            ..Default::default()
        }
    }

    /// How the answering media message describes its link to this request.
    pub fn reply_proto(&self) -> pb::PovReply {
        pb::PovReply {
            request_id: self.id.to_string(),
            expires_at: opt_ts(
                self.reply_expires_at.filter(|_| self.saved_at.is_none() && self.reply_expired_at.is_none()),
            ),
            saved: self.saved_at.is_some(),
            expired: self.reply_expired_at.is_some(),
            requester_id: self.requester_id.to_string(),
            ..Default::default()
        }
    }
}

pub(crate) const CALL: &str = "k.id, k.conversation_id, k.started_by, k.video, k.state, k.end_reason, k.room, k.message_id, \
     k.ring_expires_at, k.answered_at, k.ended_at, k.created_at";

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct CallRow {
    pub id: Uuid,
    pub conversation_id: Uuid,
    pub started_by: Option<Uuid>,
    pub video: bool,
    pub state: i16,
    pub end_reason: i16,
    pub room: String,
    pub message_id: Option<Uuid>,
    pub ring_expires_at: Time,
    pub answered_at: Option<Time>,
    pub ended_at: Option<Time>,
    pub created_at: Time,
}

impl CallRow {
    pub fn is_live(&self) -> bool {
        self.state != call::ENDED
    }

    /// Seconds people talked: from the first answer to the end.
    pub fn duration_seconds(&self) -> i32 {
        match (self.answered_at, self.ended_at) {
            (Some(answered), Some(ended)) => (ended - answered).num_seconds().clamp(0, i64::from(i32::MAX)) as i32,
            _ => 0,
        }
    }

    /// The call as shown in the conversation timeline.
    pub fn summary(&self) -> pb::CallSummary {
        pb::CallSummary {
            call_id: self.id.to_string(),
            video: self.video,
            state: i32::from(self.state).into(),
            end_reason: i32::from(self.end_reason).into(),
            duration_seconds: self.duration_seconds(),
            started_by_id: self.started_by.map(|id| id.to_string()).unwrap_or_default(),
            ..Default::default()
        }
    }
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct ParticipantRow {
    pub call_id: Uuid,
    pub user_id: Uuid,
    pub state: i16,
    pub joined_at: Option<Time>,
    pub left_at: Option<Time>,
}

#[cfg(test)]
mod tests {
    use chrono::Duration;

    use super::*;

    #[test]
    fn timed_mutes_run_out() {
        assert!(!muted_now(false, None));
        assert!(muted_now(true, None));
        assert!(muted_now(true, Some(now() + Duration::minutes(5))));
        assert!(!muted_now(true, Some(now() - Duration::seconds(1))));
    }

    #[test]
    fn call_duration_runs_from_answer_to_end() {
        let started = now();
        let mut call = CallRow {
            id: new_id(),
            conversation_id: new_id(),
            started_by: Some(new_id()),
            video: false,
            state: call::ENDED,
            end_reason: call_end::MISSED,
            room: "room".into(),
            message_id: None,
            ring_expires_at: started,
            answered_at: None,
            ended_at: Some(started + Duration::seconds(40)),
            created_at: started,
        };
        assert_eq!(call.duration_seconds(), 0, "a call nobody answered has no duration");
        call.answered_at = Some(started + Duration::seconds(10));
        assert_eq!(call.duration_seconds(), 30);
        assert_eq!(call.summary().duration_seconds, 30);
    }

    #[test]
    fn system_payloads_roundtrip_through_json() {
        let actor = new_id();
        let target = new_id();
        let payload =
            SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_MEMBERS_ADDED, Some(actor)).targets([target]);
        let json = serde_json::to_value(&payload).unwrap();
        let back: SystemPayload = serde_json::from_value(json).unwrap();
        assert_eq!(back.r#type, pb::SystemEventType::SYSTEM_EVENT_TYPE_MEMBERS_ADDED as i32);
        assert_eq!(back.actor_id, Some(actor));
        assert_eq!(back.target_ids, vec![target]);
    }
}
