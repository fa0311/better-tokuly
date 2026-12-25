//! An account elsewhere that moved to another one (FEP-7628: `Move`, as
//! Mastodon and Misskey send it, and `movedTo`).
//!
//! An account whose document has `movedTo` is inactive: it is no follower of
//! anyone here while it says so ([`crate::delivery::inboxes`], the view
//! `federation_current_followers`). Its follow is not carried to the new account:
//! that one never asked for it, and its server would drop what it is sent.
//! It follows by itself if it wants to.
//!
//! The other way, who follows it here goes along. The old account signs the
//! `Move` and names the new one; the new one must name
//! the old as itself (`alsoKnownAs`), read from its server at that moment, so
//! nobody can send their followers to someone who did not ask for them. Signed by
//! the new account instead, the old one's document must name the new one, so nobody
//! can take another's followers. Then whoever here follows the old account follows
//! the new one instead (its server is asked like for every follow), and whoever blocked the old one has blocked the new one.
//! That is a job ([`FollowMove`]), one account here at a time.
use std::time::Duration;

use axum::http::StatusCode;
use futures::StreamExt as _;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};

use crate::{
    Federation,
    as2::{id_of, ids_of},
    inbox::Answer,
    remote::{FetchError, RemoteActor},
};

/// Moves of one account that are looked at per day, tries of its server included.
const MOVES_PER_DAY: u32 = 10;

/// Followers whose documents are read again in an hour, and how many at once.
const REREAD_AT_A_TIME: i64 = 500;
const REREAD_TOGETHER: usize = 8;

/// Whether the old account's document names `new` as the account it moved to
/// (`movedTo`) or goes on at (`copiedTo`).
fn names_successor(document: &Value, new: &str) -> bool {
    ["movedTo", "copiedTo"].into_iter().any(|property| ids_of(&document[property]).contains(&new))
}

/// The job that takes the people here along.
pub(crate) struct FollowMove;

impl Kind for FollowMove {
    type Payload = FollowMoveJob;
    const KIND: JobKind = JobKind::worker("federation.follow_move");

