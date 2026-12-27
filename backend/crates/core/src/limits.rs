//! Rate limits, and what becomes of a call that cannot be counted.
//!
//! Every limit is one entry of [`list`], which says what happens while the
//! store of the counters (Valkey) does not answer. There are two kinds and
//! no third:
//!
//! - One that protects an account, money or somebody else's server
//!   **refuses**: guessing passwords must not become free because a counter
//!   is gone. The caller gets [`UNCOUNTED`] (503), not `RATE_LIMITED`: work
//!   in the background drops what is over a limit, and tries again after an
//!   outage.
//! - Every other one **lets the call through**: a guard of the product must
//!   not take the product down with it.
//!
//! It is decided for each call: every call asks Valkey, also right after one
//! that got no answer, so limits count again with the first answer. A Valkey
//! that answers but lost its counts is no outage: they start anew.
//!
//! Either way it is logged, once a minute per limit, and counted
//! (`tokuly.limits.uncounted`). All counting goes through [`Cache::counted`],
//! so that nothing else decides this; a caller only sees a refusal or none.
use std::{fmt::Display, sync::LazyLock, time::Duration};

use opentelemetry::{KeyValue, metrics::Counter};

use crate::{
    cache::Cache,
    error::{AppError, AppResult},
    once_a_minute::OnceAMinute,
};

mod list;

pub use list::*;

/// Why a call is refused that a limit had to count and could not.
pub const UNCOUNTED: &str = "LIMIT_UNCOUNTED";

/// How long a limit that lets through what it cannot count waits for the
/// count: an outage is not to slow down every call by the ten seconds a
/// command may take. One that refuses waits as long as any other command.
const PATIENCE: Duration = Duration::from_millis(500);

/// Counts `ARGV[2]` hits in the window of `KEYS[1]` (`ARGV[1]` seconds) and
/// returns the count; hits over the limit (`ARGV[3]`) are taken back. One step
/// on the server: a counter can never be left without an expiry (a process
/// stopped between an `INCR` and its `EXPIRE` would leave one that only grows,
/// and whoever it counts locked out for good). A counter found without an
/// expiry is given one, which heals those left by releases that counted in two
/// steps.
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

/// What becomes of a call a limit cannot count.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Uncounted {
    Refused,
    LetThrough,
}

/// One limit: what is counted under one name. How many in how long is said
/// where it is counted. Only [`list`] makes them.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Limit {
    name: &'static str,
    uncounted: Uncounted,
}

impl Limit {
    const fn refuses(name: &'static str) -> Self {
        Self { name, uncounted: Uncounted::Refused }
    }

    const fn lets_through(name: &'static str) -> Self {
        Self { name, uncounted: Uncounted::LetThrough }
    }

    pub const fn name(self) -> &'static str {
        self.name
    }

    pub const fn uncounted(self) -> Uncounted {
        self.uncounted
    }

    /// Where Valkey keeps the count of `who`.
    pub fn key(self, who: impl Display) -> String {
        format!("rl:{}:{who}", self.name)
    }

    /// The rule: what a call gets that could not be counted because of `error`.
    fn not_counted(self, error: &dyn Display) -> AppResult<()> {
        static LOGGED: OnceAMinute = OnceAMinute::new();
        static UNCOUNTED_CALLS: LazyLock<Counter<u64>> = LazyLock::new(|| {
            opentelemetry::global::meter("tokuly")
                .u64_counter("tokuly.limits.uncounted")
                .with_description("Calls a rate limit could not count, by limit and what became of them")
                .build()
        });
        let (outcome, answer) = match self.uncounted {
            Uncounted::Refused => ("refused", Err(AppError::unavailable(UNCOUNTED, "try again in a moment"))),
            Uncounted::LetThrough => ("let_through", Ok(())),
        };
        UNCOUNTED_CALLS.add(1, &[KeyValue::new("limit", self.name), KeyValue::new("outcome", outcome)]);
        if LOGGED.is_due(self.name) {
            tracing::warn!(limit = self.name, outcome, %error, "a rate limit could not count (logged once a minute)");
        }
        answer
    }
}

impl Cache {
    /// Fixed-window rate limit: allows `who` `max` hits per `window`.
    /// Returns a `resource_exhausted` error when exceeded, and what the
    /// module says when Valkey does not answer. Always allows when limits
    /// are switched off for this deployment (`TOKULY_RATE_LIMITS=false`).
    pub async fn rate_limit(&self, limit: Limit, who: impl Display, max: u32, window: Duration) -> AppResult<()> {
        self.rate_limit_by(limit, who, 1, max, window).await
    }

