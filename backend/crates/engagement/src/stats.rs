//! The numbers of a subject (`subject_stats`, `reaction_emoji_counts`,
//! `share_counts`), and what follows from a change to them.
//!
//! Counters move in the transaction that changes the rows they count, so
//! they cannot drift. After the commit two things happen, both best effort:
//! the owning domain hears about it (`SubjectResolver::counter_changed`, for
//! its own denormalized copies), and everyone watching the subject gets the
//! new totals pushed, at most about once a second per subject.
use std::{collections::HashMap, time::Duration};

use sqlx::PgConnection;
use tokuly_core::prelude::*;
use tokuly_proto::{
    common::SubjectType,
    engagement::{CountersChanged, EmojiCount, EngagementEvent, ReactionSummary},
};

use crate::{
    Engagement,
    comments::status,
    reactions::{self, Pictures, Stored},
    subjects::SubjectKey,
};

/// Emoji listed in a `ReactionSummary` (all of them once the subject is full).
pub(crate) const SUMMARY_EMOJI: i64 = 20;

/// The quiet time between two pushes of a subject's counters.
const PUSH_INTERVAL: Duration = Duration::from_secs(1);

/// One of the counters of a subject.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub(crate) enum Counter {
    Like,
    Dislike,
    Emoji,
    Comment,
    Bookmark,
    Share,
}

impl Counter {
    /// The name the owning domain hears in `counter_changed`.
    pub(crate) fn name(self) -> &'static str {
        match self {
            Self::Like => "like_count",
            Self::Dislike => "dislike_count",
            Self::Emoji => "reaction_count",
            Self::Comment => "comment_count",
            Self::Bookmark => "bookmark_count",
            Self::Share => "share_count",
        }
    }

    fn insert_sql(self) -> &'static str {
        macro_rules! upsert {
            ($column:literal) => {
                concat!(
                    "INSERT INTO subject_stats (subject_type, subject_id, owner_id, ",
                    $column,
                    ") VALUES ($1, $2, $3, GREATEST($4, 0)) ON CONFLICT (subject_type, subject_id) DO UPDATE SET ",
                    $column,
                    " = GREATEST(subject_stats.",
                    $column,
                    " + $4, 0)"
                )
            };
        }
        match self {
            Self::Like => upsert!("like_count"),
            Self::Dislike => upsert!("dislike_count"),
            Self::Emoji => upsert!("emoji_count"),
            Self::Comment => upsert!("comment_count"),
            Self::Bookmark => upsert!("bookmark_count"),
            Self::Share => upsert!("share_count"),
        }
    }

    fn update_sql(self) -> &'static str {
        macro_rules! update {
            ($column:literal) => {
                concat!(
                    "UPDATE subject_stats SET ",
                    $column,
                    " = GREATEST(",
                    $column,
                    " + $3, 0) WHERE subject_type = $1 AND subject_id = $2"
                )
            };
        }
        match self {
            Self::Like => update!("like_count"),
            Self::Dislike => update!("dislike_count"),
            Self::Emoji => update!("emoji_count"),
            Self::Comment => update!("comment_count"),
            Self::Bookmark => update!("bookmark_count"),
            Self::Share => update!("share_count"),
        }
    }
}

/// Moves a counter of a subject. `owner_id` is the subject's owner, written
/// when this is the first number the subject gets; without one (a subject
/// that no longer resolves) only an existing row is changed.
pub(crate) async fn add(
    conn: &mut PgConnection,
    key: SubjectKey,
    owner_id: Option<Uuid>,
    counter: Counter,
    delta: i64,
) -> AppResult<()> {
    if delta == 0 {
        return Ok(());
    }
    match owner_id {
        Some(owner_id) => {
            sqlx::query(counter.insert_sql())
                .bind(key.kind)
                .bind(key.id)
                .bind(owner_id)
                .bind(delta)
                .execute(conn)
                .await?
        }
        None => sqlx::query(counter.update_sql()).bind(key.kind).bind(key.id).bind(delta).execute(conn).await?,
    };
    Ok(())
}

