//! Which workers live, and what becomes of the jobs of one that does not.
//!
//! The library has both (heartbeats and sweeps), but with one patience for all
//! kinds, and it gives a job to the next worker under the same ID. It also
//! completes a job by its ID alone, whoever holds it: a worker that was only
//! paused (a frozen container, a network that came back) would delete the job
//! another one is doing, or what has been queued in its place since. So its
//! recovery stays off, and this is ours, on its table `_private_workers`:
//!
//! - Every worker has a row that says how long it may be silent: [`URGENT`]
//!   for a kind somebody waits for ([`Kind::URGENT`](super::Kind::URGENT)), else [`ORDINARY`]. The
//!   process renews the rows of its workers.
//! - Every process looks for rows that are older than they may be and lets go
//!   of what those workers held. **A job that is taken over gets a new ID**:
//!   whatever its former worker still says about it (done, failed) finds nothing.
//!
//! A row and not an advisory lock held by a session: PostgreSQL gives such a
//! lock back at once when the process is killed, but never while it is paused,
//! only after the TCP timeouts (hours) when its machine is cut off, and behind
//! a pooler the lock is the pooler's.
use std::{
    collections::BTreeMap,
    sync::Arc,
    time::{Duration, Instant},
};

use parking_lot::Mutex;
use sqlx::{Connection as _, PgConnection, PgExecutor, PgPool, postgres::PgConnectOptions};

use super::{Jobs, count_run};

/// How often the workers of urgent kinds say that they live, and how often
/// everybody looks for those who do not.
const ROUND_EVERY: Duration = Duration::from_secs(2);
/// The other workers say it every so many rounds: 20 seconds.
const ORDINARY_ROUNDS: u32 = 10;
/// Three rounds missed: at the latest two seconds later the job is let go of.
const URGENT: Duration = Duration::from_secs(6);
const ORDINARY: Duration = Duration::from_secs(120);
/// Saying that the workers live, or looking for those who do not, has failed
/// when it takes longer. Short enough that a process whose connection died
/// without a word is heard on a new one before it is missed.
const STEP_LIMIT: Duration = Duration::from_secs(3);
/// Whoever was not heard itself for longer than this was cut off.
const CUT_OFF: Duration = Duration::from_secs(4);
/// A process judges the others only after it has been heard itself for this
/// long without a break. When the database stood still or was started again,
/// everybody was silent: each gets the time a round takes at the worst to be
/// heard again, counted from when the first one was.
const JUDGES_AFTER: Duration = ROUND_EVERY.saturating_add(STEP_LIMIT);

/// The workers of this process.
#[derive(Clone, Default)]
pub(super) struct Alive {
    workers: Arc<Mutex<Workers>>,
}

#[derive(Default)]
struct Workers {
    /// By the library's ID: whether its kind is urgent.
    by_id: BTreeMap<String, bool>,
    /// Whether [`rounds`] runs.
    renewed: bool,
}

/// A worker that is said to live until this is dropped.
pub(super) struct Living {
    alive: Alive,
    id: String,
}

impl Drop for Living {
    fn drop(&mut self) {
        self.alive.workers.lock().by_id.remove(&self.id);
    }
}

impl Living {
    /// The worker has stopped. It is forgotten, unless it left a job behind:
    /// that one is taken over like those of a worker that died.
    pub(super) async fn leave(self, db: &PgPool) {
        let id = self.id.clone();
        drop(self);
        let left = sqlx::query(
            "DELETE FROM graphile_worker._private_workers w WHERE w.id = $1
               AND NOT EXISTS (SELECT 1 FROM graphile_worker._private_jobs j WHERE j.locked_by = w.id)",
        )
        .bind(id)
        .execute(db)
        .await;
        if let Err(e) = left {
            tracing::debug!(error = %e, "a job worker that stopped is still written down until it is missed");
        }
    }
}