    /// [`Self::rate_limit`] for something that counts for `hits`. Refused, it takes nothing of what is left.
    pub async fn rate_limit_by(
        &self,
        limit: Limit,
        who: impl Display,
        hits: u32,
        max: u32,
        window: Duration,
    ) -> AppResult<()> {
        match self.wait_after(limit, limit.key(who), hits, max, window).await? {
            None => Ok(()),
            Some(_) => Err(AppError::rate_limited("RATE_LIMITED", "too many requests, slow down")),
        }
    }

    /// [`Self::rate_limit`] for work that waits for its turn instead of being
    /// refused: `None` when it may go now, else how long until it may ask again.
    pub async fn allowance(
        &self,
        limit: Limit,
        who: impl Display,
        max: u32,
        window: Duration,
    ) -> AppResult<Option<Duration>> {
        self.wait_after(limit, limit.key(who), 1, max, window).await
    }

    /// [`Self::allowance`] for something that counts in several budgets: takes a
    /// place in each of them (limit, who, `max`) in one step, or in none. Else
    /// the first that is full, by its place in the list, and how long until it
    /// opens. Uncounted, it is refused if one of them refuses.
    pub async fn allowance_in_all(
        &self,
        budgets: &[(Limit, String, u32)],
        window: Duration,
    ) -> AppResult<Option<(usize, Duration)>> {
        let limits = || budgets.iter().map(|(limit, ..)| *limit);
        let Some(strictest) = limits().find(|limit| limit.uncounted == Uncounted::Refused).or(limits().next()) else {
            return Ok(None);
        };
        let counted: Option<(usize, i64)> = self
            .counted(strictest, async {
                let script = redis::Script::new(COUNT_IN_ALL);
                let mut call = script.prepare_invoke();
                call.arg(window.as_secs().max(1));
                for (limit, who, max) in budgets {
                    call.key(limit.key(who)).arg(max);
                }
                call.invoke_async(&mut self.conn()).await
            })
            .await?;
        Ok(counted.and_then(|(full, left)| Some((full.checked_sub(1)?, Duration::from_millis(left.max(0) as u64)))))
    }

    /// Whether `who` has `max` hits already, without counting one: for a
    /// limit that counts only what went wrong.
    pub async fn is_used_up(&self, limit: Limit, who: impl Display, max: u32) -> AppResult<bool> {
        let key = limit.key(who);
        let count: Option<Option<i64>> =
            self.counted(limit, async { redis::cmd("GET").arg(&key).query_async(&mut self.conn()).await }).await?;
        Ok(count.flatten().is_some_and(|count| count >= i64::from(max)))
    }

    async fn wait_after(
        &self,
        limit: Limit,
        key: String,
        hits: u32,
        max: u32,
        window: Duration,
    ) -> AppResult<Option<Duration>> {
        let counted: Option<(i64, u64)> = self
            .counted(limit, async {
                redis::Script::new(COUNT_IN_WINDOW)
                    .key(&key)
                    .arg(window.as_secs().max(1))
                    .arg(hits)
                    .arg(max)
                    .invoke_async(&mut self.conn())
                    .await
            })
            .await?;
        Ok(counted.and_then(|(count, left)| (count > i64::from(max)).then(|| Duration::from_millis(left))))
    }

    /// Runs `count`, the commands that count a call against `limit`, for a
    /// limit [`Self::rate_limit`] cannot express. `None` lets the call
    /// through: limits are switched off, or it could not be counted and
    /// `limit` lets such calls through. If it refuses them, this fails.
    pub async fn counted<T>(
        &self,
        limit: Limit,
        count: impl Future<Output = redis::RedisResult<T>>,
    ) -> AppResult<Option<T>> {
        self.counted_within(limit, PATIENCE, count).await
    }

    /// [`Self::counted`] for a limit that lets calls through after `patience`.
    pub(crate) async fn counted_within<T>(
        &self,
        limit: Limit,
        patience: Duration,
        count: impl Future<Output = redis::RedisResult<T>>,
    ) -> AppResult<Option<T>> {
        if !self.enforces_rate_limits() {
            return Ok(None);
        }
        let counted = if limit.uncounted == Uncounted::Refused || self.waits_for_counts() {
            count.await
        } else {
            match tokio::time::timeout(patience, count).await {
                Ok(counted) => counted,
                Err(_) => return limit.not_counted(&"no answer in time").map(|()| None),
            }
        };
        match counted {
            Ok(counted) => Ok(Some(counted)),
            Err(error) => limit.not_counted(&error).map(|()| None),
        }
    }
}

