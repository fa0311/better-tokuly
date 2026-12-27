//! Contracts between the realtime gateway and the domains.
//!
//! The gateway knows nothing about friends, conversations or ghost mode. It
//! records who is connected and forwards what clients say onto the bus; the
//! owning domain reacts:
//!
//! | Subject (core NATS unless noted) | Payload | Consumer |
//! |---|---|---|
//! | `sys.presence` | [`PresenceChange`] | social → `PresenceEvent` to friends |
//! | `loc.sample.<user>` (JetStream `LOCATIONS`) | [`LocationReport`] | geo pipeline |
//! | `sys.typing` | [`TypingSignal`] | chat → typing indicators |
//! | `sys.conversation_presence` | [`ConversationPresenceSignal`] | chat → co-presence |
//!
//! Online state itself lives in Valkey and is readable by anyone through
//! [`is_online`] / [`online_among`]; topic audience sizes through
//! [`topic_audience`].
use std::collections::HashSet;

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{bus::Bus, cache::Cache, error::AppResult};

pub const PRESENCE_SUBJECT: &str = "sys.presence";
pub const TYPING_SUBJECT: &str = "sys.typing";
pub const CONVERSATION_PRESENCE_SUBJECT: &str = "sys.conversation_presence";
/// Prefix of the durable location subjects; the full subject ends with the user ID.
pub const LOCATION_SUBJECT_PREFIX: &str = "loc.sample";

/// How long an "online" marker survives without a heartbeat from the gateway.
pub const ONLINE_TTL_SECONDS: u64 = 75;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PresenceChange {
    pub user_id: Uuid,
    /// At least one connection has the app in the foreground.
    pub online: bool,
    pub at: DateTime<Utc>,
}

