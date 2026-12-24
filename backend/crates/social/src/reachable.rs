//! What a viewer may start with the people an answer shows them
//! ([`PersonReach`]): whether `OpenDirect` and `StartCall` would let them
//! through. A profile and a friend carry it, so that a client offers what
//! works and leaves out what does not before anyone tries.
//!
//! The policy ([`crate::reach`]) is half of it. The other half is whether the
//! two already talk: a conversation that is open stays open whatever the
//! setting says now, and nobody is called before a message request is
//! answered. The chat domain knows both, implements [`ReachAnswers`] and is
//! plugged in with [`crate::Social::set_reach_answers`]. Without it nothing
//! is offered.
use std::{
    collections::HashMap,
    sync::{Arc, OnceLock},
};

use tokuly_core::prelude::*;
use tokuly_proto::common::PersonReach;

/// Answers for many people at once, in as many queries as for one.
#[async_trait::async_trait]
pub trait ReachAnswers: Send + Sync + 'static {
    /// What `viewer` may start with each of `people`. Whoever is missing from
    /// the answer cannot be reached at all.
    async fn reach_of(&self, viewer: Uuid, people: &[Uuid]) -> AppResult<HashMap<Uuid, PersonReach>>;
}

/// The answers in use; empty until they are plugged in.
pub(crate) type Slot = OnceLock<Arc<dyn ReachAnswers>>;

impl crate::Social {
    /// Plugs in who answers. Only the first call counts (the server wires it
    /// once at startup).
    pub fn set_reach_answers(&self, answers: Arc<dyn ReachAnswers>) {
        if self.reach_answers.set(answers).is_err() {
            tracing::warn!("reach answers were already set; keeping the first ones");
        }
    }

    /// What `viewer` may start with each of `people`; everyone asked about is
    /// in the answer.
    pub(crate) async fn reach_of(&self, viewer: Uuid, people: &[Uuid]) -> AppResult<HashMap<Uuid, PersonReach>> {
        let mut answers = match self.reach_answers.get() {
            Some(answers) if !people.is_empty() => answers.reach_of(viewer, people).await?,
            _ => HashMap::new(),
        };
        Ok(people.iter().map(|id| (*id, answers.remove(id).unwrap_or_default())).collect())
    }
}
