//! Chat (DM・グループ・通話): direct and group conversations, messages,
//! reactions, read state, POV requests, voice/video calls and the optional
//! AI writing assistant.
//!
//! # For other domains
//!
//! - [`Chat::open_direct`] — get or create the direct conversation of two
//!   users for a flow the server itself starts (no privacy checks, no
//!   message request).
//! - [`Chat::post_text`] — post a text message as a member.
//! - [`Chat::post_notice`] — post a notice from the server into a
//!   conversation (no sender; see [`server_notices`]), and
//!   [`direct_conversations_of`] a user.
//! - [`groups_of`] a user, [`group_member_ids`], [`group_names`] — for what is
//!   shared with a group outside its messages.
//! - [`events`] — the payloads of the `chat.*` domain events.
//!
//! # Map of the crate
//!
//! | module | what lives there |
//! |---|---|
//! | [`access`] | membership, visibility and "may this be sent" rules |
//! | [`content`] | text rules free of I/O: limits, mentions, links, emoji |
//! | [`model`] | database rows and the numbers stored in them |
//! | [`send`] | the message pipeline every new message goes through |
//! | [`render`] | stored messages → API messages, per viewer |
//! | [`conversations`], [`members`], [`state`] | conversations, group membership, each member's private state |
//! | [`groups`] | what other domains may ask about groups |
//! | [`invites`] | joining a group by an invite link or QR code, with a manager's approval where the group asks |
//! | [`messages`], [`reactions`], [`links`] | editing, deleting, paging, forwards; reactions and pins; link previews |
//! | [`search`] | finding messages by their text, in one conversation and in all |
//! | [`signals`] | typing and co-presence from the realtime gateway |
//! | [`pov`] | POV requests |
//! | [`polls`] | voting in the poll of a message, ending it |
//! | [`secret`] | secret talks: MLS devices, KeyPackages, commits, welcomes, encrypted messages |
//! | [`calls`], [`livekit`] | calls and the LiveKit access tokens / API |
//! | [`assist`] | the AI assistant: providers (Anthropic, OpenAI, OpenAI-compatible), operator and user settings, consent; Tokuly Bot |
//! | [`reach`] | whether one person may message and call another, told beside a person |
//! | [`push`], [`notices`] | realtime pushes; notification requests and their wording |
//! | [`server_notices`] | notices other domains post into conversations |
//! | [`cleanup`], [`subjects`], [`workers`] | other domains' events; subject resolver and data export; background work |
//! | `*_svc`, `assist::svc` | the Connect services: thin handlers over the modules above |
use std::{ops::Deref, sync::Arc};

use tokuly_core::{Core, copies::Copied, prelude::Uuid};
use tokuly_identity::Identity;
use tokuly_social::Social;

pub mod config;
pub mod content;
pub mod events;
pub mod livekit;

mod access;
mod asked;
mod assist;
mod calls;
mod cleanup;
mod commitment;
mod conversation_svc;
mod conversations;
mod disappearing;
mod extra_svc;
mod groups;
mod invites;
mod invites_svc;
mod links;
mod looks;
mod members;
mod message_svc;
mod messages;
mod model;
mod moderated;
mod notices;
mod polls;
mod posting;
mod pov;
mod push;
mod reach;
mod reactions;
mod render;
mod search;
mod secret;
mod secret_svc;
mod send;
mod server_notices;
mod shown;
mod signals;
mod state;
mod subjects;
mod together;
mod view_once;
mod workers;

pub use assist::bot::{BOT_HANDLE, BotReply, BotReplyJob};
pub use assist::notes::{BotNote, BotNoteJob, NoteAbove, NoteAnswered, NoteQuestion, NoteQuestions, NoteUnanswered};
pub use assist::tools::{BotLookup, Fits, Found, NoArguments, Rest, Thing};
pub use calls::{CONNECT_GRACE_SECONDS, MAX_RINGING_GROUP_MEMBERS};
pub use config::ChatConfig;
pub use conversations::direct_members;
pub use groups::{
    GroupMembership, GroupName, everyone_else_in, group_member_ids, group_membership, group_names, groups_of,
    invited_to, is_asked, of_these_in_group,
};
pub use server_notices::{
    NOTICE_BATCH, NOTICES_PER_CONVERSATION_PER_DAY, NoticeBatch, Notices, direct_conversations_of,
};
pub use signals::PRESENCE_TTL_SECONDS;