impl Alive {
    /// Says that the worker `id` lives, before it takes its first job, and goes
    /// on saying so.
    pub(super) async fn enter(&self, jobs: &Jobs, id: String, urgent: bool) -> Living {
        let start = {
            let mut workers = self.workers.lock();
            workers.by_id.insert(id.clone(), urgent);
            !std::mem::replace(&mut workers.renewed, true)
        };
        if start {
            tokio::spawn(rounds(self.clone(), jobs.clone()));
        }
        if let Err(e) = renew(&jobs.db, &[(id.clone(), urgent)]).await {
            tracing::warn!(error = %e, "could not say that a job worker lives; the next round does");
        }
        Living { alive: self.clone(), id }
    }

    /// Those to renew; `None` when there is no worker left, and nobody renews
    /// any more.
    fn due(&self, ordinary: bool) -> Option<Vec<(String, bool)>> {
        let mut workers = self.workers.lock();
        if workers.by_id.is_empty() {
            workers.renewed = false;
            return None;
        }
        Some(workers.by_id.iter().filter(|(_, urgent)| ordinary || **urgent).map(|(id, u)| (id.clone(), *u)).collect())
    }
}

/// While this process has workers: renews them and takes over from others. It
/// goes on while they finish what they do before the process stops.
async fn rounds(alive: Alive, jobs: Jobs) {
    let mut line = Line { options: (*jobs.db.connect_options()).clone(), connection: None };
    let mut heard = Heard::default();
    let mut ticks = tokio::time::interval(ROUND_EVERY);
    ticks.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    for round in 0_u32.. {
        ticks.tick().await;
        let ordinary = round.is_multiple_of(ORDINARY_ROUNDS);
        // After a break all say it: the ordinary ones were silent as well, and
        // must not wait for their turn until somebody judges.
        let Some(mine) = alive.due(ordinary || heard.cut_off()) else { break };
        if let Err(e) = line.step(async |db| renew(db, &mine).await).await {
            tracing::warn!(error = %e, "could not say that the job workers live");
            continue;
        }
        heard.now();
        if !heard.may_judge() {
            continue;
        }
        // One whose row is gone is looked for more rarely: every job is read for it.
        match line.step(async |db| take_over(db, &jobs, ordinary).await).await {
            Ok(taken) => taken.iter().for_each(Taken::report),
            Err(e) => tracing::warn!(error = %e, "could not look for job workers that died"),
        }
    }
    if let Some(connection) = line.connection {
        let _ = connection.close().await;
    }
}

/// A connection of its own: jobs that use up the pool must not make their
/// workers look dead. Not a pool either: one whose connection dies without a
/// word goes on counting it until TCP gives up, a quarter of an hour later.
struct Line {
    options: PgConnectOptions,
    connection: Option<PgConnection>,
}

impl Line {
    /// Does one thing on it within [`STEP_LIMIT`]. After a failure the next
    /// step connects anew.
    async fn step<T>(&mut self, work: impl AsyncFnOnce(&mut PgConnection) -> sqlx::Result<T>) -> anyhow::Result<T> {
        let connection = self.connection.take();
        let step = async {
            let mut connection = match connection {
                Some(connection) => connection,
                None => PgConnection::connect_with(&self.options).await?,
            };
            let done = work(&mut connection).await?;
            Ok::<_, sqlx::Error>((done, connection))
        };
        let (done, connection) = tokio::time::timeout(STEP_LIMIT, step)
            .await
            .map_err(|_| anyhow::anyhow!("no answer in {STEP_LIMIT:?}"))??;
        self.connection = Some(connection);
        Ok(done)
    }
}

/// Since when, and when last, this process said that its workers live.
#[derive(Default)]
struct Heard {
    unbroken: Option<(Instant, Instant)>,
}

impl Heard {
    fn cut_off(&self) -> bool {
        self.unbroken.is_none_or(|(_, last)| last.elapsed() > CUT_OFF)
    }

    fn now(&mut self) {
        let now = Instant::now();
        self.unbroken = Some(match self.unbroken {
            Some((since, _)) if !self.cut_off() => (since, now),
            _ => (now, now),
        });
    }

