//! Background jobs: work that a request, an event or the clock causes and
//! nobody waits for. `docs/develop/backend/jobs.md` is the guide.
//!
//! A kind of job is a type ([`Kind`]): its name, the role whose processes do
//! it, what it is about (the payload), when two jobs are the same one (the
//! key) and how often it is tried. A domain says how its kinds are done while
//! it is constructed ([`Jobs::serve`], [`Jobs::every`]), in every process; a
//! process then starts the kinds of the roles it runs
//! ([`crate::Core::start_jobs`]) and leaves the others to the processes of
//! theirs. A kind nobody does is reported ([`crate::job_coverage`]).
//!
//! Jobs are rows in PostgreSQL, written by [`enqueue`] in the transaction that
//! causes them: both are there or neither. A job that failed for the last time
//! stays in its table, where the dead letters show it ([`crate::dead_letters`]).
//!
//! The table, its functions and the taking of jobs are the crate
//! `graphile_worker`, which is named in this module and in [`crate::db`] only.
use std::{
    collections::{BTreeSet, HashMap, HashSet},
    future::Future,
    sync::{Arc, LazyLock},
    time::{Duration, Instant},
};

use chrono::{DateTime, Utc};
use futures::{FutureExt as _, future::BoxFuture};
use opentelemetry::{KeyValue, metrics::Counter};
use parking_lot::Mutex;
use serde::{Serialize, de::DeserializeOwned};
use sqlx::{PgPool, Postgres, Transaction};
use tokio_util::{sync::CancellationToken, task::TaskTracker};

use crate::{
    bus::Bus,
    error::{AppError, AppResult},
    settings::Process,
};

mod alive;
pub(crate) mod failed;
pub(crate) mod queued;
mod schedule;
mod turns;
mod wake;
mod worker;

pub use schedule::{Schedule, Tick};
pub use turns::Turns;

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

/// A kind of job on the PostgreSQL queue, implemented by a type that is only a
/// name (`pub struct Deliver;`).
pub trait Kind: Send + Sync + 'static {
    /// What a job is about. Jobs written by the release before are read by
    /// this one, and the other way round while it is rolled out: fields are
    /// added with `#[serde(default)]`.
    type Payload: Serialize + DeserializeOwned + Send + Sync + 'static;

    const KIND: JobKind;

    const RETRIES: Retries = Retries::DEFAULT;

    /// Whether somebody waits for these jobs right now (a phone that is to
    /// ring). When the process that does one dies, or is cut off, another has
    /// it within about ten seconds instead of two to three minutes. A process
    /// that is only slow to answer is taken for dead as quickly, so running
    /// twice, and twice at once, has to be harmless and cheap.
    const URGENT: bool = false;

    /// Jobs with the same key are one job: queueing it again replaces the one
    /// that waits (its payload and its time), and one that is running now is
    /// followed by the new one. `None`: every job is another one.
    fn key(_payload: &Self::Payload) -> Option<String> {
        None
    }
}

/// How often a job is tried, and how long it waits in between: `first`,
/// doubling up to `longest`. An error no retry cures
/// ([`AppError::is_permanent`]) ends it at once, and "not found", which is
/// often a race, after [`NOT_FOUND_TRIES`].
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Retries {
    pub tries: i16,
    pub first: Duration,
    pub longest: Duration,
}

impl Retries {
    /// About half an hour: as long as the bus tries an event.
    pub const DEFAULT: Self = Self { tries: 12, first: Duration::from_secs(2), longest: Duration::from_secs(300) };

    /// As many of these tries as fit into half of `period`. A kind that runs
    /// by the clock is given up on, and reported, before its next time comes
    /// and replaces it: one that always fails would otherwise never be.
    fn within(self, period: Duration) -> Self {
        let mut left = period / 2;
        let mut tries = 1;
        while tries < self.tries {
            let Some(rest) = left.checked_sub(self.delay(tries)) else { break };
            left = rest;
            tries += 1;
        }
        Self { tries, ..self }
    }

    /// How long to wait after the `attempt`th try (from 1) failed.
    fn delay(self, attempt: i16) -> Duration {
        let doublings = u32::try_from(attempt.saturating_sub(1)).unwrap_or(0).min(20);
        self.first.saturating_mul(1 << doublings).min(self.longest)
    }
}

