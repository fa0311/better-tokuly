//! Requests to the generic domains: notifications, the activity log and search.
//!
//! Domains do not depend on `tokuly-notify`, `tokuly-feed` or `tokuly-search`.
//! They describe what happened with one of the request structs below, inside
//! their own transaction, and the generic domain picks it up from the event
//! stream:
//!
//! - [`notify`]   → `notify.requested`   → inbox entry + push
//! - [`activity`] → `activity.recorded`  → activity log / friends' feed / map stories
//! - [`index`] / [`unindex`] → `search.changed` → search index
//! - [`subject_deleted`] → `subject.deleted` → whatever other domains attached to the subject
//! - [`subject_emptied`] → `subject.emptied` → the same, of what the subject was until then
//! - [`subject_restricted`] → `subject.restricted` → whoever shows it on something that is open
//! - [`subject_unrestricted`] → `subject.unrestricted` → whoever took it back from others then
use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use sqlx::{PgConnection, PgExecutor};
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::pages::PagePath;

pub use crate::activity_kinds::ActivityKind;
use crate::{
    error::AppResult,
    events::{self, Key},
    prelude::{Time, now},
};

pub const NOTIFY_TOPIC: &str = "notify.requested";
pub const ACTIVITY_TOPIC: &str = "activity.recorded";
pub const SEARCH_TOPIC: &str = "search.changed";
pub const SUBJECT_DELETED_TOPIC: &str = "subject.deleted";
pub const SUBJECT_EMPTIED_TOPIC: &str = "subject.emptied";
/// A subject became for adults only.
pub const SUBJECT_RESTRICTED_TOPIC: &str = "subject.restricted";
/// Topic of [`subject_unrestricted`].
pub const SUBJECT_UNRESTRICTED_TOPIC: &str = "subject.unrestricted";

/// Text in both supported languages; the recipient's locale picks one.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct Localized {
    pub ja: String,
    pub en: String,
}

impl Localized {
    pub fn new(ja: impl Into<String>, en: impl Into<String>) -> Self {
        Self { ja: ja.into(), en: en.into() }
    }

    /// The same text for every language (names, user-written content).
    pub fn same(text: impl Into<String>) -> Self {
        let text = text.into();
        Self { ja: text.clone(), en: text }
    }

    /// A line of the server's catalogs (`locales/<language>.json`), which the apps may say too.
    pub fn of(key: &str, values: &[(&str, &str)]) -> Self {
        let text = |language| crate::server_locale::catalog(language).format(key, values);
        Self { ja: text("ja"), en: text("en") }
    }

    pub fn pick(&self, locale: &str) -> &str {
        if crate::language::is_japanese(locale) || self.en.is_empty() { &self.ja } else { &self.en }
    }
}

