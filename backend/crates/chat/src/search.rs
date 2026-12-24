//! Finding messages by their text: in one conversation, and in all of the
//! caller's conversations at once.
//!
//! Both match the same way (a substring, whatever its case): in each
//! conversation first the newest messages are read as they are, which finds a
//! common word at once; only where that was not enough the rest is looked up
//! in the index `chat_messages_search`, which holds the pairs of characters
//! of a text beside its conversation (migration `0614`). Over all
//! conversations, the rest of one is looked up only while a hit there could
//! still be on the page. So a search costs what the caller's own messages
//! cost, however common the word is in everybody else's.
//!
//! What may be found is what `ListMessages` shows: the caller's [`Access`]
//! decides it here as it does there.
use std::{
    cmp::Reverse,
    collections::{HashMap, HashSet},
    time::Duration,
};

use sqlx::{Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_proto::{chat as pb, common::PageInfo};

use crate::{
    Chat,
    access::{self, Access},
    content::SearchQuery,
    model::{MSG, MessageRow},
    render::View,
};

/// Messages of one conversation shown as its hits.
const SHOWN_HITS: usize = 3;
/// Hits of one conversation that are counted: this many means "more than nine".
const COUNTED_HITS: i64 = 10;
/// Newest messages of each conversation read as they are, looking for the
/// one that decides the conversation's place.
const NEAR_FIRST: i64 = 32;
/// The same for the hits of the conversations on a page.
const NEAR_COUNTED: i64 = 320;
/// The same for a page of one conversation's hits.
const NEAR_LISTED: i64 = 1000;

/// `created_at` is when a message's transaction began, `seq` the order in which they took their
/// turn: how far the one may run against the other.
const SENT_OUT_OF_ORDER: Duration = Duration::from_secs(60);

/// How long one of the queries may take. A search takes tens of milliseconds for a member of 300
/// conversations, and about a second at worst: a phrase of very common characters among a million
/// messages of their own. What needs longer holds a connection others wait for.
const TIME_LIMIT: &str = "SET LOCAL statement_timeout = '3s'";

/// `SEARCH_TIMED_OUT` for a query [`TIME_LIMIT`] ended.
fn timed_out(error: sqlx::Error) -> AppError {
    const QUERY_CANCELED: &str = "57014";
    match error.as_database_error().and_then(|error| error.code()) {
        Some(code) if code == QUERY_CANCELED => {
            AppError::unavailable("SEARCH_TIMED_OUT", "the search took too long; try again or a longer query")
        }
        _ => error.into(),
    }
}

/// Where to look in one conversation: the messages with `after < seq < before`.
struct Span {
    conversation_id: Uuid,
    after: i64,
    before: i64,
}

impl Span {
    /// What is left when the `near` newest messages were read; `None` when that was everything.
    fn rest(&self, near: i64) -> Option<Self> {
        let before = self.before - near;
        (before - 1 > self.after).then_some(Self { before, ..*self })
    }

    /// Everything of the conversation its member may see.
    fn of(access: &Access) -> Self {
        Self { conversation_id: access.conv.id, after: access.floor(), before: access.conv.last_seq.saturating_add(1) }
    }
}

#[derive(Debug, Clone, sqlx::FromRow)]
struct Hit {
    conversation_id: Uuid,
    id: Uuid,
    seq: i64,
    created_at: Time,
}

/// What the newest messages of a conversation held.
#[derive(Debug, sqlx::FromRow)]
struct Near {
    conversation_id: Uuid,
    /// The newest match among them.
    id: Option<Uuid>,
    seq: Option<i64>,
    created_at: Option<Time>,
    /// When the message before them was sent; unknown when there is none, or it disappeared.
    rest_at: Option<Time>,
}

impl Near {
    fn hit(&self) -> Option<Hit> {
        Some(Hit { conversation_id: self.conversation_id, id: self.id?, seq: self.seq?, created_at: self.created_at? })
    }
}

/// Where a page of conversations ended.
#[derive(Debug, serde::Serialize, serde::Deserialize)]
struct Place {
    /// When the newest hit of the whole search was sent. Later messages are
    /// left out of the following pages: they would move their conversation
    /// to a place that was already passed.
    newest: Time,
    /// The newest hit of the page's last conversation.
    at: Time,
    id: Uuid,
}

impl Chat {
    /// A transaction for one query of a search ([`TIME_LIMIT`]).
    async fn search_tx(&self) -> AppResult<Transaction<'static, Postgres>> {
        let mut tx = self.core.db.begin().await?;
        sqlx::query(TIME_LIMIT).execute(&mut *tx).await?;
        Ok(tx)
    }

    /// The newest match among the `near` newest messages of each of `spans`.
    async fn near_matches(
        &self,
        spans: &[Span],
        query: &SearchQuery,
        until: Option<Time>,
        near: i64,
    ) -> AppResult<Vec<Near>> {
        let mut tx = self.search_tx().await?;
        let read = sqlx::query_as(
            "SELECT s.conversation_id, hit.id, hit.seq, hit.created_at, rest.created_at AS rest_at
             FROM unnest($1::uuid[], $2::bigint[], $3::bigint[]) AS s (conversation_id, after, before)
             LEFT JOIN LATERAL (
                 SELECT x.id, x.seq, x.created_at FROM chat_live_messages x
                 WHERE x.conversation_id = s.conversation_id
                   AND x.seq > s.after AND x.seq >= s.before - $6 AND x.seq < s.before
                   AND x.deleted_at IS NULL AND x.text <> '' AND x.text ILIKE $4
                   AND ($5::timestamptz IS NULL OR x.created_at <= $5)
                 ORDER BY x.seq DESC LIMIT 1
             ) hit ON true
             LEFT JOIN chat_messages rest
                 ON rest.conversation_id = s.conversation_id AND rest.seq = s.before - $6 - 1 AND rest.seq > s.after",
        )
        .bind(spans.iter().map(|span| span.conversation_id).collect::<Vec<_>>())
        .bind(spans.iter().map(|span| span.after).collect::<Vec<_>>())
        .bind(spans.iter().map(|span| span.before).collect::<Vec<_>>())
        .bind(query.pattern())
        .bind(until)
        .bind(near)
        .fetch_all(&mut *tx)
        .await
        .map_err(timed_out)?;
        tx.commit().await?;
        Ok(read)
    }

    /// The newest messages matching `query` in each of `spans`, at most
    /// `want` of each, newest first within a conversation. `near` is how many
    /// of the newest messages are read before the index is asked.
    async fn newest_matches(
        &self,
        spans: &[Span],
        query: &SearchQuery,
        until: Option<Time>,
        want: i64,
        near: i64,
    ) -> AppResult<Vec<Hit>> {
        if spans.is_empty() {
            return Ok(Vec::new());
        }
        let mut tx = self.search_tx().await?;
        // The index is asked from a subquery of its own (`OFFSET 0` keeps the
        // planner from merging it) that names nothing but its columns: with
        // `seq` beside them, the planner also reads the whole conversation
        // from the other index.
        let hits = sqlx::query_as(
            "SELECT s.conversation_id, hit.id, hit.seq, hit.created_at
             FROM unnest($1::uuid[], $2::bigint[], $3::bigint[]) AS s (conversation_id, after, before)
             CROSS JOIN LATERAL (
                 WITH near AS MATERIALIZED (
                     SELECT x.id, x.seq, x.created_at FROM chat_live_messages x
                     WHERE x.conversation_id = s.conversation_id
                       AND x.seq > s.after AND x.seq >= s.before - $7 AND x.seq < s.before
                       AND x.deleted_at IS NULL AND x.text <> '' AND x.text ILIKE $4
                       AND ($5::timestamptz IS NULL OR x.created_at <= $5)
                     ORDER BY x.seq DESC LIMIT $6
                 ), far AS (
                     SELECT k.id, k.seq, k.created_at FROM (
                         SELECT x.id, x.seq, x.text, x.created_at FROM chat_live_messages x
                         WHERE x.deleted_at IS NULL AND x.text <> '' AND x.conversation_id = s.conversation_id
                           AND chat_search_pairs(x.text, true) @> chat_search_pairs($8, char_length($8) = 1)
                           AND s.before - $7 - 1 > s.after AND (SELECT count(*) FROM near) < $6
                         OFFSET 0
                     ) k
                     WHERE k.seq > s.after AND k.seq < s.before - $7
                       AND k.text ILIKE $4 AND ($5::timestamptz IS NULL OR k.created_at <= $5)
                     ORDER BY k.seq DESC LIMIT $6
                 )
                 SELECT * FROM near UNION ALL SELECT * FROM far ORDER BY seq DESC LIMIT $6
             ) hit
             ORDER BY s.conversation_id, hit.seq DESC",
        )
        .bind(spans.iter().map(|span| span.conversation_id).collect::<Vec<_>>())
        .bind(spans.iter().map(|span| span.after).collect::<Vec<_>>())
        .bind(spans.iter().map(|span| span.before).collect::<Vec<_>>())
        .bind(query.pattern())
        .bind(until)
        .bind(want)
        .bind(near)
        .bind(query.text())
        .fetch_all(&mut *tx)
        .await
        .map_err(timed_out)?;
        tx.commit().await?;
        Ok(hits)
    }

    /// The newest match of each conversation that has one, newest first, up to
    /// the page that starts at `place`: a conversation is left out when its
    /// newest match can only be on a later page.
    async fn conversations_with_matches(
        &self,
        accesses: &HashMap<Uuid, Access>,
        query: &SearchQuery,
        place: Option<&Place>,
        page: &Page,
    ) -> AppResult<Vec<Hit>> {
        let until = place.map(|place| place.newest);
        let ahead = |hit: &Hit| place.is_none_or(|place| (hit.created_at, hit.id) < (place.at, place.id));
        let spans: Vec<Span> = accesses.values().map(Span::of).collect();
        let near = self.near_matches(&spans, query, until, NEAR_FIRST).await?;
        let mut found: Vec<Hit> = near.iter().filter_map(Near::hit).collect();

        // The page is full with what was sent since then.
        let mut sent: Vec<Time> = found.iter().filter(|hit| ahead(hit)).map(|hit| hit.created_at).collect();
        sent.sort_unstable_by_key(|at| Reverse(*at));
        let full_since = sent.get(page.fetch() as usize - 1).copied();
        let rest: Vec<Span> = near
            .iter()
            .filter(|near| near.id.is_none())
            .filter(|near| match (near.rest_at, full_since) {
                (Some(rest_at), Some(full_since)) => rest_at + SENT_OUT_OF_ORDER >= full_since,
                _ => true,
            })
            .filter_map(|near| Span::of(accesses.get(&near.conversation_id)?).rest(NEAR_FIRST))
            .collect();
        found.extend(self.newest_matches(&rest, query, until, 1, 0).await?);
        found.sort_unstable_by_key(|hit| Reverse((hit.created_at, hit.id)));
        Ok(found)
    }

    /// The messages of `hits`, in their order; one deleted meanwhile is left out.
    async fn messages_of<'a>(&self, hits: impl Iterator<Item = &'a Hit>) -> AppResult<Vec<MessageRow>> {
        let ids: Vec<Uuid> = hits.map(|hit| hit.id).collect();
        let rows: Vec<MessageRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {MSG} FROM chat_live_messages x WHERE x.id = ANY($1)")))
                .bind(&ids)
                .fetch_all(&self.core.db)
                .await?;
        let mut rows: HashMap<Uuid, MessageRow> = rows.into_iter().map(|row| (row.id, row)).collect();
        Ok(ids.iter().filter_map(|id| rows.remove(id)).filter(|row| !row.is_deleted()).collect())
    }

    /// Messages of a conversation whose text contains `query`, newest first.
    pub(crate) async fn search_messages(
        &self,
        access: &Access,
        query: &str,
        page: &Page,
    ) -> AppResult<(Vec<MessageRow>, PageInfo)> {
        access::ensure_not_secret(&access.conv)?;
        let query = SearchQuery::parse(query)?;
        self.core.cache.rate_limit(&format!("chat-search:{}", access.me.user_id), 60, Duration::from_secs(60)).await?;
        let mut span = Span::of(access);
        if let Some(before) = page.decode::<i64>()? {
            span.before = span.before.min(before);
        }
        // What the index cannot look up is read message by message: it is one conversation.
        let near = if query.has_keys() { NEAR_LISTED } else { span.before };
        let mut hits = self.newest_matches(&[span], &query, None, page.fetch(), near).await?;
        let info = page.finish(&mut hits, |hit| hit.seq);
        Ok((self.messages_of(hits.iter()).await?, info))
    }

    /// The caller's conversations in which a message contains `query`, the
    /// one with the newest such message first, each with its newest hits.
    pub(crate) async fn search_all_messages(
        &self,
        user_id: Uuid,
        query: &str,
        page: &Page,
    ) -> AppResult<(Vec<pb::ConversationHits>, PageInfo)> {
        let query = SearchQuery::parse(query)?;
        ensure!(
            query.has_keys(),
            invalid,
            "QUERY_TOO_SHORT",
            "a single letter or kana is too little to search every conversation for"
        );
        let place: Option<Place> = page.decode()?;
        self.core.cache.rate_limit(&format!("chat-search-all:{user_id}"), 60, Duration::from_secs(60)).await?;

        // The server cannot read a secret talk.
        let mut conversations: HashMap<Uuid, Access> = self
            .accesses(user_id)
            .await?
            .into_iter()
            .filter(|access| !access.conv.is_secret())
            .map(|access| (access.conv.id, access))
            .collect();
        let mut first = self.conversations_with_matches(&conversations, &query, place.as_ref(), page).await?;
        let newest = place.as_ref().map(|place| place.newest).or_else(|| first.first().map(|hit| hit.created_at));
        if let Some(place) = &place {
            first.retain(|hit| (hit.created_at, hit.id) < (place.at, place.id));
        }
        let info = page.finish(&mut first, |hit| Place {
            newest: newest.unwrap_or(hit.created_at),
            at: hit.created_at,
            id: hit.id,
        });

        let spans: Vec<Span> =
            first.iter().filter_map(|hit| conversations.get(&hit.conversation_id)).map(Span::of).collect();
        let mut hits: HashMap<Uuid, Vec<Hit>> = HashMap::new();
        for hit in self.newest_matches(&spans, &query, newest, COUNTED_HITS, NEAR_COUNTED).await? {
            hits.entry(hit.conversation_id).or_default().push(hit);
        }
        let rows = self.messages_of(hits.values().flat_map(|hits| hits.iter().take(SHOWN_HITS))).await?;
        let view = View::user(user_id, conversations.values().map(|access| (access.conv.id, access.floor())));
        let mut messages: HashMap<String, Vec<pb::Message>> = HashMap::new();
        for message in self.render_messages(&rows, &view).await? {
            messages.entry(message.conversation_id.clone()).or_default().push(message);
        }

        let found: HashSet<String> = messages.keys().cloned().collect();
        let shown = first
            .iter()
            .filter_map(|hit| conversations.remove(&hit.conversation_id))
            .filter(|access| found.contains(&access.conv.id.to_string()))
            .map(|access| (access.conv, access.me))
            .collect();
        let groups = self
            .conversations_for(user_id, shown)
            .await?
            .into_iter()
            .map(|conversation| pb::ConversationHits {
                messages: messages.remove(&conversation.id).unwrap_or_default(),
                count: Uuid::parse_str(&conversation.id)
                    .ok()
                    .and_then(|id| hits.get(&id))
                    .map_or(0, |hits| hits.len() as i32),
                conversation: conversation.into(),
                ..Default::default()
            })
            .collect();
        Ok((groups, info))
    }
}
