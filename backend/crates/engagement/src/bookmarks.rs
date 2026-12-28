//! Bookmarks: everything people saved, in named collections.
//!
//! Every user has two collections that exist from the first time they are
//! needed. Everything they saved ("saved") is in the one: it holds what every
//! other collection of theirs holds, so a subject is saved exactly when it is
//! in it, which is what `subject_stats.bookmark_count` counts, and deleting
//! a collection never unsaves anything. The other is お気に入り ("favorites").
//! The rest they make themselves.
//!
//! A collection is private, or shown to everybody. Somebody else gets of a
//! public one only what they may see themselves, and is not told that there is
//! more. For them it exists while its owner is an account in good standing that
//! no block hides from them.
//!
//! No other domain keeps a saved list: they ask through `core.saves`
//! ([`tokuly_core::saves`]).
use std::{
    collections::{HashMap, HashSet},
    time::Duration,
};

use async_trait::async_trait;
use chrono::{DateTime, Utc};
use sqlx::PgConnection;
use tokuly_core::{
    events,
    prelude::*,
    saves::{SavedAt, Shelf},
};
use tokuly_identity::users;
use tokuly_proto::{
    common::{PageInfo, SubjectType, UserSummary},
    engagement::{Collection, CollectionKind},
};

use crate::{
    Engagement,
    effects::Effects,
    events::{BOOKMARK_CHANGED, BookmarkChanged},
    stats::{self, Counter},
    subjects::{LooseSubject, Subject, SubjectKey},
    text,
};

/// Bookmark changes one user may make per minute.
const CHANGES_PER_MINUTE: u32 = 120;

/// What of somebody else's collection is looked at for its number.
const COUNTED: i64 = 1000;

/// The collection a request names.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Named {
    /// One that everybody has.
    Shelf(Shelf),
    Id(Uuid),
}

impl Named {
    /// An ID names it; without one the kind does, and without either it is everything saved.
    pub(crate) fn of(id: Option<Uuid>, kind: Option<CollectionKind>) -> Self {
        match (id, kind) {
            (Some(id), _) => Self::Id(id),
            (None, Some(CollectionKind::COLLECTION_KIND_FAVORITES)) => Self::Shelf(Shelf::Favorites),
            (None, _) => Self::Shelf(Shelf::Saved),
        }
    }
}

