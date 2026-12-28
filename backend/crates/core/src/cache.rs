//! Valkey: ephemeral state, caches, the counts of rate limits
//! ([`crate::limits`]) and short-lived tokens.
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
/// ([`ReadThrough`], the limits that let through what they cannot count,
/// [`Cache::answers`]).
const ANSWER_WAIT: Duration = Duration::from_secs(10);

#[derive(Clone)]
pub struct Cache {
    conn: ConnectionManager,
    /// `false` turns [`Cache::rate_limit`] into a no-op (`TOKULY_RATE_LIMITS`).
    /// Shared by every clone, so the console can switch it while running.
    rate_limits: Arc<AtomicBool>,
    /// The second [`Cache::hold_minute`] was called in; 0 while the clock runs.
    held_at: Arc<AtomicI64>,
    /// Set by [`Cache::wait_for_counts`].
    waits_for_counts: Arc<AtomicBool>,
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
        Ok(Self {
            conn,
            rate_limits: Arc::new(AtomicBool::new(true)),
            held_at: Arc::default(),
            waits_for_counts: Arc::default(),
            loads: Arc::default(),
        })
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
    /// on every clone counts in the minute it is now, so that no minute turns
    /// between two calls, and [waits for the count](Self::wait_for_counts).
    pub fn hold_minute(&self) {
        self.wait_for_counts();
        self.held_at.store(chrono::Utc::now().timestamp(), Ordering::Relaxed);
    }

    /// The second the limits per minute count in, when it is held.
    pub(crate) fn held_second(&self) -> Option<i64> {
        Some(self.held_at.load(Ordering::Relaxed)).filter(|at| *at != 0)
    }

    /// For tests: every limit waits for its count as long as for any other
    /// answer, so that a store a busy machine slows down lets nothing through.
    pub fn wait_for_counts(&self) {
        self.waits_for_counts.store(true, Ordering::Relaxed);
    }

    pub(crate) fn waits_for_counts(&self) -> bool {
        self.waits_for_counts.load(Ordering::Relaxed)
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
