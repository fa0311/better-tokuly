//! Who is watching: the audience of a stream, kept in Valkey.
//!
//! Three sources say how many people watch a stream, and none of them sees
//! everyone:
//!
//! - **media readers**: whoever reads the stream's path on the media server
//!   (an HLS session, a WebRTC session or an RTMP/SRT reader). Counts
//!   players outside the app (VLC, OBS), misses a paused player;
//! - **the realtime topic**: whoever is subscribed to `live:<stream>`.
//!   Counts everyone with the stream page open;
//! - **heartbeats**: players calling `ReportWatching`, kept here as a sorted
//!   set per stream (member = viewer, score = last report). Also the only
//!   source that knows *who* watches (the streamer's viewer list).
//!
//! One person usually shows up in all three, so the viewer count is the
//! largest of them, not their sum ([`viewers`]). In each of them somebody
//! signed in is one viewer on however many devices and sessions; whoever is
//! not counts by session, and a player that opens the stream again keeps its
//! place ([`crate::place`]).
//!
//! The streamer is no viewer of their own stream, in none of the three: their
//! media sessions are known by the token in their URLs and left out (`Live::viewing_readers`); the topic leaves their connections out
//! ([`leave_out_streamer`]); their own heartbeats mark the dashboard open
//! instead. Only the streamer opens a stream's control room, so nobody else
//! is left out.
//!
//! | Key | Type | Purpose |
//! |---|---|---|
//! | `live:watching:<stream>` | sorted set, TTL 10 min | viewers by last heartbeat |
//! | `live:joined:<stream>` | sorted set, TTL 10 min | the same viewers by when they came (milliseconds): the order of the viewer list, which no heartbeat changes |
//! | `live:dashboard:<stream>` | marker, TTL 3 heartbeats | the streamer has their dashboard open |
use std::{collections::HashMap, time::Duration};

use tokuly_core::{prelude::*, presence};

use crate::streams::{StreamRow, topic};

/// A heartbeat counts for this many report intervals.
pub const MISSED_REPORTS: u32 = 3;

fn watching_key(stream_id: Uuid) -> String {
    format!("live:watching:{stream_id}")
}

fn joined_key(stream_id: Uuid) -> String {
    format!("live:joined:{stream_id}")
}

fn dashboard_key(stream_id: Uuid) -> String {
    format!("live:dashboard:{stream_id}")
}

/// A viewer as the audience set names them.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ViewerKey {
    User(Uuid),
    /// An anonymous client: a keyed hash of its client ID and address.
    Guest(String),
}

impl ViewerKey {
    /// A guest key for `client_id` at `ip`.
    pub fn guest(core: &Core, client_id: &str, ip: &str) -> Self {
        let mac = core.keys.mac("live/viewer", format!("{client_id}\n{ip}").as_bytes());
        Self::Guest(hex::encode(&mac[..12]))
    }

    pub fn member(&self) -> String {
        match self {
            Self::User(id) => format!("u:{id}"),
            Self::Guest(hash) => format!("g:{hash}"),
        }
    }

    /// The name analytics events carry (`video.watch` uses the same shape).
    pub fn analytics_name(&self) -> String {
        match self {
            Self::User(id) => id.to_string(),
            Self::Guest(hash) => format!("guest:{hash}"),
        }
    }
}

/// How long a heartbeat keeps a viewer in the audience.
pub fn ttl_seconds(report_interval_seconds: u32) -> i64 {
    i64::from(report_interval_seconds * MISSED_REPORTS)
}

/// Notes a heartbeat, and when the viewer came if they were not in the audience
/// (never, or longer ago than a heartbeat counts). Answers their previous heartbeat.
const HEARTBEAT: &str = r#"
local previous = redis.call('ZSCORE', KEYS[1], ARGV[1])
if not previous or tonumber(previous) < tonumber(ARGV[3]) or not redis.call('ZSCORE', KEYS[2], ARGV[1]) then
  redis.call('ZADD', KEYS[2], ARGV[4], ARGV[1])
end
redis.call('ZADD', KEYS[1], ARGV[2], ARGV[1])
redis.call('EXPIRE', KEYS[1], 600)
redis.call('EXPIRE', KEYS[2], 600)
return previous
"#;

