//! An account here that moves to another one (FEP-7628's push mode, as Mastodon and Misskey do it).
//!
//! Its owner names the new account and confirms with their password. That one must name this one as its own
//! (`alsoKnownAs`), read from its server at that moment, so that nobody sends their followers to someone who did not
//! ask for them. Then the account says where it went (`movedTo`, with an `Update` to every server it is known to,
//! [`Audience::KnownTo`]), which every domain reads in one place (`tokuly_identity::moves`), and the job [`SendMove`]
//! does the rest:
//!
//! 1. It asks the new account again. What no longer confirms the move, or a suspension meanwhile, takes the move back;
//!    a server that does not answer is asked for [`ASK_FOR`].
//! 2. The `Move` goes to the followers' servers, each of which has its people follow the new account. A delivery that
//!    is tried again later asks once more ([`crate::delivery`]).
//! 3. The followers here go along ([`CarryFollowers`]), a page at a time, as a receiving server would have them: by the
//!    rules of any follow, the old one ended after the new one began. Where the new one is refused (a block, no
//!    federation) the old follow stays and the person is told with a push.
//!
//! Undone or taken back, it says `movedTo` no more, to the same servers and in the transaction that ends the move. What
//! they were last told is kept (`federation_accounts.told_moved_to`), so an end nobody could be told of is told later
//! ([`crate::standing`]).
//!
//! Undone, the account is as before but for the followers that went along; the next move waits for the operator's
//! `move_cooldown_days` from the last one either way.
use std::time::Duration;

use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_identity::moves::{self, Move, MoveTarget};
use tokuly_proto::federation::{MoveSettings, RemoteAccountRef};

use crate::{
    Federation,
    accounts::digest_of,
    delivery::{self, Audience, Outgoing},
    documents::{self, LocalActor, MovedTo},
    handover,
    moving::{Left, notice},
    remote::FetchError,
    successor::{Successor, Unfit},
};

/// Moves one account may try per day, and accounts it may look at for one.
const MOVES_PER_DAY: u32 = 10;
const CHECKS_PER_HOUR: u32 = 30;
const UNDONE_PER_DAY: u32 = 10;
/// How long the new account's server is asked whether it still confirms the move, and how often.
const ASK_FOR: chrono::Duration = chrono::Duration::days(1);
const ASK_AGAIN: chrono::Duration = chrono::Duration::minutes(5);
/// Followers here taken along by one run.
const PAGE: i64 = 100;

/// Tells the followers' servers of a move, and begins with the followers here.
pub(crate) struct SendMove;

impl Kind for SendMove {
    type Payload = MoveJob;
    const KIND: JobKind = JobKind::worker("federation.send_move");

    fn key(job: &MoveJob) -> Option<String> {
        Some(job.user_id.to_string())
    }
}

/// Takes a page of the followers here along.
pub(crate) struct CarryFollowers;

impl Kind for CarryFollowers {
    type Payload = MoveJob;
    const KIND: JobKind = JobKind::worker("federation.carry_followers");

    fn key(job: &MoveJob) -> Option<String> {
        Some(job.user_id.to_string())
    }
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub(crate) struct MoveJob {
    pub user_id: Uuid,
    /// Which move of the account (`account_moves.id`).
    pub move_id: Uuid,
}

/// The owner's inbox: the move did not happen after all.
fn taken_back(user_id: Uuid, moved: &Move) -> NotificationRequest {
    let shown = crate::remote::parse_address(&moved.target_address)
        .map_or_else(|| moved.target_address.clone(), |(name, host)| crate::remote::shown_address(&name, &host));
    NotificationRequest::new(
        user_id,
        "federation.move_failed",
        Localized::new("引っ越しできなかったよ", "Your account could not move"),
        Localized::new(
            format!("{shown} がこのアカウントを確認できなかったから、引っ越しを取り消したよ"),
            format!("{shown} no longer confirmed your account, so the move was taken back"),
        ),
        tokuly_core::pages::SETTINGS_MOVE,
    )
    .collapse(format!("federation.move_failed:{}", moved.id))
}

impl Federation {
    fn move_cooldown(&self) -> chrono::Duration {
        chrono::Duration::days(i64::from(self.cfg.move_cooldown_days))
    }