/// Moves the count of one emoji on a subject. Rows that reach zero go away.
pub(crate) async fn add_emoji(conn: &mut PgConnection, key: SubjectKey, emoji: &str, delta: i64) -> AppResult<()> {
    if delta > 0 {
        sqlx::query(
            "INSERT INTO reaction_emoji_counts (subject_type, subject_id, emoji, count) VALUES ($1, $2, $3, $4)
             ON CONFLICT (subject_type, subject_id, emoji) DO UPDATE SET count = reaction_emoji_counts.count + $4",
        )
        .bind(key.kind)
        .bind(key.id)
        .bind(emoji)
        .bind(delta)
        .execute(conn)
        .await?;
    } else if delta < 0 {
        // Two statements: one statement cannot change and delete the same row.
        sqlx::query(
            "UPDATE reaction_emoji_counts SET count = count + $4 WHERE subject_type = $1 AND subject_id = $2 AND emoji = $3",
        )
        .bind(key.kind)
        .bind(key.id)
        .bind(emoji)
        .bind(delta)
        .execute(&mut *conn)
        .await?;
        sqlx::query(
            "DELETE FROM reaction_emoji_counts WHERE subject_type = $1 AND subject_id = $2 AND emoji = $3 AND count <= 0",
        )
        .bind(key.kind)
        .bind(key.id)
        .bind(emoji)
        .execute(conn)
        .await?;
    }
    Ok(())
}

/// Counts the numbers of `keys` again from the rows there are, comments with
/// the replies and votes on their own row included: what came back from a
/// takedown may miss somebody who was counted then. Shares have no rows and
/// keep their number. Locks in the order every change follows ([`reactions`]).
pub(crate) async fn recount(conn: &mut PgConnection, keys: &[SubjectKey]) -> AppResult<()> {
    let comment_ids: Vec<Uuid> = keys.iter().filter(|key| key.is_comment()).map(|key| key.id).collect();
    sqlx::query("SELECT id FROM comments WHERE id = ANY($1) ORDER BY id FOR UPDATE")
        .bind(&comment_ids)
        .execute(&mut *conn)
        .await?;
    sqlx::query(
        "UPDATE comments c SET
             reply_count = (SELECT count(*) FROM comments r WHERE r.parent_id = c.id AND r.status = $2),
             like_count = (SELECT count(*) FROM reactions r
                           WHERE r.subject_type = $3 AND r.subject_id = c.id AND r.kind = $4),
             dislike_count = (SELECT count(*) FROM reactions r
                              WHERE r.subject_type = $3 AND r.subject_id = c.id AND r.kind = $5)
         WHERE c.id = ANY($1)",
    )
    .bind(&comment_ids)
    .bind(status::PUBLISHED)
    .bind(SubjectType::SUBJECT_TYPE_COMMENT as i32)
    .bind(reactions::LIKE)
    .bind(reactions::DISLIKE)
    .execute(&mut *conn)
    .await?;

    let (kinds, ids) = split(keys);
    for sql in [
        "SELECT emoji FROM reaction_emoji_counts
         WHERE (subject_type, subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[])) AND $3 > 0
         ORDER BY subject_type, subject_id, emoji FOR UPDATE",
        "UPDATE reaction_emoji_counts c SET count = (
             SELECT count(*) FROM reactions r
             WHERE r.subject_type = c.subject_type AND r.subject_id = c.subject_id AND r.kind = $3 AND r.emoji = c.emoji)
         WHERE (subject_type, subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[]))",
        "DELETE FROM reaction_emoji_counts
         WHERE (subject_type, subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[])) AND $3 > 0 AND count <= 0",
    ] {
        sqlx::query(sql).bind(&kinds).bind(&ids).bind(reactions::EMOJI).execute(&mut *conn).await?;
    }

    sqlx::query(
        "SELECT subject_id FROM subject_stats
         WHERE (subject_type, subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[]))
         ORDER BY subject_type, subject_id FOR UPDATE",
    )
    .bind(&kinds)
    .bind(&ids)
    .execute(&mut *conn)
    .await?;
    sqlx::query(
        "UPDATE subject_stats s SET
             like_count = r.likes, dislike_count = r.dislikes, emoji_count = r.emoji,
             comment_count = (
                 SELECT count(*) FROM comments c LEFT JOIN comments p ON p.id = c.parent_id
                 WHERE c.subject_type = s.subject_type AND c.subject_id = s.subject_id
                   AND c.status = $6 AND (c.parent_id IS NULL OR p.status = $6)),
             bookmark_count = (
                 SELECT count(*) FROM bookmarks b JOIN bookmark_collections c ON c.id = b.collection_id
                 WHERE b.subject_type = s.subject_type AND b.subject_id = s.subject_id AND c.is_default)
         FROM (
             SELECT k.kind, k.id, count(*) FILTER (WHERE r.kind = $3) AS likes,
                    count(*) FILTER (WHERE r.kind = $4) AS dislikes, count(*) FILTER (WHERE r.kind = $5) AS emoji
             FROM unnest($1::integer[], $2::uuid[]) AS k(kind, id)
             LEFT JOIN reactions r ON r.subject_type = k.kind AND r.subject_id = k.id
             GROUP BY k.kind, k.id
         ) r
         WHERE s.subject_type = r.kind AND s.subject_id = r.id",
    )
    .bind(&kinds)
    .bind(&ids)
    .bind(reactions::LIKE)
    .bind(reactions::DISLIKE)
    .bind(reactions::EMOJI)
    .bind(status::PUBLISHED)
    .execute(conn)
    .await?;
    Ok(())
}

