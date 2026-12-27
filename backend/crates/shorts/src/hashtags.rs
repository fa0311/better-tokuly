//! Hashtags: the registry, hashtag pages, trending and completion.
//!
//! A hashtag row exists once a short has carried the tag; `use_count`
//! counts the public shorts carrying it right now (kept exact by
//! [`crate::listing`]), and a hashtag with a count of zero is not shown
//! anywhere. `view_count` is the views of those shorts: it moves with them, and
//! with their views as those are counted ([`add_views_in`]). `adults_only_count`
//! is how many of the shorts are for adults only, and `adults_only_view_count`
//! how many of the views are theirs; the mark of a short moves both
//! ([`follow_mark`]). Trending is computed by the ranking
//! worker ([`refresh_trending`]).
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
use tokuly_social::sight;

use crate::{
    access::{self, Viewer},
    counts::Apart,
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
}

const HASHTAG_COLUMNS: &str = "h.id, h.tag, h.use_count, h.adults_only_count";

impl HashtagRow {
    /// The public shorts everybody may see.
    fn open_count(&self) -> i64 {
        (self.use_count - self.adults_only_count).max(0)
    }

    /// Path of the hashtag page in the web app.
    pub fn path(&self) -> tokuly_core::pages::PagePath {
        tokuly_core::pages::shorts_tag(&self.tag)
    }
}

/// A hashtag as one viewer sees it.
#[derive(Debug, sqlx::FromRow)]
pub struct SeenHashtag {
    id: Uuid,
    tag: String,
    /// The public shorts that are there for the viewer, and their views.
    shorts: i64,
    views: i64,
    trend_rank: i32,
}

impl SeenHashtag {
    pub fn to_proto(&self) -> Hashtag {
        Hashtag {
            tag: self.tag.clone(),
            short_count: self.shorts,
            view_count: self.views,
            trending_rank: self.trend_rank,
            ..Default::default()
        }
    }
}

/// SQL: the hashtags for which `asked` holds (a condition on `t`, whose first own
/// parameter is `$4`) and of which a viewer may see a short ([`seen_by`]), in
/// the `order` given (`ORDER BY` and `LIMIT` on `h`).
///
/// Their counts leave out what is hidden from the viewer: the listed shorts of
/// who is in a block with them or was locked or suspended a moment ago
/// ([`Apart`]), and those for adults only if they may not see
/// such, but for their own. So a count never disagrees with the page behind it and gives
/// away what was left out, and since it is there before a limit, a list is never
/// shorter than what there is. Search asks this for hundreds of hashtags at a
/// time: how many are marked, with how many views, is stored, and otherwise only
/// the shorts of those accounts and the viewer's own are read, never all those of a
/// hashtag.
fn seen(asked: &str, order: &str) -> String {
    format!(
        "WITH asked AS (
             SELECT t.* FROM short_hashtags t WHERE t.use_count > 0 AND {asked}
         ), otherwise AS (
             SELECT u.hashtag_id, sum(hides.sign) AS shorts, sum(hides.sign * s.view_count) AS views
             FROM shorts s JOIN short_hashtag_uses u ON u.short_id = s.id JOIN asked t ON t.id = u.hashtag_id
             CROSS JOIN LATERAL (
                 SELECT CASE WHEN s.owner_id IS DISTINCT FROM $1 THEN 1 ELSE -1 END AS sign
             ) hides
             WHERE s.owner_id = ANY($3) AND s.listed
               AND CASE WHEN s.owner_id IS DISTINCT FROM $1 THEN $2 OR NOT s.adults_only ELSE s.adults_only END
             GROUP BY u.hashtag_id
         ), h AS (
             SELECT t.id, t.tag, t.trend_rank,
                    (t.use_count - CASE WHEN $2 THEN 0 ELSE t.adults_only_count END
                        - COALESCE(o.shorts, 0))::bigint AS shorts,
                    GREATEST(t.view_count - CASE WHEN $2 THEN 0 ELSE t.adults_only_view_count END
                        - COALESCE(o.views, 0), 0)::bigint AS views
             FROM asked t LEFT JOIN otherwise o ON o.hashtag_id = t.id
         ) SELECT h.* FROM h WHERE h.shorts > 0 {order}"
    )
}

