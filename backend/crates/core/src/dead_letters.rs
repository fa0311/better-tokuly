//! Where events and jobs go when their handler gave up on them.
//!
//! A consumer retries a failing event (and a worker a failing job) with a
//! growing delay; after the last attempt the message used to be dropped
//! with a log line. An outage that outlasts the retries (the database, the
//! search engine, a bug in one handler) would then lose, for good, whatever
//! was in flight: an account deletion another domain never heard of, a
//! notification, a reward. Now the message is *buried* first: stored on the
//! `DEAD` stream with the consumer it failed in and the last error, kept for
//! `TOKULY_DEAD_LETTER_RETENTION_DAYS` ([`DEFAULT_RETENTION`]), and an
//! operator sends it round again once the cause is fixed:
//!
//! ```text
//! tokuly dead-letters list
//! tokuly dead-letters redrive            # everything
//! tokuly dead-letters redrive notify     # what failed in consumers named notify…
//! ```
//!
//! A redriven event goes back on its topic addressed to the consumer it
//! failed in ([`REDRIVE_FOR`]): the other consumers of the topic handled it
//! long ago and pass it by. They must, because a letter can be a month old
//! and the records consumers keep of what they handled are not (notify and
//! feed remember event IDs for a week): sent to everyone, a redrive would
//! notify people again of what happened weeks ago. A redriven job goes back
//! on its queue.
//!
//! A job on the PostgreSQL queue ([`crate::jobs`]) is not moved when it is
//! given up on: its row stays where it is, for as long, and a redrive sets it
//! to be tried again. Both kinds are one list to an operator: that is what
//! the functions of [`Core`] here are, while those of this module that take
//! the [`Bus`] know the stream only.
//!
//! A redriven event is late: events of the same key that came after it were
//! handled meanwhile, so the order of [`crate::events`] does not hold for it.
//!
//! A letter keeps its payload, so it must not outlive an erased account:
//! identity calls [`Core::erase_dead_letters_about`] when it erases one.
use std::time::Duration;

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{
    Core,
    bus::{Bus, STREAM_DEAD},
    error::{AppError, AppResult},
    events::{self, redrive_subject},
    jobs::{Retries, failed},
};

/// The header naming the one consumer a redriven event is for.
pub const REDRIVE_FOR: &str = "Tokuly-Redrive-For";

/// Whether `message` is an event sent round again for a consumer other than
/// `consumer`, which then lets it pass.
pub(crate) fn redriven_for_another(message: &async_nats::Message, consumer: &str) -> bool {
    message.headers.as_ref().and_then(|h| h.get(REDRIVE_FOR)).is_some_and(|target| target.as_str() != consumer)
}

/// How long a buried message waits for an operator unless
/// `TOKULY_DEAD_LETTER_RETENTION_DAYS` says otherwise.
pub const DEFAULT_RETENTION: Duration = Duration::from_secs(7 * 24 * 3600);

/// The event that erases an account. Its letters survive [`erase_users`].
const ERASURE_TOPIC: &str = "identity.user.deleted";

/// The most text kept of the error a message died of.
pub(crate) const MAX_ERROR_CHARS: usize = 2_000;

/// A message its handler gave up on.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DeadLetter {
    /// The durable consumer (`notify-events`) or job queue
    /// (`job-media-transcode`) it failed in.
    pub consumer: String,
    /// The subject it was published on, without the deployment's namespace
    /// (`evt.7.identity.user.deleted`, `job.media.transcode`): where a redrive
    /// sends it.
    pub subject: String,
    /// The last error, or why it could not be read.
    pub error: String,
    /// How often it was delivered before the handler gave up.
    pub deliveries: i64,
    pub died_at: DateTime<Utc>,
    /// The message as it was published (every event and job is JSON).
    pub payload: serde_json::Value,
    /// The message as text, when it was not JSON (`payload` is then null).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub raw: Option<String>,
}

/// A buried message and its place on the `DEAD` stream.
#[derive(Debug, Clone)]
pub struct Buried {
    pub sequence: u64,
    pub letter: DeadLetter,
}