/// A notification for one user.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NotificationRequest {
    /// Recipient.
    pub user_id: Uuid,
    /// Dotted kind, e.g. `social.friend_request`, `chat.message`,
    /// `live.started`. Users mute notifications per kind prefix.
    pub kind: String,
    /// Who caused it (their avatar is shown); `None` for system notices.
    pub actor_id: Option<Uuid>,
    pub title: Localized,
    pub body: Localized,
    /// Optional preview image.
    pub image_url: Option<String>,
    /// The page to open when tapped, e.g. `/chat/<id>`.
    pub path: PagePath,
    /// What the notification is about, as `(SubjectType as i32, id)`.
    pub subject: Option<(i32, Uuid)>,
    /// Notifications sharing a key replace each other (e.g. one per chat).
    pub collapse_key: Option<String>,
    /// Keep an entry in the in-app inbox.
    pub inbox: bool,
    /// Also deliver as a push notification.
    pub push: bool,
    /// Must reach the user now: bypasses quiet hours and the push pause
    /// (incoming calls, SOS). Use sparingly.
    #[serde(default)]
    pub urgent: bool,
    /// Extra structured data for clients.
    #[serde(default)]
    pub data: serde_json::Value,
    /// The text deliberately does not name the actor ("Someone bought your
    /// pack"), so nothing may reveal them: no push or inbox entry names them,
    /// and the recipient's blocks and mutes do not apply to them (an entry
    /// that vanished or never came would say who it was). The actor is kept
    /// for account deletion.
    #[serde(default)]
    pub actor_unnamed: bool,
    /// The notification rings a call on the device, or stops it ringing.
    #[serde(default)]
    pub call: Option<CallSignal>,
    /// How long the push may wait for an offline device, when shorter than
    /// notify's own limit: a ring is worth nothing after the ringing time.
    #[serde(default)]
    pub ttl_seconds: Option<u32>,
    /// What it tells of is gone after this (a message that disappears): it is
    /// not delivered later, and a device that shows it takes it down.
    #[serde(default)]
    pub shown_until: Option<Time>,
    /// The title, the body and the path say where somebody was.
    #[serde(default)]
    pub tells_where: Option<TellsWhere>,
    /// The push quotes its subject, whose words may not be kept as long as this
    /// request is (the event stream, a waiting or failed job): they are not in
    /// it. The body sent is this lead followed by the subject's words as they
    /// are then ([`crate::subject::SubjectResolver::words`]), and nothing is
    /// sent once the subject is gone. `body` is a line that quotes nothing.
    #[serde(default)]
    pub quoting: Option<Localized>,
    /// The custom emoji of another server that the title and the body name as `:name:`.
    #[serde(default)]
    pub emojis: Emojis,
}

/// Custom emoji of another server: each name (without colons) and the address its picture is served at here.
pub type Emojis = BTreeMap<String, String>;

/// Those of `emojis` that one of `texts` names as `:name:`.
pub fn named_emojis(emojis: impl IntoIterator<Item = (String, String)>, texts: &[&Localized]) -> Emojis {
    emojis
        .into_iter()
        .filter(|(name, _)| {
            let named = format!(":{name}:");
            texts.iter().any(|text| text.ja.contains(&named) || text.en.contains(&named))
        })
        .collect()
}

/// A notification that says where somebody was, and what is left of it for a
/// recipient who may not know that (any more): this title and this path, and
/// no body, which are words said at that place.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TellsWhere {
    /// The recipient is shown the full text only while they may have this
    /// `Where` (`crate::wheres`), asked each time it is shown or sent.
    pub where_id: Uuid,
    /// The title without the place, otherwise.
    pub title: Localized,
    /// The page that leads elsewhere, otherwise.
    pub path: PagePath,
}

/// What a notification does to an incoming call that the app shows on the
/// system's call screen (CallKit, Android's ConnectionService). The app
/// rings the device itself, so these pushes reach its code instead of
/// the notification tray: Android gets them as data-only messages, iOS
/// as VoIP pushes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CallSignal {
    /// The call rings now.
    Ring,
    /// The call stopped ringing unanswered; the notification says the call was missed.
    Missed,
    /// The call was answered or declined on another device. Nothing is shown.
    Stop,
}

impl NotificationRequest {
    pub fn new(user_id: Uuid, kind: &str, title: Localized, body: Localized, path: PagePath) -> Self {
        Self {
            user_id,
            kind: kind.to_owned(),
            actor_id: None,
            title,
            body,
            image_url: None,
            path,
            subject: None,
            collapse_key: None,
            inbox: true,
            push: true,
            urgent: false,
            data: serde_json::Value::Null,
            actor_unnamed: false,
            call: None,
            ttl_seconds: None,
            shown_until: None,
            tells_where: None,
            quoting: None,
            emojis: Emojis::new(),
        }
    }

    pub fn actor(mut self, actor_id: Uuid) -> Self {
        self.actor_id = Some(actor_id);
        self
    }

    /// `actor_id` caused it but must not be named (see `actor_unnamed`).
    pub fn unnamed_actor(mut self, actor_id: Uuid) -> Self {
        self.actor_id = Some(actor_id);
        self.actor_unnamed = true;
        self
    }