/// The columns this domain seals with the server secret (`tokuly rekey`).
pub const SEALED: &[tokuly_core::rekey::Sealed] = &assist::settings::SEALED;

pub struct ChatInner {
    pub core: Core,
    pub identity: Identity,
    pub cfg: ChatConfig,
    /// `None` when calls are not configured.
    pub(crate) livekit: Option<tokuly_core::livekit::LiveKit>,
    /// Tokuly Bot's account, once looked up.
    pub(crate) bot: tokio::sync::OnceCell<Uuid>,
    /// Tokuly Bot's tools, from the domains whose things they look up (see `Chat::add_bot_lookup`).
    pub(crate) bot_lookups: std::sync::RwLock<Vec<Arc<dyn assist::tools::AnyLookup>>>,
    /// What hands Tokuly Bot the pictures it is shown (see `Chat::show_bot_pictures`).
    pub(crate) bot_sight: std::sync::OnceLock<tokuly_media::Media>,
    /// Where Tokuly Bot reads the notes that ask it, and answers them (see `Chat::set_note_questions`).
    pub(crate) bot_notes: std::sync::OnceLock<Arc<dyn assist::notes::NoteQuestions>>,
}

/// The chat domain. Cheap to clone.
#[derive(Clone)]
pub struct Chat(Arc<ChatInner>);

impl Deref for Chat {
    type Target = ChatInner;

    fn deref(&self) -> &ChatInner {
        &self.0
    }
}

impl Chat {
    /// Builds the domain and plugs it into the generic ones: chat messages
    /// become reportable subjects and personal data exports gain a `chat`
    /// section.
    pub fn new(core: Core, identity: Identity, social: &Social, cfg: ChatConfig) -> anyhow::Result<Self> {
        cfg.validate()?;
        let livekit = livekit::from_config(&cfg)?;
        anyhow::ensure!(
            !(core.cfg.is_production() && cfg.ai_allow_loopback),
            "TOKULY_AI_ALLOW_LOOPBACK must not be set in production"
        );
        anyhow::ensure!(
            !(core.cfg.is_production() && cfg.disappear_test_seconds > 0),
            "TOKULY_CHAT_DISAPPEAR_TEST_SECONDS must not be set in production"
        );
        subjects::register(&core, &identity);
        core.copies.register(&[
            Copied::json("chat_messages", "chat:message:", &["attachments"]),
            Copied::json("chat_conversations", "chat:icon:", &["icon"]),
        ]);
        let chat = Self(Arc::new(ChatInner {
            core,
            identity,
            cfg,
            livekit,
            bot: tokio::sync::OnceCell::new(),
            bot_lookups: std::sync::RwLock::default(),
            bot_sight: std::sync::OnceLock::new(),
            bot_notes: std::sync::OnceLock::new(),
        }));
        subjects::register_invites(&chat);
        social.set_reach_answers(Arc::new(chat.clone()));
        chat.register_texts();
        chat.register_lookups_before();
        chat.register_jobs();
        chat.core.together.register(Arc::new(chat.clone()));
        Ok(chat)
    }

    /// Registers the chat services on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::chat::{
            AssistAdminServiceExt, AssistServiceExt, CallServiceExt, ConversationServiceExt, GroupInviteServiceExt,
            MessageServiceExt, PovServiceExt, SecretTalkServiceExt,
        };
        let me = Arc::new(self.clone());
        let router = ConversationServiceExt::register(me.clone(), router);
        let router = MessageServiceExt::register(me.clone(), router);
        let router = PovServiceExt::register(me.clone(), router);
        let router = CallServiceExt::register(me.clone(), router);
        let router = AssistServiceExt::register(me.clone(), router);
        let router = SecretTalkServiceExt::register(me.clone(), router);
        let router = GroupInviteServiceExt::register(me.clone(), router);
        AssistAdminServiceExt::register(me, router)
    }

    /// The LiveKit deployment calls run on, when configured. For tooling
    /// and tests that talk to LiveKit with the server's credentials.
    pub fn livekit(&self) -> Option<&tokuly_core::livekit::LiveKit> {
        self.livekit.as_ref()
    }
}
