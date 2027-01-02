//! Domain events: the transactional outbox and durable consumers.
//!
//! A domain emits an event inside the same database transaction as the state
//! change ([`emit`]). The outbox relay ([`run_outbox_relay`]) moves rows to the
//! `EVENTS` JetStream stream, and any number of services consume them with
//! [`consume`] — notifications, the activity log, search indexing, analytics.
//! Delivery is at-least-once; consumers must be idempotent (event IDs are
//! stable).
//!
//! Events with the same [`Key`] reach each consumer in the order their
//! transactions committed, one at a time, across every instance of it:
//!
//! - the outbox numbers its rows (`seq`) while their transaction commits, one
//!   transaction at a time in each partition (the trigger `outbox_order`), and
//!   one relay at a time publishes them in that order;
//! - the subject is `evt.<partition>.<topic>`, the partition a function of the
//!   key ([`PARTITIONS`]);
//! - a consumer is one JetStream consumer per partition, each with a single
//!   event in flight. An event that fails holds its partition until it is
//!   handled or buried ([`crate::dead_letters`]).
//!
//! The order is that of the commits, whatever the transactions locked. What an
//! event *says* fits that order only when the producer locked the entity
//! before it read what it reports.
//!
//! The order ends for an event that was buried and redriven: that one arrives
//! late. A handler that must be right even then keeps [`Event::committed_at`]
//! of the last change it applied and leaves out an older one.
//!
//! Topics are dotted lowercase names `<domain>.<entity>.<verb>`, e.g.
//! `social.friend.accepted`. The payload is JSON; the producing crate exposes
//! the payload struct in its `events` module. See `docs/develop/backend/cross-domain.md`.
mod consumer;
pub(crate) mod relay;
mod signal;

use chrono::{DateTime, Utc};
use connectrpc::ErrorCode;
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use sqlx::{PgConnection, PgExecutor};
use uuid::Uuid;

pub(crate) use self::{consumer::parse_name as parse_consumer_name, signal::Written};
pub use self::{
    consumer::{ConsumeOptions, consume},
    relay::run_outbox_relay,
};
use crate::{
    bus::Bus,
    error::{AppError, AppResult},
};

/// Into how many partitions events are divided by their key: at most this
/// many are in flight at a time per consumer.
///
/// Changing it moves keys to other partitions while events of theirs are
/// still unhandled in the old ones, and the two are not ordered with each
/// other. A change therefore needs what the introduction of partitions had:
/// a release that drains what was published under the old number before (or
/// next to, with handlers that stand the crossing) reading the new one. The
/// function `outbox_partition` of the database follows it. Fewer
/// partitions also leave consumers (`<durable>-p<k>`) and buried letters
/// behind on numbers nobody reads.
pub const PARTITIONS: u8 = 16;

/// What an event is about, for the order it is handed out in: events with the
/// same key arrive in the order their transactions committed.
///
/// The key is the entity the event is about, whose row the emitting
/// transaction locks or updates, so that what it reports is still so when it
/// commits. The kind
/// names that entity (`"note"`, `"user"`): every producer of a topic uses the
/// same one, which `crates/server/src/event_keys.rs` checks against the table in
/// `docs/develop/backend/cross-domain.md`. Only the ID is stored.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Key {
    kind: &'static str,
    id: Option<Uuid>,
}

impl Key {
    /// The entity of `kind` with this ID.
    pub fn of(kind: &'static str, id: Uuid) -> Self {
        Self { kind, id: Some(id) }
    }

    /// A relation between two users, whichever way round: the lower ID, for
    /// transactions that lock the pair.
    pub fn pair(a: Uuid, b: Uuid) -> Self {
        Self::of("pair", a.min(b))
    }

    /// Nothing in particular: the event has no order with any other.
    pub fn none() -> Self {
        Self { kind: "none", id: None }
    }

    pub fn id(&self) -> Option<Uuid> {
        self.id
    }