    fn may_judge(&self) -> bool {
        self.unbroken.is_some_and(|(since, _)| since.elapsed() >= JUDGES_AFTER)
    }
}

async fn renew(db: impl PgExecutor<'_>, workers: &[(String, bool)]) -> sqlx::Result<()> {
    if workers.is_empty() {
        return Ok(());
    }
    let ids: Vec<&str> = workers.iter().map(|(id, _)| id.as_str()).collect();
    let silent_for: Vec<f64> =
        workers.iter().map(|(_, urgent)| if *urgent { URGENT } else { ORDINARY }.as_secs_f64()).collect();
    sqlx::query(
        "INSERT INTO graphile_worker._private_workers AS w (id, last_heartbeat_at, metadata)
         SELECT id, now(), jsonb_build_object('silent_for', silent_for) FROM unnest($1::text[], $2::float8[]) AS mine (id, silent_for)
         ORDER BY id
         ON CONFLICT (id) DO UPDATE SET last_heartbeat_at = now()",
    )
    .bind(ids)
    .bind(silent_for)
    .execute(db)
    .await?;
    Ok(())
}

/// A job whose worker is gone.
struct Taken {
    kind: String,
    attempt: i16,
    tries: i16,
}

impl Taken {
    /// As a failed run is said by [`super::worker`]: one that is done again is
    /// a warning. Every update leaves some behind, since the database is
    /// restarted with the processes, which then cannot give back what they do.
    fn report(&self) {
        let Self { kind, attempt, tries } = self;
        if attempt < tries {
            count_run(kind, "retry");
            tracing::warn!(
                job = kind,
                attempt,
                tries,
                "a process stopped, or was cut off, while it did a job; will retry"
            );
        } else {
            count_run(kind, "buried");
            tracing::error!(
                job = kind,
                attempt,
                tries,
                "a process stopped, or was cut off, while it did a job for the last time; it is kept (see `tokuly dead-letters list`)"
            );
        }
    }
}

#[derive(sqlx::FromRow)]
struct Held {
    id: i64,
    kind: String,
    attempts: i16,
    max_attempts: i16,
}

