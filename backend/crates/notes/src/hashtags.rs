//! Hashtags: the directory of tags, how many public notes carry each, the
//! trending ranking and completion while typing.
//!
//! `hashtags.note_count` counts public notes only (it is what people see
//! next to a tag), while `note_hashtags` links
//! every note to its tags, so a friends-only note still shows up for its
//! author's friends in the hashtag timeline. `hashtags.adults_only_count` is how
//! many of the public ones are for adults only: whoever may not see those is
//! shown the rest ([`seen`]), and the mark of a note moves it
//! ([`follow_mark`]).
//!
//! A hashtag is in the search index (`kind: "hashtag"`) for as long as at
//! least one public note carries it, with the count of a visitor. Search asks
//! here what a hit is to its reader ([`FoundHashtags`]).
use std::collections::HashMap;

use async_trait::async_trait;
use chrono::{DateTime, Utc};
use sqlx::{
    PgConnection, Postgres, Transaction,
    postgres::{PgArguments, PgRow},
    query::QueryAs,
};
use tokuly_core::{
    adults_only::{self, Following},
    db,
    hashtags::{Extra, HashtagSource},
    outbound::{self, SearchDoc},
    prelude::*,
};
use tokuly_proto::{
    common::Visibility,
    notes::{Hashtag, TrendingHashtag},
};
use tokuly_social::sight;

use crate::{
    Notes,
    model::{hashtag_path, id_floor},
};

/// Age at which a use of a hashtag counts half towards the trend score.
const TREND_HALF_LIFE_HOURS: f64 = 6.0;
/// Hashtags kept in the ranking.
const TREND_SIZE: i64 = 50;
/// Hashtags re-sent to the search index per refresh.
const REINDEX_BATCH: i64 = 500;

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct HashtagRow {
    pub id: Uuid,
    pub tag: String,
    /// Public notes.
    pub note_count: i64,
    /// Those of `note_count` that are for adults only.
    pub adults_only_count: i64,
    pub created_at: DateTime<Utc>,
}

impl HashtagRow {
    /// The public notes everybody may see.
    fn open_count(&self) -> i64 {
        (self.note_count - self.adults_only_count).max(0)
    }

    fn search_doc(&self) -> SearchDoc {
        SearchDoc {
            kind: "hashtag".to_owned(),
            id: self.id,
            title: format!("#{}", self.tag),
            text: String::new(),
            tags: vec![self.tag.clone()],
            owner_id: None,
            public: self.note_count > 0,
            image_url: None,
            path: Some(hashtag_path(&self.tag)),
            created_at: self.created_at.timestamp(),
            score: self.open_count() as f64,
            extra: serde_json::json!({ "tag": self.tag, "note_count": self.open_count() }),
        }
    }
}

/// Links a new note to its hashtags, creating tags seen for the first time,
/// and counts the note towards them if it is public (`listed`).
pub(crate) async fn link(
    tx: &mut Transaction<'_, Postgres>,
    note_id: Uuid,
    tags: &[String],
    listed: bool,
    adults_only: bool,
) -> AppResult<()> {
    if tags.is_empty() {
        return Ok(());
    }
    // Tags are written in a fixed order, so two notes sharing tags cannot
    // wait on each other's rows in a circle.
    let mut ordered = tags.to_vec();
    ordered.sort();
    ordered.dedup();
    let rows: Vec<HashtagRow> = sqlx::query_as(
        "INSERT INTO hashtags (tag, note_count, adults_only_count)
         SELECT tag, $2, $3 FROM unnest($1::text[]) AS t(tag) ORDER BY tag
         ON CONFLICT (tag) DO UPDATE SET note_count = hashtags.note_count + EXCLUDED.note_count,
             adults_only_count = hashtags.adults_only_count + EXCLUDED.adults_only_count
         RETURNING id, tag, note_count, adults_only_count, created_at",
    )
    .bind(&ordered)
    .bind(i64::from(listed))
    .bind(i64::from(listed && adults_only))
    .fetch_all(&mut **tx)
    .await?;
    let ids: Vec<Uuid> = rows.iter().map(|row| row.id).collect();
    sqlx::query("INSERT INTO note_hashtags (hashtag_id, note_id) SELECT id, $2 FROM unnest($1::uuid[]) AS t(id) ON CONFLICT DO NOTHING")
        .bind(&ids)
        .bind(note_id)
        .execute(&mut **tx)
        .await?;
    if listed {
        // A tag's first public note puts it into the search index, its first
        // one for everybody gives it a number there.
        for row in rows.iter().filter(|row| row.note_count == 1 || (!adults_only && row.open_count() == 1)) {
            index(tx, row).await?;
        }
    }
    Ok(())
}

