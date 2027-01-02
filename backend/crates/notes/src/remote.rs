//! Posts from other servers: what the federation domain hands over, and
//! how they reach their readers' following timelines.
//!
//! The federation domain decides what is taken (signed by its author,
//! public, of an account someone here follows) and calls the functions
//! here, in its own transaction, through a bridge in the server. This
//! domain keeps its own copy of who reads whom (`note_remote_readers`) and
//! never takes a post of an author nobody reads; an author nobody reads
//! any more goes, with its posts. Posts are kept `remote_retention_days`
//! after they arrived.
//!
//! The text arrives sanitised into paragraphs of plain text and links
//! ([`RemoteInline`]) and is stored as the same [`RichText`] tree local
//! notes have, so clients render both alike. Pictures, videos (up to 4 in all)
//! and the author's avatar keep their addresses on the other server and reach
//! clients only through the media domain (`tokuly_media::remote`): fetched
//! through the egress guard and screened like uploads, never hot-linked. A new
//! post has its own looked at when it is stored. A post is read-only here: no
//! likes, renotes, replies or quotes, but its poll takes votes ([`crate::remote_polls`]); it can be reported (SUBJECT_TYPE_NOTE,
//! see `subjects`) and taken down by a moderator.
use std::{cmp::Ordering, collections::HashMap};

use async_trait::async_trait;
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{outbound::Localized, prelude::*, text::excerpt};
use tokuly_media::remote::{self as files, Kind};
use tokuly_proto::{
    common::{Image, UserSummary, Visibility},
    notes::{
        Note, RemoteImage as ProtoRemoteImage, RemoteMedia as ProtoRemoteMedia,
        RemoteMediaKind as ProtoRemoteMediaKind, RemoteOrigin, RichText, TextBlock, TextEmoji, TextInline, TextLink,
        TextParagraph, text_block::Block, text_inline::Inline,
    },
};

use crate::{
    Notes,
    model::{NoteRow, TITLE_CHARS, named, to_json},
    mutes::TimelineFilter,
    remote_polls::{self, Polled},
};

/// Posts from other servers dropped per statement by the retention pass.
const PURGE_BATCH: i64 = 1000;

/// An account on another server, as the federation domain knows it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RemoteAuthor {
    /// Its ActivityPub actor.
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

/// A custom emoji of another server: its shortcode and its picture's
/// address there, never shown as it is ([`proxied`]).
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct RemoteEmoji {
    pub name: String,
    pub url: String,
}

impl RemoteEmoji {
    pub(crate) fn to_proto(&self, core: &Core) -> TextEmoji {
        TextEmoji { name: self.name.clone(), image: proxied(core, &self.url, Kind::Icon).into(), ..Default::default() }
    }
}

/// A picture of a post from another server: its address there, never shown
/// as it is ([`proxied`]).
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct RemoteImage {
    pub url: String,
    /// Its description, plain.
    pub alt: String,
    pub width: u32,
    pub height: u32,
}

/// A video or a recording of a post from another server: its address there,
/// never played as it is (the media domain streams it, [`files`]).
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct RemoteMedia {
    pub kind: RemoteMediaKind,
    pub url: String,
    /// Its description, plain.
    pub alt: String,
    pub width: u32,
    pub height: u32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum RemoteMediaKind {
    Video,
    Audio,
}

impl RemoteMedia {
    /// As clients get it: streamed by this server; `None` when there is
    /// nothing to stream.
    fn to_proto(&self, core: &Core) -> Option<ProtoRemoteMedia> {
        let (kind, proto) = match self.kind {
            RemoteMediaKind::Video => (Kind::Video, ProtoRemoteMediaKind::REMOTE_MEDIA_KIND_VIDEO),
            RemoteMediaKind::Audio => (Kind::Audio, ProtoRemoteMediaKind::REMOTE_MEDIA_KIND_AUDIO),
        };
        let url = files::proxy_url(core, kind, &self.url);
        (!url.is_empty()).then(|| ProtoRemoteMedia {
            kind: proto.into(),
            url,
            alt: self.alt.clone(),
            width: self.width,
            height: self.height,
            ..Default::default()
        })
    }
}

/// A picture of another server as clients get it: from this server, once it was
/// looked at, never from that server itself.
fn proxied(core: &Core, url: &str, kind: Kind) -> Option<Image> {
    (!url.is_empty()).then(|| Image { url: files::proxy_url(core, kind, url), ..Default::default() })
}

/// The stored text's custom emoji as clients get them: from this
/// server (the text keeps their addresses on the other server).
fn proxied_emojis(core: &Core, mut body: RichText) -> RichText {
    for block in &mut body.blocks {
        let Some(Block::Paragraph(paragraph)) = &mut block.block else { continue };
        for inline in &mut paragraph.inlines {
            if let Some(Inline::Emoji(emoji)) = &mut inline.inline {
                let original = emoji.image.as_option().map(|image| image.url.clone()).unwrap_or_default();
                emoji.image = proxied(core, &original, Kind::Icon).into();
            }
        }
    }
    body
}

/// One piece of a paragraph: plain text, a custom emoji, or an `http(s)` link.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum RemoteInline {
    /// Plain text; `\n` is a line break.
    Text(String),
    Link {
        url: String,
        label: String,
    },
    /// A custom emoji of the post's server: `:name:`, its picture at `url` there.
    Emoji {
        name: String,
        url: String,
    },
}