/// [`seen`] with what it asks of the viewer.
async fn seen_by<'q>(
    core: &Core,
    viewer: &Viewer,
    asked: &str,
    order: &str,
) -> AppResult<sqlx::query::QueryAs<'q, sqlx::Postgres, SeenHashtag, sqlx::postgres::PgArguments>> {
    let apart = Apart::load(core, viewer).await?;
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(seen(asked, order))).bind(apart.own).bind(apart.adult).bind(apart.owners))
}

/// The hashtags of shorts, for search ([`tokuly_core::hashtags`]).
pub(crate) struct FoundHashtags(pub Core);

#[async_trait]
impl HashtagSource for FoundHashtags {
    async fn shown_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Extra>> {
        let viewer = Viewer::load(&self.0, viewer).await?;
        let rows = seen_by(&self.0, &viewer, "t.id = ANY($4)", "").await?.bind(ids).fetch_all(&self.0.db).await?;
        Ok(rows
            .into_iter()
            .map(|row| (row.id, Extra::from_iter([("short_count".to_owned(), row.shorts.into())])))
            .collect())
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
        let views: i64 = sqlx::query_scalar("SELECT view_count FROM shorts WHERE id = $1")
            .bind(short_id)
            .fetch_one(&mut *conn)
            .await?;
        let by = if adults_only { 1 } else { -1 };
        for mut hashtag in touched {
            let before = hashtag.open_count();
            hashtag.adults_only_count = (hashtag.adults_only_count + by).max(0);
            sqlx::query(
                "UPDATE short_hashtags SET adults_only_count = $2,
                        adults_only_view_count = GREATEST(adults_only_view_count + $3, 0) WHERE id = $1",
            )
            .bind(hashtag.id)
            .bind(hashtag.adults_only_count)
            .bind(by * views)
            .execute(&mut *conn)
            .await?;
            if (before == 0) != (hashtag.open_count() == 0) {
                index(conn, &hashtag).await?;
            }
        }
        Ok(())
    })
}

/// The shorts `ids`, whose rows are locked, got `views` more each: so did their
/// hashtags.
pub(crate) async fn add_views_in(conn: &mut PgConnection, ids: &[Uuid], views: &[i64]) -> AppResult<()> {
    // Locked in tag order, like everything that takes several.
    let touched: Vec<Uuid> = sqlx::query_scalar(
        "SELECT h.id FROM short_hashtags h
         WHERE h.id IN (SELECT hashtag_id FROM short_hashtag_uses WHERE short_id = ANY($1))
         ORDER BY h.tag FOR UPDATE OF h",
    )
    .bind(ids)
    .fetch_all(&mut *conn)
    .await?;
    if touched.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "UPDATE short_hashtags h SET view_count = h.view_count + more.views,
                adults_only_view_count = h.adults_only_view_count + more.marked
         FROM (SELECT u.hashtag_id, sum(d.views)::bigint AS views,
                      COALESCE(sum(d.views) FILTER (WHERE s.adults_only), 0)::bigint AS marked
               FROM unnest($1::uuid[], $2::bigint[]) AS d(short_id, views)
               JOIN shorts s ON s.id = d.short_id
               JOIN short_hashtag_uses u ON u.short_id = s.id
               GROUP BY u.hashtag_id) more
         WHERE h.id = more.hashtag_id",
    )
    .bind(ids)
    .bind(views)
    .execute(&mut *conn)
    .await?;
    Ok(())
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

/// The hashtag `tag` (normalized), if any public short that `viewer` may see carries it.
pub async fn page_of(core: &Core, viewer: &Viewer, tag: &str) -> AppResult<Option<SeenHashtag>> {
    Ok(seen_by(core, viewer, "t.tag = $4", "").await?.bind(tag).fetch_optional(&core.db).await?)
}

