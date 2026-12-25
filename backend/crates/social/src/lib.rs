//! Friend graph, follows, circles, invites, nearby discovery, bumps, buzzes
//! and map reactions.
//!
//! Layout:
//! - [`graph`] is the API other domains call (who is friends with whom, who
//!   follows whom, who is blocked, interaction reporting), with
//!   [`audience`] for "may this viewer see that content" over every audience
//!   (public, followers, friends, close friends, circles).
//! - `friend_svc`, `interaction_svc` and `follow_svc` (follows and circles)
//!   hold the RPC services as thin handlers; the behaviour lives in one
//!   module per feature (`requests`, `friends`, `blocks`, `best_friends`,
//!   `suggestions`, `invites`, `nearby`, `bumps`, `signals`, `map_reactions`,
//!   `map_views`, `follows`, `follow_counts`, [`follow_suggestions`], `circles`).
//! - [`claims`] checks positions the client claims (nearby, bumps) through
//!   a [`claims::PositionCheck`] the geo domain plugs in.
//! - `profile` plugs relationship data into identity's profiles.
//! - `presence`, `best_friends` and `maintenance` run the background work.
use std::{
    ops::Deref,
    sync::{Arc, RwLock},
};

use tokuly_core::{
    jobs::{Schedule, ServeOptions},
    prelude::*,
};
use tokuly_identity::Identity;
use tokuly_proto::social::{SocialEvent, social_event::Event as Push};

pub mod admission;
pub mod audience;
mod best_friends;
mod blocks;
pub mod bumps;
mod circles;
pub mod claims;
pub mod config;
mod copy;
pub mod events;
mod follow_counts;
pub mod follow_suggestions;
mod follow_svc;
mod follows;
mod friend_svc;
mod friends;
pub mod graph;
mod idcache;
mod interaction_svc;
mod invites;
mod livegeo;
pub mod lock_copies;
mod maintenance;
mod map_reactions;
mod map_views;
mod nearby;
mod people;
mod presence;
mod profile;
mod ranking;
pub mod reach;
pub mod reachable;
mod requests;
pub mod sight;
mod signals;
pub mod suggestions;

pub use config::SocialConfig;
pub use graph::InteractionKind;

pub struct SocialInner {
    pub core: Core,
    pub cfg: SocialConfig,
    pub identity: Identity,
    /// Checks positions claimed for nearby discovery and bumps (see [`claims`]).
    position_check: claims::Slot,
    /// Who may message and call whom (see [`reachable`]).
    reach_answers: reachable::Slot,
    /// Where follow suggestions come from (see [`follow_suggestions`]).
    follow_signals: RwLock<Vec<Arc<dyn follow_suggestions::FollowSignal>>>,
}

/// The social domain. Cheap to clone.
#[derive(Clone)]
pub struct Social(Arc<SocialInner>);

impl Deref for Social {
    type Target = SocialInner;

    fn deref(&self) -> &SocialInner {
        &self.0
    }
}

impl Social {
    /// Builds the domain and plugs it into identity: profiles and user search
    /// results gain relationship data, and the personal data export gains a
    /// `social` section.
    pub fn new(core: Core, identity: Identity, cfg: SocialConfig) -> anyhow::Result<Self> {
        anyhow::ensure!(cfg.max_friends > 0, "TOKULY_SOCIAL_MAX_FRIENDS must be positive");
        anyhow::ensure!(cfg.max_following > 0, "TOKULY_SOCIAL_MAX_FOLLOWING must be positive");
        anyhow::ensure!(cfg.best_friend_count > 0, "TOKULY_SOCIAL_BEST_FRIEND_COUNT must be positive");
        anyhow::ensure!(cfg.ranking_interval_seconds > 0, "TOKULY_SOCIAL_RANKING_INTERVAL_SECONDS must be positive");
        anyhow::ensure!(cfg.bump_window_ms > 0, "TOKULY_SOCIAL_BUMP_WINDOW_MS must be positive");
        for (name, meters) in [
            ("TOKULY_SOCIAL_NEARBY_RADIUS_METERS", cfg.nearby_radius_meters),
            ("TOKULY_SOCIAL_BUMP_RADIUS_METERS", cfg.bump_radius_meters),
            ("TOKULY_SOCIAL_BUZZ_RADIUS_METERS", cfg.buzz_radius_meters),
        ] {
            anyhow::ensure!(meters.is_finite() && meters > 0.0, "{name} must be a positive number of meters");
        }
        let social = Self(Arc::new(SocialInner {
            core: core.clone(),
            cfg,
            identity: identity.clone(),
            position_check: claims::Slot::new(),
            reach_answers: reachable::Slot::new(),
            follow_signals: RwLock::new(follow_suggestions::built_in()),
        }));
        identity.add_profile_extension(Arc::new(social.clone()));
        core.content_tables.register(&[("friendships", "friendships")]);
        core.exporters.register(Arc::new(maintenance::SocialExporter::new(core.clone())));
        social.register_jobs();
        Ok(social)
    }

