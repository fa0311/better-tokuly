//! Does the jobs of one kind in this process.
//!
//! Each kind has a worker of the library of its own, so a kind with a flood of
//! jobs takes no slot of another. A worker takes jobs when it is told that there
//! are some ([`super::wake`]); [`POLL_EVERY`] is only in case it was not.
//!
//! Its process says that it lives ([`super::alive`]). The jobs of one that has
//! been silent for too long are taken over by the others and count as
//! failed once: a job that kills its process is given up on in the end. Those
//! that a worker gives back because it was told to stop do not count.
use std::{
    collections::HashMap,
    fmt,
    marker::PhantomData,
    sync::Arc,
    time::{Duration, Instant},
};

use chrono::Utc;
use futures::future::BoxFuture;
use graphile_worker::{
    Job, JobFail, JobPermanentlyFail, TaskHandler, WorkerContext, WorkerOptions, WorkerRecoveryConfig, WorkerStart,
};
use parking_lot::Mutex;
use serde::{Deserialize, Serialize};
use sqlx::PgPool;
use tokio_util::sync::CancellationToken;

use super::{
    Jobs, Kind, NOT_FOUND_TRIES, Retries, Schedule, ServeOptions, Taking, count_run, failed, schedule::next_time,
};
use crate::error::AppResult;

const POLL_EVERY: Duration = Duration::from_secs(60);
/// How long running jobs may go on when the process stops; then they are given
/// back. Less than what a container is given before it is killed (10 s).
const GRACE: Duration = Duration::from_secs(5);
/// When a job given back is done again, by another process.
const GIVEN_BACK_FOR: Duration = Duration::from_secs(5);
const RESTART_AFTER: Duration = Duration::from_secs(2);

pub(super) type Handler<K> = Arc<dyn Fn(<K as Kind>::Payload) -> BoxFuture<'static, AppResult<()>> + Send + Sync>;

/// What the worker of kind `K` works with.
struct Served<K: Kind> {
    handler: Handler<K>,
    time_limit: Duration,
    retries: Retries,
    schedule: Option<Schedule>,
    /// The process stops.
    stopping: CancellationToken,
    /// How the runs failed that the library is about to write down.
    failures: Arc<Mutex<HashMap<i64, Unfinished>>>,
}

impl<K: Kind> Clone for Served<K> {
    fn clone(&self) -> Self {
        Self {
            handler: self.handler.clone(),
            time_limit: self.time_limit,
            retries: self.retries,
            schedule: self.schedule,
            stopping: self.stopping.clone(),
            failures: self.failures.clone(),
        }
    }
}

impl<K: Kind> fmt::Debug for Served<K> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Served").field("kind", &K::KIND).finish_non_exhaustive()
    }
}

#[derive(Debug)]
enum Unfinished {
    Failed(Failure),
    /// Between two times of its minute the process was told to stop: another
    /// one goes on. That is no try.
    HandedOver,
}

#[derive(Debug)]
struct Failure {
    error: String,
    cure: Cure,
}

/// What may help against an error.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Cure {
    None,
    /// Something was not found; it may be there in a moment.
    AMoment,
    Time,
}

impl Failure {
    fn passing(error: impl Into<String>) -> Self {
        Self { error: error.into(), cure: Cure::Time }
    }
}

impl From<crate::error::AppError> for Failure {
    fn from(e: crate::error::AppError) -> Self {
        let cure = if e.is_permanent() {
            Cure::None
        } else if e.is_not_found() {
            Cure::AMoment
        } else {
            Cure::Time
        };
        Self { error: e.to_string(), cure }
    }
}

/// How often a job is tried whose last run failed that way.
fn tries(retries: Retries, attempt: i16, cure: Cure) -> i16 {
    match cure {
        Cure::None => attempt,
        Cure::AMoment => retries.tries.min(NOT_FOUND_TRIES),
        Cure::Time => retries.tries,
    }
}

/// A job as the library hands it over. The payload is read by us, so that one
/// that cannot be read is given up on at once.
#[derive(Serialize, Deserialize)]
#[serde(transparent, bound = "")]
struct Task<K> {
    payload: serde_json::Value,
    #[serde(skip)]
    kind: PhantomData<fn() -> K>,
}