/// When its server said something, by that server's own clock: what orders two versions of a post, and nothing that is
/// shown. Mastodon leaves both out for a poll's counts, Misskey never says `updated`.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Said {
    /// `updated` of the post.
    pub updated: Option<Time>,
    /// `published` of the activity that brought it.
    pub sent: Option<Time>,
}

impl Said {
    /// Whether this was said after `other` (`Greater`) or before it; `Equal` when nothing tells.
    fn compared_to(self, other: Self) -> Ordering {
        let both =
            |ours: Option<Time>, theirs: Option<Time>| ours.zip(theirs).map_or(Ordering::Equal, |(a, b)| a.cmp(&b));
        // A post without `updated` was not edited yet.
        both(self.updated, other.updated)
            .then_with(|| both(self.sent, other.sent))
            .then_with(|| self.updated.is_some().cmp(&other.updated.is_some()))
    }
}

/// A post from another server, sanitised.
#[derive(Debug, Clone, PartialEq)]
pub struct RemotePost {
    /// Its author's actor.
    pub author_uri: String,
    /// Its ActivityPub object ID.
    pub uri: String,
    /// The post on its own server.
    pub url: String,
    pub paragraphs: Vec<Vec<RemoteInline>>,
    /// The same text, plain (mutes, reports).
    pub text: String,
    /// The content warning's line when it is folded behind one (may be empty).
    pub content_warning: Option<String>,
    pub language: String,
    /// Attachments beyond `images` and `media` (more, or of another kind), linked, not shown.
    pub has_media: bool,
    /// Its pictures, and its videos and recordings: at most 4 in all.
    pub images: Vec<RemoteImage>,
    pub media: Vec<RemoteMedia>,
    pub poll: Polled,
    pub published_at: Time,
    pub edited_at: Option<Time>,
    pub said: Said,
}

/// What [`store`] took.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Taken {
    Nothing,
    /// Only newer counts, or another end, of a post's poll: the post itself reads as before.
    Poll,
    /// A new post, or a new version of one.
    Post,
}

/// The files a post has looked at of its own: its pictures and videos. Avatars
/// are its author's and emoji its server's; those come and go by themselves.
fn shown(images: &[RemoteImage], media: &[RemoteMedia]) -> Vec<(Kind, String)> {
    let pictures = images.iter().map(|image| (Kind::Image, image.url.clone()));
    let videos = media.iter().filter(|item| item.kind == RemoteMediaKind::Video);
    pictures.chain(videos.map(|item| (Kind::Video, item.url.clone()))).collect()
}

/// The `images` and `media` of posts that are deleted.
type StoredFiles = (sqlx::types::Json<Vec<RemoteImage>>, sqlx::types::Json<Vec<RemoteMedia>>);

fn stored(posts: &[StoredFiles]) -> Vec<(Kind, String)> {
    posts.iter().flat_map(|(images, media)| shown(images, media)).collect()
}

/// Deletes authors, with their posts and the files of those.
async fn delete_authors(tx: &mut PgConnection, author_ids: &[Uuid]) -> AppResult<()> {
    let posts: Vec<StoredFiles> = sqlx::query_as(
        "SELECT images, media FROM note_remote_notes WHERE author_id = ANY($1) AND (images <> '[]' OR media <> '[]')",
    )
    .bind(author_ids)
    .fetch_all(&mut *tx)
    .await?;
    sqlx::query("DELETE FROM note_remote_authors WHERE id = ANY($1)").bind(author_ids).execute(&mut *tx).await?;
    files::let_go(tx, &stored(&posts)).await
}

