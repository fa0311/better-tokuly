//! Free-time status, plans with RSVP and cost split, date polls, countdowns and anniversaries.
//!
//! How a group of friends gets from "ひま〜" to actually meeting. Everything
//! is among friends, except the plans of a community, which are for whoever
//! that community lets in.
//!
//! Layout:
//! - `free` — the "ひま" status, "あそぼ！" answers and "tell me when they are free".
//! - `circle` — whose plan it is: friends, or a community, whose domain plugs
//!   itself in there and says who may read, answer and run its plans.
//! - `plan`, `participants`, `checklist`, `expenses`, `check_in` — plans:
//!   invitations, RSVP with a waitlist, the checklist, the cost split and
//!   check-in. The arithmetic of the split lives in `split`, free of any I/O.
//!   `view` shows a plan, `notices` tells people about it, `community` is
//!   what a community asks of its plans.
//! - `polls` — date polls that end in a plan.
//! - `countdowns`, `anniversaries` (milestone dates in `milestones`),
//!   `birthdays` — everything that counts days.
//! - `calendar` — one month of all of the above.
//! - `*_svc` — the RPC services as thin handlers.
//! - `profile` adds cards to identity's profiles, `subject` lets comments
//!   and reports attach to a plan, `on_map` says what maps have of it, `maintenance` reacts to other domains'
//!   events, runs the reminders and exports personal data.
//! - `people` answers who is a friend and how someone is named; `dates`,
//!   `input` and `copy` hold time-zone helpers, validation and every text
//!   the server writes.
//!
//! [`events`] holds the payloads of the events this domain emits.
use std::{
    ops::Deref,
    sync::{Arc, OnceLock},
};

use tokuly_core::{copies::Copied, jobs::Schedule, prelude::*};
use tokuly_identity::Identity;
use tokuly_proto::{
    common::SubjectType,
    plans::{PlansEvent, plans_event::Event as Push},
};

mod anniversaries;
mod anniversary_svc;
pub mod assistant;
mod birthdays;
mod calendar;
mod check_in;
mod checklist;
pub mod circle;
mod community;
pub mod config;
mod copy;
mod countdowns;
mod dates;
pub mod events;
mod expenses;
mod free;
mod free_svc;
mod input;
mod maintenance;
mod milestones;
mod notices;
mod on_map;
mod outing;
mod participants;
mod people;
mod plan;
mod plan_svc;
mod poll_svc;
mod polls;
mod profile;
mod split;
mod subject;
mod view;

pub use assistant::{AssistantPlan, PlanAnswer, PlanWhen};
pub use check_in::check_in_code;
pub use community::RetainedPlan;
pub use config::PlansConfig;
pub use maintenance::WorkDone;

pub struct PlansInner {
    pub core: Core,
    pub identity: Identity,
    pub cfg: PlansConfig,
    /// The domain that keeps communities ([`circle::Communities`]).
    pub(crate) communities: OnceLock<Arc<dyn circle::Communities>>,
}

/// The plans domain. Cheap to clone.
#[derive(Clone)]
pub struct Plans(Arc<PlansInner>);

impl Deref for Plans {
    type Target = PlansInner;

    fn deref(&self) -> &PlansInner {
        &self.0
    }
}

impl Plans {
    /// Builds the domain and plugs it into the rest of the backend: profiles
    /// gain the "free", countdown and couple cards, plans become a subject
    /// comments and reports can attach to (`SUBJECT_TYPE_PLAN`), links to
    /// date polls get their card (`SUBJECT_TYPE_DATE_POLL`), and the
    /// personal data export gains a `plans` section.
    ///
    /// Who someone's best friends are and since when two people are friends
    /// are asked of `tokuly_social::graph`.
    pub fn new(core: Core, identity: Identity, cfg: PlansConfig) -> anyhow::Result<Self> {
        cfg.validate()?;
        let plans = Self(Arc::new(PlansInner {
            core: core.clone(),
            identity: identity.clone(),
            cfg,
            communities: OnceLock::new(),
        }));
        identity.add_profile_extension(Arc::new(plans.clone()));
        core.subjects.register(SubjectType::SUBJECT_TYPE_PLAN, Arc::new(plans.clone()));
        core.subjects.register(SubjectType::SUBJECT_TYPE_DATE_POLL, Arc::new(subject::PollSubjects(plans.clone())));
        core.outings.plug_in(Arc::new(plans.clone()));
        core.exporters.register(Arc::new(maintenance::PlansExporter::new(core.clone())));
        core.takedowns.register(maintenance::KEPT);
        plans.core.text_tables.register(plan::TEXTS);
        plans.core.text_tables.register(polls::TEXTS);
        core.copies.register(&[Copied::json("plans", plan::COVER_HOLDER, &["cover"])]);
        plans.register_jobs();
        Ok(plans)
    }

    /// Registers this domain's RPC services on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::plans::{
            AnniversaryServiceExt, CalendarServiceExt, FreeServiceExt, PlanServiceExt, PollServiceExt,
        };
        let me = Arc::new(self.clone());
        let router = FreeServiceExt::register(me.clone(), router);
        let router = PlanServiceExt::register(me.clone(), router);
        let router = PollServiceExt::register(me.clone(), router);
        let router = AnniversaryServiceExt::register(me.clone(), router);
        CalendarServiceExt::register(me, router)
    }

    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let plans = self.clone();
        // Again after success: what was due has been marked in the transaction that did it.
        self.core.jobs.every(maintenance::Due, Schedule::about(self.cfg.worker_interval_seconds, 0), move || {
            let plans = plans.clone();
            async move { plans.run_due_work().await.map(drop) }
        });
    }

    /// Starts the event consumer (deleted accounts, ended friendships, blocks,
    /// moderation).
    pub fn spawn_workers(&self) {
        let plans = self.clone();
        tokio::spawn(async move { plans.run_event_consumer().await });
    }

    /// Pushes a plans event to every connected device of the given users.
    pub(crate) async fn push(&self, user_ids: impl IntoIterator<Item = Uuid>, event: Push) {
        self.core.rt.notify_users(user_ids, &PlansEvent { event: Some(event), ..Default::default() }).await;
    }
}
