//! Finds out that there is a job, and tells the workers of this process.
//!
//! PostgreSQL could say so (NOTIFY), and the library is made for that, but
//! transactions that send a notification commit one at a time on the whole
//! server, each waiting for the disk while it holds the others back. Every
//! change of a domain that queues a job would stand in that line. So nothing
//! is said when a job is queued ([`super::enqueue`]), and each process looks:
//! one small query for all its kinds, every [`LOOK_EVERY`]. It finds a job by
//! its state, so none is missed, and a retry or a `run_at` whose time has come
//! starts as soon as a new job.
//!
//! Who has just queued an urgent job in a process that does it says so in
//! passing ([`Wakes::look_now`]). A NOTIFY of its own after the commit, which
//! would hold nobody up, is no faster.
use std::{collections::HashMap, fmt, sync::Arc, time::Duration};

use graphile_worker::{
    BoxFuture, Database, DatabaseDriver, DbError, DbExecutor, DbParams, DbRow, DbTransaction, Notification,
    NotificationStream, sqlx::SqlxDatabase,
};
use parking_lot::Mutex;
use sqlx::PgPool;
use tokio::sync::{Notify, mpsc};
use tokio_util::sync::CancellationToken;

/// How late a job starts at the most, on a machine with time to spare; half of
/// it on average. The query takes about half a millisecond, most of it planning.
const LOOK_EVERY: Duration = Duration::from_millis(50);
const LOOK_AGAIN_AFTER_ERROR: Duration = Duration::from_secs(2);

/// Where the library says that its schema has changed; its workers check then
/// whether they still fit it.
const SCHEMA_CHANGED: &str = "worker:migrate";

/// The channel a worker of the library expects the news of a job on.
const NEW_JOB: &str = "jobs:insert";

#[derive(Clone, Default)]
pub(super) struct Wakes {
    workers: Arc<Mutex<Workers>>,
    /// Ends the pause before the next look ([`Jobs::look_now`](super::Jobs::look_now)).
    now: Arc<Notify>,
}

#[derive(Default)]
struct Workers {
    looking: bool,
    /// By kind. One waiting message is enough: a woken worker takes all there is.
    by_kind: HashMap<&'static str, mpsc::Sender<Notification>>,
}

impl Wakes {
    /// The database as the worker of `kind` sees it.
    pub(super) fn database(&self, pool: PgPool, kind: &'static str) -> Database {
        let database = SqlxDatabase::new(pool);
        let planning = database.clone().with_prepared_statements(false);
        Database::new(Driver { database, planning, kind, wakes: self.clone() })
    }

    /// Starts looking for jobs, once per process, until cancelled.
    pub(super) fn look(&self, db: PgPool, cancel: &CancellationToken) {
        if std::mem::replace(&mut self.workers.lock().looking, true) {
            return;
        }
        let (wakes, cancel) = (self.clone(), cancel.clone());
        tokio::spawn(async move {
            let mut schema = None;
            loop {
                let pause = match wakes.look_once(&db, &mut schema).await {
                    Ok(()) => LOOK_EVERY,
                    Err(e) => {
                        tracing::warn!(error = %e, "could not look for jobs; looking again");
                        LOOK_AGAIN_AFTER_ERROR
                    }
                };
                tokio::select! {
                    _ = cancel.cancelled() => break,
                    _ = tokio::time::sleep(pause) => {}
                    _ = wakes.now.notified() => {}
                }
            }
            wakes.workers.lock().looking = false;
        });
    }

    pub(super) fn look_now(&self) {
        self.now.notify_one();
    }