/// The paragraphs as the text tree local notes have.
fn rich_text(paragraphs: &[Vec<RemoteInline>]) -> RichText {
    let inline = |piece: &RemoteInline| TextInline {
        inline: Some(match piece {
            RemoteInline::Text(text) => Inline::Text(text.clone()),
            RemoteInline::Link { url, label } => Inline::Link(Box::new(TextLink {
                url: url.clone(),
                label: if label.is_empty() || label == url {
                    Vec::new()
                } else {
                    vec![TextInline { inline: Some(Inline::Text(label.clone())), ..Default::default() }]
                },
                ..Default::default()
            })),
            // Stored with its address there; [`RemoteRow::to_note`] hands it out proxied.
            RemoteInline::Emoji { name, url } => Inline::Emoji(Box::new(TextEmoji {
                name: name.clone(),
                image: Image { url: url.clone(), ..Default::default() }.into(),
                ..Default::default()
            })),
        }),
        ..Default::default()
    };
    RichText {
        blocks: paragraphs
            .iter()
            .map(|paragraph| TextBlock {
                block: Some(Block::Paragraph(Box::new(TextParagraph {
                    inlines: paragraph.iter().map(inline).collect(),
                    ..Default::default()
                }))),
                ..Default::default()
            })
            .collect(),
        ..Default::default()
    }
}

/// An author reads otherwise now: nothing for one nobody reads. Posts show
/// their author's row, so all of theirs do.
pub async fn author_changed(tx: &mut PgConnection, author: &RemoteAuthor) -> AppResult<()> {
    sqlx::query(
        "UPDATE note_remote_authors SET address = $2, display_name = $3, profile_url = $4, avatar_url = $5, emojis = $6,
                suspended = $7
         WHERE actor_uri = $1
           AND (address, display_name, profile_url, avatar_url, emojis, suspended) IS DISTINCT FROM ($2, $3, $4, $5, $6, $7)",
    )
    .bind(&author.actor_uri)
    .bind(&author.address)
    .bind(&author.display_name)
    .bind(&author.profile_url)
    .bind(&author.avatar_url)
    .bind(to_json(&author.emojis)?)
    .bind(author.suspended)
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// `user_id` reads `author`, as it is kept now, from now on (their follow was accepted).
pub async fn add_reader(tx: &mut PgConnection, user_id: Uuid, author: &RemoteAuthor) -> AppResult<()> {
    let author_id: Uuid = sqlx::query_scalar(
        "INSERT INTO note_remote_authors (actor_uri, address, display_name, profile_url, avatar_url, emojis, suspended)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (actor_uri) DO UPDATE SET address = $2, display_name = $3, profile_url = $4, avatar_url = $5, emojis = $6,
                suspended = $7
         RETURNING id",
    )
    .bind(&author.actor_uri)
    .bind(&author.address)
    .bind(&author.display_name)
    .bind(&author.profile_url)
    .bind(&author.avatar_url)
    .bind(to_json(&author.emojis)?)
    .bind(author.suspended)
    .fetch_one(&mut *tx)
    .await?;
    sqlx::query("INSERT INTO note_remote_readers (user_id, author_id) VALUES ($1, $2) ON CONFLICT DO NOTHING")
        .bind(user_id)
        .bind(author_id)
        .execute(&mut *tx)
        .await?;
    Ok(())
}

/// Authors nobody reads any more go, with their posts.
async fn drop_unread(tx: &mut PgConnection, author_ids: &[Uuid]) -> AppResult<()> {
    let unread: Vec<Uuid> = sqlx::query_scalar(
        "SELECT a.id FROM note_remote_authors a WHERE a.id = ANY($1)
         AND NOT EXISTS (SELECT 1 FROM note_remote_readers r WHERE r.author_id = a.id)
         ORDER BY a.id FOR UPDATE",
    )
    .bind(author_ids)
    .fetch_all(&mut *tx)
    .await?;
    delete_authors(tx, &unread).await
}

/// `user_id` no longer reads the author of `actor_uri` (`None`: anyone).
pub async fn remove_reader(tx: &mut PgConnection, user_id: Uuid, actor_uri: Option<&str>) -> AppResult<()> {
    let gone: Vec<Uuid> = sqlx::query_scalar(
        "DELETE FROM note_remote_readers r USING note_remote_authors a
         WHERE r.author_id = a.id AND r.user_id = $1 AND ($2::text IS NULL OR a.actor_uri = $2)
         RETURNING r.author_id",
    )
    .bind(user_id)
    .bind(actor_uri)
    .fetch_all(&mut *tx)
    .await?;
    drop_unread(tx, &gone).await
}

/// The authors are gone, on their server or for this one: so are their posts here, for everyone.
pub async fn forget_authors(tx: &mut PgConnection, actor_uris: &[String]) -> AppResult<()> {
    let gone: Vec<Uuid> =
        sqlx::query_scalar("SELECT id FROM note_remote_authors WHERE actor_uri = ANY($1) ORDER BY id FOR UPDATE")
            .bind(actor_uris)
            .fetch_all(&mut *tx)
            .await?;
    delete_authors(tx, &gone).await
}

/// Staff suspended `server`: nobody is shown a post of an author of one of `names` (`host[:port]`) any more, before the
/// posts themselves are gone. What reads posts from other servers reads their authors from the view
/// `note_remote_open_authors`, which leaves those out.
pub async fn close_server(tx: &mut PgConnection, server: &str, names: &[String]) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO note_remote_closed_servers (host, server) SELECT unnest($2::text[]), $1 ON CONFLICT DO NOTHING",
    )
    .bind(server)
    .bind(names)
    .execute(tx)
    .await?;
    Ok(())
}

