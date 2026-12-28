//! The notification inbox: storage and conversion to API messages.
//!
//! An entry keeps its title and body in both languages; which one a reader
//! sees is decided when the entry is read ([`NotificationRow::to_proto`]).
//!
//! Entries of one user that share a collapse key are one row: a newer event
//! overwrites the content, moves the entry to the top and marks it unread
//! again ([`upsert`]).
//!
//! An entry about something made from other content (a short from a clip) is
//! not in the inbox while that is kept from its recipient ([`Withheld`]): no
//! list, count, event, push or export has it, and what acts on the whole inbox
//! passes it by. It is there again when its source opens.
//!
//! An entry that says where somebody was (a check-in's) stays when its
//! recipient may no longer know that, without the place: they were told that
//! something happened, and the entry or a count that vanished would say that
//! they were shut out. Whether they may is asked on every way out
//! ([`without_places`], [`settle_place`]).
use std::collections::{HashMap, HashSet};

use futures::{StreamExt as _, TryStreamExt as _};
use sqlx::{PgExecutor, Postgres, Transaction};
use tokuly_core::{
    language::is_japanese,
    link_names::NamedLinks,
    outbound::{Emojis, Localized, TellsWhere},
    prelude::*,
};
use tokuly_proto::{
    common::{Image, LocalizedText, SubjectRef, UserSummary},
    notify::{Notification, NotificationEmoji, NotificationReceived, UnreadCount},
};

use crate::warnings;

/// Columns of [`NotificationRow`], for `SELECT` and `RETURNING`.
macro_rules! notification_columns {
    () => {
        "id, user_id, kind, category, actor_id, actor_unnamed, title_ja, title_en, body_ja, body_en, image_url, path, \
         subject_type, subject_id, collapse_key, data, urgent, group_count, read_at, occurred_at, \
         where_id, without_where_ja, without_where_en, without_where_path, emojis"
    };
}
pub(crate) use notification_columns;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct NotificationRow {
    pub id: Uuid,
    pub user_id: Uuid,
    pub kind: String,
    pub category: String,
    pub actor_id: Option<Uuid>,
    /// `actor_id` must not be shown to the recipient (see the column).
    pub actor_unnamed: bool,
    pub title_ja: String,
    pub title_en: String,
    pub body_ja: String,
    pub body_en: String,
    pub image_url: Option<String>,
    pub path: tokuly_core::pages::PagePath,
    pub subject_type: Option<i32>,
    pub subject_id: Option<Uuid>,
    pub collapse_key: Option<String>,
    pub data: serde_json::Value,
    pub urgent: bool,
    pub group_count: i32,
    pub read_at: Option<Time>,
    pub occurred_at: Time,
    /// The title, the body and the path say where somebody was: this `Where`.
    pub where_id: Option<Uuid>,
    /// The title and path for a recipient who may not have it.
    pub without_where_ja: Option<String>,
    pub without_where_en: Option<String>,
    pub without_where_path: Option<tokuly_core::pages::PagePath>,
    /// The custom emoji of another server the title and body name.
    pub emojis: sqlx::types::Json<Emojis>,
}

impl NotificationRow {
    pub fn title(&self) -> Localized {
        Localized::new(&self.title_ja, &self.title_en)
    }

    /// What the entry says of where somebody was, and instead of it.
    pub fn tells_where(&self) -> Option<TellsWhere> {
        Some(TellsWhere {
            // (An older entry whose check-in is not known: nobody may have it.)
            where_id: self.where_id.unwrap_or_default(),
            title: Localized::new(self.without_where_ja.as_deref()?, self.without_where_en.as_deref()?),
            path: self.without_where_path.clone()?,
        })
    }

    pub fn body(&self) -> Localized {
        Localized::new(&self.body_ja, &self.body_en)
    }