/// The column that marks the collection, and its stored name; clients show their own.
fn shelf_sql(shelf: Shelf) -> (&'static str, &'static str) {
    match shelf {
        Shelf::Saved => ("is_default", "saved"),
        Shelf::Favorites => ("is_favorites", "favorites"),
    }
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct CollectionRow {
    pub id: Uuid,
    pub user_id: Uuid,
    pub name: String,
    pub description: String,
    pub public: bool,
    /// Holds everything its owner saved.
    pub is_default: bool,
    /// お気に入り.
    pub is_favorites: bool,
    pub item_count: i32,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

const COLLECTION_COLUMNS: &str =
    "id, user_id, name, description, public, is_default, is_favorites, item_count, created_at, updated_at";

/// SQL condition: the owner of the collection `c` is an account in good standing.
const OWNER_STANDS: &str =
    "EXISTS (SELECT 1 FROM users u WHERE u.id = c.user_id AND u.banned_at IS NULL AND u.deleted_at IS NULL)";

impl CollectionRow {
    fn kind(&self) -> CollectionKind {
        match (self.is_default, self.is_favorites) {
            (true, _) => CollectionKind::COLLECTION_KIND_SAVED,
            (_, true) => CollectionKind::COLLECTION_KIND_FAVORITES,
            _ => CollectionKind::COLLECTION_KIND_OWN,
        }
    }

    pub(crate) fn to_proto(&self, owner: UserSummary, contains_subject: bool) -> Collection {
        Collection {
            id: self.id.to_string(),
            name: self.name.clone(),
            description: self.description.clone(),
            public: self.public,
            kind: self.kind().into(),
            owner: owner.into(),
            item_count: self.item_count,
            created_at: ts(self.created_at),
            updated_at: ts(self.updated_at),
            contains_subject,
            ..Default::default()
        }
    }
}

/// What a person changes about a collection; `None` stays as it is.
#[derive(Debug, Clone, Default)]
pub(crate) struct CollectionChange {
    pub name: Option<String>,
    pub description: Option<String>,
    pub public: Option<bool>,
}

impl CollectionChange {
    pub(crate) fn validate(name: Option<&str>, description: Option<&str>, public: Option<bool>) -> AppResult<Self> {
        Ok(Self {
            name: name.map(text::collection_name).transpose()?,
            description: description.map(text::collection_description).transpose()?,
            public,
        })
    }
}

/// A saved subject in a collection.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct BookmarkRow {
    pub subject_type: i32,
    pub subject_id: Uuid,
    pub created_at: DateTime<Utc>,
}

impl BookmarkRow {
    pub(crate) fn key(&self) -> SubjectKey {
        SubjectKey { kind: self.subject_type, id: self.subject_id }
    }
}

fn collection_not_found() -> AppError {
    AppError::not_found("COLLECTION_NOT_FOUND", "collection not found")
}

/// One of the collections everybody has, locked, and made if they have none yet.
async fn lock_shelf(conn: &mut PgConnection, user_id: Uuid, shelf: Shelf) -> AppResult<CollectionRow> {
    let (mark, name) = shelf_sql(shelf);
    sqlx::query(sqlx::AssertSqlSafe(format!(
        "INSERT INTO bookmark_collections (user_id, name, {mark}) VALUES ($1, $2, true) ON CONFLICT DO NOTHING"
    )))
    .bind(user_id)
    .bind(name)
    .execute(&mut *conn)
    .await?;
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {COLLECTION_COLUMNS} FROM bookmark_collections WHERE user_id = $1 AND {mark} FOR UPDATE"
    )))
    .bind(user_id)
    .fetch_one(conn)
    .await?)
}

/// One of the user's collections, locked for the rest of the transaction.
async fn lock_collection(conn: &mut PgConnection, user_id: Uuid, collection_id: Uuid) -> AppResult<CollectionRow> {
    let row: Option<CollectionRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {COLLECTION_COLUMNS} FROM bookmark_collections WHERE id = $1 AND user_id = $2 FOR UPDATE"
    )))
    .bind(collection_id)
    .bind(user_id)
    .fetch_optional(conn)
    .await?;
    row.ok_or_else(collection_not_found)
}

/// The collection a change is about, besides the one with everything (`saved`), which is locked already.
/// `None`: it is that one.
async fn lock_named(
    conn: &mut PgConnection,
    user_id: Uuid,
    saved: &CollectionRow,
    named: Named,
) -> AppResult<Option<CollectionRow>> {
    Ok(match named {
        Named::Shelf(Shelf::Saved) => None,
        Named::Shelf(shelf) => Some(lock_shelf(conn, user_id, shelf).await?),
        Named::Id(id) if id == saved.id => None,
        Named::Id(id) => Some(lock_collection(conn, user_id, id).await?),
    })
}

/// Puts a subject into a collection. Returns whether it was not in it yet.
async fn put(
    conn: &mut PgConnection,
    user_id: Uuid,
    collection: &CollectionRow,
    key: SubjectKey,
    limit: i32,
) -> AppResult<bool> {
    let present: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM bookmarks WHERE collection_id = $1 AND subject_type = $2 AND subject_id = $3)",
    )
    .bind(collection.id)
    .bind(key.kind)
    .bind(key.id)
    .fetch_one(&mut *conn)
    .await?;
    if present {
        return Ok(false);
    }
    ensure!(collection.item_count < limit, precondition, "BOOKMARK_LIMIT", "this collection is full ({limit} items)");
    sqlx::query("INSERT INTO bookmarks (collection_id, user_id, subject_type, subject_id) VALUES ($1, $2, $3, $4)")
        .bind(collection.id)
        .bind(user_id)
        .bind(key.kind)
        .bind(key.id)
        .execute(&mut *conn)
        .await?;
    sqlx::query("UPDATE bookmark_collections SET item_count = item_count + 1 WHERE id = $1")
        .bind(collection.id)
        .execute(conn)
        .await?;
    Ok(true)
}