impl<K: Kind> TaskHandler for Task<K> {
    const IDENTIFIER: &'static str = K::KIND.name();

    async fn run(self, ctx: WorkerContext) -> Result<(), &'static str> {
        let served = ctx.get_ext::<Served<K>>().expect("every worker is given what it serves").clone();
        let started = Instant::now();
        match served.run(self.payload).await {
            Ok(()) => {
                count_run(Self::IDENTIFIER, "ok");
                tracing::debug!(job = Self::IDENTIFIER, elapsed_ms = started.elapsed().as_millis() as u64, "job done");
                Ok(())
            }
            Err(unfinished) => {
                served.failures.lock().insert(*ctx.job().id(), unfinished);
                Err("failed")
            }
        }
    }
}

impl<K: Kind> Served<K> {
    /// One run: the work, or for a kind faster than the clock's minute the work
    /// at each time of this one. A time that fails does not keep the next one
    /// from coming; a minute in which none worked is given up on, which shows
    /// it, and the next minute's run takes its place.
    async fn run(&self, payload: serde_json::Value) -> Result<(), Unfinished> {
        let began = Utc::now();
        let Some(every) = self.schedule.and_then(Schedule::within_the_minute) else {
            return self.work(payload).await.map_err(Unfinished::Failed);
        };
        let mut worked = false;
        loop {
            let failure = self.work(payload.clone()).await.err();
            worked |= failure.is_none();
            let wait = next_time(every, began, Utc::now());
            if let Some(failure) = failure {
                if wait.is_none() && !worked {
                    return Err(Unfinished::Failed(Failure { cure: Cure::None, ..failure }));
                }
                count_run(K::KIND.name(), "retry");
                tracing::warn!(job = K::KIND.name(), error = failure.error, "job failed; its next time comes");
            }
            let Some(wait) = wait else { return Ok(()) };
            tokio::select! {
                _ = self.stopping.cancelled() => return Err(Unfinished::HandedOver),
                _ = tokio::time::sleep(wait) => {}
            }
        }
    }

    async fn work(&self, payload: serde_json::Value) -> Result<(), Failure> {
        let payload: K::Payload = serde_json::from_value(payload)
            .map_err(|e| Failure { error: format!("undecodable job: {e}"), cure: Cure::None })?;
        match tokio::time::timeout(self.time_limit, (self.handler)(payload)).await {
            Ok(result) => Ok(result?),
            Err(_) => Err(Failure::passing(format!("stopped after {:?}", self.time_limit))),
        }
    }

    /// After the library wrote down that a run failed: decides whether and
    /// when there is another one.
    async fn failed(self, db: PgPool, job: Arc<Job>, error: String) {
        let failure = match self.failures.lock().remove(job.id()) {
            Some(Unfinished::Failed(failure)) => Some(failure),
            Some(Unfinished::HandedOver) => None,
            // The handler panicked.
            None => Some(Failure::passing(error)),
        };
        let Some(failure) = failure else {
            if let Err(e) = failed::hand_over(&db, *job.id()).await {
                tracing::warn!(job = K::KIND.name(), error = %e, "a job could not be handed over; its next minute goes on");
            }
            return;
        };
        let (name, attempt) = (K::KIND.name(), *job.attempts());
        let tries = tries(self.retries, attempt, failure.cure);
        let error = failure.error;
        let retry_in = (attempt < tries).then(|| self.retries.delay(attempt));
        match failed::settle(&db, *job.id(), &error, retry_in).await {
            Ok(failed::Settled::Replaced) => {
                count_run(name, "retry");
                tracing::warn!(job = name, attempt, error, "job failed; the same job was queued again meanwhile");
            }
            Ok(failed::Settled::Kept) => match retry_in {
                Some(retry_in) => {
                    count_run(name, "retry");
                    tracing::warn!(job = name, attempt, ?retry_in, error, "job failed; will retry");
                }
                None => {
                    count_run(name, "buried");
                    tracing::error!(
                        job = name,
                        attempt,
                        error,
                        "gave up on a job; it is kept (see `tokuly dead-letters list`)"
                    );
                }
            },
            // The library's own schedule of retries stands.
            Err(e) => {
                count_run(name, "retry");
                tracing::error!(job = name, attempt, error, settle_error = %e, "job failed, and when it is tried again could not be set");
            }
        }
    }
}

