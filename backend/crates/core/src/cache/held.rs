//! Keys that one caller holds while it works: locks and claims.
//!
//! Taking the key, the work and giving the key back run as one task
//! ([`to_end`]), so a dropped request leaves no key behind. A key that is left
//! all the same (the process died) expires by itself.
use std::time::Duration;

use super::Cache;
use crate::{error::AppResult, ids::random_base62, to_end};

/// How long a waiting caller sleeps before it asks for a lock again: the
/// first time, and at most.
const LOCK_POLL: (Duration, Duration) = (Duration::from_millis(5), Duration::from_millis(80));

/// Deletes a key that still has the value its holder gave it: once it expired
/// it may be somebody else's.
const RELEASE: &str =
    "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end";

/// Sets a new expiry (milliseconds) on a lock that is still its holder's.
const RENEW: &str =
    "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('PEXPIRE', KEYS[1], ARGV[2]) else return 0 end";

/// A lock while it is held, as [`Cache::locked`] hands it to the work.
#[derive(Debug, Clone)]
pub struct Lock {
    key: String,
    token: String,
    ttl: Duration,
}

impl Lock {
    /// The key, whose value is [`Self::token`] as long as the lock is held:
    /// for a script that writes only then.
    pub fn key(&self) -> &str {
        &self.key
    }

    pub fn token(&self) -> &str {
        &self.token
    }

    pub fn ttl(&self) -> Duration {
        self.ttl
    }

    /// Starts the lock's lifetime anew. `false` when it ran out: someone else
    /// may hold it, and what was read under it may be old.
    pub async fn renew(&self, cache: &Cache) -> AppResult<bool> {
        let renewed: i64 = redis::Script::new(RENEW)
            .key(&self.key)
            .arg(&self.token)
            .arg(self.ttl.as_millis() as u64)
            .invoke_async(&mut cache.conn())
            .await?;
        Ok(renewed == 1)
    }
}

impl Cache {
    /// Runs `work` while holding the lock `key`, waiting up to `wait` for
    /// whoever holds it. `None` when it stayed taken; `work` did not run then.
    ///
    /// Once called it goes on whoever leaves: a dropped caller neither
    /// interrupts `work` nor leaves the lock behind. `ttl` is for a process
    /// that dies; work that may take longer calls [`Lock::renew`].
    pub async fn locked<T, F>(
        &self,
        key: String,
        ttl: Duration,
        wait: Duration,
        work: impl FnOnce(Lock) -> F + Send + 'static,
    ) -> AppResult<Option<T>>
    where
        T: Send + 'static,
        F: Future<Output = AppResult<T>> + Send,
    {
        let cache = self.clone();
        to_end(async move {
            let lock = Lock { key, token: random_base62(16), ttl };
            let deadline = tokio::time::Instant::now() + wait;
            let (mut pause, longest) = LOCK_POLL;
            while !cache.take(&lock.key, &lock.token, ttl).await? {
                if tokio::time::Instant::now() >= deadline {
                    return Ok(None);
                }
                tokio::time::sleep(pause).await;
                pause = (pause * 2).min(longest);
            }
            let result = work(lock.clone()).await;
            cache.release(&lock.key, &lock.token).await;
            result.map(Some)
        })
        .await
    }

    /// Does `work` once per `key` and `ttl`: `None` when the key was claimed
    /// before (its value is what that caller gave). Work that fails gives the
    /// key back, so that the next attempt counts; work that is done keeps it.
    ///
    /// Like [`Self::locked`] it goes on whoever leaves.
    pub async fn claimed<T: Send + 'static>(
        &self,
        key: String,
        value: String,
        ttl: Duration,
        work: impl Future<Output = AppResult<T>> + Send + 'static,
    ) -> AppResult<Option<T>> {
        let cache = self.clone();
        to_end(async move {
            if !cache.take(&key, &value, ttl).await? {
                return Ok(None);
            }
            let result = work.await;
            if result.is_err() {
                cache.release(&key, &value).await;
            }
            result.map(Some)
        })
        .await
    }

    /// Whether the key is the caller's now. Without an answer nobody knows
    /// whether Valkey gave it: it is given back, so that it does not stay
    /// taken by nobody until it expires.
    async fn take(&self, key: &str, value: &str, ttl: Duration) -> AppResult<bool> {
        let taken = self.set_nx(key, value, ttl).await;
        if taken.is_err() {
            // Not waited for: whoever asked has waited long enough.
            let (cache, key, value) = (self.clone(), key.to_owned(), value.to_owned());
            tokio::spawn(async move { cache.release(&key, &value).await });
        }
        taken
    }

    async fn release(&self, key: &str, value: &str) {
        let released = redis::Script::new(RELEASE).key(key).arg(value).invoke_async::<i64>(&mut self.conn()).await;
        if let Err(error) = released {
            tracing::warn!(%error, key, "a key was not given back; it expires by itself");
        }
    }
}