/// Takes a subject out of the user's collections — out of one, or out of
/// all of them. Returns how many collections it was in.
async fn take(conn: &mut PgConnection, user_id: Uuid, key: SubjectKey, only: Option<Uuid>) -> AppResult<u64> {
    let collection_ids: Vec<Uuid> = sqlx::query_scalar(
        "SELECT c.id FROM bookmark_collections c
         WHERE c.user_id = $1 AND ($4::uuid IS NULL OR c.id = $4)
           AND EXISTS (SELECT 1 FROM bookmarks b WHERE b.collection_id = c.id AND b.subject_type = $2 AND b.subject_id = $3)
         ORDER BY c.is_default DESC, c.id FOR UPDATE OF c",
    )
    .bind(user_id)
    .bind(key.kind)
    .bind(key.id)
    .bind(only)
    .fetch_all(&mut *conn)
    .await?;
    if collection_ids.is_empty() {
        return Ok(0);
    }
    sqlx::query("DELETE FROM bookmarks WHERE collection_id = ANY($1) AND subject_type = $2 AND subject_id = $3")
        .bind(&collection_ids)
        .bind(key.kind)
        .bind(key.id)
        .execute(&mut *conn)
        .await?;
    sqlx::query("UPDATE bookmark_collections SET item_count = GREATEST(item_count - 1, 0) WHERE id = ANY($1)")
        .bind(&collection_ids)
        .execute(conn)
        .await?;
    Ok(collection_ids.len() as u64)
}

impl Engagement {
    async fn bookmark_rate_limit(&self, user_id: Uuid) -> AppResult<()> {
        self.core
            .cache
            .rate_limit(limits::ENGAGEMENT_BOOKMARK, user_id, CHANGES_PER_MINUTE, Duration::from_secs(60))
            .await
    }

    /// Saves a subject (`BookmarkService.AddBookmark`): into everything saved,
    /// and into the collection that is named.
    pub(crate) async fn add_bookmark(&self, user_id: Uuid, subject: &Subject, named: Named) -> AppResult<()> {
        self.bookmark_rate_limit(user_id).await?;
        let limit = self.cfg.max_bookmarks;
        let mut tx = self.core.db.begin().await?;
        let mut effects = Effects::default();
        let saved = lock_shelf(&mut tx, user_id, Shelf::Saved).await?;
        let named = lock_named(&mut tx, user_id, &saved, named).await?;
        if put(&mut tx, user_id, &saved, subject.key, limit).await? {
            let owner_id = Some(subject.info.owner_id);
            stats::add(&mut tx, subject.key, owner_id, Counter::Bookmark, 1).await?;
            effects.count(subject.key, Counter::Bookmark, 1);
            tell_changed(&mut tx, user_id, subject.key, owner_id, true).await?;
        }
        if let Some(named) = &named {
            put(&mut tx, user_id, named, subject.key, limit).await?;
        }
        tx.commit().await?;
        self.apply(effects).await;
        Ok(())
    }

