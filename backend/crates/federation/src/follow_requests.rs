//! Accounts elsewhere that ask to follow a locked account here
//! (`federation_follow_requests`), and the end of what follows or asks.
//!
//! Whether a `Follow` stands at once or waits is the social domain's to say
//! ([`tokuly_social::admission`]), as for a follow of this server (`inbox`). One
//! that waits gets no answer: its server shows a request until the owner
//! approves (`Accept`) or declines (`Reject`), or the account is unlocked and
//! the job [`ApproveWaiting`] approves what waits. An `Undo`, a block either
//! way and the end of the account elsewhere take it away.
//!
//! Every change of who follows an account, or asks to, is made under
//! [`hold_followers`]: a block and an approval at the same moment never leave a
//! follow of someone blocked.
use std::time::Duration;

use serde::{Deserialize, Serialize};
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    jobs::{JobKind, Kind},
    outbound,
    prelude::*,
};
use tokuly_identity::moves;
use tokuly_proto::{common::PageInfo, federation::RemoteFollowRequest};
use tokuly_social::admission::{self, Outcome};

use crate::{
    Federation,
    delivery::{self, Outgoing},
    documents,
    events::{FOLLOW_REQUEST_WITHDRAWN, FollowRequestWithdrawn},
    following::RemoteRow,
    instances::covering_hosts,
    known_to,
    remote::RemoteActor,
};

/// Waiting requests one transaction approves after an unlock.
const APPROVAL_BATCH: i64 = 100;
/// Requests one account may make to another a day: asking and taking it back must not become a way to ping someone.
const REQUESTS_PER_PAIR_PER_DAY: u32 = 10;
/// Requests an owner may answer an hour (each tells another server).
const ANSWERS_PER_HOUR: u32 = 600;

/// The job that approves what waits for an account that was unlocked.
pub(crate) struct ApproveWaiting;

impl Kind for ApproveWaiting {
    type Payload = ApproveWaitingJob;
    const KIND: JobKind = JobKind::worker("federation.approve_waiting");

    fn key(job: &ApproveWaitingJob) -> Option<String> {
        Some(job.user_id.to_string())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct ApproveWaitingJob {
    pub user_id: Uuid,
}

/// A request that can be answered.
#[derive(Debug, sqlx::FromRow)]
struct Waiting {
    id: Uuid,
    actor_uri: String,
    follow_id: String,
    inbox: String,
}

/// A follow, or a request for one, that ended.
#[derive(Debug)]
pub(crate) struct Ended {
    /// What its server knows it by.
    pub follow_id: String,
    /// It was still a request.
    pub asked: bool,
}

/// These requests are gone, and their owners did not answer them: what told the owners of them goes too.
pub(crate) async fn withdrawn(tx: &mut PgConnection, requests: &[FollowRequestWithdrawn]) -> AppResult<()> {
    for request in requests {
        tokuly_core::events::emit(
            &mut *tx,
            FOLLOW_REQUEST_WITHDRAWN,
            Key::of("follow_request", request.request_id),
            None,
            request,
        )
        .await?;
    }
    Ok(())
}

/// Holds who follows `user_id` from elsewhere, or asks to, for the rest of `tx`.
pub(crate) async fn hold_followers(tx: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('federation-followers:' || $1::text, 0))")
        .bind(user_id)
        .execute(tx)
        .await?;
    Ok(())
}

/// Ends the follow of `user_id` by `actor_uri`, or its request (`follow_id`: only that one), which the owner did not
/// answer. The caller holds the followers ([`hold_followers`]).
pub(crate) async fn end(
    tx: &mut PgConnection,
    user_id: Uuid,
    actor_uri: &str,
    follow_id: Option<&str>,
) -> AppResult<Option<Ended>> {
    let ended: Option<(String, Option<Uuid>)> = sqlx::query_as(
        "WITH followed AS (DELETE FROM federation_followers
                           WHERE user_id = $1 AND actor_uri = $2 AND ($3::text IS NULL OR follow_id = $3) RETURNING follow_id),
              asked AS (DELETE FROM federation_follow_requests
                        WHERE user_id = $1 AND actor_uri = $2 AND ($3::text IS NULL OR follow_id = $3) RETURNING follow_id, id)
         SELECT follow_id, id FROM asked UNION ALL SELECT follow_id, NULL FROM followed LIMIT 1",
    )
    .bind(user_id)
    .bind(actor_uri)
    .bind(follow_id)
    .fetch_optional(&mut *tx)
    .await?;
    let Some((follow_id, request_id)) = ended else { return Ok(None) };
    if let Some(request_id) = request_id {
        withdrawn(tx, &[FollowRequestWithdrawn { request_id, user_id }]).await?;
    }
    Ok(Some(Ended { follow_id, asked: request_id.is_some() }))
}