/// The likes and the comments in public view of a subject.
pub(crate) async fn likes_and_comments(conn: &mut PgConnection, key: SubjectKey) -> AppResult<(i64, i64)> {
    let row: Option<(i64, i64)> = sqlx::query_as(
        "SELECT like_count, comment_count FROM subject_stats WHERE subject_type = $1 AND subject_id = $2",
    )
    .bind(key.kind)
    .bind(key.id)
    .fetch_optional(conn)
    .await?;
    Ok(row.unwrap_or_default())
}

#[derive(Debug, Clone, Default, sqlx::FromRow)]
pub(crate) struct StatsRow {
    pub subject_type: i32,
    pub subject_id: Uuid,
    pub like_count: i64,
    pub dislike_count: i64,
    pub emoji_count: i64,
    pub comment_count: i64,
    pub bookmark_count: i64,
    pub share_count: i64,
}

#[derive(sqlx::FromRow)]
struct EmojiRow {
    subject_type: i32,
    subject_id: Uuid,
    emoji: String,
    count: i64,
    distinct_emoji: i64,
}

/// The numbers of many subjects: counters, and the most used emoji of each.
#[derive(Debug, Default)]
pub(crate) struct Stats {
    rows: HashMap<SubjectKey, StatsRow>,
    emoji: HashMap<SubjectKey, Vec<EmojiCount>>,
    distinct_emoji: HashMap<SubjectKey, i64>,
}

impl Stats {
    /// The counters of a subject; all zero when it has none yet.
    pub(crate) fn of(&self, key: SubjectKey) -> StatsRow {
        self.rows.get(&key).cloned().unwrap_or_default()
    }

    /// The reaction summary of a subject for a viewer whose own reactions
    /// are `own` (oldest first), without rules and pictures.
    pub(crate) fn reactions(&self, key: SubjectKey, own: &[Stored]) -> ReactionSummary {
        let row = self.of(key);
        ReactionSummary {
            like_count: row.like_count,
            dislike_count: row.dislike_count,
            emoji_counts: self.emoji.get(&key).cloned().unwrap_or_default(),
            emoji_total: row.emoji_count,
            distinct_emoji: self.distinct_emoji.get(&key).copied().unwrap_or_default().try_into().unwrap_or(i32::MAX),
            viewer_reaction: reactions::representative(own).map(Stored::to_proto).into(),
            viewer_reactions: own.iter().map(Stored::to_proto).collect(),
            ..Default::default()
        }
    }
}

fn split(keys: &[SubjectKey]) -> (Vec<i32>, Vec<Uuid>) {
    keys.iter().map(|key| (key.kind, key.id)).unzip()
}

/// Loads the numbers of `keys` in two queries. A subject that carries
/// `full_at` distinct emoji or more lists every one of them, not only the
/// most used.
pub(crate) async fn load(core: &Core, keys: &[SubjectKey], full_at: i32) -> AppResult<Stats> {
    if keys.is_empty() {
        return Ok(Stats::default());
    }
    let (kinds, ids) = split(keys);
    let rows: Vec<StatsRow> = sqlx::query_as(
        "SELECT subject_type, subject_id, like_count, dislike_count, emoji_count, comment_count, bookmark_count, share_count
         FROM subject_stats
         WHERE (subject_type, subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[]))",
    )
    .bind(&kinds)
    .bind(&ids)
    .fetch_all(&core.db)
    .await?;
    let emoji: Vec<EmojiRow> = sqlx::query_as(
        "SELECT subject_type, subject_id, emoji, count, distinct_emoji FROM (
             SELECT subject_type, subject_id, emoji, count,
                    row_number() OVER (PARTITION BY subject_type, subject_id ORDER BY count DESC, emoji) AS rank,
                    count(*) OVER (PARTITION BY subject_type, subject_id) AS distinct_emoji
             FROM reaction_emoji_counts
             WHERE (subject_type, subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[]))
         ) ranked
         WHERE rank <= $3 OR distinct_emoji >= $4
         ORDER BY subject_type, subject_id, rank",
    )
    .bind(&kinds)
    .bind(&ids)
    .bind(SUMMARY_EMOJI)
    .bind(i64::from(full_at))
    .fetch_all(&core.db)
    .await?;
    let mut stats = Stats::default();
    for row in rows {
        stats.rows.insert(SubjectKey { kind: row.subject_type, id: row.subject_id }, row);
    }
    for row in emoji {
        stats.distinct_emoji.insert(SubjectKey { kind: row.subject_type, id: row.subject_id }, row.distinct_emoji);
        stats.emoji.entry(SubjectKey { kind: row.subject_type, id: row.subject_id }).or_default().push(EmojiCount {
            emoji: row.emoji,
            count: row.count,
            ..Default::default()
        });
    }
    Ok(stats)
}

