//! Notes (ノート: short posts, 「今何してる？」) and stories (記憶: a titled
//! set of photos and videos friends can see for a day).
//!
//! # For other domains
//!
//! - Notes and stories are subjects (`SUBJECT_TYPE_NOTE`, `SUBJECT_TYPE_STORY`):
//!   the generic domains resolve them through `core.subjects`, with the same
//!   visibility rules every RPC here applies.
//! - [`events`] holds the payloads of the events this domain emits.
//! - [`Notes::post_note`] posts a note without going through the API (the
//!   demo simulator).
//! - [`listed`]: the notes everyone may see, as plain data, for publishing
//!   them to other servers (federation, through a bridge).
//! - [`answers`]: what the chat domain's Tokuly Bot answers to a note is a
//!   part of the note, kept here (through a bridge both ways).
//! - [`remote`]: posts from other servers the federation domain hands over
//!   (through a bridge), shown in their readers' following timelines.
//!
//! # Map of the crate
//!
//! | module | what lives there |
//! |---|---|
//! | [`visibility`] | who may see a note or a story — the one place that decides it |
//! | `authors` | locked accounts: this domain's copy, and listing their public notes |
//! | [`text`] | what is read out of note text: length, hashtags, mentions, links |
//! | [`rules`] | the posting rules and who agreed to them |
//! | [`model`] | database rows, paths, topics, holder names |
//! | [`counts`] | how many notes of an author somebody may see |
//! | [`posting`] | posting, deleting, changing visibility, pinning, link previews |
//! | [`reactions`] | likes, renotes, view counting |
//! | [`timelines`] | every list of notes, threads |
//! | [`remote`] | posts from other servers: taking them, their readers, their place in the following timeline |
//! | [`remote_polls`] | the polls of those posts: their counts as told, votes from here |
//! | [`hashtags`] | the hashtag directory, trending, completion |
//! | [`answers`] | what Tokuly Bot answers to a note: asking it, what it may read, keeping its answer |
//! | `hydrate` | note rows → the `Note` messages one viewer gets |
//! | [`stories`], [`highlights`] | stories, their viewers and reactions, the archive, highlights |
//! | [`channels`] | channels: posting into them, followers, moderators, pins, the channel timeline |
//! | `note_svc`, `story_svc` | the two Connect services: thin handlers over the modules above |
//! | [`lists`], `list_svc` | lists of accounts, their members, followers and timeline |
//! | [`antennas`], `antenna_svc` | antennas: saved searches matched against every new note in the background |
//! | `channel_svc` | `NoteChannelService`, likewise |
//! | `copy` | notification and activity texts |
//! | `subjects` | subject resolvers, data export, note count on profiles |
//! | `cleanup`, `workers` | reactions to other domains' events; background workers |
use std::{ops::Deref, sync::Arc};

use parking_lot::RwLock;
use tokuly_core::{copies::Copied, prelude::*};
use tokuly_identity::Identity;
use tokuly_proto::notes::{NotesEvent, notes_event::Event as Push};

pub mod answers;
mod antenna_svc;
pub mod antennas;
mod authors;
mod channel_svc;
pub mod channels;
mod cleanup;
pub mod config;
mod content;
mod copy;
pub mod counts;
mod draft_svc;
pub mod drafts;
pub mod editing;
pub mod events;
mod fanout;
pub mod hashtags;
pub mod highlights;
mod hydrate;
mod insights;
mod links;
mod list_svc;
pub mod listed;
pub mod lists;
pub mod markup;
pub mod model;
pub mod mutes;
mod note_counts;
mod note_svc;
mod polls;
pub mod posting;
pub mod reactions;
pub mod remote;
pub mod remote_polls;
pub mod rules;
pub mod stories;
mod story_svc;
mod subjects;
pub mod text;
pub mod timelines;
pub mod visibility;
mod workers;

pub use config::NotesConfig;

use posting::{Audience, NewNote};

pub struct NotesInner {
    pub core: Core,
    pub identity: Identity,
    pub cfg: NotesConfig,
    /// The antenna matcher of this process (see [`antennas`]).
    pub(crate) antenna_index: antennas::AntennaIndex,
    /// How votes in polls of other servers get there.
    remote_votes: RwLock<Arc<dyn remote_polls::RemoteVotes>>,
    /// Who says what of a note's numbers from other servers does not count any more.
    leaving_counts: RwLock<Arc<dyn remote::LeavingCounts>>,
    /// Who says whether a note asks Tokuly Bot.
    bot: RwLock<Arc<dyn answers::AskedBot>>,
}

/// The notes domain. Cheap to clone.
#[derive(Clone)]
pub struct Notes(Arc<NotesInner>);

impl Deref for Notes {
    type Target = NotesInner;

    fn deref(&self) -> &NotesInner {
        &self.0
    }
}