    /// Removes a saved subject (`BookmarkService.RemoveBookmark`): from the
    /// named collection or, where that is everything saved, from all of them.
    /// Returns whether the subject is still saved.
    pub(crate) async fn remove_bookmark(&self, user_id: Uuid, subject: &LooseSubject, named: Named) -> AppResult<bool> {
        self.bookmark_rate_limit(user_id).await?;
        let key = subject.key;
        let mut tx = self.core.db.begin().await?;
        let mut effects = Effects::default();
        let saved = lock_shelf(&mut tx, user_id, Shelf::Saved).await?;
        let still_saved = match lock_named(&mut tx, user_id, &saved, named).await? {
            Some(named) => {
                take(&mut tx, user_id, key, Some(named.id)).await?;
                sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM bookmarks WHERE collection_id = $1 AND subject_type = $2 AND subject_id = $3)")
                    .bind(saved.id)
                    .bind(key.kind)
                    .bind(key.id)
                    .fetch_one(&mut *tx)
                    .await?
            }
            None => {
                if take(&mut tx, user_id, key, None).await? > 0 {
                    let owner_id = subject.subject.as_ref().map(|subject| subject.info.owner_id);
                    stats::add(&mut tx, key, owner_id, Counter::Bookmark, -1).await?;
                    effects.count(key, Counter::Bookmark, -1);
                    tell_changed(&mut tx, user_id, key, owner_id, false).await?;
                }
                false
            }
        };
        tx.commit().await?;
        self.apply(effects).await;
        Ok(still_saved)
    }

    /// Whether `user_id` saved each of `keys`.
    pub(crate) async fn saved_among(&self, user_id: Uuid, keys: &[SubjectKey]) -> AppResult<Vec<SubjectKey>> {
        if keys.is_empty() {
            return Ok(Vec::new());
        }
        let (kinds, ids): (Vec<i32>, Vec<Uuid>) = keys.iter().map(|key| (key.kind, key.id)).unzip();
        let rows: Vec<(i32, Uuid)> = sqlx::query_as(
            "SELECT DISTINCT subject_type, subject_id FROM bookmarks
             WHERE user_id = $1 AND (subject_type, subject_id) IN (SELECT * FROM unnest($2::integer[], $3::uuid[]))",
        )
        .bind(user_id)
        .bind(&kinds)
        .bind(&ids)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows.into_iter().map(|(kind, id)| SubjectKey { kind, id }).collect())
    }

    /// The collection as `viewer` (`None`: a visitor) may see it, or `COLLECTION_NOT_FOUND`.
    async fn collection_row(&self, viewer: Option<Uuid>, collection_id: Uuid) -> AppResult<CollectionRow> {
        let row: Option<CollectionRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLLECTION_COLUMNS} FROM bookmark_collections c
             WHERE c.id = $1 AND (c.user_id = $2 OR (c.public AND {OWNER_STANDS}))"
        )))
        .bind(collection_id)
        .bind(viewer)
        .fetch_optional(&self.core.db)
        .await?;
        let row = row.ok_or_else(collection_not_found)?;
        ensure!(
            viewer == Some(row.user_id) || !self.hidden_from(viewer).await?.contains(&row.user_id),
            not_found,
            "COLLECTION_NOT_FOUND",
            "collection not found"
        );
        Ok(row)
    }

    /// The saved subjects of a collection, most recently added first,
    /// optionally of one subject type (0 = any), each with what `viewer` gets
    /// of it. Its owner is shown what went away as gone; for anybody else what
    /// they may not see is not there.
    pub(crate) async fn bookmarks(
        &self,
        viewer: Option<Uuid>,
        named: Named,
        subject_type: i32,
        page: &Page,
    ) -> AppResult<(Vec<(BookmarkRow, Option<Subject>)>, PageInfo)> {
        let (collection_id, own) = match (named, viewer) {
            (Named::Id(id), _) => {
                let row = self.collection_row(viewer, id).await?;
                (Some(row.id), viewer == Some(row.user_id))
            }
            (Named::Shelf(shelf), Some(viewer)) => (self.shelf_id(viewer, shelf).await?, true),
            (Named::Shelf(_), None) => (None, true),
        };
        let mut after: Option<SavedAt> = page.decode()?;
        // Nothing saved yet: an empty list, not an error.
        let Some(collection_id) = collection_id else { return Ok((Vec::new(), PageInfo::default())) };
        let mut found = Vec::new();
        while (found.len() as i64) < page.fetch() {
            let rows = self.rows_after(collection_id, subject_type, after, page.fetch()).await?;
            let last = (rows.len() as i64) < page.fetch();
            after = rows.last().map(|row| (row.created_at, row.subject_id));
            let keys: Vec<SubjectKey> = rows.iter().map(BookmarkRow::key).collect();
            let mut subjects = self.subjects(&keys, viewer).await?;
            found.extend(rows.into_iter().filter_map(|row| {
                let subject = subjects.remove(&row.key());
                (own || subject.is_some()).then_some((row, subject))
            }));
            if last {
                break;
            }
        }
        let info = page.finish(&mut found, |(row, _)| (row.created_at, row.subject_id));
        Ok((found, info))
    }

    async fn rows_after(
        &self,
        collection_id: Uuid,
        subject_type: i32,
        after: Option<SavedAt>,
        limit: i64,
    ) -> AppResult<Vec<BookmarkRow>> {
        let (after_time, after_subject) = after.unzip();
        Ok(sqlx::query_as(
            "SELECT subject_type, subject_id, created_at FROM bookmarks
             WHERE collection_id = $1 AND ($2 = 0 OR subject_type = $2)
               AND ($3::timestamptz IS NULL OR (created_at, subject_id) < ($3, $4))
             ORDER BY created_at DESC, subject_id DESC LIMIT $5",
        )
        .bind(collection_id)
        .bind(subject_type)
        .bind(after_time)
        .bind(after_subject)
        .bind(limit)
        .fetch_all(&self.core.db)
        .await?)
    }

    async fn shelf_id(&self, user_id: Uuid, shelf: Shelf) -> AppResult<Option<Uuid>> {
        let (mark, _) = shelf_sql(shelf);
        Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT id FROM bookmark_collections WHERE user_id = $1 AND {mark}"
        )))
        .bind(user_id)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// The user's collections (everything saved, then お気に入り, then the
    /// others by name), each with whether it holds `subject`.
    pub(crate) async fn collections(&self, user_id: Uuid, subject: Option<SubjectKey>) -> AppResult<Vec<Collection>> {
        // Listing is how clients learn the IDs of the two that everybody has,
        // so they exist from the first look.
        let mut tx = self.core.db.begin().await?;
        for shelf in [Shelf::Saved, Shelf::Favorites] {
            lock_shelf(&mut tx, user_id, shelf).await?;
        }
        tx.commit().await?;
        let rows: Vec<CollectionRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLLECTION_COLUMNS} FROM bookmark_collections WHERE user_id = $1
             ORDER BY is_default DESC, is_favorites DESC, lower(normalize(name, NFKC)), id"
        )))
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        let holding: HashSet<Uuid> = match subject {
            Some(key) => sqlx::query_scalar(
                "SELECT collection_id FROM bookmarks WHERE user_id = $1 AND subject_type = $2 AND subject_id = $3",
            )
            .bind(user_id)
            .bind(key.kind)
            .bind(key.id)
            .fetch_all(&self.core.db)
            .await?
            .into_iter()
            .collect(),
            None => HashSet::new(),
        };
        self.collection_views(Some(user_id), rows, &holding).await
    }

    /// The collections `owner_id` shows to everybody, the latest changed first.
    pub(crate) async fn public_collections_of(
        &self,
        viewer: Option<Uuid>,
        owner_id: Uuid,
        page: &Page,
    ) -> AppResult<(Vec<Collection>, PageInfo)> {
        let there = users::find_by_id(&self.core, owner_id)
            .await?
            .is_some_and(|owner| owner.banned_at.is_none() && owner.deleted_at.is_none());
        ensure!(
            viewer == Some(owner_id) || (there && !self.hidden_from(viewer).await?.contains(&owner_id)),
            not_found,
            "USER_NOT_FOUND",
            "user not found"
        );
        let after: Option<(DateTime<Utc>, Uuid)> = page.decode()?;
        let (after_time, after_id) = after.unzip();
        let mut rows: Vec<CollectionRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLLECTION_COLUMNS} FROM bookmark_collections
             WHERE user_id = $1 AND public AND ($2::timestamptz IS NULL OR (updated_at, id) < ($2, $3))
             ORDER BY updated_at DESC, id DESC LIMIT $4"
        )))
        .bind(owner_id)
        .bind(after_time)
        .bind(after_id)
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |row| (row.updated_at, row.id));
        Ok((self.collection_views(viewer, rows, &HashSet::new()).await?, info))
    }

    /// The collections holding `subject` that `viewer` may see, their own among them, the latest changed first.
    /// (That everything they saved holds it says nothing about where it is.)
    pub(crate) async fn collections_holding(
        &self,
        viewer: Option<Uuid>,
        subject: SubjectKey,
        page: &Page,
    ) -> AppResult<(Vec<Collection>, PageInfo)> {
        let after: Option<(DateTime<Utc>, Uuid)> = page.decode()?;
        let (after_time, after_id) = after.unzip();
        let hidden: Vec<Uuid> = self.hidden_from(viewer).await?.iter().copied().collect();
        let mut rows: Vec<CollectionRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLLECTION_COLUMNS} FROM bookmark_collections c
             WHERE NOT c.is_default
               AND EXISTS (SELECT 1 FROM bookmarks b WHERE b.collection_id = c.id AND b.subject_type = $1 AND b.subject_id = $2)
               AND (c.user_id = $3 OR (c.public AND c.user_id <> ALL($4) AND {OWNER_STANDS}))
               AND ($5::timestamptz IS NULL OR (c.updated_at, c.id) < ($5, $6))
             ORDER BY c.updated_at DESC, c.id DESC LIMIT $7"
        )))
        .bind(subject.kind)
        .bind(subject.id)
        .bind(viewer)
        .bind(&hidden)
        .bind(after_time)
        .bind(after_id)
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |row| (row.updated_at, row.id));
        let holding: HashSet<Uuid> = rows.iter().map(|row| row.id).collect();
        Ok((self.collection_views(viewer, rows, &holding).await?, info))
    }

    /// `BookmarkService.GetCollection`.
    pub(crate) async fn collection(&self, viewer: Option<Uuid>, collection_id: Uuid) -> AppResult<Collection> {
        let row = self.collection_row(viewer, collection_id).await?;
        self.collection_view(viewer, row).await
    }

    async fn collection_view(&self, viewer: Option<Uuid>, row: CollectionRow) -> AppResult<Collection> {
        let mut views = self.collection_views(viewer, vec![row], &HashSet::new()).await?;
        Ok(views.pop().expect("one collection in, one out"))
    }

    /// Collections as `viewer` gets them; `holding` names those with the subject asked about.
    async fn collection_views(
        &self,
        viewer: Option<Uuid>,
        mut rows: Vec<CollectionRow>,
        holding: &HashSet<Uuid>,
    ) -> AppResult<Vec<Collection>> {
        let theirs: Vec<Uuid> = rows.iter().filter(|row| viewer != Some(row.user_id)).map(|row| row.id).collect();
        let seen = self.count_for(viewer, &theirs).await?;
        for row in rows.iter_mut().filter(|row| viewer != Some(row.user_id)) {
            row.item_count = seen.get(&row.id).copied().unwrap_or_default();
        }
        let mut owners: Vec<Uuid> = rows.iter().map(|row| row.user_id).collect();
        owners.sort_unstable();
        owners.dedup();
        let owners = users::summaries(&self.core, &owners).await?;
        Ok(rows.iter().map(|row| row.to_proto(users::pick(&owners, row.user_id), holding.contains(&row.id))).collect())
    }

    /// How many of the newest [`COUNTED`] things in each of these collections of others `viewer` may see.
    async fn count_for(&self, viewer: Option<Uuid>, collections: &[Uuid]) -> AppResult<HashMap<Uuid, i32>> {
        if collections.is_empty() {
            return Ok(HashMap::new());
        }
        let held: Vec<(Uuid, i32, Uuid)> = sqlx::query_as(
            "SELECT c.id, b.subject_type, b.subject_id FROM unnest($1::uuid[]) AS c(id) CROSS JOIN LATERAL (
                 SELECT subject_type, subject_id FROM bookmarks WHERE collection_id = c.id
                 ORDER BY created_at DESC, subject_id DESC LIMIT $2
             ) b",
        )
        .bind(collections)
        .bind(COUNTED)
        .fetch_all(&self.core.db)
        .await?;
        let mut by_type: HashMap<i32, Vec<Uuid>> = HashMap::new();
        for (_, kind, id) in &held {
            by_type.entry(*kind).or_default().push(*id);
        }
        let hidden = self.hidden_from(viewer).await?;
        let mut open: HashSet<SubjectKey> = HashSet::new();
        for (kind, mut ids) in by_type {
            ids.sort_unstable();
            ids.dedup();
            let subject_type = SubjectKey { kind, id: Uuid::nil() }.subject_type();
            // A type nobody serves any more has nothing to see.
            if !self.core.subjects.is_registered(subject_type) {
                continue;
            }
            let seen = self.core.subjects.seen_among(subject_type, &ids, viewer).await?;
            open.extend(
                seen.into_iter().filter(|(_, owner)| !hidden.contains(owner)).map(|(id, _)| SubjectKey { kind, id }),
            );
        }
        let mut counts = HashMap::new();
        for (collection, kind, id) in held {
            if open.contains(&SubjectKey { kind, id }) {
                *counts.entry(collection).or_default() += 1;
            }
        }
        Ok(counts)
    }

    /// Creates an empty collection (`BookmarkService.CreateCollection`).
    pub(crate) async fn create_collection(
        &self,
        user_id: Uuid,
        name: &str,
        description: &str,
        public: bool,
    ) -> AppResult<Collection> {
        let name = text::collection_name(name)?;
        let description = text::collection_description(description)?;
        self.bookmark_rate_limit(user_id).await?;
        let mut tx = self.core.db.begin().await?;
        // Locking the one with everything serializes the count below.
        lock_shelf(&mut tx, user_id, Shelf::Saved).await?;
        let count: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM bookmark_collections WHERE user_id = $1 AND NOT is_default AND NOT is_favorites",
        )
        .bind(user_id)
        .fetch_one(&mut *tx)
        .await?;
        ensure!(
            count < self.cfg.max_collections,
            precondition,
            "COLLECTION_LIMIT",
            "you can make at most {} collections",
            self.cfg.max_collections
        );
        let created: CollectionRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO bookmark_collections (user_id, name, description, public) VALUES ($1, $2, $3, $4)
             RETURNING {COLLECTION_COLUMNS}"
        )))
        .bind(user_id)
        .bind(&name)
        .bind(&description)
        .bind(public)
        .fetch_one(&mut *tx)
        .await?;
        tx.commit().await?;
        self.collection_view(Some(user_id), created).await
    }

    /// Changes a collection (`BookmarkService.UpdateCollection`).
    pub(crate) async fn update_collection(
        &self,
        user_id: Uuid,
        collection_id: Uuid,
        change: CollectionChange,
    ) -> AppResult<Collection> {
        self.bookmark_rate_limit(user_id).await?;
        let mut tx = self.core.db.begin().await?;
        let collection = lock_collection(&mut tx, user_id, collection_id).await?;
        ensure!(
            !collection.is_default,
            precondition,
            "DEFAULT_COLLECTION",
            "the collection with everything saved stays as it is"
        );
        ensure!(
            change.name.is_none() || !collection.is_favorites,
            precondition,
            "DEFAULT_COLLECTION",
            "the favorites keep their name"
        );
        let changed: CollectionRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE bookmark_collections SET name = COALESCE($2, name), description = COALESCE($3, description),
                    public = COALESCE($4, public)
             WHERE id = $1 RETURNING {COLLECTION_COLUMNS}"
        )))
        .bind(collection_id)
        .bind(&change.name)
        .bind(&change.description)
        .bind(change.public)
        .fetch_one(&mut *tx)
        .await?;
        tx.commit().await?;
        self.collection_view(Some(user_id), changed).await
    }

    /// Deletes a collection the user made (`BookmarkService.DeleteCollection`).
    /// What it held stays saved.
    pub(crate) async fn delete_collection(&self, user_id: Uuid, collection_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let collection = lock_collection(&mut tx, user_id, collection_id).await?;
        ensure!(
            !collection.is_default && !collection.is_favorites,
            precondition,
            "DEFAULT_COLLECTION",
            "a collection everybody has cannot be deleted"
        );
        sqlx::query("DELETE FROM bookmark_collections WHERE id = $1").bind(collection_id).execute(&mut *tx).await?;
        tx.commit().await?;
        Ok(())
    }
}

