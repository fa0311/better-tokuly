//! Per-user lists cached in Valkey: a user's friends (as IDs and with the
//! details other domains ask about), everyone hidden from a user by a block,
//! followers and followees, and circles (their members, and the circles a
//! user is in).
//!
//! Other domains read these lists on their hot paths (location fan-out,
//! feed and search filtering), so they are served from Valkey and only fall
//! back to PostgreSQL on a miss, or when Valkey does not answer. Writers call
//! [`IdList::invalidate`] after committing; how that and the readers keep a
//! list from before a change out of the cache is [`ReadThrough`]'s part.
use std::{future::Future, time::Duration};

use tokuly_core::{
    cache::{Kept, Loaded, ReadThrough},
    prelude::*,
};

/// How long a cached list lives without being invalidated.
const TTL: Duration = Duration::from_secs(600);
/// How long a reader waits for the cached list before it asks the database:
/// a list can be long, and the database is no faster for it.
const CACHE_TIMEOUT: Duration = Duration::from_secs(1);

/// A fixed-size entry of a cached list.
pub(crate) trait Record: Clone + Send + Sync + 'static {
    const SIZE: usize;
    fn write(&self, out: &mut Vec<u8>);
    /// Reads one entry from exactly [`Self::SIZE`] bytes.
    fn read(bytes: &[u8]) -> Option<Self>;
}

impl Record for Uuid {
    const SIZE: usize = 16;

    fn write(&self, out: &mut Vec<u8>) {
        out.extend_from_slice(self.as_bytes());
    }

    fn read(bytes: &[u8]) -> Option<Self> {
        Uuid::from_slice(bytes).ok()
    }
}

/// A pair of IDs, e.g. (circle, owner).
impl Record for (Uuid, Uuid) {
    const SIZE: usize = 32;

    fn write(&self, out: &mut Vec<u8>) {
        self.0.write(out);
        self.1.write(out);
    }

    fn read(bytes: &[u8]) -> Option<Self> {
        Some((Uuid::read(&bytes[..16])?, Uuid::read(&bytes[16..])?))
    }
}

/// One kind of cached per-user (or per-circle) list.
pub(crate) struct IdList {
    prefix: &'static str,
}

/// IDs of a user's friends.
pub(crate) const FRIENDS: IdList = IdList { prefix: "social:friends" };
/// A user's friendships with the details other domains ask about
/// ([`crate::graph::FriendLink`]): since when, best-friend rank, star, mute.
pub(crate) const FRIEND_LINKS: IdList = IdList { prefix: "social:friend-links" };
/// IDs of everyone a user blocked or was blocked by.
pub(crate) const HIDDEN: IdList = IdList { prefix: "social:hidden" };
/// IDs of a user's followers.
pub(crate) const FOLLOWERS: IdList = IdList { prefix: "social:followers" };
/// IDs of the accounts a user follows.
pub(crate) const FOLLOWING: IdList = IdList { prefix: "social:following" };
/// IDs of the members of a circle (keyed by the circle's ID).
pub(crate) const CIRCLE_MEMBERS: IdList = IdList { prefix: "social:circle-members" };
/// The circles a user is a member of, as (circle, owner) pairs.
pub(crate) const MEMBER_OF: IdList = IdList { prefix: "social:member-of" };

/// A list as it is cached: entries back to back in their fixed-size form,
/// compact and trivially parsed.
#[derive(Debug, Clone, PartialEq)]
struct Entries<R>(Vec<R>);

impl<R: Record> Kept for Entries<R> {
    fn encode(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(self.0.len() * R::SIZE);
        for entry in &self.0 {
            entry.write(&mut out);
        }
        out
    }

    /// `None` for anything that is not a whole number of entries.
    fn decode(bytes: &[u8]) -> Option<Self> {
        if !bytes.len().is_multiple_of(R::SIZE) {
            return None;
        }
        bytes.chunks_exact(R::SIZE).map(R::read).collect::<Option<_>>().map(Self)
    }
}

impl IdList {
    fn key(&self, user_id: Uuid) -> String {
        format!("{}:{}", self.prefix, user_id.simple())
    }

    fn lists(&self, core: &Core) -> ReadThrough {
        ReadThrough::new(core.cache.clone(), self.prefix, CACHE_TIMEOUT)
    }

