//! Hashtags: the registry, hashtag pages, trending and completion.
//!
//! A hashtag row exists once a short has carried the tag; `use_count`
//! counts the public shorts carrying it right now (kept exact by
//! [`crate::listing`]), and a hashtag with a count of zero is not shown
//! anywhere. `adults_only_count` is how many of those are for adults only; the
//! mark of a short moves it ([`follow_mark`]). Trending is computed by the ranking worker
//! ([`refresh_trending`]).
use std::collections::HashMap;

use async_trait::async_trait;
use sqlx::PgConnection;
use tokuly_core::{
    adults_only::Following,
    db,
    hashtags::{Extra, HashtagSource},
    outbound::{self, SearchDoc},
    prelude::*,
};
use tokuly_proto::{
    common::PageInfo,
    shorts::{Hashtag, HashtagSort},
};

use crate::{
    access::{self, Viewer},
    shorts::{ShortRow, short_columns},
    snapshot, text,
};

/// How many hashtags trend at a time.
pub const TRENDING_SIZE: i64 = 50;
/// Channels that must carry a hashtag in active shorts before it can trend:
/// nobody trends a hashtag on their own.
pub const TREND_MIN_CHANNELS: i64 = 2;
/// Hashtag search documents refreshed per worker run.
const INDEX_BATCH: i64 = 500;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct HashtagRow {
    pub id: Uuid,
    pub tag: String,
    pub use_count: i64,
    /// Those of `use_count` that are for adults only.
    pub adults_only_count: i64,
    pub view_count: i64,
    pub trend_score: f64,
    pub trend_rank: i32,
}

const HASHTAG_COLUMNS: &str =
    "h.id, h.tag, h.use_count, h.adults_only_count, h.view_count, h.trend_score, h.trend_rank";

impl HashtagRow {
    /// The hashtag as a viewer sees it. `hidden` is what they do not get to
    /// see of it ([`hidden_uses`]): `(shorts, views of those shorts)`.
    pub fn to_proto(&self, hidden: Option<&(i64, i64)>) -> Hashtag {
        let (hidden_shorts, hidden_views) = hidden.copied().unwrap_or((0, 0));
        Hashtag {
            tag: self.tag.clone(),
            short_count: (self.use_count - hidden_shorts).max(0),
            view_count: (self.view_count - hidden_views).max(0),
            trending_rank: self.trend_rank,
            ..Default::default()
        }
    }

    /// The public shorts everybody may see.
    fn open_count(&self) -> i64 {
        (self.use_count - self.adults_only_count).max(0)
    }

    /// Path of the hashtag page in the web app.
    pub fn path(&self) -> String {
        format!("/shorts/tags/{}", self.tag)
    }
}

/// How many of the public shorts of each hashtag are hidden from `viewer`:
/// those whose owner is in a block with them, and those for adults only if they
/// may not see such. Search asks this for hundreds of hashtags at a time, so it
/// reads the shorts of the accounts the viewer is in a block with and their
/// own, never all those of a hashtag: how many are marked is stored.
async fn hidden_shorts(core: &Core, viewer: &Viewer, hashtags: &[HashtagRow]) -> AppResult<HashMap<Uuid, i64>> {
    let mut hidden: HashMap<Uuid, i64> = hashtags
        .iter()
        .filter(|row| !viewer.adult && row.adults_only_count > 0)
        .map(|row| (row.id, row.adults_only_count))
        .collect();
    // Without a block only marked shorts are hidden, and the viewer's own are not.
    let (ids, owners): (Vec<Uuid>, Vec<Uuid>) = if viewer.blocked.is_empty() {
        (hidden.keys().copied().collect(), viewer.user_id.into_iter().collect())
    } else {
        (hashtags.iter().map(|row| row.id).collect(), viewer.blocked.iter().copied().chain(viewer.user_id).collect())
    };
    if ids.is_empty() || owners.is_empty() {
        return Ok(hidden);
    }
    let otherwise: Vec<(Uuid, i64)> = sqlx::query_as(
        "SELECT u.hashtag_id,
                count(*) FILTER (WHERE s.owner_id IS DISTINCT FROM $3 AND ($4 OR NOT s.adults_only))
                    - count(*) FILTER (WHERE s.owner_id = $3 AND s.adults_only AND NOT $4)
         FROM shorts s JOIN short_hashtag_uses u ON u.short_id = s.id
         WHERE s.owner_id = ANY($2) AND s.listed AND u.hashtag_id = ANY($1)
         GROUP BY u.hashtag_id",
    )
    .bind(ids)
    .bind(owners)
    .bind(viewer.user_id)
    .bind(viewer.adult)
    .fetch_all(&core.db)
    .await?;
    for (id, shorts) in otherwise {
        *hidden.entry(id).or_default() += shorts;
    }
    Ok(hidden)
}

