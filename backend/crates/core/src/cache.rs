//! Valkey: ephemeral state, caches, rate limits and short-lived tokens.
//!
//! Key naming: `<domain>:<thing>:<id>`, e.g. `geo:loc:<user_id>`. Domains use
//! [`Cache::conn`] for arbitrary commands; the helpers here cover the common
//! cases, and [`ReadThrough`] the one of keeping what the database says until
//! it changes.
use std::{
    sync::{
        Arc,
        atomic::{AtomicBool, AtomicI64, Ordering},
    },
    time::Duration,
};

use redis::{
    AsyncCommands as _,
    aio::{ConnectionManager, ConnectionManagerConfig},
};
use serde::{Serialize, de::DeserializeOwned};

use crate::error::{AppError, AppResult};

mod held;
mod read_through;
mod shared_load;

pub use held::Lock;
pub use read_through::{Json, Kept, LONGEST_KEEP, Loaded, ReadThrough};

/// Counts a hit in the window of `KEYS[1]` (`ARGV[1]` seconds) and returns
/// the count. One step on the server: a counter can never be left without
/// an expiry (a process stopped between an `INCR` and its `EXPIRE` would
/// leave one that only grows, and whoever it counts locked out for good).
/// A counter found without an expiry is given one, which heals those left
/// by releases that counted in two steps.
const COUNT_IN_WINDOW: &str = r"
local count = redis.call('INCRBY', KEYS[1], ARGV[2])
if redis.call('TTL', KEYS[1]) < 0 then
    redis.call('EXPIRE', KEYS[1], ARGV[1])
end
if count > tonumber(ARGV[3]) then
    redis.call('DECRBY', KEYS[1], ARGV[2])
end
return {count, redis.call('PTTL', KEYS[1])}
";

/// Counts one hit in each of `KEYS`, unless one of them has reached its limit
/// (`ARGV` from the second on): then in none, and the answer is which and the
/// milliseconds until it opens. A full one without an end gets one.
const COUNT_IN_ALL: &str = r"
for i, key in ipairs(KEYS) do
    if tonumber(redis.call('GET', key) or '0') >= tonumber(ARGV[i + 1]) then
        if redis.call('TTL', key) < 0 then
            redis.call('EXPIRE', key, ARGV[1])
        end
        return {i, redis.call('PTTL', key)}
    end
end
for _, key in ipairs(KEYS) do
    redis.call('INCR', key)
    if redis.call('TTL', key) < 0 then
        redis.call('EXPIRE', key, ARGV[1])
    end
end
return {0, 0}
";

/// The microsecond it is, by the server's clock, or the one after the last this
/// gave where the clock has not gone on since (it was set back).
const MOMENT: &str = r"
local time = redis.call('TIME')
local now = time[1] * 1000000 + time[2]
local last = tonumber(redis.call('GET', KEYS[1]) or '0')
if now <= last then
    now = last + 1
end
redis.call('SET', KEYS[1], string.format('%.0f', now))
return now
";

/// How long a command waits for its answer: as long as a query waits for a
/// connection of the database pool. The library's own limit is half a second,
/// which a machine under load passes, and the person it answers is then told of
/// an internal error for what was about to be done. Whoever has something else
/// to go by when Valkey does not answer has a shorter limit of its own
/// ([`ReadThrough`], the counts of requests, [`Cache::answers`]).
const ANSWER_WAIT: Duration = Duration::from_secs(10);

#[derive(Clone)]
pub struct Cache {
    conn: ConnectionManager,
    /// `false` turns [`Cache::rate_limit`] into a no-op (`TOKULY_RATE_LIMITS`).
    /// Shared by every clone, so the console can switch it while running.
    rate_limits: Arc<AtomicBool>,
    /// The second [`Cache::hold_minute`] was called in; 0 while the clock runs.
    held_at: Arc<AtomicI64>,
    /// What [`ReadThrough`] is loading right now, for every clone.
    loads: Arc<shared_load::SharedLoads>,
}

impl Cache {
    pub async fn connect(url: &str) -> anyhow::Result<Self> {
        let cache = Self::connect_later(url)?;
        cache.ping().await.map_err(|e| anyhow::anyhow!("cannot connect to Valkey at {url}: {e}"))?;
        Ok(cache)
    }