/// `engagement.bookmark.changed`, in the transaction of the change.
async fn tell_changed(
    conn: &mut PgConnection,
    user_id: Uuid,
    key: SubjectKey,
    subject_owner_id: Option<Uuid>,
    saved: bool,
) -> AppResult<()> {
    let event = BookmarkChanged { user_id, subject_type: key.kind, subject_id: key.id, subject_owner_id, saved };
    events::emit(conn, BOOKMARK_CHANGED, Key::of("subject", key.id), Some(user_id), &event).await?;
    Ok(())
}

/// What other domains ask about what is saved.
#[async_trait]
impl tokuly_core::saves::Bookmarks for Engagement {
    async fn saved_among(
        &self,
        user_id: Uuid,
        shelf: Shelf,
        kind: SubjectType,
        ids: &[Uuid],
    ) -> AppResult<HashSet<Uuid>> {
        let (mark, _) = shelf_sql(shelf);
        let saved: Vec<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT b.subject_id FROM bookmarks b JOIN bookmark_collections c ON c.id = b.collection_id
             WHERE c.user_id = $1 AND c.{mark} AND b.subject_type = $2 AND b.subject_id = ANY($3)"
        )))
        .bind(user_id)
        .bind(kind as i32)
        .bind(ids)
        .fetch_all(&self.core.db)
        .await?;
        Ok(saved.into_iter().collect())
    }

    async fn saved_by(
        &self,
        user_id: Uuid,
        shelf: Shelf,
        kind: SubjectType,
        before: Option<SavedAt>,
        limit: i64,
    ) -> AppResult<Vec<SavedAt>> {
        let Some(collection_id) = self.shelf_id(user_id, shelf).await? else { return Ok(Vec::new()) };
        let rows = self.rows_after(collection_id, kind as i32, before, limit).await?;
        Ok(rows.into_iter().map(|row| (row.created_at, row.subject_id)).collect())
    }

    async fn savers_among(
        &self,
        users: &[Uuid],
        kind: SubjectType,
        ids: &[Uuid],
        since: Time,
    ) -> AppResult<HashSet<Uuid>> {
        let savers: Vec<Uuid> = sqlx::query_scalar(
            "SELECT DISTINCT user_id FROM bookmarks
             WHERE user_id = ANY($1) AND subject_type = $2 AND subject_id = ANY($3) AND created_at > $4",
        )
        .bind(users)
        .bind(kind as i32)
        .bind(ids)
        .bind(since)
        .fetch_all(&self.core.db)
        .await?;
        Ok(savers.into_iter().collect())
    }

    async fn collections_with(&self, viewer: Uuid, kind: SubjectType, id: Uuid) -> AppResult<i64> {
        let hidden = self.hidden_from(Some(viewer)).await?;
        Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT count(*) FROM bookmarks b JOIN bookmark_collections c ON c.id = b.collection_id
             WHERE b.subject_type = $1 AND b.subject_id = $2 AND NOT c.is_default
               AND (c.user_id = $3 OR (c.public AND c.user_id <> ALL($4) AND {OWNER_STANDS}))"
        )))
        .bind(kind as i32)
        .bind(id)
        .bind(viewer)
        .bind(&hidden)
        .fetch_one(&self.core.db)
        .await?)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_id_names_a_collection_before_its_kind_does() {
        let (id, favorites) = (Uuid::now_v7(), CollectionKind::COLLECTION_KIND_FAVORITES);
        assert_eq!(Named::of(Some(id), Some(favorites)), Named::Id(id));
        assert_eq!(Named::of(None, Some(favorites)), Named::Shelf(Shelf::Favorites));
        for kind in [None, Some(CollectionKind::COLLECTION_KIND_OWN), Some(CollectionKind::COLLECTION_KIND_SAVED)] {
            assert_eq!(Named::of(None, kind), Named::Shelf(Shelf::Saved));
        }
    }
}
