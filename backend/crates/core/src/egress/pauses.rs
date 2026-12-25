//! Sites that could not be asked, and for how long they are left alone.
//!
//! A failure to ask (no connection, no answer in time, a server in trouble)
//! says nothing about what was asked for, so nobody may store it as an answer.
//! What it does say is that asking again at once is of no use. That is kept
//! here, apart from any answer and for a short time, as DNS keeps its failures
//! (RFC 2308 section 7, RFC 9520): [`FIRST_PAUSE`], twice as long with every failure after that,
//! at most [`LONGEST_PAUSE`]. A `Retry-After` (RFC 9110 section 10.2.3) makes a
//! pause longer, within the same end.
//!
//! A pause is the **site's** when the site is what failed: it was not reached,
//! or it said that it takes nobody now (429, 503). Any other failure is that of
//! one **address**: a file its server stumbles over must not keep every other
//! file of that server away. An answer, whatever it says, ends both.
//!
//! Without Valkey nothing is paused: a site is asked once too often rather than
//! not at all.
use std::time::Duration;

use sha2::{Digest as _, Sha256};
use url::Url;

use crate::{cache::Cache, host};

/// How long a site or an address is left alone after its first failure.
pub const FIRST_PAUSE: Duration = Duration::from_secs(60);
/// The longest it is left alone, however often it failed and whatever it asks for.
pub const LONGEST_PAUSE: Duration = Duration::from_secs(60 * 60);

/// Begins the next pause and returns its length in seconds. One step on the
/// server, so that requests that failed together count as one failure: whoever comes
/// second finds the pause and is told what is left of it.
///
/// `KEYS`: the pause, the failures in a row. `ARGV`: the first pause, the
/// longest, what the site asks for.
const PAUSE: &str = r"
local left = redis.call('TTL', KEYS[1])
if left > 0 then return left end
local failures = redis.call('INCR', KEYS[2])
local longest = tonumber(ARGV[2])
local wait = math.min(ARGV[1] * 2 ^ math.min(failures - 1, 20), longest)
wait = math.floor(math.max(wait, math.min(tonumber(ARGV[3]), longest)))
redis.call('SET', KEYS[1], '', 'EX', wait)
redis.call('EXPIRE', KEYS[2], wait + longest)
return wait
";

/// A request that failed without an answer to what was asked.
#[derive(Debug, Clone, Copy)]
pub struct Failure<'a> {
    /// The address that was asked for.
    pub asked: &'a Url,
    /// The address whose site failed as a whole, after redirects perhaps
    /// another one than `asked`; `None` when only this address did.
    pub site: Option<&'a Url>,
    /// How long the site asks to be left alone.
    pub retry_after: Option<Duration>,
}

fn of_site(url: &Url) -> String {
    host::server(url)
}

fn of_address(url: &Url) -> String {
    hex::encode(Sha256::digest(url.as_str()))
}

fn pause_key(of: &str) -> String {
    format!("egress:pause:{of}")
}

fn failures_key(of: &str) -> String {
    format!("egress:failures:{of}")
}

/// How much longer `url` is to be left alone, because it or its site could not
/// be asked lately; `None` when it may be asked now.
pub async fn left_alone(cache: &Cache, url: &Url) -> Option<Duration> {
    let mut asked = redis::pipe();
    for of in [of_site(url), of_address(url)] {
        asked.cmd("TTL").arg(pause_key(&of));
    }
    let left: Vec<i64> = match asked.query_async(&mut cache.conn()).await {
        Ok(left) => left,
        Err(error) => {
            tracing::warn!(%error, "whether a site is left alone is not known");
            return None;
        }
    };
    let longest = left.into_iter().max().and_then(|seconds| u64::try_from(seconds).ok())?;
    (longest > 0).then(|| Duration::from_secs(longest))
}

/// Remembers a failure to ask; returns how long nobody asks again.
pub async fn failed(cache: &Cache, failure: Failure<'_>) -> Duration {
    let mut paused = Vec::with_capacity(2);
    let site = failure.site.map(of_site);
    // Behind a redirect both: the address leads there, whoever asks for it.
    if site.as_ref() != Some(&of_site(failure.asked)) {
        paused.push(of_address(failure.asked));
    }
    paused.extend(site);
    let mut wait = 0;
    for of in paused {
        let begun = redis::Script::new(PAUSE)
            .key(pause_key(&of))
            .key(failures_key(&of))
            .arg(FIRST_PAUSE.as_secs())
            .arg(LONGEST_PAUSE.as_secs())
            .arg(failure.retry_after.unwrap_or_default().min(LONGEST_PAUSE).as_secs())
            .invoke_async::<u64>(&mut cache.conn())
            .await;
        match begun {
            Ok(seconds) => wait = wait.max(seconds),
            Err(error) => tracing::warn!(%error, "a site that failed is not left alone"),
        }
    }
    if wait == 0 { FIRST_PAUSE } else { Duration::from_secs(wait) }
}

/// `url` was answered, whatever the answer says: neither it nor its site is in trouble any more.
pub async fn answered(cache: &Cache, url: &Url) {
    let mut over = redis::cmd("DEL");
    for of in [of_site(url), of_address(url)] {
        over.arg(pause_key(&of)).arg(failures_key(&of));
    }
    if let Err(error) = over.query_async::<()>(&mut cache.conn()).await {
        tracing::warn!(%error, "the pause of a site that answers again runs on");
    }
}