    pub fn kind(&self) -> &'static str {
        self.kind
    }

    /// The partition of the events with this key; `None` without one, where
    /// each event goes by its own ID.
    pub fn partition(&self) -> Option<u8> {
        self.id.map(partition_of)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Event {
    /// A UUIDv7 made while the transaction committed: of two events of a key
    /// the one that committed later has the higher ID, as far as the clock of
    /// the database server never goes back. Of two events of different keys
    /// that holds when one had committed before the other began to; commits
    /// that overlap have no order.
    pub id: Uuid,
    pub topic: String,
    /// The user who caused the event, when there is one.
    pub actor_id: Option<Uuid>,
    /// When the transaction began. It may have waited for a lock since, so
    /// this does not say which of two events came first
    /// ([`Self::committed_at`] does); it says since when, at the latest, what
    /// the event reports may be out of date.
    pub occurred_at: DateTime<Utc>,
    pub data: serde_json::Value,
}

/// [`Event::committed_at`] of the event with this ID, for work that keeps no
/// more of the event than that and its `occurred_at`.
pub fn committed_at(event_id: Uuid, occurred_at: DateTime<Utc>) -> DateTime<Utc> {
    if event_id.get_version_num() != 7 {
        return occurred_at;
    }
    // 48 bits of milliseconds, the version, then 12 bits that PostgreSQL
    // fills with the fraction of the millisecond.
    let bits = event_id.as_u128();
    let (millis, fraction) = ((bits >> 80) as i64, (bits >> 64) as i64 & 0xfff);
    DateTime::from_timestamp_micros(millis * 1_000 + fraction * 1_000 / 4_096).unwrap_or(occurred_at)
}

impl Event {
    /// When the transaction committed, read from the ID: what to compare to
    /// tell which of two events of a key is the later one, also when one of
    /// them was redriven ([`Self::id`] says what it means between keys). An ID
    /// that holds no time (not a UUIDv7) gives `occurred_at`.
    pub fn committed_at(&self) -> DateTime<Utc> {
        committed_at(self.id, self.occurred_at)
    }

    /// Deserializes the payload into the consumer's view of it. One that does
    /// not fit is an error no retry cures ([`AppError::is_permanent`]).
    pub fn data<T: DeserializeOwned>(&self) -> AppResult<T> {
        serde_json::from_value(self.data.clone()).map_err(|e| AppError {
            code: ErrorCode::InvalidArgument,
            ..AppError::internal(anyhow::anyhow!("event {} payload mismatch: {e}", self.topic))
        })
    }
}

/// Whether `topic` can be a topic: dotted lowercase tokens. The first is a
/// name, never a number, which is what keeps `evt.<topic>` (how events were
/// published before partitions) apart from `evt.<partition>.<topic>`.
fn is_topic(topic: &str) -> bool {
    topic.split('.').count() >= 2
        && topic.starts_with(|c: char| c.is_ascii_lowercase())
        && topic.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'.' || b == b'_')
}

/// Records an event in the outbox. Pass the open transaction so the event is
/// published if and only if the surrounding change commits.
pub async fn emit<'e, E, T>(executor: E, topic: &str, key: Key, actor_id: Option<Uuid>, data: &T) -> AppResult<()>
where
    E: PgExecutor<'e>,
    T: Serialize + ?Sized,
{
    debug_assert!(is_topic(topic), "event topics look like `domain.entity.verb`: {topic}");
    let data = serde_json::to_value(data).map_err(|e| AppError::internal(anyhow::anyhow!("event serialize: {e}")))?;
    signal::writing();
    sqlx::query("INSERT INTO outbox (topic, key, actor_id, data) VALUES ($1, $2, $3, $4)")
        .bind(topic)
        .bind(key.id)
        .bind(actor_id)
        .bind(data)
        .execute(executor)
        .await?;
    Ok(())
}

/// How many events one statement of [`emit_all`] carries: enough that the way
/// to the database no longer counts, few enough that their payloads stay small
/// next to what a statement may bring.
const EVENTS_PER_STATEMENT: usize = 1_000;

/// [`emit`] for each of `data`, in their order, for changes of many rows: a
/// statement for each thousand instead of one for each event. `key` and
/// `actor_id` say of each what `emit` is told.
pub async fn emit_all<T: Serialize>(
    conn: &mut PgConnection,
    topic: &str,
    key: impl Fn(&T) -> Key,
    actor_id: impl Fn(&T) -> Option<Uuid>,
    data: &[T],
) -> AppResult<()> {
    debug_assert!(is_topic(topic), "event topics look like `domain.entity.verb`: {topic}");
    for data in data.chunks(EVENTS_PER_STATEMENT) {
        let payloads: Vec<serde_json::Value> = data
            .iter()
            .map(serde_json::to_value)
            .collect::<Result<_, _>>()
            .map_err(|e| AppError::internal(anyhow::anyhow!("event serialize: {e}")))?;
        signal::writing();
        // `seq`, which the numbering at the commit goes by, is given to the rows as they come out of
        // the `ORDER BY`: in the order of `data`.
        sqlx::query(
            "INSERT INTO outbox (topic, key, actor_id, data)
             SELECT $1, event.key, event.actor_id, event.data
             FROM unnest($2::uuid[], $3::uuid[], $4::jsonb[]) WITH ORDINALITY AS event (key, actor_id, data, place)
             ORDER BY event.place",
        )
        .bind(topic)
        .bind(data.iter().map(|data| key(data).id).collect::<Vec<_>>())
        .bind(data.iter().map(&actor_id).collect::<Vec<_>>())
        .bind(payloads)
        .execute(&mut *conn)
        .await?;
    }
    Ok(())
}