/// A dead letter wherever it lies.
#[derive(Debug, Clone)]
pub struct Found {
    /// Its place: the sequence on the `DEAD` stream, or `job-` and the ID of
    /// the job.
    pub id: String,
    pub letter: DeadLetter,
}

/// What a redrive did.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Redriven {
    /// Messages sent round again and removed from the `DEAD` stream.
    pub sent: usize,
    /// Messages that could not be sent and stay buried.
    pub failed: usize,
}

impl Core {
    /// What was given up on, oldest first, at most `limit`; only what failed
    /// in a consumer whose name starts with `consumer_prefix` when one is given.
    pub async fn dead_letters(&self, consumer_prefix: Option<&str>, limit: usize) -> AppResult<Vec<Found>> {
        let jobs = failed::list(&self.db, consumer_prefix, i64::try_from(limit).unwrap_or(i64::MAX)).await?;
        let jobs = jobs.into_iter().map(|(id, letter)| Found { id: format!("job-{id}"), letter });
        let buried = list(&self.bus, consumer_prefix, limit).await?;
        let mut found: Vec<Found> =
            buried.into_iter().map(|b| Found { id: b.sequence.to_string(), letter: b.letter }).chain(jobs).collect();
        found.sort_by_key(|found| found.letter.died_at);
        found.truncate(limit);
        Ok(found)
    }

    /// How many dead letters there are.
    pub async fn dead_letter_count(&self) -> AppResult<u64> {
        Ok(count(&self.bus).await? + failed::count(&self.db).await?)
    }

    /// Sends dead letters round again ([`redrive`]); jobs of the PostgreSQL
    /// queue are tried again from the start. At most `limit` of either.
    pub async fn redrive_dead_letters(&self, consumer_prefix: Option<&str>, limit: usize) -> AppResult<Redriven> {
        let mut done = redrive(&self.bus, consumer_prefix, limit).await?;
        let kinds = self.jobs.queued_kinds();
        for (id, letter) in failed::list(&self.db, consumer_prefix, i64::try_from(limit).unwrap_or(i64::MAX)).await? {
            let retries = kinds
                .iter()
                .find(|(name, _)| letter.subject.strip_prefix("job.") == Some(*name))
                .map_or(Retries::DEFAULT, |(_, retries)| *retries);
            // Gone meanwhile (pruned, erased, redriven by another): nothing to send.
            if failed::redrive(&self.db, id, retries.tries).await? {
                done.sent += 1;
            }
        }
        Ok(done)
    }

    /// Removes every dead letter that mentions one of `user_ids` (erased
    /// accounts); see [`erase_users`]. Idempotent; returns how many.
    pub async fn erase_dead_letters_about(&self, user_ids: &[Uuid]) -> AppResult<usize> {
        if user_ids.is_empty() {
            return Ok(0);
        }
        let jobs = failed::erase_mentioning(&self.db, &mentions(user_ids)).await?;
        Ok(erase_users(&self.bus, user_ids).await? + usize::try_from(jobs).unwrap_or(usize::MAX))
    }
}

/// The subject a message that died in `consumer` is buried under.
fn grave(consumer: &str) -> String {
    let consumer: String =
        consumer.chars().map(|c| if c.is_ascii_alphanumeric() || c == '-' || c == '_' { c } else { '_' }).collect();
    format!("dead.{consumer}")
}

/// Stores a message its handler gave up on. `subject` is the subject as
/// received (with the deployment's namespace).
pub async fn bury(
    bus: &Bus,
    consumer: &str,
    subject: &str,
    payload: &[u8],
    error: &str,
    deliveries: i64,
) -> AppResult<()> {
    let json: Option<serde_json::Value> = serde_json::from_slice(payload).ok();
    let letter = DeadLetter {
        consumer: consumer.to_owned(),
        subject: bus.plain_subject(subject).to_owned(),
        error: error.chars().take(MAX_ERROR_CHARS).collect(),
        deliveries,
        died_at: Utc::now(),
        raw: json.is_none().then(|| String::from_utf8_lossy(payload).into_owned()),
        payload: json.unwrap_or_default(),
    };
    let body =
        serde_json::to_vec(&letter).map_err(|e| AppError::internal(anyhow::anyhow!("dead letter encode: {e}")))?;
    bus.publish_durable(grave(consumer), body, None).await
}

