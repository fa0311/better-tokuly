//! The run's PostgreSQL database, `tokuly_test_<started>_<id>`, with the job
//! queue and only the migrations the test binary asked for.
use std::path::PathBuf;

use sqlx::{Connection as _, PgConnection};
use tokuly_core::config::Config;

use crate::run::{self, Run};

const HEAD: &str = "tokuly_test_";

pub(crate) fn database(run: &Run) -> String {
    run.name(HEAD, '_')
}

/// Replaces the database name in a PostgreSQL URL.
pub(crate) fn with_database(url: &str, database: &str) -> String {
    let (base, query) = url.split_once('?').map(|(b, q)| (b, Some(q))).unwrap_or((url, None));
    let prefix = base.rsplit_once('/').map(|(p, _)| p).unwrap_or(base);
    match query {
        Some(q) => format!("{prefix}/{database}?{q}"),
        None => format!("{prefix}/{database}"),
    }
}

fn migrations_dir() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../migrations")
}

async fn admin(cfg: &Config) -> sqlx::Result<PgConnection> {
    PgConnection::connect(&cfg.database_url).await
}

/// Creates the database with `migrations` applied and returns its URL. Each
/// entry names a domain by its number (`"0600"`) and brings in every file of
/// its range (`0600_chat.sql`, then `0601_chat_….sql` added after a release).
pub(crate) async fn create(cfg: &Config, run: &Run, migrations: &[String]) -> String {
    let name = database(run);
    let mut admin = admin(cfg).await.unwrap_or_else(|e| {
        panic!("testkit: cannot connect to PostgreSQL at TOKULY_DATABASE_URL ({e}). Start the dev infrastructure: tools/dev/infra.sh up && eval \"$(tools/dev/infra.sh env)\"")
    });
    sqlx::query(sqlx::AssertSqlSafe(format!("CREATE DATABASE \"{name}\"")))
        .execute(&mut admin)
        .await
        .expect("testkit: CREATE DATABASE failed");
    drop(admin);

    let database_url = with_database(&cfg.database_url, &name);
    // The job queue's schema first, as `tokuly migrate` does.
    let pool = sqlx::PgPool::connect(&database_url).await.expect("testkit: connect to the test database");
    tokuly_core::db::migrate_jobs(&pool).await.expect("testkit: the schema of the job queue");
    pool.close().await;
    let mut conn = PgConnection::connect(&database_url).await.expect("testkit: connect to the test database");
    let mut files: Vec<PathBuf> = std::fs::read_dir(migrations_dir())
        .expect("testkit: backend/migrations is readable")
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|e| e == "sql"))
        .collect();
    files.sort();
    for wanted in migrations {
        assert!(
            files.iter().any(|f| f.file_name().unwrap().to_string_lossy().starts_with(&format!("{wanted}_"))),
            "testkit: no migration file starts with `{wanted}_`"
        );
    }
    for file in files {
        let file_name = file.file_name().unwrap().to_string_lossy().into_owned();
        if !migrations.iter().any(|domain| in_range(&file_name, domain)) {
            continue;
        }
        let sql = std::fs::read_to_string(&file).expect("testkit: read migration");
        sqlx::raw_sql(sqlx::AssertSqlSafe(sql))
            .execute(&mut conn)
            .await
            .unwrap_or_else(|e| panic!("testkit: migration {file_name} failed: {e}"));
    }
    database_url
}

/// A domain's range is the hundred numbers from its own: `0601_chat_….sql`
/// is in the range of `"0600"`, `0700_notes.sql` is not.
fn in_range(file_name: &str, domain: &str) -> bool {
    let range = |number: &str| number.parse::<u32>().ok().map(|n| n / 100);
    let file = range(file_name.split('_').next().unwrap_or_default());
    file.is_some() && file == range(domain)
}

async fn drop_database(admin: &mut PgConnection, name: &str) -> sqlx::Result<()> {
    // FORCE: the pools of finished tests may still hold connections.
    sqlx::query(sqlx::AssertSqlSafe(format!("DROP DATABASE IF EXISTS \"{name}\" WITH (FORCE)"))).execute(admin).await?;
    Ok(())
}

pub(crate) async fn remove(cfg: &Config, run: &Run) -> anyhow::Result<()> {
    drop_database(&mut admin(cfg).await?, &database(run)).await?;
    Ok(())
}

/// The database connections of one test, told apart by their
/// `application_name`.
///
/// The core of a test is never freed: domains register themselves in it
/// (data exporters, subject resolvers, topic guards) and in each other
/// (identity's profile extensions), and what they register holds the core.
/// That is how a server is meant to be, one core for the life of the process;
/// in a test binary it keeps every test's idle connections open until the
/// process exits, one or two per test. A binary with a hundred
/// tests would use up the server's connections that way, so the connections
/// of a test whose thread ended are closed by the next app that starts
/// ([`close_finished`]). The name is the thread's and not the app's: a test
/// may build more cores from an app's configuration and drop the app.
struct Connections(String);

