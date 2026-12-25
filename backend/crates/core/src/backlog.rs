//! How far behind the event platform is: the age of the oldest outbox row,
//! what each durable consumer has still to handle, which of its partitions
//! are held by an event that fails, what the job queue in PostgreSQL holds by
//! kind ([`JOB_QUEUE`]), and how much was given up on ([`crate::dead_letters`]).
//! The worker reports it as metrics ([`report`]); the staff console shows it
//! next to the dead letters.
use std::{
    collections::BTreeMap,
    sync::{Arc, Mutex, PoisonError},
    time::Duration,
};

use async_nats::jetstream::{
    consumer::Info,
    stream::{LastRawMessageErrorKind, Stream},
};

use chrono::{DateTime, Utc};
use futures::{StreamExt as _, TryStreamExt as _};
use opentelemetry::KeyValue;
use sqlx::PgPool;
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

use crate::{
    bus::{Bus, STREAM_ANALYTICS, STREAM_EVENTS, STREAM_LOCATIONS},
    dead_letters,
    error::{AppError, AppResult},
    events::{self, Event},
    jobs::{failed, queued},
};

/// The streams whose consumers are measured.
const CONSUMED: [&str; 3] = [STREAM_EVENTS, STREAM_ANALYTICS, STREAM_LOCATIONS];

/// What the job queue in PostgreSQL is called beside the streams, in the
/// metrics and in the console: each kind of job is one of its consumers.
pub const JOB_QUEUE: &str = "JOBS";

pub use crate::jobs::queued::bytes as job_queue_bytes;

/// How often the worker measures.
const REPORT_EVERY: Duration = Duration::from_secs(30);

#[derive(Debug, Clone, Default, PartialEq)]
pub struct Backlog {
    /// How long the oldest row has waited in the outbox; `None` when it is empty.
    pub oldest_outbox_age: Option<Duration>,
    pub consumers: Vec<ConsumerBacklog>,
    /// What was given up on: messages on the `DEAD` stream, and jobs.
    pub dead_letters: u64,
}

/// What a durable consumer, or a kind of job, has still to handle. A consumer
/// of events is one, whatever the number of its partitions.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct ConsumerBacklog {
    /// The stream it reads; [`JOB_QUEUE`] for a kind of job.
    pub stream: &'static str,
    pub consumer: String,
    /// Messages it has not been given yet; of jobs those whose time has come.
    pub pending: u64,
    /// Messages it was given and has not acknowledged.
    pub unacknowledged: u64,
    /// Those of them it was given more than once.
    pub redelivered: u64,
    /// For events: when the oldest one it has not handled was published; for
    /// jobs: when the oldest pending one could have started.
    /// `None` when there is none.
    pub oldest: Option<DateTime<Utc>>,
    /// Its partitions that wait for an event that failed, by number.
    pub blocked: Vec<BlockedPartition>,
}

impl ConsumerBacklog {
    /// How long the oldest event it has not handled has waited.
    pub fn oldest_age(&self) -> Duration {
        age(self.oldest)
    }
}

/// A partition of a consumer in which every later event waits for one that
/// is being tried again.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BlockedPartition {
    pub partition: u8,
    pub event_id: Uuid,
    pub topic: String,
    /// When the event was published.
    pub since: DateTime<Utc>,
}

fn age(at: Option<DateTime<Utc>>) -> Duration {
    at.and_then(|at| (Utc::now() - at).to_std().ok()).unwrap_or_default()
}

fn unavailable(e: impl std::fmt::Display) -> AppError {
    AppError::unavailable("BUS_UNAVAILABLE", format!("backlog cannot be read: {e}"))
}

/// Measures the backlog now.
pub async fn measure(db: &PgPool, bus: &Bus) -> AppResult<Backlog> {
    let oldest: Option<DateTime<Utc>> = sqlx::query_scalar("SELECT min(occurred_at) FROM outbox").fetch_one(db).await?;
    let mut measured = Vec::new();
    for stream in CONSUMED {
        measured.extend(consumers(bus, stream).await?);
    }
    measured.extend(job_kinds(db).await?);
    measured.sort_by(|a, b| (a.stream, &a.consumer).cmp(&(b.stream, &b.consumer)));
    let dead_letters = dead_letters::count(bus).await? + failed::count(db).await?;
    Ok(Backlog { oldest_outbox_age: oldest.map(|at| age(Some(at))), consumers: measured, dead_letters })
}

/// How many partitions are looked into at a time for their oldest event.
const LOOKUPS: usize = 16;