/// Takes `tags` off a note (an edit removed them), and out of the listed
/// counts if the note is listed.
pub(crate) async fn unlink(
    tx: &mut Transaction<'_, Postgres>,
    note_id: Uuid,
    tags: &[String],
    listed: bool,
    adults_only: bool,
) -> AppResult<()> {
    if tags.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "DELETE FROM note_hashtags nh USING hashtags h WHERE nh.hashtag_id = h.id AND nh.note_id = $1 AND h.tag = ANY($2)",
    )
    .bind(note_id)
    .bind(tags)
    .execute(&mut **tx)
    .await?;
    if listed {
        adjust(tx, &[Change::of_note(tags, adults_only, -1)]).await?;
    }
    Ok(())
}

/// Locks the hashtags among `tags` that exist, in tag order, for a change that
/// takes several steps (a mark, then the tags of a new text). Each step locks
/// in that order by itself; two notes changed at once would still wait for each
/// other in a circle when a later step needs a tag before one of an earlier.
pub(crate) async fn lock(conn: &mut PgConnection, tags: &[&String]) -> AppResult<()> {
    if tags.is_empty() {
        return Ok(());
    }
    sqlx::query("SELECT 1 FROM hashtags WHERE tag = ANY($1) ORDER BY tag FOR UPDATE").bind(tags).execute(conn).await?;
    Ok(())
}

/// What a note does to the counts of its tags.
pub(crate) struct Change<'a> {
    tags: &'a [String],
    /// Added to `note_count` and to `adults_only_count`.
    notes: i64,
    adults_only: i64,
}

impl<'a> Change<'a> {
    /// A note is counted (`by` 1), or no longer (-1).
    pub fn of_note(tags: &'a [String], adults_only: bool, by: i64) -> Self {
        Self { tags, notes: by, adults_only: if adults_only { by } else { 0 } }
    }
}

/// A note was marked as for adults only, or its mark taken off
/// ([`adults_only::Marks::follow`]): of its tags, one more or one less is. A
/// note that is not listed is in no count.
pub(crate) fn follow_mark(conn: &mut PgConnection, note_id: Uuid, adults_only: bool) -> Following<'_> {
    Box::pin(async move {
        let tags: Option<Vec<String>> = sqlx::query_scalar("SELECT hashtags FROM notes WHERE id = $1 AND listed")
            .bind(note_id)
            .fetch_optional(&mut *conn)
            .await?;
        let tags = tags.unwrap_or_default();
        adjust(conn, &[Change { tags: &tags, notes: 0, adults_only: if adults_only { 1 } else { -1 } }]).await
    })
}

