//! Durable consumers of domain events, one event of a partition at a time.
use std::{future::Future, panic::AssertUnwindSafe, time::Duration};

use async_nats::jetstream::{
    self, AckKind,
    consumer::{Consumer, pull},
};
use connectrpc::ErrorCode;
use futures::{FutureExt as _, StreamExt as _};
use tokio::task::JoinSet;
use tokio_util::sync::CancellationToken;

use super::{Event, PARTITIONS, drain};
use crate::{
    bus::{Bus, STREAM_EVENTS, StartAt},
    dead_letters,
    error::{AppError, AppResult},
};

/// How many more times an event that cannot be buried (the bus takes no
/// letter) is held before it is given up with a log line.
const BURIAL_TRIES: i64 = 12;

/// Tries of an event that fails by itself: about a minute. It is either a race
/// that the next try sees settled (a deadlock, a row deleted between two
/// steps, one another consumer has yet to write), or it fails until someone
/// mends the cause. The rest of its partition does not wait for that.
const OWN_TRIES: i64 = 6;

/// Tries of an event whose handler ran into its time limit: each holds the
/// partition for as long as the limit.
const TIMED_OUT_TRIES: i64 = 2;

/// Options for a durable event consumer.
#[derive(Debug, Clone)]
pub struct ConsumeOptions {
    /// How long one try of the handler may take: it is stopped then, and
    /// the event counts as failed. A handler that hangs holds its partition
    /// for twice this long, so it is no longer than the work needs.
    pub time_limit: Duration,
    /// How long a partition stays with an instance that has gone silent. A
    /// running handler renews it, so this is how long an event, and what comes
    /// after it, waits when the process that held it died, not how long a
    /// handler may take.
    pub lease: Duration,
    /// Tries, at the most, before the consumer gives up on an event and buries
    /// it ([`crate::dead_letters`]). Only an outage gets them all: an event
    /// that fails by itself is given up on after about a minute.
    pub tries: i64,
    /// Where a consumer that does not exist yet starts: by default with the
    /// events published from now on.
    pub start: StartAt,
}

impl Default for ConsumeOptions {
    fn default() -> Self {
        Self {
            time_limit: Duration::from_secs(5 * 60),
            lease: Duration::from_secs(30),
            // With `retry_delay`: about twenty minutes of retries, enough
            // for a restart of the database or the search engine.
            tries: 12,
            start: StartAt::New,
        }
    }
}

/// The JetStream consumer of one partition of `durable`.
pub(crate) fn partition_name(durable: &str, partition: u8) -> String {
    format!("{durable}-p{partition}")
}

/// The durable consumer and the partition behind the name of a JetStream
/// consumer; no partition for a name that has none.
pub(crate) fn parse_name(name: &str) -> (&str, Option<u8>) {
    match name.rsplit_once("-p") {
        Some((durable, number)) if number.bytes().all(|b| b.is_ascii_digit()) => match number.parse() {
            Ok(partition) if partition < PARTITIONS => (durable, Some(partition)),
            _ => (name, None),
        },
        _ => (name, None),
    }
}

/// Consumes events matching `topics` (NATS wildcards allowed after the
/// domain, e.g. `"chat.>"`) under the durable name `durable` until
/// cancelled. Instances sharing a durable name share the work.
///
/// Events of one key are handled one after the other in the order they were
/// committed ([`super::Key`]); up to [`PARTITIONS`] events are handled at a
/// time. A failing event holds its partition: it is tried again with a
/// growing delay, and nothing later of the partition is handed out until it
/// is handled or buried. How long that takes depends on the error: one no
/// retry cures ([`AppError::is_permanent`]) buries it at once, an outage
/// ([`AppError::is_outage`]) after about twenty minutes, as the events behind
/// it would fail too, everything else after about a minute.
pub async fn consume<F, Fut>(
    bus: Bus,
    durable: &str,
    topics: &[&str],
    options: ConsumeOptions,
    cancel: CancellationToken,
    handler: F,
) where
    F: Fn(Event) -> Fut + Send + Sync + Clone + 'static,
    Fut: Future<Output = AppResult<()>> + Send + 'static,
{
    for topic in topics {
        // A wildcard or a number there would match the partition of the
        // subject instead of the domain.
        assert!(topic.starts_with(|c: char| c.is_ascii_lowercase()), "{durable} names no domain in {topic}");
    }
    // Every partition exists before the old consumer is drained and goes:
    // while it is there, they start with the first event of theirs.
    let start = loop {
        match create_all(&bus, durable, topics, &options).await {
            Ok(start) => break start,
            Err(e) => {
                tracing::error!(durable, error = %e, "event consumer setup failed; retrying");
                tokio::select! {
                    _ = cancel.cancelled() => return,
                    _ = tokio::time::sleep(Duration::from_secs(2)) => {}
                }
            }
        }
    };
    tracing::info!(durable, ?topics, "event consumer started");
    let mut tasks = JoinSet::new();
    for partition in 0..PARTITIONS {
        let topics = topics.iter().map(|topic| (*topic).to_owned()).collect();
        let place = Place { bus: bus.clone(), durable: durable.to_owned(), topics, partition, start };
        tasks.spawn(run_partition(place, options.clone(), cancel.clone(), handler.clone()));
    }
    tasks.spawn(drain::drain_unpartitioned(bus, durable.to_owned(), options, cancel, handler));
    while let Some(ended) = tasks.join_next().await {
        if let Err(e) = ended {
            tracing::error!(durable, error = %e, "part of an event consumer ended unexpectedly");
        }
    }
}