    pub fn subject(mut self, subject_type: SubjectType, id: Uuid) -> Self {
        self.subject = Some((subject_type as i32, id));
        self
    }

    pub fn image(mut self, url: impl Into<String>) -> Self {
        self.image_url = Some(url.into());
        self
    }

    pub fn collapse(mut self, key: impl Into<String>) -> Self {
        self.collapse_key = Some(key.into());
        self
    }

    /// The title and body come from another server, whose custom emoji these are
    /// (see [`Self::emojis`](field@Self::emojis)): those they name are kept.
    pub fn emojis(mut self, emojis: impl IntoIterator<Item = (String, String)>) -> Self {
        self.emojis = named_emojis(emojis, &[&self.title, &self.body]);
        self
    }

    /// Push only (no inbox entry): transient things like buzzes.
    pub fn push_only(mut self) -> Self {
        self.inbox = false;
        self
    }

    /// Inbox only (no push): low-priority things.
    pub fn inbox_only(mut self) -> Self {
        self.push = false;
        self
    }

    pub fn data(mut self, data: serde_json::Value) -> Self {
        self.data = data;
        self
    }

    /// The push is `lead` and what the subject says when it is sent (see
    /// [`Self::quoting`](field@Self::quoting)). There is no inbox entry: it would be a copy.
    pub fn quoting_subject(mut self, lead: Localized) -> Self {
        self.quoting = Some(lead);
        self.push_only()
    }

    /// Nothing is to be seen of it after `end` (see
    /// [`Self::shown_until`](field@Self::shown_until)).
    pub fn shown_until(mut self, end: Time) -> Self {
        let left = u32::try_from((end - now()).num_seconds()).unwrap_or(0).max(1);
        self.shown_until = Some(end);
        self.ttl(left)
    }

    /// The notification says where somebody was (see [`TellsWhere`]).
    pub fn telling_where(mut self, tells: TellsWhere) -> Self {
        self.tells_where = Some(tells);
        self
    }

    /// Marks the notification urgent (see [`Self::urgent`]).
    pub fn urgent(mut self) -> Self {
        self.urgent = true;
        self
    }

    /// Marks the notification as ringing a call, or stopping one ringing
    /// (see [`CallSignal`]).
    pub fn call(mut self, signal: CallSignal) -> Self {
        self.call = Some(signal);
        self
    }

    /// The push is not delivered later than `seconds` after it was requested
    /// (see [`Self::ttl_seconds`]).
    pub fn ttl(mut self, seconds: u32) -> Self {
        self.ttl_seconds = Some(seconds);
        self
    }
}

/// The key of an entry about a subject: what a domain records in the
/// transaction that changes the subject stays in order with the change.
fn about(subject: Option<(i32, Uuid)>) -> Key {
    subject.map_or(Key::none(), |(_, id)| Key::of("subject", id))
}

/// Requests a notification. Skips notifying the actor about their own action.
///
/// The key is the recipient, not the subject: a stream that starts asks for
/// one notification per follower, and with the stream as their key they would
/// be delivered one at a time, holding up whatever shares the partition.
/// What one person is told about an entity still comes in the order of the
/// producer's lock on it (a call that rings, then stops).
pub async fn notify<'e, E: PgExecutor<'e>>(executor: E, request: &NotificationRequest) -> AppResult<()> {
    if request.actor_id == Some(request.user_id) {
        return Ok(());
    }
    events::emit(executor, NOTIFY_TOPIC, Key::of("user", request.user_id), request.actor_id, request).await
}

/// [`notify`] for each of `requests`, which may be many ([`events::emit_all`]).
pub async fn notify_all(conn: &mut PgConnection, requests: &[NotificationRequest]) -> AppResult<()> {
    let requests: Vec<_> = requests.iter().filter(|request| request.actor_id != Some(request.user_id)).collect();
    events::emit_all(
        conn,
        NOTIFY_TOPIC,
        |request| Key::of("user", request.user_id),
        |request| request.actor_id,
        &requests,
    )
    .await
}