/// Moves the counts of each tag: public notes were deleted, or a note became
/// or stopped being public or for adults only. Tags that gain their first
/// public note enter the search index; tags that lose their last one leave it;
/// and one whose last note for everybody goes, or whose first comes, says so there.
pub(crate) async fn adjust(conn: &mut PgConnection, changes: &[Change<'_>]) -> AppResult<()> {
    let mut deltas: HashMap<&str, (i64, i64)> = HashMap::new();
    for change in changes {
        for tag in change.tags {
            let delta = deltas.entry(tag).or_default();
            *delta = (delta.0 + change.notes, delta.1 + change.adults_only);
        }
    }
    if deltas.is_empty() {
        return Ok(());
    }
    let tags: Vec<&str> = deltas.keys().copied().collect();
    let (notes, marked): (Vec<i64>, Vec<i64>) = deltas.values().copied().unzip();
    #[derive(sqlx::FromRow)]
    struct Adjusted {
        #[sqlx(flatten)]
        row: HashtagRow,
        previous: i64,
        previous_adults_only: i64,
    }
    let adjusted: Vec<Adjusted> = sqlx::query_as(
        "WITH locked AS (
             SELECT id, note_count, adults_only_count FROM hashtags WHERE tag = ANY($1) ORDER BY tag FOR UPDATE
         ), change AS (
             SELECT * FROM unnest($1::text[], $2::bigint[], $3::bigint[]) AS t(tag, notes, adults_only)
         )
         UPDATE hashtags h SET note_count = GREATEST(h.note_count + change.notes, 0),
                adults_only_count = GREATEST(h.adults_only_count + change.adults_only, 0)
         FROM change, locked
         WHERE h.tag = change.tag AND locked.id = h.id
         RETURNING h.id, h.tag, h.note_count, h.adults_only_count, h.created_at,
                   locked.note_count AS previous, locked.adults_only_count AS previous_adults_only",
    )
    .bind(tags)
    .bind(notes)
    .bind(marked)
    .fetch_all(&mut *conn)
    .await?;
    for change in &adjusted {
        let row = &change.row;
        let previous_open = change.previous - change.previous_adults_only;
        if (change.previous == 0) != (row.note_count == 0) || (previous_open <= 0) != (row.open_count() == 0) {
            index(conn, row).await?;
        }
    }
    Ok(())
}

/// Sends a hashtag's document to the search index (or removes it when no
/// public note carries the tag) and remembers the counts that were sent.
async fn index(conn: &mut PgConnection, row: &HashtagRow) -> AppResult<()> {
    outbound::index(&mut *conn, row.search_doc()).await?;
    sqlx::query(
        "UPDATE hashtags SET indexed_note_count = note_count, indexed_adults_only_count = adults_only_count
         WHERE id = $1",
    )
    .bind(row.id)
    .execute(&mut *conn)
    .await?;
    Ok(())
}

/// A hashtag as one viewer sees it.
#[derive(Debug, sqlx::FromRow)]
pub(crate) struct SeenHashtag {
    pub id: Uuid,
    tag: String,
    /// The public notes that are there for the viewer.
    note_count: i64,
}

impl SeenHashtag {
    pub fn to_proto(&self) -> Hashtag {
        Hashtag { tag: self.tag.clone(), note_count: self.note_count, ..Default::default() }
    }
}