/// The posts of `server` are gone, or it is let back. A name of it that another suspension closes stays closed.
pub async fn open_server(tx: &mut PgConnection, server: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM note_remote_closed_servers WHERE server = $1").bind(server).execute(tx).await?;
    Ok(())
}

/// An account of another server deleted itself. Its votes stay counted, like those of an account of this server that goes
/// (`cleanup`). One that is only suspended is not forgotten before the poll ends: let back, it would vote again.
pub async fn forget_voter(tx: &mut PgConnection, actor_uri: &str) -> AppResult<()> {
    sqlx::query("DELETE FROM note_poll_remote_votes WHERE actor_uri = $1").bind(actor_uri).execute(&mut *tx).await?;
    Ok(())
}

/// Takes a new post (`edit` false) or a new version of one already taken
/// (`edit` true). Nothing happens when nobody reads its author, when an
/// edit names a post not taken, when a moderator took it down, or when its
/// server said it before what is stored ([`Said`]).
///
/// Servers send a poll's new counts as an edit of the post. Whether it is one is told by what the post says: Mastodon
/// leaves `updated` out for counts, FEP-9967 asks for it. Of two edits nothing orders, the last to arrive stands.
pub async fn store(tx: &mut Transaction<'_, Postgres>, post: &RemotePost, edit: bool) -> AppResult<Taken> {
    // What the author is like is not the post's to say: `author_changed` does.
    let author: Option<Uuid> = sqlx::query_scalar(
        "SELECT a.id FROM note_remote_authors a
         WHERE a.actor_uri = $1 AND EXISTS (SELECT 1 FROM note_remote_readers r WHERE r.author_id = a.id)
         FOR KEY SHARE OF a",
    )
    .bind(&post.author_uri)
    .fetch_optional(&mut **tx)
    .await?;
    let Some(author_id) = author else { return Ok(Taken::Nothing) };
    let body = to_json(&rich_text(&post.paragraphs))?;
    let (warned, warning) = match &post.content_warning {
        Some(line) => (true, line.as_str()),
        None => (false, ""),
    };
    let elsewhere = post.poll == Polled::Elsewhere;
    let mut before: Vec<StoredFiles> = Vec::new();
    if edit {
        let stored: Option<StoredPost> = sqlx::query_as(
            "SELECT id, images, media, said_updated_at, said_sent_at,
                    (url, text, body, content_warning, content_warning_text, language, has_media, images, media, poll_elsewhere)
                    = ($3::text, $4::text, $5::jsonb, $6::boolean, $7::text, $8::text, $9::boolean, $10::jsonb, $11::jsonb, $12::boolean) AS same
             FROM note_remote_notes WHERE uri = $1 AND author_id = $2 AND removed_at IS NULL FOR UPDATE",
        )
        .bind(&post.uri)
        .bind(author_id)
        .bind(&post.url)
        .bind(&post.text)
        .bind(&body)
        .bind(warned)
        .bind(warning)
        .bind(&post.language)
        .bind(post.has_media)
        .bind(to_json(&post.images)?)
        .bind(to_json(&post.media)?)
        .bind(elsewhere)
        .fetch_optional(&mut **tx)
        .await?;
        let Some(stored) = stored else { return Ok(Taken::Nothing) };
        let order = post.said.compared_to(stored.said());
        if order == Ordering::Less {
            return Ok(Taken::Nothing);
        }
        // Other choices are an edit like another text. A post taken before polls were kept gets its poll silently.
        if stored.same
            && let Polled::Poll(poll) = &post.poll
            && remote_polls::asks_the_same(tx, stored.id, poll).await? != Some(false)
        {
            if order == Ordering::Equal && remote_polls::has_counted_further(tx, stored.id, poll).await? {
                return Ok(Taken::Nothing);
            }
            remote_polls::store(tx, stored.id, &post.poll).await?;
            sqlx::query(
                "UPDATE note_remote_notes SET said_updated_at = COALESCE($2, said_updated_at),
                        said_sent_at = COALESCE($3, said_sent_at)
                 WHERE id = $1",
            )
            .bind(stored.id)
            .bind(post.said.updated)
            .bind(post.said.sent)
            .execute(&mut **tx)
            .await?;
            return Ok(Taken::Poll);
        }
        before.push((stored.images, stored.media));
    }
    // A post is its author's: an edit under another author's name changes nothing.
    let taken: Option<Uuid> = if edit {
        sqlx::query_scalar(
            "UPDATE note_remote_notes SET url = $3, text = $4, body = $5, content_warning = $6, content_warning_text = $7,
                    language = $8, has_media = $9, edited_at = $10, images = $12, media = $13, poll_elsewhere = $14,
                    said_updated_at = COALESCE($15, said_updated_at), said_sent_at = COALESCE($16, said_sent_at)
             WHERE uri = $1 AND author_id = $2 AND removed_at IS NULL RETURNING id",
        )
    } else {
        sqlx::query_scalar(
            "INSERT INTO note_remote_notes (uri, author_id, url, text, body, content_warning, content_warning_text,
                                            language, has_media, edited_at, published_at, images, media, poll_elsewhere,
                                            said_updated_at, said_sent_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
             ON CONFLICT (author_id, uri) DO NOTHING RETURNING id",
        )
    }
    .bind(&post.uri)
    .bind(author_id)
    .bind(&post.url)
    .bind(&post.text)
    .bind(body)
    .bind(warned)
    .bind(warning)
    .bind(&post.language)
    .bind(post.has_media)
    .bind(post.edited_at)
    .bind(post.published_at)
    .bind(to_json(&post.images)?)
    .bind(to_json(&post.media)?)
    .bind(elsewhere)
    .bind(post.said.updated)
    .bind(post.said.sent)
    .fetch_optional(&mut **tx)
    .await?;
    let Some(note_id) = taken else { return Ok(Taken::Nothing) };
    remote_polls::store(tx, note_id, &post.poll).await?;
    let now = shown(&post.images, &post.media);
    let mut dropped = stored(&before);
    dropped.retain(|file| !now.contains(file));
    files::let_go(tx, &dropped).await?;
    files::take(tx, &now).await?;
    Ok(Taken::Post)
}

