//! What the database says, kept in Valkey until it changes.
//!
//! For values that are read on hot paths, change rarely, and must follow a
//! change at once: the state of sessions and accounts
//! ([`crate::session_state`]), friend lists, the verdict on an API token.
//! The database stays the source of truth:
//!
//! - A writer calls [`ReadThrough::invalidate`] after its change has
//!   committed. It writes nothing but a new *generation* next to the value
//!   and drops the value; the next reader loads what is true now.
//! - A reader notes the generation before it loads, and stores what it
//!   loaded only if the generation is still the same (checked and stored in
//!   one step on the server). A reader that raced a writer and holds what
//!   was true before the change therefore cannot put it back, however slow
//!   it is.
//! - Values expire on their own, which bounds the damage of an invalidation
//!   that never arrived.
//! - In one process, a key is loaded once at a time however many ask for it
//!   (`shared_load`): neither a popular value that was just dropped nor a
//!   Valkey that is down sends every caller to the database at once.
//!
//! Valkey failing never fails the caller: a value it does not answer for in
//! time is loaded, and an invalidation it does not take is logged, counted
//! (`tokuly.cache.invalidations.missed`) and tried again in the background.
use std::{sync::LazyLock, time::Duration};

use chrono::Utc;
use dashmap::DashMap;
use opentelemetry::{KeyValue, metrics::Counter};
use serde::{Serialize, de::DeserializeOwned};
use uuid::Uuid;

use super::Cache;
use crate::error::{AppError, AppResult};

/// The longest a value is kept; [`Loaded::keep`] is cut to it.
pub const LONGEST_KEEP: Duration = Duration::from_secs(3600);
/// How long a generation outlives its change. Far longer than any database
/// read: a reader that started before the change finds it changed.
const GENERATION_KEEP: Duration = Duration::from_secs(3600);
/// How long an invalidation waits for Valkey before the caller goes on and
/// the rest happens in the background.
const INVALIDATE_TIMEOUT: Duration = Duration::from_secs(1);
/// The waits between further tries of an invalidation, doubling up to the
/// second: that long, values from before the change are believed once Valkey
/// is back.
const RETRY_WAITS: (Duration, Duration) = (Duration::from_millis(100), Duration::from_secs(5));

/// Stores `ARGV[1]` under `KEYS[1]` (for `ARGV[2]` seconds) if the generation
/// `KEYS[2]` is still `ARGV[3]` (empty: no change lately).
const STORE_IF_UNCHANGED: &str = r"
if (redis.call('GET', KEYS[2]) or '') == ARGV[3] then
    redis.call('SET', KEYS[1], ARGV[1], 'EX', ARGV[2])
    return 1
end
return 0";

/// A value as it is kept.
pub trait Kept: Sized {
    fn encode(&self) -> Vec<u8>;
    /// `None` for bytes that are not such a value (treated as nothing kept).
    fn decode(bytes: &[u8]) -> Option<Self>;
}

/// A value kept as JSON.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Json<T>(pub T);

impl<T: Serialize + DeserializeOwned> Kept for Json<T> {
    fn encode(&self) -> Vec<u8> {
        // Never read back as a value should it fail: empty is not JSON.
        serde_json::to_vec(&self.0).unwrap_or_default()
    }

    fn decode(bytes: &[u8]) -> Option<Self> {
        serde_json::from_slice(bytes).ok().map(Self)
    }
}

/// What a loader found.
#[derive(Debug, Clone)]
pub struct Loaded<T> {
    pub value: T,
    /// How long to keep it; `None` answers this caller only.
    pub keep: Option<Duration>,
}

impl<T> Loaded<T> {
    pub fn keep_for(value: T, keep: Duration) -> Self {
        Self { value, keep: Some(keep) }
    }
}

/// One kind of kept value; see the module's description.
#[derive(Clone)]
pub struct ReadThrough {
    cache: Cache,
    /// Names the kind in the log.
    what: &'static str,
    /// How long a reader waits for Valkey before it loads instead.
    timeout: Duration,
}

impl ReadThrough {
    pub fn new(cache: Cache, what: &'static str, timeout: Duration) -> Self {
        Self { cache, what, timeout }
    }

    /// The kept bytes of `keys`, in one round trip; `None` when Valkey did not answer.
    pub async fn get_many(&self, keys: &[&str]) -> Option<Vec<Option<Vec<u8>>>> {
        let mut conn = self.cache.conn();
        let mut mget = redis::cmd("MGET");
        mget.arg(keys);
        self.answer(self.timeout, mget.query_async(&mut conn)).await
    }

    /// The kept value of `key`, or what `load` finds (which is then kept).
    pub async fn get_or_load<T, E, F>(&self, key: &str, load: impl FnOnce() -> F) -> Result<T, E>
    where
        T: Kept + Clone + Send + Sync + 'static,
        E: Clone + Send + Sync + 'static,
        F: Future<Output = Result<Loaded<T>, E>>,
    {
        let found = self.get_many(&[key]).await.map(|mut values| values.pop().flatten());
        self.found_or_load(key, found, load).await
    }