/// Lets go of the jobs of workers that were silent for longer than they may
/// be. The run that was cut off has cost a try. An urgent job is due at once,
/// another waits like one that failed.
///
/// `gone`: also of workers that have no row, which one that was paused can be
/// for the moment between taking a job and saying that it lives.
async fn take_over(db: &mut PgConnection, jobs: &Jobs, gone: bool) -> sqlx::Result<Vec<Taken>> {
    let mut tx = db.begin().await?;
    // Locked, so that one that comes back says so after this. Rows of the
    // library's own heartbeat (the release before) say nothing about silence.
    let mut silent: Vec<String> = sqlx::query_scalar(
        "SELECT id FROM graphile_worker._private_workers
         WHERE last_heartbeat_at < now() - make_interval(secs => COALESCE((metadata ->> 'silent_for')::float8, $1))
         ORDER BY id FOR UPDATE SKIP LOCKED",
    )
    .bind(ORDINARY.as_secs_f64())
    .fetch_all(&mut *tx)
    .await?;
    if gone {
        silent.extend(
            sqlx::query_scalar::<_, String>(
                "SELECT DISTINCT j.locked_by FROM graphile_worker._private_jobs j
                 WHERE j.locked_at < now() - make_interval(secs => $1)
                   AND NOT EXISTS (SELECT 1 FROM graphile_worker._private_workers w WHERE w.id = j.locked_by)",
            )
            .bind(ORDINARY.as_secs_f64())
            .fetch_all(&mut *tx)
            .await?,
        );
    }
    if silent.is_empty() {
        return Ok(Vec::new());
    }
    // The locks first and the rest in statements of their own: whether a job
    // was replaced may be decided while the lock is waited for.
    let held: Vec<Held> = sqlx::query_as(
        "SELECT j.id, t.identifier AS kind, j.attempts, j.max_attempts
         FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id
         WHERE j.locked_by = ANY ($1) ORDER BY j.id FOR UPDATE OF j SKIP LOCKED",
    )
    .bind(&silent)
    .fetch_all(&mut *tx)
    .await?;
    let ids: Vec<i64> = held.iter().map(|job| job.id).collect();
    // The same job was queued again while this one ran: that one counts.
    let replaced: Vec<i64> = sqlx::query_scalar(
        "DELETE FROM graphile_worker._private_jobs j
         WHERE j.id = ANY ($1) AND EXISTS (SELECT 1 FROM graphile_worker._private_job_retirements r WHERE r.id = j.id)
         RETURNING j.id",
    )
    .bind(&ids)
    .fetch_all(&mut *tx)
    .await?;
    let (mut again, mut waits, mut taken) = (Vec::new(), Vec::new(), Vec::new());
    for job in held.into_iter().filter(|job| !replaced.contains(&job.id)) {
        again.push(job.id);
        waits.push(jobs.wait_after_death(&job.kind, job.attempts).as_secs_f64());
        taken.push(Taken { kind: job.kind, attempt: job.attempts, tries: job.max_attempts });
    }
    sqlx::query(
        "UPDATE graphile_worker._private_jobs j
         SET id = DEFAULT, locked_by = NULL, locked_at = NULL, run_at = now() + make_interval(secs => next.wait),
             last_error = 'the process that did it died, or was cut off', updated_at = now()
         FROM unnest($1::bigint[], $2::float8[]) AS next (id, wait) WHERE j.id = next.id",
    )
    .bind(&again)
    .bind(&waits)
    .execute(&mut *tx)
    .await?;
    // Timers run one at a time by a named queue, which its worker held too.
    // Whoever still has a job (somebody is writing to it) comes next round.
    sqlx::query(
        "WITH empty AS (
             SELECT s.id FROM unnest($1::text[]) AS s (id)
             WHERE NOT EXISTS (SELECT 1 FROM graphile_worker._private_jobs j WHERE j.locked_by = s.id)),
         queues AS (
             UPDATE graphile_worker._private_job_queues q SET locked_by = NULL, locked_at = NULL
             FROM empty WHERE q.locked_by = empty.id)
         DELETE FROM graphile_worker._private_workers w USING empty WHERE w.id = empty.id",
    )
    .bind(&silent)
    .execute(&mut *tx)
    .await?;
    tx.commit().await?;
    Ok(taken)
}

#[cfg(test)]
mod tests {
    use tracing::{Event, Level, Metadata, Subscriber, span};

    use super::*;

    /// The levels of what this module says while it listens.
    #[derive(Clone, Default)]
    struct Levels(Arc<Mutex<Vec<Level>>>);

    impl Subscriber for Levels {
        fn enabled(&self, metadata: &Metadata<'_>) -> bool {
            module_path!().starts_with(metadata.target())
        }
        fn new_span(&self, _: &span::Attributes<'_>) -> span::Id {
            span::Id::from_u64(1)
        }
        fn record(&self, _: &span::Id, _: &span::Record<'_>) {}
        fn record_follows_from(&self, _: &span::Id, _: &span::Id) {}
        fn event(&self, event: &Event<'_>) {
            self.0.lock().push(*event.metadata().level());
        }
        fn enter(&self, _: &span::Id) {}
        fn exit(&self, _: &span::Id) {}
    }

    #[test]
    fn a_job_that_is_done_again_is_a_warning_and_one_given_up_on_an_error() {
        let levels = Levels::default();
        tracing::subscriber::with_default(levels.clone(), || {
            for attempt in [1, 4, 5] {
                Taken { kind: "test.minute".into(), attempt, tries: 5 }.report();
            }
        });
        assert_eq!(*levels.0.lock(), [Level::WARN, Level::WARN, Level::ERROR]);
    }
}