/// Ends every follow of an account here by `actors`, and every request: they are gone, or staff suspended them. The
/// requests first: that waits for an approval being stored, and the follow it made is there for the second.
pub(crate) async fn end_all_of(tx: &mut PgConnection, actors: &[String]) -> AppResult<()> {
    let requests: Vec<FollowRequestWithdrawn> = sqlx::query_as(
        "DELETE FROM federation_follow_requests WHERE actor_uri = ANY($1) RETURNING id AS request_id, user_id",
    )
    .bind(actors)
    .fetch_all(&mut *tx)
    .await?;
    sqlx::query("DELETE FROM federation_followers WHERE actor_uri = ANY($1)").bind(actors).execute(&mut *tx).await?;
    withdrawn(tx, &requests).await
}

/// Ends every request to `user_id`, who has no actor any more.
pub(crate) async fn end_all_to(tx: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    let requests: Vec<FollowRequestWithdrawn> =
        sqlx::query_as("DELETE FROM federation_follow_requests WHERE user_id = $1 RETURNING id AS request_id, user_id")
            .bind(user_id)
            .fetch_all(&mut *tx)
            .await?;
    withdrawn(tx, &requests).await
}

impl Federation {
    /// Inside `tx` (which holds the followers of `user_id`): stores the request of `signer`, and has the owner told
    /// unless they hide its server or staff `silenced` it, as for everything else its accounts do. False: it asked
    /// too often. A request that is there already takes the new `follow_id` and says nothing.
    pub(crate) async fn ask_owner(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        signer: &RemoteActor,
        follow_id: &str,
        silenced: bool,
    ) -> AppResult<bool> {
        let again =
            sqlx::query("UPDATE federation_follow_requests SET follow_id = $3 WHERE user_id = $1 AND actor_uri = $2")
                .bind(user_id)
                .bind(&signer.uri)
                .bind(follow_id)
                .execute(&mut **tx)
                .await?;
        if again.rows_affected() > 0 {
            return Ok(true);
        }
        let pair = format!("{}:{user_id}", signer.uri);
        match self
            .core
            .cache
            .rate_limit(limits::FEDERATION_FOLLOW_PAIR, pair, REQUESTS_PER_PAIR_PER_DAY, Duration::from_secs(24 * 3600))
            .await
        {
            Ok(()) => {}
            Err(e) if e.reason == "RATE_LIMITED" => return Ok(false),
            Err(e) => return Err(e),
        }
        let request_id: Uuid = sqlx::query_scalar(
            "INSERT INTO federation_follow_requests (user_id, actor_uri, follow_id) VALUES ($1, $2, $3) RETURNING id",
        )
        .bind(user_id)
        .bind(&signer.uri)
        .bind(follow_id)
        .fetch_one(&mut **tx)
        .await?;
        // It read the actor to ask, and has the key whatever the answer will be.
        known_to::heard_from(tx, user_id, signer).await?;
        let (follows, hidden): (bool, bool) = sqlx::query_as(
            "SELECT EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $2 AND state = 'accepted'),
                    EXISTS (SELECT 1 FROM federation_hidden_hosts WHERE user_id = $1 AND host = ANY($3))",
        )
        .bind(user_id)
        .bind(&signer.uri)
        .bind(covering_hosts(&signer.host))
        .fetch_one(&mut **tx)
        .await?;
        if !hidden && (follows || !silenced) {
            let name =
                if signer.display_name.is_empty() { signer.shown_address() } else { signer.display_name.clone() };
            let mut notice = admission::request_notice(user_id, &name, signer.id, request_id)
                .emojis(self.served_emojis(signer.emojis.iter()));
            notice.data["actor_url"] = signer.uri.as_str().into();
            notice.data["address"] = signer.address().into();
            outbound::notify(&mut **tx, &notice).await?;
        }
        Ok(true)
    }

