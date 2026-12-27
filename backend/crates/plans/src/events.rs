//! Domain events emitted by the plans domain (see `docs/domains/plans.md`).
//!
//! Consumers deserialize these payloads with [`tokuly_core::events::Event::data`].
//! None of them carries user-written text or a position: a note, an area or
//! a plan title stays inside the domain, visible to the people it was meant for.
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

pub const PLAN_CREATED: &str = "plans.plan.created";

/// `plans.plan.created`: `host_id` created a plan and invited people.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlanCreated {
    pub plan_id: Uuid,
    pub host_id: Uuid,
    pub invitee_ids: Vec<Uuid>,
    /// When it starts; `None` while the time is to be decided.
    pub starts_at: Option<DateTime<Utc>>,
    /// The date poll it came out of, if any.
    pub poll_id: Option<Uuid>,
}