/// Records a heartbeat. Returns the seconds since the viewer's previous
/// one, or `None` when they were not in the audience (a new viewer).
pub async fn heartbeat(
    core: &Core,
    stream_id: Uuid,
    viewer: &ViewerKey,
    report_interval_seconds: u32,
) -> AppResult<Option<i64>> {
    let at = now();
    let now = at.timestamp();
    let ttl = ttl_seconds(report_interval_seconds);
    let previous: Option<f64> = redis::Script::new(HEARTBEAT)
        .key(watching_key(stream_id))
        .key(joined_key(stream_id))
        .arg(viewer.member())
        .arg(now)
        .arg(now - ttl)
        .arg(at.timestamp_millis())
        .invoke_async(&mut core.cache.conn())
        .await?;
    Ok(previous.map(|at| now - at as i64).filter(|elapsed| (0..=ttl).contains(elapsed)))
}

/// Anonymous viewers one address may have in one audience at a time.
/// Guests are whatever client ID a request names, so without a cap one
/// machine could be a crowd. (People behind one shared address beyond
/// this number are not counted unless they sign in.)
pub const MAX_GUESTS_PER_ADDRESS: i64 = 5;

fn guests_key(stream_id: Uuid, group: &str) -> String {
    format!("live:guests:{stream_id}:{group}")
}

/// The group an address is capped with: the address itself for IPv4, its
/// /64 network for IPv6 (one subscriber usually has a whole /64).
pub fn address_group(ip: &str) -> String {
    match ip.parse::<std::net::IpAddr>() {
        Ok(std::net::IpAddr::V6(v6)) => match v6.to_ipv4_mapped() {
            Some(v4) => v4.to_string(),
            None => {
                let s = v6.segments();
                format!("{:x}:{:x}:{:x}:{:x}::/64", s[0], s[1], s[2], s[3])
            }
        },
        Ok(std::net::IpAddr::V4(v4)) => v4.to_string(),
        Err(_) => "unknown".to_owned(),
    }
}

/// Decides in one step whether a guest may be (or stay) in the audience:
/// already counted for its address group, or the group has room.
const ADMIT_GUEST: &str = r#"
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', '(' .. ARGV[1])
if redis.call('ZSCORE', KEYS[1], ARGV[3]) or redis.call('ZCARD', KEYS[1]) < tonumber(ARGV[4]) then
  redis.call('ZADD', KEYS[1], ARGV[2], ARGV[3])
  redis.call('EXPIRE', KEYS[1], 600)
  return 1
end
return 0
"#;

/// Whether the guest `viewer` at `ip` counts towards the audience: at most
/// [`MAX_GUESTS_PER_ADDRESS`] guests per address group and stream do.
pub async fn admit_guest(
    core: &Core,
    stream_id: Uuid,
    ip: &str,
    viewer: &ViewerKey,
    report_interval_seconds: u32,
) -> AppResult<bool> {
    let now = now().timestamp();
    let admitted: i64 = redis::Script::new(ADMIT_GUEST)
        .key(guests_key(stream_id, &address_group(ip)))
        .arg(now - ttl_seconds(report_interval_seconds))
        .arg(now)
        .arg(viewer.member())
        .arg(MAX_GUESTS_PER_ADDRESS)
        .invoke_async(&mut core.cache.conn())
        .await?;
    Ok(admitted == 1)
}

/// Takes a viewer out of the audience again.
pub async fn forget(core: &Core, stream_id: Uuid, viewer: &ViewerKey) -> AppResult<()> {
    let member = viewer.member();
    redis::pipe()
        .cmd("ZREM")
        .arg(watching_key(stream_id))
        .arg(&member)
        .ignore()
        .cmd("ZREM")
        .arg(joined_key(stream_id))
        .arg(&member)
        .ignore()
        .query_async::<()>(&mut core.cache.conn())
        .await?;
    Ok(())
}

/// Drops whoever stopped reporting from both sets, and counts who is left.
const COUNT: &str = r#"
for _, member in ipairs(redis.call('ZRANGEBYSCORE', KEYS[1], '-inf', '(' .. ARGV[1])) do
  redis.call('ZREM', KEYS[1], member)
  redis.call('ZREM', KEYS[2], member)
end
return redis.call('ZCARD', KEYS[1])
"#;

/// Viewers whose last heartbeat is recent enough.
pub async fn heartbeat_count(core: &Core, stream_id: Uuid, report_interval_seconds: u32) -> AppResult<i64> {
    Ok(redis::Script::new(COUNT)
        .key(watching_key(stream_id))
        .key(joined_key(stream_id))
        .arg(now().timestamp() - ttl_seconds(report_interval_seconds))
        .invoke_async(&mut core.cache.conn())
        .await?)
}

/// A signed-in viewer in the audience.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Watcher {
    pub user_id: Uuid,
    /// When they came, in epoch milliseconds: it stays the same for as long as they keep reporting.
    pub joined_ms: i64,
    /// Their last heartbeat.
    pub last_seen_at: Time,
}