/// [`bury`] for the consumers: a message that cannot be buried is lost, as
/// every such message was before, and the log says so.
pub(crate) async fn bury_or_log(
    bus: &Bus,
    consumer: &str,
    subject: &str,
    payload: &[u8],
    error: &str,
    deliveries: i64,
) {
    match bury(bus, consumer, subject, payload, error, deliveries).await {
        Ok(()) => tracing::error!(
            consumer,
            subject,
            deliveries,
            error,
            "gave up on a message; buried (see `tokuly dead-letters list`)"
        ),
        Err(e) => {
            tracing::error!(consumer, subject, deliveries, error, bury_error = %e, "gave up on a message and could not bury it; lost")
        }
    }
}

/// How many messages are buried on the stream.
pub(crate) async fn count(bus: &Bus) -> AppResult<u64> {
    let unavailable = |e: String| AppError::unavailable("BUS_UNAVAILABLE", format!("dead letters cannot be read: {e}"));
    let mut stream = bus.js.get_stream(bus.stream_name(STREAM_DEAD)).await.map_err(|e| unavailable(e.to_string()))?;
    Ok(stream.info().await.map_err(|e| unavailable(e.to_string()))?.state.messages)
}

/// The buried messages, oldest first, at most `limit`; only those that
/// failed in a consumer whose name starts with `consumer_prefix` when one
/// is given.
pub async fn list(bus: &Bus, consumer_prefix: Option<&str>, limit: usize) -> AppResult<Vec<Buried>> {
    let unavailable = |e: String| AppError::unavailable("BUS_UNAVAILABLE", format!("dead letters cannot be read: {e}"));
    let mut stream = bus.js.get_stream(bus.stream_name(STREAM_DEAD)).await.map_err(|e| unavailable(e.to_string()))?;
    let state = stream.info().await.map_err(|e| unavailable(e.to_string()))?.state.clone();
    let mut buried = Vec::new();
    if state.messages == 0 {
        return Ok(buried);
    }
    for sequence in state.first_sequence..=state.last_sequence {
        if buried.len() >= limit {
            break;
        }
        // Sequences of messages already redriven or expired are gone.
        let Ok(message) = stream.get_raw_message(sequence).await else { continue };
        let Ok(letter) = serde_json::from_slice::<DeadLetter>(&message.payload) else { continue };
        if consumer_prefix.is_none_or(|prefix| letter.consumer.starts_with(prefix)) {
            buried.push(Buried { sequence, letter });
        }
    }
    Ok(buried)
}

/// Sends buried messages round again, each to the consumer it failed in
/// (see the module documentation), and removes the ones that were sent. Run it once the cause of the failures
/// is fixed: a message that fails again is buried again.
pub async fn redrive(bus: &Bus, consumer_prefix: Option<&str>, limit: usize) -> AppResult<Redriven> {
    let stream = bus
        .js
        .get_stream(bus.stream_name(STREAM_DEAD))
        .await
        .map_err(|e| AppError::unavailable("BUS_UNAVAILABLE", format!("dead letters cannot be read: {e}")))?;
    let mut done = Redriven::default();
    for Buried { sequence, letter } in list(bus, consumer_prefix, limit).await? {
        let payload = match &letter.raw {
            Some(text) => text.clone().into_bytes(),
            None => serde_json::to_vec(&letter.payload)
                .map_err(|e| AppError::internal(anyhow::anyhow!("dead letter payload: {e}")))?,
        };
        // No deduplication ID: the stream may still remember the original's.
        let mut headers = async_nats::HeaderMap::new();
        headers.insert(REDRIVE_FOR, letter.consumer.as_str());
        match bus
            .publish_durable_with_headers(redrive_subject(&letter.subject, &letter.payload), headers, payload)
            .await
        {
            Ok(()) => {
                if let Err(e) = stream.delete_message(sequence).await {
                    tracing::warn!(sequence, error = %e, "redriven message could not be removed from the dead letters");
                }
                done.sent += 1;
            }
            Err(e) => {
                tracing::warn!(sequence, subject = %letter.subject, error = %e, "dead letter could not be sent again");
                done.failed += 1;
            }
        }
    }
    Ok(done)
}