    /// Tells the workers of the kinds that have a job whose time has come.
    /// `schema` is the version of the library's schema that was seen last.
    async fn look_once(&self, db: &PgPool, schema: &mut Option<i32>) -> sqlx::Result<()> {
        let kinds: Vec<&'static str> = self.workers.lock().by_kind.keys().copied().collect();
        // One probe of the index `jobs_by_kind` for each kind: with LIMIT, or
        // PostgreSQL may read every due job and then see of what kinds they are.
        // Planned each time: a plan kept from when nothing was due reads another
        // index, or the table, and goes on doing so when 200,000 jobs are.
        let (due, version): (Vec<String>, Option<i32>) = sqlx::query_as(
            "SELECT ARRAY(SELECT t.identifier FROM graphile_worker._private_tasks t
                          CROSS JOIN LATERAL (
                              SELECT FROM graphile_worker._private_jobs j
                              WHERE j.task_id = t.id AND j.is_available = true AND j.run_at <= now()
                              ORDER BY j.priority, j.run_at LIMIT 1) due
                          WHERE t.identifier = ANY($1)),
                    (SELECT max(id) FROM graphile_worker.migrations)",
        )
        .bind(kinds)
        .persistent(false)
        .fetch_one(db)
        .await?;
        let workers = self.workers.lock();
        for kind in due {
            if let Some(worker) = workers.by_kind.get(kind.as_str()) {
                tell(worker, NEW_JOB, "");
            }
        }
        if schema.is_some() && *schema != version {
            // Asks them to check, which is all this message does.
            let told = workers.by_kind.values().filter(|w| tell(w, SCHEMA_CHANGED, r#"{"breaking":true}"#)).count();
            if told < workers.by_kind.len() {
                return Ok(());
            }
        }
        *schema = version;
        Ok(())
    }

    fn wakes_of(&self, kind: &'static str) -> NotificationStream {
        let (tell, told) = mpsc::channel(1);
        self.workers.lock().by_kind.insert(kind, tell);
        Box::pin(futures::stream::unfold(told, async |mut told| told.recv().await.map(|message| (Ok(message), told))))
    }
}

/// `false`: the worker has not read the last message yet.
fn tell(worker: &mpsc::Sender<Notification>, channel: &str, payload: &str) -> bool {
    worker.try_send(Notification { channel: channel.to_owned(), payload: payload.to_owned() }).is_ok()
}

/// The pool, with what a worker is told ([`Wakes`]) and how it asks for a job
/// ([`of_one_kind`]).
struct Driver {
    database: SqlxDatabase,
    /// The same, planning each statement anew.
    planning: SqlxDatabase,
    kind: &'static str,
    wakes: Wakes,
}

/// How the library names the kinds whose jobs a worker takes.
const OF_ANY_KIND: &str = "task_id = any($2::int[])";

/// The library asks for the first job of any of a worker's kinds, and
/// PostgreSQL reads no index in order for a list: it steps over every due job
/// of all other kinds, a tenth of a second with 200,000 of them. Our workers
/// have one kind each, and for one the index `jobs_by_kind` has the job at
/// hand. `None`: another statement.
fn of_one_kind(sql: &str) -> Option<String> {
    sql.contains(OF_ANY_KIND).then(|| sql.replace(OF_ANY_KIND, "task_id = ($2::int[])[1]"))
}

impl fmt::Debug for Driver {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Driver").field("kind", &self.kind).finish_non_exhaustive()
    }
}

impl DbExecutor for Driver {
    fn execute<'a>(&'a self, sql: &'a str, params: DbParams) -> BoxFuture<'a, Result<u64, DbError>> {
        self.database.execute(sql, params)
    }

    fn fetch_all<'a>(&'a self, sql: &'a str, params: DbParams) -> BoxFuture<'a, Result<Vec<DbRow>, DbError>> {
        Box::pin(async move {
            match of_one_kind(sql) {
                // Planned each time, for the reason `look_once` is.
                Some(sql) => self.planning.fetch_all(&sql, params).await,
                None => self.database.fetch_all(sql, params).await,
            }
        })
    }
}

impl DatabaseDriver for Driver {
    fn as_any(&self) -> &dyn std::any::Any {
        self
    }

    fn begin<'a>(&'a self) -> BoxFuture<'a, Result<DbTransaction, DbError>> {
        self.database.begin()
    }

    fn listen<'a>(&'a self, _channel: &'a str) -> BoxFuture<'a, Result<Option<NotificationStream>, DbError>> {
        Box::pin(async { Ok(Some(self.wakes.wakes_of(self.kind))) })
    }
}
