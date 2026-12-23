//! Background jobs on a JetStream work queue.
//!
//! Every kind of job is a constant [`JobKind`]: its name, and the role whose
//! processes do it. A domain declares how each of its kinds is done when it is
//! constructed ([`Jobs::handle`]), in every process; a process then starts the
//! kinds of the roles it runs ([`crate::Core::start_jobs`]) and leaves the
//! others to the processes of theirs. A kind nobody does is reported
//! ([`crate::job_coverage`]).
//!
//! `enqueue` stores a JSON payload under `job.<name>`. A running job keeps its lease alive with progress acks, so
//! long transcodes are not redelivered while healthy, and failed jobs retry
//! with exponential backoff up to `max_deliver` attempts. A job that failed
//! its last attempt is buried ([`crate::dead_letters`]), not dropped.
use std::{
    collections::BTreeSet,
    future::Future,
    sync::{Arc, LazyLock},
    time::{Duration, Instant},
};

use async_nats::jetstream::{self, AckKind};
use futures::{FutureExt as _, StreamExt as _, future::BoxFuture};
use opentelemetry::{KeyValue, metrics::Counter};
use parking_lot::Mutex;
use serde::{Serialize, de::DeserializeOwned};
use tokio_util::sync::CancellationToken;

use crate::{
    bus::{Bus, STREAM_JOBS, StartAt},
    dead_letters,
    error::{AppError, AppResult},
    settings::Process,
};

/// The roles whose processes do jobs. A new role is a variant of [`Process`],
/// an entry here and a constructor of [`JobKind`].
pub const JOB_ROLES: &[Process] = &[Process::Worker, Process::Media, Process::Models];

/// A kind of job: its name on the queue, and which processes do it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct JobKind {
    name: &'static str,
    role: Process,
}

impl JobKind {
    /// Done by `tokuly worker`, next to the outbox relay and the event
    /// consumers: work that cannot take the process down with it. `name` is
    /// a dotted lowercase identifier, e.g. `notes.link_preview`.
    pub const fn worker(name: &'static str) -> Self {
        Self { name, role: Process::Worker }
    }

    /// Done by `tokuly media`: work that runs ffmpeg or decodes media, whose
    /// memory depends on what people upload.
    pub const fn media(name: &'static str) -> Self {
        Self { name, role: Process::Media }
    }

    /// Done by `tokuly models`: work that runs a model ([`crate::models`]) and
    /// that nobody waits for in a request (those are [`crate::model_calls`]).
    pub const fn models(name: &'static str) -> Self {
        Self { name, role: Process::Models }
    }

    pub const fn name(self) -> &'static str {
        self.name
    }

    pub const fn role(self) -> Process {
        self.role
    }
}

#[derive(Clone)]
pub struct Jobs {
    bus: Bus,
    declared: Arc<Mutex<Vec<Declared>>>,
    /// The kinds this process takes jobs of right now.
    taking: Arc<Mutex<BTreeSet<&'static str>>>,
    /// When this process last took jobs of every kind it is meant to
    /// ([`Self::running`]).
    round_at: Arc<Mutex<Option<Instant>>>,
}

/// A kind with what does it ([`Jobs::handle`]).
#[derive(Clone)]
struct Declared {
    kind: JobKind,
    run: Arc<dyn Fn(Jobs, CancellationToken) -> BoxFuture<'static, ()> + Send + Sync>,
}

#[derive(Debug, Clone)]
pub struct JobOptions {
    /// Jobs of this kind processed in parallel by one worker process.
    pub concurrency: usize,
    /// Lease duration; renewed automatically while the handler runs.
    pub lease: Duration,
    /// Attempts before the job is given up on and buried.
    pub max_deliver: i64,
}

impl Default for JobOptions {
    fn default() -> Self {
        Self { concurrency: 4, lease: Duration::from_secs(60), max_deliver: 5 }
    }
}

impl Jobs {
    pub fn new(bus: Bus) -> Self {
        Self { bus, declared: Default::default(), taking: Default::default(), round_at: Default::default() }
    }

    /// Queues a job.
    pub async fn enqueue<T: Serialize + ?Sized>(&self, kind: JobKind, payload: &T) -> AppResult<()> {
        self.enqueue_inner(kind.name, payload, None).await
    }