    /// Who the recipient may be shown as having caused the entry: nobody
    /// when the producer leaves the actor unnamed.
    pub fn shown_actor_id(&self) -> Option<Uuid> {
        self.actor_id.filter(|_| !self.actor_unnamed)
    }

    /// The entry as its recipient sees it, in their language, with what the
    /// links in it name to them (`links`). `actor` is dropped for an unnamed
    /// actor, whatever the caller passes.
    pub fn to_proto(&self, locale: &str, links: &NamedLinks, actor: Option<UserSummary>) -> Notification {
        let actor = actor.filter(|_| !self.actor_unnamed);
        let subject = match (self.subject_type, self.subject_id) {
            (Some(subject_type), Some(id)) => {
                Some(SubjectRef { r#type: subject_type.into(), id: id.to_string(), ..Default::default() })
            }
            _ => None,
        };
        Notification {
            id: self.id.to_string(),
            kind: self.kind.clone(),
            category: self.category.clone(),
            actor: actor.into(),
            title: links.in_line(self.title().pick(locale), locale),
            body: links.in_line(self.body().pick(locale), locale),
            image_url: self.image_url.clone().unwrap_or_default(),
            path: self.path.to_string(),
            subject: subject.into(),
            collapse_key: self.collapse_key.clone().unwrap_or_default(),
            group_count: self.group_count,
            urgent: self.urgent,
            actor_unnamed: self.actor_unnamed && self.actor_id.is_some(),
            read: self.read_at.is_some(),
            read_at: opt_ts(self.read_at),
            occurred_at: ts(self.occurred_at),
            emojis: self
                .emojis
                .iter()
                .map(|(name, url)| NotificationEmoji {
                    name: name.clone(),
                    image: Some(Image { url: url.clone(), ..Default::default() }).into(),
                    ..Default::default()
                })
                .collect(),
            data_json: if self.data.is_null() { String::new() } else { self.data.to_string() },
            ..Default::default()
        }
    }
}

/// A notification about to enter an inbox.
pub struct NewNotification<'a> {
    pub user_id: Uuid,
    pub kind: &'a str,
    pub category: &'a str,
    pub actor_id: Option<Uuid>,
    pub actor_unnamed: bool,
    pub title: &'a Localized,
    pub body: &'a Localized,
    pub image_url: Option<&'a str>,
    pub path: &'a tokuly_core::pages::PagePath,
    pub subject: Option<(i32, Uuid)>,
    pub collapse_key: Option<&'a str>,
    pub data: &'a serde_json::Value,
    /// What the entry refers to ([`crate::withdraw::refs_of`]).
    pub refs: &'a [Uuid],
    pub urgent: bool,
    pub occurred_at: Time,
    /// When its event was committed: which of two with one collapse key is the later.
    pub committed_at: Time,
    pub tells_where: Option<&'a TellsWhere>,
    pub emojis: &'a Emojis,
}

/// Stores a notification, replacing the user's entry with the same collapse
/// key if there is one.
///
/// Returns `None` when the entry already reflects an event that committed
/// *later*: events of one key can be handled out of order, and an older one must not overwrite
/// what the user already saw.
pub async fn upsert(
    tx: &mut Transaction<'_, Postgres>,
    new: &NewNotification<'_>,
) -> AppResult<Option<NotificationRow>> {
    let row = sqlx::query_as(concat!(
        "INSERT INTO notifications
            (user_id, kind, category, actor_id, title_ja, title_en, body_ja, body_en, image_url, path,
             subject_type, subject_id, collapse_key, data, refs, urgent, occurred_at, actor_unnamed,
             where_id, without_where_ja, without_where_en, without_where_path, committed_at, emojis)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
         ON CONFLICT (user_id, collapse_key) WHERE collapse_key IS NOT NULL DO UPDATE SET
            kind = EXCLUDED.kind, category = EXCLUDED.category, actor_id = EXCLUDED.actor_id,
            actor_unnamed = EXCLUDED.actor_unnamed,
            title_ja = EXCLUDED.title_ja, title_en = EXCLUDED.title_en,
            body_ja = EXCLUDED.body_ja, body_en = EXCLUDED.body_en,
            image_url = EXCLUDED.image_url, path = EXCLUDED.path,
            subject_type = EXCLUDED.subject_type, subject_id = EXCLUDED.subject_id,
            data = EXCLUDED.data, where_id = EXCLUDED.where_id,
            without_where_ja = EXCLUDED.without_where_ja, without_where_en = EXCLUDED.without_where_en,
            without_where_path = EXCLUDED.without_where_path, emojis = EXCLUDED.emojis,
            -- Unread, the entry stands for every event folded in since it was
            -- read, so it refers to what all of them refer to.
            refs = CASE WHEN notifications.read_at IS NULL
                        THEN ARRAY(SELECT DISTINCT r FROM unnest(notifications.refs || EXCLUDED.refs) AS r ORDER BY r)
                        ELSE EXCLUDED.refs END,
            urgent = EXCLUDED.urgent, occurred_at = EXCLUDED.occurred_at,
            committed_at = EXCLUDED.committed_at,
            -- The count restarts once the user has seen the entry.
            group_count = CASE WHEN notifications.read_at IS NULL THEN notifications.group_count + 1 ELSE 1 END,
            read_at = NULL
         WHERE COALESCE(notifications.committed_at, notifications.occurred_at) <= EXCLUDED.committed_at
         RETURNING ",
        notification_columns!()
    ))
    .bind(new.user_id)
    .bind(new.kind)
    .bind(new.category)
    .bind(new.actor_id)
    .bind(&new.title.ja)
    .bind(&new.title.en)
    .bind(&new.body.ja)
    .bind(&new.body.en)
    .bind(new.image_url)
    .bind(new.path)
    .bind(new.subject.map(|(subject_type, _)| subject_type))
    .bind(new.subject.map(|(_, id)| id))
    .bind(new.collapse_key)
    .bind(new.data)
    .bind(new.refs)
    .bind(new.urgent)
    .bind(new.occurred_at)
    .bind(new.actor_unnamed)
    .bind(new.tells_where.map(|tells| tells.where_id))
    .bind(new.tells_where.map(|tells| &tells.title.ja))
    .bind(new.tells_where.map(|tells| &tells.title.en))
    .bind(new.tells_where.map(|tells| &tells.path))
    .bind(new.committed_at)
    .bind(sqlx::types::Json(new.emojis))
    .fetch_optional(&mut **tx)
    .await?;
    Ok(row)
}

/// The entry, if an event that committed later than `since` has replaced what
/// it said then.
pub async fn changed_since<'e, E: PgExecutor<'e>>(
    executor: E,
    id: Uuid,
    since: Time,
) -> AppResult<Option<NotificationRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        notification_columns!(),
        " FROM notifications WHERE id = $1 AND COALESCE(committed_at, occurred_at) > $2"
    ))
    .bind(id)
    .bind(since)
    .fetch_optional(executor)
    .await?)
}