    fn key(job: &FollowMoveJob) -> Option<String> {
        Some(job.from.clone())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct FollowMoveJob {
    /// The actors of the old and the new account.
    pub from: String,
    pub to: String,
}

impl Federation {
    /// `Move` of an account to the one its `target` names, sent by the old
    /// account (FEP-7628's push mode) or by the new one (pull mode).
    pub(crate) async fn moved(&self, signer: &RemoteActor, activity: &Value) -> AppResult<Answer> {
        let target = id_of(&activity["target"]);
        let (Some(from), Some(target)) = (id_of(&activity["object"]), target) else {
            return Ok((StatusCode::BAD_REQUEST, "no move"));
        };
        if from == target {
            return Ok((StatusCode::BAD_REQUEST, "no move"));
        }
        let pulled = target == signer.uri;
        if from != signer.uri && !pulled {
            return Ok((StatusCode::BAD_REQUEST, "someone else's move"));
        }
        let (goes_along, follows): (bool, bool) = sqlx::query_as(
            "SELECT EXISTS (SELECT 1 FROM federation_following WHERE actor_uri = $1)
                 OR EXISTS (SELECT 1 FROM federation_blocked_actors WHERE actor_uri = $1),
                    EXISTS (SELECT 1 FROM federation_followers WHERE actor_uri = $1)",
        )
        .bind(from)
        .fetch_one(&self.core.db)
        .await?;
        if !goes_along && !follows {
            return Ok((StatusCode::ACCEPTED, "ignored"));
        }
        let limit = format!("federation:move:{}", signer.uri);
        self.core.cache.rate_limit(&limit, MOVES_PER_DAY, Duration::from_secs(24 * 3600)).await?;
        // Its server does not answer just now: the sender tries again.
        let later = Ok((StatusCode::SERVICE_UNAVAILABLE, "try again"));
        // The old account's own document says whether it is still active, which is kept
        // with it: a `Move` alone does not (`copiedTo`: it stays in use).
        if pulled || follows {
            match self.actor_now(from, Some(&signer.host)).await {
                // The new account's word is not enough to take an account's followers.
                Ok((_, document)) if pulled && !names_successor(&document, target) => {
                    return Ok((StatusCode::ACCEPTED, "the old account does not name the new one"));
                }
                Ok(_) => {}
                Err(FetchError::Failed(_) | FetchError::Limited) => return later,
                Err(_) if pulled => return Ok((StatusCode::ACCEPTED, "no such old account")),
                Err(_) => {}
            }
        }
        if !goes_along {
            return Ok((StatusCode::ACCEPTED, "noted"));
        }
        let to = match self.actor_now(target, Some(&signer.host)).await {
            Ok((to, document)) if ids_of(&document["alsoKnownAs"]).contains(&from) => to,
            Ok(_) => return Ok((StatusCode::ACCEPTED, "the new account does not name the old one")),
            Err(FetchError::Failed(_) | FetchError::Limited) => return later,
            Err(_) => return Ok((StatusCode::ACCEPTED, "no such new account")),
        };
        let mut tx = self.core.db.begin().await?;
        let job = FollowMoveJob { from: from.to_owned(), to: to.uri };
        jobs::enqueue(&mut tx, FollowMove, &job, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok((StatusCode::ACCEPTED, "moved"))
    }

    /// Reads again the documents of followers elsewhere not read for a week, those
    /// longest unread first: an account that moved goes quiet, and its server
    /// need not tell this one. Every hour (`workers`); two runs at once share them.
    pub async fn reread_followers(&self) -> AppResult<()> {
        let due: Vec<String> = sqlx::query_scalar(
            "UPDATE federation_remote_actors SET reread_at = now() WHERE uri IN (
                 SELECT a.uri FROM federation_remote_actors a
                 WHERE GREATEST(a.fetched_at, a.reread_at) < now() - interval '7 days' AND a.suspended_at IS NULL
                   AND EXISTS (SELECT 1 FROM federation_followers f WHERE f.actor_uri = a.uri)
                 ORDER BY GREATEST(a.fetched_at, a.reread_at) LIMIT $1 FOR UPDATE SKIP LOCKED)
             RETURNING uri",
        )
        .bind(REREAD_AT_A_TIME)
        .fetch_all(&self.core.db)
        .await?;
        futures::stream::iter(due)
            .for_each_concurrent(REREAD_TOGETHER, async |uri| {
                if let Err(error) = self.actor_now(&uri, None).await {
                    tracing::debug!(%uri, %error, "a follower's account could not be read again");
                    // Many on one server: the rest of them tomorrow.
                    if error == FetchError::Limited
                        && let Err(error) = self.reread_tomorrow(&uri).await
                    {
                        tracing::warn!(%error, "a follower's account is read again only in a week");
                    }
                }
            })
            .await;
        Ok(())
    }

    async fn reread_tomorrow(&self, uri: &str) -> AppResult<()> {
        sqlx::query("UPDATE federation_remote_actors SET reread_at = now() - interval '6 days' WHERE uri = $1")
            .bind(uri)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }

    /// The body of the `federation.follow_move` job: takes everyone here along from
    /// the account `from` to `to`.
    pub async fn follow_move(&self, from: &str, to: &str) -> AppResult<()> {
        let to = match self.actor_at(to, None).await {
            Ok(to) => to,
            Err(FetchError::Refused(_) | FetchError::Invalid(_) | FetchError::Gone) => return Ok(()),
            Err(error) => return Err(AppError::internal(anyhow::anyhow!("the account moved to: {error}"))),
        };
        // First the blocks: who blocked the old account and follows nobody new.
        let blockers: Vec<Uuid> = sqlx::query_scalar(
            "SELECT user_id FROM federation_blocked_actors old WHERE actor_uri = $1
             AND NOT EXISTS (SELECT 1 FROM federation_blocked_actors new
                             WHERE new.user_id = old.user_id AND new.actor_uri = $2)",
        )
        .bind(from)
        .bind(&to.uri)
        .fetch_all(&self.core.db)
        .await?;
        for user_id in blockers {
            let mut tx = self.core.db.begin().await?;
            self.block_in(&mut tx, user_id, &to.uri).await?;
            tx.commit().await?;
        }
        // A limited server takes no new follows: they stay with the old account.
        if self.policy_of(&to.host).await?.refuses_follows() {
            return Ok(());
        }
        let followers: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT f.user_id, a.actor_id FROM federation_following f JOIN federation_accounts a USING (user_id)
             WHERE f.actor_uri = $1 AND a.enabled",
        )
        .bind(from)
        .fetch_all(&self.core.db)
        .await?;
        for (user_id, actor_id) in followers {
            self.follow_along(user_id, actor_id, from, &to).await?;
        }
        Ok(())
    }

    /// `user_id` follows `to` instead of `from`: one follow for another, so no limit is asked.
    async fn follow_along(&self, user_id: Uuid, actor_id: Uuid, from: &str, to: &RemoteActor) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('federation-following:' || $1::text, 0))")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        let (following, blocked, already): (bool, bool, bool) = sqlx::query_as(
            "SELECT EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $2),
                    EXISTS (SELECT 1 FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = $3)
                 OR EXISTS (SELECT 1 FROM federation_blocked_by WHERE user_id = $1 AND actor_uri = $3),
                    EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $3)",
        )
        .bind(user_id)
        .bind(from)
        .bind(&to.uri)
        .fetch_one(&mut *tx)
        .await?;
        // Unfollowed meanwhile, or one of the two blocked the other: as it is.
        if !following || blocked {
            return Ok(());
        }
        if !already {
            self.ask_to_follow(&mut tx, user_id, actor_id, to).await?;
        }
        self.end_follow(&mut tx, user_id, actor_id, from).await?;
        tx.commit().await?;
        Ok(())
    }
}