/// How often something that was not found is looked for, unless the kind gives
/// up sooner.
pub const NOT_FOUND_TRIES: i16 = 6;

#[derive(Debug, Clone, Copy, Default)]
pub struct EnqueueOptions {
    /// Not before this time; at once by default.
    pub run_at: Option<DateTime<Utc>>,
}

/// How a process does the jobs of a kind.
#[derive(Debug, Clone, Copy)]
pub struct ServeOptions {
    /// Jobs of this kind done at a time by one process.
    pub concurrency: usize,
    /// A run that takes longer is stopped and counts as failed.
    pub time_limit: Duration,
}

impl Default for ServeOptions {
    fn default() -> Self {
        Self { concurrency: 4, time_limit: Duration::from_secs(15 * 60) }
    }
}

/// Queues a job in the transaction that causes it: it is there when `tx`
/// commits, and never was when it does not.
pub async fn enqueue<K: Kind>(
    tx: &mut Transaction<'_, Postgres>,
    _kind: K,
    payload: &K::Payload,
    options: EnqueueOptions,
) -> AppResult<()> {
    put::<K>(tx, std::slice::from_ref(payload), options).await
}

/// Queues several jobs of one kind in one statement. Of those with the same
/// key the last one counts.
///
/// Not for one job per recipient of something: that is one job which names the
/// audience and goes through it page by page (`docs/develop/backend/jobs.md`).
pub async fn enqueue_all<K: Kind>(
    tx: &mut Transaction<'_, Postgres>,
    _kind: K,
    payloads: &[K::Payload],
    options: EnqueueOptions,
) -> AppResult<()> {
    put::<K>(tx, payloads, options).await
}

/// Keys are one namespace for all kinds.
fn whole_key<K: Kind>(payload: &K::Payload) -> Option<String> {
    K::key(payload).map(|key| format!("{}:{key}", K::KIND.name))
}

fn encode<K: Kind>(payload: &K::Payload) -> AppResult<serde_json::Value> {
    serde_json::to_value(payload).map_err(|e| AppError::internal(anyhow::anyhow!("job encode: {e}")))
}

async fn put<K: Kind>(
    tx: &mut Transaction<'_, Postgres>,
    payloads: &[K::Payload],
    options: EnqueueOptions,
) -> AppResult<()> {
    let (mut bodies, mut keys) = (Vec::with_capacity(payloads.len()), Vec::with_capacity(payloads.len()));
    let mut taken = HashSet::new();
    for payload in payloads.iter().rev() {
        let key = whole_key::<K>(payload);
        if key.as_ref().is_none_or(|key| taken.insert(key.clone())) {
            bodies.push(encode::<K>(payload)?);
            keys.push(key);
        }
    }
    if bodies.is_empty() {
        return Ok(());
    }
    bodies.reverse();
    keys.reverse();
    sqlx::query("SELECT enqueue_jobs($1, $2, $3, $4, $5)")
        .bind(K::KIND.name)
        .bind(bodies)
        .bind(keys)
        .bind(options.run_at)
        .bind(i32::from(K::RETRIES.tries))
        .execute(&mut **tx)
        .await?;
    Ok(())
}

#[derive(Clone)]
pub struct Jobs {
    db: PgPool,
    wakes: wake::Wakes,
    alive: alive::Alive,
    declared: Arc<Mutex<Vec<Declared>>>,
    /// What each kind that runs by the clock does at one of its times ([`Self::every`]).
    timers: Arc<Mutex<HashMap<&'static str, Work>>>,
    /// The kinds this process takes jobs of right now.
    taking: Arc<Mutex<BTreeSet<&'static str>>>,
    /// When this process last took jobs of every kind it is meant to
    /// ([`Self::running`]).
    round_at: Arc<Mutex<Option<Instant>>>,
    /// The workers of the PostgreSQL queue, which give back what they were
    /// doing when they stop ([`Self::stopped`]).
    workers: TaskTracker,
}

type Run = Arc<dyn Fn(Jobs, CancellationToken) -> BoxFuture<'static, ()> + Send + Sync>;
type Work = Arc<dyn Fn() -> BoxFuture<'static, AppResult<()>> + Send + Sync>;

