//! What becomes of a follow, whoever sends it and from whichever server: the
//! one place that decides. The account's own setting says who may follow, or
//! ask to ([`reach::Action::Follow`]); a locked account is asked, any other is
//! followed at once.
//!
//! In two steps, because the setting is read through the pool and the lock in
//! the transaction that stores the follow: [`admit`] (or
//! [`admit_from_elsewhere`]) before it, and [`Admitted::settle`] in it, right before the follow or the request is
//! written. Whoever stores a follow of an account here asks both.
use sqlx::{Postgres, Transaction};
use tokuly_core::{outbound::NotificationRequest, prelude::*};
use tokuly_proto::social::{SocialEvent, social_event::Event as Push};

use crate::{audience, copy, graph, reach};

/// Where a person answers the requests to follow them.
const REQUESTS_PATH: tokuly_core::pages::PagePath = tokuly_core::pages::FOLLOW_REQUESTS;

/// The account's setting lets this follower through. Only this module makes one.
#[derive(Debug)]
#[must_use = "a follow is stored only as `settle` says"]
pub struct Admitted {
    owner: Uuid,
}

/// What an admitted follow comes to.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Outcome {
    /// The follow stands now.
    Follows,
    /// The account is locked: its owner is asked.
    Asks,
}

/// Whether `follower` may follow `owner`, or ask to; `None` if not. Reads
/// through the pool: ask before the transaction.
pub async fn admit(core: &Core, follower: Uuid, owner: Uuid) -> AppResult<Option<Admitted>> {
    let welcome = reach::may(core, Some(follower), owner, reach::Action::Follow).await?;
    Ok(welcome.then_some(Admitted { owner }))
}

/// [`admit`] for someone with an account on another server: a stranger. Only
/// the setting is asked: whether `owner` is there to be followed (one that is
/// suspended for a while is, out there), and who blocked whom, the federation
/// domain knows.
pub async fn admit_from_elsewhere(core: &Core, owner: Uuid) -> AppResult<Option<Admitted>> {
    let welcome = reach::setting_admits_strangers(core, owner, reach::Action::Follow).await?;
    Ok(welcome.then_some(Admitted { owner }))
}

impl Admitted {
    /// Whether the follow stands at once or its owner is asked. Holds that for
    /// the rest of `tx`: the account is not locked or unlocked before the
    /// follow or the request is stored, so none slips past a lock, and none
    /// misses the approval after an unlock. The last lock of `tx`.
    pub async fn settle(self, tx: &mut Transaction<'_, Postgres>) -> AppResult<Outcome> {
        graph::lock_follow_settings(tx, self.owner, false).await?;
        Ok(if audience::is_locked_in(tx, self.owner).await? { Outcome::Asks } else { Outcome::Follows })
    }
}

/// "X wants to follow you", for the owner of a locked account. `requester`:
/// whose request it is, so that asking again replaces the entry. `request_id`
/// is what the entry is withdrawn by when they take the request back: whoever
/// adds to its `data` leaves that in.
pub fn request_notice(owner: Uuid, name: &str, requester: Uuid, request_id: Uuid) -> NotificationRequest {
    let text = copy::follow_request(name);
    NotificationRequest::new(owner, "social.follow_request", text.title, text.body, REQUESTS_PATH)
        .collapse(format!("social.follow_request:{requester}"))
        .data(serde_json::json!({ "request_id": request_id }))
}

/// Tells `owner`'s devices that the requests of accounts on other servers, or
/// those among their followers, are others now.
pub async fn elsewhere_changed(core: &Core, owner: Uuid) {
    let event = SocialEvent { event: Some(Push::RemoteFollowRequestsChanged(true)), ..Default::default() };
    core.rt.notify_user(owner, &event).await;
}
