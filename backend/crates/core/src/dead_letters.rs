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
//! notify people again of what happened weeks ago.
//!
//! A job ([`crate::jobs`]) is not moved when it is given up on: its row stays
//! where it is, for as long, and a redrive sets it to be tried again. Both
//! are one list to an operator: that is what the functions of [`Core`] here
//! are, while those of this module that take the [`Bus`] know the stream only.
//! Jobs on the stream were given up on by a release before v0.3.0-rc.11: they
//! are listed until they expire, and nothing can do them any more.
//!
//! A redriven event is late: events of the same key that came after it were
//! handled meanwhile, so the order of [`crate::events`] does not hold for it.
//!
//! A letter keeps its payload, so it must not outlive an erased account:
//! identity calls [`Core::erase_dead_letters_about`] when it erases one.
use std::{
    collections::{BTreeMap, HashSet},
    time::Duration,
};

use async_nats::jetstream::{
    self,
    consumer::{self, AckPolicy, DeliverPolicy, pull},
    stream::RawMessageErrorKind,
};
use chrono::{DateTime, Utc};
use futures::{StreamExt as _, TryStreamExt as _};
use serde::{Deserialize, Serialize};
use tokio::time::{Instant, timeout};
use uuid::Uuid;

use crate::{
    Core,
    bus::{Bus, STREAM_DEAD},
    error::{AppError, AppResult},
    events::{self, redrive_subject},
    jobs::{Turns, failed},
};

/// How many letters are read at a time.
const PAGE: usize = 100;

/// How long the bus may take to hand over a letter it has.
const READ_TIMEOUT: Duration = Duration::from_secs(10);

/// How long the server keeps the place of a reader that asks for nothing: longer than a page may take to be done.
const READER_KEPT: Duration = Duration::from_secs(600);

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
    /// Messages sent round again and removed from the dead letters.
    pub sent: usize,
    /// Messages that could not be sent and stay buried.
    pub failed: usize,
    /// Messages that were there at the start and that it did not get to: its
    /// time was over, or they could not be read. The next one goes on.
    pub left: usize,
}

impl Redriven {
    fn tried(self) -> usize {
        self.sent + self.failed
    }
}

impl std::ops::Add for Redriven {
    type Output = Self;

    fn add(self, other: Self) -> Self {
        Self { sent: self.sent + other.sent, failed: self.failed + other.failed, left: self.left + other.left }
    }
}