/// A location sample received from a device, on its way to the geo pipeline.
///
/// `S` is `tokuly_proto::geo::LocationSample`. The gateway and the geo
/// pipeline name it; this crate does not, so that what every crate builds on
/// does not compile the geo API.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LocationReport<S> {
    pub user_id: Uuid,
    /// The session the sample came in on: the device, as far as the server
    /// can tell devices apart. `None` when there is none (simulators, tools).
    #[serde(default)]
    pub session_id: Option<Uuid>,
    pub received_at: DateTime<Utc>,
    pub sample: S,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TypingSignal {
    pub user_id: Uuid,
    pub conversation_id: Uuid,
    pub typing: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ConversationPresenceSignal {
    pub user_id: Uuid,
    pub conversation_id: Uuid,
    pub present: bool,
}

fn online_key(user_id: Uuid) -> String {
    format!("rt:online:{}", user_id.simple())
}

fn last_seen_key(user_id: Uuid) -> String {
    format!("rt:seen:{}", user_id.simple())
}

fn topic_key(topic: &str) -> String {
    format!("rt:topic:{topic}")
}

/// The people one gateway reports for a topic.
fn topic_people_key(topic: &str, instance: &str) -> String {
    format!("rt:topic-people:{topic}:{instance}")
}

fn uncounted_key(topic: &str) -> String {
    format!("rt:topic-uncounted:{topic}")
}

/// Marks a user online (or refreshes the marker). Called by the gateway on
/// connect, on foreground transitions and on every heartbeat.
pub async fn mark_online(cache: &Cache, user_id: Uuid) -> AppResult<()> {
    mark_online_for(cache, user_id, std::time::Duration::from_secs(ONLINE_TTL_SECONDS)).await
}

/// [`mark_online`] with a marker that survives this long without another: for whoever has no heartbeat (tests).
pub async fn mark_online_for(cache: &Cache, user_id: Uuid, ttl: std::time::Duration) -> AppResult<()> {
    cache.set_string(&online_key(user_id), "1", Some(ttl)).await?;
    cache
        .set_string(
            &last_seen_key(user_id),
            &Utc::now().timestamp().to_string(),
            Some(std::time::Duration::from_secs(90 * 24 * 3600)),
        )
        .await
}

/// Marks a user offline (last foreground connection went away).
pub async fn mark_offline(cache: &Cache, user_id: Uuid) -> AppResult<()> {
    cache.del(&online_key(user_id)).await?;
    cache
        .set_string(
            &last_seen_key(user_id),
            &Utc::now().timestamp().to_string(),
            Some(std::time::Duration::from_secs(90 * 24 * 3600)),
        )
        .await
}

/// Whether the user has the app open right now.
pub async fn is_online(cache: &Cache, user_id: Uuid) -> AppResult<bool> {
    cache.exists(&online_key(user_id)).await
}

/// The subset of `user_ids` that is online right now.
pub async fn online_among(cache: &Cache, user_ids: &[Uuid]) -> AppResult<Vec<Uuid>> {
    if user_ids.is_empty() {
        return Ok(Vec::new());
    }
    let keys: Vec<String> = user_ids.iter().map(|id| online_key(*id)).collect();
    let values: Vec<Option<String>> = redis::cmd("MGET").arg(&keys).query_async(&mut cache.conn()).await?;
    Ok(user_ids.iter().zip(values).filter(|(_, v)| v.is_some()).map(|(id, _)| *id).collect())
}

/// When the user was last seen online (now, if they are online).
pub async fn last_seen(cache: &Cache, user_id: Uuid) -> AppResult<Option<DateTime<Utc>>> {
    Ok(cache
        .get_string(&last_seen_key(user_id))
        .await?
        .and_then(|s| s.parse::<i64>().ok())
        .and_then(|s| DateTime::from_timestamp(s, 0)))
}

/// Publishes a presence transition for the social domain to fan out.
pub async fn announce(bus: &Bus, change: &PresenceChange) -> AppResult<()> {
    bus.publish(PRESENCE_SUBJECT, serde_json::to_vec(change).unwrap_or_default()).await
}

/// Hands a location sample to the geo pipeline (durable).
pub async fn submit_location<S: Serialize>(bus: &Bus, report: &LocationReport<S>) -> AppResult<()> {
    let subject = format!("{LOCATION_SUBJECT_PREFIX}.{}", report.user_id.simple());
    bus.publish(subject, serde_json::to_vec(report).unwrap_or_default()).await
}

/// How long one gateway's audience report stays valid without a refresh.
/// A gateway that died stops refreshing, so its viewers age out by themselves.
pub const AUDIENCE_TTL_SECONDS: i64 = 90;

/// Who follows a topic on one gateway. A person is one however many
/// connections they have, on however many gateways; a connection nobody is
/// signed in on is one by itself.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct TopicAudience {
    pub people: HashSet<Uuid>,
    pub anonymous: usize,
}

impl TopicAudience {
    pub fn is_empty(&self) -> bool {
        self.people.is_empty() && self.anonymous == 0
    }
}

/// Reports who follows a topic on one gateway instance, in place of what the
/// instance reported before. Gateways refresh their reports periodically; an
/// empty one withdraws the report.
pub async fn set_topic_audience(cache: &Cache, topic: &str, instance: &str, audience: &TopicAudience) -> AppResult<()> {
    let (key, people) = (topic_key(topic), topic_people_key(topic, instance));
    let mut pipe = redis::pipe();
    pipe.atomic().cmd("DEL").arg(&people).ignore();
    if audience.is_empty() {
        pipe.cmd("HDEL").arg(&key).arg(instance).ignore();
    } else {
        // Each report carries its own timestamp so readers can ignore stale instances.
        let value = format!("{}:{}", audience.anonymous, Utc::now().timestamp());
        pipe.cmd("HSET").arg(&key).arg(instance).arg(value).ignore();
        pipe.cmd("EXPIRE").arg(&key).arg(AUDIENCE_TTL_SECONDS * 2).ignore();
        if !audience.people.is_empty() {
            let members: Vec<&[u8]> = audience.people.iter().map(|user| user.as_bytes().as_slice()).collect();
            pipe.cmd("SADD").arg(&people).arg(members).ignore();
            pipe.cmd("EXPIRE").arg(&people).arg(AUDIENCE_TTL_SECONDS * 2).ignore();
        }
    }
    pipe.query_async::<()>(&mut cache.conn()).await?;
    Ok(())
}