/// Who may see an activity entry in feeds.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ActivityAudience {
    /// Only the actor (their own log).
    Private,
    /// The actor's friends.
    Friends,
    /// Anyone.
    Public,
}

/// Something a user did, for their activity log and their friends' feed.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ActivityEntry {
    pub user_id: Uuid,
    /// The name of an [`ActivityKind`]. A string, since an event may be older
    /// or newer than the server that reads it.
    pub kind: String,
    pub audience: ActivityAudience,
    /// What it is about, as `(SubjectType as i32, id)`.
    pub subject: Option<(i32, Uuid)>,
    /// Other users involved (e.g. the friend you bumped).
    #[serde(default)]
    pub with_user_ids: Vec<Uuid>,
    /// Short human summary, shown as-is when a client has no template for `kind`.
    pub summary: Localized,
    /// Its page, e.g. `/watch/<id>`; `None` for an entry that leads nowhere.
    #[serde(default, with = "crate::pages::or_none")]
    pub path: Option<PagePath>,
    #[serde(default)]
    pub image_url: Option<String>,
    /// Where it happened: the ID [`crate::wheres::Wheres::record`] returned
    /// in the same transaction. The place itself never travels in an event.
    #[serde(default)]
    pub where_id: Option<Uuid>,
    /// The entry itself says where its actor was (a check-in, a trip's
    /// recap): others are shown it only while they may have its `Where`.
    #[serde(default)]
    pub needs_where: bool,
    #[serde(default)]
    pub data: serde_json::Value,
}

impl ActivityEntry {
    pub fn new(user_id: Uuid, kind: ActivityKind, audience: ActivityAudience, summary: Localized) -> Self {
        Self {
            user_id,
            kind: kind.as_str().to_owned(),
            audience,
            subject: None,
            with_user_ids: Vec::new(),
            summary,
            path: None,
            image_url: None,
            where_id: None,
            needs_where: false,
            data: serde_json::Value::Null,
        }
    }

    pub fn subject(mut self, subject_type: SubjectType, id: Uuid) -> Self {
        self.subject = Some((subject_type as i32, id));
        self
    }

    pub fn with(mut self, user_ids: impl IntoIterator<Item = Uuid>) -> Self {
        self.with_user_ids = user_ids.into_iter().collect();
        self
    }

    pub fn path(mut self, path: PagePath) -> Self {
        self.path = Some(path);
        self
    }

    pub fn image(mut self, url: impl Into<String>) -> Self {
        self.image_url = Some(url.into());
        self
    }

    pub fn happened_at(mut self, where_id: Option<Uuid>) -> Self {
        self.where_id = where_id;
        self
    }

    /// Marks an entry that itself says where its actor was (see
    /// [`Self::needs_where`]).
    pub fn needing_where(mut self) -> Self {
        self.needs_where = true;
        self
    }

    pub fn data(mut self, data: serde_json::Value) -> Self {
        self.data = data;
        self
    }
}

/// Records an activity entry.
pub async fn activity<'e, E: PgExecutor<'e>>(executor: E, entry: &ActivityEntry) -> AppResult<()> {
    events::emit(executor, ACTIVITY_TOPIC, about(entry.subject), Some(entry.user_id), entry).await
}