    /// Queues a job at most once per `dedupe_id` within the dedupe window
    /// (2 minutes) — safe to call from retried requests.
    pub async fn enqueue_unique<T: Serialize + ?Sized>(
        &self,
        kind: JobKind,
        dedupe_id: &str,
        payload: &T,
    ) -> AppResult<()> {
        self.enqueue_inner(kind.name, payload, Some(dedupe_id)).await
    }

    async fn enqueue_inner<T: Serialize + ?Sized>(
        &self,
        name: &str,
        payload: &T,
        dedupe_id: Option<&str>,
    ) -> AppResult<()> {
        let body = serde_json::to_vec(payload).map_err(|e| AppError::internal(anyhow::anyhow!("job encode: {e}")))?;
        let dedupe = dedupe_id.map(|id| format!("{name}:{id}"));
        self.bus.publish_durable(format!("job.{name}"), body, dedupe.as_deref()).await
    }

    /// Declares how jobs of `kind` are done. Called while a domain is
    /// constructed, in every process, so each one knows every kind; nothing
    /// runs until [`crate::Core::start_jobs`].
    pub fn handle<T, F, Fut>(&self, kind: JobKind, options: JobOptions, handler: F)
    where
        T: DeserializeOwned + Send + 'static,
        F: Fn(T) -> Fut + Send + Sync + Clone + 'static,
        Fut: Future<Output = AppResult<()>> + Send + 'static,
    {
        let run = move |jobs: Jobs, cancel: CancellationToken| {
            let (options, handler) = (options.clone(), handler.clone());
            async move { jobs.run(kind, options, cancel, handler).await }.boxed()
        };
        self.declared.lock().push(Declared { kind, run: Arc::new(run) });
    }

    /// Every kind declared in this process, whoever does it.
    pub fn declared(&self) -> Vec<JobKind> {
        self.declared.lock().iter().map(|d| d.kind).collect()
    }

    /// Does the declared jobs of `roles`, and only those, until cancelled.
    /// Returns their kinds. Processes call [`crate::Core::start_jobs`].
    pub(crate) fn start(&self, roles: &[Process], cancel: &CancellationToken) -> Vec<JobKind> {
        let mine: Vec<Declared> =
            self.declared.lock().iter().filter(|d| roles.contains(&d.kind.role)).cloned().collect();
        for declared in &mine {
            tokio::spawn((declared.run)(self.clone(), cancel.clone()));
        }
        mine.into_iter().map(|d| d.kind).collect()
    }

    /// The names of the kinds this process takes jobs of right now: started,
    /// and connected to their queue.
    pub(crate) fn taking(&self) -> Vec<&'static str> {
        self.taking.lock().iter().copied().collect()
    }

    /// Whether this process took jobs of every kind it started within
    /// `within` (the health check of `tokuly media`).
    pub fn running(&self, within: Duration) -> bool {
        self.round_at.lock().is_some_and(|at| at.elapsed() <= within)
    }

    pub(crate) fn round_done(&self) {
        *self.round_at.lock() = Some(Instant::now());
    }

    /// Processes jobs of one kind until cancelled, whatever the role of this
    /// process ([`Self::handle`] and [`crate::Core::start_jobs`] are for
    /// domains and processes).
    pub async fn run<T, F, Fut>(&self, kind: JobKind, options: JobOptions, cancel: CancellationToken, handler: F)
    where
        T: DeserializeOwned + Send + 'static,
        F: Fn(T) -> Fut + Send + Sync + Clone + 'static,
        Fut: Future<Output = AppResult<()>> + Send + 'static,
    {
        let name = kind.name;
        let durable = format!("job-{}", name.replace('.', "-"));
        let subject = format!("job.{name}");
        loop {
            if cancel.is_cancelled() {
                return;
            }
            let consumer = match self
                .bus
                .durable_consumer(
                    STREAM_JOBS,
                    &durable,
                    vec![subject.clone()],
                    options.lease,
                    options.max_deliver,
                    // A queue: jobs enqueued before the first worker are work too.
                    StartAt::All,
                )
                .await
            {
                Ok(c) => c,
                Err(e) => {
                    tracing::error!(job = name, error = %e, "job consumer setup failed; retrying");
                    tokio::time::sleep(Duration::from_secs(2)).await;
                    continue;
                }
            };
            let mut messages = match consumer.messages().await {
                Ok(m) => m,
                Err(e) => {
                    tracing::error!(job = name, error = %e, "job stream failed; retrying");
                    tokio::time::sleep(Duration::from_secs(2)).await;
                    continue;
                }
            };
            tracing::info!(job = name, concurrency = options.concurrency, "job worker started");
            let _taking = Taking::new(self, name);
            let limiter = Arc::new(tokio::sync::Semaphore::new(options.concurrency.max(1)));
            loop {
                // Take a slot first so we never hold more leases than we can work on.
                let permit = tokio::select! {
                    _ = cancel.cancelled() => return,
                    permit = limiter.clone().acquire_owned() => permit.expect("semaphore is never closed"),
                };
                let next = tokio::select! {
                    _ = cancel.cancelled() => return,
                    next = messages.next() => next,
                };
                let message = match next {
                    Some(Ok(m)) => m,
                    Some(Err(e)) => {
                        tracing::warn!(job = name, error = %e, "job stream error; reconnecting");
                        break;
                    }
                    None => break,
                };
                let handler = handler.clone();
                let options = options.clone();
                let (bus, durable) = (self.bus.clone(), durable.clone());
                tokio::spawn(async move {
                    let _permit = permit;
                    run_one(&bus, &durable, message, name, &options, handler).await;
                });
            }
            tokio::time::sleep(Duration::from_millis(500)).await;
        }
    }
}

