//! An account elsewhere that moved to another one (`Move`, as Mastodon and
//! Misskey send it).
//!
//! The old account signs it and names the new one; the new one must name
//! the old as itself (`alsoKnownAs`), read from its server at that moment, so
//! nobody can send their followers to someone who did not ask for them. Then
//! whoever here follows the old account follows the new one instead (its server is asked
//! like for every follow), and whoever blocked the old one has blocked the new one.
//! That is a job ([`FollowMove`]), one account here at a time.
use std::time::Duration;

use axum::http::StatusCode;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};

use crate::{
    Federation,
    as2::id_of,
    inbox::Answer,
    remote::{FetchError, RemoteActor},
};

/// Moves of one account that are looked at per day, tries of its server included.
const MOVES_PER_DAY: u32 = 10;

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
    /// `Move` of `signer` to the account its `target` names.
    pub(crate) async fn moved(&self, signer: &RemoteActor, activity: &Value) -> AppResult<Answer> {
        let target = id_of(&activity["target"]).filter(|target| *target != signer.uri);
        let (Some(from), Some(target)) = (id_of(&activity["object"]), target) else {
            return Ok((StatusCode::BAD_REQUEST, "no move"));
        };
        if from != signer.uri {
            return Ok((StatusCode::BAD_REQUEST, "someone else's move"));
        }
        let concerns_us: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM federation_following WHERE actor_uri = $1)
                 OR EXISTS (SELECT 1 FROM federation_blocked_actors WHERE actor_uri = $1)",
        )
        .bind(&signer.uri)
        .fetch_one(&self.core.db)
        .await?;
        if !concerns_us {
            return Ok((StatusCode::ACCEPTED, "ignored"));
        }
        let limit = format!("federation:move:{}", signer.uri);
        self.core.cache.rate_limit(&limit, MOVES_PER_DAY, Duration::from_secs(24 * 3600)).await?;
        let to = match self.actor_now(target, Some(&signer.host)).await {
            Ok((to, aliases)) if aliases.contains(&signer.uri) => to,
            Ok(_) => return Ok((StatusCode::ACCEPTED, "the new account does not name the old one")),
            // Its server does not answer just now: the sender tries again.
            Err(FetchError::Failed(_) | FetchError::Limited) => {
                return Ok((StatusCode::SERVICE_UNAVAILABLE, "try again"));
            }
            Err(_) => return Ok((StatusCode::ACCEPTED, "no such new account")),
        };
        let mut tx = self.core.db.begin().await?;
        let job = FollowMoveJob { from: signer.uri.clone(), to: to.uri };
        jobs::enqueue(&mut tx, FollowMove, &job, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok((StatusCode::ACCEPTED, "moved"))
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