/// SQL: a query of `rest` on `h`, the hashtags for which `asked` (a condition on `t`) holds, with the `note_count` their viewer sees: without
/// the notes that are not there for them, so that a count never disagrees with the page behind it
/// nor tells of what was left out. What is shown is chosen by that count, before a limit: chosen
/// by another, a list would come out shorter than what there is.
///
/// `$1` is the viewer, `$2` whether they [may see](adults_only::may_see) notes for adults only
/// (their own they do see: a moderator may mark a note of anybody), and `$3` the viewer and those
/// whose listed notes are not there for them ([`sight::maybe_miscounted`]). Only the notes of `$3`
/// are read, never all those of a hashtag; and of an author whose lock or suspension was applied
/// to every note none, since none is listed.
fn seen(asked: &str, rest: &str) -> String {
    format!(
        "WITH asked AS (
             SELECT t.id, t.tag, t.note_count, t.adults_only_count FROM hashtags t WHERE {asked}
         ), otherwise AS (
             SELECT nh.hashtag_id, sum(CASE WHEN n.author_id IS DISTINCT FROM $1 THEN 1 ELSE -1 END) AS notes
             FROM unnest($3::uuid[]) AS o(id)
             JOIN notes n ON n.author_id = o.id AND n.visibility = {public} AND n.listed AND n.hashtags <> '{{}}'
             JOIN note_hashtags nh ON nh.note_id = n.id JOIN asked t ON t.id = nh.hashtag_id
             WHERE NOT EXISTS (SELECT 1 FROM note_authors a WHERE a.user_id = o.id AND a.settled AND (a.locked OR a.suspended))
               AND CASE WHEN n.author_id IS DISTINCT FROM $1 THEN $2 OR NOT n.adults_only ELSE n.adults_only AND NOT $2 END
             GROUP BY nh.hashtag_id
         ), h AS (
             SELECT t.id, t.tag, GREATEST(t.note_count - CASE WHEN $2 THEN 0 ELSE t.adults_only_count END
                        - COALESCE(o.notes, 0), 0)::bigint AS note_count
             FROM asked t LEFT JOIN otherwise o ON o.hashtag_id = t.id
         ) {rest}",
        public = Visibility::VISIBILITY_PUBLIC as i32,
    )
}

/// [`seen`] with what it asks of the viewer. The first own parameter of `asked` and `rest` is `$4`.
async fn seen_by<'q, T>(
    core: &Core,
    viewer: Option<Uuid>,
    asked: &str,
    rest: &str,
) -> AppResult<QueryAs<'q, Postgres, T, PgArguments>>
where
    T: for<'r> sqlx::FromRow<'r, PgRow>,
{
    let (adult, mut owners) =
        tokio::try_join!(adults_only::may_see(core, viewer), sight::maybe_miscounted(core, viewer))?;
    owners.extend(viewer);
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(seen(asked, rest))).bind(viewer).bind(adult).bind(owners))
}

/// The hashtag with this (normalized) tag as `viewer` sees it, if any note ever used it.
pub(crate) async fn find(core: &Core, viewer: Option<Uuid>, tag: &str) -> AppResult<Option<SeenHashtag>> {
    let found = seen_by(core, viewer, "t.tag = $4", "SELECT h.id, h.tag, h.note_count FROM h").await?;
    Ok(found.bind(tag).fetch_optional(&core.db).await?)
}

/// The hashtags of notes, for search ([`tokuly_core::hashtags`]).
pub(crate) struct FoundHashtags(pub Core);

#[async_trait]
impl HashtagSource for FoundHashtags {
    async fn shown_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Extra>> {
        let rows: Vec<SeenHashtag> = seen_by(
            &self.0,
            viewer,
            "t.id = ANY($4) AND t.note_count > 0",
            "SELECT h.id, h.tag, h.note_count FROM h WHERE h.note_count > 0",
        )
        .await?
        .bind(ids)
        .fetch_all(&self.0.db)
        .await?;
        Ok(rows
            .into_iter()
            .map(|row| (row.id, Extra::from_iter([("note_count".to_owned(), row.note_count.into())])))
            .collect())
    }
}

/// Hashtags starting with `prefix` that public notes carry which `viewer` may see, those with
/// the most of them first.
pub(crate) async fn complete(core: &Core, viewer: Option<Uuid>, prefix: &str, limit: i64) -> AppResult<Vec<Hashtag>> {
    let rows: Vec<SeenHashtag> = seen_by(
        core,
        viewer,
        "t.tag LIKE $4 AND t.note_count > 0",
        "SELECT h.id, h.tag, h.note_count FROM h WHERE h.note_count > 0
         ORDER BY h.note_count DESC, h.tag LIMIT $5",
    )
    .await?
    // `%` and `_` in what the user typed are literal characters, not wildcards.
    .bind(db::like_prefix(prefix))
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    Ok(rows.iter().map(SeenHashtag::to_proto).collect())
}

