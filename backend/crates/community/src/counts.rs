//! The numbers beside the lists of a community for one reader: as many
//! threads, replies and attendees as the lists have for them.
//!
//! What is stored counts the posts in public view and everybody's answers. A
//! reader's own number is that, less the named posts and the answers of people
//! in a block with them, and with the hidden posts their list shows: their own,
//! and for the community's staff everybody's hidden replies. Anonymous posts
//! are left out for nobody ([`View::hides`](crate::render::View::hides)), so no number tells who wrote one.
//! What site moderation opens by its role is not counted: opening it is on record.
//!
//! How many members a community has and how many seats of an event are left are
//! facts about the whole, which its limit and its waitlist go by; they are the
//! same for everybody.
use std::collections::HashMap;

use tokuly_core::prelude::*;

use crate::{Community, access::Access};

/// How far the numbers of an event are from everybody's.
#[derive(Debug, Clone, Copy, Default, sqlx::FromRow)]
pub(crate) struct AttendeesApart {
    pub going: i32,
    pub waitlisted: i32,
    pub interested: i32,
    pub attended: i32,
}

/// How many threads fewer or more a reader has in each channel.
#[derive(Debug, Default)]
pub(crate) struct ThreadsApart(Vec<(Uuid, Uuid, i32)>);

impl ThreadsApart {
    pub fn in_community(&self, community_id: Uuid) -> i32 {
        self.0.iter().filter(|(community, ..)| *community == community_id).map(|(.., n)| n).sum()
    }

    pub fn in_channel(&self, channel_id: Uuid) -> i32 {
        self.0.iter().filter(|(_, channel, _)| *channel == channel_id).map(|(.., n)| n).sum()
    }
}

impl Community {
    /// How far the number of replies of each thread is for `reader` from the
    /// stored one; those not in it are the same. Each thread comes with what
    /// the reader is in its community. `blocked`: who is in a block with them.
    pub(crate) async fn replies_apart(
        &self,
        reader: Option<Uuid>,
        blocked: &[Uuid],
        threads: &[(Uuid, &Access)],
    ) -> AppResult<HashMap<Uuid, i32>> {
        let Some(reader) = reader.filter(|_| !threads.is_empty()) else { return Ok(HashMap::new()) };
        let ids: Vec<Uuid> = threads.iter().map(|(id, _)| *id).collect();
        let communities: Vec<Uuid> = threads.iter().map(|(_, access)| access.community.id).collect();
        let moderated: Vec<bool> = threads.iter().map(|(_, access)| access.moderates()).collect();
        let rows: Vec<(Uuid, i32)> = sqlx::query_as(
            "SELECT thread_id, sum(n)::int FROM (
                 SELECT thread_id, -count(*) AS n FROM community_replies
                 WHERE thread_id = ANY($1) AND author_id = ANY($3) AND state = 1 AND deleted_at IS NULL AND NOT anonymous
                 GROUP BY thread_id
                 UNION ALL
                 SELECT r.thread_id, count(*) FROM community_replies r
                 JOIN unnest($1::uuid[], $4::uuid[], $5::bool[]) AS t(id, community_id, moderated)
                   ON r.community_id = t.community_id AND r.thread_id = t.id
                 WHERE r.state = 2 AND r.deleted_at IS NULL
                   AND (r.author_id = $2 OR (t.moderated AND (r.anonymous OR r.author_id <> ALL($3))))
                 GROUP BY r.thread_id
             ) apart GROUP BY thread_id",
        )
        .bind(&ids)
        .bind(reader)
        .bind(blocked)
        .bind(&communities)
        .bind(&moderated)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows.into_iter().filter(|(_, n)| *n != 0).collect())
    }

    /// How far the number of threads of `communities` and of their channels is
    /// for `reader` from the stored one. `blocked`: who is in a block with them.
    pub(crate) async fn threads_apart(
        &self,
        reader: Option<Uuid>,
        blocked: &[Uuid],
        communities: &[Uuid],
    ) -> AppResult<ThreadsApart> {
        let Some(reader) = reader.filter(|_| !communities.is_empty()) else { return Ok(ThreadsApart::default()) };
        let rows = sqlx::query_as(
            "SELECT community_id, channel_id, sum(n)::int FROM (
                 SELECT community_id, channel_id, -count(*) AS n FROM community_threads
                 WHERE community_id = ANY($1) AND author_id = ANY($3) AND state = 1 AND deleted_at IS NULL
                   AND NOT anonymous
                 GROUP BY community_id, channel_id
                 UNION ALL
                 SELECT community_id, channel_id, count(*) FROM community_threads
                 WHERE community_id = ANY($1) AND author_id = $2 AND state = 2 AND deleted_at IS NULL
                 GROUP BY community_id, channel_id
             ) apart GROUP BY community_id, channel_id",
        )
        .bind(communities)
        .bind(reader)
        .bind(blocked)
        .fetch_all(&self.core.db)
        .await?;
        Ok(ThreadsApart(rows))
    }

    /// How far the numbers of `events` are for whoever has `blocked` in a block with them.
    pub(crate) async fn attendees_apart(
        &self,
        blocked: &[Uuid],
        events: &[Uuid],
    ) -> AppResult<HashMap<Uuid, AttendeesApart>> {
        if blocked.is_empty() || events.is_empty() {
            return Ok(HashMap::new());
        }
        let rows: Vec<(Uuid, i32, i32, i32, i32)> = sqlx::query_as(
            "SELECT event_id, -(count(*) FILTER (WHERE status = 1))::int, -(count(*) FILTER (WHERE status = 2))::int,
                    -(count(*) FILTER (WHERE status = 3))::int, -(count(*) FILTER (WHERE checked_in_at IS NOT NULL))::int
             FROM community_event_attendees WHERE event_id = ANY($1) AND user_id = ANY($2) GROUP BY event_id",
        )
        .bind(events)
        .bind(blocked)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .into_iter()
            .map(|(event, going, waitlisted, interested, attended)| {
                (event, AttendeesApart { going, waitlisted, interested, attended })
            })
            .collect())
    }
}