/// A post as it was before an edit, and whether the edit says the `same`.
#[derive(sqlx::FromRow)]
struct StoredPost {
    id: Uuid,
    images: sqlx::types::Json<Vec<RemoteImage>>,
    media: sqlx::types::Json<Vec<RemoteMedia>>,
    said_updated_at: Option<Time>,
    said_sent_at: Option<Time>,
    same: bool,
}

impl StoredPost {
    fn said(&self) -> Said {
        Said { updated: self.said_updated_at, sent: self.said_sent_at }
    }
}

/// What accounts on other servers did to a note of ours, as the federation
/// domain counts it now (likes, boosts, replies); shown added to the note's
/// own counters. Setting the count (not adding to it) gives the same result
/// however often or late it comes.
pub async fn set_counts(tx: &mut PgConnection, note_id: Uuid, likes: i64, boosts: i64, replies: i64) -> AppResult<()> {
    sqlx::query(
        "UPDATE notes SET remote_like_count = $2, remote_renote_count = $3, remote_reply_count = $4 WHERE id = $1",
    )
    .bind(note_id)
    .bind(likes.max(0))
    .bind(boosts.max(0))
    .bind(replies.max(0))
    .execute(&mut *tx)
    .await?;
    Ok(())
}

/// Likes, boosts and replies from other servers.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct RemoteCounts {
    pub likes: i64,
    pub boosts: i64,
    pub replies: i64,
}