/// What of each hashtag is hidden from `viewer`, as `(shorts, their views)`:
/// [`hidden_shorts`] with the views, for a page that shows those too.
/// Taken off the counts a viewer is shown, so that a count never
/// disagrees with the page behind it and gives away what was left out.
pub async fn hidden_uses(
    core: &Core,
    viewer: &Viewer,
    hashtags: &[HashtagRow],
) -> AppResult<HashMap<Uuid, (i64, i64)>> {
    let shorts = hidden_shorts(core, viewer, hashtags).await?;
    let hashtag_ids: Vec<Uuid> = shorts.iter().filter(|(_, count)| **count > 0).map(|(id, _)| *id).collect();
    if hashtag_ids.is_empty() {
        return Ok(Default::default());
    }
    let views: HashMap<Uuid, i64> = sqlx::query_as::<_, (Uuid, i64)>(
        "SELECT u.hashtag_id, COALESCE(sum(s.view_count), 0)::bigint
         FROM short_hashtag_uses u JOIN shorts s ON s.id = u.short_id
         WHERE u.hashtag_id = ANY($1)
           AND (s.owner_id = ANY($2) OR (s.adults_only AND NOT $3 AND s.owner_id IS DISTINCT FROM $4))
         GROUP BY u.hashtag_id",
    )
    .bind(hashtag_ids)
    .bind(&viewer.blocked)
    .bind(viewer.adult)
    .bind(viewer.user_id)
    .fetch_all(&core.db)
    .await?
    .into_iter()
    .collect();
    Ok(shorts.into_iter().map(|(id, count)| (id, (count, views.get(&id).copied().unwrap_or(0)))).collect())
}

/// The hashtags in `rows` as `viewer` sees them, leaving out those of which
/// nothing is left for them to see.
pub async fn to_protos(core: &Core, viewer: &Viewer, rows: &[HashtagRow]) -> AppResult<Vec<Hashtag>> {
    let hidden = hidden_uses(core, viewer, rows).await?;
    Ok(rows.iter().map(|row| row.to_proto(hidden.get(&row.id))).filter(|hashtag| hashtag.short_count > 0).collect())
}

/// The hashtags of shorts, for search ([`tokuly_core::hashtags`]).
pub(crate) struct FoundHashtags(pub Core);

#[async_trait]
impl HashtagSource for FoundHashtags {
    async fn shown_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Extra>> {
        let rows: Vec<HashtagRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {HASHTAG_COLUMNS} FROM short_hashtags h WHERE h.id = ANY($1) AND h.use_count > 0"
        )))
        .bind(ids)
        .fetch_all(&self.0.db)
        .await?;
        if rows.is_empty() {
            return Ok(HashMap::new());
        }
        let viewer = Viewer::load(&self.0, viewer).await?;
        let hidden = hidden_shorts(&self.0, &viewer, &rows).await?;
        let counted = rows.iter().map(|row| (row.id, row.use_count - hidden.get(&row.id).copied().unwrap_or(0)));
        let there = counted.filter(|(_, count)| *count > 0);
        Ok(there.map(|(id, count)| (id, Extra::from_iter([("short_count".to_owned(), count.into())]))).collect())
    }
}