/// The consumers of one stream, by name. The JetStream consumers of the
/// partitions of one durable consumer (and, during the move to partitions,
/// the one it had before) are added up.
pub async fn consumers(bus: &Bus, stream: &'static str) -> AppResult<Vec<ConsumerBacklog>> {
    let handle = bus.js.get_stream(bus.stream_name(stream)).await.map_err(unavailable)?;
    let infos: Vec<Info> = handle.consumers().try_collect().await.map_err(unavailable)?;
    let mut found: BTreeMap<String, ConsumerBacklog> = BTreeMap::new();
    let mut behind = Vec::new();
    for info in infos {
        let (consumer, partition) = match stream {
            STREAM_EVENTS => events::parse_consumer_name(&info.name),
            _ => (info.name.as_str(), None),
        };
        let row = found.entry(consumer.to_owned()).or_insert_with(|| ConsumerBacklog {
            stream,
            consumer: consumer.to_owned(),
            ..Default::default()
        });
        row.pending += info.num_pending;
        row.unacknowledged += info.num_ack_pending as u64;
        row.redelivered += info.num_redelivered as u64;
        if let Some(partition) = partition
            && (info.num_pending > 0 || info.num_ack_pending > 0)
        {
            behind.push((consumer.to_owned(), partition, info));
        }
    }
    let handle = &handle;
    let mut looked_up = futures::stream::iter(behind)
        .map(async |(consumer, partition, info)| (consumer, partition, first_unhandled(bus, handle, &info).await, info))
        .buffer_unordered(LOOKUPS);
    while let Some((consumer, partition, first, info)) = looked_up.next().await {
        let (Some(first), Some(row)) = (first?, found.get_mut(&consumer)) else { continue };
        row.oldest = Some(row.oldest.map_or(first.published_at, |oldest| oldest.min(first.published_at)));
        if info.num_ack_pending > 0 && info.num_redelivered > 0 {
            row.blocked.push(BlockedPartition {
                partition,
                event_id: first.event_id,
                topic: first.topic,
                since: first.published_at,
            });
        }
    }
    drop(looked_up);
    let mut rows: Vec<ConsumerBacklog> = found.into_values().collect();
    for row in &mut rows {
        row.blocked.sort_by_key(|blocked| blocked.partition);
    }
    Ok(rows)
}

/// The kinds of job as consumers of the [`JOB_QUEUE`], by name.
pub async fn job_kinds(db: &PgPool) -> AppResult<Vec<ConsumerBacklog>> {
    let kinds = queued::by_kind(db).await?.into_iter().map(|kind| ConsumerBacklog {
        stream: JOB_QUEUE,
        consumer: format!("job-{}", kind.name.replace('.', "-")),
        pending: kind.ready.unsigned_abs(),
        unacknowledged: kind.running.unsigned_abs(),
        redelivered: kind.failed_before.unsigned_abs(),
        oldest: kind.oldest_ready,
        blocked: Vec::new(),
    });
    Ok(kinds.collect())
}

/// How many jobs there are: to be done now or later, or running.
pub async fn queued_jobs(db: &PgPool) -> AppResult<u64> {
    Ok(queued::by_kind(db).await?.iter().map(|kind| (kind.ready + kind.later + kind.running).unsigned_abs()).sum())
}

struct FirstUnhandled {
    event_id: Uuid,
    topic: String,
    published_at: DateTime<Utc>,
}

/// The event a partition is at: the first after its acknowledgements that it
/// reads. `None` when it was handled between the two questions.
async fn first_unhandled(bus: &Bus, stream: &Stream, info: &Info) -> AppResult<Option<FirstUnhandled>> {
    let config = &info.config;
    let filters = if config.filter_subjects.is_empty() {
        std::slice::from_ref(&config.filter_subject)
    } else {
        config.filter_subjects.as_slice()
    };
    let mut first = None;
    for filter in filters {
        let next = stream
            .raw_message_builder()
            .sequence(info.ack_floor.stream_sequence + 1)
            .next_by_subject(filter.clone())
            .send()
            .await;
        match next {
            Ok(message) => {
                if first.as_ref().is_none_or(|(sequence, _)| message.sequence < *sequence) {
                    first = Some((message.sequence, message));
                }
            }
            Err(e) if e.kind() == LastRawMessageErrorKind::NoMessageFound => {}
            Err(e) => return Err(unavailable(e)),
        }
    }
    Ok(first.map(|(_, message)| {
        let topic = events::parse_subject(bus.plain_subject(&message.subject)).map_or("", |(_, topic)| topic);
        FirstUnhandled {
            // An event that cannot be read is buried at once: nil is not seen for long.
            event_id: serde_json::from_slice::<Event>(&message.payload).map_or(Uuid::nil(), |event| event.id),
            topic: topic.to_owned(),
            published_at: DateTime::from_timestamp(message.time.unix_timestamp(), message.time.nanosecond())
                .unwrap_or_default(),
        }
    }))
}

