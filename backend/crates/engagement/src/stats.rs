//! The numbers of a subject (`subject_stats`, `reaction_emoji_counts`,
//! `share_counts`), and what follows from a change to them.
//!
//! Counters move in the transaction that changes the rows they count, so
//! they cannot drift. After the commit two things happen, both best effort:
//! the owning domain hears about it (`SubjectResolver::counter_changed`, for
//! its own denormalized copies), and everyone watching the subject gets the
//! new totals pushed, at most about once a second per subject.
//!
//! What is stored counts everybody. A reader gets as many as the list beside
//! the number has for them ([`Reader`]), with how far that is from
//! everybody's: a client adds it to the totals pushed to all. Those for whom a
//! change moves that distance (who is in a block with the person behind it)
//! are told to read again instead.
use std::{
    collections::{HashMap, HashSet},
    time::Duration,
};

use sqlx::PgConnection;
use tokuly_core::{prelude::*, realtime::MAX_EXCEPT};
use tokuly_proto::{
    common::SubjectType,
    engagement::{CountersChanged, CountersOutdated, EmojiCount, EngagementEvent, ReactionSummary},
};
use tokuly_social::graph;

use crate::{
    Engagement,
    comments::{counts, status},
    effects::MovedBy,
    reactions::{self, Pictures, Stored},
    subjects::SubjectKey,
};

/// Emoji listed in a `ReactionSummary` (all of them once the subject is full).
pub(crate) const SUMMARY_EMOJI: i64 = 20;

/// The quiet time between two pushes of a subject's counters.
const PUSH_INTERVAL: Duration = Duration::from_secs(1);
/// How long what a push has to tell is remembered for the one that follows
/// within [`PUSH_INTERVAL`], should the process that owes it be gone.
const DUE_KEPT: Duration = Duration::from_secs(3600);
/// In the set of what a push has to tell ([`due_key`]): the counters moved.
const MOVED: &str = "";
/// In the same set: somebody unknown moved them.
const ANYONE: &str = "*";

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

