//! Polymorphic subjects.
//!
//! Comments, reactions, bookmarks, reports and notifications attach to "a
//! subject" — a note, a video, a short, a live stream... The owning domain
//! registers a [`SubjectResolver`] for its subject types at startup, and the
//! generic domains (engagement, notify, search) look subjects up through
//! [`Subjects`] without depending on the owning crates. A new kind of content
//! gets comments, likes and reports by registering one resolver.
use std::{
    collections::{HashMap, HashSet},
    sync::Arc,
};

use async_trait::async_trait;
use buffa::Enumeration as _;
use chrono::NaiveDate;
use futures::{StreamExt as _, TryStreamExt as _};
use parking_lot::RwLock;
use serde::{Deserialize, Serialize};
use sqlx::{PgConnection, PgPool};
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::pages::PagePath;

use crate::{
    adults_only::{self, Marks},
    api_tokens::Scopes,
    error::{AppError, AppResult},
    outbound::Localized,
    staff_looks::SiteRole,
    time::Time,
};

/// What generic domains need to know about a subject.
#[derive(Debug, Clone)]
pub struct SubjectInfo {
    pub id: Uuid,
    /// The user who owns the subject (receives notifications about it).
    pub owner_id: Uuid,
    /// Short human description for whoever reads about it, e.g. a video title:
    /// a notification, a bookmark, a card. Words behind a content warning are
    /// for whoever opens the thing, so its warning names it; only
    /// [`SubjectResolver::resolve_for_report`] answers with the words.
    pub title: String,
    /// The subject's page in the web app, e.g. `/watch/dQw4w9WgXcQ`.
    pub path: PagePath,
    pub image_url: Option<String>,
    /// Whether comments/reactions are currently accepted.
    pub interactions_enabled: bool,
    /// The content is answered in a way of its own — a note's replies, the
    /// posts of a thread, the chat of a stream on air — so engagement takes no
    /// comments on it (`OWN_REPLIES`): a comment thread beside the replies
    /// would be one nobody reads. Comments already there stay readable.
    /// Reactions, bookmarks, shares and reports do not depend on it.
    pub own_replies: bool,
}

/// Who answers for a subject, as the domain that keeps it tells site moderation
/// where the subject's resolver names nobody.
///
/// Two answers, and neither follows from the other: content that hides its
/// author goes on hiding them once their account is erased, when nobody can be
/// named any more, and whoever is involved in it is kept out of its case all
/// the same. The default is what nothing is known about.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Authorship {
    /// The content does not say who made it (an anonymous group or post, a
    /// question without a name): asked of the content, never of the account.
    pub hidden: bool,
    /// Whose it is, as far as the domain still knows. The account may be erased
    /// since: whoever writes it down asks that (`existing_account`).
    pub account: Option<Uuid>,
}

impl Authorship {
    /// Content that hides its author, who is `account`.
    pub fn hidden(account: Option<Uuid>) -> Self {
        Self { hidden: true, account }
    }

    /// Content that names its author, who is `account`.
    pub fn named(account: Option<Uuid>) -> Self {
        Self { hidden: false, account }
    }
}

/// What the members of a chat ask of the AI account in it, as it stood when a message of the chat
/// was reported: what the account said may have come of it. For the moderation team only.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ChatInstructions {
    pub text: String,
    /// Everyone who wrote it: it goes when the account of one of them is erased.
    pub author_ids: Vec<Uuid>,
    pub changed_by: Option<Uuid>,
    pub changed_at: Time,
}

/// What is going on with a subject right now, for a card that links to it.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum SubjectState {
    /// Nothing that changes with time.
    #[default]
    Timeless,
    /// Announced, not started yet.
    Upcoming,
    /// Happening now.
    OnAir,
    /// Over.
    Ended,
    /// Removed by its owner or by staff, and resolving only so that it can
    /// still be reported: a card shows it as gone.
    Removed,
}

/// What a date poll asks and how far along it is
/// ([`SubjectResolver::asked_dates_now`]).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AskedDates {
    /// In chronological order.
    pub dates: Vec<AskedDate>,
    /// Everyone in the poll, its creator included.
    pub participant_count: i32,
    pub answered_count: i32,
}

/// A candidate of a date poll: a day of a calendar, or a moment.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AskedDate {
    On(NaiveDate),
    At(Time),
}

/// Numbers of a subject by the name they have in its `extra` in search
/// ([`SubjectResolver::numbers_now`]).
pub type Numbers = serde_json::Map<String, serde_json::Value>;