    /// Connects with the first command, so that a process starts while
    /// Valkey is unreachable (the operator's commands that must work then).
    pub fn connect_later(url: &str) -> anyhow::Result<Self> {
        let config = ConnectionManagerConfig::new().set_response_timeout(Some(ANSWER_WAIT));
        let client = redis::Client::open(url).map_err(|e| anyhow::anyhow!("invalid Valkey URL: {e}"))?;
        let conn = ConnectionManager::new_lazy_with_config(client, config)
            .map_err(|e| anyhow::anyhow!("invalid Valkey configuration: {e}"))?;
        Ok(Self { conn, rate_limits: Arc::new(AtomicBool::new(true)), held_at: Arc::default(), loads: Arc::default() })
    }

    /// Whether [`Cache::rate_limit`] enforces its limits (it does by default).
    pub fn with_rate_limits(self, enforce: bool) -> Self {
        self.set_rate_limits(enforce);
        self
    }

    /// Switches the limits on or off for every clone of this cache.
    pub fn set_rate_limits(&self, enforce: bool) {
        self.rate_limits.store(enforce, Ordering::Relaxed);
    }

    /// Whether [`Cache::rate_limit`] enforces its limits right now.
    pub fn enforces_rate_limits(&self) -> bool {
        self.rate_limits.load(Ordering::Relaxed)
    }

    /// For tests of the limits per minute ([`crate::request_limits`]): from now
    /// on every clone counts in the minute it is now, and waits for the count.
    /// Neither a minute that turns between two calls nor a store that a busy
    /// machine slows down decides then whether a call is refused.
    pub fn hold_minute(&self) {
        self.held_at.store(chrono::Utc::now().timestamp(), Ordering::Relaxed);
    }

    /// The second the limits per minute count in, when it is held.
    pub(crate) fn held_second(&self) -> Option<i64> {
        Some(self.held_at.load(Ordering::Relaxed)).filter(|at| *at != 0)
    }

    /// A cheap clone of the multiplexed connection for raw commands.
    pub fn conn(&self) -> ConnectionManager {
        self.conn.clone()
    }

    pub async fn get_json<T: DeserializeOwned>(&self, key: &str) -> AppResult<Option<T>> {
        let raw: Option<Vec<u8>> = self.conn().get(key).await?;
        match raw {
            None => Ok(None),
            Some(bytes) => Ok(serde_json::from_slice(&bytes).ok()),
        }
    }

    /// Stores a JSON value; `ttl` of `None` keeps it until deleted.
    pub async fn set_json<T: Serialize + ?Sized>(&self, key: &str, value: &T, ttl: Option<Duration>) -> AppResult<()> {
        let bytes = serde_json::to_vec(value).map_err(|e| AppError::internal(anyhow::anyhow!("cache encode: {e}")))?;
        let mut conn = self.conn();
        match ttl {
            Some(ttl) => conn.set_ex::<_, _, ()>(key, bytes, ttl.as_secs().max(1)).await?,
            None => conn.set::<_, _, ()>(key, bytes).await?,
        }
        Ok(())
    }

    pub async fn get_string(&self, key: &str) -> AppResult<Option<String>> {
        Ok(self.conn().get(key).await?)
    }

    pub async fn set_string(&self, key: &str, value: &str, ttl: Option<Duration>) -> AppResult<()> {
        let mut conn = self.conn();
        match ttl {
            Some(ttl) => conn.set_ex::<_, _, ()>(key, value, ttl.as_secs().max(1)).await?,
            None => conn.set::<_, _, ()>(key, value).await?,
        }
        Ok(())
    }

    /// Reads and deletes a value atomically (one-time tokens, challenges).
    pub async fn take_json<T: DeserializeOwned>(&self, key: &str) -> AppResult<Option<T>> {
        let raw: Option<Vec<u8>> = redis::cmd("GETDEL").arg(key).query_async(&mut self.conn()).await?;
        match raw {
            None => Ok(None),
            Some(bytes) => Ok(serde_json::from_slice(&bytes).ok()),
        }
    }

    pub async fn del(&self, key: &str) -> AppResult<()> {
        self.conn().del::<_, ()>(key).await?;
        Ok(())
    }