/// What of the numbers [`set_counts`] stored does not count any more, by note.
pub(crate) type Leaving = HashMap<Uuid, RemoteCounts>;

/// Which of them are of a server that staff suspended and whose part is not taken out of the stored numbers yet: the
/// federation domain knows who did what.
#[async_trait]
pub trait LeavingCounts: Send + Sync + 'static {
    async fn leaving(&self, conn: &mut PgConnection, note_ids: &[Uuid]) -> AppResult<HashMap<Uuid, RemoteCounts>>;
}

/// Until the server connects the federation domain.
pub(crate) struct NoneLeaving;

#[async_trait]
impl LeavingCounts for NoneLeaving {
    async fn leaving(&self, _: &mut PgConnection, _: &[Uuid]) -> AppResult<HashMap<Uuid, RemoteCounts>> {
        Ok(HashMap::new())
    }
}

/// Where a post from another server comes from: its author's actor and
/// its object ID; `None` for a note of this server or one that is gone.
pub async fn origin(core: &Core, note_id: Uuid) -> AppResult<Option<(String, String)>> {
    Ok(sqlx::query_as(
        "SELECT a.actor_uri, n.uri FROM note_remote_notes n JOIN note_remote_open_authors a ON a.id = n.author_id
         WHERE n.id = $1 AND n.removed_at IS NULL",
    )
    .bind(note_id)
    .fetch_optional(&core.db)
    .await?)
}

/// Whether `text` holds one of `user_id`'s muted words (a reply or mention
/// from another server is not announced to them then).
pub async fn mutes_words(core: &Core, user_id: Uuid, text: &str) -> AppResult<bool> {
    let viewer = crate::visibility::Viewer::load(core, Some(user_id)).await?;
    Ok(TimelineFilter::load(core, &viewer).await?.mutes_text("", text))
}

/// The author deleted the post. Whether there was one.
pub async fn delete(tx: &mut PgConnection, actor_uri: &str, uri: &str) -> AppResult<bool> {
    let deleted: Vec<StoredFiles> = sqlx::query_as(
        "DELETE FROM note_remote_notes n USING note_remote_authors a
         WHERE n.author_id = a.id AND a.actor_uri = $1 AND n.uri = $2 RETURNING n.images, n.media",
    )
    .bind(actor_uri)
    .bind(uri)
    .fetch_all(&mut *tx)
    .await?;
    files::let_go(tx, &stored(&deleted)).await?;
    Ok(!deleted.is_empty())
}

/// A post as one timeline row.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct RemoteRow {
    pub id: Uuid,
    pub url: String,
    pub text: String,
    pub body: serde_json::Value,
    pub content_warning: bool,
    pub content_warning_text: String,
    pub language: String,
    pub has_media: bool,
    pub images: serde_json::Value,
    pub media: serde_json::Value,
    pub poll_elsewhere: bool,
    pub published_at: Time,
    pub edited_at: Option<Time>,
    pub actor_uri: String,
    pub address: String,
    pub display_name: String,
    pub avatar_url: String,
    pub emojis: serde_json::Value,
}

const REMOTE_COLUMNS: &str = "n.id, n.url, n.text, n.body, n.content_warning, n.content_warning_text, n.language, \
     n.has_media, n.images, n.media, n.poll_elsewhere, n.published_at, n.edited_at, a.actor_uri, a.address, a.display_name, a.avatar_url, \
     a.emojis";

impl RemoteRow {
    /// The post in one line, as a note from here ([`named`]).
    pub(crate) fn title(&self) -> String {
        let warning = self.content_warning.then_some(self.content_warning_text.as_str());
        named(warning, TITLE_CHARS, || self.words(TITLE_CHARS)).ja
    }

    /// What the post says, whatever warning is over it: for a report.
    pub(crate) fn words(&self, max_chars: usize) -> Localized {
        let line = excerpt(&self.text, max_chars);
        if line.is_empty() { Localized::new("ノート", "Note") } else { Localized::same(line) }
    }