/// A short was marked as for adults only, or its mark taken off
/// ([`tokuly_core::adults_only::Marks::follow`]): of the hashtags whose page it
/// is on, one more or one less is. Those whose last short for everybody goes,
/// or whose first comes, say so in search at once, the others with the next
/// [`refresh_search`].
pub(crate) fn follow_mark(conn: &mut PgConnection, short_id: Uuid, adults_only: bool) -> Following<'_> {
    Box::pin(async move {
        // Locked in tag order, like everything that takes several.
        let touched: Vec<HashtagRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {HASHTAG_COLUMNS} FROM short_hashtags h
             WHERE h.id IN (SELECT hashtag_id FROM short_hashtag_uses WHERE short_id = $1)
             ORDER BY h.tag FOR UPDATE OF h"
        )))
        .bind(short_id)
        .fetch_all(&mut *conn)
        .await?;
        for mut hashtag in touched {
            let before = hashtag.open_count();
            hashtag.adults_only_count = (hashtag.adults_only_count + if adults_only { 1 } else { -1 }).max(0);
            sqlx::query("UPDATE short_hashtags SET adults_only_count = $2 WHERE id = $1")
                .bind(hashtag.id)
                .bind(hashtag.adults_only_count)
                .execute(&mut *conn)
                .await?;
            if (before == 0) != (hashtag.open_count() == 0) {
                index(conn, &hashtag).await?;
            }
        }
        Ok(())
    })
}

/// A hashtag as clients name it (with or without `#`), normalized.
pub fn normalize(input: &str) -> AppResult<String> {
    text::normalize_hashtag(input).ok_or_else(|| AppError::invalid("HASHTAG_INVALID", "that is not a hashtag"))
}

/// The hashtag `tag` (normalized), if any public short carries it.
pub async fn find(core: &Core, tag: &str) -> AppResult<Option<HashtagRow>> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {HASHTAG_COLUMNS} FROM short_hashtags h WHERE h.tag = $1 AND h.use_count > 0"
    )))
    .bind(tag)
    .fetch_optional(&core.db)
    .await?)
}

/// The trending hashtags, the strongest first.
pub async fn trending(core: &Core, limit: i64) -> AppResult<Vec<HashtagRow>> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {HASHTAG_COLUMNS} FROM short_hashtags h WHERE h.trend_rank > 0 AND h.use_count > 0
         ORDER BY h.trend_rank LIMIT $1"
    )))
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// Hashtags starting with `prefix` (normalized), the most used first.
pub async fn suggest(core: &Core, prefix: &str, limit: i64) -> AppResult<Vec<HashtagRow>> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {HASHTAG_COLUMNS} FROM short_hashtags h WHERE h.tag LIKE $1 AND h.use_count > 0
         ORDER BY h.use_count DESC, h.tag LIMIT $2"
    )))
    .bind(db::like_prefix(prefix))
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// Public shorts carrying a hashtag: the best ranked first (TOP) or the
/// newest first (RECENT).
pub async fn shorts_page(
    core: &Core,
    viewer: &Viewer,
    hashtag_id: Uuid,
    sort: HashtagSort,
    page: &Page,
) -> AppResult<(Vec<ShortRow>, PageInfo)> {
    if sort == HashtagSort::HASHTAG_SORT_RECENT {
        let before: Option<(Time, Uuid)> = page.decode()?;
        let mut rows: Vec<ShortRow> = viewer
            .query_as(concat!(
                "SELECT ",
                short_columns!(),
                " FROM short_hashtag_uses u JOIN shorts s ON s.id = u.short_id
              WHERE u.hashtag_id = $7 AND ",
                access::public!(),
                " AND ($8::timestamptz IS NULL OR (u.published_at, u.short_id) < ($8, $9))
              ORDER BY u.published_at DESC, u.short_id DESC LIMIT $10"
            ))
            .bind(hashtag_id)
            .bind(before.map(|(at, _)| at))
            .bind(before.map(|(_, id)| id))
            .bind(page.fetch())
            .fetch_all(&core.db)
            .await?;
        let info = page.finish(&mut rows, |row| (row.published_at.unwrap_or(row.created_at), row.id));
        tokuly_video::access::keep_for_everyone(core, &mut rows, |row| Some(row.owner_id)).await?;
        return Ok((rows, info));
    }
    // The score moves with every ranking run: page on a snapshot of the order.
    let build = || async move {
        let ids: Vec<Uuid> = sqlx::query_scalar(
            "SELECT s.id FROM short_hashtag_uses u JOIN shorts s ON s.id = u.short_id
             WHERE u.hashtag_id = $1 AND s.listed ORDER BY s.score DESC, s.id DESC LIMIT $2",
        )
        .bind(hashtag_id)
        .bind(snapshot::SNAPSHOT_SIZE)
        .fetch_all(&core.db)
        .await?;
        Ok(ids)
    };
    let (mut rows, info) =
        snapshot::read(core, &top_key(hashtag_id), page, build, |row| access::sees_public(viewer, &row.facts()))
            .await?;
    tokuly_video::access::keep_for_everyone(core, &mut rows, |row| Some(row.owner_id)).await?;
    Ok((rows, info))
}