    pub async fn exists(&self, key: &str) -> AppResult<bool> {
        Ok(self.conn().exists(key).await?)
    }

    /// Sets `key` only if it is absent; returns whether this call set it.
    /// For a mark that nobody gives back (a cool-down, "seen already"). One
    /// that is given back is [`Cache::locked`] or [`Cache::claimed`].
    pub async fn set_nx(&self, key: &str, value: &str, ttl: Duration) -> AppResult<bool> {
        let result: Option<String> = redis::cmd("SET")
            .arg(key)
            .arg(value)
            .arg("NX")
            .arg("EX")
            .arg(ttl.as_secs().max(1))
            .query_async(&mut self.conn())
            .await?;
        Ok(result.is_some())
    }

    /// Fixed-window rate limit: allows `max` hits per `window` for `key`.
    /// Returns a `resource_exhausted` error when exceeded. Always allows when
    /// limits are switched off for this deployment (`TOKULY_RATE_LIMITS=false`).
    pub async fn rate_limit(&self, key: &str, max: u32, window: Duration) -> AppResult<()> {
        self.rate_limit_by(key, 1, max, window).await
    }

    /// [`Self::rate_limit`] for something that counts for `hits`. Refused, it takes nothing of what is left.
    pub async fn rate_limit_by(&self, key: &str, hits: u32, max: u32, window: Duration) -> AppResult<()> {
        match self.counted(key, hits, max, window).await? {
            None => Ok(()),
            Some(_) => Err(AppError::rate_limited("RATE_LIMITED", "too many requests, slow down")),
        }
    }

    /// [`Self::rate_limit`] for work that waits for its turn instead of being
    /// refused: `None` when it may go now, else how long until it may ask again.
    pub async fn allowance(&self, key: &str, max: u32, window: Duration) -> AppResult<Option<Duration>> {
        self.counted(key, 1, max, window).await
    }

    /// [`Self::allowance`] for something that counts in several budgets: takes a
    /// place in each of them (`key`, `max`) in one step, or in none. Else the
    /// first that is full, by its place in the list, and how long until it opens.
    pub async fn allowance_in_all(
        &self,
        budgets: &[(String, u32)],
        window: Duration,
    ) -> AppResult<Option<(usize, Duration)>> {
        if budgets.is_empty() || !self.enforces_rate_limits() {
            return Ok(None);
        }
        let script = redis::Script::new(COUNT_IN_ALL);
        let mut call = script.prepare_invoke();
        call.arg(window.as_secs().max(1));
        for (key, max) in budgets {
            call.key(format!("rl:{key}")).arg(max);
        }
        let (full, left): (usize, i64) = call.invoke_async(&mut self.conn()).await?;
        Ok(full.checked_sub(1).map(|index| (index, Duration::from_millis(left.max(0) as u64))))
    }

    async fn counted(&self, key: &str, hits: u32, max: u32, window: Duration) -> AppResult<Option<Duration>> {
        if !self.enforces_rate_limits() {
            return Ok(None);
        }
        let (count, left): (i64, u64) = redis::Script::new(COUNT_IN_WINDOW)
            .key(format!("rl:{key}"))
            .arg(window.as_secs().max(1))
            .arg(hits)
            .arg(max)
            .invoke_async(&mut self.conn())
            .await?;
        Ok((count > i64::from(max)).then(|| Duration::from_millis(left)))
    }

    /// A number for this moment, higher than every one `key` gave before,
    /// whichever process asked: for telling which of two things was the later.
    /// It is the time in microseconds and no count, so whoever is given two of
    /// them learns when, which they know, and not how many were given to others.
    pub async fn moment(&self, key: &str) -> AppResult<i64> {
        Ok(redis::Script::new(MOMENT).key(key).invoke_async(&mut self.conn()).await?)
    }

    /// Whether Valkey answers at all, within a second.
    pub async fn answers(&self) -> bool {
        matches!(tokio::time::timeout(Duration::from_secs(1), self.ping()).await, Ok(Ok(())))
    }

    pub async fn ping(&self) -> AppResult<()> {
        redis::cmd("PING").query_async::<String>(&mut self.conn()).await?;
        Ok(())
    }
}
