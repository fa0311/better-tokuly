//! Where a plan leads and who is in it, for the geo domain: "on my way" to a
//! plan is a trip for the people in the plan.
//!
//! The plans domain answers ([`Outings::plug_in`]) and emits
//! [`PEOPLE_CHANGED`] when the answer may have changed; geo asks again then.
//! Without it (a tool or a test that runs one domain alone) there is no plan.
use std::sync::{Arc, OnceLock};

use async_trait::async_trait;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::error::AppResult;

/// Who is in a plan has changed, or whether it is there at all.
pub const PEOPLE_CHANGED: &str = "plans.plan.people_changed";

/// `plans.plan.people_changed`. Whoever needs to know who is in it asks.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeopleChanged {
    pub plan_id: Uuid,
}

/// A plan as whoever sets out for it needs it.
#[derive(Debug, Clone, PartialEq)]
pub struct Outing {
    /// Its place: `(lat, lng)` and the name; without coordinates nobody can set out.
    pub place: Option<((f64, f64), String)>,
    /// Neither cancelled nor over.
    pub ahead: bool,
    /// Everyone in it who has not declined.
    pub people: Vec<Uuid>,
}

#[async_trait]
pub trait OutingSource: Send + Sync {
    /// The plan, or `None` when it is gone.
    async fn outing(&self, plan_id: Uuid) -> AppResult<Option<Outing>>;
}

/// The slot the plans domain fills.
#[derive(Clone, Default)]
pub struct Outings(Arc<OnceLock<Arc<dyn OutingSource>>>);

impl Outings {
    pub fn plug_in(&self, source: Arc<dyn OutingSource>) {
        if self.0.set(source).is_err() {
            tracing::warn!("the plans were plugged in twice; keeping the first");
        }
    }

    pub async fn get(&self, plan_id: Uuid) -> AppResult<Option<Outing>> {
        match self.0.get() {
            Some(source) => source.outing(plan_id).await,
            None => Ok(None),
        }
    }
}