/// SQL: who a use is counted as, for the account in alias `u`: itself, or —
/// for an account younger than `$6` days — the day it joined, so a crowd
/// of accounts made at once counts as one person.
fn who_counts(u: &str) -> String {
    format!(
        "CASE WHEN {u}.created_at > now() - make_interval(days => $6::int) THEN 'joined:' || to_char({u}.created_at, 'YYYY-MM-DD')
              ELSE {u}.id::text END"
    )
}

/// SQL: the account in alias `u` counts towards trends at all: in good
/// standing and at least `min_age_hours` old.
fn counts(u: &str, min_age_hours: i64) -> String {
    format!(
        "{u}.banned_at IS NULL AND {u}.deleted_at IS NULL AND {u}.created_at <= now() - make_interval(hours => {})",
        min_age_hours.max(0)
    )
}

/// The current trending ranking, best first, and when it was computed. The
/// order is everybody's, the counts are what `viewer` may see: of the recent
/// notes, too, those of who was locked or suspended since the ranking was made
/// or is in a block with them are taken off (`hashtag_trend_authors`), and a
/// hashtag that trended by nothing else is not there; the ranks are numbered
/// without it, so no gap tells of it. One whose
/// notes were all marked since is there for those who see them.
pub(crate) async fn trending(
    core: &Core,
    viewer: Option<Uuid>,
    language: &str,
    limit: i64,
) -> AppResult<(Vec<TrendingHashtag>, Option<DateTime<Utc>>)> {
    #[derive(sqlx::FromRow)]
    struct Trend {
        #[sqlx(flatten)]
        hashtag: SeenHashtag,
        rank: i32,
        recent_note_count: i64,
        computed_at: DateTime<Utc>,
    }
    let rows: Vec<Trend> = seen_by(
        core,
        viewer,
        "t.id IN (SELECT hashtag_id FROM hashtag_trends WHERE language = $4)",
        "SELECT h.id, h.tag, h.note_count, (row_number() OVER (ORDER BY r.rank))::int AS rank, recent.notes AS recent_note_count, r.computed_at
         FROM hashtag_trends r JOIN h ON h.id = r.hashtag_id
         CROSS JOIN LATERAL (
             SELECT r.recent_note_count - COALESCE(sum(a.notes), 0)::bigint AS notes FROM hashtag_trend_authors a
             WHERE a.language = r.language AND a.hashtag_id = r.hashtag_id
               AND a.author_id = ANY($3) AND a.author_id IS DISTINCT FROM $1
         ) recent
         WHERE h.note_count > 0 AND recent.notes > 0 AND r.language = $4
         ORDER BY r.rank LIMIT $5",
    )
    .await?
    .bind(language)
    .bind(limit)
    .fetch_all(&core.db)
    .await?;
    let computed_at = rows.first().map(|row| row.computed_at);
    let hashtags = rows
        .iter()
        .map(|row| TrendingHashtag {
            hashtag: row.hashtag.to_proto().into(),
            rank: row.rank,
            recent_note_count: row.recent_note_count,
            ..Default::default()
        })
        .collect();
    Ok((hashtags, computed_at))
}