/// Creates the consumer of every partition, and says where they start.
async fn create_all(bus: &Bus, durable: &str, topics: &[&str], options: &ConsumeOptions) -> AppResult<StartAt> {
    let start = if drain::exists(bus, durable).await? { StartAt::All } else { options.start };
    for partition in 0..PARTITIONS {
        open(bus, durable, topics, partition, options.lease, start).await?;
    }
    Ok(start)
}

async fn open<T: AsRef<str>>(
    bus: &Bus,
    durable: &str,
    topics: &[T],
    partition: u8,
    lease: Duration,
    start: StartAt,
) -> AppResult<Consumer<pull::Config>> {
    let filters = topics.iter().map(|topic| format!("evt.{partition}.{}", topic.as_ref())).collect();
    bus.ordered_consumer(STREAM_EVENTS, &partition_name(durable, partition), filters, lease, start).await
}

struct Place {
    bus: Bus,
    durable: String,
    topics: Vec<String>,
    partition: u8,
    start: StartAt,
}

/// Handles the events of one partition, one after the other.
async fn run_partition<F, Fut>(place: Place, options: ConsumeOptions, cancel: CancellationToken, handler: F)
where
    F: Fn(Event) -> Fut,
    Fut: Future<Output = AppResult<()>>,
{
    let Place { bus, durable, topics, partition, start } = place;
    while !cancel.is_cancelled() {
        let opened = async {
            let consumer = open(&bus, &durable, &topics, partition, options.lease, start).await?;
            consumer
                .messages()
                .await
                .map_err(|e| AppError::unavailable("BUS_UNAVAILABLE", format!("event stream failed: {e}")))
        };
        match opened.await {
            Ok(mut messages) => loop {
                let next = tokio::select! {
                    _ = cancel.cancelled() => return,
                    next = messages.next() => next,
                };
                match next {
                    Some(Ok(message)) => handle_message(&bus, message, &durable, &options, &handler).await,
                    Some(Err(e)) => {
                        tracing::warn!(durable, partition, error = %e, "event consumer error; reconnecting");
                        break;
                    }
                    None => break,
                }
            },
            Err(e) => tracing::error!(durable, partition, error = %e, "event consumer setup failed; retrying"),
        }
        tokio::select! {
            _ = cancel.cancelled() => return,
            _ = tokio::time::sleep(Duration::from_secs(2)) => {}
        }
    }
}

/// How many tries an event gets that failed with `error`.
fn tries_for(error: &AppError, options: &ConsumeOptions) -> i64 {
    let most = if error.is_permanent() {
        1
    } else if error.is_outage() {
        options.tries
    } else if error.code == ErrorCode::DeadlineExceeded {
        TIMED_OUT_TRIES
    } else {
        OWN_TRIES
    };
    most.min(options.tries)
}

/// How long a failed event waits for its next try: 2 s, doubling up to 5
/// minutes.
fn retry_delay(delivered: i64) -> Duration {
    Duration::from_secs((1u64 << delivered.clamp(1, 9)).min(300))
}

/// Handles one message and settles it: acknowledged, held for another try,
/// or buried.
///
/// Holding is a negative acknowledgement with a delay. The message stays the
/// one that is in flight meanwhile, and as a partition has only one, nothing
/// later is handed out; the count of tries is the server's, so neither is
/// lost with this process.
pub(super) async fn handle_message<F, Fut>(
    bus: &Bus,
    message: jetstream::Message,
    durable: &str,
    options: &ConsumeOptions,
    handler: &F,
) where
    F: Fn(Event) -> Fut,
    Fut: Future<Output = AppResult<()>>,
{
    if dead_letters::redriven_for_another(&message, durable) {
        let _ = message.ack().await;
        return;
    }
    let tries = message.info().map(|i| i.delivered).unwrap_or(1);
    let result = match serde_json::from_slice::<Event>(&message.payload) {
        Ok(event) => {
            let (topic, id) = (event.topic.clone(), event.id);
            let result = attempt(&message, options, handler(event)).await;
            if let Err(e) = &result
                && tries < tries_for(e, options)
            {
                let delay = retry_delay(tries);
                tracing::warn!(durable, %topic, %id, tries, retry_in = ?delay, error = %e, "event handler failed; will retry");
                let _ = message.ack_with(AckKind::Nak(Some(delay))).await;
                return;
            }
            result.map_err(|e| e.to_string())
        }
        Err(e) => Err(format!("undecodable event: {e}")),
    };
    match result {
        Ok(()) => {
            if let Err(e) = message.ack().await {
                tracing::warn!(durable, subject = %message.subject, error = %e, "event ack failed");
            }
        }
        Err(error) => give_up(bus, &message, durable, options, tries, &error).await,
    }
}

