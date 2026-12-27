//! The ActivityPub documents this server publishes and sends: where they
//! live ([`Urls`]) and what they say. Pure functions, no I/O.
//!
//! Everything lives under `<public url>/ap/`, next to WebFinger at
//! `<public url>/.well-known/webfinger`; actors are named by the account's
//! actor ID — never its account ID, which no other server learns — so a new
//! handle keeps the followers. Functions that take an `actor` take that ID.
//!
//! What an actor shows is what someone signed out sees of the profile: handle,
//! name, avatar, header, bio, links and the day it was made. A note carries its
//! text ([`crate::rich_text`]) with its hashtags and mentions, its pictures and
//! videos, content warning, language, its poll and the note it answers. A stamp, a
//! place or a quoted note is not sent.
use std::collections::HashMap;

use maud::html;
use serde_json::{Value, json};
use tokuly_core::{links, prelude::*};
use webfinger_rs::{Link, Rel, WebFingerResponse};

use crate::{
    notes::{PublicFile, PublicNote},
    polls,
    remote::{authority, authority_named},
    rich_text,
};

pub const ACTIVITY_STREAMS: &str = "https://www.w3.org/ns/activitystreams";
pub const SECURITY: &str = "https://w3id.org/security/v1";
pub const PUBLIC: &str = "https://www.w3.org/ns/activitystreams#Public";
/// The terms Mastodon defined, and schema.org's it uses for profile fields.
const MASTODON: &str = "http://joinmastodon.org/ns#";
const SCHEMA: &str = "http://schema.org#";
/// The media type of every ActivityPub document.
pub const ACTIVITY_JSON: &str = "application/activity+json";
/// What requests for documents of other servers ask for.
pub const ACCEPT: &str =
    r#"application/activity+json, application/ld+json; profile="https://www.w3.org/ns/activitystreams""#;
/// Notes per outbox page.
pub const OUTBOX_PAGE: i64 = 20;

/// Where this server's documents live.
#[derive(Debug, Clone)]
pub struct Urls {
    base: String,
    /// The host (and port, if any) of the public URL: the part after `@` in addresses.
    host: String,
}

impl Urls {
    /// From the public URL of the web app (`TOKULY_PUBLIC_URL`).
    pub fn new(public_url: &str) -> Self {
        let base = public_url.trim_end_matches('/').to_owned();
        let host =
            url::Url::parse(&base).ok().and_then(|url| authority(&url)).unwrap_or_else(|| "localhost".to_owned());
        Self { base, host }
    }

    pub fn host(&self) -> &str {
        &self.host
    }

    /// Scheme and host of the public URL (`https://tokuly.example`): what
    /// requests to this server are made to.
    pub fn origin(&self) -> String {
        let scheme = if self.base.starts_with("https://") { "https" } else { "http" };
        format!("{scheme}://{}", self.host)
    }

    /// Whether a request's `Host` names this server (the default port may be spelled out).
    pub fn is_host(&self, host: &str) -> bool {
        let scheme = if self.base.starts_with("https://") { "https" } else { "http" };
        authority_named(scheme, host.trim()).as_deref() == Some(self.host())
    }

    pub fn actor(&self, actor: Uuid) -> String {
        format!("{}/ap/users/{actor}", self.base)
    }

    /// The ID of the account's key called `name`: a key that replaces another has a new one.
    pub fn key_id(&self, actor: Uuid, name: &str) -> String {
        format!("{}#{name}", self.actor(actor))
    }

    pub fn inbox(&self, actor: Uuid) -> String {
        format!("{}/inbox", self.actor(actor))
    }

    pub fn outbox(&self, actor: Uuid) -> String {
        format!("{}/outbox", self.actor(actor))
    }

    pub fn followers(&self, actor: Uuid) -> String {
        format!("{}/followers", self.actor(actor))
    }

    pub fn following(&self, actor: Uuid) -> String {
        format!("{}/following", self.actor(actor))
    }

    pub fn shared_inbox(&self) -> String {
        format!("{}/ap/inbox", self.base)
    }

    /// The NodeInfo 2.1 document.
    pub fn nodeinfo(&self) -> String {
        format!("{}/nodeinfo/2.1", self.base)
    }

    /// The server's own actor, which signs fetches.
    pub fn instance_actor(&self) -> String {
        format!("{}/ap/actor", self.base)
    }

    pub fn instance_key_id(&self) -> String {
        format!("{}#main-key", self.instance_actor())
    }

    /// A forwarded report; `token` tells reports apart without naming one.
    pub fn flag(&self, token: &str) -> String {
        format!("{}/ap/flags/{token}", self.base)
    }

    /// The object a publication of a note is.
    pub fn note(&self, Published { note_id, generation }: Published) -> String {
        match generation {
            1 => format!("{}/ap/notes/{note_id}", self.base),
            _ => format!("{}/ap/notes/{note_id}/{generation}", self.base),
        }
    }

    /// An activity of the account's (`kind-<suffix>`), e.g. a Create.
    pub fn activity(&self, actor: Uuid, kind: &str, suffix: impl std::fmt::Display) -> String {
        format!("{}/activities/{kind}-{suffix}", self.actor(actor))
    }