/// Measures the backlog every half minute until cancelled and records it as
/// metrics (exported with the traces, `TOKULY_OTLP_ENDPOINT`):
///
/// - `tokuly.outbox.oldest_age` (seconds; 0 when the outbox is empty)
/// - `tokuly.consumer.pending` and `tokuly.consumer.unacknowledged`
///   (attributes `stream`, `consumer`)
/// - `tokuly.consumer.oldest_age` (seconds; the oldest event a consumer of
///   events has not handled, 0 when there is none)
/// - `tokuly.consumer.blocked_age` (seconds since the event was published;
///   attributes `consumer`, `partition`, `topic`, `event`): only while an
///   event that failed holds the partition
/// - `tokuly.dead_letters`
pub async fn report(db: PgPool, bus: Bus, cancel: CancellationToken) {
    let meter = opentelemetry::global::meter("tokuly");
    let oldest = meter
        .f64_gauge("tokuly.outbox.oldest_age")
        .with_unit("s")
        .with_description("Age of the oldest outbox row")
        .build();
    let pending = meter
        .u64_gauge("tokuly.consumer.pending")
        .with_description("Messages a consumer has not been given yet")
        .build();
    let unacknowledged = meter
        .u64_gauge("tokuly.consumer.unacknowledged")
        .with_description("Messages a consumer was given and has not acknowledged")
        .build();
    let oldest_event = meter
        .f64_gauge("tokuly.consumer.oldest_age")
        .with_unit("s")
        .with_description("Age of the oldest event a consumer has not handled")
        .build();
    // Observed rather than recorded: a partition that is free again has no
    // value any more, instead of its last one.
    let blocked: Arc<Mutex<Vec<(DateTime<Utc>, Vec<KeyValue>)>>> = Arc::default();
    let observed = blocked.clone();
    let _blocked_age = meter
        .f64_observable_gauge("tokuly.consumer.blocked_age")
        .with_unit("s")
        .with_description("Age of an event that fails and holds its partition of a consumer")
        .with_callback(move |observer| {
            for (since, attributes) in observed.lock().unwrap_or_else(PoisonError::into_inner).iter() {
                observer.observe(age(Some(*since)).as_secs_f64(), attributes);
            }
        })
        .build();
    let dead =
        meter.u64_gauge("tokuly.dead_letters").with_description("Messages and jobs that were given up on").build();
    let mut every = tokio::time::interval(REPORT_EVERY);
    loop {
        tokio::select! {
            _ = cancel.cancelled() => return,
            _ = every.tick() => {}
        }
        let backlog = match measure(&db, &bus).await {
            Ok(backlog) => backlog,
            Err(e) => {
                tracing::warn!(error = %e, "backlog not measured");
                continue;
            }
        };
        oldest.record(backlog.oldest_outbox_age.unwrap_or_default().as_secs_f64(), &[]);
        for consumer in &backlog.consumers {
            let attributes =
                [KeyValue::new("stream", consumer.stream), KeyValue::new("consumer", consumer.consumer.clone())];
            pending.record(consumer.pending, &attributes);
            unacknowledged.record(consumer.unacknowledged, &attributes);
            if consumer.stream == STREAM_EVENTS {
                oldest_event.record(consumer.oldest_age().as_secs_f64(), &attributes);
            }
        }
        *blocked.lock().unwrap_or_else(PoisonError::into_inner) = backlog
            .consumers
            .iter()
            .flat_map(|consumer| consumer.blocked.iter().map(|at| (at.since, attributes_of(consumer, at))))
            .collect();
        dead.record(backlog.dead_letters, &[]);
    }
}

fn attributes_of(consumer: &ConsumerBacklog, blocked: &BlockedPartition) -> Vec<KeyValue> {
    vec![
        KeyValue::new("consumer", consumer.consumer.clone()),
        KeyValue::new("partition", i64::from(blocked.partition)),
        KeyValue::new("topic", blocked.topic.clone()),
        KeyValue::new("event", blocked.event_id.to_string()),
    ]
}