/// While it lives, this process takes jobs of the kind ([`Jobs::taking`]).
struct Taking {
    jobs: Jobs,
    name: &'static str,
}

impl Taking {
    fn new(jobs: &Jobs, name: &'static str) -> Self {
        jobs.taking.lock().insert(name);
        Self { jobs: jobs.clone(), name }
    }
}

impl Drop for Taking {
    fn drop(&mut self) {
        self.jobs.taking.lock().remove(self.name);
    }
}

async fn run_one<T, F, Fut>(
    bus: &Bus,
    durable: &str,
    message: jetstream::Message,
    name: &str,
    options: &JobOptions,
    handler: F,
) where
    T: DeserializeOwned,
    F: Fn(T) -> Fut,
    Fut: Future<Output = AppResult<()>>,
{
    let delivered = message.info().map(|i| i.delivered).unwrap_or(1);
    let payload: T = match serde_json::from_slice(&message.payload) {
        Ok(p) => p,
        Err(e) => {
            count_run(name, "buried");
            dead_letters::bury_or_log(
                bus,
                durable,
                &message.subject,
                &message.payload,
                &format!("undecodable job: {e}"),
                delivered,
            )
            .await;
            let _ = message.ack_with(AckKind::Term).await;
            return;
        }
    };
    let started = Instant::now();
    let work = handler(payload);
    tokio::pin!(work);
    let mut keepalive = tokio::time::interval(options.lease / 3);
    keepalive.tick().await; // first tick fires immediately
    let result = loop {
        tokio::select! {
            result = &mut work => break result,
            _ = keepalive.tick() => {
                let _ = message.ack_with(AckKind::Progress).await;
            }
        }
    };
    match result {
        Ok(()) => {
            count_run(name, "ok");
            tracing::debug!(job = name, elapsed_ms = started.elapsed().as_millis() as u64, "job done");
            if let Err(e) = message.ack().await {
                tracing::warn!(job = name, error = %e, "job ack failed");
            }
        }
        Err(e) if delivered >= options.max_deliver => {
            count_run(name, "buried");
            dead_letters::bury_or_log(bus, durable, &message.subject, &message.payload, &e.to_string(), delivered)
                .await;
            let _ = message.ack_with(AckKind::Term).await;
        }
        Err(e) => {
            count_run(name, "retry");
            let delay = Duration::from_secs((5u64 << delivered.clamp(0, 6)).min(600));
            tracing::warn!(job = name, delivered, retry_in = ?delay, error = %e, "job failed; will retry");
            let _ = message.ack_with(AckKind::Nak(Some(delay))).await;
        }
    }
}

/// `tokuly.jobs.runs`: every run of a job, by job (`tokuly.job`) and how it
/// ended (`outcome`: ok; retry, failed with attempts left; buried, failed for
/// the last time or undecodable, now a dead letter).
fn count_run(name: &str, outcome: &'static str) {
    static RUNS: LazyLock<Counter<u64>> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .u64_counter("tokuly.jobs.runs")
            .with_description("Runs of background jobs, by job and outcome")
            .build()
    });
    RUNS.add(1, &[KeyValue::new("tokuly.job", name.to_owned()), KeyValue::new("outcome", outcome)]);
}
