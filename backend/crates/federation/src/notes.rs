//! What this domain needs from the notes domain, which it does not depend
//! on, both ways (the server bridges both, `crates/server/src/bridges.rs`):
//!
//! - [`PublicNotes`]: the notes everyone may see, to publish them
//!   (`tokuly_notes::listed`). Whatever the notes domain would not show
//!   someone who is not signed in, this domain never learns of.
//! - [`RemoteTimeline`]: posts from other servers, and the counts of what
//!   accounts elsewhere did to our notes, to hand them over to
//!   the following timelines of the people who follow their authors
//!   (`tokuly_notes::remote`). The notes domain writes its own tables, in
//!   the transaction this domain decides in.
use async_trait::async_trait;
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_proto::{
    media::{AssetStatus, Attachment},
    notes::{AttachmentDetails, Poll, RichText},
};

use crate::html::Inline;

/// A note everyone may see.
#[derive(Debug, Clone, PartialEq)]
pub struct PublicNote {
    pub id: Uuid,
    pub author_id: Uuid,
    /// The text as the apps show it: its markup, links, hashtags and
    /// mentions (each with the account it names, if any).
    pub body: RichText,
    /// The content warning's line, when the note is folded behind one.
    pub content_warning: Option<String>,
    /// `ja`, `en`, or empty.
    pub language: String,
    /// The note it answers, when everyone may see that one too.
    pub reply_to_id: Option<Uuid>,
    /// Its pictures and videos, in order.
    pub media: Vec<PublicMedia>,
    /// Its poll, with the counts everyone may see now (`results_visible`).
    pub poll: Option<Poll>,
    /// It has something other servers are not sent: a stamp, a quote or a place.
    pub has_more: bool,
    pub created_at: Time,
    pub edited_at: Option<Time>,
    /// How often it was edited.
    pub version: i32,
}

impl PublicNote {
    /// Whether the file other servers take of a video is still being made.
    pub fn is_being_made(&self) -> bool {
        self.media.iter().any(|item| item.file == PublicFile::BeingMade)
    }
}

/// A picture or video of a note, as everyone may see it.
#[derive(Debug, Clone, PartialEq)]
pub struct PublicMedia {
    pub file: PublicFile,
    /// Its description, plain; may be empty.
    pub alt: String,
    pub width: i32,
    pub height: i32,
    /// Shown blurred until tapped.
    pub sensitive: bool,
}

impl PublicMedia {
    /// An attachment as it is now, with what its author said about it.
    pub fn of(shown: &Attachment, details: &AttachmentDetails) -> Self {
        let there = |url: &String| Some(url.clone()).filter(|url| !url.is_empty());
        let (file, width, height) = match (shown.video.as_option(), shown.image.as_option()) {
            (Some(video), _) => {
                let file = match there(&video.mp4_url) {
                    Some(url) => PublicFile::Video(url),
                    None if shown.status == AssetStatus::ASSET_STATUS_PLAYABLE => PublicFile::BeingMade,
                    None => PublicFile::None,
                };
                (file, video.width, video.height)
            }
            (None, Some(image)) => {
                (there(&image.url).map_or(PublicFile::None, PublicFile::Picture), image.width, image.height)
            }
            (None, None) => (PublicFile::None, 0, 0),
        };
        Self { file, alt: details.alt_text.clone(), width, height, sensitive: details.sensitive }
    }
}

/// The one file another server can take of a picture or video.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum PublicFile {
    /// Pictures and animations: WebP.
    Picture(String),
    /// A video as one MP4 file.
    Video(String),
    /// A video whose MP4 is not there yet.
    BeingMade,
    /// A video that only exists as a stream (longer than a clip), or what
    /// cannot be shown (taken down): it is opened on the note's page.
    None,
}

#[async_trait]
pub trait PublicNotes: Send + Sync + 'static {
    /// The note, if everyone may see it now.
    async fn note(&self, note_id: Uuid) -> AppResult<Option<PublicNote>>;
    /// The author of a note everyone could see but for its author's suspension: it is
    /// hidden while that lasts, and until the notes domain has worked through its end.
    /// `None` for a note hidden for any other reason too, or shown.
    async fn hidden_by_suspension(&self, note_id: Uuid) -> AppResult<Option<Uuid>>;
    /// The author's notes everyone may see, newest first, older than `before`.
    async fn notes_by(&self, author_id: Uuid, before: Option<Uuid>, limit: i64) -> AppResult<Vec<PublicNote>>;
    /// How many there are.
    async fn count_by(&self, author_id: Uuid) -> AppResult<i64>;
    /// Counts the vote of the account `actor_uri` elsewhere for `choice` in the note's poll. False: it does not count
    /// (no such choice, the poll is over, or it was cast already).
    async fn vote(&self, note_id: Uuid, actor_uri: &str, choice: &str) -> AppResult<bool>;
}

/// Until the server connects the notes domain: no notes at all.
pub(crate) struct NoNotes;