/// Publishes an event on the bus directly, past the outbox: what the relay
/// does with a row, and tests with an event of their own.
pub async fn publish(bus: &Bus, key: Key, event: &Event) -> AppResult<()> {
    let payload = serde_json::to_vec(event).map_err(|e| AppError::internal(anyhow::anyhow!("event encode: {e}")))?;
    bus.publish_durable(subject(key.id, event.id, &event.topic), payload, Some(&event.id.to_string())).await
}

/// The partition of a key, or of the event itself when it has none.
fn partition(key: Option<Uuid>, event_id: Uuid) -> u8 {
    partition_of(key.unwrap_or(event_id))
}

/// The lowest bits of the ID, which are random in every version we make. The
/// outbox numbers its rows by the same (`outbox_partition` in the database).
fn partition_of(id: Uuid) -> u8 {
    (id.as_u128() % u128::from(PARTITIONS)) as u8
}

/// The subject an event is published on.
fn subject(key: Option<Uuid>, event_id: Uuid, topic: &str) -> String {
    format!("evt.{}.{topic}", partition(key, event_id))
}

/// The partition and the topic of an event's subject (without the
/// deployment's namespace), or `None` for a subject that is no event's. The
/// partition is missing from events published before there were any.
pub fn parse_subject(subject: &str) -> Option<(Option<u8>, &str)> {
    let rest = subject.strip_prefix("evt.")?;
    match rest.split_once('.') {
        Some((first, topic)) if first.bytes().all(|b| b.is_ascii_digit()) => Some((first.parse().ok(), topic)),
        _ => Some((None, rest)),
    }
}

/// Where a buried event goes back to: the subject it was published on. One
/// published before there were partitions goes to the partition of its ID,
/// as nothing reads the old subjects.
pub(crate) fn redrive_subject(subject: &str, payload: &serde_json::Value) -> String {
    match parse_subject(subject) {
        Some((None, topic)) => {
            let id = payload["id"].as_str().and_then(|id| id.parse().ok()).unwrap_or_default();
            self::subject(None, id, topic)
        }
        _ => subject.to_owned(),
    }
}

/// Who besides an owner may still see content, as producers name them in
/// events that withdraw notifications and feed entries (`visible_to`), at
/// most this many: longer lists are narrowed by the producer (see
/// [`bounded_audience`]), so no event approaches the bus's message limit.
pub const MAX_VISIBLE_TO: usize = 5_000;

