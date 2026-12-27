//! What open apps are still to be told ([`Tell`]).
//!
//! A push is no part of a transaction. Where whoever stored a change comes back
//! after a failure and finds it to do again (a new sample, an event that is
//! handled again, a person who taps once more), telling after the commit is
//! enough. Where the change is found once (an end by the clock, a trip that is
//! over), the telling is owed from the transaction that stores it: a job, and
//! the only place that does it.
//!
//! The job goes by what is on file when it runs, so it may run late, twice, and
//! beside another one.
use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};

use crate::Geo;

/// Tells open apps what a transaction stored.
pub(crate) struct Tell;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum Owed {
    /// A trip is over.
    TripEnded { trip_id: Uuid },
    /// The time of some ghost rules was up.
    RulesEnded(RulesEnded),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct RulesEnded {
    pub owner: Uuid,
    /// Whose rules they were; the nil UUID is the default for everyone.
    pub viewers: Vec<Uuid>,
    /// Who had something of the owner on their map until then: nothing on file says so afterwards.
    pub had_pin: Vec<Uuid>,
}

impl Kind for Tell {
    type Payload = Owed;
    const KIND: JobKind = JobKind::worker("geo.tell");

    fn key(owed: &Owed) -> Option<String> {
        match owed {
            Owed::TripEnded { trip_id } => Some(trip_id.to_string()),
            // Each names those it is about: a second one does not say what the first does.
            Owed::RulesEnded(_) => None,
        }
    }
}

/// Owes a telling: it is done if `tx` commits, and only then.
pub(crate) async fn owe(tx: &mut Transaction<'_, Postgres>, owed: &Owed) -> AppResult<()> {
    jobs::enqueue(tx, Tell, owed, EnqueueOptions::default()).await
}

impl Geo {
    pub(crate) async fn tell_owed(&self, owed: Owed) -> AppResult<()> {
        match owed {
            Owed::TripEnded { trip_id } => self.tell_trip_ended(trip_id).await,
            Owed::RulesEnded(ended) => self.tell_rules_ended(ended).await,
        }
    }
}
