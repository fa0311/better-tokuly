//! Tells the workers of this process that there is a job for them.
//!
//! The library would have every worker listen on a connection of its own, and
//! wake for every job of every kind. A process has a worker per kind, so one
//! connection listens for all of them here, on a channel whose messages name
//! the kind, and each worker is handed the messages about its own.
use std::{collections::HashMap, fmt, sync::Arc, time::Duration};

use graphile_worker::{
    BoxFuture, Database, DatabaseDriver, DbError, DbExecutor, DbParams, DbRow, DbTransaction, Notification,
    NotificationStream, sqlx::SqlxDatabase,
};
use parking_lot::Mutex;
use sqlx::{PgPool, postgres::PgListener};
use tokio::sync::mpsc;
use tokio_util::sync::CancellationToken;

/// Every new job is said here, by the name of its kind.
pub(crate) const CHANNEL: &str = "tokuly_jobs";

/// Where the library says that its schema has changed; its workers look then
/// whether they still fit it.
const SCHEMA_CHANGED: &str = "worker:migrate";

/// The channel a worker of the library expects the news of a job on.
const NEW_JOB: &str = "jobs:insert";

const RECONNECT_AFTER: Duration = Duration::from_secs(2);

#[derive(Clone)]
pub(super) struct Wakes {
    database_url: Arc<str>,
    workers: Arc<Mutex<Workers>>,
}

#[derive(Default)]
struct Workers {
    listening: bool,
    /// By kind. One waiting message is enough: a woken worker takes all there is.
    by_kind: HashMap<&'static str, mpsc::Sender<Notification>>,
}

impl Wakes {
    pub(super) fn new(database_url: &str) -> Self {
        Self { database_url: database_url.into(), workers: Default::default() }
    }

    /// The database as the worker of `kind` sees it.
    pub(super) fn database(&self, pool: PgPool, kind: &'static str) -> Database {
        Database::new(Driver { database: SqlxDatabase::new(pool), kind, wakes: self.clone() })
    }

    /// Starts listening, once per process, until cancelled.
    pub(super) fn listen(&self, cancel: &CancellationToken) {
        if std::mem::replace(&mut self.workers.lock().listening, true) {
            return;
        }
        let (wakes, cancel) = (self.clone(), cancel.clone());
        tokio::spawn(async move {
            while !cancel.is_cancelled() {
                tokio::select! {
                    _ = cancel.cancelled() => break,
                    Err(e) = wakes.forward() => {
                        // The workers look by themselves meanwhile, every `POLL_EVERY`.
                        tracing::warn!(error = %e, "not told of new jobs; connecting again");
                    }
                }
                tokio::select! {
                    _ = cancel.cancelled() => break,
                    _ = tokio::time::sleep(RECONNECT_AFTER) => {}
                }
            }
            wakes.workers.lock().listening = false;
        });
    }

    async fn forward(&self) -> sqlx::Result<()> {
        let mut listener = PgListener::connect(&self.database_url).await?;
        listener.listen_all([CHANNEL, SCHEMA_CHANGED]).await?;
        // What was said while nobody listened.
        self.tell_all(NEW_JOB, "");
        loop {
            match listener.try_recv().await? {
                Some(message) if message.channel() == SCHEMA_CHANGED => {
                    self.tell_all(SCHEMA_CHANGED, message.payload());
                }
                Some(message) => {
                    if let Some(worker) = self.workers.lock().by_kind.get(message.payload()) {
                        tell(worker, NEW_JOB, "");
                    }
                }
                None => return Err(sqlx::Error::WorkerCrashed),
            }
        }
    }

    fn tell_all(&self, channel: &str, payload: &str) {
        for worker in self.workers.lock().by_kind.values() {
            tell(worker, channel, payload);
        }
    }

    fn wakes_of(&self, kind: &'static str) -> NotificationStream {
        let (tell, told) = mpsc::channel(1);
        self.workers.lock().by_kind.insert(kind, tell);
        Box::pin(futures::stream::unfold(told, async |mut told| told.recv().await.map(|message| (Ok(message), told))))
    }
}

fn tell(worker: &mpsc::Sender<Notification>, channel: &str, payload: &str) {
    let _ = worker.try_send(Notification { channel: channel.to_owned(), payload: payload.to_owned() });
}

/// The pool, except for listening.
struct Driver {
    database: SqlxDatabase,
    kind: &'static str,
    wakes: Wakes,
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
        self.database.fetch_all(sql, params)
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
