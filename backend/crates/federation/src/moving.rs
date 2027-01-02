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
//! That is a job ([`FollowMove`]), one account here at a time. The new account may be one of this server's, which names
//! the old one in its settings ([`crate::aliases`]). An account here that moves away is [`crate::leaving`].
//!
//! Whoever follows the old account hears of it (FEP-7628: a follower's server follows the new account "or otherwise
//! notif\[ies\] the user that their contact has moved"): in the inbox alone when the follow went along, with a push
//! when it could not, because then the person has to do something ([`notice`]).
use std::time::Duration;

use axum::http::StatusCode;
use futures::StreamExt as _;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_identity::moves;

use crate::{
    Federation,
    as2::{canonical, id_of, ids_of},
    inbox::Answer,
    remote::{ACTOR_COLUMNS, FetchError, RemoteActor},
    successor::Successor,
};

/// Moves of one account that are looked at per day, tries of its server included.
const MOVES_PER_DAY: u32 = 10;

/// Followers whose documents are read again in an hour, and how many at once.
const REREAD_AT_A_TIME: i64 = 500;
const REREAD_TOGETHER: usize = 8;

/// Whether the old account's document names `new` as the account it moved to
/// (`movedTo`) or goes on at (`copiedTo`).
fn names_successor(document: &Value, new: &str) -> bool {
    ["movedTo", "copiedTo"]
        .into_iter()
        .any(|property| ids_of(&document[property]).into_iter().any(|to| canonical(to) == new))
}

/// An account as a notification names and opens it.
pub(crate) struct Opens {
    /// Its address as a person is shown it.
    pub shown: String,
    pub path: tokuly_core::pages::PagePath,
}

/// The account that moved, for whoever follows it.
pub(crate) struct Left {
    /// Tells it apart from others that moved.
    pub key: Uuid,
    /// Its display name; may be empty.
    pub name: String,
    pub opens: Opens,
    pub actor_url: String,
    pub address: String,
}

impl Left {
    fn elsewhere(old: &RemoteActor) -> Self {
        Self {
            key: old.id,
            name: old.display_name.clone(),
            opens: Opens::elsewhere(old),
            actor_url: old.uri.clone(),
            address: old.address(),
        }
    }
}

impl Opens {
    fn elsewhere(actor: &RemoteActor) -> Self {
        Self { shown: actor.shown_address(), path: tokuly_core::pages::fediverse(actor.address()) }
    }
}