fn lead_key(key: SubjectKey) -> String {
    format!("engagement:push:lead:{}:{}", key.kind, key.id)
}

fn trail_key(key: SubjectKey) -> String {
    format!("engagement:push:trail:{}:{}", key.kind, key.id)
}

impl Engagement {
    /// Tells the owning domain that a counter of its subject moved. Never
    /// fails the caller: the change itself is already committed.
    pub(crate) async fn counter_changed(&self, key: SubjectKey, counter: Counter, delta: i64) {
        if delta == 0 {
            return;
        }
        if let Err(error) = self.core.subjects.counter_changed(key.subject_type(), key.id, counter.name(), delta).await
        {
            tracing::warn!(subject_type = key.kind, subject_id = %key.id, counter = counter.name(), %error, "counter callback failed");
        }
    }

    /// Pushes the subject's totals to its topic — now if nothing was pushed
    /// during the last second, otherwise once that second is over, so a
    /// burst of likes costs one push and the last state always arrives.
    pub(crate) async fn counters_dirty(&self, key: SubjectKey) {
        let cache = &self.core.cache;
        match cache.set_nx(&lead_key(key), "1", PUSH_INTERVAL).await {
            Ok(true) => self.push_counters(key).await,
            Ok(false) => {
                // One trailing push per window. Its task forgets the marker
                // before it reads the totals, so a change committed after
                // that read finds the marker gone and schedules the next.
                if matches!(cache.set_nx(&trail_key(key), "1", PUSH_INTERVAL * 3).await, Ok(true)) {
                    let engagement = self.clone();
                    tokio::spawn(async move {
                        tokio::time::sleep(PUSH_INTERVAL).await;
                        let _ = engagement.core.cache.del(&trail_key(key)).await;
                        engagement.push_counters(key).await;
                    });
                }
            }
            Err(error) => tracing::warn!(%error, "counter push throttle unavailable"),
        }
    }

    async fn push_counters(&self, key: SubjectKey) {
        let stats = match load(&self.core, &[key], self.cfg.reaction_emoji_per_subject).await {
            Ok(stats) => stats,
            Err(error) => {
                tracing::warn!(%error, "counter push skipped");
                return;
            }
        };
        let row = stats.of(key);
        let mut reactions = stats.reactions(key, &[]);
        match Pictures::for_summaries(&self.core, None, &[&reactions]).await {
            Ok(pictures) => pictures.dress_summary(&mut reactions),
            Err(error) => {
                tracing::warn!(%error, "counter push skipped");
                return;
            }
        }
        let event = EngagementEvent {
            subject: key.to_ref().into(),
            event: Some(
                CountersChanged {
                    reactions: reactions.into(),
                    comment_count: row.comment_count,
                    bookmark_count: row.bookmark_count,
                    share_count: row.share_count,
                    ..Default::default()
                }
                .into(),
            ),
            ..Default::default()
        };
        self.core.rt.notify_topic(&key.topic(), &event).await;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_counter_has_its_own_column_and_name() {
        let all =
            [Counter::Like, Counter::Dislike, Counter::Emoji, Counter::Comment, Counter::Bookmark, Counter::Share];
        let names: std::collections::HashSet<&str> = all.iter().map(|c| c.name()).collect();
        let inserts: std::collections::HashSet<&str> = all.iter().map(|c| c.insert_sql()).collect();
        let updates: std::collections::HashSet<&str> = all.iter().map(|c| c.update_sql()).collect();
        assert_eq!((names.len(), inserts.len(), updates.len()), (6, 6, 6));
        assert!(
            Counter::Comment.insert_sql().contains("comment_count = GREATEST(subject_stats.comment_count + $4, 0)")
        );
        assert!(
            Counter::Share
                .update_sql()
                .starts_with("UPDATE subject_stats SET share_count = GREATEST(share_count + $3, 0)")
        );
    }

    #[test]
    fn a_subject_without_numbers_reads_as_zero() {
        let key = SubjectKey::new(SubjectType::SUBJECT_TYPE_NOTE, Uuid::now_v7());
        let stats = Stats::default();
        assert_eq!(stats.of(key).comment_count, 0);
        let summary = stats.reactions(key, &[]);
        assert_eq!((summary.like_count, summary.emoji_total, summary.emoji_counts.len()), (0, 0, 0));
        assert!(summary.viewer_reaction.as_option().is_none() && summary.viewer_reactions.is_empty());
    }
}