    /// The cached list, or the result of `load` (which is then cached).
    pub(crate) async fn get_or_load<R, F, Fut>(&self, core: &Core, user_id: Uuid, load: F) -> AppResult<Vec<R>>
    where
        R: Record,
        F: FnOnce() -> Fut,
        Fut: Future<Output = AppResult<Vec<R>>>,
    {
        let list = self
            .lists(core)
            .get_or_load(&self.key(user_id), || async { AppResult::Ok(Loaded::keep_for(Entries(load().await?), TTL)) })
            .await?;
        Ok(list.0)
    }

    /// Drops the cached lists of `user_ids`. Call after the transaction that
    /// changed them has committed. Never fails the caller.
    pub(crate) async fn invalidate(&self, core: &Core, user_ids: &[Uuid]) {
        let keys: Vec<String> = user_ids.iter().map(|user_id| self.key(*user_id)).collect();
        self.lists(core).invalidate(&keys).await;
    }
}

/// Drops what is cached about `user_ids`' friendships (the ID lists and the
/// details). Call after the transaction that changed them has committed.
pub(crate) async fn friendships_changed(core: &Core, user_ids: &[Uuid]) {
    FRIENDS.invalidate(core, user_ids).await;
    FRIEND_LINKS.invalidate(core, user_ids).await;
}

/// Drops the hidden lists of `user_ids` and of every account they answer for
/// (their bots, `account_principals`), whose blocks are theirs. Call after
/// the transaction that changed a block has committed. A failed lookup of the
/// bots leaves their lists to expire.
pub(crate) async fn blocks_changed(core: &Core, user_ids: &[Uuid]) {
    if user_ids.is_empty() {
        return;
    }
    let mut ids = user_ids.to_vec();
    match sqlx::query_scalar::<_, Uuid>(
        "SELECT account_id FROM account_principals WHERE principal_id = ANY($1) AND account_id <> principal_id",
    )
    .bind(user_ids)
    .fetch_all(&core.db)
    .await
    {
        Ok(bots) => ids.extend(bots),
        Err(e) => tracing::warn!(error = %e, "the bots of a block were not looked up; their hidden lists expire"),
    }
    HIDDEN.invalidate(core, &ids).await;
}

/// Drops what is cached about follows between followers and followees.
pub(crate) async fn follows_changed(core: &Core, followers: &[Uuid], followees: &[Uuid]) {
    FOLLOWING.invalidate(core, followers).await;
    FOLLOWERS.invalidate(core, followees).await;
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn id_lists_roundtrip_through_bytes() {
        let ids = Entries(vec![Uuid::now_v7(), Uuid::now_v7(), Uuid::nil()]);
        assert_eq!(Kept::decode(&ids.encode()), Some(ids));
        assert_eq!(Entries::<Uuid>::decode(&[]), Some(Entries(Vec::new())), "an empty list is a hit, not a miss");
        assert_eq!(Entries::<Uuid>::decode(&[1, 2, 3]), None);
        let pairs = Entries(vec![(Uuid::now_v7(), Uuid::now_v7())]);
        assert_eq!(Kept::decode(&pairs.encode()), Some(pairs));
        assert_eq!(Entries::<(Uuid, Uuid)>::decode(&[0; 16]), None, "half a pair is a miss");
    }

    /// A reader that loaded the list before a change committed must not put
    /// it into the cache, however long it takes to get there.
    #[tokio::test]
    async fn a_slow_reader_cannot_cache_a_list_from_before_a_change() {
        let app = tokuly_testkit::TestApp::start(&["0001", "0100", "0200", "0400"], |_, _, router| router).await;
        let core = &app.core;
        let (user, before, after) = (Uuid::now_v7(), vec![Uuid::now_v7()], vec![Uuid::now_v7()]);
        let loaded = FRIENDS
            .get_or_load(core, user, || async {
                let snapshot = before.clone(); // read from the database...
                FRIENDS.invalidate(core, &[user]).await; // ...then a writer commits and invalidates.
                Ok(snapshot)
            })
            .await
            .unwrap();
        assert_eq!(loaded, before, "the caller still gets what it read");
        let next = FRIENDS.get_or_load(core, user, || async { Ok(after.clone()) }).await.unwrap();
        assert_eq!(next, after, "but the stale list is not cached");
        let kept = FRIENDS.get_or_load::<Uuid, _, _>(core, user, || async { panic!("kept by now") }).await.unwrap();
        assert_eq!(kept, after);
    }
}
