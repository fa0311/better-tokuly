//! Whether every kind of job is done by somebody.
//!
//! Jobs are split over processes by role ([`crate::jobs::JobKind`]), so a
//! deployment that does not run one of the roles (a Compose file from before
//! the role existed, a service that was scaled to zero) would queue its jobs
//! and never do them, without a sign. Every process that does jobs therefore
//! says in Valkey which kinds it takes, and looks at what is missing: the
//! kinds declared in this binary, and whatever else waits on the queue, that
//! no process takes. Each of those is logged at error level by name, every
//! minute while it lasts, and counted in `tokuly.jobs.unserved`.
use std::{
    collections::{BTreeMap, BTreeSet},
    time::Duration,
};

use futures::TryStreamExt as _;
use opentelemetry::KeyValue;

use crate::{
    Core,
    bus::STREAM_JOBS,
    error::{AppError, AppResult},
    jobs::{JobKind, queued},
};

/// How often a process says what it takes.
const ANNOUNCE_EVERY: Duration = Duration::from_secs(10);

/// How long an announcement holds: a restart of the only process that does a
/// kind of job is not a gap.
const ANNOUNCED_FOR: Duration = Duration::from_secs(90);

/// How often a process looks for gaps; the first look leaves the others that
/// start with it (a deploy) the time to come up.
const CHECK_EVERY: Duration = Duration::from_secs(60);

/// A kind of job no process takes.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Unserved {
    pub job: String,
    /// The role that would do it; `None` for jobs on the queue whose kind
    /// this binary does not know.
    pub role: Option<&'static str>,
    /// Jobs of the kind that wait, on either queue.
    pub waiting: u64,
}

fn key(core: &Core, job: &str) -> String {
    format!("jobs:taken:{}", core.bus.subject(job))
}

/// Says that this process takes jobs of the kinds it is connected to the queue of.
pub async fn announce(core: &Core) -> AppResult<()> {
    for job in core.jobs.taking() {
        core.cache.set_string(&key(core, job), "1", Some(ANNOUNCED_FOR)).await?;
    }
    Ok(())
}

/// The kinds of job no process takes, by name.
pub async fn unserved(core: &Core) -> AppResult<Vec<Unserved>> {
    let mut known: BTreeMap<String, (Option<&'static str>, u64)> =
        core.jobs.declared().into_iter().map(|kind| (kind.name().to_owned(), (Some(kind.role().name()), 0))).collect();
    let unavailable = |e: String| AppError::unavailable("BUS_UNAVAILABLE", format!("job queue cannot be read: {e}"));
    let queue =
        core.bus.js.get_stream(core.bus.stream_name(STREAM_JOBS)).await.map_err(|e| unavailable(e.to_string()))?;
    let mut waiting =
        queue.info_with_subjects(core.bus.subject("job.>")).await.map_err(|e| unavailable(e.to_string()))?;
    while let Some((subject, count)) = waiting.try_next().await.map_err(|e| unavailable(e.to_string()))? {
        let Some(job) = core.bus.plain_subject(&subject).strip_prefix("job.") else { continue };
        known.entry(job.to_owned()).or_insert((None, 0)).1 = count as u64;
    }
    for queued in queued::by_kind(&core.db).await? {
        // The table remembers every kind it ever held; one this binary does
        // not know matters only while something waits.
        let waiting = (queued.ready + queued.later).unsigned_abs();
        match known.get_mut(&queued.name) {
            Some((_, on_the_bus)) => *on_the_bus += waiting,
            None if waiting > 0 => {
                known.insert(queued.name, (None, waiting));
            }
            None => {}
        }
    }
    let mut unserved = Vec::new();
    for (job, (role, waiting)) in known {
        if !core.cache.exists(&key(core, &job)).await? {
            unserved.push(Unserved { job, role, waiting });
        }
    }
    Ok(unserved)
}

/// Announces what this process takes and reports what nobody does, until the
/// process stops. `started` are the kinds it is meant to take: a round counts
/// for its health ([`crate::jobs::Jobs::running`]) when it takes them all.
pub(crate) async fn watch(core: Core, started: Vec<JobKind>) {
    let gauge = opentelemetry::global::meter("tokuly")
        .u64_gauge("tokuly.jobs.unserved")
        .with_description("1 for a kind of job (`tokuly.job`) that no running process does")
        .build();
    let mut announcing = tokio::time::interval(ANNOUNCE_EVERY);
    announcing.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    let mut checking = tokio::time::interval_at(tokio::time::Instant::now() + CHECK_EVERY, CHECK_EVERY);
    checking.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    let mut reported = BTreeSet::new();
    loop {
        tokio::select! {
            _ = core.shutdown.cancelled() => return,
            _ = announcing.tick() => match announce(&core).await {
                Ok(()) => {
                    let taking = core.jobs.taking();
                    if started.iter().all(|kind| taking.contains(&kind.name())) {
                        core.jobs.round_done();
                    }
                }
                Err(e) => tracing::warn!(error = %e, "could not say which jobs this process does"),
            },
            _ = checking.tick() => {
                let unserved = match unserved(&core).await {
                    Ok(unserved) => unserved,
                    Err(e) => {
                        tracing::warn!(error = %e, "could not check that every kind of job is done");
                        continue;
                    }
                };
                let record = |job: &str, value| gauge.record(value, &[KeyValue::new("tokuly.job", job.to_owned())]);
                let now: BTreeSet<String> = unserved.iter().map(|u| u.job.clone()).collect();
                for job in reported.difference(&now) {
                    record(job, 0);
                }
                for Unserved { job, role, waiting } in &unserved {
                    record(job, 1);
                    match role {
                        Some(role) => tracing::error!(
                            job,
                            role,
                            waiting,
                            "no process does this kind of job: start `tokuly {role}` (the Compose service `{role}`)"
                        ),
                        None => tracing::error!(job, waiting, "jobs are waiting that no running process knows how to do"),
                    }
                }
                reported = now;
            }
        }
    }
}