/// The numbers of a subject its own domain has a copy of: the likes, the comments in public view, and by how many it
/// is saved.
pub(crate) async fn copied_counts(conn: &mut PgConnection, key: SubjectKey) -> AppResult<(i64, i64, i64)> {
    let row: Option<(i64, i64, i64)> = sqlx::query_as(
        "SELECT like_count, comment_count, bookmark_count FROM subject_stats WHERE subject_type = $1 AND subject_id = $2",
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
    pub owner_id: Uuid,
    pub like_count: i64,
    pub dislike_count: i64,
    pub emoji_count: i64,
    /// The reader's, `comment_count_apart` from what is stored.
    pub comment_count: i64,
    #[sqlx(skip)]
    pub comment_count_apart: i64,
    pub bookmark_count: i64,
    pub share_count: i64,
}

/// Who reads the numbers of a subject, and whom its lists leave out for them.
/// The default is nobody in particular: everybody's numbers.
#[derive(Debug, Default)]
pub(crate) struct Reader {
    id: Option<Uuid>,
    /// In a block with them: neither their comments nor their reactions are there.
    blocked: Vec<Uuid>,
    /// Muted by them: their reactions are not there.
    muted: Vec<Uuid>,
}

impl Reader {
    /// Whose reactions "who reacted" leaves out, and so the numbers do.
    pub(crate) fn left_out_of_reactions(&self) -> Vec<Uuid> {
        self.blocked.iter().chain(&self.muted).copied().collect()
    }
}

/// Reactions of people the reader's lists leave out.
#[derive(sqlx::FromRow)]
struct LeftOutRow {
    subject_type: i32,
    subject_id: Uuid,
    kind: i32,
    emoji: String,
    count: i64,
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
    /// How far the reader's numbers of likes and of each emoji are from everybody's.
    likes_apart: HashMap<SubjectKey, i64>,
    emoji_apart: HashMap<SubjectKey, Vec<EmojiCount>>,
    reader: Option<Uuid>,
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
        // Only the owner has a list of likes; to everybody else the number is all there is.
        let is_owner = self.reader == Some(row.owner_id) && !row.owner_id.is_nil();
        let like_count_apart = if is_owner { self.likes_apart.get(&key).copied().unwrap_or_default() } else { 0 };
        let emoji_apart = self.emoji_apart.get(&key).cloned().unwrap_or_default();
        ReactionSummary {
            like_count: (row.like_count + like_count_apart).max(0),
            like_count_apart,
            dislike_count: row.dislike_count,
            emoji_counts: self.emoji.get(&key).cloned().unwrap_or_default(),
            emoji_total: (row.emoji_count + emoji_apart.iter().map(|apart| apart.count).sum::<i64>()).max(0),
            emoji_counts_apart: emoji_apart,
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

/// Loads the numbers of `keys` for `reader` in a fixed number of queries. A
/// subject that carries `full_at` distinct emoji or more, whoever they are
/// from, lists every one of them, not only the most used.
async fn load(core: &Core, reader: &Reader, keys: &[SubjectKey], full_at: i32) -> AppResult<Stats> {
    if keys.is_empty() {
        return Ok(Stats::default());
    }
    let (kinds, ids) = split(keys);
    let rows: Vec<StatsRow> = sqlx::query_as(
        "SELECT subject_type, subject_id, owner_id, like_count, dislike_count, emoji_count, comment_count, bookmark_count, share_count
         FROM subject_stats
         WHERE (subject_type, subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[]))",
    )
    .bind(&kinds)
    .bind(&ids)
    .fetch_all(&core.db)
    .await?;
    let left_out = reader.left_out_of_reactions();
    let left_out: Vec<LeftOutRow> = if left_out.is_empty() {
        Vec::new()
    } else {
        sqlx::query_as(
            "SELECT subject_type, subject_id, kind, emoji, count(*) AS count FROM reactions
             WHERE user_id = ANY($3) AND kind = ANY($4)
               AND (subject_type, subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[]))
             GROUP BY subject_type, subject_id, kind, emoji
             ORDER BY emoji",
        )
        .bind(&kinds)
        .bind(&ids)
        .bind(&left_out)
        .bind([reactions::LIKE, reactions::EMOJI])
        .fetch_all(&core.db)
        .await?
    };
    let emoji: Vec<EmojiRow> = sqlx::query_as(
        "SELECT subject_type, subject_id, emoji, count, distinct_emoji FROM (
             SELECT c.subject_type, c.subject_id, c.emoji, c.count - COALESCE(o.count, 0) AS count,
                    row_number() OVER (PARTITION BY c.subject_type, c.subject_id
                                       ORDER BY c.count - COALESCE(o.count, 0) DESC, c.emoji) AS rank,
                    count(*) OVER (PARTITION BY c.subject_type, c.subject_id) AS distinct_emoji
             FROM reaction_emoji_counts c
             LEFT JOIN unnest($5::integer[], $6::uuid[], $7::text[], $8::bigint[]) AS o(kind, id, emoji, count)
               ON o.kind = c.subject_type AND o.id = c.subject_id AND o.emoji = c.emoji
             WHERE (c.subject_type, c.subject_id) IN (SELECT * FROM unnest($1::integer[], $2::uuid[]))
         ) ranked
         WHERE rank <= $3 OR distinct_emoji >= $4
         ORDER BY subject_type, subject_id, rank",
    )
    .bind(&kinds)
    .bind(&ids)
    .bind(SUMMARY_EMOJI)
    .bind(i64::from(full_at))
    .bind(left_out.iter().map(|row| row.subject_type).collect::<Vec<_>>())
    .bind(left_out.iter().map(|row| row.subject_id).collect::<Vec<_>>())
    .bind(left_out.iter().map(|row| row.emoji.as_str()).collect::<Vec<_>>())
    .bind(left_out.iter().map(|row| row.count).collect::<Vec<_>>())
    .fetch_all(&core.db)
    .await?;
    let mut stats = Stats { reader: reader.id, ..Default::default() };
    for row in rows {
        stats.rows.insert(SubjectKey { kind: row.subject_type, id: row.subject_id }, row);
    }
    if let Some(id) = reader.id {
        for (key, apart) in counts::comments_apart(core, id, &reader.blocked, keys).await? {
            let row = stats.rows.entry(key).or_default();
            row.comment_count_apart = apart;
            row.comment_count = (row.comment_count + apart).max(0);
        }
    }
    for row in left_out {
        let key = SubjectKey { kind: row.subject_type, id: row.subject_id };
        if row.kind == reactions::LIKE {
            stats.likes_apart.insert(key, -row.count);
        } else {
            let apart = EmojiCount { emoji: row.emoji, count: -row.count, ..Default::default() };
            stats.emoji_apart.entry(key).or_default().push(apart);
        }
    }
    for row in emoji {
        stats.distinct_emoji.insert(SubjectKey { kind: row.subject_type, id: row.subject_id }, row.distinct_emoji);
        if row.count <= 0 {
            continue; // Only people the reader's list leaves out used it.
        }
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

/// What the next push has to tell: that the counters moved ([`MOVED`]), and
/// who moved them. One value, so that no push can have the one without the
/// other; without it there is nothing to push.
fn due_key(key: SubjectKey) -> String {
    format!("engagement:push:due:{}:{}", key.kind, key.id)
}

impl Engagement {
    pub(crate) async fn reader(&self, viewer: Option<Uuid>) -> AppResult<Reader> {
        Ok(Reader { id: viewer, blocked: self.hidden_from(viewer).await?, muted: self.muted_by(viewer).await? })
    }

    /// The numbers of `keys` as `viewer` gets them (`None`: a visitor, who
    /// gets everybody's).
    pub(crate) async fn stats_for(&self, viewer: Option<Uuid>, keys: &[SubjectKey]) -> AppResult<Stats> {
        load(&self.core, &self.reader(viewer).await?, keys, self.cfg.reaction_emoji_per_subject).await
    }

    /// Everybody whose lists leave out one of `people`: who is in a block with
    /// them and, for their reactions, who muted them. `None`: more than a push
    /// can name.
    pub(crate) async fn apart_from(&self, people: HashSet<Uuid>, reactions: bool) -> AppResult<Option<Vec<Uuid>>> {
        if people.is_empty() {
            return Ok(Some(Vec::new()));
        }
        let mut apart: HashSet<Uuid> = match people.len() {
            1 => graph::blocked_ids_either(&self.core, *people.iter().next().unwrap_or(&Uuid::nil())).await?,
            _ => {
                let people: Vec<Uuid> = people.iter().copied().collect();
                let mut conn = self.core.db.acquire().await?;
                graph::blocked_either_in(&mut conn, &people).await?.into_values().flatten().collect()
            }
        }
        .into_iter()
        .collect();
        if reactions {
            let people: Vec<Uuid> = people.iter().copied().collect();
            let muters: Vec<Uuid> = sqlx::query_scalar(
                "SELECT DISTINCT user_id FROM engagement_mutes WHERE muted_user_id = ANY($1) AND muted LIMIT $2",
            )
            .bind(&people)
            .bind(MAX_EXCEPT as i64 + 1)
            .fetch_all(&self.core.db)
            .await?;
            apart.extend(muters);
        }
        Ok((apart.len() <= MAX_EXCEPT).then(|| apart.into_iter().collect()))
    }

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
    /// `moved_by`: whose doing the change was; kept with those of the other
    /// changes one push tells of, whichever process sends it.
    pub(crate) async fn counters_dirty(&self, key: SubjectKey, moved_by: MovedBy) {
        let cache = &self.core.cache;
        let mut due: Vec<String> = vec![MOVED.to_owned()];
        due.extend(moved_by.people.iter().map(Uuid::to_string));
        due.extend(moved_by.anyone.then(|| ANYONE.to_owned()));
        let noted: redis::RedisResult<()> = redis::pipe()
            .atomic()
            .sadd(due_key(key), due)
            .ignore()
            .expire(due_key(key), DUE_KEPT.as_secs() as i64)
            .ignore()
            .query_async(&mut cache.conn())
            .await;
        if let Err(error) = noted {
            // The numbers would be told to people for whom they are not right.
            tracing::warn!(%error, "counter push skipped");
            return;
        }
        match cache.set_nx(&lead_key(key), "1", PUSH_INTERVAL).await {
            Ok(true) => self.push_counters(key).await,
            Ok(false) => {
                // One trailing push per window. Its task forgets the marker
                // before it takes what is due, so a change noted after that
                // finds the marker gone and schedules the next. A push that
                // came before it may have left it nothing to tell.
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

    /// Who moved the counters since the last push, taken for the one that is
    /// about to tell of it. `None`: they did not move.
    async fn take_due(&self, key: SubjectKey) -> AppResult<Option<MovedBy>> {
        let (due,): (Vec<String>,) = redis::pipe()
            .atomic()
            .smembers(due_key(key))
            .del(due_key(key))
            .ignore()
            .query_async(&mut self.core.cache.conn())
            .await?;
        if due.is_empty() {
            return Ok(None);
        }
        let mut moved_by = MovedBy::default();
        for person in due.iter().filter(|member| *member != MOVED) {
            match Uuid::parse_str(person) {
                Ok(person) => _ = moved_by.people.insert(person),
                Err(_) => moved_by.anyone = true,
            }
        }
        Ok(Some(moved_by))
    }

    /// Tells the topic of what is due, if anything still is. Who moved the
    /// counters is read before the totals are: what comes in between is in
    /// the totals, and has a push of its own coming.
    async fn push_counters(&self, key: SubjectKey) {
        let told = async {
            let Some(moved_by) = self.take_due(key).await? else { return Ok(()) };
            // Everybody whose number of a list changed otherwise than the totals did.
            let outdated = if moved_by.anyone { None } else { self.apart_from(moved_by.people, true).await? };
            let Some(outdated) = outdated else {
                self.core.rt.notify_topic(&key.topic(), &read_again(key)).await;
                return Ok(());
            };
            let event = self.everybodys_numbers(key).await?;
            self.core.rt.notify_topic_except(&key.topic(), &event, &outdated).await;
            self.counters_outdated(key, &outdated).await;
            AppResult::Ok(())
        };
        if let Err(error) = told.await {
            // What was taken is told of once, so nobody may be left with numbers that are not theirs.
            tracing::warn!(%error, "a subject's numbers could not be pushed");
            self.core.rt.notify_topic(&key.topic(), &read_again(key)).await;
        }
    }

    async fn everybodys_numbers(&self, key: SubjectKey) -> AppResult<EngagementEvent> {
        let stats = self.stats_for(None, &[key]).await?;
        let row = stats.of(key);
        let mut reactions = stats.reactions(key, &[]);
        Pictures::for_summaries(&self.core, None, &[&reactions]).await?.dress_summary(&mut reactions);
        Ok(EngagementEvent {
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
        })
    }

    /// Tells those of `people` who look at the subject to read its numbers again.
    pub(crate) async fn counters_outdated(&self, key: SubjectKey, people: &[Uuid]) {
        self.core.rt.notify_topic_only(&key.topic(), &read_again(key), people).await;
    }
}

fn read_again(key: SubjectKey) -> EngagementEvent {
    EngagementEvent {
        subject: key.to_ref().into(),
        event: Some(CountersOutdated::default().into()),
        ..Default::default()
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
