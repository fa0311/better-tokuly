//! Who sees whom, for the people something is derived from.
//!
//! [`crate::visibility`] is the rule; what it needs of a person, their
//! context ([`OwnerCtx`]) and their friends, is [`Onlookers`], and there are
//! two ways to it:
//!
//! - [`Geo::onlookers`] serves it from the caches, for what is shown now and
//!   shown again when it changes: pins, trips and gatherings on a map;
//! - [`Geo::onlookers_in`] reads the rows on the caller's transaction, for
//!   what is told once and stays: a notification.
//!
//! Whoever tells people of something that comes from where somebody is does
//! it in one transaction, the way [`tokuly_social::lock_copies`] describes
//! for posts:
//!
//! 1. it holds everybody the telling is about ([`hold`]), before any row;
//! 2. it reads the thing again, locked, and stops when it is not to be told
//!    any more;
//! 3. it asks who sees them ([`Geo::onlookers_in`], which takes the hold) and
//!    tells those, in words made of what each of them sees.
//!
//! Whoever changes who sees a person (a ghost rule, an SOS) holds that person
//! alone ([`hold_alone`]). So one of the two comes first: told before the
//! change, or by it. A ban is the identity domain's row; the consumer that hears of
//! it waits for whoever is still telling ([`Geo::told_before`]). A friendship or a block is the social domain's and is not
//! held: one that ended before the question is seen.
use std::collections::{HashMap, HashSet};

use chrono::{DateTime, Utc};
use sqlx::{Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_social::graph;

use crate::{Geo, ctx::OwnerCtx, visibility};

/// The people a transaction holds ([`hold`]).
#[derive(Debug)]
pub struct Held(Vec<Uuid>);

impl Held {
    pub fn contains(&self, person: Uuid) -> bool {
        self.0.contains(&person)
    }
}

/// Keeps who sees `people` as it is for the rest of `tx`, beside others that
/// do the same. The first lock of its transaction.
pub async fn hold(tx: &mut Transaction<'_, Postgres>, people: &[Uuid]) -> AppResult<Held> {
    let mut people = people.to_vec();
    people.sort_unstable();
    people.dedup();
    // In the order of the keys, so that two of these never wait in a circle.
    sqlx::query(
        "SELECT pg_advisory_xact_lock_shared(hashtextextended(k, 0))
         FROM (SELECT k FROM unnest($1::text[]) AS k ORDER BY k OFFSET 0) keys",
    )
    .bind(people.iter().map(|person| key(*person)).collect::<Vec<_>>())
    .execute(&mut **tx)
    .await?;
    Ok(Held(people))
}

/// Holds `person` alone for the rest of `tx`, which changes who sees them.
/// The first lock of its transaction.
pub async fn hold_alone(tx: &mut Transaction<'_, Postgres>, person: Uuid) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))").bind(key(person)).execute(&mut **tx).await?;
    Ok(())
}

fn key(person: Uuid) -> String {
    format!("geo:sight:{}", person.simple())
}

/// Some people, and who sees them precisely at one moment.
#[derive(Debug)]
pub(crate) struct Onlookers {
    now: DateTime<Utc>,
    people: HashMap<Uuid, (OwnerCtx, HashSet<Uuid>)>,
}

impl Onlookers {
    fn new(mut contexts: HashMap<Uuid, OwnerCtx>, mut friends: HashMap<Uuid, HashSet<Uuid>>) -> Self {
        let people = contexts.drain().map(|(id, ctx)| (id, (ctx, friends.remove(&id).unwrap_or_default()))).collect();
        Self { now: Utc::now(), people }
    }

    /// When this was asked.
    pub fn now(&self) -> DateTime<Utc> {
        self.now
    }

    /// The context of one of the people; `None` for anybody else.
    pub fn ctx(&self, person: Uuid) -> Option<&OwnerCtx> {
        self.people.get(&person).map(|(ctx, _)| ctx)
    }

    /// Whether `viewer` is a friend of `person` who sees them precisely.
    pub fn sees(&self, person: Uuid, viewer: Uuid) -> bool {
        self.people.get(&person).is_some_and(|(ctx, friends)| {
            friends.contains(&viewer) && visibility::sees_precisely(ctx, viewer, self.now)
        })
    }

    /// The friends of `person` who see them precisely: the only people who may
    /// be told anything that comes from where they are.
    pub fn of(&self, person: Uuid) -> Vec<Uuid> {
        let friends = self.people.get(&person).map(|(_, friends)| friends);
        let mut seeing: Vec<Uuid> =
            friends.into_iter().flatten().copied().filter(|friend| self.sees(person, *friend)).collect();
        seeing.sort_unstable();
        seeing
    }

    /// All friends of `person`, whatever they see of them.
    pub fn friends(&self, person: Uuid) -> Vec<Uuid> {
        let mut friends: Vec<Uuid> =
            self.people.get(&person).into_iter().flat_map(|(_, friends)| friends).copied().collect();
        friends.sort_unstable();
        friends
    }

    /// Hands out what is known of one of the people.
    pub fn take(&mut self, person: Uuid) -> (OwnerCtx, HashSet<Uuid>) {
        self.people.remove(&person).unwrap_or_default()
    }
}

impl Geo {
    /// Returns when nobody is telling anything about `person` any more by rows
    /// older than this call. For a change of who sees them that another
    /// domain has stored: what is pushed after this is not overtaken.
    pub(crate) async fn told_before(&self, person: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        hold_alone(&mut tx, person).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Who sees `people`, from the caches.
    pub(crate) async fn onlookers(&self, people: &[Uuid]) -> AppResult<Onlookers> {
        let contexts = self.ctx_many(people).await?;
        let mut friends = HashMap::with_capacity(people.len());
        for person in people {
            friends.insert(*person, graph::friend_ids(&self.core, *person).await?.into_iter().collect());
        }
        Ok(Onlookers::new(contexts, friends))
    }

    /// Who sees the people `tx` holds, as its rows say now.
    pub(crate) async fn onlookers_in(&self, tx: &mut Transaction<'_, Postgres>, held: &Held) -> AppResult<Onlookers> {
        let contexts = self.load_ctx(tx, &held.0).await?;
        let friends = graph::friends_in(tx, &held.0).await?;
        Ok(Onlookers::new(contexts, friends))
    }
}