/// Buries an event, which frees its partition. While no letter can be stored
/// the event is held as if it had failed again.
async fn give_up(
    bus: &Bus,
    message: &jetstream::Message,
    durable: &str,
    options: &ConsumeOptions,
    tries: i64,
    error: &str,
) {
    let subject = message.subject.as_str();
    match dead_letters::bury(bus, durable, subject, &message.payload, error, tries).await {
        Ok(()) => tracing::error!(
            durable,
            subject,
            tries,
            error,
            "gave up on an event; buried (see `tokuly dead-letters list`)"
        ),
        Err(e) if tries < options.tries + BURIAL_TRIES => {
            tracing::error!(durable, subject, tries, error, bury_error = %e, "an event could not be buried; held");
            let _ = message.ack_with(AckKind::Nak(Some(retry_delay(tries)))).await;
            return;
        }
        Err(e) => {
            tracing::error!(durable, subject, tries, error, bury_error = %e, "gave up on an event and could not bury it; lost");
        }
    }
    let _ = message.ack_with(AckKind::Term).await;
}

/// One try of a handler: renews the lease while it runs, and turns running
/// too long and panicking into errors.
async fn attempt(
    message: &jetstream::Message,
    &ConsumeOptions { time_limit, lease, .. }: &ConsumeOptions,
    work: impl Future<Output = AppResult<()>>,
) -> AppResult<()> {
    let mut work = std::pin::pin!(AssertUnwindSafe(work).catch_unwind());
    let mut limit = std::pin::pin!(tokio::time::sleep(time_limit));
    let mut renew = tokio::time::interval_at(tokio::time::Instant::now() + lease / 3, lease / 3);
    loop {
        tokio::select! {
            biased;
            done = &mut work => {
                return done.unwrap_or_else(|_| Err(AppError::internal(anyhow::anyhow!("the event handler panicked"))));
            }
            _ = &mut limit => {
                return Err(AppError {
                    code: ErrorCode::DeadlineExceeded,
                    ..AppError::internal(anyhow::anyhow!("the event handler took longer than {time_limit:?}"))
                });
            }
            _ = renew.tick() => {
                if let Err(e) = message.ack_with(AckKind::Progress).await {
                    tracing::warn!(subject = %message.subject, error = %e, "event lease not renewed");
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_error_decides_how_long_an_event_holds_its_partition() {
        let options = ConsumeOptions::default();
        let waits = |error: &AppError| -> Duration { (1..tries_for(error, &options)).map(retry_delay).sum() };
        assert_eq!(waits(&AppError::invalid("BAD", "bad")), Duration::ZERO);
        let outage = waits(&AppError::unavailable("DOWN", "down"));
        assert!((Duration::from_secs(15 * 60)..Duration::from_secs(30 * 60)).contains(&outage), "{outage:?}");
        for own in [
            AppError::not_found("GONE", "gone"),
            AppError::internal(anyhow::anyhow!("a bug")),
            AppError::precondition("NOT_NOW", "not now"),
        ] {
            assert_eq!(waits(&own), Duration::from_secs(62), "{own}");
        }
        let hung = AppError { code: ErrorCode::DeadlineExceeded, ..AppError::internal(anyhow::anyhow!("too long")) };
        assert_eq!(tries_for(&hung, &options), 2);
        let few = ConsumeOptions { tries: 1, ..options };
        assert_eq!(tries_for(&hung, &few), 1, "never more than the consumer allows");
    }

    #[test]
    fn retries_come_quickly_at_first() {
        assert_eq!(retry_delay(1), Duration::from_secs(2));
        assert_eq!(retry_delay(8), Duration::from_secs(256));
        assert_eq!(retry_delay(9), Duration::from_secs(300));
        assert_eq!(retry_delay(40), Duration::from_secs(300));
    }

    #[test]
    fn the_name_of_a_partition_leads_back_to_its_consumer() {
        assert_eq!(partition_name("notify-events", 11), "notify-events-p11");
        assert_eq!(parse_name("notify-events-p11"), ("notify-events", Some(11)));
        assert_eq!(parse_name("notify-events"), ("notify-events", None));
        assert_eq!(parse_name("notify-p16"), ("notify-p16", None), "no such partition");
        assert_eq!(parse_name("notify-players"), ("notify-players", None));
        assert_eq!(parse_name("notify-p"), ("notify-p", None));
    }
}