/// Where the snapshot of a hashtag's TOP order is kept.
pub fn top_key(hashtag_id: Uuid) -> String {
    format!("shorts:top:hashtag:{}", hashtag_id.simple())
}

/// Recomputes which hashtags trend. A hashtag's trend is the summed
/// `trending` (decayed recent engagement) of the public shorts carrying it
/// that are not for adults only (everybody sees the same ranking);
/// the top [`TRENDING_SIZE`] carried by at least [`TREND_MIN_CHANNELS`]
/// channels are ranked. `view_count` is refreshed for every hashtag with
/// active shorts. Returns how many hashtags trend.
///
/// The hashtags it rewrites are locked first, in tag order: the order in
/// which a short being published or edited locks its hashtags (see
/// `listing::sync_hashtags_in`), so the two wait for each other instead of
/// deadlocking.
pub async fn refresh_trending(core: &Core) -> AppResult<u64> {
    let mut tx = core.db.begin().await?;
    // One refresh at a time (several instances, or a run that overlaps the next).
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('shorts:trending', 0))").execute(&mut *tx).await?;
    // Every hashtag that trends now or did at the last run.
    let rewritten: Vec<Uuid> = sqlx::query_scalar(
        "SELECT h.id FROM short_hashtags h
         WHERE h.trend_rank > 0 OR h.trend_score > 0
            OR EXISTS (SELECT 1 FROM short_hashtag_uses u JOIN shorts s ON s.id = u.short_id
                       WHERE u.hashtag_id = h.id AND s.listed AND NOT s.adults_only AND s.trending > 0)
         ORDER BY h.tag
         FOR UPDATE OF h",
    )
    .fetch_all(&mut *tx)
    .await?;
    // Hashtags whose shorts have all gone quiet leave the ranking.
    sqlx::query(
        "UPDATE short_hashtags h SET trend_score = 0, trend_rank = 0
         WHERE h.id = ANY($1)
           AND (h.trend_rank > 0 OR h.trend_score > 0)
           AND NOT EXISTS (SELECT 1 FROM short_hashtag_uses u JOIN shorts s ON s.id = u.short_id
                           WHERE u.hashtag_id = h.id AND s.listed AND NOT s.adults_only AND s.trending > 0)",
    )
    .bind(&rewritten)
    .execute(&mut *tx)
    .await?;
    let ranked: i64 = sqlx::query_scalar(
        "WITH active AS (
             SELECT u.hashtag_id, sum(s.trending) AS trend, count(DISTINCT s.channel_id) AS channels
             FROM shorts s JOIN short_hashtag_uses u ON u.short_id = s.id
             WHERE s.listed AND NOT s.adults_only AND s.trending > 0
             GROUP BY u.hashtag_id
         ), ranked AS (
             SELECT hashtag_id, trend,
                    CASE WHEN channels >= $1
                         THEN row_number() OVER (PARTITION BY (channels >= $1) ORDER BY trend DESC, hashtag_id)
                         ELSE 0 END AS position
             FROM active
         ), written AS (
             UPDATE short_hashtags h
             SET trend_score = r.trend,
                 trend_rank = CASE WHEN r.position BETWEEN 1 AND $2 THEN r.position ELSE 0 END,
                 view_count = (SELECT COALESCE(sum(s.view_count), 0)::bigint
                               FROM short_hashtag_uses u JOIN shorts s ON s.id = u.short_id
                               WHERE u.hashtag_id = h.id)
             FROM ranked r WHERE r.hashtag_id = h.id AND h.id = ANY($3)
             RETURNING h.trend_rank
         )
         SELECT count(*) FROM written WHERE trend_rank > 0",
    )
    .bind(TREND_MIN_CHANNELS)
    .bind(TRENDING_SIZE)
    .bind(&rewritten)
    .fetch_one(&mut *tx)
    .await?;
    tx.commit().await?;
    Ok(ranked as u64)
}