#[async_trait]
impl PublicNotes for NoNotes {
    async fn note(&self, _: Uuid) -> AppResult<Option<PublicNote>> {
        Ok(None)
    }

    async fn hidden_by_suspension(&self, _: Uuid) -> AppResult<Option<Uuid>> {
        Ok(None)
    }

    async fn notes_by(&self, _: Uuid, _: Option<Uuid>, _: i64) -> AppResult<Vec<PublicNote>> {
        Ok(Vec::new())
    }

    async fn count_by(&self, _: Uuid) -> AppResult<i64> {
        Ok(0)
    }

    async fn vote(&self, _: Uuid, _: &str, _: &str) -> AppResult<bool> {
        Ok(false)
    }
}

/// An account on another server, as posts from it are shown.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoteAuthor {
    pub actor_uri: String,
    /// `@name@host`.
    pub address: String,
    pub display_name: String,
    pub profile_url: String,
    /// Its avatar's address on its server; empty for none.
    pub avatar_url: String,
    /// The custom emoji its name uses.
    pub emojis: Vec<RemoteEmoji>,
    /// Its own server suspended it: its posts are shown to nobody until that ends.
    pub suspended: bool,
}

/// A custom emoji of another server (`Emoji` in a `tag`): its shortcode
/// (without colons) and its picture's address there.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct RemoteEmoji {
    pub name: String,
    pub url: String,
}

/// A picture of a post from another server: its address there.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoteImage {
    pub url: String,
    /// Its description, plain.
    pub alt: String,
    pub width: u32,
    pub height: u32,
}

/// A video or a recording of a post from another server: its address there.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoteMedia {
    pub kind: RemoteMediaKind,
    pub url: String,
    /// Its description, plain.
    pub alt: String,
    pub width: u32,
    pub height: u32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RemoteMediaKind {
    Video,
    Audio,
}

/// When its server said something, by that server's own clock: what orders two versions of a post.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Said {
    /// `updated` of the post.
    pub updated: Option<Time>,
    /// `published` of the activity that brought it.
    pub sent: Option<Time>,
}

/// A public post from another server, its text sanitised ([`crate::html`]).
#[derive(Debug, Clone, PartialEq)]
pub struct RemotePost {
    /// Its author's actor.
    pub author_uri: String,
    /// Its ActivityPub object ID.
    pub uri: String,
    /// The post on its own server.
    pub url: String,
    pub paragraphs: Vec<Vec<Inline>>,
    pub text: String,
    /// The content warning's line when it is folded behind one (may be empty).
    pub content_warning: Option<String>,
    pub language: String,
    /// It has attachments beyond those taken (more, or of another kind): linked, not shown.
    pub has_media: bool,
    /// Its pictures, and its videos and recordings: at most
    /// [`crate::inbox::MAX_ATTACHMENTS`] in all.
    pub images: Vec<RemoteImage>,
    pub media: Vec<RemoteMedia>,
    pub poll: Polled,
    pub published_at: Time,
    pub edited_at: Option<Time>,
    pub said: Said,
}

/// What a post from another server asks ([`crate::polls`]).
#[derive(Debug, Clone, Default, PartialEq)]
pub enum Polled {
    #[default]
    Nothing,
    Poll(RemotePoll),
    /// A poll that is not taken (too many or too long choices): linked, not shown.
    Elsewhere,
}

/// A poll of another server (`Question`), as it tells it now.
#[derive(Debug, Clone, PartialEq)]
pub struct RemotePoll {
    pub choices: Vec<RemoteChoice>,
    /// Several may be picked.
    pub multiple: bool,
    /// People who voted, if it says.
    pub voters: Option<i64>,
    pub ends_at: Option<Time>,
    pub closed: bool,
    /// The custom emoji the choices name.
    pub emojis: Vec<RemoteEmoji>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoteChoice {
    /// As its server writes it: what a vote names.
    pub name: String,
    /// As it is shown, cleaned.
    pub text: String,
    /// Its votes; `None` while its server keeps them back.
    pub votes: Option<i64>,
}

/// The counts of a poll of ours changed.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TallyChange {
    pub note_id: Uuid,
    /// The account elsewhere that voted.
    pub voter: Option<String>,
    /// Everybody may see the counts.
    pub public: bool,
    /// The poll is over.
    pub ended: bool,
}

/// A vote of someone here in a poll of another server.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoteVote {
    pub id: Uuid,
    pub user_id: Uuid,
    /// The author of the poll, and the poll.
    pub actor_uri: String,
    pub post_uri: String,
    /// The names of the choices picked.
    pub names: Vec<String>,
}

/// What became of a post handed over.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Taken {
    Nothing,
    /// Only what its poll counts, or when it ends.
    Poll,
    /// A new post, or a new version of one.
    Post,
}