/// A searchable document. `kind` selects the index: `user`, `channel`, `note`,
/// `video`, `short`, `live`, `clip`, `playlist`, `stamp_pack`, `place`,
/// `hashtag`, `news`, `answer`, `emoji`, `community`, `thread`, `space`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SearchDoc {
    pub kind: String,
    pub id: Uuid,
    pub title: String,
    /// Body text (description, note text, bio...).
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub tags: Vec<String>,
    /// Owner user ID, for "my content" filters and block lists.
    pub owner_id: Option<Uuid>,
    /// Only documents everyone may find belong in the index; pass `false` to
    /// remove a document that stopped being public.
    pub public: bool,
    #[serde(default)]
    pub image_url: Option<String>,
    /// Its page, e.g. `/watch/<short_id>`; `None` when the document is taken out.
    #[serde(default, with = "crate::pages::or_none")]
    pub path: Option<PagePath>,
    /// Unix seconds; used for recency ranking.
    pub created_at: i64,
    /// Popularity signal for ranking (views, likes, members...).
    #[serde(default)]
    pub score: f64,
    /// Kind-specific fields returned with results.
    #[serde(default)]
    pub extra: serde_json::Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SearchChange {
    pub kind: String,
    pub id: Uuid,
    /// `None` removes the document.
    pub doc: Option<SearchDoc>,
}

impl SearchChange {
    fn to(doc: SearchDoc) -> Self {
        Self { kind: doc.kind.clone(), id: doc.id, doc: doc.public.then_some(doc) }
    }
}

/// Adds or updates a document in the search index (removes it when `doc.public` is false).
pub async fn index<'e, E: PgExecutor<'e>>(executor: E, doc: SearchDoc) -> AppResult<()> {
    let change = SearchChange::to(doc);
    events::emit(executor, SEARCH_TOPIC, Key::of("subject", change.id), None, &change).await
}

/// Removes a document from the search index.
pub async fn unindex<'e, E: PgExecutor<'e>>(executor: E, kind: &str, id: Uuid) -> AppResult<()> {
    let change = SearchChange { kind: kind.to_owned(), id, doc: None };
    events::emit(executor, SEARCH_TOPIC, Key::of("subject", id), None, &change).await
}

/// [`index`] for each of `docs`, which may be many ([`events::emit_all`]).
pub async fn index_all(conn: &mut PgConnection, docs: impl IntoIterator<Item = SearchDoc>) -> AppResult<()> {
    search_changed(conn, docs.into_iter().map(SearchChange::to).collect()).await
}

/// [`unindex`] for each of `ids`, which may be many ([`events::emit_all`]).
pub async fn unindex_all(conn: &mut PgConnection, kind: &str, ids: &[Uuid]) -> AppResult<()> {
    search_changed(conn, ids.iter().map(|id| SearchChange { kind: kind.to_owned(), id: *id, doc: None }).collect())
        .await
}

async fn search_changed(conn: &mut PgConnection, changes: Vec<SearchChange>) -> AppResult<()> {
    events::emit_all(conn, SEARCH_TOPIC, |change| Key::of("subject", change.id), |_| None, &changes).await
}

/// `subject.deleted`: a subject is gone for good, whoever deleted it (its
/// owner, a moderator, a retention timer).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct SubjectDeleted {
    /// `tokuly.common.v1.SubjectType` as its number.
    pub subject_type: i32,
    pub subject_id: Uuid,
}

/// Says that a subject is gone, so the generic domains drop what they
/// attached to it (engagement: comments, reactions, bookmarks, counters).
///
/// Call it in the transaction that deletes the content, and only when the
/// content is gone for good. Content that is merely hidden (made private,
/// unpublished, behind a block) is still there; and content a domain keeps
/// for a while after its removal, so the people it reached can still report
/// it, is announced when that time is over: until then the comments on it
/// are reportable too. The domain's own deletion event, if it has one, is
/// emitted as before: that one carries what its consumers need (owner,
/// audience, reason). Rules: `docs/develop/backend/cross-domain.md`.
pub async fn subject_deleted<'e, E: PgExecutor<'e>>(
    executor: E,
    subject_type: SubjectType,
    subject_id: Uuid,
) -> AppResult<()> {
    let subject = SubjectDeleted { subject_type: subject_type as i32, subject_id };
    events::emit(executor, SUBJECT_DELETED_TOPIC, Key::of("subject", subject_id), None, &subject).await
}