/// The subjects of a user's entries that are kept from them right now because
/// of what they were made from (`Subjects::withheld`): every
/// statement about the inbox leaves their entries out ([`not_withheld!`]).
#[derive(Debug, Clone, Default)]
pub struct Withheld(Vec<Uuid>);

impl Withheld {
    /// Of all the entries of `user_id`.
    pub async fn of(core: &Core, user_id: Uuid) -> AppResult<Self> {
        Self::ask(core, user_id, false, None).await
    }

    /// Of the unread ones, and of `about`, the subject of one about to be stored.
    pub async fn of_unread(core: &Core, user_id: Uuid, about: Option<(i32, Uuid)>) -> AppResult<Self> {
        Self::ask(core, user_id, true, about).await
    }

    async fn ask(core: &Core, user_id: Uuid, unread: bool, about: Option<(i32, Uuid)>) -> AppResult<Self> {
        let kinds: Vec<i32> = core.subjects.asked_when_shown().into_iter().map(|kind| kind as i32).collect();
        if kinds.is_empty() {
            return Ok(Self::default());
        }
        let mut subjects: HashSet<(i32, Uuid)> = sqlx::query_as(
            "SELECT DISTINCT subject_type, subject_id FROM notifications
             WHERE user_id = $1 AND subject_type = ANY($2) AND subject_id IS NOT NULL AND (NOT $3 OR read_at IS NULL)",
        )
        .bind(user_id)
        .bind(kinds)
        .bind(unread)
        .fetch_all(&core.db)
        .await?
        .into_iter()
        .collect();
        subjects.extend(about);
        Ok(Self(core.subjects.withheld(subjects, Some(user_id)).await?.into_iter().collect()))
    }