/// The document of a hashtag, with the count of a visitor.
fn search_doc(hashtag: &HashtagRow) -> SearchDoc {
    SearchDoc {
        kind: "hashtag".to_owned(),
        id: hashtag.id,
        title: format!("#{}", hashtag.tag),
        text: String::new(),
        tags: vec![hashtag.tag.clone()],
        owner_id: None,
        public: hashtag.use_count > 0,
        image_url: None,
        path: hashtag.path(),
        created_at: now().timestamp(),
        score: hashtag.open_count() as f64,
        extra: serde_json::json!({ "tag": hashtag.tag, "short_count": hashtag.open_count(), "source": "shorts" }),
    }
}

/// Sends a hashtag's document to the search index and remembers the counts it was made of.
async fn index(conn: &mut PgConnection, hashtag: &HashtagRow) -> AppResult<()> {
    outbound::index(&mut *conn, search_doc(hashtag)).await?;
    sqlx::query("UPDATE short_hashtags SET indexed_count = $2, indexed_adults_only_count = $3 WHERE id = $1")
        .bind(hashtag.id)
        .bind(hashtag.use_count)
        .bind(hashtag.adults_only_count)
        .execute(&mut *conn)
        .await?;
    Ok(())
}

/// Rewrites the search documents of hashtags whose count moved since they
/// were last indexed (a hashtag nothing public carries leaves the index).
/// Returns how many were written; call again while it returns a full batch.
pub async fn refresh_search(core: &Core) -> AppResult<u64> {
    let mut tx = core.db.begin().await?;
    let stale: Vec<HashtagRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {HASHTAG_COLUMNS} FROM short_hashtags h WHERE h.indexed_count <> h.use_count OR h.indexed_adults_only_count <> h.adults_only_count
         ORDER BY h.id LIMIT $1 FOR UPDATE SKIP LOCKED"
    )))
    .bind(INDEX_BATCH)
    .fetch_all(&mut *tx)
    .await?;
    for hashtag in &stale {
        index(&mut tx, hashtag).await?;
    }
    tx.commit().await?;
    Ok(stale.len() as u64)
}

/// Marks a batch of hashtags (by ID after `after`) for re-indexing and
/// returns the last ID of the batch, or `None` when there are no more.
pub(crate) async fn mark_for_reindex(core: &Core, after: Option<Uuid>) -> AppResult<Option<Uuid>> {
    let last: Option<Uuid> = sqlx::query_scalar(
        "WITH batch AS (
             SELECT id FROM short_hashtags WHERE use_count > 0 AND ($1::uuid IS NULL OR id > $1) ORDER BY id LIMIT $2
         ), marked AS (
             UPDATE short_hashtags h SET indexed_count = -1 FROM batch WHERE h.id = batch.id RETURNING h.id
         )
         SELECT id FROM marked ORDER BY id DESC LIMIT 1",
    )
    .bind(after)
    .bind(INDEX_BATCH)
    .fetch_optional(&core.db)
    .await?;
    Ok(last)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hashtags_are_named_with_or_without_the_sign() {
        assert_eq!(normalize("#Dance").unwrap(), "dance");
        assert_eq!(normalize("ダンス").unwrap(), "ダンス");
        assert_eq!(normalize("").unwrap_err().reason, "HASHTAG_INVALID");
        assert_eq!(normalize("two words").unwrap_err().reason, "HASHTAG_INVALID");
    }

    #[test]
    fn a_hashtag_without_public_shorts_leaves_the_index() {
        let mut hashtag = HashtagRow {
            id: Uuid::now_v7(),
            tag: "dance".into(),
            use_count: 3,
            adults_only_count: 1,
            view_count: 0,
            trend_score: 0.0,
            trend_rank: 0,
        };
        let doc = search_doc(&hashtag);
        assert!(doc.public);
        assert_eq!((doc.title.as_str(), doc.path.as_str(), doc.score), ("#dance", "/shorts/tags/dance", 2.0));
        assert_eq!(doc.extra["short_count"], 2, "the document is a visitor's");
        hashtag.use_count = 1;
        assert!(search_doc(&hashtag).public, "adults find it");
        hashtag.use_count = 0;
        assert!(!search_doc(&hashtag).public);
    }
}