    /// The post as a note for clients; its pictures and its author's
    /// avatar from this server, its videos and recordings streamed by it. Its poll is
    /// [`Notes::remote_notes`]'s to add.
    pub(crate) fn to_note(&self, core: &Core) -> Note {
        let images: Vec<RemoteImage> = serde_json::from_value(self.images.clone()).unwrap_or_default();
        let media: Vec<RemoteMedia> = serde_json::from_value(self.media.clone()).unwrap_or_default();
        Note {
            id: self.id.to_string(),
            author: UserSummary {
                handle: self.address.trim_start_matches('@').to_owned(),
                display_name: self.display_name.clone(),
                avatar: proxied(core, &self.avatar_url, Kind::Icon).into(),
                ..Default::default()
            }
            .into(),
            text: self.text.clone(),
            body: proxied_emojis(core, serde_json::from_value::<RichText>(self.body.clone()).unwrap_or_default())
                .into(),
            visibility: Visibility::VISIBILITY_PUBLIC.into(),
            content_warning: self.content_warning,
            content_warning_text: self.content_warning_text.clone(),
            language: self.language.clone(),
            created_at: ts(self.published_at),
            edited_at: opt_ts(self.edited_at),
            remote: RemoteOrigin {
                actor_url: self.actor_uri.clone(),
                address: self.address.clone(),
                url: self.url.clone(),
                has_media: self.has_media,
                poll_elsewhere: self.poll_elsewhere,
                author_emojis: serde_json::from_value::<Vec<RemoteEmoji>>(self.emojis.clone())
                    .unwrap_or_default()
                    .iter()
                    .map(|emoji| emoji.to_proto(core))
                    .collect(),
                images: images
                    .iter()
                    .filter_map(|image| {
                        let mut shown = proxied(core, &image.url, Kind::Image)?;
                        shown.width = image.width as i32;
                        shown.height = image.height as i32;
                        Some(ProtoRemoteImage { image: shown.into(), alt: image.alt.clone(), ..Default::default() })
                    })
                    .collect(),
                media: media.iter().filter_map(|item| item.to_proto(core)).collect(),
                ..Default::default()
            }
            .into(),
            ..Default::default()
        }
    }
}

impl Notes {
    /// What [`NoteRow::counters`] leaves out of the numbers of `notes`. Nothing is asked for those nobody elsewhere did
    /// anything to.
    pub(crate) async fn leaving(
        &self,
        conn: &mut PgConnection,
        notes: impl IntoIterator<Item = &NoteRow>,
    ) -> AppResult<Leaving> {
        let elsewhere = |note: &NoteRow| note.remote_like_count + note.remote_renote_count + note.remote_reply_count;
        let note_ids: Vec<Uuid> = notes.into_iter().filter(|note| elsewhere(note) > 0).map(|note| note.id).collect();
        if note_ids.is_empty() {
            return Ok(Leaving::new());
        }
        self.leaving_counts().leaving(conn, &note_ids).await
    }

    /// The posts of the authors `user_id` reads, newest first: up to
    /// `limit` older than `before`.
    pub(crate) async fn remote_page(
        &self,
        user_id: Uuid,
        before: Option<Uuid>,
        limit: i64,
    ) -> AppResult<Vec<RemoteRow>> {
        let sql = format!(
            "SELECT {REMOTE_COLUMNS} FROM note_remote_notes n JOIN note_remote_open_authors a ON a.id = n.author_id
             WHERE n.author_id IN (SELECT author_id FROM note_remote_readers WHERE user_id = $1)
               AND NOT a.suspended AND n.removed_at IS NULL AND ($2::uuid IS NULL OR n.id < $2)
             ORDER BY n.id DESC LIMIT $3"
        );
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(sql))
            .bind(user_id)
            .bind(before)
            .bind(limit)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// A post `viewer` may see: one of an author they read
    /// (`for_report`: any post that was not taken down — they are public on
    /// their server).
    pub(crate) async fn find_remote(
        &self,
        viewer: Option<Uuid>,
        id: Uuid,
        for_report: bool,
    ) -> AppResult<Option<RemoteRow>> {
        Ok(self.find_remotes(viewer, &[id], for_report).await?.pop())
    }