/// What a map shows of a subject that has no entry in the activity log.
#[derive(Debug, Clone)]
pub struct MapEntry {
    /// The kind such an entry would have, e.g. `moment.posted`.
    pub kind: &'static str,
    /// Its own words, or a line that says what it is.
    pub summary: Localized,
    pub path: PagePath,
    pub image_url: Option<String>,
    /// Who else it is about.
    pub with: Vec<Uuid>,
    /// When it happened, if that is not when it was put on the map.
    pub at: Option<Time>,
    /// What an entry of that kind has as its `data`.
    pub data: serde_json::Value,
}

/// Something of a subject's on a map: where `owner_id` made it or took part in it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MapSpot {
    /// Its `Where` ([`crate::wheres`]).
    pub where_id: Uuid,
    pub subject_id: Uuid,
    pub owner_id: Uuid,
}

/// What links show their reader: by the reference in the link (an ID, a short
/// ID, a handle), the thing and what is going on with it.
pub type Cards = HashMap<String, (SubjectInfo, SubjectState)>;

/// The subjects that are there for a viewer ([`SubjectResolver::seen_among`]),
/// each with its owner; the nil UUID: it belongs to nobody.
pub type Seen = HashMap<Uuid, Uuid>;

/// How many subjects a domain without an answer for many is asked for at once.
const CARDS_AT_ONCE: usize = 8;

/// Something this server cannot read, as a reporter's device read it, with what
/// shows that it was sent. No `Debug`: it has the keys of files.
pub struct Opening {
    pub message_id: Uuid,
    /// To the byte what the sender committed to.
    pub said: String,
    pub salt: Vec<u8>,
    /// Uploads that `said` names, each with its key.
    pub files: Vec<(Uuid, Vec<u8>)>,
}

/// Whether something of a secret talk is what was sent there
/// (`tokuly.admin.v1.SealedCheck`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SealedCheck {
    /// There is nothing to compare it with.
    NotChecked,
    Checked,
    DoesNotMatch,
}

/// An [`Opening`] after it was compared. No `Debug`, for the same reason.
pub struct Opened {
    pub message_id: Uuid,
    pub said: String,
    pub check: SealedCheck,
    /// It changed what the reported subject says.
    pub edit: bool,
    pub files: Vec<OpenedFile>,
}

pub struct OpenedFile {
    pub asset_id: Uuid,
    /// None when the key is not the one that was sent, or what was said of the file was not checked.
    pub sealed: Option<SealedFile>,
}

/// A file as its sender committed to it.
pub struct SealedFile {
    pub key: Vec<u8>,
    /// SHA-256 of the encrypted bytes.
    pub content_hash: [u8; 32],
    /// Bytes of the content, decrypted.
    pub size: i64,
    pub file_name: String,
}

impl Opened {
    /// `opening` with none of its files to be opened.
    pub fn of(opening: Opening, check: SealedCheck) -> Self {
        let files = opening.files.into_iter().map(|(asset_id, _)| OpenedFile { asset_id, sealed: None }).collect();
        Self { message_id: opening.message_id, said: opening.said, check, edit: false, files }
    }
}