    /// `GetMoveSettings`, and the answer of every change.
    pub(crate) async fn move_settings(&self, user_id: Uuid) -> AppResult<MoveSettings> {
        let settings = self.settings(user_id).await?;
        let last = moves::last_move(&self.core.db, user_id).await?;
        let next = last.as_ref().map(|last| last.moved_at + self.move_cooldown()).filter(|next| *next > now());
        let (moved_to, moved_at) = match last.filter(Move::stands) {
            Some(moved) => {
                let to = moves::moved_account(&self.core, &moved).await?;
                let to = RemoteAccountRef {
                    actor_url: to.actor_url,
                    address: to.address,
                    handle: to.handle,
                    ..Default::default()
                };
                (Some(to), Some(moved.moved_at))
            }
            None => (None, None),
        };
        Ok(MoveSettings {
            enabled: settings.enabled,
            address: settings.address,
            aliases: self.alias_views(user_id).await?,
            max_aliases: self.cfg.max_aliases as i32,
            moved_to: moved_to.into(),
            moved_at: opt_ts(moved_at),
            next_move_at: opt_ts(next),
            cooldown_days: self.cfg.move_cooldown_days as i32,
            ..Default::default()
        })
    }

    /// The account `typed` names, if `me` can move there now.
    async fn move_target(&self, me: &LocalActor, typed: &str, requester: Option<&str>) -> AppResult<Successor> {
        let last = moves::last_move(&self.core.db, me.id).await?;
        if last.is_some_and(|last| last.moved_at + self.move_cooldown() > now()) {
            return Err(too_soon());
        }
        let target = self.successor_named(typed, requester).await?;
        target.fit_for(&self.urls.actor(me.actor_id), &self.uri_of(&target))?;
        Ok(target)
    }

    /// `CheckMoveTarget`.
    pub(crate) async fn check_target(
        &self,
        user_id: Uuid,
        typed: &str,
        requester: Option<&str>,
    ) -> AppResult<Successor> {
        let me = self.require_federating(user_id).await?;
        self.core
            .cache
            .rate_limit(&format!("federation:move-checks:{user_id}"), CHECKS_PER_HOUR, Duration::from_secs(3600))
            .await?;
        self.move_target(&me, typed, requester).await
    }

