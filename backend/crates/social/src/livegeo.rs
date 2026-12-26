//! A Valkey GEO set whose members vanish unless they keep checking in.
//!
//! Valkey cannot expire single members of a GEO set (a sorted set), so each
//! set has a companion sorted set with every member's last check-in. Every
//! look first removes the members whose check-in is older than the set's
//! time-to-live, in the same script as the search: what is searched holds
//! only live members, so a limit counts nobody else. [`LiveGeoSet::prune`]
//! does the same for a set nobody looks at. Used for nearby discovery (people
//! with the add-friend screen open) and for bump attempts (people who just
//! shook).
//!
//! Unlike `tokuly_core::geoindex` these positions are volunteered for one
//! purpose and are gone seconds later.
use std::time::Duration;

use chrono::Utc;
use tokuly_core::{cache::Cache, prelude::*};

pub(crate) struct LiveGeoSet {
    geo_key: &'static str,
    seen_key: &'static str,
    /// How long a member stays visible after its last check-in.
    ttl: Duration,
}

/// Removes `ARGV[1]` from the GEO set `KEYS[1]` and its check-in times
/// `KEYS[2]`, and the owner `KEYS[3]`, unless the owner is someone other
/// than `ARGV[2]`.
const LEAVE_UNLESS_TAKEN_OVER: &str = r"
local owner = redis.call('GET', KEYS[3])
if owner and owner ~= ARGV[2] then
    return 0
end
redis.call('DEL', KEYS[3])
redis.call('ZREM', KEYS[1], ARGV[1])
redis.call('ZREM', KEYS[2], ARGV[1])
return 1";

/// Removes from the GEO set `KEYS[1]` and its check-in times `KEYS[2]` the
/// members that last checked in before `ARGV[1]`, then returns the members
/// within `ARGV[4]` meters of the point `ARGV[2]`, `ARGV[3]`, the nearest
/// `ARGV[5]` of them with their distances; without a point it only removes.
/// A member is removed once, so a look costs what lapsed since the last one.
///
/// A position without a check-in time would never lapse. Both are written
/// together, but servers of earlier releases did not: when the sizes differ,
/// the positions without a time go too.
const LAPSE_AND_SEARCH: &str = r"
repeat
    local lapsed = redis.call('ZRANGEBYSCORE', KEYS[2], '-inf', '(' .. ARGV[1], 'LIMIT', 0, 1000)
    if #lapsed > 0 then
        redis.call('ZREM', KEYS[1], unpack(lapsed))
        redis.call('ZREM', KEYS[2], unpack(lapsed))
    end
until #lapsed < 1000
if redis.call('ZCARD', KEYS[1]) > redis.call('ZCARD', KEYS[2]) then
    redis.call('ZINTERSTORE', KEYS[1], 2, KEYS[1], KEYS[2], 'WEIGHTS', 1, 0)
end
if not ARGV[2] then
    return {}
end
return redis.call('GEOSEARCH', KEYS[1], 'FROMLONLAT', ARGV[2], ARGV[3], 'BYRADIUS', ARGV[4], 'm',
    'ASC', 'COUNT', ARGV[5], 'WITHDIST')";

fn member(user_id: Uuid) -> String {
    user_id.simple().to_string()
}

impl LiveGeoSet {
    pub(crate) const fn new(geo_key: &'static str, seen_key: &'static str, ttl: Duration) -> Self {
        Self { geo_key, seen_key, ttl }
    }

    fn oldest_live_millis(&self) -> i64 {
        Utc::now().timestamp_millis() - self.ttl.as_millis() as i64
    }

    /// Puts the user on the map at this position, or refreshes their presence.
    pub(crate) async fn check_in(&self, cache: &Cache, user_id: Uuid, lat: f64, lng: f64) -> AppResult<()> {
        let member = member(user_id);
        redis::pipe()
            .atomic()
            .cmd("GEOADD")
            .arg(self.geo_key)
            .arg(lng)
            .arg(lat)
            .arg(&member)
            .ignore()
            .cmd("ZADD")
            .arg(self.seen_key)
            .arg(Utc::now().timestamp_millis())
            .arg(&member)
            .ignore()
            .query_async::<()>(&mut cache.conn())
            .await?;
        Ok(())
    }

    /// Takes the user off the map right away.
    pub(crate) async fn leave(&self, cache: &Cache, user_id: Uuid) -> AppResult<()> {
        let member = member(user_id);
        redis::pipe()
            .atomic()
            .cmd("ZREM")
            .arg(self.geo_key)
            .arg(&member)
            .ignore()
            .cmd("ZREM")
            .arg(self.seen_key)
            .arg(&member)
            .ignore()
            .query_async::<()>(&mut cache.conn())
            .await?;
        Ok(())
    }

    /// Takes the user off the map unless `owner_key` names someone other
    /// than `owner` (a newer session of theirs that now keeps them there).
    pub(crate) async fn leave_unless_taken_over(
        &self,
        cache: &Cache,
        user_id: Uuid,
        owner_key: &str,
        owner: &str,
    ) -> AppResult<()> {
        redis::Script::new(LEAVE_UNLESS_TAKEN_OVER)
            .key(self.geo_key)
            .key(self.seen_key)
            .key(owner_key)
            .arg(member(user_id))
            .arg(owner)
            .invoke_async::<i64>(&mut cache.conn())
            .await?;
        Ok(())
    }

    /// The `limit` nearest live members within `radius_meters` of a point,
    /// nearest first, as `(user, distance in meters)`.
    pub(crate) async fn within(
        &self,
        cache: &Cache,
        lat: f64,
        lng: f64,
        radius_meters: f64,
        limit: usize,
    ) -> AppResult<Vec<(Uuid, f64)>> {
        let hits: Vec<(String, f64)> = redis::Script::new(LAPSE_AND_SEARCH)
            .key(self.geo_key)
            .key(self.seen_key)
            .arg(self.oldest_live_millis())
            .arg(lng)
            .arg(lat)
            .arg(radius_meters)
            .arg(limit.max(1))
            .invoke_async(&mut cache.conn())
            .await?;
        Ok(hits
            .into_iter()
            .filter_map(|(member, distance)| Uuid::parse_str(&member).ok().map(|id| (id, distance)))
            .collect())
    }

    /// Removes members that stopped checking in. Call periodically.
    pub(crate) async fn prune(&self, cache: &Cache) -> AppResult<()> {
        redis::Script::new(LAPSE_AND_SEARCH)
            .key(self.geo_key)
            .key(self.seen_key)
            .arg(self.oldest_live_millis())
            .invoke_async::<()>(&mut cache.conn())
            .await?;
        Ok(())
    }
}