impl Core {
    /// What was given up on, oldest first, at most `limit`; only what failed
    /// in a consumer whose name starts with `consumer_prefix` when one is given.
    pub async fn dead_letters(&self, consumer_prefix: Option<&str>, limit: usize) -> AppResult<Vec<Found>> {
        let jobs = failed::list(&self.db, consumer_prefix, limit).await?;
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

    /// Sends all dead letters round again that failed in a consumer whose name
    /// starts with `consumer_prefix` ([`redrive`]); jobs are tried again from
    /// the start. Each that is there now has at most one turn, and none
    /// begins later than `within` from now.
    ///
    /// Fails when they cannot be read and none was tried; what was done before
    /// a failure is an answer, in which the others are `left`.
    pub async fn redrive_dead_letters(&self, consumer_prefix: Option<&str>, within: Duration) -> AppResult<Redriven> {
        let until = Instant::now() + within;
        let mut turns = Turns::new("redriving dead letters");
        // The jobs first: each that is redriven is out of the way of the next
        // redrive, while letters that nothing can send again stay in theirs.
        let (jobs, went) = self.redrive_jobs(consumer_prefix, until).await;
        turns.took("jobs", went);
        let (events, went) = redrive(&self.bus, consumer_prefix, until).await;
        turns.took("events", went);
        let done = jobs + events;
        match turns.end() {
            Err(e) if done.tried() == 0 => Err(e),
            _ => Ok(done),
        }
    }

    async fn redrive_jobs(&self, consumer_prefix: Option<&str>, until: Instant) -> (Redriven, AppResult<()>) {
        let mut done = Redriven::default();
        let went = self.redrive_jobs_into(&mut done, consumer_prefix, until).await;
        (done, went)
    }

    async fn redrive_jobs_into(
        &self,
        done: &mut Redriven,
        consumer_prefix: Option<&str>,
        until: Instant,
    ) -> AppResult<()> {
        // One that is given up on again meanwhile is newer than this.
        let before = failed::now(&self.db).await?;
        done.left = failed::count_before(&self.db, consumer_prefix, before).await?;
        let mut after = None;
        loop {
            let page = failed::page(&self.db, consumer_prefix, before, after, PAGE).await?;
            let Some((last, letter)) = page.last() else { break };
            after = Some((letter.died_at, *last));
            for (id, letter) in page {
                if Instant::now() >= until {
                    return Ok(());
                }
                let retries = self.jobs.retries_of(letter.subject.strip_prefix("job.").unwrap_or_default());
                // Gone meanwhile (pruned, erased, redriven by another): nothing to send.
                if failed::redrive(&self.db, id, retries.tries).await? {
                    done.sent += 1;
                }
                done.left = done.left.saturating_sub(1);
            }
        }
        done.left = 0;
        Ok(())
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

fn unavailable(e: impl std::fmt::Display) -> AppError {
    AppError::unavailable("BUS_UNAVAILABLE", format!("dead letters cannot be read: {e}"))
}

/// How many messages are buried on the stream.
pub(crate) async fn count(bus: &Bus) -> AppResult<u64> {
    let mut stream = bus.js.get_stream(bus.stream_name(STREAM_DEAD)).await.map_err(unavailable)?;
    Ok(stream.info().await.map_err(unavailable)?.state.messages)
}

/// Goes once through the messages that are buried when it starts, oldest
/// first, a page at a time: a consumer of the stream that acknowledges
/// nothing, so that the server passes over the gaps between them.
struct Reader {
    stream: jetstream::stream::Stream,
    /// `None` once nothing is left to read.
    consumer: Option<consumer::Consumer<pull::Config>>,
    /// The last message there was at the start.
    last: u64,
    /// How many there were.
    matching: usize,
}

impl Reader {
    /// Of the consumers whose name, as their [`grave`] has it, starts with
    /// `consumer_prefix`; of all without one.
    async fn open(bus: &Bus, consumer_prefix: Option<&str>) -> AppResult<Self> {
        let stream = bus.js.get_stream(bus.stream_name(STREAM_DEAD)).await.map_err(unavailable)?;
        let graves = stream.info_with_subjects(bus.subject("dead.>")).await.map_err(unavailable)?;
        let last = graves.info.state.last_sequence;
        // The client asks for what follows the names it got, at least once: where a new name came before them by then,
        // one of them is there again, and the server takes no filter twice. What counts is what was there at first.
        let graves: BTreeMap<String, usize> = graves
            .try_fold(BTreeMap::new(), async |mut graves, (subject, letters)| {
                graves.entry(subject).or_insert(letters);
                Ok(graves)
            })
            .await
            .map_err(unavailable)?;
        // A wildcard stands for a whole token: a prefix is every grave it fits.
        let wanted = bus.subject(&grave(consumer_prefix.unwrap_or_default()));
        let (filter_subjects, counts): (Vec<String>, Vec<usize>) =
            graves.into_iter().filter(|(subject, _)| subject.starts_with(&wanted)).unzip();
        let consumer = if filter_subjects.is_empty() {
            None
        } else {
            let config = pull::Config {
                deliver_policy: DeliverPolicy::All,
                ack_policy: AckPolicy::None,
                filter_subjects,
                inactive_threshold: READER_KEPT,
                memory_storage: true,
                ..Default::default()
            };
            Some(stream.create_consumer(config).await.map_err(unavailable)?)
        };
        Ok(Self { stream, consumer, last, matching: counts.into_iter().sum() })
    }

    /// The next messages with their sequences; none at the end.
    async fn page(&mut self) -> AppResult<Vec<(u64, jetstream::Message)>> {
        let mut page = Vec::new();
        let Some(consumer) = &self.consumer else { return Ok(page) };
        let mut messages = consumer.fetch().max_messages(PAGE).messages().await.map_err(unavailable)?;
        let mut over = true;
        while let Some(message) = timeout(READ_TIMEOUT, messages.next()).await.map_err(unavailable)? {
            let message = message.map_err(unavailable)?;
            let info = message.info().map_err(unavailable)?;
            let (sequence, pending) = (info.stream_sequence, info.pending);
            if sequence <= self.last {
                page.push((sequence, message));
            }
            over = sequence >= self.last || pending == 0;
            if over {
                break;
            }
        }
        if over {
            self.close().await;
        }
        Ok(page)
    }

    /// Has the server forget the reader now, not after [`READER_KEPT`].
    async fn close(&mut self) {
        let Some(consumer) = self.consumer.take() else { return };
        if let Err(e) = self.stream.delete_consumer(&consumer.cached_info().name).await {
            tracing::debug!(error = %e, "a reader of the dead letters goes by itself later");
        }
    }

    /// Removes a message; one that is gone already is no failure.
    async fn remove(&self, sequence: u64) -> AppResult<()> {
        let Err(e) = self.stream.delete_message(sequence).await else { return Ok(()) };
        match self.stream.get_raw_message(sequence).await {
            Err(gone) if gone.kind() == RawMessageErrorKind::NoMessageFound => Ok(()),
            _ => Err(unavailable(e)),
        }
    }
}

/// The buried messages, oldest first, at most `limit`; only those that
/// failed in a consumer whose name starts with `consumer_prefix` when one
/// is given.
pub async fn list(bus: &Bus, consumer_prefix: Option<&str>, limit: usize) -> AppResult<Vec<Buried>> {
    let mut reader = Reader::open(bus, consumer_prefix).await?;
    let mut buried = Vec::new();
    while buried.len() < limit {
        let page = reader.page().await?;
        if page.is_empty() {
            break;
        }
        buried.extend(page.into_iter().filter_map(|(sequence, message)| {
            Some(Buried { sequence, letter: serde_json::from_slice(&message.payload).ok()? })
        }));
    }
    reader.close().await;
    buried.truncate(limit);
    Ok(buried)
}

/// Sends buried messages round again, each to the consumer it failed in
/// (see the module documentation), and removes the ones that were sent. Run it once the cause of the failures
/// is fixed: a message that fails again is buried again, and has its next turn in the next redrive. None begins
/// after `until`. A job among them has no queue to go back to and stays.
///
/// What was done stands beside whether all could be read.
pub async fn redrive(bus: &Bus, consumer_prefix: Option<&str>, until: Instant) -> (Redriven, AppResult<()>) {
    let mut done = Redriven::default();
    let mut reader = match Reader::open(bus, consumer_prefix).await {
        Ok(reader) => reader,
        Err(e) => return (done, Err(e)),
    };
    let went = redrive_read(bus, &mut reader, &mut done, until).await;
    reader.close().await;
    (done, went)
}

async fn redrive_read(bus: &Bus, reader: &mut Reader, done: &mut Redriven, until: Instant) -> AppResult<()> {
    done.left = reader.matching;
    // Letters nothing can send, by what they are of.
    let (mut lost, mut lost_of) = (0_usize, HashSet::new());
    let went = 'all: loop {
        let page = match reader.page().await {
            Ok(page) => page,
            Err(e) => break Err(e),
        };
        if page.is_empty() {
            done.left = 0;
            break Ok(());
        }
        for (sequence, message) in page {
            if Instant::now() >= until {
                break 'all Ok(());
            }
            done.left = done.left.saturating_sub(1);
            let letter = serde_json::from_slice::<DeadLetter>(&message.payload).ok();
            // Published, a job would be gone: a server that had such jobs may still have their stream.
            let Some(letter) = letter.filter(|letter| events::parse_subject(&letter.subject).is_some()) else {
                done.failed += 1;
                lost += 1;
                lost_of.insert(message.subject.to_string());
                continue;
            };
            match send_again(bus, &letter).await {
                Ok(()) => {
                    if let Err(e) = reader.remove(sequence).await {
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
    };
    if lost > 0 {
        tracing::warn!(
            letters = lost,
            of = ?lost_of,
            "jobs that a release before v0.3.0-rc.11 gave up on, and letters that cannot be read, cannot be sent \
             again; they stay until they expire"
        );
    }
    went
}

/// Publishes a letter for the consumer it failed in.
async fn send_again(bus: &Bus, letter: &DeadLetter) -> AppResult<()> {
    let payload = match &letter.raw {
        Some(text) => text.clone().into_bytes(),
        None => serde_json::to_vec(&letter.payload)
            .map_err(|e| AppError::internal(anyhow::anyhow!("dead letter payload: {e}")))?,
    };
    // No deduplication ID: the stream may still remember the original's.
    let mut headers = async_nats::HeaderMap::new();
    headers.insert(REDRIVE_FOR, letter.consumer.as_str());
    bus.publish_durable_with_headers(redrive_subject(&letter.subject, &letter.payload), headers, payload).await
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
    let mentions = mentions(user_ids);
    let mut reader = Reader::open(bus, None).await?;
    let mut erased = 0;
    loop {
        let page = reader.page().await?;
        if page.is_empty() {
            return Ok(erased);
        }
        for (sequence, message) in page {
            if concerns(&message.payload, &mentions) {
                reader.remove(sequence).await?;
                erased += 1;
            }
        }
    }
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