#[async_trait]
pub trait SubjectResolver: Send + Sync + 'static {
    /// Looks up a subject as seen by `viewer`. Returns `None` when it does not
    /// exist or the viewer may not see it. `id` is a UUID or a short ID.
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>>;

    /// Looks up a subject for `viewer` to report it. Defaults to
    /// [`Self::resolve`]. A domain whose content can be withdrawn after it
    /// reached someone (unsent, edited) answers here with what the viewer
    /// received, so the withdrawal does not take away the report; nothing
    /// but a report may see that.
    async fn resolve_for_report(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        self.resolve(id, viewer).await
    }

    /// Looks up a subject that [`Self::resolve`] does not give its viewer, for
    /// site moderation: `viewer` asked for it by its ID and may hold `role`. A domain
    /// that lets the role into more than a viewer sees answers here and
    /// nowhere else, with what [`SiteRole::open`] gave it.
    async fn resolve_for_staff(
        &self,
        _id: &str,
        _viewer: Option<Uuid>,
        _role: &SiteRole,
    ) -> AppResult<Option<SubjectInfo>> {
        Ok(None)
    }

    /// Whether [`Self::resolve`] itself decides what a block with the owner does,
    /// as the subject's page does. Many pages stay open across one: a plan for
    /// the people in it, a community for its members. The card of a link then
    /// asks nobody else; one that was gone where the page opens would tell of
    /// the block. A kind that leaves this out has no card across a block.
    fn decides_on_blocks(&self) -> bool {
        false
    }

    /// Whether [`Self::resolve_for_staff`] finds every subject of this type that
    /// there is. What it does not find is then not there to be taken down. A
    /// domain with content that it keeps from the site role leaves this out:
    /// such content is taken down by its UUID, unseen.
    fn open_to_staff(&self) -> bool {
        false
    }

    /// Whether the subject is still there, asked on the transaction that files
    /// a report about it, right before the report keeps its uploads. `false`
    /// when it went since it was resolved, and with it what would be kept: then
    /// there is nothing to report. A domain whose content goes by itself or can
    /// be withdrawn answers under the lock that its removal takes, so that of a
    /// report and a removal one comes first and the other sees it.
    async fn lock_for_report(&self, _conn: &mut PgConnection, _id: Uuid) -> AppResult<bool> {
        Ok(true)
    }

    /// Whether only the people it was sent to can read what the subject says or
    /// shows, and not this server: then a report about it may bring what the
    /// reporter's device decrypted (`tokuly_engagement::reports`).
    async fn is_sealed(&self, _conn: &mut PgConnection, _id: Uuid) -> AppResult<bool> {
        Ok(false)
    }

    /// Checks what the reporter's device says a sealed subject ([`Self::is_sealed`]) says, against what
    /// this server has of it, on the transaction that files the report. One answer for each of
    /// `openings`, whatever is wrong with it: a report is never refused for it.
    async fn check_openings(
        &self,
        _conn: &mut PgConnection,
        _id: Uuid,
        openings: Vec<Opening>,
    ) -> AppResult<Vec<Opened>> {
        Ok(openings.into_iter().map(|opening| Opened::of(opening, SealedCheck::NotChecked)).collect())
    }

    /// What a report about the subject takes along of the chat it is in, read on the transaction that
    /// files the report. Never told to the reporter.
    async fn chat_instructions(&self, _conn: &mut PgConnection, _id: Uuid) -> AppResult<Option<ChatInstructions>> {
        Ok(None)
    }

    /// Where the original of a subject from another server is, on that server: what a report about it
    /// takes along for the moderation team. An address outside, never a page of ours.
    async fn original_url(&self, _conn: &mut PgConnection, _id: Uuid) -> AppResult<Option<String>> {
        Ok(None)
    }

    /// Whether subjects of this type are made from something else (a clip from
    /// a stream or a video, a short from a clip) and reach only whom that
    /// source reaches. Its owner may close, narrow, restrict or delete it, and
    /// not all of that has an event about the subject. So whoever keeps a copy
    /// of such a subject asks [`Self::withheld_by_source`] each time it shows
    /// the copy; a type that says yes answers there.
    fn follows_a_source(&self) -> bool {
        false
    }

    /// Of `ids`, the subjects that must not be shown to `viewer` (`None`: a
    /// visitor) right now because of what they were made from. Never one of
    /// the viewer's own. Says nothing about the subject's own audience, which
    /// its events carry.
    async fn withheld_by_source(&self, _ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashSet<Uuid>> {
        Ok(HashSet::new())
    }

    /// Where the domain marks subjects of this type as for adults only
    /// ([`crate::adults_only`]); `None` for a type that cannot be marked.
    /// Everything that keeps a copy of a subject asks by this
    /// ([`Subjects::withheld`]), and moderation marks by it.
    fn marks(&self) -> Option<Marks> {
        None
    }

    /// Of `ids`, what a map gives `viewer` right now of subjects that are on
    /// maps without an entry in the activity log, because who sees them hangs
    /// on more than an entry's audience (a moment is locked until the viewer
    /// has posted theirs, and gone with its day; a vlog is shown for some hours). The answer goes to the
    /// viewer: a domain that remembers what it showed to whom does so here.
    /// The owner has all of their own. Asked only of a domain that names a
    /// [`Self::map_scope`].
    async fn map_entries(&self, _ids: &[Uuid], _viewer: Uuid) -> AppResult<HashMap<Uuid, MapEntry>> {
        Ok(HashMap::new())
    }

    /// [`Self::map_entries`] by `Where`, for an API token with `scopes`
    /// (`None`: the viewer themselves). A subject that is on the map in one
    /// place answers by its ID there. One that several people have on theirs,
    /// each for what they did (a plan: who made it, who was there), or whose
    /// scope hangs on the subject, answers here.
    async fn map_entries_at(
        &self,
        spots: &[MapSpot],
        viewer: Uuid,
        scopes: Option<&Scopes>,
    ) -> AppResult<HashMap<Uuid, MapEntry>> {
        let open = |scope| scopes.is_none_or(|scopes| scopes.allows(scope));
        if !self.map_scope().is_some_and(open) {
            return Ok(HashMap::new());
        }
        let ids: HashSet<Uuid> = spots.iter().map(|spot| spot.subject_id).collect();
        let entries = self.map_entries(&Vec::from_iter(ids), viewer).await?;
        let shown = spots.iter().filter_map(|spot| Some((spot.where_id, entries.get(&spot.subject_id)?.clone())));
        Ok(shown.collect())
    }

    /// The scope an API token needs before a map gives it any of
    /// [`Self::map_entries`]: the one the domain's own reads take, so that the
    /// map opens nothing they keep shut. `None`: there are none.
    fn map_scope(&self) -> Option<&'static str> {
        None
    }

    /// The subjects of this type made from this source: a video, a stream, or
    /// (`SUBJECT_TYPE_USER`) anything of that account's. For whoever has to
    /// look again at what it shows once the source reaches fewer people. A
    /// type that [follows a source](Self::follows_a_source) answers.
    async fn made_from(&self, _source_type: SubjectType, _source_id: Uuid) -> AppResult<Vec<Uuid>> {
        Ok(Vec::new())
    }

    /// Of `ids`, the subjects that are there for `viewer` (`None`: a visitor)
    /// right now: they may see it, find it without having been given its link
    /// (an unlisted one is not there), and it was not removed. Each with its
    /// owner as [`SubjectInfo::owner_id`] names them. A moderator of the site
    /// gets no more than anybody. What shows copies of
    /// subjects (search) or must vanish together with one (a pin) asks this
    /// each time it shows them, through `tokuly_social::sight`, which adds
    /// what holds for every domain: nothing across a block, nothing of a
    /// suspended account. Asks one by one unless the domain can answer for all
    /// at once; one whose subjects are searched must.
    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        seen_one_by_one(self, ids, viewer).await
    }

    /// The address of the picture `viewer` (`None`: a visitor) gets of each of
    /// `ids` right now, for a type whose picture is content of third people: a
    /// playlist shows one of the videos in it. It is asked for when it is shown
    /// and never stored with a copy of the subject (a search document), because
    /// whether that content is open changes without an event. One without a
    /// picture has no entry.
    async fn pictures_now(&self, _ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, String>> {
        Ok(HashMap::new())
    }

    /// The emoji the owner of each of `ids` marked it with, for whoever draws it
    /// without a picture, where `viewer` (`None`: a visitor) may see it. One
    /// without has no entry.
    async fn emojis_now(&self, _ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, String>> {
        Ok(HashMap::new())
    }

    /// The numbers `viewer` (`None`: a visitor) reads on each of `ids` right
    /// now where a copy of the subject cannot hold them: they are another for
    /// each reader (replies, comments, items), or they move without the copy
    /// being written (members, subscribers). They are those of the subject's own
    /// page. A copy has none of them, and whoever shows it asks for a page at once. One that is gone has no entry.
    async fn numbers_now(&self, _ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Numbers>> {
        Ok(HashMap::new())
    }

    /// What each of `ids` asks for dates, and how many answered, as its page
    /// says it to `viewer` (`None`: a visitor) right now: for the card of a
    /// link to a date poll. One that is not there for them has no entry, and
    /// neither has any other kind.
    async fn asked_dates_now(&self, _ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, AskedDates>> {
        Ok(HashMap::new())
    }

    /// Of `ids`, the subjects whose author keeps their words behind a content
    /// warning right now, each with what names it to `viewer` instead. Whoever
    /// stores a copy of a subject's words (an inbox entry, a search document)
    /// asks when it shows the copy: the warning may be younger than that.
    async fn behind_warning(&self, _ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Localized>> {
        Ok(HashMap::new())
    }

    /// What the subject says to `viewer` right now, for a push that quotes it
    /// (`NotificationRequest::quoting`); `None` when it is not there for them
    /// (any more). A domain whose words must not outlive the subject in copies
    /// answers.
    async fn words(&self, _id: Uuid, _viewer: Uuid) -> AppResult<Option<SubjectWords>> {
        Ok(None)
    }

    /// What is going on, at this moment, with a subject that [`Self::resolve`]
    /// just answered for `viewer`. Domains whose content happens at a time (a
    /// stream, a plan, an event, an audio room, a watch party) answer; the rest
    /// are timeless. A subject that only still resolves for the viewer so that
    /// they can report it (they were removed, it was taken back or deleted) is
    /// [`SubjectState::Removed`]: how it goes on is not theirs to know.
    async fn state(&self, _id: Uuid, _viewer: Option<Uuid>) -> AppResult<SubjectState> {
        Ok(SubjectState::Timeless)
    }

    /// What links to `ids` show `viewer`: the card, or its title in a line of
    /// text ([`crate::link_names`]). A subject that is not there for them, or
    /// is [`SubjectState::Removed`], has no entry. The same answers as
    /// [`Self::resolve`] and [`Self::state`], which it asks one by one; a
    /// domain whose things are linked often answers for all at once, since a
    /// page of notifications or search results asks for as many as it has
    /// links. The picture of [`Self::pictures_now`] is not in it:
    /// [`Subjects::cards`] adds the picture.
    async fn cards(&self, ids: &[String], viewer: Option<Uuid>) -> AppResult<Cards> {
        let asked = futures::stream::iter(ids.to_vec()).map(|id| async move {
            let info = match self.resolve(&id, viewer).await {
                Ok(Some(info)) => info,
                Ok(None) => return Ok(None),
                Err(error) if error.is_absent() => return Ok(None),
                Err(error) => return Err(error),
            };
            let state = self.state(info.id, viewer).await?;
            Ok((state != SubjectState::Removed).then_some((id, (info, state))))
        });
        let found: Vec<Option<_>> = asked.buffer_unordered(CARDS_AT_ONCE).try_collect().await?;
        Ok(found.into_iter().flatten().collect())
    }

    /// A denormalized counter on the subject changed, e.g. `"comment_count"`
    /// or `"like_count"`. Domains that keep such counters apply the delta.
    async fn counter_changed(&self, _id: Uuid, _counter: &str, _delta: i64) -> AppResult<()> {
        Ok(())
    }
}

/// [`SubjectResolver::seen_among`] for a domain, or one type of a domain, that
/// has no answer for many at once.
pub async fn seen_one_by_one<R: SubjectResolver + ?Sized>(
    resolver: &R,
    ids: &[Uuid],
    viewer: Option<Uuid>,
) -> AppResult<Seen> {
    let asked = futures::stream::iter(ids.to_vec()).map(|id| async move {
        let Some(info) = resolver.resolve(&id.to_string(), viewer).await? else { return Ok::<_, AppError>(None) };
        Ok((resolver.state(id, viewer).await? != SubjectState::Removed).then_some((id, info.owner_id)))
    });
    let seen: Vec<Option<_>> = asked.buffer_unordered(CARDS_AT_ONCE).try_collect().await?;
    Ok(seen.into_iter().flatten().collect())
}

/// [`SubjectResolver::words`].
#[derive(Debug, Clone)]
pub struct SubjectWords {
    pub text: Localized,
    pub image_url: Option<String>,
}

pub struct Subjects {
    db: PgPool,
    resolvers: RwLock<HashMap<i32, Arc<dyn SubjectResolver>>>,
}

impl SubjectState {
    /// The state at `now` of something that runs from `starts_at` to
    /// `ends_at`; without a start it is not happening at any time.
    pub fn at(now: Time, starts_at: Option<Time>, ends_at: Option<Time>) -> Self {
        if ends_at.is_some_and(|ends_at| ends_at <= now) {
            return Self::Ended;
        }
        match starts_at {
            None => Self::Timeless,
            Some(starts_at) if starts_at <= now => Self::OnAir,
            Some(_) => Self::Upcoming,
        }
    }
}

impl Subjects {
    pub fn new(db: PgPool) -> Self {
        Self { db, resolvers: RwLock::default() }
    }

    pub fn register(&self, subject_type: SubjectType, resolver: Arc<dyn SubjectResolver>) {
        self.resolvers.write().insert(subject_type as i32, resolver);
    }

    fn resolver(&self, subject_type: SubjectType) -> AppResult<Arc<dyn SubjectResolver>> {
        self.resolvers.read().get(&(subject_type as i32)).cloned().ok_or_else(|| {
            AppError::invalid("UNSUPPORTED_SUBJECT", format!("unsupported subject type {subject_type:?}"))
        })
    }

    /// Resolves a subject or fails with `not_found`.
    pub async fn resolve(&self, subject_type: SubjectType, id: &str, viewer: Option<Uuid>) -> AppResult<SubjectInfo> {
        self.resolver(subject_type)?
            .resolve(id, viewer)
            .await?
            .ok_or_else(|| AppError::not_found("SUBJECT_NOT_FOUND", "the item does not exist or is not visible to you"))
    }

    /// [`Self::resolve`] for `viewer` who makes this call themselves, and may
    /// be of site moderation: what is not there for them as a viewer, `role`
    /// may open (see [`SubjectResolver::resolve_for_staff`]). Never for a list,
    /// a card or anything that runs without the person having asked for this.
    pub async fn resolve_asked_for(
        &self,
        subject_type: SubjectType,
        id: &str,
        viewer: Option<Uuid>,
        role: &SiteRole,
    ) -> AppResult<SubjectInfo> {
        match self.resolve(subject_type, id, viewer).await {
            Err(error) if error.is_not_found() => {
                self.resolver(subject_type)?.resolve_for_staff(id, viewer, role).await?.ok_or(error)
            }
            answer => answer,
        }
    }

    /// Whether staff find every subject of this type
    /// ([`SubjectResolver::open_to_staff`]).
    pub fn open_to_staff(&self, subject_type: SubjectType) -> bool {
        self.resolver(subject_type).is_ok_and(|resolver| resolver.open_to_staff())
    }

    /// Whether the resolver of this type has the last word on blocks
    /// ([`SubjectResolver::decides_on_blocks`]).
    pub fn decides_on_blocks(&self, subject_type: SubjectType) -> bool {
        self.resolver(subject_type).is_ok_and(|resolver| resolver.decides_on_blocks())
    }

    /// Resolves a subject for filing a report (see
    /// [`SubjectResolver::resolve_for_report`]) or fails with `not_found`.
    pub async fn resolve_for_report(
        &self,
        subject_type: SubjectType,
        id: &str,
        viewer: Option<Uuid>,
    ) -> AppResult<SubjectInfo> {
        self.resolver(subject_type)?
            .resolve_for_report(id, viewer)
            .await?
            .ok_or_else(|| AppError::not_found("SUBJECT_NOT_FOUND", "the item does not exist or is not visible to you"))
    }

    /// Has the owning domain keep the subject from going while a report about
    /// it is filed on this transaction (see
    /// [`SubjectResolver::lock_for_report`]), or fails with `not_found` when it
    /// is gone.
    pub async fn lock_for_report(&self, conn: &mut PgConnection, subject_type: SubjectType, id: Uuid) -> AppResult<()> {
        if self.resolver(subject_type)?.lock_for_report(conn, id).await? {
            return Ok(());
        }
        Err(AppError::not_found("SUBJECT_NOT_FOUND", "the item is gone; there is nothing left to report"))
    }

    /// Whether this server cannot read the subject (see
    /// [`SubjectResolver::is_sealed`]).
    pub async fn is_sealed(&self, conn: &mut PgConnection, subject_type: SubjectType, id: Uuid) -> AppResult<bool> {
        self.resolver(subject_type)?.is_sealed(conn, id).await
    }

    /// Checks what a reporter's device says of a sealed subject (see
    /// [`SubjectResolver::check_openings`]).
    pub async fn check_openings(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        id: Uuid,
        openings: Vec<Opening>,
    ) -> AppResult<Vec<Opened>> {
        self.resolver(subject_type)?.check_openings(conn, id, openings).await
    }

    /// What a report about the subject takes along of its chat (see
    /// [`SubjectResolver::chat_instructions`]).
    pub async fn chat_instructions(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        id: Uuid,
    ) -> AppResult<Option<ChatInstructions>> {
        self.resolver(subject_type)?.chat_instructions(conn, id).await
    }

    /// Where the original of a subject from another server is (see
    /// [`SubjectResolver::original_url`]).
    pub async fn original_url(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        id: Uuid,
    ) -> AppResult<Option<String>> {
        self.resolver(subject_type)?.original_url(conn, id).await
    }

    /// What a subject, by type number, says to `viewer` right now (see
    /// [`SubjectResolver::words`]).
    pub async fn words(&self, subject: (i32, Uuid), viewer: Uuid) -> AppResult<Option<SubjectWords>> {
        let Some(subject_type) = SubjectType::from_i32(subject.0) else { return Ok(None) };
        self.resolver(subject_type)?.words(subject.1, viewer).await
    }

    /// The subject types whose copies have to be asked about when they are
    /// shown ([`Self::withheld`]): those that follow a source, and those that
    /// can be for adults only.
    pub fn asked_when_shown(&self) -> Vec<SubjectType> {
        let resolvers = self.resolvers.read();
        let asked = resolvers.iter().filter(|(_, it)| it.follows_a_source() || it.marks().is_some());
        asked.filter_map(|(kind, _)| SubjectType::from_i32(*kind)).collect()
    }

    /// Where the domain of `subject_type` marks what is for adults only.
    pub fn marks(&self, subject_type: SubjectType) -> Option<Marks> {
        self.resolvers.read().get(&(subject_type as i32)).and_then(|resolver| resolver.marks())
    }

    /// The subject types made from something else (see
    /// [`SubjectResolver::follows_a_source`]).
    fn following_a_source(&self) -> Vec<SubjectType> {
        let resolvers = self.resolvers.read();
        let following = resolvers.iter().filter(|(_, resolver)| resolver.follows_a_source());
        following.filter_map(|(kind, _)| SubjectType::from_i32(*kind)).collect()
    }

    /// Of `subjects` (type and ID, as stored), the IDs that must not be shown
    /// to `viewer` right now: they are for adults only
    /// ([`crate::adults_only`]), or withheld because of what they were made
    /// from ([`SubjectResolver::withheld_by_source`]). Asks once per type, and
    /// only about the types of [`Self::asked_when_shown`].
    pub async fn withheld(
        &self,
        subjects: impl IntoIterator<Item = (i32, Uuid)>,
        viewer: Option<Uuid>,
    ) -> AppResult<HashSet<Uuid>> {
        let mut asked: HashMap<i32, HashSet<Uuid>> = HashMap::new();
        for (kind, id) in subjects {
            asked.entry(kind).or_default().insert(id);
        }
        let mut withheld = HashSet::new();
        for (kind, ids) in asked {
            let Some(resolver) = self.resolvers.read().get(&kind).cloned() else { continue };
            let ids = Vec::from_iter(ids);
            if let Some(marks) = resolver.marks() {
                withheld.extend(adults_only::withheld(&self.db, marks, &ids, viewer).await?);
            }
            if resolver.follows_a_source() {
                withheld.extend(resolver.withheld_by_source(&ids, viewer).await?);
            }
        }
        Ok(withheld)
    }

    /// Of `subjects` (type and ID, as stored), those whose words are behind a
    /// content warning right now, with what names them to `viewer` (see
    /// [`SubjectResolver::behind_warning`]). A type this process does not
    /// serve has nobody to ask.
    pub async fn behind_warning(
        &self,
        subjects: impl IntoIterator<Item = (i32, Uuid)>,
        viewer: Option<Uuid>,
    ) -> AppResult<HashMap<Uuid, Localized>> {
        let mut asked: HashMap<i32, HashSet<Uuid>> = HashMap::new();
        for (kind, id) in subjects {
            asked.entry(kind).or_default().insert(id);
        }
        let mut warned = HashMap::new();
        for (kind, ids) in asked {
            let resolver = self.resolvers.read().get(&kind).cloned();
            if let Some(resolver) = resolver {
                warned.extend(resolver.behind_warning(&Vec::from_iter(ids), viewer).await?);
            }
        }
        Ok(warned)
    }

    /// Of `spots` (each with its subject's type, as stored), by `Where`, what a
    /// map gives `viewer` of those whose own domain says it (see
    /// [`SubjectResolver::map_entries_at`]). `scopes`: of the API token that
    /// asks; `None` for the viewer themselves.
    pub async fn map_entries(
        &self,
        spots: impl IntoIterator<Item = (i32, MapSpot)>,
        viewer: Uuid,
        scopes: Option<&Scopes>,
    ) -> AppResult<HashMap<Uuid, MapEntry>> {
        let mut asked: HashMap<i32, Vec<MapSpot>> = HashMap::new();
        for (kind, spot) in spots {
            asked.entry(kind).or_default().push(spot);
        }
        let mut entries = HashMap::new();
        for (kind, spots) in asked {
            let resolver = self.resolvers.read().get(&kind).cloned();
            if let Some(resolver) = resolver {
                entries.extend(resolver.map_entries_at(&spots, viewer, scopes).await?);
            }
        }
        Ok(entries)
    }

    /// Everything made from this source, by type (see
    /// [`SubjectResolver::made_from`]).
    pub async fn made_from(
        &self,
        source_type: SubjectType,
        source_id: Uuid,
    ) -> AppResult<Vec<(SubjectType, Vec<Uuid>)>> {
        let mut made = Vec::new();
        for kind in self.following_a_source() {
            let ids = self.resolver(kind)?.made_from(source_type, source_id).await?;
            if !ids.is_empty() {
                made.push((kind, ids));
            }
        }
        Ok(made)
    }

    /// Of `ids`, those that are there for `viewer` right now, as their domain
    /// answers (see [`SubjectResolver::seen_among`]). Whoever shows them asks
    /// `tokuly_social::sight::seen` instead.
    pub async fn seen_among(&self, subject_type: SubjectType, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        self.resolver(subject_type)?.seen_among(ids, viewer).await
    }

    /// The pictures of `ids` that are not their own (see
    /// [`SubjectResolver::pictures_now`]).
    pub async fn pictures_now(
        &self,
        subject_type: SubjectType,
        ids: &[Uuid],
        viewer: Option<Uuid>,
    ) -> AppResult<HashMap<Uuid, String>> {
        self.resolver(subject_type)?.pictures_now(ids, viewer).await
    }

    /// The emojis `ids` are marked with (see [`SubjectResolver::emojis_now`]).
    pub async fn emojis_now(
        &self,
        subject_type: SubjectType,
        ids: &[Uuid],
        viewer: Option<Uuid>,
    ) -> AppResult<HashMap<Uuid, String>> {
        self.resolver(subject_type)?.emojis_now(ids, viewer).await
    }

    /// The numbers `viewer` reads on `ids` (see
    /// [`SubjectResolver::numbers_now`]).
    pub async fn numbers_now(
        &self,
        subject_type: SubjectType,
        ids: &[Uuid],
        viewer: Option<Uuid>,
    ) -> AppResult<HashMap<Uuid, Numbers>> {
        self.resolver(subject_type)?.numbers_now(ids, viewer).await
    }

    /// The dates `ids` ask for (see [`SubjectResolver::asked_dates_now`]).
    pub async fn asked_dates_now(
        &self,
        subject_type: SubjectType,
        ids: &[Uuid],
        viewer: Option<Uuid>,
    ) -> AppResult<HashMap<Uuid, AskedDates>> {
        self.resolver(subject_type)?.asked_dates_now(ids, viewer).await
    }

    /// The state of a subject the caller resolved for `viewer` (see
    /// [`SubjectResolver::state`]).
    pub async fn state(&self, subject_type: SubjectType, id: Uuid, viewer: Option<Uuid>) -> AppResult<SubjectState> {
        self.resolver(subject_type)?.state(id, viewer).await
    }

    /// What links to `ids` show `viewer` (see [`SubjectResolver::cards`]). A
    /// card is asked for when it is shown, so a picture that comes from other
    /// content ([`SubjectResolver::pictures_now`]) is on it too.
    pub async fn cards(&self, subject_type: SubjectType, ids: &[String], viewer: Option<Uuid>) -> AppResult<Cards> {
        let resolver = self.resolver(subject_type)?;
        let mut cards = resolver.cards(ids, viewer).await?;
        let mut bare: Vec<Uuid> =
            cards.values().filter(|(info, _)| info.image_url.is_none()).map(|(info, _)| info.id).collect();
        bare.sort_unstable();
        bare.dedup();
        if !bare.is_empty() {
            let pictures = resolver.pictures_now(&bare, viewer).await?;
            for (info, _) in cards.values_mut().filter(|(info, _)| info.image_url.is_none()) {
                info.image_url = pictures.get(&info.id).cloned();
            }
        }
        Ok(cards)
    }

    pub async fn counter_changed(
        &self,
        subject_type: SubjectType,
        id: Uuid,
        counter: &str,
        delta: i64,
    ) -> AppResult<()> {
        // Take the resolver out first: the lock guard must not live across the
        // await (it would make this future !Send, unusable in spawned tasks).
        let resolver = self.resolvers.read().get(&(subject_type as i32)).cloned();
        match resolver {
            Some(resolver) => resolver.counter_changed(id, counter, delta).await,
            None => Ok(()),
        }
    }

    pub fn is_registered(&self, subject_type: SubjectType) -> bool {
        self.resolvers.read().contains_key(&(subject_type as i32))
    }
}

#[cfg(test)]
mod tests {
    use chrono::{Duration, Utc};

    use super::SubjectState::{self, *};

    #[test]
    fn what_has_a_start_is_announced_on_and_over() {
        let now = Utc::now();
        let hour = |hours| Some(now + Duration::hours(hours));
        for (starts_at, ends_at, expected) in [
            (hour(1), hour(2), Upcoming),
            (hour(1), None, Upcoming),
            (hour(-1), hour(1), OnAir),
            (hour(0), hour(1), OnAir),
            (hour(-1), None, OnAir),
            (hour(-2), hour(-1), Ended),
            (hour(-2), hour(0), Ended),
            (None, None, Timeless),
        ] {
            assert_eq!(SubjectState::at(now, starts_at, ends_at), expected, "{starts_at:?} to {ends_at:?}");
        }
    }
}