impl Notes {
    /// Recomputes the trending hashtags (the trending worker; public so
    /// tools and tests can run a pass). Returns how many hashtags trend.
    ///
    /// A hashtag trends when enough different people used it in listed
    /// notes within the window; a note trends when enough different people
    /// liked, renoted, answered or quoted it. Each person counts once, by
    /// their latest use, and a use counts half after six hours — so one
    /// account cannot push a tag up alone, and yesterday's topic fades.
    /// Against a crowd of fresh accounts: accounts younger than
    /// `trend_min_account_age_hours` do not count, and all accounts younger
    /// than `trend_new_account_days` that joined on the same day count as
    /// one person. Rankings exist for all notes and per language.
    ///
    /// The notes of an account locked or suspended a moment ago still look
    /// listed: they are left out here, since the order cannot be worked out
    /// again for each reader. What was counted of whom is kept for the number
    /// readers are told ([`trending`]).
    pub async fn refresh_trends(&self) -> AppResult<usize> {
        let since = Utc::now() - chrono::Duration::hours(self.cfg.trend_window_hours);
        let gone = sight::maybe_miscounted(&self.core, None).await?;
        let mut tx = self.core.db.begin().await?;
        // One refresh at a time, whichever worker process gets there first.
        let free: bool = sqlx::query_scalar("SELECT pg_try_advisory_xact_lock(hashtextextended('notes:trends', 0))")
            .fetch_one(&mut *tx)
            .await?;
        if !free {
            return Ok(0);
        }
        sqlx::query("DELETE FROM hashtag_trends").execute(&mut *tx).await?;
        sqlx::query("DELETE FROM note_trends").execute(&mut *tx).await?;
        let floor = id_floor(since - chrono::Duration::hours(1));
        // What is for adults only stays out: everybody gets the same trends.
        // Who counts (see `who_counts`): each use is counted for all notes
        // ('') and for its language, by author and then by person; a person's
        // heat is their latest use, halved every TREND_HALF_LIFE_HOURS.
        let sql = format!(
            "WITH uses AS (
                 SELECT nh.hashtag_id, l.language, n.author_id, {who} AS who, count(*) AS notes, max(n.created_at) AS latest
                 FROM note_hashtags nh
                 JOIN notes n ON n.id = nh.note_id
                 JOIN users u ON u.id = n.author_id
                 CROSS JOIN LATERAL (SELECT DISTINCT unnest(ARRAY['', n.language]) AS language) l
                 WHERE nh.note_id >= $1 AND n.created_at > $2 AND n.listed AND NOT n.adults_only AND {counts}
                   AND n.author_id <> ALL($7)
                 GROUP BY 1, 2, 3, 4
             ), people AS (
                 SELECT hashtag_id, language, who, sum(notes) AS notes, max(latest) AS latest FROM uses GROUP BY 1, 2, 3
             ), scored AS (
                 SELECT hashtag_id, language, sum(notes)::bigint AS notes,
                        sum(power(0.5, extract(epoch FROM (now() - latest)) / 3600.0 / $3)) AS score
                 FROM people GROUP BY hashtag_id, language HAVING count(*) >= $4
             ), ranked AS (
                 SELECT *, row_number() OVER (PARTITION BY language ORDER BY score DESC, notes DESC, hashtag_id) AS rank FROM scored
             ), trends AS (
                 INSERT INTO hashtag_trends (language, hashtag_id, rank, score, recent_note_count, computed_at)
                 SELECT language, hashtag_id, rank::int, score, notes, now() FROM ranked WHERE rank <= $5
                 RETURNING language, hashtag_id
             ), counted AS (
                 INSERT INTO hashtag_trend_authors (language, hashtag_id, author_id, notes)
                 SELECT language, hashtag_id, author_id, notes FROM uses JOIN trends USING (language, hashtag_id)
             )
             SELECT count(*) FROM trends",
            who = who_counts("u"),
            counts = counts("u", self.cfg.trend_min_account_age_hours),
        );
        let trending: i64 = sqlx::query_scalar(sqlx::AssertSqlSafe(sql))
            // Note IDs are time-ordered: the index on them narrows the scan
            // to recent links (with an hour of slack for clock differences).
            .bind(floor)
            .bind(since)
            .bind(TREND_HALF_LIFE_HOURS)
            .bind(self.cfg.trend_min_authors)
            .bind(TREND_SIZE)
            .bind(self.cfg.trend_new_account_days)
            .bind(&gone)
            .fetch_one(&mut *tx)
            .await?;

