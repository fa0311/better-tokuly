//! Who is together right now, asked of the domains that have places for it:
//! rooms, those of groups too, study rooms, watch parties and group calls stand in one
//! list.
//!
//! Each domain answers for its own ([`TogetherSource`]) by the rule it has for
//! who may know that a place is open and who is in it; the list adds nothing
//! and asks nothing again. A domain where people can be together registers a
//! source with `core.together`, and gets a [`Kind`] of its own.
use std::sync::Arc;

use async_trait::async_trait;
use parking_lot::RwLock;
use uuid::Uuid;

use crate::{error::AppResult, pages::PagePath, time::Time};

/// What people do together there: a colour and a chip each in the list.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Kind {
    /// An audio room.
    Room,
    /// The voice room of a group (たまり場).
    Hangout,
    /// A study room.
    Study,
    /// A watch party.
    Party,
    /// The call of a group.
    Call,
}

/// One place that is open right now.
#[derive(Debug, Clone, PartialEq)]
pub struct Together {
    pub kind: Kind,
    pub id: Uuid,
    /// Empty where it has no name the person may see.
    pub title: String,
    /// The emoji it stands under, if it has one.
    pub emoji: String,
    /// The group it is of: whose voice room or call it is, or that a study room or a party was started from. The list
    /// tells it only to whoever is in that group.
    pub group: Option<Uuid>,
    /// Where it opens.
    pub path: PagePath,
    /// Who is inside and since when, as far as the person is told there. Nobody
    /// where the person is alone, or the place waits for who comes next.
    pub people: Vec<(Uuid, Time)>,
    /// How many are inside, as the person is told there: more than `people`
    /// where not everybody is named.
    pub count: i32,
    /// The person is inside.
    pub joined: bool,
}

#[async_trait]
pub trait TogetherSource: Send + Sync + 'static {
    /// The scope that reads these places with this domain's own RPCs
    /// (`<domain>:read`): a token without it is not shown them here either.
    fn scope(&self) -> &'static str;
    /// The places `user_id` may enter now that have somebody they know in them
    /// (a friend, or in the place of a group somebody of it), and those they
    /// started or were asked into, whoever is inside, where the domain keeps
    /// that; in any order.
    async fn together(&self, user_id: Uuid) -> AppResult<Vec<Together>>;
}

#[derive(Default)]
pub struct TogetherSources {
    list: RwLock<Vec<Arc<dyn TogetherSource>>>,
}

impl TogetherSources {
    pub fn register(&self, source: Arc<dyn TogetherSource>) {
        self.list.write().push(source);
    }

    /// What every source has for `user_id`, of those whose scope is allowed.
    pub async fn of(&self, user_id: Uuid, allowed: impl Fn(&str) -> bool) -> AppResult<Vec<Together>> {
        let sources: Vec<_> = self.list.read().iter().filter(|source| allowed(source.scope())).cloned().collect();
        let found = futures::future::try_join_all(sources.iter().map(|source| source.together(user_id))).await?;
        Ok(found.into_iter().flatten().collect())
    }
}