#[cfg(test)]
mod tests {
    use std::{collections::HashSet, fs, path::Path};

    use super::*;

    /// The limits that refuse what they cannot count: those in front of an
    /// account, money or somebody else's server. Moving one in or out of
    /// here is a decision about safety, not a detail of the table.
    const REFUSING: &[&str] = &[
        // admin
        "admin-addresses",
        "admin-reveals",
        "admin-sanction",
        "appeal-token:ip",
        // ask
        "ask:hint",
        // chat
        "chat-ai",
        "chat-bot",
        "chat-bot-conversation",
        "chat-bot-summary",
        // community
        "community:reveal",
        // dev
        "dev-app-payment",
        "dev-consent-approve",
        "dev-device-start",
        "dev-mini-app-authorize",
        "dev-oauth",
        "dev-secret-rotate",
        "dev-token-create",
        "dev-user-code",
        "dev-webhook-challenge",
        "dev-webhook-challenge-host",
        "dev-webhook-create",
        "dev-webhook-host",
        "dev-webhook-out",
        "dev-webhook-ping",
        "dev-webhook-replay",
        "dev-webhook-rotate",
        "dev-webhook-update",
        // federation
        "federation:fetch",
        // feed
        "feed:news-refresh",
        // geo
        "geo-directions",
        "geo-geocode",
        "geo-place-search",
        // identity
        "challenge:ip",
        "confirm-pw",
        "confirm-pw-day",
        "devcode:user",
        "device-accounts",
        "devlogin:ip",
        "devpoll",
        "email-change",
        "handoff",
        "handoff:ip",
        "link-check-new",
        "link-recheck",
        "passkey:finish:ip",
        "passkey:ip",
        "reset:finish:ip",
        "reset:ip",
        "reset:user",
        "signin:id",
        "signin:ip",
        "signin:user",
        "signup",
        "signup:invite",
        "switch:ip",
        "switch:session",
        "totp",
        "totp-day",
        "verify-mail",
        // live
        "live-gift",
        // media
        "media:link-image-host",
        "media:preview-host",
        "media:remote-av-host",
        "media:remote-icon-host",
        "media:remote-image-host",
        "media:remote-video-host",
        "media:text-walk",
        // quest
        "quest:claim",
        "quest:restore",
        // social
        "match-contacts",
        "match-contacts-day",
        "match-contacts-distinct",
        // stamp
        "stamp-buy",
        // wallet
        "wallet:confirm",
        "wallet:daily-bonus",
        "wallet:payout-request",
        "wallet:purchase",
        "wallet:spending-limit",
    ];

    #[test]
    fn what_refuses_without_a_count_is_decided_by_name() {
        let refusing: HashSet<_> =
            list::ALL.iter().filter(|(_, l)| l.uncounted() == Uncounted::Refused).map(|(_, l)| l.name()).collect();
        assert_eq!(refusing, REFUSING.iter().copied().collect());
    }

    #[test]
    fn no_two_limits_share_a_count() {
        let mut names = HashSet::new();
        for (constant, limit) in list::ALL {
            assert!(names.insert(limit.name()), "{} is there twice", limit.name());
            assert_eq!(*constant, limit.name().replace([':', '-'], "_").to_uppercase(), "named after what is counted");
        }
    }

    /// Every limit of the table is used, and nothing counts beside the table.
    #[test]
    fn the_table_is_what_the_code_uses() {
        fn sources(folder: &Path, found: &mut String) {
            for entry in fs::read_dir(folder).unwrap() {
                let path = entry.unwrap().path();
                if path.is_dir() {
                    sources(&path, found);
                } else if path.extension().is_some_and(|extension| extension == "rs") {
                    found.push_str(&fs::read_to_string(&path).unwrap());
                }
            }
        }
        let mut code = String::new();
        for domain in fs::read_dir(Path::new(env!("CARGO_MANIFEST_DIR")).join("..")).unwrap() {
            let src = domain.unwrap().path().join("src");
            if src.is_dir() {
                sources(&src, &mut code);
            }
        }
        let used: HashSet<&str> = code
            .split("limits::")
            .skip(1)
            .map(|rest| {
                rest.split(|c: char| !c.is_ascii_uppercase() && !c.is_ascii_digit() && c != '_').next().unwrap()
            })
            .collect();
        let unused: Vec<_> = list::ALL.iter().filter(|(constant, _)| !used.contains(constant)).collect();
        assert!(unused.is_empty(), "nothing counts these: {unused:?}");
        assert_eq!(code.matches(concat!("\"r", "l:")).count(), 1, "a count kept beside the table");
    }
}