    /// The page of the notes with a hashtag (`tag` as the notes domain
    /// normalizes it).
    pub fn hashtag_page(&self, tag: &str) -> String {
        match url::Url::parse(&format!("{}/notes/tags/", self.base)) {
            Ok(mut page) => {
                if let Ok(mut path) = page.path_segments_mut() {
                    path.pop_if_empty().push(tag);
                }
                page.into()
            }
            Err(_) => self.base.clone(),
        }
    }

    /// The web pages people open.
    pub fn profile_page(&self, handle: &str) -> String {
        format!("{}/u/{handle}", self.base)
    }

    pub fn note_page(&self, note_id: Uuid) -> String {
        format!("{}/notes/{note_id}", self.base)
    }

    /// `@handle@host`.
    pub fn address(&self, handle: &str) -> String {
        format!("@{handle}@{}", self.host)
    }

    /// The actor ID an actor URL of this server names.
    pub fn actor_id(&self, url: &str) -> Option<Uuid> {
        url.strip_prefix(&format!("{}/ap/users/", self.base))?.parse().ok()
    }

    /// The handle whose profile page a URL of this server is.
    pub fn handle_of_page(&self, url: &url::Url) -> Option<String> {
        let mut path = url.path_segments()?;
        let handle = match (path.next()?, path.next(), path.next()) {
            ("u", Some(handle), None | Some("")) => handle,
            _ => return None,
        };
        (!handle.is_empty()).then(|| handle.to_owned())
    }

    /// The note a URL of this server names: one publication of it ([`Self::note`])
    /// or its page (`/notes/<id>`), as other servers may quote either.
    pub fn named_note(&self, url: &str) -> Option<NamedNote> {
        let path = url.strip_prefix(&self.base)?;
        if let Some(note_id) = path.strip_prefix("/notes/") {
            return Some(NamedNote { note_id: note_id.parse().ok()?, generation: None });
        }
        let named = Published::parse(path.strip_prefix("/ap/notes/")?)?;
        Some(NamedNote { note_id: named.note_id, generation: Some(named.generation) })
    }
}

/// One publication of a note, which is one object to other servers. A `Delete` is final for its object: Mastodon refuses
/// the ID from then on. So a note that is everyone's again after it was withdrawn is published as another object.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Published {
    pub note_id: Uuid,
    /// Which publication, from 1.
    pub generation: i32,
}

impl Published {
    /// The first publication: what a note that was never sent is known by, too.
    pub fn first(note_id: Uuid) -> Self {
        Self { note_id, generation: 1 }
    }

    /// `<note>`, or `<note>/<generation>` of a later one, as [`Urls::note`] writes it and in no other way.
    pub fn parse(path: &str) -> Option<Self> {
        let Some((note_id, generation)) = path.split_once('/') else { return Some(Self::first(path.parse().ok()?)) };
        let named = Self { note_id: note_id.parse().ok()?, generation: generation.parse().ok()? };
        (named.generation > 1 && named.generation.to_string() == generation).then_some(named)
    }

    /// What the IDs of the activities about it are made of.
    fn name(self) -> String {
        match self.generation {
            1 => self.note_id.to_string(),
            generation => format!("{}.{generation}", self.note_id),
        }
    }
}

/// A note of ours as another server names it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct NamedNote {
    pub note_id: Uuid,
    /// The publication. `None`: the note's page, which is of whichever there is.
    pub generation: Option<i32>,
}

/// An account here, as its actor shows it.
#[derive(Debug, Clone)]
pub struct LocalActor {
    /// The account.
    pub id: Uuid,
    /// What other servers know it by.
    pub actor_id: Uuid,
    pub handle: String,
    pub display_name: String,
    pub bot: bool,
    pub avatar_url: Option<String>,
    /// What its key is called ([`Urls::key_id`]).
    pub key_name: String,
    pub public_key_pem: String,
    /// It approves its followers: a `Follow` may wait for its owner.
    pub locked: bool,
    /// Suspended here: its actor says so, and shows nothing but its handle.
    pub suspended: bool,
    /// Where its owner moved to (`movedTo`).
    pub moved: Option<MovedTo>,
    /// The actors of the accounts its owner says are theirs too (`alsoKnownAs`).
    pub also_known_as: Vec<String>,
}

impl LocalActor {
    /// The actor it moved to.
    pub(crate) fn moved_to(&self) -> Option<&str> {
        self.moved.as_ref().map(|moved| moved.uri.as_str())
    }
}

/// The actor an account moved to, and since when.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MovedTo {
    pub uri: String,
    pub at: Time,
}

/// What the profile page shows someone signed out, beyond name and avatar;
/// an account they may not find has none.
#[derive(Debug, Clone)]
pub struct Face {
    pub bio: String,
    pub header_url: Option<String>,
    /// Title and address.
    pub links: Vec<(String, String)>,
    pub joined_at: Time,
}