    pub fn contains(&self, subject_id: Option<Uuid>) -> bool {
        subject_id.is_some_and(|id| self.0.contains(&id))
    }

    /// What [`not_withheld!`] binds.
    pub fn ids(&self) -> &[Uuid] {
        &self.0
    }
}

/// How many inboxes are asked about at once when many change together.
const INBOXES_AT_ONCE: usize = 8;

/// [`Withheld::of_unread`] of many users, as (user, subject): asks only for
/// those with an unread entry something could be withheld of.
pub(crate) async fn unread_withheld_among(core: &Core, users: &[Uuid]) -> AppResult<Vec<(Uuid, Uuid)>> {
    let kinds: Vec<i32> = core.subjects.asked_when_shown().into_iter().map(|kind| kind as i32).collect();
    if kinds.is_empty() {
        return Ok(Vec::new());
    }
    let doubtful: Vec<Uuid> = sqlx::query_scalar(
        "SELECT DISTINCT user_id FROM notifications
         WHERE user_id = ANY($1) AND subject_type = ANY($2) AND subject_id IS NOT NULL AND read_at IS NULL",
    )
    .bind(users)
    .bind(kinds)
    .fetch_all(&core.db)
    .await?;
    let asked: Vec<(Uuid, Withheld)> = futures::stream::iter(doubtful)
        .map(|user_id| async move { AppResult::Ok((user_id, Withheld::of_unread(core, user_id, None).await?)) })
        .buffer_unordered(INBOXES_AT_ONCE)
        .try_collect()
        .await?;
    Ok(asked.into_iter().flat_map(|(user_id, withheld)| withheld.0.into_iter().map(move |id| (user_id, id))).collect())
}

/// `AND <the entry is not about something withheld>`, for [`Withheld::ids`]
/// bound at the given place.
macro_rules! not_withheld {
    ($ids:literal) => {
        concat!(" AND (subject_id IS NULL OR subject_id <> ALL(", $ids, ")) ")
    };
}
pub(crate) use not_withheld;

/// Unread entries of a user, in total and per category, without `withheld`.
pub async fn unread_count<'e, E: PgExecutor<'e>>(
    executor: E,
    user_id: Uuid,
    withheld: &Withheld,
) -> AppResult<UnreadCount> {
    let rows: Vec<(String, i64)> = sqlx::query_as(concat!(
        "SELECT category, count(*) FROM notifications WHERE user_id = $1 AND read_at IS NULL",
        not_withheld!("$2"),
        "GROUP BY category"
    ))
    .bind(user_id)
    .bind(withheld.ids())
    .fetch_all(executor)
    .await?;
    let mut unread = UnreadCount::default();
    for (category, count) in rows {
        let count = count.clamp(0, i32::MAX as i64) as i32;
        unread.total = unread.total.saturating_add(count);
        unread.by_category.insert(category, count);
    }
    Ok(unread)
}

