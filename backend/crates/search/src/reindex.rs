//! An administrator has every document of a kind written to its index again (`Reindex`).
//!
//! The request writes down that it is to be done (`search_reindexes`) and answers; the job `search.reindex` marks the
//! documents as pending, a page a run in the order of their IDs, and the indexer ([`crate::indexer`]) writes them as it writes
//! every other change, which get their turn between the pages. How far it got is moved in the transaction of the
//! page, so a run that dies repeats one. What it has not reached yet counts as pending already (`GetIndexStats`).
use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};

use crate::Search;

/// Documents a run marks.
const PAGE: i64 = 2000;

/// Marks a page of a kind's documents to be written again.
pub struct Reindex;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReindexJob {
    pub kind: String,
}

impl Kind for Reindex {
    type Payload = ReindexJob;
    const KIND: JobKind = JobKind::worker("search.reindex");

    fn key(job: &ReindexJob) -> Option<String> {
        Some(job.kind.clone())
    }
}

async fn queue(tx: &mut Transaction<'_, Postgres>, kind: &str) -> AppResult<()> {
    jobs::enqueue(tx, Reindex, &ReindexJob { kind: kind.to_owned() }, EnqueueOptions::default()).await
}

/// Has every live document of a kind written to its index again; how many there are. Asked for while it is under way, it starts over.
pub(crate) async fn begin(tx: &mut Transaction<'_, Postgres>, kind: &str) -> AppResult<i64> {
    sqlx::query(
        "INSERT INTO search_reindexes (kind) VALUES ($1)
         ON CONFLICT (kind) DO UPDATE SET after_id = NULL, started_at = now()",
    )
    .bind(kind)
    .execute(&mut **tx)
    .await?;
    queue(tx, kind).await?;
    Ok(sqlx::query_scalar("SELECT count(*) FROM search_documents WHERE kind = $1 AND doc IS NOT NULL")
        .bind(kind)
        .fetch_one(&mut **tx)
        .await?)
}

impl Search {
    /// The body of the job `search.reindex`: marks one page and queues the next. Whether there is one.
    pub async fn reindex_page(&self, kind: &str) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let after: Option<Option<Uuid>> =
            sqlx::query_scalar("SELECT after_id FROM search_reindexes WHERE kind = $1 FOR UPDATE")
                .bind(kind)
                .fetch_optional(&mut *tx)
                .await?;
        let Some(after) = after else { return Ok(false) };
        let page: Vec<Uuid> = sqlx::query_scalar(
            "SELECT doc_id FROM search_documents
             WHERE kind = $1 AND doc_id > COALESCE($2, '00000000-0000-0000-0000-000000000000'::uuid) AND doc IS NOT NULL
             ORDER BY doc_id LIMIT $3 FOR NO KEY UPDATE",
        )
        .bind(kind)
        .bind(after)
        .bind(PAGE)
        .fetch_all(&mut *tx)
        .await?;
        sqlx::query(
            "UPDATE search_documents SET generation = generation + 1, queued_at = now()
             WHERE kind = $1 AND doc_id = ANY($2)",
        )
        .bind(kind)
        .bind(&page)
        .execute(&mut *tx)
        .await?;
        let more = page.len() == PAGE as usize;
        if more {
            sqlx::query("UPDATE search_reindexes SET after_id = $2 WHERE kind = $1")
                .bind(kind)
                .bind(page.last())
                .execute(&mut *tx)
                .await?;
            queue(&mut tx, kind).await?;
        } else {
            sqlx::query("DELETE FROM search_reindexes WHERE kind = $1").bind(kind).execute(&mut *tx).await?;
        }
        tx.commit().await?;
        self.indexer_wake.notify_one();
        Ok(more)
    }
}