impl Notes {
    /// Builds the domain and plugs it into the rest of the backend: subject
    /// resolvers for notes and stories, the `notes` section of the personal
    /// data export, and the note count on profiles.
    pub fn new(core: Core, identity: Identity, cfg: NotesConfig) -> anyhow::Result<Self> {
        cfg.validate()?;
        let notes = Self(Arc::new(NotesInner {
            core,
            identity,
            cfg,
            antenna_index: Default::default(),
            remote_votes: RwLock::new(Arc::new(remote_polls::NoVotes)),
            leaving_counts: RwLock::new(Arc::new(remote::NoneLeaving)),
            bot: RwLock::new(Arc::new(answers::NoBot)),
        }));
        subjects::register(&notes);
        notes.core.content_tables.register(&[("notes", "notes"), ("stories", "stories")]);
        notes.core.takedowns.register(cleanup::KEPT);
        notes.core.copies.register(&[
            Copied::json("notes", "notes:note:", &["attachments"]),
            Copied::json("stories", "notes:story:", &["items"]),
            Copied::json("note_channels", "notes:channel:", &["banner"]),
        ]);
        notes.register_texts();
        notes.register_lookups_before();
        notes.register_jobs();
        Ok(notes)
    }

    /// Connects the federation domain. Until this is called nobody votes in polls of other servers.
    pub fn set_remote_votes(&self, votes: Arc<dyn remote_polls::RemoteVotes>) {
        *self.remote_votes.write() = votes;
    }

    pub(crate) fn remote_votes(&self) -> Arc<dyn remote_polls::RemoteVotes> {
        self.remote_votes.read().clone()
    }

    /// Connects the federation domain. Until this is called every like, boost and reply from elsewhere counts.
    pub fn set_leaving_counts(&self, counts: Arc<dyn remote::LeavingCounts>) {
        *self.leaving_counts.write() = counts;
    }

    pub(crate) fn leaving_counts(&self) -> Arc<dyn remote::LeavingCounts> {
        self.leaving_counts.read().clone()
    }

    /// Connects Tokuly Bot. Until this is called no note asks it.
    pub fn set_bot(&self, bot: Arc<dyn answers::AskedBot>) {
        *self.bot.write() = bot;
    }

    pub(crate) fn bot(&self) -> Arc<dyn answers::AskedBot> {
        self.bot.read().clone()
    }

    /// Registers every notes service on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::notes::{
            AntennaServiceExt, NoteChannelServiceExt, NoteDraftServiceExt, NoteListServiceExt, NoteMuteServiceExt,
            NoteServiceExt, StoryServiceExt,
        };
        let me = Arc::new(self.clone());
        let router = NoteServiceExt::register(me.clone(), router);
        let router = NoteDraftServiceExt::register(me.clone(), router);
        let router = NoteMuteServiceExt::register(me.clone(), router);
        let router = NoteListServiceExt::register(me.clone(), router);
        let router = AntennaServiceExt::register(me.clone(), router);
        let router = NoteChannelServiceExt::register(me.clone(), router);
        StoryServiceExt::register(me, router)
    }

    /// Posts a plain note for everyone by `author` and returns its ID.
    ///
    /// For the demo simulator and seeding: the author is taken to have
    /// agreed to the rules (the agreement is recorded) and the posting rate
    /// limits do not apply. Everything else — mentions, hashtags, the
    /// activity entry, notifications — happens as for a note posted through
    /// the API.
    pub async fn post_note(&self, author: Uuid, text: &str) -> AppResult<Uuid> {
        rules::agree(&self.core, author).await?;
        let audience = Some(Audience::of(visibility::PUBLIC));
        let note = self
            .store_note(author, new_id(), NewNote { text: text.to_owned(), audience, ..Default::default() })
            .await?;
        Ok(note.id)
    }

    /// Pushes a notes event to every connected device of one user.
    pub(crate) async fn push_user(&self, user_id: Uuid, event: Push) {
        self.core.rt.notify_user(user_id, &notes_event(event)).await;
    }

    /// Pushes the same notes event to several users.
    pub(crate) async fn push_users(&self, user_ids: impl IntoIterator<Item = Uuid>, event: Push) {
        self.core.rt.notify_users(user_ids, &notes_event(event)).await;
    }

    /// Pushes a notes event to the clients subscribed to a topic, but not to these users.
    pub(crate) async fn push_topic_except(&self, topic: &str, event: Push, except: &[Uuid]) {
        self.core.rt.notify_topic_except(topic, &notes_event(event), except).await;
    }

    /// Pushes a notes event to these users where they are subscribed to a topic.
    pub(crate) async fn push_topic_only(&self, topic: &str, event: Push, only: &[Uuid]) {
        self.core.rt.notify_topic_only(topic, &notes_event(event), only).await;
    }

    /// Pushes a notes event to the clients subscribed to a topic.
    pub(crate) async fn push_topic(&self, topic: &str, event: Push) {
        self.core.rt.notify_topic(topic, &notes_event(event)).await;
    }
}

fn notes_event(event: Push) -> NotesEvent {
    NotesEvent { event: Some(event), ..Default::default() }
}