/// [`unread_count`] of an inbox as it is now.
pub async fn unread_now(core: &Core, user_id: Uuid) -> AppResult<UnreadCount> {
    let withheld = Withheld::of_unread(core, user_id, None).await?;
    unread_count(&core.db, user_id, &withheld).await
}

/// Puts `tells`' text in the place of `title`, `body` and `path` unless
/// `recipient` may have the `Where` right now.
pub async fn settle_place(
    core: &Core,
    recipient: Uuid,
    tells: Option<&TellsWhere>,
    title: &mut Localized,
    body: &mut Localized,
    path: &mut tokuly_core::pages::PagePath,
) -> AppResult<()> {
    let Some(tells) = tells else { return Ok(()) };
    if !core.wheres.seen(recipient, &[tells.where_id]).await?.contains_key(&tells.where_id) {
        *title = tells.title.clone();
        *body = Localized::default();
        *path = tells.path.clone();
    }
    Ok(())
}

/// Takes out of `rows`, entries of `recipient`, the places they may not know
/// right now.
pub(crate) async fn without_places(core: &Core, recipient: Uuid, rows: &mut [NotificationRow]) -> AppResult<()> {
    let told: Vec<Uuid> = rows.iter().filter_map(NotificationRow::tells_where).map(|tells| tells.where_id).collect();
    let seen = core.wheres.seen(recipient, &told).await?;
    for row in rows {
        if let Some(tells) = row.tells_where().filter(|tells| !seen.contains_key(&tells.where_id)) {
            (row.title_ja, row.title_en, row.path) = (tells.title.ja, tells.title.en, tells.path);
            (row.body_ja, row.body_en) = Default::default();
        }
    }
    Ok(())
}

/// Entries as their recipient may see them now, with their actors' summaries
/// and with the warning of what has one in place of its words.
struct Shown {
    rows: Vec<NotificationRow>,
    actors: HashMap<Uuid, UserSummary>,
    links: NamedLinks,
}

impl Shown {
    /// The entries of `user_id`, to be said in `languages`.
    async fn read(core: &Core, user_id: Uuid, rows: &[NotificationRow], languages: &[&str]) -> AppResult<Self> {
        let mut rows = rows.to_vec();
        warnings::cover(core, user_id, &mut rows).await?;
        without_places(core, user_id, &mut rows).await?;
        // An unnamed actor is not even looked up.
        let mut actor_ids: Vec<Uuid> = rows.iter().filter_map(NotificationRow::shown_actor_id).collect();
        actor_ids.sort_unstable();
        actor_ids.dedup();
        let actors = tokuly_identity::summaries(core, &actor_ids).await?;
        let texts: Vec<Localized> = rows.iter().flat_map(|row| [row.title(), row.body()]).collect();
        let mut said = Vec::with_capacity(texts.len() * languages.len());
        for language in languages {
            said.extend(texts.iter().map(|text| text.pick(language)));
        }
        let links = core.link_names.read(core.cfg.public_url(), Some(user_id), said).await;
        Ok(Self { rows, actors, links })
    }

    fn in_language(&self, language: &str) -> Vec<Notification> {
        let actor = |row: &NotificationRow| row.shown_actor_id().and_then(|id| self.actors.get(&id).cloned());
        self.rows.iter().map(|row| row.to_proto(language, &self.links, actor(row))).collect()
    }
}

/// The entries of `user_id` as API messages in `language`.
pub async fn to_protos(
    core: &Core,
    user_id: Uuid,
    rows: &[NotificationRow],
    language: &str,
) -> AppResult<Vec<Notification>> {
    Ok(Shown::read(core, user_id, rows, &[language]).await?.in_language(language))
}