impl Watcher {
    /// Their place in the viewer list.
    pub fn place(&self) -> (i64, Uuid) {
        (self.joined_ms, self.user_id)
    }
}

/// Signed-in viewers in the audience, whoever came first at the start: a place
/// ([`Watcher::place`]) nobody loses by a heartbeat, so a list read in pages
/// misses nobody who stays.
pub async fn watching_users(core: &Core, stream_id: Uuid, report_interval_seconds: u32) -> AppResult<Vec<Watcher>> {
    let cutoff = now().timestamp() - ttl_seconds(report_interval_seconds);
    let (reported, joined): (Vec<(String, f64)>, HashMap<String, f64>) = redis::pipe()
        .cmd("ZRANGE")
        .arg(watching_key(stream_id))
        .arg(cutoff)
        .arg("+inf")
        .arg("BYSCORE")
        .arg("WITHSCORES")
        .cmd("ZRANGE")
        .arg(joined_key(stream_id))
        .arg(0)
        .arg(-1)
        .arg("WITHSCORES")
        .query_async(&mut core.cache.conn())
        .await?;
    let mut watchers: Vec<Watcher> = reported
        .into_iter()
        .filter_map(|(member, at)| {
            Some(Watcher {
                user_id: member.strip_prefix("u:")?.parse().ok()?,
                joined_ms: *joined.get(&member)? as i64,
                last_seen_at: chrono::DateTime::from_timestamp(at as i64, 0)?,
            })
        })
        .collect();
    watchers.sort_by_key(Watcher::place);
    Ok(watchers)
}

/// The viewer count: the largest of the three sources.
pub async fn viewers(core: &Core, stream_id: Uuid, media_readers: i64, report_interval_seconds: u32) -> AppResult<i64> {
    let subscribed = presence::topic_audience(&core.cache, &topic(stream_id)).await?;
    let reporting = heartbeat_count(core, stream_id, report_interval_seconds).await?;
    Ok(media_readers.max(subscribed).max(reporting).max(0))
}

/// Forgets the audience of a stream that is over.
pub async fn clear(core: &Core, stream_id: Uuid) -> AppResult<()> {
    core.cache.del(&watching_key(stream_id)).await?;
    core.cache.del(&joined_key(stream_id)).await?;
    core.cache.del(&dashboard_key(stream_id)).await
}

/// Notes that the streamer has the dashboard of their stream open.
pub async fn mark_dashboard_open(core: &Core, stream: &StreamRow, report_interval_seconds: u32) -> AppResult<()> {
    leave_out_streamer(core, stream).await?;
    let ttl = Duration::from_secs(ttl_seconds(report_interval_seconds) as u64);
    core.cache.set_string(&dashboard_key(stream.id), "1", Some(ttl)).await
}

/// Leaves the streamer's own connections to the stream's topic (the
/// studio, the control room) out of its audience. Said when the stream is
/// created and again while it matters (the streamer's dashboard, every
/// sample on air), since the gateways forget it after a day.
pub async fn leave_out_streamer(core: &Core, stream: &StreamRow) -> AppResult<()> {
    presence::set_topic_uncounted(&core.cache, &topic(stream.id), &[stream.owner_id]).await
}

/// Whether the streamer is looking at the dashboard of their stream.
pub async fn dashboard_open(core: &Core, stream_id: Uuid) -> AppResult<bool> {
    core.cache.exists(&dashboard_key(stream_id)).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn viewer_keys_name_users_and_guests_apart() {
        let id = Uuid::now_v7();
        assert_eq!(ViewerKey::User(id).member(), format!("u:{id}"));
        assert_eq!(ViewerKey::User(id).analytics_name(), id.to_string());
        let guest = ViewerKey::Guest("abc123".into());
        assert_eq!(guest.member(), "g:abc123");
        assert_eq!(guest.analytics_name(), "guest:abc123");
        assert_eq!(ttl_seconds(15), 45);
    }

    #[test]
    fn addresses_are_capped_per_host_or_per_ipv6_network() {
        assert_eq!(address_group("203.0.113.7"), "203.0.113.7");
        assert_eq!(address_group("2001:db8:1:2:aaaa:bbbb:cccc:dddd"), "2001:db8:1:2::/64");
        assert_eq!(address_group("2001:db8:1:2::1"), address_group("2001:db8:1:2:ffff::9"));
        assert_ne!(address_group("2001:db8:1:3::1"), address_group("2001:db8:1:2::1"));
        assert_eq!(address_group("::ffff:203.0.113.7"), "203.0.113.7");
        assert_eq!(address_group(""), "unknown");
    }
}