/// Does the jobs of kind `K` until cancelled.
pub(super) async fn work<K: Kind>(
    jobs: Jobs,
    options: ServeOptions,
    retries: Retries,
    schedule: Option<Schedule>,
    urgent: bool,
    handler: Handler<K>,
    cancel: CancellationToken,
) {
    let name = K::KIND.name();
    if K::WAS_ON_THE_BUS {
        tokio::spawn(jobs.clone().carry_over_from_bus::<K>(cancel.clone()));
    }
    let served = Served::<K> {
        handler,
        time_limit: options.time_limit,
        retries,
        schedule,
        stopping: cancel.clone(),
        failures: Default::default(),
    };
    while !cancel.is_cancelled() {
        if let Err(e) = work_once(&jobs, options, urgent, &served, &cancel).await {
            tracing::error!(job = name, error = %e, "job worker failed; starting it again");
        }
        tokio::select! {
            _ = cancel.cancelled() => {}
            _ = tokio::time::sleep(RESTART_AFTER) => {}
        }
    }
}

/// One life of the worker: until cancelled, or the database fails it.
async fn work_once<K: Kind>(
    jobs: &Jobs,
    options: ServeOptions,
    urgent: bool,
    served: &Served<K>,
    cancel: &CancellationToken,
) -> anyhow::Result<()> {
    let name = K::KIND.name();
    let (on_fail, on_last_fail) = ((jobs.db.clone(), served.clone()), (jobs.db.clone(), served.clone()));
    // Held by the worker's runs too: it is said to live while one goes on.
    let living = Arc::new(Mutex::new(None));
    let (of_started, entered) = (jobs.clone(), living.clone());
    let worker = WorkerOptions::default()
        .database(jobs.wakes.database(jobs.db.clone(), name))
        .concurrency(options.concurrency.max(1))
        .poll_interval(POLL_EVERY)
        // Ours: `super::alive`.
        .worker_recovery(WorkerRecoveryConfig::default().enabled(false))
        .listen_os_shutdown_signals(false)
        .shutdown_signal(cancel.clone().cancelled_owned())
        .shutdown_grace_period(GRACE)
        .shutdown_interrupted_job_retry_delay(GIVEN_BACK_FOR)
        .add_extension(served.clone())
        .define_job::<Task<K>>()
        .with_crons(served.schedule.map(|schedule| schedule.entry(name, served.retries.tries)))
        .on(JobFail, move |failed| {
            let (db, served) = on_fail.clone();
            served.failed(db, failed.job, failed.error)
        })
        .on(JobPermanentlyFail, move |failed| {
            let (db, served) = on_last_fail.clone();
            served.failed(db, failed.job, failed.error)
        })
        .on(WorkerStart, move |started| {
            let (jobs, living) = (of_started.clone(), entered.clone());
            async move {
                let entered = jobs.alive.enter(&jobs, started.worker_id, urgent).await;
                *living.lock() = Some(entered);
            }
        })
        .init()
        .await?;
    tracing::info!(job = name, concurrency = options.concurrency, "job worker started");
    let _taking = Taking::new(jobs, name);
    let ended = worker.run().await;
    let living = living.lock().take();
    if let Some(living) = living {
        living.leave(&jobs.db).await;
    }
    ended?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::error::AppError;

    #[test]
    fn an_error_says_how_often_the_job_is_tried() {
        let tried = |e: AppError, attempt| tries(Retries::DEFAULT, attempt, Failure::from(e).cure);
        assert_eq!(tried(AppError::invalid("BAD", "bad"), 1), 1);
        assert_eq!(tried(AppError::not_found("GONE", "gone"), 1), NOT_FOUND_TRIES);
        assert_eq!(tried(AppError::unavailable("DOWN", "down"), 1), Retries::DEFAULT.tries);
        let few = Retries { tries: 3, ..Retries::DEFAULT };
        assert_eq!(tries(few, 1, Cure::AMoment), 3);
    }
}
