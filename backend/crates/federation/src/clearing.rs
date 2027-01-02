//! What there was of a server goes when staff suspend it: follows both ways, the posts of its accounts, what they did
//! to our notes, their pictures, and what was waiting to go there. Its accounts' records stay, so their keys need
//! not be fetched to drop what they send.
//!
//! The decision is one short transaction however large the server is ([`begin`](Federation::begin_clearing)): it
//! writes down the server and every name its accounts are known under (`federation_clearings`), and from its commit on
//! all of it reads as gone. Whoever reads follows, requests or counts asks the views and the function of migration
//! 2649, the notes domain leaves the posts out (`RemoteTimeline::close_server`), and the counts of a note go without
//! what those accounts did ([`Federation::leaving_counts`]).
//!
//! The job `federation.clear_server` then takes it away, a page a run: first what its accounts did to our notes,
//! because that is where they speak to people here; then all the rest of each account; then the deliveries, which are not
//! sent meanwhile either ([`crate::delivery`]). A page is a transaction that also moves the mark of how far it got and queues
//! the next, so a run that dies repeats one page.
//!
//! A suspension that ends while the job runs takes the row along: the next run finds nothing to do, and what was not
//! reached yet is there again. An account's follows, requests, posts and pictures are there together or gone together;
//! what it did to our notes went before them, so a follow can be back whose likes and replies are not. Going account by
//! account instead would leave what the server's people said in inboxes here until their account's turn. Both take the
//! row's lock, so no page is half done.
use std::collections::HashMap;

use serde::{Deserialize, Serialize};
use sqlx::PgConnection;
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};

use crate::{Federation, follow_requests, instances::covering_hosts, known_to, missed, remote};

/// Accounts a run looks at.
const PAGE: i64 = 200;
/// Interactions or deliveries a run takes away.
const ROWS: i64 = 1000;

/// Clears away a page of what there was of a suspended server.
pub struct ClearServer;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClearServerJob {
    pub server: String,
}

impl Kind for ClearServer {
    type Payload = ClearServerJob;
    const KIND: JobKind = JobKind::worker("federation.clear_server");

    fn key(job: &ClearServerJob) -> Option<String> {
        Some(job.server.clone())
    }
}

#[derive(sqlx::FromRow)]
struct Clearing {
    names: Vec<String>,
    step: String,
    after_host: String,
    after_uri: String,
}

/// How many likes, boosts and replies of a note are of accounts whose server is being cleared away.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Leaving {
    pub likes: i64,
    pub boosts: i64,
    pub replies: i64,
}

async fn queue(tx: &mut sqlx::Transaction<'_, sqlx::Postgres>, server: &str) -> AppResult<()> {
    jobs::enqueue(tx, ClearServer, &ClearServerJob { server: server.to_owned() }, EnqueueOptions::default()).await
}

impl Federation {
    /// Inside the transaction that suspends `server`, which holds its row: nothing of it is there any more, and the
    /// job takes it away.
    pub(crate) async fn begin_clearing(
        &self,
        tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        server: &str,
    ) -> AppResult<()> {
        // Every host with an account here has its numbers; far fewer than there are accounts.
        let known: Vec<(String, i64)> = sqlx::query_as(
            "SELECT host, sum(accounts)::bigint FROM federation_instance_counts WHERE strpos(host, $1) > 0 GROUP BY host",
        )
        .bind(server)
        .fetch_all(&mut **tx)
        .await?;
        let (mut names, mut accounts) = (vec![server.to_owned()], 0);
        for (name, n) in known {
            if covering_hosts(&name).iter().any(|covering| covering == server) {
                accounts += n;
                names.push(name);
            }
        }
        names.sort_unstable();
        names.dedup();
        // Suspended again, it starts over: what is gone is not found.
        sqlx::query(
            "INSERT INTO federation_clearings (server, names, accounts) VALUES ($1, $2, $3)
             ON CONFLICT (server) DO UPDATE SET names = EXCLUDED.names, accounts = EXCLUDED.accounts,
                 step = DEFAULT, after_host = DEFAULT, after_uri = DEFAULT, started_at = DEFAULT",
        )
        .bind(server)
        .bind(&names)
        .bind(accounts)
        .execute(&mut **tx)
        .await?;
        self.timeline().close_server(tx, server, &names).await?;
        queue(tx, server).await
    }