        // Notes: likes, renotes, replies and quotes of listed top-level
        // notes within the window, by people other than the author, counted
        // the same way.
        let sql = format!(
            "WITH acts AS (
                 SELECT note_id, user_id, created_at FROM note_likes WHERE id >= $1 AND created_at > $2
                 UNION ALL SELECT note_id, user_id, created_at FROM note_renotes WHERE id >= $1 AND created_at > $2
                 UNION ALL SELECT reply_to_id, author_id, created_at FROM notes WHERE id >= $1 AND created_at > $2 AND reply_to_id IS NOT NULL
                 UNION ALL SELECT quote_of_id, author_id, created_at FROM notes WHERE id >= $1 AND created_at > $2 AND quote_of_id IS NOT NULL
             ), people AS (
                 SELECT a.note_id, l.language, {who} AS who, max(a.created_at) AS latest
                 FROM acts a
                 JOIN notes t ON t.id = a.note_id AND t.listed AND NOT t.adults_only AND t.reply_to_id IS NULL AND t.author_id <> a.user_id
                      AND t.author_id <> ALL($7)
                 JOIN users u ON u.id = a.user_id
                 CROSS JOIN LATERAL (SELECT DISTINCT unnest(ARRAY['', t.language]) AS language) l
                 WHERE {counts}
                   AND EXISTS (SELECT 1 FROM users au WHERE au.id = t.author_id AND au.banned_at IS NULL AND au.deleted_at IS NULL)
                 GROUP BY 1, 2, 3
             ), scored AS (
                 SELECT note_id, language, sum(power(0.5, extract(epoch FROM (now() - latest)) / 3600.0 / $3)) AS score
                 FROM people GROUP BY note_id, language HAVING count(*) >= $4
             ), ranked AS (
                 SELECT *, row_number() OVER (PARTITION BY language ORDER BY score DESC, note_id DESC) AS rank FROM scored
             )
             INSERT INTO note_trends (language, note_id, rank, score, computed_at)
             SELECT language, note_id, rank::int, score, now() FROM ranked WHERE rank <= $5",
            who = who_counts("u"),
            counts = counts("u", self.cfg.trend_min_account_age_hours),
        );
        sqlx::query(sqlx::AssertSqlSafe(sql))
            .bind(floor)
            .bind(since)
            .bind(TREND_HALF_LIFE_HOURS)
            .bind(self.cfg.trend_min_authors)
            .bind(TREND_SIZE)
            .bind(self.cfg.trend_new_account_days)
            .bind(&gone)
            .execute(&mut *tx)
            .await?;

        // Search ranks hashtags by how much they are used; refresh the
        // documents of tags whose count moved since they were last sent.
        let stale: Vec<HashtagRow> = sqlx::query_as(
            "SELECT id, tag, note_count, adults_only_count, created_at FROM hashtags
             WHERE note_count <> indexed_note_count OR adults_only_count <> indexed_adults_only_count ORDER BY id LIMIT $1 FOR UPDATE SKIP LOCKED",
        )
        .bind(REINDEX_BATCH)
        .fetch_all(&mut *tx)
        .await?;
        for row in &stale {
            index(&mut tx, row).await?;
        }
        tx.commit().await?;
        Ok(trending as usize)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hashtags_without_public_notes_leave_the_index() {
        let row = |note_count| HashtagRow {
            id: Uuid::now_v7(),
            tag: "春".into(),
            note_count,
            adults_only_count: 1,
            created_at: Utc::now(),
        };
        let listed = row(3).search_doc();
        assert!(listed.public);
        assert_eq!(
            (listed.kind.as_str(), listed.title.as_str(), listed.path.as_ref().unwrap().as_str(), listed.score),
            ("hashtag", "#春", "/notes/tags/%E6%98%A5", 2.0)
        );
        assert_eq!(listed.extra["note_count"], 2, "the document is a visitor's");
        assert!(row(1).search_doc().public, "adults find it");
        assert!(!row(0).search_doc().public);
    }
}
