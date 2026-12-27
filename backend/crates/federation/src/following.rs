//! Following accounts on other servers (`federation_following`): finding
//! them by address, Follow and Undo, their server's answer, and blocks
//! either way.
//!
//! Only an account that federates follows out — never one
//! that is suspended (see `accounts`). A follow is `pending` until the
//! other server accepts it, then `accepted`: from then on that account's
//! public posts are taken (`inbox`) and reach the follower's following timeline
//! ([`crate::RemoteTimeline`]). A `Reject`, an Undo, a block either way, the
//! other account's `Delete` or this one leaving the fediverse ends it.
//! An account that moved (`movedTo`) is not followed any more: who looks at it is
//! led to the new one, if that one confirms it ([`Federation::successors`]).
//!
//! Limits per account: [`LOOKUPS_PER_MINUTE`] lookups (each may fetch from
//! another server), [`FOLLOW_CHANGES_PER_HOUR`] follows, unfollows and
//! blocks (each is a delivery), and `max_following` follows at a time.
use std::{collections::HashMap, time::Duration};

use axum::http::StatusCode;
use serde_json::Value;
use sqlx::{Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_media::remote::{self as remote_files, Kind};
use tokuly_proto::{
    common::{Image, PageInfo},
    federation::{
        RemoteAccount, RemoteAccountRef, RemoteEmoji, RemoteFollowRefusal, RemoteFollowState, RemoteProfileField,
    },
};
use tokuly_social::admission;

use crate::{
    Federation,
    accounts::follow_counts,
    delivery::{self, Outgoing},
    documents::{self, LocalActor},
    follow_requests::{self, hold_followers},
    inbox::Answer,
    instances::{Policy, covering_hosts},
    known_to, notes,
    remote::{ACTOR_COLUMNS, FetchError, RemoteActor, parse_address},
    successor::Successor,
    taken_back::{usable_id, was_taken_back},
};

const LOOKUPS_PER_MINUTE: u32 = 30;
const FOLLOW_CHANGES_PER_HOUR: u32 = 60;

/// How old what is kept of the account someone moved to may be when it does not name the old one: people name
/// it there just before they move.
const UNCONFIRMED_FRESH_FOR: Duration = Duration::from_secs(60);

/// The custom emoji of another server, their pictures served by this one.
pub(crate) fn emojis_view(core: &Core, emojis: &[notes::RemoteEmoji]) -> Vec<RemoteEmoji> {
    emojis
        .iter()
        .map(|emoji| RemoteEmoji {
            name: emoji.name.clone(),
            image: Some(Image { url: remote_files::proxy_url(core, Kind::Icon, &emoji.url), ..Default::default() })
                .into(),
            ..Default::default()
        })
        .collect()
}

/// Why `actor` cannot be followed now. `gone`: its server said just now that it is not there (any more).
fn refusal(actor: &RemoteActor, policy: Policy, gone: bool) -> RemoteFollowRefusal {
    if gone {
        RemoteFollowRefusal::REMOTE_FOLLOW_REFUSAL_ACCOUNT_GONE
    } else if actor.suspended_there_at.is_some() {
        RemoteFollowRefusal::REMOTE_FOLLOW_REFUSAL_ACCOUNT_SUSPENDED
    } else if policy.refuses_follows() {
        RemoteFollowRefusal::REMOTE_FOLLOW_REFUSAL_SERVER_LIMITED
    } else {
        RemoteFollowRefusal::REMOTE_FOLLOW_REFUSAL_UNSPECIFIED
    }
}

/// What is shown of an account its own server suspended or no longer has: who it is, so that a tie with it can be
/// ended. The emoji stay because its name is written with them.
fn only_named(actor: &RemoteActor) -> RemoteActor {
    let in_name = |emoji: &notes::RemoteEmoji| actor.display_name.contains(&format!(":{}:", emoji.name));
    RemoteActor {
        avatar_url: String::new(),
        header_url: String::new(),
        summary: String::new(),
        fields: Default::default(),
        emojis: sqlx::types::Json(actor.emojis.iter().filter(|emoji| in_name(emoji)).cloned().collect()),
        moved_at: None,
        moved_to: None,
        ..actor.clone()
    }
}

/// An account elsewhere as the owner of `user_id` sees it; `successor`: the account it moved to
/// ([`Federation::successors`]).
fn account_view(
    core: &Core,
    actor: &RemoteActor,
    successor: Option<RemoteAccountRef>,
    state: Option<&str>,
    blocked: bool,
    refusal: RemoteFollowRefusal,
) -> RemoteAccount {
    // From this server, once looked at: the other one never learns who looks.
    let picture = |url: &str, kind: Kind| {
        (!url.is_empty()).then(|| Image { url: remote_files::proxy_url(core, kind, url), ..Default::default() })
    };
    let hidden = matches!(
        refusal,
        RemoteFollowRefusal::REMOTE_FOLLOW_REFUSAL_ACCOUNT_SUSPENDED
            | RemoteFollowRefusal::REMOTE_FOLLOW_REFUSAL_ACCOUNT_GONE
    );
    let gone = refusal == RemoteFollowRefusal::REMOTE_FOLLOW_REFUSAL_ACCOUNT_GONE;
    let named = hidden.then(|| only_named(actor));
    let (actor, successor) = match &named {
        Some(named) => (named, None),
        None => (actor, successor),
    };
    RemoteAccount {
        id: actor.id.to_string(),
        avatar: picture(&actor.avatar_url, Kind::Icon).into(),
        header: picture(&actor.header_url, Kind::Image).into(),
        fields: actor
            .fields
            .iter()
            .map(|field| RemoteProfileField {
                name: field.name.clone(),
                value: field.value.clone(),
                ..Default::default()
            })
            .collect(),
        emojis: emojis_view(core, &actor.emojis),
        actor_url: actor.uri.clone(),
        address: actor.address(),
        display_name: actor.display_name.clone(),
        summary: actor.summary.clone(),
        // Of an account that is gone, so is its page.
        profile_url: if gone { String::new() } else { actor.profile_url.clone() },
        bot: actor.bot,
        follow_state: match state {
            Some("accepted") => RemoteFollowState::REMOTE_FOLLOW_STATE_FOLLOWING,
            Some(_) => RemoteFollowState::REMOTE_FOLLOW_STATE_PENDING,
            None => RemoteFollowState::REMOTE_FOLLOW_STATE_UNSPECIFIED,
        }
        .into(),
        blocked,
        follow_refusal: refusal.into(),
        moved: actor.moved_at.is_some(),
        moved_to: successor.into(),
        ..Default::default()
    }
}

pub(crate) fn not_found(e: FetchError) -> AppError {
    tracing::debug!(error = %e, "federation: remote account not had");
    match e {
        FetchError::Limited => AppError::rate_limited("RATE_LIMITED", "too many requests to that server just now"),
        _ => AppError::not_found("REMOTE_ACCOUNT_NOT_FOUND", "no such account on that server"),
    }
}

fn suspended_there() -> AppError {
    AppError::not_found("REMOTE_ACCOUNT_SUSPENDED", "its own server suspended the account")
}

/// An account elsewhere in a list of someone here, who blocked none of them.
#[derive(sqlx::FromRow)]
pub(crate) struct RemoteRow {
    /// The entry in the list (`row_id`: the account has an `id` of its own).
    #[sqlx(rename = "row_id")]
    pub id: Uuid,
    pub created_at: Time,
    /// How the caller follows it, if they do.
    state: Option<String>,
    #[sqlx(flatten)]
    actor: RemoteActor,
}

impl Federation {
    pub(crate) async fn require_federating(&self, user_id: Uuid) -> AppResult<LocalActor> {
        self.federating(user_id)
            .await?
            .ok_or_else(|| AppError::precondition("FEDERATION_OFF", "the account does not federate"))
    }

    async fn limit_follow_changes(&self, user_id: Uuid) -> AppResult<()> {
        self.core
            .cache
            .rate_limit(&format!("federation:follows:{user_id}"), FOLLOW_CHANGES_PER_HOUR, Duration::from_secs(3600))
            .await
    }

    /// Where the owner of `user_id` stands with `actor` (`gone`: see [`refusal`]).
    async fn view(&self, user_id: Uuid, actor: &RemoteActor, gone: bool) -> AppResult<RemoteAccount> {
        let (state, blocked, hidden): (Option<String>, bool, bool) = sqlx::query_as(
            "SELECT (SELECT state FROM federation_following WHERE user_id = $1 AND actor_uri = $2),
                    EXISTS (SELECT 1 FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = $2),
                    EXISTS (SELECT 1 FROM federation_hidden_hosts WHERE user_id = $1 AND host = ANY($3))",
        )
        .bind(user_id)
        .bind(&actor.uri)
        .bind(covering_hosts(&actor.host))
        .fetch_one(&self.core.db)
        .await?;
        let successors = self.successors([actor]).await?;
        let refusal = refusal(actor, self.policy_of(&actor.host).await?, gone);
        let view =
            account_view(&self.core, actor, successors.get(&actor.uri).cloned(), state.as_deref(), blocked, refusal);
        Ok(RemoteAccount { server_hidden: hidden, ..view })
    }

    /// The accounts those of `actors` that moved lead people to, by the actor of the old one: known here, naming the
    /// old one as itself ([`RemoteActor::confirms`]) and not suspended, nor its server.
    async fn successors<'a>(
        &self,
        actors: impl IntoIterator<Item = &'a RemoteActor>,
    ) -> AppResult<HashMap<String, RemoteAccountRef>> {
        let moved: Vec<&RemoteActor> = actors.into_iter().filter(|actor| actor.moved_to.is_some()).collect();
        if moved.is_empty() {
            return Ok(HashMap::new());
        }
        let known: Vec<RemoteActor> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {ACTOR_COLUMNS} FROM federation_remote_actors WHERE uri = ANY($1) AND suspended_at IS NULL
             AND suspended_there_at IS NULL"
        )))
        .bind(moved.iter().filter_map(|actor| actor.moved_to.as_deref()).collect::<Vec<_>>())
        .fetch_all(&self.core.db)
        .await?;
        let suspended: Vec<String> =
            sqlx::query_scalar("SELECT host FROM federation_instances WHERE policy = 'suspend' AND host = ANY($1)")
                .bind(known.iter().flat_map(|actor| covering_hosts(&actor.host)).collect::<Vec<_>>())
                .fetch_all(&self.core.db)
                .await?;
        let reachable = |actor: &RemoteActor| !covering_hosts(&actor.host).iter().any(|host| suspended.contains(host));
        let mut found = HashMap::new();
        for old in moved {
            let Some(to) = &old.moved_to else { continue };
            let successor = if self.urls.actor_id(to).is_some() {
                // One of this server's, which says itself whether it is the old one.
                let here = self.successor_at(to, false, None).await.ok();
                here.filter(|here| here.fit_for(&old.uri, to).is_ok())
            } else {
                let there = known.iter().find(|there| there.confirms(old) && reachable(there));
                there.map(|there| Successor::There(Box::new(there.clone())))
            };
            if let Some(successor) = successor {
                found.insert(old.uri.clone(), self.successor_ref(&successor));
            }
        }
        Ok(found)
    }

    /// Has the account `actor` says it moved to known here, so [`Self::successors`] can tell whether it confirms
    /// that. One that cannot be had is not led to.
    async fn get_to_know_successor(&self, actor: &RemoteActor, requester: Option<&str>) {
        let Some(to) = actor.moved_to.as_ref().filter(|to| self.urls.actor_id(to).is_none()) else { return };
        let had = match self.actor_at(to, requester).await {
            Ok(known) if !known.confirms(actor) && known.fetched_at < chrono::Utc::now() - UNCONFIRMED_FRESH_FOR => {
                self.actor_now(to, requester).await.map(|_| ())
            }
            known => known.map(|_| ()),
        };
        if let Err(error) = had {
            tracing::debug!(%error, "federation: the account one moved to not had");
        }
    }

    /// `actor` as it stands now. What is kept may be a day old, and nobody need have told that a suspension ended: the
    /// server of an account that counts as suspended is asked.
    async fn standing_now(&self, actor: RemoteActor, requester: Option<&str>) -> Result<RemoteActor, FetchError> {
        if actor.suspended_there_at.is_none() {
            return Ok(actor);
        }
        match self.actor_now(&actor.uri, requester).await {
            Ok((now, _)) => Ok(now),
            Err(error @ (FetchError::Limited | FetchError::Gone)) => Err(error),
            Err(_) => Ok(actor),
        }
    }

    /// The account at an address or actor URL as it is kept here, if `user_id` follows it, is followed by it (or
    /// asked to be) or blocked it, and staff did not suspend it or its server.
    async fn tied_to(&self, user_id: Uuid, address: &str) -> AppResult<Option<RemoteActor>> {
        let (uri, name, host) = match (self.check_remote_url(address), parse_address(address)) {
            (Ok(url), _) => (url.to_string(), String::new(), String::new()),
            (_, Some((name, host))) => (String::new(), name, host),
            _ => return Ok(None),
        };
        let tied: Option<RemoteActor> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {columns} FROM federation_remote_actors a
             WHERE (a.uri = $2 OR (a.host = $4 AND lower(a.username) = lower($3)))
               AND (EXISTS (SELECT 1 FROM federation_following f WHERE f.user_id = $1 AND f.actor_uri = a.uri)
                 OR EXISTS (SELECT 1 FROM federation_followers f WHERE f.user_id = $1 AND f.actor_uri = a.uri)
                 OR EXISTS (SELECT 1 FROM federation_follow_requests r WHERE r.user_id = $1 AND r.actor_uri = a.uri)
                 OR EXISTS (SELECT 1 FROM federation_blocked_actors b WHERE b.user_id = $1 AND b.actor_uri = a.uri))
             ORDER BY a.fetched_at DESC LIMIT 1",
            columns = crate::remote::prefixed_actor_columns("a"),
        )))
        .bind(user_id)
        .bind(uri)
        .bind(name)
        .bind(host)
        .fetch_optional(&self.core.db)
        .await?;
        match tied {
            Some(actor) if !self.closed_by_staff(&actor.uri).await? => Ok(Some(actor)),
            _ => Ok(None),
        }
    }

    /// `LookUpRemoteAccount`: the account at an address or actor URL.
    pub(crate) async fn look_up(
        &self,
        user_id: Uuid,
        address: &str,
        requester: Option<&str>,
    ) -> AppResult<RemoteAccount> {
        self.require_federating(user_id).await?;
        self.core
            .cache
            .rate_limit(&format!("federation:lookups:{user_id}"), LOOKUPS_PER_MINUTE, Duration::from_secs(60))
            .await?;
        let address = address.trim();
        let tied = self.tied_to(user_id, address).await?;
        let found = if let Some(tied) = &tied {
            self.actor_at(&tied.uri, requester).await
        } else if address.starts_with("https://") || address.starts_with("http://") {
            self.actor_at(address, requester).await
        } else {
            let (name, host) = parse_address(address)
                .ok_or_else(|| AppError::invalid("INVALID_ADDRESS", "an address looks like @name@host"))?;
            ensure!(!self.urls.is_host(&host), invalid, "INVALID_ADDRESS", "that is an account of this server");
            self.actor_by_address(&name, &host, requester).await
        };
        let found = match found {
            Ok(actor) => self.standing_now(actor, requester).await,
            failed => failed,
        };
        let (actor, gone) = match (found, tied) {
            (Ok(actor), None) if actor.suspended_there_at.is_some() => return Err(suspended_there()),
            (Ok(actor), _) => (actor, false),
            // Its server does not say who it is now: the tie is with who it was.
            (Err(error), Some(tied)) => (tied, error == FetchError::Gone),
            (Err(error), None) => return Err(not_found(error)),
        };
        if !gone && actor.suspended_there_at.is_none() {
            self.get_to_know_successor(&actor, requester).await;
        }
        self.view(user_id, &actor, gone).await
    }

    /// `FollowRemoteAccount`: asks the account's server to let `user_id` follow it.
    pub(crate) async fn follow_remote(
        &self,
        user_id: Uuid,
        actor_url: &str,
        requester: Option<&str>,
    ) -> AppResult<RemoteAccount> {
        let me = self.require_federating(user_id).await?;
        // Other servers drop what an account that moved asks of them.
        ensure!(me.moved.is_none(), precondition, "ACCOUNT_MOVED", "the account moved to another one");
        self.limit_follow_changes(user_id).await?;
        let actor = self.actor_at(actor_url, requester).await.map_err(not_found)?;
        let mut actor = self.standing_now(actor, requester).await.map_err(not_found)?;
        if actor.suspended_there_at.is_some() {
            return Err(suspended_there());
        }
        // What is kept may be a day old: it may have come back.
        if actor.moved_at.is_some()
            && let Ok((now, _)) = self.actor_now(actor_url, requester).await
        {
            actor = now;
        }
        ensure!(
            !self.policy_of(&actor.host).await?.refuses_follows(),
            precondition,
            "REMOTE_SERVER_LIMITED",
            "this server does not take new follows of that server's accounts"
        );
        let mut tx = self.core.db.begin().await?;
        Self::lock_following(&mut tx, user_id).await?;
        let (blocked, already): (bool, bool) = sqlx::query_as(
            "SELECT EXISTS (SELECT 1 FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = $2)
                 OR EXISTS (SELECT 1 FROM federation_blocked_by WHERE user_id = $1 AND actor_uri = $2),
                    EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $2)",
        )
        .bind(user_id)
        .bind(&actor.uri)
        .fetch_one(&mut *tx)
        .await?;
        let counts = follow_counts(&mut *tx, user_id).await?;
        ensure!(!blocked, precondition, "REMOTE_ACCOUNT_BLOCKED", "one of you blocked the other");
        if !already {
            ensure!(
                actor.moved_at.is_none(),
                precondition,
                "REMOTE_ACCOUNT_MOVED",
                "the account moved to another one and is no longer used"
            );
            ensure!(
                counts.following + counts.following_pending < self.cfg.max_following,
                precondition,
                "FOLLOWING_LIMIT_REACHED",
                "you follow as many accounts on other servers as you may"
            );
            self.ask_to_follow(&mut tx, user_id, me.actor_id, &actor).await?;
            tx.commit().await?;
        }
        self.view(user_id, &actor, false).await
    }

    /// Follows of one account are counted and stored one at a time.
    pub(crate) async fn lock_following(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('federation-following:' || $1::text, 0))")
            .bind(user_id)
            .execute(&mut **tx)
            .await?;
        Ok(())
    }

    /// Records the follow of `actor`, pending, and sends its server the `Follow`.
    pub(crate) async fn ask_to_follow(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        actor_id: Uuid,
        actor: &RemoteActor,
    ) -> AppResult<()> {
        let follow_id = documents::new_follow_id(&self.urls, actor_id);
        sqlx::query("INSERT INTO federation_following (user_id, actor_uri, follow_id) VALUES ($1, $2, $3)")
            .bind(user_id)
            .bind(&actor.uri)
            .bind(&follow_id)
            .execute(&mut **tx)
            .await?;
        let follow = documents::follow_out(&self.urls, actor_id, &follow_id, &actor.uri);
        delivery::queue(
            tx,
            &Outgoing { user_id, kind: "follow", activity: &follow, note: None },
            std::slice::from_ref(&actor.inbox),
        )
        .await
    }

    /// `UnfollowRemoteAccount`.
    pub(crate) async fn unfollow_remote(&self, user_id: Uuid, actor_url: &str) -> AppResult<()> {
        self.limit_follow_changes(user_id).await?;
        let mut tx = self.core.db.begin().await?;
        let actor_id: Option<Uuid> = sqlx::query_scalar("SELECT actor_id FROM federation_accounts WHERE user_id = $1")
            .bind(user_id)
            .fetch_optional(&mut *tx)
            .await?;
        let Some(actor_id) = actor_id else { return Ok(()) };
        self.end_follow(&mut tx, user_id, actor_id, actor_url).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Ends the follow of `actor_uri` by `user_id`, if there is one: the
    /// posts leave the following timeline, and its server is told (`Undo`).
    pub(crate) async fn end_follow(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        actor_id: Uuid,
        actor_uri: &str,
    ) -> AppResult<()> {
        let ended: Option<(String, String)> = sqlx::query_as(
            "DELETE FROM federation_following f USING federation_remote_actors a
             WHERE a.uri = f.actor_uri AND f.user_id = $1 AND f.actor_uri = $2
             RETURNING f.follow_id, a.inbox",
        )
        .bind(user_id)
        .bind(actor_uri)
        .fetch_optional(&mut **tx)
        .await?;
        let Some((follow_id, inbox)) = ended else { return Ok(()) };
        self.timeline().remove_reader(tx, user_id, Some(actor_uri)).await?;
        let undo = documents::undo_follow(&self.urls, actor_id, &follow_id, actor_uri, new_id());
        delivery::queue(tx, &Outgoing { user_id, kind: "undo_follow", activity: &undo, note: None }, &[inbox]).await
    }

    /// Ends every follow of `user_id` (the account leaves the fediverse).
    pub(crate) async fn unfollow_all(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        actor_id: Uuid,
    ) -> AppResult<()> {
        let ended: Vec<(String, String, String)> = sqlx::query_as(
            "DELETE FROM federation_following f USING federation_remote_actors a
             WHERE a.uri = f.actor_uri AND f.user_id = $1
             RETURNING f.follow_id, f.actor_uri, a.inbox",
        )
        .bind(user_id)
        .fetch_all(&mut **tx)
        .await?;
        let undone: Vec<(serde_json::Value, String)> = ended
            .into_iter()
            .map(|(follow_id, actor_uri, inbox)| {
                (documents::undo_follow(&self.urls, actor_id, &follow_id, &actor_uri, new_id()), inbox)
            })
            .collect();
        self.timeline().remove_reader(tx, user_id, None).await?;
        delivery::queue_each(tx, user_id, "undo_follow", &undone).await
    }

    /// `BlockRemoteAccount`: neither follows the other any more (its server
    /// is told), its follows are refused and its posts no longer arrive.
    pub(crate) async fn block_remote(&self, user_id: Uuid, actor_url: &str) -> AppResult<()> {
        let url = self
            .check_remote_url(actor_url)
            .map_err(|_| AppError::not_found("REMOTE_ACCOUNT_NOT_FOUND", "no such account on that server"))?;
        let actor_uri = url.as_str();
        self.limit_follow_changes(user_id).await?;
        let mut tx = self.core.db.begin().await?;
        self.block_in(&mut tx, user_id, actor_uri).await?;
        tx.commit().await?;
        admission::elsewhere_changed(&self.core, user_id).await;
        Ok(())
    }

    /// The block itself: neither follows the other any more.
    pub(crate) async fn block_in(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        actor_uri: &str,
    ) -> AppResult<()> {
        hold_followers(tx, user_id).await?;
        sqlx::query(
            "INSERT INTO federation_blocked_actors (user_id, actor_uri) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        )
        .bind(user_id)
        .bind(actor_uri)
        .execute(&mut **tx)
        .await?;
        let actor_id: Option<Uuid> = sqlx::query_scalar("SELECT actor_id FROM federation_accounts WHERE user_id = $1")
            .bind(user_id)
            .fetch_optional(&mut **tx)
            .await?;
        if let Some(actor_id) = actor_id {
            self.end_follow(tx, user_id, actor_id, actor_uri).await?;
            if let Some(ended) = follow_requests::end(tx, user_id, actor_uri, None).await? {
                let inbox: String = sqlx::query_scalar("SELECT inbox FROM federation_remote_actors WHERE uri = $1")
                    .bind(actor_uri)
                    .fetch_one(&mut **tx)
                    .await?;
                let reject = documents::answer(&self.urls, "Reject", actor_id, &ended.follow_id, actor_uri, new_id());
                delivery::queue(tx, &Outgoing { user_id, kind: "reject", activity: &reject, note: None }, &[inbox])
                    .await?;
            }
        }
        Ok(())
    }

    /// `UnblockRemoteAccount`.
    pub(crate) async fn unblock_remote(&self, user_id: Uuid, actor_url: &str) -> AppResult<()> {
        self.limit_follow_changes(user_id).await?;
        let actor_uri =
            self.check_remote_url(actor_url).map(|url| url.to_string()).unwrap_or_else(|_| actor_url.to_owned());
        sqlx::query("DELETE FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = $2")
            .bind(user_id)
            .bind(actor_uri)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }

    /// `ListRemoteFollowing`, newest first.
    pub(crate) async fn list_following(&self, user_id: Uuid, page: &Page) -> AppResult<(Vec<RemoteAccount>, PageInfo)> {
        let before: Option<Uuid> = page.decode()?;
        let mut rows: Vec<RemoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT f.id AS row_id, f.created_at, f.state, {columns}
             FROM federation_following f JOIN federation_remote_actors a ON a.uri = f.actor_uri
             WHERE f.user_id = $1 AND ($2::uuid IS NULL OR f.id < $2)
             ORDER BY f.id DESC LIMIT $3",
            columns = crate::remote::prefixed_actor_columns("a"),
        )))
        .bind(user_id)
        .bind(before)
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |row| row.id);
        Ok((self.views(&rows).await?, info))
    }

    /// The accounts of a list as its owner sees them.
    pub(crate) async fn views(&self, rows: &[RemoteRow]) -> AppResult<Vec<RemoteAccount>> {
        let successors = self.successors(rows.iter().map(|row| &row.actor)).await?;
        let policies = self.policies_of(rows.iter().map(|row| row.actor.host.as_str())).await?;
        let accounts = rows.iter().map(|row| {
            let successor = successors.get(&row.actor.uri).cloned();
            // A blocked account is followed by nobody who blocked it.
            let policy = policies.get(&row.actor.host).copied().unwrap_or(Policy::None);
            let refusal = refusal(&row.actor, policy, false);
            account_view(&self.core, &row.actor, successor, row.state.as_deref(), false, refusal)
        });
        Ok(accounts.collect())
    }

    /// `Accept` or `Reject` (`accepted`) of a Follow sent from here.
    pub(crate) async fn follow_answered(
        &self,
        signer: &RemoteActor,
        activity: &Value,
        accepted: bool,
    ) -> AppResult<Answer> {
        let object = &activity["object"];
        let follow_id = object.as_str().or_else(|| object["id"].as_str()).unwrap_or_default();
        let mut tx = self.core.db.begin().await?;
        // Only the account that was asked answers.
        let user_id: Option<Uuid> = if accepted {
            sqlx::query_scalar(
                "UPDATE federation_following SET state = 'accepted', accepted_at = COALESCE(accepted_at, now())
                 WHERE follow_id = $1 AND actor_uri = $2 RETURNING user_id",
            )
        } else {
            sqlx::query_scalar(
                "DELETE FROM federation_following WHERE follow_id = $1 AND actor_uri = $2 RETURNING user_id",
            )
        }
        .bind(follow_id)
        .bind(&signer.uri)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(user_id) = user_id else { return Ok((StatusCode::ACCEPTED, "ignored")) };
        if accepted {
            // Someone who hides the server follows its accounts without reading them.
            if !self.hides(&mut tx, user_id, &signer.host).await? {
                let author = self.actor_kept(&mut tx, &signer.uri).await?.author();
                self.timeline().add_reader(&mut tx, user_id, &author).await?;
            }
        } else {
            self.timeline().remove_reader(&mut tx, user_id, Some(&signer.uri)).await?;
        }
        tx.commit().await?;
        Ok((StatusCode::ACCEPTED, if accepted { "accepted" } else { "rejected" }))
    }

    /// `Block` of an account here (`blocked`), or its `Undo`: while it
    /// stands, neither follows the other. `block_id`: the `Block` itself. One that was taken back already ended the
    /// follows there all the same, and that is all it does here.
    pub(crate) async fn blocked_by(
        &self,
        signer: &RemoteActor,
        target: Option<&str>,
        block_id: Option<&str>,
        blocked: bool,
    ) -> AppResult<Answer> {
        let actor_id = target.and_then(|target| self.urls.actor_id(target));
        let Some(user_id) = (match actor_id {
            Some(actor_id) => self.account_of_actor(actor_id).await?,
            None => None,
        }) else {
            return Ok((StatusCode::ACCEPTED, "ignored"));
        };
        let mut tx = self.core.db.begin().await?;
        let block_id = usable_id(block_id);
        let over = match block_id {
            Some(id) => was_taken_back(&mut tx, &signer.uri, id).await?,
            None => false,
        };
        hold_followers(&mut tx, user_id).await?;
        let mut asked = false;
        if blocked {
            if !over {
                sqlx::query(
                    "INSERT INTO federation_blocked_by (user_id, actor_uri, activity_id) VALUES ($1, $2, $3)
                     ON CONFLICT (user_id, actor_uri) DO UPDATE SET activity_id = EXCLUDED.activity_id",
                )
                .bind(user_id)
                .bind(&signer.uri)
                .bind(block_id)
                .execute(&mut *tx)
                .await?;
            }
            // It read the actor to block it.
            known_to::heard_from(&mut tx, user_id, signer).await?;
            // They no longer take anything from here; nothing to tell them.
            sqlx::query("DELETE FROM federation_following WHERE user_id = $1 AND actor_uri = $2")
                .bind(user_id)
                .bind(&signer.uri)
                .execute(&mut *tx)
                .await?;
            asked = follow_requests::end(&mut tx, user_id, &signer.uri, None).await?.is_some_and(|ended| ended.asked);
            self.timeline().remove_reader(&mut tx, user_id, Some(&signer.uri)).await?;
        } else {
            sqlx::query("DELETE FROM federation_blocked_by WHERE user_id = $1 AND actor_uri = $2")
                .bind(user_id)
                .bind(&signer.uri)
                .execute(&mut *tx)
                .await?;
            if let Some(id) = block_id {
                self.remember_taken_back(&mut tx, signer, id).await?;
            }
        }
        tx.commit().await?;
        if asked {
            admission::elsewhere_changed(&self.core, user_id).await;
        }
        Ok((StatusCode::ACCEPTED, if blocked { "blocked" } else { "unblocked" }))
    }
}