/// `@context` of a document that holds an actor.
fn actor_context() -> Value {
    json!([ACTIVITY_STREAMS, SECURITY, {
        "manuallyApprovesFollowers": "as:manuallyApprovesFollowers",
        "movedTo": { "@id": "as:movedTo", "@type": "@id" },
        "alsoKnownAs": { "@id": "as:alsoKnownAs", "@type": "@id" },
        "toot": MASTODON,
        "discoverable": "toot:discoverable",
        "indexable": "toot:indexable",
        "suspended": "toot:suspended",
        "schema": SCHEMA,
        "PropertyValue": "schema:PropertyValue",
        "value": "schema:value",
    }])
}

/// `@context` of a document that holds a note.
fn note_context() -> Value {
    json!([ACTIVITY_STREAMS, {
        "Hashtag": "as:Hashtag",
        "sensitive": "as:sensitive",
        "toot": MASTODON,
        "votersCount": "toot:votersCount",
    }])
}

/// The media type of one of this server's own pictures, by its name: they are
/// all kept as WebP. An avatar can be a picture of another kind.
fn picture(url: &str) -> Value {
    let mut picture = json!({ "type": "Image", "url": url });
    if url.split(['?', '#']).next().is_some_and(|path| path.ends_with(".webp")) {
        picture["mediaType"] = json!("image/webp");
    }
    picture
}

pub fn actor(urls: &Urls, account: &LocalActor, face: Option<&Face>) -> Value {
    let actor = account.actor_id;
    let id = urls.actor(actor);
    let mut actor = json!({
        "@context": actor_context(),
        "id": id,
        "type": if account.bot { "Service" } else { "Person" },
        "preferredUsername": account.handle,
        "name": account.display_name,
        "summary": "",
        "url": urls.profile_page(&account.handle),
        "inbox": urls.inbox(actor),
        "outbox": urls.outbox(actor),
        "followers": urls.followers(actor),
        "following": urls.following(actor),
        "endpoints": { "sharedInbox": urls.shared_inbox() },
        "manuallyApprovesFollowers": account.locked,
        // Not in other servers' directories and searches: following is by address.
        "discoverable": false,
        "indexable": false,
        "publicKey": { "id": urls.key_id(actor, &account.key_name), "owner": id, "publicKeyPem": account.public_key_pem },
    });
    if account.suspended {
        // As Mastodon says it: hidden until it says so no longer. The address and
        // the key stay, for what is still to be told of it.
        actor["suspended"] = json!(true);
        actor["name"] = json!(account.handle);
        return actor;
    }
    if let Some(moved) = &account.moved {
        actor["movedTo"] = json!(moved.uri);
    }
    if !account.also_known_as.is_empty() {
        actor["alsoKnownAs"] = json!(account.also_known_as);
    }
    if let Some(url) = &account.avatar_url {
        actor["icon"] = picture(url);
    }
    if let Some(face) = face {
        if !face.bio.is_empty() {
            actor["summary"] = json!(content_html(&face.bio));
        }
        if let Some(url) = &face.header_url {
            actor["image"] = picture(url);
        }
        // The day, as Mastodon shows it; the hour is nobody's business.
        actor["published"] = json!(face.joined_at.format("%Y-%m-%dT00:00:00Z").to_string());
        actor["attachment"] = face
            .links
            .iter()
            .filter_map(|(title, url)| {
                let value = rich_text::web_link(url, "me nofollow noopener noreferrer", &rich_text::lines(url))?;
                Some(json!({ "type": "PropertyValue", "name": title, "value": value.into_string() }))
            })
            .collect();
    }
    actor
}

/// A report forwarded to another server (`Flag`, as Mastodon and Misskey
/// send and take them): by this server, never by the account that
/// reported; `objects` the account reported and its posts, `comment` what
/// the reporter wrote (may be empty).
pub fn flag(urls: &Urls, token: &str, objects: &[String], comment: &str) -> Value {
    json!({
        "@context": ACTIVITY_STREAMS,
        "id": urls.flag(token),
        "type": "Flag",
        "actor": urls.instance_actor(),
        "content": comment,
        "object": objects,
    })
}

/// The server's actor: an Application that only signs fetches and reports.
pub fn instance_actor(urls: &Urls, public_key_pem: &str) -> Value {
    let id = urls.instance_actor();
    json!({
        "@context": [ACTIVITY_STREAMS, SECURITY],
        "id": id,
        "type": "Application",
        "preferredUsername": urls.host(),
        "inbox": urls.shared_inbox(),
        "manuallyApprovesFollowers": true,
        "publicKey": { "id": urls.instance_key_id(), "owner": id, "publicKeyPem": public_key_pem },
    })
}

/// The WebFinger answer (RFC 7033) for an account: its actor and profile
/// page, only the relations asked for (`rels`, §4.3) when some are.
pub fn webfinger(urls: &Urls, handle: &str, actor: Uuid, rels: &[Rel]) -> WebFingerResponse {
    finger(urls, handle, &urls.actor(actor), Some(&urls.profile_page(handle)), rels)
}