/// A new entry as its recipient's connections are told of it. None of them
/// asked, and each shows it among entries in its own language: it says its
/// words in both.
pub async fn received(core: &Core, row: &NotificationRow) -> AppResult<NotificationReceived> {
    let language = core.account_language(row.user_id).await?;
    let shown = Shown::read(core, row.user_id, std::slice::from_ref(row), &["ja", "en"]).await?;
    let one = |language: &str| shown.in_language(language).pop().unwrap_or_default();
    let (ja, en) = (one("ja"), one("en"));
    let title = LocalizedText { ja: ja.title.clone(), en: en.title.clone(), ..Default::default() };
    let body = LocalizedText { ja: ja.body.clone(), en: en.body.clone(), ..Default::default() };
    Ok(NotificationReceived {
        notification: if is_japanese(&language) { ja } else { en }.into(),
        title: title.into(),
        body: body.into(),
        ..Default::default()
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row() -> NotificationRow {
        NotificationRow {
            id: Uuid::now_v7(),
            user_id: Uuid::now_v7(),
            kind: "chat.message".into(),
            category: "chat".into(),
            actor_id: None,
            actor_unnamed: false,
            title_ja: "新着メッセージ".into(),
            title_en: "New message".into(),
            body_ja: "やっほー".into(),
            body_en: "Hi there".into(),
            image_url: None,
            path: tokuly_core::pages::chat_conversation("1"),
            subject_type: Some(11),
            subject_id: Some(Uuid::nil()),
            collapse_key: Some("chat:1".into()),
            data: serde_json::json!({ "conversation_id": "1" }),
            urgent: false,
            group_count: 3,
            read_at: None,
            occurred_at: now(),
            where_id: None,
            without_where_ja: None,
            without_where_en: None,
            without_where_path: None,
            emojis: sqlx::types::Json(Emojis::new()),
        }
    }

    #[test]
    fn an_unnamed_actor_is_never_shown() {
        let actor_id = Uuid::now_v7();
        let summary = || UserSummary { id: actor_id.to_string(), handle: "buyer".into(), ..Default::default() };
        let named = NotificationRow { actor_id: Some(actor_id), ..row() };
        assert_eq!(named.shown_actor_id(), Some(actor_id));
        assert_eq!(
            named.to_proto("ja", &NamedLinks::default(), Some(summary())).actor.as_option().map(|a| a.handle.as_str()),
            Some("buyer")
        );
        let unnamed = NotificationRow { actor_unnamed: true, ..named };
        assert_eq!(unnamed.shown_actor_id(), None);
        let proto = unnamed.to_proto("ja", &NamedLinks::default(), Some(summary()));
        assert!(proto.actor.as_option().is_none(), "even when a caller hands one in");
        assert!(proto.actor_unnamed, "clients are told someone did it");
    }

    #[test]
    fn text_follows_the_reader_locale() {
        let row = row();
        let ja = row.to_proto("ja-JP", &NamedLinks::default(), None);
        assert_eq!((ja.title.as_str(), ja.body.as_str()), ("新着メッセージ", "やっほー"));
        let en = row.to_proto("en", &NamedLinks::default(), None);
        assert_eq!((en.title.as_str(), en.body.as_str()), ("New message", "Hi there"));
    }

    #[test]
    fn optional_parts_map_to_empty_fields() {
        let mut row = row();
        let full = row.to_proto("ja", &NamedLinks::default(), None);
        assert!(!full.read && full.read_at.as_option().is_none());
        assert_eq!(full.group_count, 3);
        assert_eq!(full.collapse_key, "chat:1");
        assert_eq!(full.subject.as_option().unwrap().id, Uuid::nil().to_string());
        assert_eq!(full.data_json, r#"{"conversation_id":"1"}"#);

        row.data = serde_json::Value::Null;
        row.subject_id = None;
        row.collapse_key = None;
        row.read_at = Some(now());
        let bare = row.to_proto("ja", &NamedLinks::default(), None);
        assert!(bare.read && bare.read_at.as_option().is_some());
        assert!(bare.subject.as_option().is_none());
        assert!(bare.data_json.is_empty() && bare.collapse_key.is_empty());
    }
}
