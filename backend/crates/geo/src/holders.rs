//! Who has what of a person's happenings on their map, and telling them when
//! it leaves it.
//!
//! Whether somebody may have a [`Where`](tokuly_core::wheres::Where) is
//! decided when they ask, so after a change nobody can say who had it a
//! moment before: the thing may be deleted, the friendship over. What was
//! handed out is therefore remembered here (in Valkey, for [`HELD_TTL_SECONDS`]),
//! and a happening is said to be gone to those who hold it and to nobody
//! else. An event about something its receiver was never shown would tell
//! them that it existed.
//!
//! There are two events, and neither says why:
//! - *this `Where` is gone for you* ([`Geo::tell_gone`]), for what happened to
//!   one thing. The activity log finds out who has lost it, by the same
//!   reading as its list;
//! - *everything of this person is gone for you* ([`Geo::lose_happenings`]),
//!   for what happened between two people. It is called from one place,
//!   [`Geo::update_maps`], which moves the person's pin too.
//!
//! A person who freezes is not said to be gone: towards whoever they froze
//! for they look like someone whose phone went silent, and what those have
//! goes with the age of the pin ([`visibility::lost_precise_pin`]).
//!
//! What is remembered is itself about people (who was shown whose things), so
//! it holds IDs only, no RPC, export or staff tool reads it, each ID is
//! dropped three days after it was last handed out, and an account that is
//! deleted takes both sides of it along ([`Geo::forget_holding`]).
//!
//! This is a means to be told early, not the rule: `ListHappenings` refuses
//! what is withdrawn at the next read, whatever is lost here.
use std::{
    collections::{HashMap, HashSet},
    sync::LazyLock,
};

use chrono::Utc;
use tokuly_core::prelude::*;
use tokuly_proto::feed::{FeedEvent, feed_event::Event as Push};

use crate::{Geo, ctx::OwnerCtx, state::Pin, visibility};

/// How long something handed out is remembered after it was last handed out:
/// longer than an app stays open without reading its map again.
const HELD_TTL_SECONDS: i64 = 3 * 24 * 3600;
/// Longer than any read takes, which is all the count is for.
const CHANGES_TTL_SECONDS: i64 = 24 * 3600;
/// Somebody who loses more of one person's happenings than this at once is
/// told that all of them are gone, and reads again what is left.
const MAX_ONE_BY_ONE: usize = 20;
/// Viewers per command to Valkey.
const BATCH: usize = 200;

/// Who holds anything of `owner`'s, by when they were last handed something.
fn holders_key(owner: Uuid) -> String {
    format!("geo:held:{}", owner.simple())
}

/// Whose things `viewer` holds, by when they were last handed something: the
/// way back from a viewer whose account is deleted.
fn holding_key(viewer: Uuid) -> String {
    format!("geo:holding:{}", viewer.simple())
}

/// The `Where`s of `owner` that `viewer` holds, by when each was last handed
/// out: places the owner named, or
/// the owner's own positions, which go when the viewer loses sight of them.
fn held_key(owner: Uuid, viewer: Uuid, named: bool) -> String {
    let kind = if named { "named" } else { "own" };
    format!("geo:held:{}:{}:{kind}", owner.simple(), viewer.simple())
}

/// How often something of `owner`'s was withdrawn.
fn withdrawals_key(owner: Uuid) -> String {
    format!("geo:held:{}:withdrawals", owner.simple())
}

fn ids_of(raw: Vec<Vec<u8>>) -> Vec<Uuid> {
    raw.iter().filter_map(|id| Uuid::from_slice(id).ok()).collect()
}