/// Counts the members of several sets once each, where the sets are.
const COUNT_PEOPLE: &str = "return #redis.call('SUNION', unpack(KEYS))";

/// How many follow a topic across all live gateways (e.g. `live:<stream_id>`
/// → concurrent viewers), each person once ([`TopicAudience`]). Reports from
/// gateways that stopped refreshing are ignored and cleaned up.
pub async fn topic_audience(cache: &Cache, topic: &str) -> AppResult<i64> {
    let key = topic_key(topic);
    let mut conn = cache.conn();
    let reports: Vec<(String, String)> = redis::cmd("HGETALL").arg(&key).query_async(&mut conn).await?;
    let now = Utc::now().timestamp();
    let mut anonymous = 0;
    let (mut people, mut stale) = (Vec::new(), Vec::new());
    for (instance, value) in reports {
        match parse_audience_report(&value) {
            Some((count, reported_at)) if now - reported_at <= AUDIENCE_TTL_SECONDS => {
                anonymous += count;
                people.push(topic_people_key(topic, &instance));
            }
            _ => stale.push(instance),
        }
    }
    if !stale.is_empty() {
        redis::cmd("HDEL").arg(&key).arg(&stale).query_async::<()>(&mut conn).await?;
    }
    let people: i64 = match people.as_slice() {
        [] => 0,
        [one] => redis::cmd("SCARD").arg(one).query_async(&mut conn).await?,
        several => {
            let script = redis::Script::new(COUNT_PEOPLE);
            let mut call = script.prepare_invoke();
            for key in several {
                call.key(key);
            }
            call.invoke_async(&mut conn).await?
        }
    };
    Ok(anonymous + people)
}

/// How long a topic's uncounted users are kept without being named again.
pub const UNCOUNTED_TTL_SECONDS: i64 = 86_400;

/// Names users whose connections a topic's audience leaves out: the people
/// behind what the topic is about rather than its audience (a live stream's
/// streamer, whose studio and control room follow the stream's topic).
/// Kept for [`UNCOUNTED_TTL_SECONDS`]; the owner of the topic names them
/// again while it matters.
pub async fn set_topic_uncounted(cache: &Cache, topic: &str, users: &[Uuid]) -> AppResult<()> {
    if users.is_empty() {
        return Ok(());
    }
    let key = uncounted_key(topic);
    let members: Vec<String> = users.iter().map(Uuid::to_string).collect();
    redis::pipe()
        .cmd("SADD")
        .arg(&key)
        .arg(&members)
        .ignore()
        .cmd("EXPIRE")
        .arg(&key)
        .arg(UNCOUNTED_TTL_SECONDS)
        .ignore()
        .query_async::<()>(&mut cache.conn())
        .await?;
    Ok(())
}

/// The users a topic's audience leaves out ([`set_topic_uncounted`]); read
/// by the gateways whenever they count the topic.
pub async fn topic_uncounted(cache: &Cache, topic: &str) -> AppResult<HashSet<Uuid>> {
    let members: Vec<String> = redis::cmd("SMEMBERS").arg(uncounted_key(topic)).query_async(&mut cache.conn()).await?;
    Ok(members.iter().filter_map(|member| member.parse().ok()).collect())
}

/// Parses the `"<anonymous connections>:<unix seconds>"` of an audience report.
fn parse_audience_report(value: &str) -> Option<(i64, i64)> {
    let (count, reported_at) = value.split_once(':')?;
    Some((count.parse().ok()?, reported_at.parse().ok()?))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn audience_reports_parse_or_are_rejected() {
        assert_eq!(parse_audience_report("12:1800000000"), Some((12, 1_800_000_000)));
        assert_eq!(parse_audience_report("12"), None);
        assert_eq!(parse_audience_report("x:1"), None);
        assert_eq!(parse_audience_report(""), None);
    }
}