    /// Registers this domain's RPC services on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::social::{CircleServiceExt, FollowServiceExt, FriendServiceExt, InteractionServiceExt};
        let me = Arc::new(self.clone());
        let router = FriendServiceExt::register(me.clone(), router);
        let router = InteractionServiceExt::register(me.clone(), router);
        let router = FollowServiceExt::register(me.clone(), router);
        CircleServiceExt::register(me, router)
    }

    /// Adds a source of follow suggestions (another domain's signal, such as
    /// "popular in your communities"; see [`follow_suggestions`]).
    pub fn add_follow_signal(&self, signal: Arc<dyn follow_suggestions::FollowSignal>) {
        self.follow_signals.write().unwrap_or_else(|poisoned| poisoned.into_inner()).push(signal);
    }

    fn follow_signals(&self) -> Vec<Arc<dyn follow_suggestions::FollowSignal>> {
        self.follow_signals.read().unwrap_or_else(|poisoned| poisoned.into_inner()).clone()
    }

    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let social = self.clone();
        // Run again: an approved request is gone.
        self.core.jobs.serve(events::ApproveWaiting, ServeOptions::default(), move |job: events::ApproveWaitingJob| {
            let social = social.clone();
            async move { social.approve_waiting(job.user_id).await.map(drop) }
        });

        let social = self.clone();
        // Run again: rows that say what the account is move nothing.
        self.core.jobs.serve(events::FollowStates, ServeOptions::default(), move |job: events::FollowStatesJob| {
            let social = social.clone();
            async move {
                match job.user_id {
                    Some(user_id) => social.settle_follows_of(user_id).await,
                    None => social.settle_all_follows().await,
                }
            }
        });

        let social = self.clone();
        // Again after success: nobody is waiting to be scored.
        self.core.jobs.every(maintenance::Ranking, Schedule::about(self.cfg.ranking_interval_seconds, 1), move || {
            let social = social.clone();
            async move { social.rescore_pending().await.map(drop) }
        });

        let social = self.clone();
        // Again after success: the rows are gone.
        self.core.jobs.every(maintenance::Prune, Schedule::EveryMinutes(5, 4), move || {
            let social = social.clone();
            async move { social.prune().await }
        });
    }

    /// Starts the background work: presence fan-out to friends and the event
    /// consumer (sign-ups through invites, account deletions, privacy changes).
    pub fn spawn_workers(&self) {
        let social = self.clone();
        tokio::spawn(async move { social.run_presence_fanout().await });

        let social = self.clone();
        tokio::spawn(async move { social.run_event_consumer().await });
    }

    /// Pushes a social event to every connected device of one user.
    pub(crate) async fn push(&self, user_id: Uuid, event: Push) {
        self.core.rt.notify_user(user_id, &social_event(event)).await;
    }

    /// Pushes the same social event to several users.
    pub(crate) async fn push_many(&self, user_ids: impl IntoIterator<Item = Uuid>, event: Push) {
        self.core.rt.notify_users(user_ids, &social_event(event)).await;
    }

    /// Fails with `NOT_FRIENDS` unless `other` is a friend of `user_id`.
    /// Everything aimed at "a friend" starts with this check; it also covers
    /// unknown, deleted and blocked users, none of whom can be a friend.
    pub(crate) async fn require_friend(&self, user_id: Uuid, other: Uuid) -> AppResult<()> {
        if graph::are_friends(&self.core, user_id, other).await? { Ok(()) } else { Err(not_friends()) }
    }
}

/// The error for anything that needs a friendship which is not there.
pub(crate) fn not_friends() -> AppError {
    AppError::precondition("NOT_FRIENDS", "you are not friends with this user")
}

fn social_event(event: Push) -> SocialEvent {
    SocialEvent { event: Some(event), ..Default::default() }
}