/// Remembers a page unless something of one of its owners was withdrawn since
/// the page was begun, and drops what was handed out too long ago.
/// KEYS: the counts, whose things the viewer holds, then the holders and the
/// held set of each group. ARGV: how many counts, the viewer, the TTL, the
/// time, the counts as they were (empty: whatever they are), then per group
/// its owner, how many IDs and the IDs.
static HOLD: LazyLock<redis::Script> = LazyLock::new(|| {
    redis::Script::new(
        "local counts, viewer, ttl, now = tonumber(ARGV[1]), ARGV[2], ARGV[3], tonumber(ARGV[4])
         for i = 1, counts do
             local before = ARGV[4 + i]
             if before ~= '' and (redis.call('GET', KEYS[i]) or '0') ~= before then return 0 end
         end
         local function keep(key, ids)
             local scored = {}
             for i = 1, #ids do scored[2 * i - 1], scored[2 * i] = now, ids[i] end
             redis.call('ZADD', key, unpack(scored))
             redis.call('ZREMRANGEBYSCORE', key, '-inf', now - ttl)
             redis.call('EXPIRE', key, ttl)
         end
         local at, owners = 5 + counts, {}
         for key = counts + 2, #KEYS, 2 do
             local size, ids = tonumber(ARGV[at + 1]), {}
             for i = 1, size do ids[i] = ARGV[at + 1 + i] end
             owners[#owners + 1] = ARGV[at]
             keep(KEYS[key], {viewer})
             keep(KEYS[key + 1], ids)
             at = at + size + 2
         end
         keep(KEYS[counts + 1], owners)
         return 1",
    )
});

/// Takes everything of one owner from viewers, and answers with those who had
/// something. KEYS: the holders, then for each viewer the own and the named
/// set and whose things they hold. ARGV: whether a viewer without own
/// positions is left alone, the owner, then the viewers.
static TAKE_ALL: LazyLock<redis::Script> = LazyLock::new(|| {
    redis::Script::new(
        "local had = {}
         for i = 3, #ARGV do
             local key = 3 * (i - 3) + 2
             local own, named = KEYS[key], KEYS[key + 1]
             local held = redis.call('EXISTS', own)
             if ARGV[1] == '0' then held = held + redis.call('EXISTS', named) end
             if held > 0 then
                 redis.call('UNLINK', own, named)
                 redis.call('ZREM', KEYS[1], ARGV[i])
                 redis.call('ZREM', KEYS[key + 2], ARGV[2])
                 had[#had + 1] = ARGV[i]
             end
         end
         return had",
    )
});

/// Something about to be handed to a viewer.
#[derive(Debug, Clone, Copy)]
pub struct Held {
    pub owner: Uuid,
    pub where_id: Uuid,
    /// A place the owner named, not where they were.
    pub named: bool,
}

/// How much of each owner's was withdrawn when a read began.
#[derive(Debug, Clone, Default)]
pub struct Withdrawals(HashMap<Uuid, String>);

/// Who loses a person's happenings.
#[derive(Debug, Clone, Copy)]
pub(crate) enum Losing<'a> {
    /// These people, all of them: the two are friends no more, or the person
    /// is on nobody's map.
    These(&'a [Uuid]),
    /// Whoever holds a position of the person and openly lost their pin.
    OutOfSight { ctx: &'a OwnerCtx, pin: Option<&'a Pin> },
    /// These people, the person's positions: they go back to an older pin.
    Sight(&'a [Uuid]),
    /// Everybody: the account is deleted.
    Everyone,
}

impl Geo {
    /// To be asked before reading what of `owners` a viewer may have, and
    /// handed to [`Self::hold`] with what was read.
    pub async fn withdrawals(&self, owners: &[Uuid]) -> AppResult<Withdrawals> {
        if owners.is_empty() {
            return Ok(Withdrawals::default());
        }
        let keys: Vec<String> = owners.iter().map(|owner| withdrawals_key(*owner)).collect();
        let counts: Vec<Option<String>> =
            redis::cmd("MGET").arg(&keys).query_async(&mut self.core.cache.conn()).await?;
        Ok(Withdrawals(
            owners.iter().copied().zip(counts.into_iter().map(|count| count.unwrap_or_else(|| "0".into()))).collect(),
        ))
    }

    /// Remembers that `viewer` is about to be handed `held`. False, and
    /// nothing is remembered, when something of one of the owners was
    /// withdrawn since `since`: what was read may be out of date, and whoever
    /// withdrew it did not know this viewer. The caller reads again then.
    /// Without `since` it is remembered whatever happened.
    pub async fn hold(&self, viewer: Uuid, held: &[Held], since: Option<&Withdrawals>) -> AppResult<bool> {
        if held.is_empty() {
            return Ok(true);
        }
        let mut groups: HashMap<(Uuid, bool), Vec<Uuid>> = HashMap::new();
        for item in held {
            groups.entry((item.owner, item.named)).or_default().push(item.where_id);
        }
        let owners: HashSet<Uuid> = held.iter().map(|item| item.owner).collect();
        let mut script = HOLD.prepare_invoke();
        script.arg(owners.len()).arg(viewer.as_bytes().as_slice()).arg(HELD_TTL_SECONDS).arg(Utc::now().timestamp());
        for owner in owners {
            script.key(withdrawals_key(owner));
            script.arg(since.and_then(|since| since.0.get(&owner)).map_or("", String::as_str));
        }
        script.key(holding_key(viewer));
        for ((owner, named), ids) in groups {
            script.key(holders_key(owner)).key(held_key(owner, viewer, named));
            script.arg(owner.as_bytes().as_slice()).arg(ids.len());
            for id in ids {
                script.arg(id.as_bytes().as_slice());
            }
        }
        Ok(script.invoke_async::<i64>(&mut self.core.cache.conn()).await? == 1)
    }

    /// Who holds something of `owner`'s. A read that is under way is not
    /// remembered from here on ([`Self::hold`]) and sees what has changed.
    async fn holders(&self, owner: Uuid) -> AppResult<Vec<Uuid>> {
        let count = withdrawals_key(owner);
        let (holders,): (Vec<Vec<u8>>,) = redis::pipe()
            .incr(&count, 1)
            .ignore()
            .expire(&count, CHANGES_TTL_SECONDS)
            .ignore()
            .zrange(holders_key(owner), 0, -1)
            .query_async(&mut self.core.cache.conn())
            .await?;
        Ok(ids_of(holders))
    }

    /// What each viewer holds of `owner`'s, for finding out who has lost it:
    /// all of it, or those of `ids`. `among`: only these viewers. To be asked
    /// after the change that may have withdrawn it.
    pub async fn held(
        &self,
        owner: Uuid,
        ids: Option<&[Uuid]>,
        among: Option<&[Uuid]>,
    ) -> AppResult<Vec<(Uuid, Vec<Uuid>)>> {
        if ids.is_some_and(<[Uuid]>::is_empty) {
            return Ok(Vec::new());
        }
        let mut viewers = self.holders(owner).await?;
        viewers.retain(|viewer| among.is_none_or(|among| among.contains(viewer)));
        let mut held = Vec::new();
        for viewers in viewers.chunks(BATCH) {
            let mut pipe = redis::pipe();
            for (viewer, named) in viewers.iter().flat_map(|viewer| [(viewer, false), (viewer, true)]) {
                let key = held_key(owner, *viewer, named);
                match ids {
                    None => pipe.zrange(key, 0, -1),
                    Some(ids) => {
                        pipe.cmd("ZMSCORE").arg(key);
                        for id in ids {
                            pipe.arg(id.as_bytes().as_slice());
                        }
                        &mut pipe
                    }
                };
            }
            let mut conn = self.core.cache.conn();
            let sets: Vec<Vec<Uuid>> = match ids {
                None => pipe.query_async::<Vec<Vec<Vec<u8>>>>(&mut conn).await?.into_iter().map(ids_of).collect(),
                Some(ids) => {
                    let found: Vec<Vec<Option<f64>>> = pipe.query_async(&mut conn).await?;
                    let among = |found: Vec<Option<f64>>| {
                        ids.iter().zip(found).filter(|(_, held)| held.is_some()).map(|(id, _)| *id)
                    };
                    found.into_iter().map(|found| among(found).collect()).collect()
                }
            };
            held.extend(viewers.iter().zip(sets.chunks(2)).map(|(viewer, sets)| (*viewer, sets.concat())));
        }
        held.retain(|(_, ids)| !ids.is_empty());
        Ok(held)
    }

    /// Whether `viewer` still holds this one of `owner`'s.
    pub async fn holds(&self, owner: Uuid, viewer: Uuid, where_id: Uuid) -> AppResult<bool> {
        let id = where_id.as_bytes().as_slice();
        let (own, named): (Option<f64>, Option<f64>) = redis::pipe()
            .zscore(held_key(owner, viewer, false), id)
            .zscore(held_key(owner, viewer, true), id)
            .query_async(&mut self.core.cache.conn())
            .await?;
        Ok(own.is_some() || named.is_some())
    }

    /// `viewer` may not have these `Where`s of `owner`'s any more: their open
    /// maps drop them. Whoever does not hold them is told nothing.
    pub async fn tell_gone(&self, owner: Uuid, viewer: Uuid, where_ids: &[Uuid]) -> AppResult<()> {
        if where_ids.is_empty() {
            return Ok(());
        }
        if where_ids.len() > MAX_ONE_BY_ONE {
            return self.take_all(owner, &[viewer], false).await;
        }
        let mut pipe = redis::pipe();
        for id in where_ids {
            for named in [false, true] {
                pipe.zrem(held_key(owner, viewer, named), id.as_bytes().as_slice());
            }
        }
        let taken: Vec<i64> = pipe.query_async(&mut self.core.cache.conn()).await?;
        for (id, _) in where_ids.iter().zip(taken.chunks(2)).filter(|(_, taken)| taken.iter().sum::<i64>() > 0) {
            self.push_gone(&[viewer], Push::GoneWhereId(id.to_string())).await;
        }
        Ok(())
    }

    /// Forgets that these viewers hold these `Where`s of `owner`'s, without a
    /// word: for what was deleted while they were away.
    pub async fn let_go(&self, owner: Uuid, held: &[(Uuid, Vec<Uuid>)]) -> AppResult<()> {
        for held in held.chunks(BATCH) {
            let mut pipe = redis::pipe();
            for (viewer, ids) in held.iter().filter(|(_, ids)| !ids.is_empty()) {
                let ids: Vec<&[u8]> = ids.iter().map(|id| id.as_bytes().as_slice()).collect();
                for named in [false, true] {
                    pipe.zrem(held_key(owner, *viewer, named), &ids).ignore();
                }
            }
            if !pipe.is_empty() {
                pipe.query_async::<()>(&mut self.core.cache.conn()).await?;
            }
        }
        Ok(())
    }

    /// The account is deleted: whoever has something of it on their map is
    /// told, and nothing says any more who held theirs or whose they held.
    pub(crate) async fn forget_holding(&self, user_id: Uuid) -> AppResult<()> {
        self.lose_happenings(user_id, Losing::Everyone).await;
        let mut conn = self.core.cache.conn();
        let held: Vec<Vec<u8>> =
            redis::cmd("ZRANGE").arg(holding_key(user_id)).arg(0).arg(-1).query_async(&mut conn).await?;
        let mut pipe = redis::pipe();
        for owner in ids_of(held) {
            pipe.zrem(holders_key(owner), user_id.as_bytes().as_slice()).ignore();
            pipe.unlink(&[held_key(owner, user_id, false), held_key(owner, user_id, true)]).ignore();
        }
        // (The count of withdrawals stays: a read under way must notice.)
        pipe.unlink(&[holding_key(user_id), holders_key(user_id)]).ignore();
        Ok(pipe.query_async(&mut conn).await?)
    }

    /// Says that `where_id` is gone without asking whether `viewer` holds it:
    /// for a push that was overtaken by the withdrawal of what it carried.
    pub async fn take_back(&self, viewer: Uuid, where_id: Uuid) {
        self.push_gone(&[viewer], Push::GoneWhereId(where_id.to_string())).await;
    }

    /// Something about who sees `owner` has changed: those who lose what they
    /// hold are told that everything of this person is gone for them. Never
    /// fails its caller, who has changed what people see: the next read
    /// follows that by itself.
    pub(crate) async fn lose_happenings(&self, owner: Uuid, losing: Losing<'_>) {
        let lost: AppResult<()> = async {
            let mut viewers = self.holders(owner).await?;
            let own_only = match losing {
                Losing::These(these) => {
                    viewers.retain(|viewer| these.contains(viewer));
                    false
                }
                Losing::OutOfSight { ctx, pin } => {
                    let now = Utc::now();
                    viewers.retain(|viewer| *viewer != owner && visibility::lost_precise_pin(ctx, pin, *viewer, now));
                    true
                }
                Losing::Sight(these) => {
                    viewers.retain(|viewer| these.contains(viewer));
                    true
                }
                Losing::Everyone => false,
            };
            self.take_all(owner, &viewers, own_only).await
        }
        .await;
        if let Err(e) = lost {
            tracing::warn!(%owner, error = %e, "geo: happenings not taken off maps before their next read");
        }
    }

    /// Takes everything of `owner`'s from these viewers and tells those who
    /// had something (`own_only`: a position of the owner's).
    async fn take_all(&self, owner: Uuid, viewers: &[Uuid], own_only: bool) -> AppResult<()> {
        for viewers in viewers.chunks(BATCH) {
            let mut script = TAKE_ALL.prepare_invoke();
            script.key(holders_key(owner)).arg(i32::from(own_only)).arg(owner.as_bytes().as_slice());
            for viewer in viewers {
                script.key(held_key(owner, *viewer, false)).key(held_key(owner, *viewer, true));
                script.key(holding_key(*viewer));
                script.arg(viewer.as_bytes().as_slice());
            }
            let had: Vec<Vec<u8>> = script.invoke_async(&mut self.core.cache.conn()).await?;
            self.push_gone(&ids_of(had), Push::GoneUserId(owner.to_string())).await;
        }
        Ok(())
    }

    async fn push_gone(&self, viewers: &[Uuid], gone: Push) {
        let event = FeedEvent { event: Some(gone), ..Default::default() };
        self.core.rt.notify_users(viewers.iter().copied(), &event).await;
    }
}