    /// Nothing is left of `server`, or its suspension ends.
    pub(crate) async fn end_clearing(&self, tx: &mut PgConnection, server: &str) -> AppResult<()> {
        sqlx::query("DELETE FROM federation_clearings WHERE server = $1").bind(server).execute(&mut *tx).await?;
        self.timeline().open_server(tx, server).await
    }

    /// The body of the job `federation.clear_server`: clears away one page and queues the next. Whether there is one.
    pub async fn clear_server(&self, server: &str) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let clearing: Option<Clearing> = sqlx::query_as(
            "SELECT names, step, after_host, after_uri FROM federation_clearings WHERE server = $1 FOR UPDATE",
        )
        .bind(server)
        .fetch_optional(&mut *tx)
        .await?;
        // Done, or let back.
        let Some(clearing) = clearing else { return Ok(false) };
        let next = match clearing.step.as_str() {
            "interactions" => self.clear_interactions(&mut tx, server, &clearing).await?.then_some("accounts"),
            "accounts" => self.clear_accounts(&mut tx, server, &clearing).await?.then_some("deliveries"),
            _ if self.clear_deliveries(&mut tx, &clearing.names).await? => {
                self.end_clearing(&mut tx, server).await?;
                tx.commit().await?;
                return Ok(false);
            }
            _ => None,
        };
        if let Some(next) = next {
            sqlx::query("UPDATE federation_clearings SET step = $2, after_host = '', after_uri = '' WHERE server = $1")
                .bind(server)
                .bind(next)
                .execute(&mut *tx)
                .await?;
        }
        queue(&mut tx, server).await?;
        tx.commit().await?;
        Ok(true)
    }

    /// What a page of its accounts did to our notes and accounts. Whether that was the last.
    async fn clear_interactions(&self, tx: &mut PgConnection, server: &str, clearing: &Clearing) -> AppResult<bool> {
        let page: Vec<(String, String)> = sqlx::query_as(
            "SELECT a.host, a.uri FROM federation_remote_actors a
             WHERE a.host = ANY($1) AND (a.host, a.uri) > ($2, $3)
               AND EXISTS (SELECT 1 FROM federation_interactions x WHERE x.actor_uri = a.uri)
             ORDER BY a.host, a.uri LIMIT $4",
        )
        .bind(&clearing.names)
        .bind(&clearing.after_host)
        .bind(&clearing.after_uri)
        .bind(PAGE)
        .fetch_all(&mut *tx)
        .await?;
        let uris: Vec<String> = page.iter().map(|(_, uri)| uri.clone()).collect();
        // One account can have done a great deal: the same page again until nothing is left of it.
        if self.withdraw_some(tx, &uris, ROWS).await? == ROWS as usize {
            return Ok(false);
        }
        Self::got_to(tx, server, page.last(), 0).await?;
        Ok(page.len() < PAGE as usize)
    }

    /// Follows, requests, posts and pictures of a page of its accounts. Whether that was the last.
    async fn clear_accounts(&self, tx: &mut PgConnection, server: &str, clearing: &Clearing) -> AppResult<bool> {
        let page: Vec<(String, String)> = sqlx::query_as(
            "SELECT host, uri FROM federation_remote_actors WHERE host = ANY($1) AND (host, uri) > ($2, $3)
             ORDER BY host, uri LIMIT $4",
        )
        .bind(&clearing.names)
        .bind(&clearing.after_host)
        .bind(&clearing.after_uri)
        .bind(PAGE)
        .fetch_all(&mut *tx)
        .await?;
        let uris: Vec<String> = page.iter().map(|(_, uri)| uri.clone()).collect();
        sqlx::query("DELETE FROM federation_following WHERE actor_uri = ANY($1)").bind(&uris).execute(&mut *tx).await?;
        follow_requests::end_all_of(tx, &uris).await?;
        self.timeline().forget_authors(tx, &uris).await?;
        remote::let_go_of_pictures(tx, &uris).await?;
        // Of who only voted too, and what was on its way in when the server was suspended.
        self.forget_interactions(tx, &uris).await?;
        Self::got_to(tx, server, page.last(), page.len()).await?;
        Ok(page.len() < PAGE as usize)
    }

    async fn got_to(
        tx: &mut PgConnection,
        server: &str,
        last: Option<&(String, String)>,
        cleared: usize,
    ) -> AppResult<()> {
        let Some((host, uri)) = last else { return Ok(()) };
        sqlx::query(
            "UPDATE federation_clearings SET after_host = $2, after_uri = $3, accounts = GREATEST(accounts - $4, 0)
             WHERE server = $1",
        )
        .bind(server)
        .bind(host)
        .bind(uri)
        .bind(cleared as i64)
        .execute(tx)
        .await?;
        Ok(())
    }

    /// What was waiting to go there does not, but that something it holds is gone. Whether nothing waits any more.
    async fn clear_deliveries(&self, tx: &mut PgConnection, names: &[String]) -> AppResult<bool> {
        let cancelled: Vec<(Option<Uuid>, String, String)> = sqlx::query_as(
            "UPDATE federation_deliveries SET status = 'cancelled', last_error = $2,
                    retry_at = NULL, completed_at = now(),
                    activity = CASE WHEN kind IN ('update_actor', 'vote')
                                    THEN jsonb_build_object('id', activity -> 'id', 'type', activity -> 'type') ELSE activity END
             WHERE id IN (
                 SELECT id FROM federation_deliveries
                 WHERE status IN ('pending', 'retrying') AND claimed_at IS NULL AND kind NOT IN ('delete', 'delete_actor')
                   AND regexp_replace(split_part(inbox, '/', 3), '[.](:|$)', '\\1') = ANY($1)
                 LIMIT $3 FOR UPDATE)
             RETURNING user_id, inbox, kind",
        )
        .bind(names)
        .bind(missed::SERVER_SUSPENDED)
        .bind(ROWS)
        .fetch_all(&mut *tx)
        .await?;
        let last = cancelled.len() < ROWS as usize;
        let untold: Vec<(Uuid, String)> = cancelled
            .into_iter()
            .filter(|(.., kind)| missed::is_missed(kind, missed::SERVER_SUSPENDED))
            .filter_map(|(user_id, inbox, _)| Some((user_id?, inbox)))
            .collect();
        known_to::missed(tx, &untold).await?;
        Ok(last)
    }

    /// Of `note_ids`, those that accounts of a server that is being cleared away did something to, and how much of
    /// what the notes domain was last told ([`RemoteTimeline::set_counts`](crate::RemoteTimeline::set_counts)) that is.
    pub async fn leaving_counts(
        &self,
        conn: &mut PgConnection,
        note_ids: &[Uuid],
    ) -> AppResult<HashMap<Uuid, Leaving>> {
        let rows: Vec<(Uuid, i64, i64, i64)> = sqlx::query_as(
            "SELECT note_id, count(*) FILTER (WHERE kind = 'like'), count(*) FILTER (WHERE kind = 'announce'),
                    count(*) FILTER (WHERE kind = 'reply')
             FROM federation_interactions
             WHERE (SELECT EXISTS (SELECT 1 FROM federation_clearings))
               AND note_id = ANY($1) AND federation_being_cleared(actor_uri)
             GROUP BY note_id",
        )
        .bind(note_ids)
        .fetch_all(conn)
        .await?;
        Ok(rows.into_iter().map(|(id, likes, boosts, replies)| (id, Leaving { likes, boosts, replies })).collect())
    }
}