/// The trending hashtags, the strongest first.
pub async fn trending(core: &Core, viewer: &Viewer, limit: i64) -> AppResult<Vec<SeenHashtag>> {
    Ok(seen_by(core, viewer, "t.trend_rank > 0", "ORDER BY h.trend_rank LIMIT $4")
        .await?
        .bind(limit)
        .fetch_all(&core.db)
        .await?)
}

/// Hashtags starting with `prefix` (normalized), the most used first.
pub async fn suggest(core: &Core, viewer: &Viewer, prefix: &str, limit: i64) -> AppResult<Vec<SeenHashtag>> {
    Ok(seen_by(core, viewer, "t.tag LIKE $4", "ORDER BY h.shorts DESC, h.tag LIMIT $5")
        .await?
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
        viewer.drop_locked(core, &mut rows, ShortRow::lock_facts).await?;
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
    viewer.drop_locked(core, &mut rows, ShortRow::lock_facts).await?;
    Ok((rows, info))
}

/// Where the snapshot of a hashtag's TOP order is kept.
pub fn top_key(hashtag_id: Uuid) -> String {
    format!("shorts:top:hashtag:{}", hashtag_id.simple())
}

/// Recomputes which hashtags trend. A hashtag's trend is the summed
/// `trending` (decayed recent engagement) of the public shorts carrying it
/// that are not for adults only (everybody sees the same ranking), without
/// those of who was locked or suspended a moment ago, which still look listed:
/// the order cannot be worked out again for each reader, as the counts are;
/// the top [`TRENDING_SIZE`] carried by at least [`TREND_MIN_CHANNELS`]
/// channels are ranked. Returns how many hashtags trend.
///
/// The hashtags it rewrites are locked first, in tag order: the order in
/// which a short being published or edited locks its hashtags (see
/// `listing::sync_hashtags_in`), so the two wait for each other instead of
/// deadlocking.
pub async fn refresh_trending(core: &Core) -> AppResult<u64> {
    let gone = sight::maybe_miscounted(core, None).await?;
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
                           WHERE u.hashtag_id = h.id AND s.listed AND NOT s.adults_only AND s.trending > 0
                             AND s.owner_id <> ALL($2))",
    )
    .bind(&rewritten)
    .bind(&gone)
    .execute(&mut *tx)
    .await?;
    let ranked: i64 = sqlx::query_scalar(
        "WITH active AS (
             SELECT u.hashtag_id, sum(s.trending) AS trend, count(DISTINCT s.channel_id) AS channels
             FROM shorts s JOIN short_hashtag_uses u ON u.short_id = s.id
             WHERE s.listed AND NOT s.adults_only AND s.trending > 0 AND s.owner_id <> ALL($4)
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
                 trend_rank = CASE WHEN r.position BETWEEN 1 AND $2 THEN r.position ELSE 0 END
             FROM ranked r WHERE r.hashtag_id = h.id AND h.id = ANY($3)
             RETURNING h.trend_rank
         )
         SELECT count(*) FROM written WHERE trend_rank > 0",
    )
    .bind(TREND_MIN_CHANNELS)
    .bind(TRENDING_SIZE)
    .bind(&rewritten)
    .bind(&gone)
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
        path: Some(hashtag.path()),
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
        let mut hashtag = HashtagRow { id: Uuid::now_v7(), tag: "dance".into(), use_count: 3, adults_only_count: 1 };
        let doc = search_doc(&hashtag);
        assert!(doc.public);
        assert_eq!(
            (doc.title.as_str(), doc.path.as_ref().unwrap().as_str(), doc.score),
            ("#dance", "/shorts/tags/dance", 2.0)
        );
        assert_eq!(doc.extra["short_count"], 2, "the document is a visitor's");
        hashtag.use_count = 1;
        assert!(search_doc(&hashtag).public, "adults find it");
        hashtag.use_count = 0;
        assert!(!search_doc(&hashtag).public);
    }
}