/// A kind with what does it ([`Jobs::serve`]).
#[derive(Clone)]
struct Declared {
    kind: JobKind,
    retries: Retries,
    urgent: bool,
    run: Run,
}

impl Jobs {
    pub fn new(db: PgPool) -> Self {
        Self {
            db,
            wakes: Default::default(),
            alive: Default::default(),
            declared: Default::default(),
            timers: Default::default(),
            taking: Default::default(),
            round_at: Default::default(),
            workers: TaskTracker::new(),
        }
    }

    /// Says how jobs of kind `K` are done. Called while a domain is
    /// constructed, in every process, so each one knows every kind; nothing
    /// runs until [`crate::Core::start_jobs`].
    ///
    /// A job may run more than once (a process that died in the middle of it),
    /// and two jobs of a kind may run in either order.
    pub fn serve<K, F, Fut>(&self, _kind: K, options: ServeOptions, handler: F)
    where
        K: Kind,
        F: Fn(K::Payload) -> Fut + Send + Sync + 'static,
        Fut: Future<Output = AppResult<()>> + Send + 'static,
    {
        self.serve_with::<K, _, _>(options, None, handler);
    }

    /// Runs `handler` by the clock, once per time of `schedule` whatever the
    /// number of processes, and never twice at a time. A time that passed
    /// while no process was running is made up for once. The kind's retries end
    /// before its next time ([`Retries::within`]).
    pub fn every<K, F, Fut>(&self, _kind: K, schedule: Schedule, handler: F)
    where
        K: Kind<Payload = Tick>,
        F: Fn() -> Fut + Send + Sync + 'static,
        Fut: Future<Output = AppResult<()>> + Send + 'static,
    {
        let options = ServeOptions { concurrency: 1, time_limit: Duration::from_secs(3600) };
        let handler: Work = Arc::new(move || handler().boxed());
        self.timers.lock().insert(K::KIND.name, handler.clone());
        self.serve_with::<K, _, _>(options, Some(schedule), move |Tick {}| handler());
    }

    /// Does the work of the timer `name` once, here and now, whoever else is at it and whether or not this process
    /// takes its jobs (for tests). A job queued for it would wait for the run of this minute, which sleeps between
    /// the times of a kind that is faster than that.
    ///
    /// # Panics
    /// When no such timer is declared.
    pub async fn work_now(&self, name: &str) -> AppResult<()> {
        let work = self.timers.lock().get(name).cloned();
        work.unwrap_or_else(|| panic!("no timer is called {name}"))().await
    }

    fn serve_with<K, F, Fut>(&self, options: ServeOptions, schedule: Option<Schedule>, handler: F)
    where
        K: Kind,
        F: Fn(K::Payload) -> Fut + Send + Sync + 'static,
        Fut: Future<Output = AppResult<()>> + Send + 'static,
    {
        let handler: worker::Handler<K> = Arc::new(move |payload| handler(payload).boxed());
        let retries = schedule.map_or(K::RETRIES, |schedule| K::RETRIES.within(schedule.period()));
        // Whoever is waited for every few seconds is missed as quickly.
        let urgent = K::URGENT || schedule.is_some_and(|schedule| schedule.within_the_minute().is_some());
        let run = move |jobs: Jobs, cancel: CancellationToken| {
            worker::work::<K>(jobs, options, retries, schedule, urgent, handler.clone(), cancel).boxed()
        };
        self.declared.lock().push(Declared { kind: K::KIND, retries, urgent, run: Arc::new(run) });
    }

    /// Every kind declared in this process, whoever does it.
    pub fn declared(&self) -> Vec<JobKind> {
        self.declared.lock().iter().map(|d| d.kind).collect()
    }

    /// How often jobs of the kind `name` on the PostgreSQL queue are tried;
    /// the default for a kind this binary does not know.
    pub(crate) fn retries_of(&self, name: &str) -> Retries {
        self.declared.lock().iter().find(|d| d.kind.name == name).map_or(Retries::DEFAULT, |d| d.retries)
    }

    /// How long a job of the kind `name` waits whose process died during the
    /// `attempt`th try: like one that failed, an urgent one not at all.
    fn wait_after_death(&self, name: &str, attempt: i16) -> Duration {
        match self.declared.lock().iter().find(|d| d.kind.name == name) {
            Some(Declared { urgent: true, .. }) => Duration::ZERO,
            known => known.map_or(Retries::DEFAULT, |d| d.retries).delay(attempt),
        }
    }