    /// Inside `tx` (which holds the followers): the requests become follows, and their servers are told.
    async fn let_follow(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        actor_id: Uuid,
        requests: &[Waiting],
    ) -> AppResult<()> {
        let ids: Vec<Uuid> = requests.iter().map(|request| request.id).collect();
        sqlx::query(
            "WITH approved AS (
                 DELETE FROM federation_follow_requests WHERE id = ANY($1) RETURNING user_id, actor_uri, follow_id)
             INSERT INTO federation_followers (user_id, actor_uri, follow_id)
             SELECT user_id, actor_uri, follow_id FROM approved
             ON CONFLICT (user_id, actor_uri) DO UPDATE SET follow_id = EXCLUDED.follow_id",
        )
        .bind(&ids)
        .execute(&mut **tx)
        .await?;
        let accepts: Vec<_> = requests
            .iter()
            .map(|to| {
                let accept = documents::answer(&self.urls, "Accept", actor_id, &to.follow_id, &to.actor_uri, new_id());
                (accept, to.inbox.clone())
            })
            .collect();
        delivery::queue_each(tx, user_id, "accept", &accepts).await
    }

    /// `RespondRemoteFollowRequest`: the owner approves or declines.
    pub(crate) async fn respond_follow_request(&self, user_id: Uuid, request_id: Uuid, approve: bool) -> AppResult<()> {
        self.core
            .cache
            .rate_limit(limits::FEDERATION_ANSWERS, user_id, ANSWERS_PER_HOUR, Duration::from_secs(3600))
            .await?;
        if approve {
            // Asked before the transaction: it reads through the pool.
            let host: Option<String> = sqlx::query_scalar(
                "SELECT host FROM federation_waiting_follow_requests WHERE id = $1 AND user_id = $2",
            )
            .bind(request_id)
            .bind(user_id)
            .fetch_optional(&self.core.db)
            .await?;
            let host = host.or_not_found("REQUEST_NOT_FOUND", "follow request not found")?;
            ensure!(
                !self.policy_of(&host).await?.refuses_follows(),
                precondition,
                "REMOTE_SERVER_LIMITED",
                "this server does not take new follows of that server's accounts"
            );
        }
        let mut tx = self.core.db.begin().await?;
        hold_followers(&mut tx, user_id).await?;
        let request: Option<Waiting> = sqlx::query_as(
            "SELECT id, actor_uri, follow_id, inbox FROM federation_waiting_follow_requests
             WHERE id = $1 AND user_id = $2",
        )
        .bind(request_id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?;
        let request = request.or_not_found("REQUEST_NOT_FOUND", "follow request not found")?;
        // Requests exist only for accounts that have an actor.
        let actor_id: Uuid = sqlx::query_scalar("SELECT actor_id FROM federation_accounts WHERE user_id = $1")
            .bind(user_id)
            .fetch_one(&mut *tx)
            .await?;
        if approve {
            moves::ensure_not_moved(&mut *tx, user_id).await?;
            self.let_follow(&mut tx, user_id, actor_id, std::slice::from_ref(&request)).await?;
        } else {
            sqlx::query("DELETE FROM federation_follow_requests WHERE id = $1")
                .bind(request.id)
                .execute(&mut *tx)
                .await?;
            let reject =
                documents::answer(&self.urls, "Reject", actor_id, &request.follow_id, &request.actor_uri, new_id());
            delivery::queue(
                &mut tx,
                &Outgoing { user_id, kind: "reject", activity: &reject, note: None },
                std::slice::from_ref(&request.inbox),
            )
            .await?;
        }
        tx.commit().await?;
        admission::elsewhere_changed(&self.core, user_id).await;
        Ok(())
    }

    /// The body of the `federation.approve_waiting` job: approves the requests from elsewhere that wait for `user_id`,
    /// who unlocked their account, a batch at a time. Those their setting or a decision of staff about the server
    /// keeps out stay for them to answer, and all do once the account is locked again. Safe to repeat.
    pub async fn approve_waiting(&self, user_id: Uuid) -> AppResult<()> {
        let mut after = Uuid::nil();
        loop {
            // Without an actor nobody waits, and one that federates no more told everybody so.
            let Some(account) = self.presented(user_id).await? else { return Ok(()) };
            let Some(admitted) = admission::admit_from_elsewhere(&self.core, user_id).await? else { return Ok(()) };
            let hosts: Vec<String> =
                sqlx::query_scalar("SELECT DISTINCT host FROM federation_waiting_follow_requests WHERE user_id = $1")
                    .bind(user_id)
                    .fetch_all(&self.core.db)
                    .await?;
            let policies = self.policies_of(hosts.iter().map(String::as_str)).await?;
            let refused: Vec<&String> = hosts
                .iter()
                .filter(|host| policies.get(*host).is_some_and(|policy| policy.refuses_follows()))
                .collect();
            let mut tx = self.core.db.begin().await?;
            hold_followers(&mut tx, user_id).await?;
            // An account that moved takes no new followers.
            if admitted.settle(&mut tx).await? == Outcome::Asks || moves::moved_to(&mut *tx, user_id).await?.is_some() {
                return Ok(());
            }
            let waiting: Vec<Waiting> = sqlx::query_as(
                "SELECT id, actor_uri, follow_id, inbox FROM federation_waiting_follow_requests
                 WHERE user_id = $1 AND id > $2 AND host <> ALL($3) ORDER BY id LIMIT $4",
            )
            .bind(user_id)
            .bind(after)
            .bind(&refused)
            .bind(APPROVAL_BATCH)
            .fetch_all(&mut *tx)
            .await?;
            let Some(last) = waiting.last() else { return Ok(()) };
            after = last.id;
            self.let_follow(&mut tx, user_id, account.actor_id, &waiting).await?;
            tx.commit().await?;
            admission::elsewhere_changed(&self.core, user_id).await;
        }
    }

    /// `ListRemoteFollowRequests`: a page, newest first, and how many wait in all.
    pub(crate) async fn list_follow_requests(
        &self,
        user_id: Uuid,
        page: &Page,
    ) -> AppResult<(Vec<RemoteFollowRequest>, PageInfo, i32)> {
        let before: Option<Uuid> = page.decode()?;
        let mut rows: Vec<RemoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT r.id AS row_id, r.created_at, f.state, {columns}
             FROM federation_waiting_follow_requests r JOIN federation_remote_actors a ON a.uri = r.actor_uri
             LEFT JOIN federation_following f ON f.user_id = r.user_id AND f.actor_uri = r.actor_uri
             WHERE r.user_id = $1 AND ($2::uuid IS NULL OR r.id < $2)
             ORDER BY r.id DESC LIMIT $3",
            columns = crate::remote::prefixed_actor_columns("a"),
        )))
        .bind(user_id)
        .bind(before)
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |row| row.id);
        let total: i64 =
            sqlx::query_scalar("SELECT count(*) FROM federation_waiting_follow_requests WHERE user_id = $1")
                .bind(user_id)
                .fetch_one(&self.core.db)
                .await?;
        let accounts = self.views(&rows).await?;
        let requests = rows
            .iter()
            .zip(accounts)
            .map(|(row, account)| RemoteFollowRequest {
                id: row.id.to_string(),
                account: account.into(),
                created_at: ts(row.created_at),
                ..Default::default()
            })
            .collect();
        Ok((requests, info, i32::try_from(total).unwrap_or(i32::MAX)))
    }
}