    /// [`Self::find_remote`] for many.
    pub(crate) async fn find_remotes(
        &self,
        viewer: Option<Uuid>,
        ids: &[Uuid],
        for_report: bool,
    ) -> AppResult<Vec<RemoteRow>> {
        let Some(viewer) = viewer.filter(|_| !ids.is_empty()) else { return Ok(Vec::new()) };
        let sql = format!(
            "SELECT {REMOTE_COLUMNS} FROM note_remote_notes n JOIN note_remote_open_authors a ON a.id = n.author_id
             WHERE n.id = ANY($1) AND n.removed_at IS NULL
               AND ($3 OR (NOT a.suspended AND EXISTS (
                   SELECT 1 FROM note_remote_readers r WHERE r.author_id = n.author_id AND r.user_id = $2)))"
        );
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(sql))
            .bind(ids)
            .bind(viewer)
            .bind(for_report)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// A moderator took the post down: it is hidden from everyone, its
    /// texts are emptied, its files go, and it is never taken again. Whether there was one.
    pub(crate) async fn remove_remote(&self, id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let removed: Vec<StoredFiles> = sqlx::query_as(
            "UPDATE note_remote_notes n
             SET removed_at = now(), text = '', body = '{}', content_warning_text = '', images = '[]', media = '[]'
             FROM (SELECT id, images, media FROM note_remote_notes WHERE id = $1 AND removed_at IS NULL FOR UPDATE) was
             WHERE n.id = was.id RETURNING was.images, was.media",
        )
        .bind(id)
        .fetch_all(&mut *tx)
        .await?;
        if !removed.is_empty() {
            remote_polls::store(&mut tx, id, &Polled::Nothing).await?;
        }
        files::let_go(&mut tx, &stored(&removed)).await?;
        tx.commit().await?;
        Ok(!removed.is_empty())
    }

    /// Drops the posts that arrived more than `remote_retention_days` ago,
    /// a batch at a time; how many. Taken-down posts stay (emptied) while
    /// their author does, so they are never taken again.
    pub async fn purge_remote(&self) -> AppResult<u64> {
        let mut purged = 0;
        loop {
            let mut tx = self.core.db.begin().await?;
            let gone: Vec<StoredFiles> = sqlx::query_as(
                "DELETE FROM note_remote_notes WHERE id IN (
                     SELECT id FROM note_remote_notes
                     WHERE removed_at IS NULL AND created_at < now() - make_interval(days => $1::int)
                     LIMIT $2) RETURNING images, media",
            )
            .bind(self.cfg.remote_retention_days.min(i32::MAX as i64))
            .bind(PURGE_BATCH)
            .fetch_all(&mut *tx)
            .await?;
            files::let_go(&mut tx, &stored(&gone)).await?;
            tx.commit().await?;
            let done = gone.len() as u64;
            purged += done;
            if done < PURGE_BATCH as u64 {
                return Ok(purged);
            }
        }
    }

    /// `identity.user.deleted`: the account reads nobody elsewhere any more.
    pub(crate) async fn forget_remote_reader(&self, user_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        remove_reader(&mut tx, user_id, None).await?;
        tx.commit().await?;
        Ok(())
    }
}

/// Keeps the posts the viewer's muted words do not hide.
pub(crate) fn unmuted(filter: &TimelineFilter, rows: Vec<RemoteRow>) -> Vec<RemoteRow> {
    rows.into_iter().filter(|row| !filter.mutes_text(&row.content_warning_text, &row.text)).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn paragraphs_become_the_text_tree() {
        let body = rich_text(&[
            vec![
                RemoteInline::Text("見て\n".into()),
                RemoteInline::Link { url: "https://a.example/".into(), label: "https://a.example/".into() },
            ],
            vec![RemoteInline::Link { url: "https://b.example/x".into(), label: "#tag".into() }],
        ]);
        assert_eq!(body.blocks.len(), 2);
        let Some(Block::Paragraph(first)) = &body.blocks[0].block else { panic!("a paragraph") };
        let Some(Inline::Link(bare)) = &first.inlines[1].inline else { panic!("a link") };
        // A label that is the URL itself is a bare link.
        assert!(bare.label.is_empty());
        let Some(Block::Paragraph(second)) = &body.blocks[1].block else { panic!("a paragraph") };
        let Some(Inline::Link(labelled)) = &second.inlines[0].inline else { panic!("a link") };
        assert_eq!(labelled.label.len(), 1);
    }
}