    /// Does the declared jobs of `roles`, and only those, until cancelled.
    /// Returns their kinds. Processes call [`crate::Core::start_jobs`].
    pub(crate) fn start(&self, roles: &[Process], cancel: &CancellationToken) -> Vec<JobKind> {
        self.start_where(cancel, |kind| roles.contains(&kind.role))
    }

    /// Does the declared jobs of one kind until cancelled, whatever the role
    /// of this process (for tests).
    pub fn start_kind(&self, kind: JobKind, cancel: &CancellationToken) {
        self.start_where(cancel, |declared| declared == kind);
    }

    fn start_where(&self, cancel: &CancellationToken, wanted: impl Fn(JobKind) -> bool) -> Vec<JobKind> {
        let mine: Vec<Declared> = self.declared.lock().iter().filter(|d| wanted(d.kind)).cloned().collect();
        for declared in &mine {
            self.workers.spawn((declared.run)(self.clone(), cancel.clone()));
        }
        if !mine.is_empty() {
            self.wakes.look(self.db.clone(), cancel);
        }
        mine.into_iter().map(|d| d.kind).collect()
    }

    /// Waits, at most `within`, until the workers that were told to stop have
    /// finished or given back their jobs. A process that ends without it
    /// leaves them locked until its silence is noticed ([`alive`]).
    pub async fn stopped(&self, within: Duration) {
        self.workers.close();
        if tokio::time::timeout(within, self.workers.wait()).await.is_err() {
            tracing::warn!("some job workers did not stop in time; their jobs are taken over when they are missed");
        }
    }

    /// Runs `work`, by which a run that is cut short gives back what it had
    /// claimed (called where that is dropped). A process that stops waits for
    /// it as for the workers ([`Self::stopped`]).
    pub fn give_back(&self, work: impl Future<Output = ()> + Send + 'static) {
        // Without a runtime the process is ending, and the claim lapses.
        if let Ok(runtime) = tokio::runtime::Handle::try_current() {
            self.workers.spawn_on(work, &runtime);
        }
    }

    /// Has this process look for jobs at once, not up to 50 ms later. For who
    /// has just committed a job of an urgent kind that this process most
    /// likely does itself; without it, or in another process, the job is found
    /// all the same.
    pub fn look_now(&self) {
        self.wakes.look_now();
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

/// Says in the log how many jobs a release before v0.3.0-rc.11 left on its NATS
/// stream, which nothing reads any more, and leaves them there: they were to be
/// taken over by v0.3.0-rc.11, which this server never ran, or not for long
/// enough. `docs/agents/release.md` says when this goes.
pub async fn warn_of_jobs_left_on_the_bus(bus: &Bus) {
    const STREAM: &str = "JOBS";
    let left = match bus.messages_in(STREAM).await {
        Ok(left) => left.unwrap_or(0),
        Err(e) => {
            tracing::warn!(stream = STREAM, error = %e, "could not look for jobs of a release before v0.3.0-rc.11");
            return;
        }
    };
    if left > 0 {
        tracing::warn!(
            stream = STREAM,
            left,
            "jobs of a release before v0.3.0-rc.11 are still on NATS and will not be done: only v0.3.0-rc.11 takes them over"
        );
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_wait_doubles_up_to_the_longest() {
        let retries = Retries::DEFAULT;
        let waits: Vec<u64> = (1..=retries.tries).map(|attempt| retries.delay(attempt).as_secs()).collect();
        assert_eq!(waits, [2, 4, 8, 16, 32, 64, 128, 256, 300, 300, 300, 300]);
        assert_eq!(retries.delay(i16::MAX), retries.longest);
        assert_eq!(retries.delay(0), retries.first);
    }

    #[test]
    fn the_tries_of_a_timer_end_before_its_next_time() {
        let tries = |minutes: u64| Retries::DEFAULT.within(Duration::from_secs(minutes * 60)).tries;
        assert_eq!((tries(1), tries(10), tries(60), tries(24 * 60)), (5, 8, 12, 12));
        let slow = Retries { first: Duration::from_secs(60), ..Retries::DEFAULT };
        assert_eq!(slow.within(Duration::from_secs(60)).tries, 1);
    }
}