/// What a follower of `old` hears of its move. `to`: the new account, when it may be named to them;
/// `carried`: they follow it now.
pub(crate) fn notice(user_id: Uuid, old: &Left, to: Option<&Opens>, carried: bool) -> NotificationRequest {
    let name = if old.name.is_empty() { &old.opens.shown } else { &old.name };
    let title = Localized::new(format!("{name}さんが引っ越したよ"), format!("{name} moved to another account"));
    let Opens { shown, path } = to.unwrap_or(&old.opens);
    let body = match (to, carried) {
        (Some(_), true) => {
            Localized::new(format!("フォローは {shown} に引きついだよ"), format!("Your follow went along to {shown}"))
        }
        (Some(_), false) => Localized::new(
            format!("フォローは引きつげなかったよ。新しいアカウントは {shown}"),
            format!("Your follow could not go along. The new account is {shown}"),
        ),
        (None, _) => Localized::new(
            format!("{shown} のフォローは引きつげなかったよ"),
            format!("Your follow of {shown} could not go along"),
        ),
    };
    // One entry for each account that moved: gathered into one, only the last would say who.
    NotificationRequest::new(user_id, "note.remote_moved", title, body, path.clone())
        .collapse(format!("note.remote_moved:{}", old.key))
        .data(serde_json::json!({ "actor_url": old.actor_url, "address": old.address }))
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
        let named = |property: &str| id_of(&activity[property]).map(canonical);
        let (Some(from), Some(target)) = (named("object"), named("target")) else {
            return Ok((StatusCode::BAD_REQUEST, "no move"));
        };
        let (from, target) = (from.as_str(), target.as_str());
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
                    EXISTS (SELECT 1 FROM federation_followers WHERE actor_uri = $1)
                 OR EXISTS (SELECT 1 FROM federation_follow_requests WHERE actor_uri = $1)",
        )
        .bind(from)
        .fetch_one(&self.core.db)
        .await?;
        if !goes_along && !follows {
            return Ok((StatusCode::ACCEPTED, "ignored"));
        }
        self.core
            .cache
            .rate_limit(limits::FEDERATION_MOVE, &signer.uri, MOVES_PER_DAY, Duration::from_secs(24 * 3600))
            .await?;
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
        let here = match self.urls.actor_id(target) {
            Some(_) => Some(self.successor_at(target, true, None).await),
            None => None,
        };
        let to = match here {
            // To an account of this server, which names the old one in its settings.
            Some(Ok(here)) if here.fit_for(from, target).is_ok() => target.to_owned(),
            Some(Ok(_)) => return Ok((StatusCode::ACCEPTED, "the new account does not name the old one")),
            Some(Err(FetchError::Failed(_))) => return later,
            Some(Err(_)) => return Ok((StatusCode::ACCEPTED, "no such new account")),
            None => match self.actor_now(target, Some(&signer.host)).await {
                Ok((to, document))
                    if ids_of(&document["alsoKnownAs"]).into_iter().any(|own| canonical(own) == from) =>
                {
                    to.uri
                }
                Ok(_) => return Ok((StatusCode::ACCEPTED, "the new account does not name the old one")),
                Err(FetchError::Failed(_) | FetchError::Limited) => return later,
                // Staff suspended it, so it is not asked whether it confirms the move. Nobody is led there, and
                // who follows the old account hears that it is no longer used, if its own document says so.
                Err(FetchError::Refused(_)) if self.closed_by_staff(target).await? => {
                    match self.actor_now(from, Some(&signer.host)).await {
                        Ok((old, _)) if old.moved_to.as_deref() == Some(target) => target.to_owned(),
                        Ok(_) => return Ok((StatusCode::ACCEPTED, "the old account does not name the new one")),
                        Err(FetchError::Failed(_) | FetchError::Limited) => return later,
                        Err(_) => return Ok((StatusCode::ACCEPTED, "no such old account")),
                    }
                }
                Err(_) => return Ok((StatusCode::ACCEPTED, "no such new account")),
            },
        };
        let mut tx = self.core.db.begin().await?;
        let job = FollowMoveJob { from: from.to_owned(), to };
        jobs::enqueue(&mut tx, FollowMove, &job, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok((StatusCode::ACCEPTED, "moved"))
    }

    /// Reads again the documents of followers elsewhere, and of who asks to be one, not read for a week, those
    /// longest unread first: an account that moved goes quiet, and its server
    /// need not tell this one. Every hour (`workers`); two runs at once share them.
    pub async fn reread_followers(&self) -> AppResult<()> {
        let due: Vec<String> = sqlx::query_scalar(
            "UPDATE federation_remote_actors SET reread_at = now() WHERE uri IN (
                 SELECT a.uri FROM federation_remote_actors a
                 WHERE GREATEST(a.fetched_at, a.reread_at) < now() - interval '7 days' AND a.suspended_at IS NULL
                   AND (EXISTS (SELECT 1 FROM federation_followers f WHERE f.actor_uri = a.uri)
                     OR EXISTS (SELECT 1 FROM federation_follow_requests r WHERE r.actor_uri = a.uri))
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
        let old: Option<RemoteActor> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {ACTOR_COLUMNS} FROM federation_remote_actors WHERE uri = $1"
        )))
        .bind(from)
        .fetch_optional(&self.core.db)
        .await?;
        // Gone meanwhile, and every follow of it.
        let Some(old) = old else { return Ok(()) };
        let new = match self.successor_at(to, false, None).await {
            Ok(Successor::Here(new)) if new.suspended => None,
            Ok(new) => Some(new),
            // Suspended here, or gone since it confirmed the move: the follows stay where they are.
            Err(FetchError::Refused(_) | FetchError::Invalid(_) | FetchError::Gone) => None,
            Err(error) => return Err(AppError::internal(anyhow::anyhow!("the account moved to: {error}"))),
        };
        if let Some(new) = &new {
            self.block_along(from, new).await?;
        }
        let limited = match &new {
            Some(new) => self.takes_no_follows(new).await?,
            None => false,
        };
        let followers: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT f.user_id, a.actor_id FROM federation_current_following f JOIN federation_accounts a USING (user_id)
             WHERE f.actor_uri = $1 AND a.enabled",
        )
        .bind(from)
        .fetch_all(&self.core.db)
        .await?;
        for (user_id, actor_id) in followers {
            self.follow_along(user_id, actor_id, &old, to, new.as_ref(), limited).await?;
        }
        Ok(())
    }

    /// Whoever blocked the account `from` has blocked `new`, and follows nobody new.
    async fn block_along(&self, from: &str, new: &Successor) -> AppResult<()> {
        let blockers: Vec<Uuid> =
            sqlx::query_scalar("SELECT user_id FROM federation_blocked_actors WHERE actor_uri = $1")
                .bind(from)
                .fetch_all(&self.core.db)
                .await?;
        for user_id in blockers {
            self.block_successor(user_id, new).await?;
        }
        Ok(())
    }

    /// `user_id` follows the account at `to` instead of `old`: one follow for another, so no limit is asked. Where
    /// it cannot (`new` is not to be had here, its server is `limited`, one of the two blocked the other) the old
    /// follow stays. Either way the person is told, once for a move.
    async fn follow_along(
        &self,
        user_id: Uuid,
        actor_id: Uuid,
        old: &RemoteActor,
        to: &str,
        new: Option<&Successor>,
        limited: bool,
    ) -> AppResult<()> {
        // Nobody is led to an account when one of the two blocked the other.
        let new = match new {
            Some(new) if self.in_a_block(user_id, new).await? => None,
            new => new,
        };
        // An account here is followed by the social domain, in its own transaction: before the old follow ends, so
        // that a run that stops in between is made up for by the next. The new account's own person follows nobody new.
        let here = match new {
            Some(Successor::Here(new)) if self.follows(user_id, &old.uri).await? => {
                Some(new.id == user_id || self.people().follow_instead(user_id, new.id).await?)
            }
            _ => None,
        };
        // Who moved themselves follows nobody new elsewhere: that server would drop it.
        let gone = moves::moved_to(&self.core.db, user_id).await?.is_some();
        let mut tx = self.core.db.begin().await?;
        Self::lock_following(&mut tx, user_id).await?;
        let (following, told, already): (bool, bool, bool) = sqlx::query_as(
            "SELECT EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $2),
                    EXISTS (SELECT 1 FROM federation_following
                            WHERE user_id = $1 AND actor_uri = $2 AND told_moved_to = $3),
                    EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $3)",
        )
        .bind(user_id)
        .bind(&old.uri)
        .bind(to)
        .fetch_one(&mut *tx)
        .await?;
        // Unfollowed meanwhile.
        if !following {
            return Ok(());
        }
        let goes_along = match new {
            Some(Successor::There(new)) if already || (!limited && !gone) => {
                if !already {
                    self.ask_to_follow(&mut tx, user_id, actor_id, new).await?;
                }
                true
            }
            Some(Successor::Here(_)) => here == Some(true),
            _ => false,
        };
        let left = Left::elsewhere(old);
        let opens = new.map(|new| self.opens(new));
        let request = if goes_along {
            self.end_follow(&mut tx, user_id, actor_id, &old.uri).await?;
            notice(user_id, &left, opens.as_ref(), true).inbox_only()
        } else if told {
            return Ok(());
        } else {
            sqlx::query("UPDATE federation_following SET told_moved_to = $3 WHERE user_id = $1 AND actor_uri = $2")
                .bind(user_id)
                .bind(&old.uri)
                .bind(to)
                .execute(&mut *tx)
                .await?;
            let request = notice(user_id, &left, opens.as_ref(), false);
            // Someone who hides the server reads nothing of the account anyway.
            if self.hides(&mut tx, user_id, &old.host).await? { request.inbox_only() } else { request }
        };
        let request = request.emojis(self.served_emojis(old.emojis.iter()));
        outbound::notify(&mut *tx, &request).await?;
        tx.commit().await?;
        Ok(())
    }

    async fn follows(&self, user_id: Uuid, actor_uri: &str) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $2)",
        )
        .bind(user_id)
        .bind(actor_uri)
        .fetch_one(&self.core.db)
        .await?)
    }

    pub(crate) fn opens(&self, successor: &Successor) -> Opens {
        Opens { shown: self.shown_address_of(successor), path: self.path_of(successor) }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_person_reads_the_new_server_in_its_own_alphabet() {
        let request = notice(
            Uuid::nil(),
            &Left::elsewhere(&RemoteActor::for_test("old.example")),
            Some(&Opens::elsewhere(&RemoteActor::for_test("xn--w8j2f.com"))),
            true,
        );
        assert_eq!(request.title.ja, "@bob@old.exampleさんが引っ越したよ");
        assert_eq!(request.body.ja, "フォローは @bob@ゆき.com に引きついだよ");
        assert_eq!(request.path, "/fediverse/@bob@xn--w8j2f.com", "a link has the name as it travels");
    }
}