/// Says that what a subject was is gone for good while its ID stays, and may
/// hold something else from now on: the answer to a question, whose ID is the
/// question's. The generic domains drop what they attached to it until this
/// transaction committed; what comes later is about what took its place.
/// Payload as [`SubjectDeleted`].
///
/// An edit is no such thing: what is edited keeps what people gave it.
pub async fn subject_emptied<'e, E: PgExecutor<'e>>(
    executor: E,
    subject_type: SubjectType,
    subject_id: Uuid,
) -> AppResult<()> {
    let subject = SubjectDeleted { subject_type: subject_type as i32, subject_id };
    events::emit(executor, SUBJECT_EMPTIED_TOPIC, Key::of("subject", subject_id), None, &subject).await
}

/// Says that a subject became for adults only ([`crate::adults_only`]): what
/// still shows it to others looks again. Payload as [`SubjectDeleted`].
pub async fn subject_restricted<'e, E: PgExecutor<'e>>(
    executor: E,
    subject_type: SubjectType,
    subject_id: Uuid,
) -> AppResult<()> {
    let subject = SubjectDeleted { subject_type: subject_type as i32, subject_id };
    events::emit(executor, SUBJECT_RESTRICTED_TOPIC, Key::of("subject", subject_id), None, &subject).await
}

/// Says that a subject is not for adults only any more: what was taken back
/// from others for it may go out again. Payload as [`SubjectDeleted`].
pub async fn subject_unrestricted<'e, E: PgExecutor<'e>>(
    executor: E,
    subject_type: SubjectType,
    subject_id: Uuid,
) -> AppResult<()> {
    let subject = SubjectDeleted { subject_type: subject_type as i32, subject_id };
    events::emit(executor, SUBJECT_UNRESTRICTED_TOPIC, Key::of("subject", subject_id), None, &subject).await
}

/// [`subject_deleted`] for many subjects of one type (a cascade, a retention
/// sweep): one event each ([`events::emit_all`]).
pub async fn subjects_deleted(
    conn: &mut PgConnection,
    subject_type: SubjectType,
    subject_ids: &[Uuid],
) -> AppResult<()> {
    let subjects: Vec<SubjectDeleted> = subject_ids
        .iter()
        .map(|subject_id| SubjectDeleted { subject_type: subject_type as i32, subject_id: *subject_id })
        .collect();
    events::emit_all(conn, SUBJECT_DELETED_TOPIC, |subject| Key::of("subject", subject.subject_id), |_| None, &subjects)
        .await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn subject_deleted_travels_as_the_type_number_and_the_id() {
        let subject_id = Uuid::now_v7();
        let deleted = SubjectDeleted { subject_type: SubjectType::SUBJECT_TYPE_VIDEO as i32, subject_id };
        let sent = serde_json::json!({ "subject_type": 5, "subject_id": subject_id });
        assert_eq!(serde_json::to_value(deleted).unwrap(), sent);
        assert_eq!(serde_json::from_value::<SubjectDeleted>(sent).unwrap(), deleted);
    }

    #[test]
    fn localized_picks_by_locale_with_japanese_fallback() {
        let text = Localized::new("こんにちは", "Hello");
        assert_eq!(text.pick("ja-JP"), "こんにちは");
        assert_eq!(text.pick("en-US"), "Hello");
        assert_eq!(text.pick("fr"), "Hello");
        assert_eq!(Localized::new("のみ", "").pick("en"), "のみ");
    }

    #[test]
    fn notification_builder_sets_delivery_channels() {
        let user = Uuid::now_v7();
        let n = NotificationRequest::new(
            user,
            "social.buzz",
            Localized::same("t"),
            Localized::same("b"),
            crate::pages::MAP,
        )
        .push_only();
        assert!(n.push && !n.inbox);
        let n = NotificationRequest::new(user, "x.y", Localized::same("t"), Localized::same("b"), crate::pages::HOME)
            .inbox_only();
        assert!(!n.push && n.inbox);
    }
}