    /// `MoveAccount`: the account says from now on that it moved, and its followers are told once the new one
    /// confirmed it again.
    pub(crate) async fn move_away(
        &self,
        user_id: Uuid,
        typed: &str,
        password: &str,
        requester: Option<&str>,
    ) -> AppResult<Successor> {
        let me = self.require_federating(user_id).await?;
        self.core
            .cache
            .rate_limit(&format!("federation:moves:{user_id}"), MOVES_PER_DAY, Duration::from_secs(24 * 3600))
            .await?;
        self.identity.confirm_owner(user_id, password).await?;
        let target = self.move_target(&me, typed, requester).await?;
        let to = MoveTarget { uri: self.uri_of(&target), address: self.address_of(&target), user_id: target.user_id() };
        let (mut tx, me) = self.lives_at(user_id, Some(MovedTo { uri: to.uri.clone(), at: now() })).await?;
        let Some((me, person)) = me else { return Err(federates_not()) };
        // Of two requests at once one is too soon.
        let moved = moves::record(&mut tx, user_id, &to, self.move_cooldown()).await?.ok_or_else(too_soon)?;
        if !self.tell_where(&mut tx, &me, person).await? {
            return Err(federates_not());
        }
        sqlx::query("UPDATE federation_accounts SET carried_to = NULL WHERE user_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        let job = MoveJob { user_id, move_id: moved.id };
        jobs::enqueue(&mut tx, SendMove, &job, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(target)
    }

    /// The account's row, locked, and the actor as it reads once the account lives at `moved` (`None`: here), if it
    /// federates. The caller changes where it lives and tells of it ([`Self::tell_where`]) in this one transaction:
    /// apart, the `Update` before would be sent no more and this one not be owed yet, and the hourly pass lets go of
    /// a server nothing is owed to ([`handover`]).
    async fn lives_at(
        &self,
        user_id: Uuid,
        moved: Option<MovedTo>,
    ) -> AppResult<(Transaction<'static, Postgres>, Option<(LocalActor, serde_json::Value)>)> {
        loop {
            let me = match self.federating(user_id).await? {
                Some(me) => {
                    let me = LocalActor { moved: moved.clone(), ..me };
                    let person = self.actor_document(&me).await?;
                    Some((me, person))
                }
                None => None,
            };
            let mut tx = self.core.db.begin().await?;
            let key = handover::lock(&mut tx, user_id).await?;
            // With a key replaced since, its `Update` would not be sent.
            if me.as_ref().is_none_or(|(me, _)| key.as_ref() == Some(&me.public_key_pem)) {
                return Ok((tx, me));
            }
        }
    }

    /// Tells every server the account is known to where it lives now, as `me` and its document `person` say
    /// ([`Self::lives_at`]). Not only the followers' servers: whoever had only followers that went along has none left,
    /// and would show the account as moved for ever. False: the account does not federate any more, or is suspended,
    /// and nobody is told; [`Federation::sync_standing`] does when it is back.
    async fn tell_where(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        me: &LocalActor,
        person: serde_json::Value,
    ) -> AppResult<bool> {
        let federates = sqlx::query(
            "UPDATE federation_accounts SET announced = $2, told_moved_to = $3
             WHERE user_id = $1 AND enabled AND NOT told_suspended",
        )
        .bind(me.id)
        .bind(digest_of(&person))
        .bind(me.moved_to())
        .execute(&mut **tx)
        .await?;
        if federates.rows_affected() == 0 {
            return Ok(false);
        }
        let update = documents::update_actor(&self.urls, me.actor_id, person, new_id());
        handover::tell_everyone(tx, me.id, &update).await?;
        Ok(true)
    }

    /// `UndoAccountMove`. Whether the account had moved. Also for one that federates no longer.
    pub(crate) async fn undo_move(&self, user_id: Uuid, password: &str) -> AppResult<bool> {
        self.core
            .cache
            .rate_limit(&format!("federation:undo-move:{user_id}"), UNDONE_PER_DAY, Duration::from_secs(24 * 3600))
            .await?;
        self.identity.confirm_owner(user_id, password).await?;
        let (mut tx, me) = self.lives_at(user_id, None).await?;
        let undone = moves::undo(&mut tx, user_id).await?;
        if let Some((me, person)) = me.filter(|_| undone) {
            self.tell_where(&mut tx, &me, person).await?;
        }
        tx.commit().await?;
        Ok(undone)
    }

    /// The body of the `federation.send_move` job. Run again: the `Move` has one ID, and an inbox gets it once.
    pub async fn send_move(&self, user_id: Uuid, move_id: Uuid) -> AppResult<()> {
        let Some(moved) = moves::moved_to(&self.core.db, user_id).await?.filter(|moved| moved.id == move_id) else {
            return Ok(()); // undone, or moved again
        };
        let me = self.federating(user_id).await?;
        let confirmed = match &me {
            // Suspended here, or no longer federating.
            None => Err(()),
            Some(me) => match self.successor_at(&moved.target_uri, true, None).await {
                Ok(target) => {
                    let actor = self.urls.actor(me.actor_id);
                    target.fit_for(&actor, &moved.target_uri).map_err(|unfit: Unfit| {
                        tracing::info!(%user_id, ?unfit, "a move is taken back");
                    })
                }
                Err(FetchError::Failed(_) | FetchError::Limited) if now() < moved.moved_at + ASK_FOR => {
                    let mut tx = self.core.db.begin().await?;
                    let later = EnqueueOptions { run_at: Some(now() + ASK_AGAIN) };
                    jobs::enqueue(&mut tx, SendMove, &MoveJob { user_id, move_id }, later).await?;
                    tx.commit().await?;
                    return Ok(());
                }
                Err(_) => Err(()),
            },
        };
        let (Some(me), Ok(())) = (me, confirmed) else {
            let (mut tx, me) = self.lives_at(user_id, None).await?;
            if moves::take_back(&mut tx, user_id, move_id).await? {
                if let Some((me, person)) = me {
                    self.tell_where(&mut tx, &me, person).await?;
                }
                outbound::notify(&mut *tx, &taken_back(user_id, &moved)).await?;
            }
            tx.commit().await?;
            return Ok(());
        };
        let mut tx = self.core.db.begin().await?;
        if !moves::stands_locked(&mut tx, user_id, move_id).await? {
            return Ok(());
        }
        let activity = documents::move_actor(&self.urls, me.actor_id, &moved.target_uri, move_id);
        let inboxes = delivery::inboxes(&mut tx, user_id, Audience::Followers).await?;
        let out = Outgoing { user_id, kind: "move", activity: &activity, note: None };
        delivery::queue(&mut tx, &out, &inboxes).await?;
        jobs::enqueue(&mut tx, CarryFollowers, &MoveJob { user_id, move_id }, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Whether a `Move` to `target` of the account may still be sent: asked for every attempt at every inbox.
    pub(crate) async fn move_still_stands(&self, me: &LocalActor, target: &str) -> AppResult<bool> {
        if me.moved.as_ref().is_none_or(|moved| moved.uri != target) {
            return Ok(false);
        }
        Ok(match self.successor_at(target, false, None).await {
            Ok(successor) => successor.fit_for(&self.urls.actor(me.actor_id), target).is_ok(),
            // Its server does not answer just now. It confirmed the move, and whoever gets this asks it too.
            Err(FetchError::Failed(_) | FetchError::Limited) => true,
            Err(_) => false,
        })
    }

    /// The body of the `federation.carry_followers` job: one page of the followers here. Run again: who went along
    /// no longer follows the old account, and who could not is told under the same key.
    pub async fn carry_followers(&self, user_id: Uuid, move_id: Uuid) -> AppResult<()> {
        let Some(moved) = moves::moved_to(&self.core.db, user_id).await?.filter(|moved| moved.id == move_id) else {
            return Ok(());
        };
        let Some(me) = self.presented(user_id).await? else { return Ok(()) };
        let target = match self.successor_at(&moved.target_uri, false, None).await {
            Ok(target) if target.fit_for(&self.urls.actor(me.actor_id), &moved.target_uri).is_ok() => Some(target),
            Err(error @ (FetchError::Failed(_) | FetchError::Limited)) => {
                return Err(AppError::internal(anyhow::anyhow!("the account moved to: {error}")));
            }
            // It confirmed the move a moment ago and no longer does: nobody is led there.
            _ => None,
        };
        let Some(target) = target else { return Ok(()) };
        let after: Option<Uuid> = sqlx::query_scalar("SELECT carried_to FROM federation_accounts WHERE user_id = $1")
            .bind(user_id)
            .fetch_optional(&self.core.db)
            .await?
            .flatten();
        if after.is_none() {
            for blocker in self.people().blockers(user_id).await? {
                self.block_successor(blocker, &target).await?;
            }
        }
        let limited = self.takes_no_follows(&target).await?;
        let left = Left {
            key: me.actor_id,
            name: me.display_name.clone(),
            opens: self.opens(&Successor::Here(Box::new(me.clone()))),
            actor_url: self.urls.actor(me.actor_id),
            address: self.urls.address(&me.handle),
        };
        let page = self.people().followers(user_id, after, PAGE).await?;
        for follower in &page {
            self.carry_follower(*follower, user_id, &left, &target, limited).await?;
        }
        let Some(last) = page.last() else { return Ok(()) };
        let mut tx = self.core.db.begin().await?;
        let turned = sqlx::query(
            "UPDATE federation_accounts SET carried_to = $3
             WHERE user_id = $1 AND carried_to IS NOT DISTINCT FROM $2",
        )
        .bind(user_id)
        .bind(after)
        .bind(last)
        .execute(&mut *tx)
        .await?;
        if turned.rows_affected() == 1 && page.len() as i64 == PAGE {
            jobs::enqueue(&mut tx, CarryFollowers, &MoveJob { user_id, move_id }, EnqueueOptions::default()).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// `follower` follows the new account in place of `old`. The new follow first, then the word of it, then the end
    /// of the old one: stopped anywhere, the next run finds the old one and does the rest.
    async fn carry_follower(
        &self,
        follower: Uuid,
        old: Uuid,
        left: &Left,
        target: &Successor,
        limited: bool,
    ) -> AppResult<()> {
        // Their other account: nobody follows themselves.
        if target.user_id() == Some(follower) {
            return self.people().unfollow(follower, old).await;
        }
        let followed = !limited && self.follow_successor(follower, target).await?;
        let blocked = !followed && self.in_a_block(follower, target).await?;
        let to = (!blocked).then(|| self.opens(target));
        let request = notice(follower, left, to.as_ref(), followed);
        let request = if followed { request.inbox_only() } else { request };
        outbound::notify(&self.core.db, &request).await?;
        if followed {
            self.people().unfollow(follower, old).await?;
        }
        Ok(())
    }
}

fn federates_not() -> AppError {
    AppError::precondition("FEDERATION_OFF", "the account does not federate")
}

fn too_soon() -> AppError {
    AppError::precondition("MOVE_TOO_SOON", "the account moved not long ago")
}