static FINISHED: std::sync::Mutex<Vec<String>> = std::sync::Mutex::new(Vec::new());

thread_local! {
    static CONNECTIONS: Connections = {
        static NEXT: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
        let n = NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        Connections(format!("tokuly-test-{}-{n}", std::process::id()))
    };
}

impl Drop for Connections {
    fn drop(&mut self) {
        FINISHED.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).push(std::mem::take(&mut self.0));
    }
}

/// `url` with the `application_name` of the test running on this thread.
pub(crate) fn of_this_test(url: &str) -> String {
    CONNECTIONS.with(|connections| {
        format!("{url}{}application_name={}", if url.contains('?') { '&' } else { '?' }, connections.0)
    })
}

/// Closes the connections that tests which ended since the last call left open.
/// Best effort: what stays open goes with the process.
pub(crate) async fn close_finished(pool: &sqlx::PgPool) {
    let finished = std::mem::take(&mut *FINISHED.lock().unwrap_or_else(|poisoned| poisoned.into_inner()));
    if finished.is_empty() {
        return;
    }
    let _ = sqlx::query("SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE application_name = ANY($1)")
        .bind(finished)
        .execute(pool)
        .await;
}

/// Drops the databases of stale runs; returns how many.
pub(crate) async fn sweep(cfg: &Config, now: u64) -> anyhow::Result<usize> {
    let mut admin = admin(cfg).await?;
    let names: Vec<String> = sqlx::query_scalar("SELECT datname FROM pg_database WHERE starts_with(datname, $1)")
        .bind(HEAD)
        .fetch_all(&mut admin)
        .await?;
    let mut dropped = 0;
    for name in names.iter().filter(|name| run::is_stale(name, HEAD, '_', now)) {
        // Another binary starting at the same moment may drop it first.
        if drop_database(&mut admin, name).await.is_ok() {
            dropped += 1;
        }
    }
    Ok(dropped)
}

#[cfg(test)]
pub(crate) mod tests {
    use super::*;
    use crate::{env::base_config, run::STALE_AFTER};

    #[test]
    fn database_name_is_swapped_in_urls() {
        assert_eq!(with_database("postgres://u:p@h:5432/tokuly", "t1"), "postgres://u:p@h:5432/t1");
        assert_eq!(with_database("postgres://u@h/tokuly?sslmode=disable", "t1"), "postgres://u@h/t1?sslmode=disable");
    }

    #[test]
    fn a_domain_brings_in_the_files_of_its_range_only() {
        assert!(in_range("0600_chat.sql", "0600"));
        assert!(in_range("0601_chat_reactions.sql", "0600"));
        assert!(in_range("0699_chat_last.sql", "0600"));
        assert!(!in_range("0700_notes.sql", "0600"));
        assert!(!in_range("0599_stamp_last.sql", "0600"));
        assert!(in_range("0002_core_settings.sql", "0001"));
        assert!(!in_range("0100_identity.sql", "0001"));
        // Not a migration of any domain, whatever a test asks for.
        assert!(!in_range("notes.sql", "chat"));
        assert!(!in_range("draft_chat.sql", "0600"));
    }

    pub(crate) async fn exists(cfg: &Config, name: &str) -> bool {
        let mut admin = admin(cfg).await.expect("PostgreSQL");
        sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = $1)")
            .bind(name)
            .fetch_one(&mut admin)
            .await
            .expect("query pg_database")
    }

    async fn create_empty(cfg: &Config, name: &str) {
        let mut admin = admin(cfg).await.expect("PostgreSQL");
        sqlx::query(sqlx::AssertSqlSafe(format!("CREATE DATABASE \"{name}\"")))
            .execute(&mut admin)
            .await
            .expect("create");
    }

    #[tokio::test]
    async fn a_run_removes_its_database() {
        let cfg = base_config();
        let run = Run::new();
        create(&cfg, &run, &["0001".to_owned()]).await;
        assert!(exists(&cfg, &database(&run)).await);
        remove(&cfg, &run).await.unwrap();
        assert!(!exists(&cfg, &database(&run)).await);
        // Removing twice (a failed setup, then exit) is fine.
        remove(&cfg, &run).await.unwrap();
    }

    #[tokio::test]
    async fn the_sweep_takes_only_stale_test_databases() {
        let cfg = base_config();
        let now = run::unix_now();
        let stale = database(&Run::started_at(now - STALE_AFTER.as_secs() - 60));
        let live = database(&Run::started_at(now - 60));
        let foreign = format!("tokuly_sweep_{}", Run::new().name("", '_'));
        for name in [&stale, &live, &foreign] {
            create_empty(&cfg, name).await;
        }
        sweep(&cfg, now).await.unwrap();
        assert!(!exists(&cfg, &stale).await);
        assert!(exists(&cfg, &live).await);
        assert!(exists(&cfg, &foreign).await);
        let mut admin = admin(&cfg).await.unwrap();
        for name in [&live, &foreign] {
            drop_database(&mut admin, name).await.unwrap();
        }
    }
}
