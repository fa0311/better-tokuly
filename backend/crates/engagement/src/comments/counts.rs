//! How many comments a subject has, and how many replies a comment, for one
//! reader: as many as the lists of [`super::list`] have for them.
//!
//! What is stored (`subject_stats.comment_count`, `comments.reply_count`)
//! counts what is in public view. A reader's own number is that, less what
//! people in a block with them wrote (with everything under it, since the
//! thread is not there for the reader), and with what they wrote themselves
//! that nobody else sees: held for review, or hidden. Both are found through
//! the index `comments_apart` without reading the other comments.
use std::collections::HashMap;

use async_trait::async_trait;
use tokuly_core::{comment_counts::Comments, prelude::*, realtime::MAX_EXCEPT};
use tokuly_proto::common::SubjectType;

use super::CommentRow;
use crate::{Engagement, subjects::SubjectKey};

/// How far the number of comments of `keys` is for `reader` from the stored
/// one; those not in it are the same. `hidden`: who is in a block with them.
pub(crate) async fn comments_apart(
    core: &Core,
    reader: Uuid,
    hidden: &[Uuid],
    keys: &[SubjectKey],
) -> AppResult<HashMap<SubjectKey, i64>> {
    if keys.is_empty() {
        return Ok(HashMap::new());
    }
    let (kinds, ids): (Vec<i32>, Vec<Uuid>) = keys.iter().map(|key| (key.kind, key.id)).unzip();
    // What stands under a comment that is not there for the reader is told by that comment.
    let rows: Vec<(i32, Uuid, i64)> = sqlx::query_as(
        "SELECT subject_type, subject_id, sum(n)::bigint FROM (
             SELECT c.subject_type, c.subject_id, -1 - c.reply_count::bigint AS n
             FROM comments c
             WHERE c.subject_id = ANY($4) AND c.author_id = ANY($2) AND c.status = 1 AND c.parent_id IS NULL
             UNION ALL
             SELECT c.subject_type, c.subject_id, -1
             FROM comments c JOIN comments p ON p.id = c.parent_id
             WHERE c.subject_id = ANY($4) AND c.author_id = ANY($2) AND c.status = 1
               AND p.status = 1 AND p.author_id <> ALL($2)
             UNION ALL
             SELECT c.subject_type, c.subject_id, 1 + (
                 SELECT count(*) FROM comments r
                 WHERE r.parent_id = c.id AND (r.status = 1 OR r.author_id = $1) AND r.author_id <> ALL($2))
             FROM comments c
             WHERE c.subject_id = ANY($4) AND c.author_id = $1 AND c.status <> 1 AND c.parent_id IS NULL
             UNION ALL
             SELECT c.subject_type, c.subject_id, 1
             FROM comments c JOIN comments p ON p.id = c.parent_id
             WHERE c.subject_id = ANY($4) AND c.author_id = $1 AND c.status <> 1
               AND p.status = 1 AND p.author_id <> ALL($2)
         ) apart
         WHERE (subject_type, subject_id) IN (SELECT * FROM unnest($3::integer[], $4::uuid[]))
         GROUP BY subject_type, subject_id",
    )
    .bind(reader)
    .bind(hidden)
    .bind(&kinds)
    .bind(&ids)
    .fetch_all(&core.db)
    .await?;
    Ok(rows.into_iter().map(|(kind, id, n)| (SubjectKey { kind, id }, n)).filter(|(_, n)| *n != 0).collect())
}

/// [`comments_apart`] for the replies of the top-level comments in `rows`.
pub(crate) async fn replies_apart(
    core: &Core,
    reader: Uuid,
    hidden: &[Uuid],
    rows: &[CommentRow],
) -> AppResult<HashMap<Uuid, i32>> {
    let threads: Vec<&CommentRow> = rows.iter().filter(|row| !row.is_reply()).collect();
    if threads.is_empty() {
        return Ok(HashMap::new());
    }
    let ids: Vec<Uuid> = threads.iter().map(|row| row.id).collect();
    let mut subjects: Vec<Uuid> = threads.iter().map(|row| row.subject_id).collect();
    subjects.sort();
    subjects.dedup();
    let found: Vec<(Uuid, i64)> = sqlx::query_as(
        "SELECT parent_id, sum(CASE WHEN status = 1 THEN -1 ELSE 1 END)::bigint FROM comments
         WHERE subject_id = ANY($4) AND parent_id = ANY($3)
           AND ((author_id = ANY($2) AND status = 1) OR (author_id = $1 AND status <> 1))
         GROUP BY parent_id",
    )
    .bind(reader)
    .bind(hidden)
    .bind(&ids)
    .bind(&subjects)
    .fetch_all(&core.db)
    .await?;
    Ok(found.into_iter().filter_map(|(id, n)| Some((id, i32::try_from(n).ok()?))).filter(|(_, n)| *n != 0).collect())
}

/// Who wrote under a comment that enters or leaves public view: it does so
/// with their replies, which each reader counts in their own way.
#[derive(Debug, Clone, Default, PartialEq)]
pub(crate) struct Repliers {
    /// With a published reply: who is in a block with them never counted it.
    pub published: Vec<Uuid>,
    /// With one that only they see.
    pub unseen: Vec<Uuid>,
    /// More than a push could name.
    pub too_many: bool,
}

impl Repliers {
    /// Who wrote one published reply.
    pub fn one(author: Uuid) -> Self {
        Self { published: vec![author], ..Self::default() }
    }
}

pub(crate) async fn repliers(conn: &mut sqlx::PgConnection, thread: &CommentRow) -> AppResult<Repliers> {
    if thread.is_reply() {
        return Ok(Repliers::default());
    }
    let rows: Vec<(Uuid, bool, bool)> = sqlx::query_as(
        "SELECT author_id, bool_or(status = 1), bool_or(status <> 1) FROM comments WHERE parent_id = $1
         GROUP BY author_id LIMIT $2",
    )
    .bind(thread.id)
    .bind(MAX_EXCEPT as i64 + 1)
    .fetch_all(conn)
    .await?;
    Ok(Repliers {
        too_many: rows.len() > MAX_EXCEPT,
        published: rows.iter().filter(|(_, published, _)| *published).map(|(author, ..)| *author).collect(),
        unseen: rows.iter().filter(|(.., unseen)| *unseen).map(|(author, ..)| *author).collect(),
    })
}

/// The numbers other domains keep a copy of (`core.comment_counts`).
#[async_trait]
impl Comments for Engagement {
    async fn apart(&self, reader: Uuid, kind: SubjectType, ids: &[Uuid]) -> AppResult<HashMap<Uuid, i64>> {
        let keys: Vec<SubjectKey> = ids.iter().map(|id| SubjectKey::new(kind, *id)).collect();
        let hidden = self.hidden_from(Some(reader)).await?;
        let apart = comments_apart(&self.core, reader, &hidden, &keys).await?;
        Ok(apart.into_iter().map(|(key, n)| (key.id, n)).collect())
    }
}