    /// [`Self::get_or_load`] for a key [`Self::get_many`] asked about
    /// already: `found` is its answer for `key`.
    pub async fn found_or_load<T, E, F>(
        &self,
        key: &str,
        found: Option<Option<Vec<u8>>>,
        load: impl FnOnce() -> F,
    ) -> Result<T, E>
    where
        T: Kept + Clone + Send + Sync + 'static,
        E: Clone + Send + Sync + 'static,
        F: Future<Output = Result<Loaded<T>, E>>,
    {
        // Whether Valkey answers: a reader need not wait for it a second time.
        let answers = found.is_some();
        if let Some(value) = found.flatten().and_then(|bytes| T::decode(&bytes)) {
            return Ok(value);
        }
        self.cache
            .loads
            .load(key, || async {
                // Read before the load: that is what makes a change in between show.
                let generation = if answers { self.generation(key).await } else { None };
                let Loaded { value, keep } = load().await?;
                // Without a generation there is no telling whether the value is
                // still true: it goes to those who asked and is not kept.
                if let (Some(generation), Some(keep)) = (generation, keep) {
                    self.store(key, &value, keep, &generation).await;
                }
                Ok(value)
            })
            .await
    }

    async fn generation(&self, key: &str) -> Option<String> {
        let mut conn = self.cache.conn();
        let mut get = redis::cmd("GET");
        get.arg(generation_key(key));
        self.answer(self.timeout, get.query_async::<Option<String>>(&mut conn)).await.map(Option::unwrap_or_default)
    }

    async fn store<T: Kept>(&self, key: &str, value: &T, keep: Duration, generation: &str) {
        let script = redis::Script::new(STORE_IF_UNCHANGED);
        let mut call = script.key(key);
        call.key(generation_key(key)).arg(value.encode()).arg(keep.min(LONGEST_KEEP).as_secs().max(1)).arg(generation);
        let mut conn = self.cache.conn();
        self.answer(self.timeout, call.invoke_async::<i64>(&mut conn)).await;
    }

    /// Has the next reader of each key load it. Call it after the
    /// transaction that changed what they say has committed. Never fails
    /// the caller, whose change is durable already: what Valkey does not
    /// take now is tried again until no value from before can be left. A
    /// caller that is cancelled (its client hung up) leaves it going.
    pub async fn invalidate(&self, keys: &[String]) {
        if keys.is_empty() {
            return;
        }
        let (this, keys) = (self.clone(), keys.to_vec());
        let (settled, first_try) = tokio::sync::oneshot::channel();
        tokio::spawn(async move {
            let done = this.try_invalidate(&keys).await.is_ok();
            let _ = settled.send(());
            if !done {
                this.keep_invalidating(&keys).await;
            }
        });
        let _ = first_try.await;
    }

    async fn keep_invalidating(&self, keys: &[String]) {
        tracing::warn!(what = self.what, keys = keys.len(), "Valkey did not take an invalidation; trying on");
        count_missed(self.what);
        let expired = tokio::time::Instant::now() + LONGEST_KEEP;
        let (mut wait, longest) = RETRY_WAITS;
        while tokio::time::Instant::now() < expired {
            tokio::time::sleep(wait).await;
            if self.try_invalidate(keys).await.is_ok() {
                tracing::info!(what = self.what, keys = keys.len(), "Valkey took the invalidation");
                return;
            }
            wait = (wait * 2).min(longest);
        }
    }

    /// [`Self::invalidate`] once, failing when Valkey does not take it: for
    /// a command that ends right after and tells its operator.
    pub async fn try_invalidate(&self, keys: &[String]) -> AppResult<()> {
        if keys.is_empty() {
            return Ok(());
        }
        // Never a value used before, so that no reader mistakes it for the
        // one it noted (a counter starts over once it has expired).
        let generation = Uuid::new_v4().simple().to_string();
        let mut pipe = redis::pipe();
        for key in keys {
            pipe.set_ex(generation_key(key), &generation, GENERATION_KEEP.as_secs()).ignore();
            pipe.del(key).ignore();
        }
        let mut conn = self.cache.conn();
        self.answer(INVALIDATE_TIMEOUT, pipe.query_async::<()>(&mut conn))
            .await
            .ok_or_else(|| AppError::internal(anyhow::anyhow!("Valkey did not take the change")))
    }

    /// Valkey's answer, or `None` (logged) when there is none in time.
    async fn answer<R>(&self, timeout: Duration, asked: impl Future<Output = redis::RedisResult<R>>) -> Option<R> {
        let error = match tokio::time::timeout(timeout, asked).await {
            Ok(Ok(answer)) => return Some(answer),
            Ok(Err(e)) => e.to_string(),
            Err(_) => "no answer in time".to_owned(),
        };
        if first_this_minute(self.what) {
            tracing::warn!(
                what = self.what,
                error,
                "Valkey does not answer; using the database (logged once a minute)"
            );
        }
        None
    }
}

/// `tokuly.cache.invalidations.missed`: changes Valkey did not hear of at
/// once, by the kind of value. Until it does, readers may be told the old one.
fn count_missed(what: &'static str) {
    static MISSED: LazyLock<Counter<u64>> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .u64_counter("tokuly.cache.invalidations.missed")
            .with_description("Invalidations Valkey did not take at the first try, by kind of value")
            .build()
    });
    MISSED.add(1, &[KeyValue::new("what", what)]);
}

fn generation_key(key: &str) -> String {
    format!("gen:{key}")
}

/// Whether nothing was logged about `what` in the last minute, by this process.
fn first_this_minute(what: &'static str) -> bool {
    static LOGGED_AT: LazyLock<DashMap<&'static str, i64>> = LazyLock::new(DashMap::new);
    let now = Utc::now().timestamp();
    let mut last = LOGGED_AT.entry(what).or_insert(0);
    let first = now - *last >= 60;
    if first {
        *last = now;
    }
    first
}