/// Removes every buried message that mentions one of `user_ids` (erased
/// accounts) anywhere: payload, raw text or error. Letters of
/// `identity.user.deleted` stay: they hold nothing but the account's ID,
/// and redriving one is how a consumer that failed still erases its part.
/// Idempotent; returns how many were removed.
pub async fn erase_users(bus: &Bus, user_ids: &[Uuid]) -> AppResult<usize> {
    if user_ids.is_empty() {
        return Ok(0);
    }
    let unavailable = |e: String| AppError::unavailable("BUS_UNAVAILABLE", format!("dead letters cannot be read: {e}"));
    let mut stream = bus.js.get_stream(bus.stream_name(STREAM_DEAD)).await.map_err(|e| unavailable(e.to_string()))?;
    let state = stream.info().await.map_err(|e| unavailable(e.to_string()))?.state.clone();
    if state.messages == 0 {
        return Ok(0);
    }
    let mentions = mentions(user_ids);
    let mut erased = 0;
    for sequence in state.first_sequence..=state.last_sequence {
        let Ok(message) = stream.get_raw_message(sequence).await else { continue };
        if !concerns(&message.payload, &mentions) {
            continue;
        }
        stream.delete_message(sequence).await.map_err(|e| unavailable(e.to_string()))?;
        erased += 1;
    }
    Ok(erased)
}

/// How an ID may be written, in lower case.
fn mentions(user_ids: &[Uuid]) -> Vec<String> {
    user_ids.iter().flat_map(|id| [id.hyphenated().to_string(), id.simple().to_string()]).collect()
}

fn is_erasure(subject: &str) -> bool {
    events::parse_subject(subject).is_some_and(|(_, topic)| topic == ERASURE_TOPIC)
}

/// Whether a stored letter mentions one of `mentions` (lowercase IDs) and is
/// not an erasure itself. A letter that cannot be read is judged by its text.
fn concerns(stored: &[u8], mentions: &[String]) -> bool {
    if serde_json::from_slice::<DeadLetter>(stored).is_ok_and(|letter| is_erasure(&letter.subject)) {
        return false;
    }
    let text = String::from_utf8_lossy(stored).to_lowercase();
    mentions.iter().any(|id| text.contains(id.as_str()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn graves_are_one_subject_token_per_consumer() {
        assert_eq!(grave("notify-events"), "dead.notify-events");
        assert_eq!(grave("job-media-transcode"), "dead.job-media-transcode");
        assert_eq!(grave("odd.name with*wild>cards"), "dead.odd_name_with_wild_cards");
    }

    fn stored(subject: &str, payload: serde_json::Value, raw: Option<&str>) -> Vec<u8> {
        let letter = DeadLetter {
            consumer: "c".into(),
            subject: subject.into(),
            error: String::new(),
            deliveries: 1,
            died_at: Utc::now(),
            payload,
            raw: raw.map(str::to_owned),
        };
        serde_json::to_vec(&letter).unwrap()
    }

    #[test]
    fn a_letter_concerns_an_account_it_mentions_in_any_form_but_not_its_erasure() {
        let id = Uuid::now_v7();
        let mentions = [id.hyphenated().to_string(), id.simple().to_string()];
        let nested = serde_json::json!({ "data": { "author": { "id": id } } });
        assert!(concerns(&stored("evt.notes.note.created", nested, None), &mentions));
        let upper = id.simple().to_string().to_uppercase();
        assert!(concerns(
            &stored("job.media.transcode", serde_json::Value::Null, Some(&format!("key={upper}"))),
            &mentions
        ));
        let other = serde_json::json!({ "user_id": Uuid::now_v7() });
        assert!(!concerns(&stored("evt.notes.note.created", other, None), &mentions));
        let erasure = serde_json::json!({ "data": { "user_id": id } });
        assert!(!concerns(&stored("evt.7.identity.user.deleted", erasure.clone(), None), &mentions));
        assert!(!concerns(&stored("evt.identity.user.deleted", erasure, None), &mentions));
    }
}