/// `members` as a `visible_to` list: unchanged up to [`MAX_VISIBLE_TO`]
/// people; otherwise narrowed to the ones in `told` (who may have something
/// about the content in their inbox; `None` when the producer cannot say),
/// and when even that is too long, nobody. Naming fewer people withdraws
/// more than needed, never less. Sorted.
pub fn bounded_audience(members: Vec<Uuid>, told: Option<&[Uuid]>) -> Vec<Uuid> {
    let mut members = members;
    if members.len() > MAX_VISIBLE_TO {
        members = match told {
            Some(told) => {
                let told: std::collections::HashSet<&Uuid> = told.iter().collect();
                members.into_iter().filter(|id| told.contains(id)).collect()
            }
            None => Vec::new(),
        };
        if members.len() > MAX_VISIBLE_TO {
            members = Vec::new();
        }
    }
    members.sort_unstable();
    members.dedup();
    members
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_key_keeps_its_partition_for_ever() {
        let id = |text: &str| Some(text.parse::<Uuid>().unwrap());
        // Written out: a change of the function would reorder what is in flight.
        let event = Uuid::from_u128(5);
        assert_eq!(partition(id("0197a3b2-7c1d-7e0f-8a4b-3c5d6e7f8090"), event), 0);
        assert_eq!(partition(id("0197a3b2-7c1d-7e0f-8a4b-3c5d6e7f809b"), event), 11);
        assert_eq!(partition(id("ffffffff-ffff-ffff-ffff-ffffffffffff"), event), 15);
        assert_eq!(partition(None, event), 5, "without a key: the event's own");
        assert_eq!(subject(None, event, "notes.note.created"), "evt.5.notes.note.created");
    }

    #[test]
    fn an_event_knows_when_it_committed() {
        let began = DateTime::from_timestamp(1_000, 0).unwrap();
        let event = |id: &str| Event {
            id: id.parse().unwrap(),
            topic: "notes.note.created".into(),
            actor_id: None,
            occurred_at: began,
            data: serde_json::Value::Null,
        };
        let micros = |id: &str| event(id).committed_at().timestamp_micros();
        assert_eq!(micros("0197a3b2-7c1d-7000-8a4b-3c5d6e7f8090"), 0x0197_a3b2_7c1d * 1_000);
        assert_eq!(micros("0197a3b2-7c1d-7800-8a4b-3c5d6e7f8090"), 0x0197_a3b2_7c1d * 1_000 + 500);
        assert_eq!(micros("0197a3b2-7c1d-7fff-8a4b-3c5d6e7f8090"), 0x0197_a3b2_7c1d * 1_000 + 999);
        assert_eq!(event("f47ac10b-58cc-4372-a567-0e02b2c3d479").committed_at(), began, "no time in it");
    }

    #[test]
    fn keys_spread_over_every_partition() {
        let mut counts = [0; PARTITIONS as usize];
        for _ in 0..16_000 {
            counts[usize::from(partition(Some(Uuid::now_v7()), Uuid::nil()))] += 1;
        }
        assert!(counts.iter().all(|count| (700..1_300).contains(count)), "{counts:?}");
    }

    #[test]
    fn a_pair_is_the_same_whichever_way_round() {
        let (a, b) = (Uuid::from_u128(1), Uuid::from_u128(2));
        assert_eq!(Key::pair(a, b), Key::pair(b, a));
        assert_eq!(Key::pair(b, a).id(), Some(a));
    }

    #[test]
    fn subjects_with_and_without_a_partition_cannot_be_mixed_up() {
        assert_eq!(parse_subject("evt.11.notes.note.created"), Some((Some(11), "notes.note.created")));
        assert_eq!(parse_subject("evt.notes.note.created"), Some((None, "notes.note.created")));
        assert_eq!(parse_subject("evt.subject.deleted"), Some((None, "subject.deleted")));
        assert_eq!(parse_subject("job.media.transcode"), None);
        assert!(is_topic("notes.note.created") && is_topic("subject.deleted"));
        assert!(!is_topic("3.note.created"), "no domain is named by a number");
        assert!(!is_topic("notes"));
    }

    #[test]
    fn a_letter_from_before_the_partitions_goes_to_the_one_of_its_id() {
        let payload = serde_json::json!({ "id": Uuid::from_u128(0x1b) });
        assert_eq!(redrive_subject("evt.notes.note.created", &payload), "evt.11.notes.note.created");
        assert_eq!(redrive_subject("evt.3.notes.note.created", &payload), "evt.3.notes.note.created");
        assert_eq!(redrive_subject("job.media.transcode", &payload), "job.media.transcode");
    }

    #[test]
    fn long_audiences_are_narrowed_to_who_was_told_or_to_nobody() {
        let few: Vec<Uuid> = (0..3).map(|_| Uuid::now_v7()).collect();
        assert_eq!(bounded_audience(few.clone(), None).len(), 3);
        let many: Vec<Uuid> = (0..MAX_VISIBLE_TO + 1).map(|_| Uuid::now_v7()).collect();
        let told = vec![many[7], many[42], Uuid::now_v7()];
        let mut kept = vec![many[7], many[42]];
        kept.sort_unstable();
        assert_eq!(bounded_audience(many.clone(), Some(&told)), kept, "only the told among them");
        assert!(bounded_audience(many.clone(), None).is_empty(), "nobody: withdraws too much, never too little");
        assert!(bounded_audience(many.clone(), Some(&many)).is_empty(), "still too many: nobody");
        // An event naming the most people allowed stays far under the bus limit.
        let longest: Vec<String> = many[..MAX_VISIBLE_TO].iter().map(Uuid::to_string).collect();
        let bytes = serde_json::to_vec(&serde_json::json!({ "visible_to": longest })).unwrap().len();
        assert!(!relay::too_large(bytes, relay::DEFAULT_MAX_PAYLOAD), "{bytes} bytes");
    }
}