/// The WebFinger answer for the server's own actor, named like the host as Mastodon's is.
/// Mastodon asks for it before it believes a signature of the actor's.
pub fn instance_webfinger(urls: &Urls, rels: &[Rel]) -> WebFingerResponse {
    finger(urls, urls.host(), &urls.instance_actor(), None, rels)
}

fn finger(urls: &Urls, name: &str, actor: &str, profile: Option<&str>, rels: &[Rel]) -> WebFingerResponse {
    let mut answer = WebFingerResponse::builder(format!("acct:{name}@{}", urls.host()))
        .alias(actor)
        .link(Link::builder("self").r#type(ACTIVITY_JSON).href(actor));
    if let Some(profile) = profile {
        answer = answer
            .alias(profile)
            .link(Link::builder("http://webfinger.net/rel/profile-page").r#type("text/html").href(profile));
    }
    let mut answer = answer.build();
    if !rels.is_empty() {
        answer.links.retain(|link| rels.contains(&link.rel));
    }
    answer
}

pub(crate) fn rfc3339(time: Time) -> String {
    time.to_rfc3339_opts(chrono::SecondsFormat::Secs, true)
}

/// What a note names that other servers know: accounts, by how its text names them, and the note it answers.
#[derive(Debug, Clone, Default)]
pub struct Mentioned {
    /// The publication of the note it answers. `None`: that one was never sent, or it answers none.
    pub answers: Option<Published>,
    /// Accounts here that federate, by their account ID.
    pub local: HashMap<Uuid, Named>,
    /// Accounts elsewhere, by their address as [`address_key`] writes it.
    pub remote: HashMap<String, Named>,
}

/// An account a note names, as its `Mention` says it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Named {
    /// Its actor.
    pub actor: String,
    /// Its profile page.
    pub page: String,
    /// `@name@host`.
    pub address: String,
}

/// A note of `actor`'s as other servers store it, in its `generation`-th publication. Always public, cc the
/// followers and everyone it names. `url` is the note's one page, whichever publication it is.
pub(crate) fn note_object(
    urls: &Urls,
    actor: Uuid,
    note: &PublicNote,
    mentioned: &Mentioned,
    generation: i32,
) -> Value {
    let page = urls.note_page(note.id);
    let mut written = rich_text::html(urls, &note.body, mentioned);
    let attachments: Vec<Value> = note
        .media
        .iter()
        .filter_map(|item| {
            let (url, media_type) = match &item.file {
                PublicFile::Picture(url) => (url, "image/webp"),
                PublicFile::Video(url) => (url, "video/mp4"),
                PublicFile::BeingMade | PublicFile::None => return None,
            };
            let mut document = json!({ "type": "Document", "mediaType": media_type, "url": url });
            if !item.alt.is_empty() {
                document["name"] = json!(item.alt);
            }
            if item.width > 0 && item.height > 0 {
                document["width"] = json!(item.width);
                document["height"] = json!(item.height);
            }
            if item.sensitive {
                document["sensitive"] = json!(true);
            }
            Some(document)
        })
        .collect();
    // What is not sent is a link to the note here.
    let is_empty = written.html.is_empty() && attachments.is_empty();
    if note.has_more || attachments.len() < note.media.len() || is_empty {
        let link = rich_text::web_link(&page, rich_text::REL, &rich_text::lines(&page));
        written.html.push_str(&html! { p { @if let Some(link) = link { (link) } } }.into_string());
    }
    let mut tags: Vec<Value> = Vec::new();
    let mut cc = vec![urls.followers(actor)];
    for named in written.mentions {
        tags.push(json!({ "type": "Mention", "href": named.actor, "name": named.address }));
        cc.push(named.actor);
    }
    for tag in written.hashtags {
        tags.push(json!({ "type": "Hashtag", "href": urls.hashtag_page(&tag), "name": format!("#{tag}") }));
    }
    let html = written.html;
    let mut object = json!({
        "id": urls.note(Published { note_id: note.id, generation }),
        "type": "Note",
        "attributedTo": urls.actor(actor),
        "content": html,
        "published": rfc3339(note.created_at),
        "url": page,
        "to": [PUBLIC],
        "cc": cc,
        "sensitive": note.content_warning.is_some() || note.media.iter().any(|item| item.sensitive),
        "summary": note.content_warning.as_deref().filter(|line| !line.is_empty()),
        "inReplyTo": note.reply_to_id.map(|id| urls.note(mentioned.answers.unwrap_or(Published::first(id)))),
        "attachment": attachments,
        "tag": tags,
    });
    if !note.language.is_empty() {
        object["contentMap"] = json!({ note.language.clone(): html });
    }
    if let Some(edited) = note.edited_at {
        object["updated"] = json!(rfc3339(edited));
    }
    if let Some(poll) = &note.poll {
        polls::describe(poll, &mut object);
    }
    object
}

/// The document at a note's own address.
pub fn note(urls: &Urls, actor: Uuid, note: &PublicNote, mentioned: &Mentioned, generation: i32) -> Value {
    let mut document = note_object(urls, actor, note, mentioned, generation);
    document["@context"] = note_context();
    document
}

/// An activity that carries a note: addressed like it.
fn note_activity(urls: &Urls, id: String, kind: &str, actor: Uuid, note: Value) -> Value {
    let cc = note["cc"].clone();
    let mut activity = activity(urls, id, kind, actor, note);
    activity["@context"] = note_context();
    activity["cc"] = cc;
    activity
}

fn activity(urls: &Urls, id: String, kind: &str, actor: Uuid, object: Value) -> Value {
    json!({
        "@context": ACTIVITY_STREAMS,
        "id": id,
        "type": kind,
        "actor": urls.actor(actor),
        "to": [PUBLIC],
        "cc": [urls.followers(actor)],
        "object": object,
    })
}

/// `Create(Note)`, the `generation`-th publication of the note.
pub fn create(urls: &Urls, actor: Uuid, public: &PublicNote, mentioned: &Mentioned, generation: i32) -> Value {
    let mut create = note_activity(
        urls,
        urls.activity(actor, "create", Published { note_id: public.id, generation }.name()),
        "Create",
        actor,
        note_object(urls, actor, public, mentioned, generation),
    );
    create["published"] = json!(rfc3339(public.created_at));
    create
}

/// `Update(Note)` of the `generation`-th publication after an edit (`stamp` tells edits apart).
pub fn update(
    urls: &Urls,
    actor: Uuid,
    public: &PublicNote,
    mentioned: &Mentioned,
    generation: i32,
    stamp: impl std::fmt::Display,
) -> Value {
    note_activity(
        urls,
        urls.activity(actor, &format!("update-{}", Published { note_id: public.id, generation }.name()), stamp),
        "Update",
        actor,
        note_object(urls, actor, public, mentioned, generation),
    )
}

pub fn tombstone(urls: &Urls, gone: Published) -> Value {
    json!({ "@context": ACTIVITY_STREAMS, "id": urls.note(gone), "type": "Tombstone" })
}

/// `Delete(Tombstone)`, withdrawing a publication of a note. Each is its own activity (`suffix`): one that a server did not
/// take is followed by another.
pub fn delete(urls: &Urls, actor: Uuid, gone: Published, suffix: Uuid) -> Value {
    activity(
        urls,
        urls.activity(actor, &format!("delete-{}", gone.name()), suffix),
        "Delete",
        actor,
        json!({ "id": urls.note(gone), "type": "Tombstone" }),
    )
}

/// The `Follow` someone on another server sent, as Accept and Reject quote it.
pub fn follow(urls: &Urls, follow_id: &str, follower: &str, actor: Uuid) -> Value {
    json!({ "id": follow_id, "type": "Follow", "actor": follower, "object": urls.actor(actor) })
}

/// `Accept(Follow)` or `Reject(Follow)` (`kind`), addressed to the follower only.
pub fn answer(urls: &Urls, kind: &str, actor: Uuid, follow_id: &str, follower: &str, suffix: Uuid) -> Value {
    json!({
        "@context": ACTIVITY_STREAMS,
        "id": urls.activity(actor, &kind.to_ascii_lowercase(), suffix),
        "type": kind,
        "actor": urls.actor(actor),
        "to": [follower],
        "object": follow(urls, follow_id, follower, actor),
    })
}

/// A vote of `actor`'s in the poll `question` of `author` elsewhere (FEP-9967): a `Note` with the `name` of a
/// choice, addressed to the author alone. Named as Mastodon and Misskey name theirs, which nobody can fetch; the
/// `nth` choice of the vote `vote_id`, which [`vote_id`] reads back.
pub fn vote(urls: &Urls, actor: Uuid, vote_id: Uuid, nth: usize, author: &str, question: &str, name: &str) -> Value {
    let id = format!("{}#votes/{vote_id}/{nth}", urls.actor(actor));
    json!({
        "@context": ACTIVITY_STREAMS,
        "id": format!("{id}/activity"),
        "type": "Create",
        "actor": urls.actor(actor),
        "to": [author],
        "object": {
            "id": id,
            "type": "Note",
            "attributedTo": urls.actor(actor),
            "to": [author],
            "inReplyTo": question,
            "name": name,
        },
    })
}

/// The vote that a `Create` made by [`vote`] is of.
pub fn vote_id(activity: &Value) -> Option<Uuid> {
    let (_, vote) = activity["object"]["id"].as_str()?.split_once("#votes/")?;
    vote.split_once('/')?.0.parse().ok()
}

/// The `Follow` of an account elsewhere (`target`) that `actor` sends.
pub fn follow_out(urls: &Urls, actor: Uuid, follow_id: &str, target: &str) -> Value {
    json!({
        "@context": ACTIVITY_STREAMS,
        "id": follow_id,
        "type": "Follow",
        "actor": urls.actor(actor),
        "object": target,
    })
}

/// The ID of a new `Follow` of `actor`'s.
pub fn new_follow_id(urls: &Urls, actor: Uuid) -> String {
    urls.activity(actor, "follow", new_id())
}

/// `Undo(Follow)`: `actor` stops following `target`.
pub fn undo_follow(urls: &Urls, actor: Uuid, follow_id: &str, target: &str, suffix: Uuid) -> Value {
    json!({
        "@context": ACTIVITY_STREAMS,
        "id": urls.activity(actor, "undo-follow", suffix),
        "type": "Undo",
        "actor": urls.actor(actor),
        "to": [target],
        "object": { "id": follow_id, "type": "Follow", "actor": urls.actor(actor), "object": target },
    })
}

/// `Update(Person)`: the actor changed (its profile, a new key).
/// `person` is its [`actor`] document.
pub fn update_actor(urls: &Urls, id: Uuid, mut person: Value, suffix: Uuid) -> Value {
    // Said once, for the whole document.
    let context = person.as_object_mut().and_then(|person| person.remove("@context"));
    let mut update = activity(urls, urls.activity(id, "update-actor", suffix), "Update", id, person);
    update["@context"] = context.unwrap_or_else(actor_context);
    update
}

/// `Move` of the account to the one at `target` (FEP-7628), told to its followers.
pub fn move_actor(urls: &Urls, actor: Uuid, target: &str, move_id: Uuid) -> Value {
    let mut moving = activity(urls, urls.activity(actor, "move", move_id), "Move", actor, json!(urls.actor(actor)));
    moving["target"] = json!(target);
    moving
}

/// `Delete(Person)`: the account left the fediverse, with its notes.
pub fn delete_actor(urls: &Urls, actor: Uuid, suffix: Uuid) -> Value {
    activity(urls, urls.activity(actor, "delete-actor", suffix), "Delete", actor, json!(urls.actor(actor)))
}

pub fn outbox(urls: &Urls, actor: Uuid, total: i64) -> Value {
    let id = urls.outbox(actor);
    json!({
        "@context": ACTIVITY_STREAMS,
        "id": id,
        "type": "OrderedCollection",
        "totalItems": total,
        "first": format!("{id}?page=true"),
    })
}

/// A page of the outbox: `Create(Note)` for each note, newest first.
pub fn outbox_page(
    urls: &Urls,
    actor: Uuid,
    page_id: &str,
    notes: &[(PublicNote, Mentioned, i32)],
    next: Option<Uuid>,
) -> Value {
    let outbox = urls.outbox(actor);
    let mut page = json!({
        "@context": note_context(),
        "id": page_id,
        "type": "OrderedCollectionPage",
        "partOf": outbox,
        "orderedItems": notes.iter().map(|(note, mentioned, generation)| {
            let mut create = create(urls, actor, note, mentioned, *generation);
            // The page's own covers them.
            create.as_object_mut().and_then(|create| create.remove("@context"));
            create
        }).collect::<Vec<_>>(),
    });
    if let Some(before) = next {
        page["next"] = json!(format!("{outbox}?page=true&before={before}"));
    }
    page
}

/// A collection that says how many it has, not who (followers, following).
pub fn counted_collection(id: String, total: i64) -> Value {
    json!({ "@context": ACTIVITY_STREAMS, "id": id, "type": "OrderedCollection", "totalItems": total, "orderedItems": [] })
}

/// Plain text (a bio) as the HTML other servers show: escaped, one paragraph,
/// line breaks kept, `http(s)` links made links.
pub fn content_html(text: &str) -> String {
    let mut parts = Vec::new();
    let mut written = 0;
    for link in links::http_links(text) {
        let address = &text[link.clone()];
        let Some(html) = rich_text::web_link(address, rich_text::REL, &rich_text::lines(address)) else { continue };
        parts.push(rich_text::lines(&text[written..link.start]));
        parts.push(html);
        written = link.end;
    }
    html! { p { @for part in parts { (part) } (rich_text::lines(&text[written..])) } }.into_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn urls_hang_off_the_public_url() {
        let urls = Urls::new("https://tokuly.example/");
        let id = Uuid::nil();
        assert_eq!(urls.actor(id), "https://tokuly.example/ap/users/00000000-0000-0000-0000-000000000000");
        assert_eq!(urls.address("yui"), "@yui@tokuly.example");
        assert_eq!(urls.actor_id(&urls.actor(id)), Some(id));
        assert_eq!(urls.actor_id("https://elsewhere.example/ap/users/00000000-0000-0000-0000-000000000000"), None);
        let first = "https://tokuly.example/ap/notes/00000000-0000-0000-0000-000000000000";
        for (generation, address) in [(1, first.to_owned()), (2, format!("{first}/2")), (31, format!("{first}/31"))] {
            assert_eq!(urls.note(Published { note_id: id, generation }), address);
            assert_eq!(urls.named_note(&address), Some(NamedNote { note_id: id, generation: Some(generation) }));
        }
        assert_eq!(urls.named_note(&urls.note_page(id)), Some(NamedNote { note_id: id, generation: None }));
        for other in ["/1", "/0", "/-2", "/02", "/+2", "/2/", "/", "/2/3", "/99999999999"] {
            assert_eq!(urls.named_note(&format!("{first}{other}")), None, "{other}");
        }
        assert_eq!(urls.named_note("https://elsewhere.example/ap/notes/00000000-0000-0000-0000-000000000000"), None);
        assert_eq!(Urls::new("http://localhost:8080").address("yui"), "@yui@localhost:8080");
        assert!(urls.is_host("Tokuly.example") && urls.is_host("tokuly.example:443"));
        assert!(!urls.is_host("elsewhere.example") && !urls.is_host("tokuly.example:8443"));
        assert!(!urls.is_host("m.example@tokuly.example") && !urls.is_host("tokuly.example/m.example"));
    }

    #[test]
    fn text_becomes_safe_html() {
        assert_eq!(
            content_html("今日は<b>晴れ</b> & \"暑い\"\n2行目"),
            "<p>今日は&lt;b&gt;晴れ&lt;/b&gt; &amp; &quot;暑い&quot;<br>2行目</p>"
        );
        assert_eq!(
            content_html("見て https://example.com/a?b=1&c=2 だよ"),
            "<p>見て <a href=\"https://example.com/a?b=1&amp;c=2\" rel=\"nofollow noopener noreferrer\" target=\"_blank\">https://example.com/a?b=1&amp;c=2</a> だよ</p>"
        );
        // No way out of the attribute or into a script.
        let html = content_html("https://x.example/\"onmouseover=alert(1) javascript:alert(1)");
        assert!(!html.contains("\"onmouseover") && !html.contains("href=\"javascript"), "{html}");
        assert_eq!(content_html("http://"), "<p>http://</p>");
        assert_eq!(
            content_html("「https://e.example/a」。"),
            "<p>「<a href=\"https://e.example/a\" rel=\"nofollow noopener noreferrer\" target=\"_blank\">https://e.example/a</a>」。</p>"
        );
    }

    fn public_note(text: &str) -> PublicNote {
        PublicNote {
            id: Uuid::now_v7(),
            author_id: Uuid::nil(),
            body: tokuly_notes::markup::parse(text),
            content_warning: None,
            language: "ja".into(),
            reply_to_id: None,
            media: Vec::new(),
            poll: None,
            has_more: false,
            created_at: chrono::Utc::now(),
            edited_at: None,
            version: 0,
        }
    }

    #[test]
    fn a_note_is_public_and_says_what_it_answers() {
        let urls = Urls::new("https://tokuly.example");
        let parent = Uuid::now_v7();
        let public = PublicNote {
            content_warning: Some("ネタバレ".into()),
            reply_to_id: Some(parent),
            ..public_note("こんにちは")
        };
        let nobody = Mentioned::default();
        let create = create(&urls, Uuid::nil(), &public, &nobody, 1);
        assert_eq!(create["type"], "Create");
        assert_eq!(create["to"][0], PUBLIC);
        assert_eq!(create["object"]["id"], urls.note(Published::first(public.id)));
        assert_eq!(create["object"]["inReplyTo"], urls.note(Published::first(parent)));
        assert_eq!(create["object"]["summary"], "ネタバレ");
        assert_eq!(create["object"]["sensitive"], true);
        assert_eq!(create["object"]["contentMap"]["ja"], "<p>こんにちは</p>");
        // Every publication is an object of its own, with activities of its own, and all have the one page.
        let answers = Published { note_id: parent, generation: 3 };
        let back =
            super::create(&urls, Uuid::nil(), &public, &Mentioned { answers: Some(answers), ..nobody.clone() }, 2);
        assert_ne!(create["id"], back["id"]);
        assert_eq!(back["object"]["id"], format!("{}/2", create["object"]["id"].as_str().unwrap()));
        assert_eq!(back["object"]["inReplyTo"], urls.note(answers));
        assert_eq!((&back["object"]["url"], &back["published"]), (&create["object"]["url"], &create["published"]));
        // The context is said once, on the document.
        assert!(create["object"].get("@context").is_none());
        let served = note(&urls, Uuid::nil(), &public, &nobody, 1);
        assert_eq!(served["@context"], create["@context"]);
        // What we send passes what we ask of others (`as2`).
        let edit = update(&urls, Uuid::nil(), &public, &nobody, 1, 2);
        let deleted = delete(&urls, Uuid::nil(), Published::first(public.id), Uuid::now_v7());
        let gone = tombstone(&urls, Published::first(public.id));
        let page_id = "https://tokuly.example/ap/users/x/outbox?page=true";
        let page = outbox_page(&urls, Uuid::nil(), page_id, &[(public, nobody, 1)], None);
        for document in [&create, &served, &edit, &deleted, &page, &outbox(&urls, Uuid::nil(), 1), &gone] {
            assert_eq!(crate::as2::check(document), Ok(()), "{document}");
        }
    }

    #[test]
    fn a_note_carries_its_media_hashtags_and_who_it_names() {
        let urls = Urls::new("https://tokuly.example");
        let shown = |file, alt: &str, sensitive| crate::PublicMedia {
            file,
            alt: alt.into(),
            width: 1200,
            height: 800,
            sensitive,
        };
        let bob = Named {
            actor: "https://m.example/users/bob".into(),
            page: "https://m.example/@bob".into(),
            address: "@bob@m.example".into(),
        };
        let mentioned =
            Mentioned { remote: HashMap::from([("@bob@m.example".into(), bob.clone())]), ..Default::default() };
        let mut public = public_note("#夏 @Bob@M.example #夏");
        public.media = vec![
            shown(PublicFile::Picture("https://cdn.example/a.webp".into()), "海", false),
            shown(PublicFile::Video("https://cdn.example/b.mp4".into()), "", true),
        ];
        let object = create(&urls, Uuid::nil(), &public, &mentioned, 1)["object"].clone();
        assert_eq!(
            object["attachment"],
            json!([
                { "type": "Document", "mediaType": "image/webp", "url": "https://cdn.example/a.webp", "name": "海", "width": 1200, "height": 800 },
                { "type": "Document", "mediaType": "video/mp4", "url": "https://cdn.example/b.mp4", "width": 1200, "height": 800, "sensitive": true },
            ])
        );
        assert_eq!(object["sensitive"], true, "a sensitive picture blurs the post, as Mastodon does it");
        assert_eq!(
            object["tag"],
            json!([
                { "type": "Mention", "href": bob.actor, "name": "@bob@m.example" },
                { "type": "Hashtag", "href": "https://tokuly.example/notes/tags/%E5%A4%8F", "name": "#夏" },
            ])
        );
        assert_eq!(object["cc"], json!([urls.followers(Uuid::nil()), bob.actor]));
        assert_eq!(create(&urls, Uuid::nil(), &public, &mentioned, 1)["cc"], object["cc"]);

        // A video with no file to take is a link to the note.
        public.media[1].file = PublicFile::None;
        let object = create(&urls, Uuid::nil(), &public, &mentioned, 1)["object"].clone();
        assert_eq!(object["attachment"].as_array().unwrap().len(), 1);
        assert!(object["content"].as_str().unwrap().contains(&format!("href=\"{}\"", urls.note_page(public.id))));
    }

    #[test]
    fn an_actor_shows_the_profile_someone_signed_out_sees() {
        let urls = Urls::new("https://tokuly.example");
        let account = LocalActor {
            key_name: "main-key".into(),
            id: Uuid::now_v7(),
            actor_id: Uuid::now_v7(),
            handle: "yui".into(),
            display_name: "ゆい".into(),
            bot: false,
            avatar_url: Some("https://cdn.example/a.webp".into()),
            public_key_pem: String::new(),
            locked: false,
            suspended: false,
            moved: None,
            also_known_as: Vec::new(),
        };
        let bare = actor(&urls, &account, None);
        assert_eq!((&bare["summary"], bare.get("image"), bare.get("published")), (&json!(""), None, None));
        assert_eq!(bare["manuallyApprovesFollowers"], false);
        let locked = actor(&urls, &LocalActor { locked: true, ..account.clone() }, None);
        assert_eq!(locked["manuallyApprovesFollowers"], true);
        let face = Face {
            bio: "写真<3\nhttps://y.example".into(),
            header_url: Some("https://cdn.example/h.webp".into()),
            links: vec![
                ("ブログ".into(), "https://y.example/?a=\"b".into()),
                ("悪".into(), "javascript:alert(1)".into()),
            ],
            joined_at: "2026-03-04T15:16:17Z".parse().unwrap(),
        };
        let shown = actor(&urls, &account, Some(&face));
        assert_eq!(crate::as2::check(&shown), Ok(()));
        assert!(shown["summary"].as_str().unwrap().starts_with("<p>写真&lt;3<br><a href=\"https://y.example/\""));
        assert_eq!(
            shown["image"],
            json!({ "type": "Image", "url": "https://cdn.example/h.webp", "mediaType": "image/webp" })
        );
        assert_eq!(shown["published"], "2026-03-04T00:00:00Z", "the day, not the hour");
        let fields = shown["attachment"].as_array().unwrap();
        assert_eq!(fields.len(), 1, "only web pages");
        assert_eq!((&fields[0]["type"], &fields[0]["name"]), (&json!("PropertyValue"), &json!("ブログ")));
        let value = fields[0]["value"].as_str().unwrap();
        assert!(value.contains("rel=\"me ") && value.contains("?a=%22b\""), "{value}");
        let update = update_actor(&urls, account.actor_id, shown.clone(), Uuid::nil());
        assert_eq!(update["@context"], shown["@context"]);
        assert!(update["object"].get("@context").is_none());

        // Other accounts of theirs, and the one it moved to.
        assert!(shown.get("movedTo").is_none() && shown.get("alsoKnownAs").is_none());
        let new = "https://xn--n8jub8754b.example/users/yui".to_owned();
        let moved = LocalActor {
            moved: Some(MovedTo { uri: new.clone(), at: Default::default() }),
            also_known_as: vec![new.clone()],
            ..account
        };
        let shown = actor(&urls, &moved, Some(&face));
        assert_eq!(crate::as2::check(&shown), Ok(()));
        assert_eq!((&shown["movedTo"], &shown["alsoKnownAs"]), (&json!(new), &json!([new])));
        let suspended = actor(&urls, &LocalActor { suspended: true, ..moved }, None);
        assert_eq!(crate::as2::check(&suspended), Ok(()));
    }
}