/// Where posts from other servers go. Every method writes in `tx`.
#[async_trait]
pub trait RemoteTimeline: Send + Sync + 'static {
    /// `user_id` reads `author` from now on: as its row, which `tx` holds, says it is.
    async fn add_reader(&self, tx: &mut PgConnection, user_id: Uuid, author: &RemoteAuthor) -> AppResult<()>;
    /// `user_id` no longer reads the author of `actor_uri` (`None`: anyone).
    async fn remove_reader(&self, tx: &mut PgConnection, user_id: Uuid, actor_uri: Option<&str>) -> AppResult<()>;
    /// The author reads otherwise now (name, avatar, address): on every post
    /// of theirs that is kept.
    async fn author_changed(&self, tx: &mut PgConnection, author: &RemoteAuthor) -> AppResult<()>;
    /// A new post (`edit` false) or a new version of one (`edit` true).
    async fn store(&self, tx: &mut Transaction<'_, Postgres>, post: &RemotePost, edit: bool) -> AppResult<Taken>;
    /// Whether the vote `id` ([`RemoteVote::id`]) still stands, in a poll that is still open.
    async fn vote_stands(&self, id: Uuid) -> AppResult<bool>;
    /// The vote `id` did not reach the server of the poll, and will not.
    async fn vote_failed(&self, tx: &mut PgConnection, id: Uuid) -> AppResult<()>;
    /// The author deleted the post.
    async fn delete(&self, tx: &mut PgConnection, actor_uri: &str, uri: &str) -> AppResult<()>;
    /// The authors are gone, with their posts.
    async fn forget_authors(&self, tx: &mut PgConnection, actor_uris: &[String]) -> AppResult<()>;
    /// Staff suspended `server`: from `tx` on nobody is shown a post of an author of one of `names`, until
    /// [`Self::open_server`]. The posts themselves go author by author.
    async fn close_server(&self, tx: &mut PgConnection, server: &str, names: &[String]) -> AppResult<()>;
    async fn open_server(&self, tx: &mut PgConnection, server: &str) -> AppResult<()>;
    /// The account deleted itself: which polls of ours it voted in is forgotten, and its votes stay counted.
    async fn forget_voter(&self, tx: &mut PgConnection, actor_uri: &str) -> AppResult<()>;
    /// What accounts elsewhere did to a note of ours, counted here now.
    async fn set_counts(
        &self,
        tx: &mut PgConnection,
        note_id: Uuid,
        likes: i64,
        boosts: i64,
        replies: i64,
    ) -> AppResult<()>;
    /// Whether `text` holds one of `user_id`'s muted words.
    async fn mutes(&self, user_id: Uuid, text: &str) -> AppResult<bool>;
    /// Where a post from another server (a note ID here) comes from: its
    /// author's actor and its object ID; `None` for anything else.
    async fn post_origin(&self, note_id: Uuid) -> AppResult<Option<(String, String)>>;
}

/// Until the server connects the notes domain: posts go nowhere.
pub(crate) struct NoTimeline;

#[async_trait]
impl RemoteTimeline for NoTimeline {
    async fn add_reader(&self, _: &mut PgConnection, _: Uuid, _: &RemoteAuthor) -> AppResult<()> {
        Ok(())
    }

    async fn remove_reader(&self, _: &mut PgConnection, _: Uuid, _: Option<&str>) -> AppResult<()> {
        Ok(())
    }

    async fn author_changed(&self, _: &mut PgConnection, _: &RemoteAuthor) -> AppResult<()> {
        Ok(())
    }

    async fn store(&self, _: &mut Transaction<'_, Postgres>, _: &RemotePost, _: bool) -> AppResult<Taken> {
        Ok(Taken::Nothing)
    }

    async fn vote_stands(&self, _: Uuid) -> AppResult<bool> {
        Ok(false)
    }

    async fn vote_failed(&self, _: &mut PgConnection, _: Uuid) -> AppResult<()> {
        Ok(())
    }

    async fn delete(&self, _: &mut PgConnection, _: &str, _: &str) -> AppResult<()> {
        Ok(())
    }

    async fn forget_authors(&self, _: &mut PgConnection, _: &[String]) -> AppResult<()> {
        Ok(())
    }

    async fn close_server(&self, _: &mut PgConnection, _: &str, _: &[String]) -> AppResult<()> {
        Ok(())
    }

    async fn open_server(&self, _: &mut PgConnection, _: &str) -> AppResult<()> {
        Ok(())
    }

    async fn forget_voter(&self, _: &mut PgConnection, _: &str) -> AppResult<()> {
        Ok(())
    }

    async fn set_counts(&self, _: &mut PgConnection, _: Uuid, _: i64, _: i64, _: i64) -> AppResult<()> {
        Ok(())
    }

    async fn mutes(&self, _: Uuid, _: &str) -> AppResult<bool> {
        Ok(false)
    }

    async fn post_origin(&self, _: Uuid) -> AppResult<Option<(String, String)>> {
        Ok(None)
    }
}
