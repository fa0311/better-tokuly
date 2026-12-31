//! The run's PostgreSQL database, `tokuly_test_<started>_<id>`, with the job
//! queue and only the migrations the test binary asked for.
use std::{
    cell::RefCell,
    collections::BTreeMap,
    path::PathBuf,
    sync::{
        OnceLock,
        atomic::{AtomicU64, Ordering},
        mpsc,
    },
    time::Duration,
};

use sqlx::{Connection as _, PgConnection};
use tokuly_core::config::Config;

use crate::{
    machine::{self, Gone, Machine, Room, Seat},
    run::Run,
};

const HEAD: &str = "tokuly_test_";

/// The pool of a test's core.
pub(crate) const POOL: u32 = 5;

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
    let mut admin = admin(cfg).await.unwrap_or_else(|e| unreachable_server(&e));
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
/// `application_name`, and its right to have them ([`crate::machine`]).
///
/// The core of a test is never freed: domains register themselves in it
/// (data exporters, subject resolvers, topic guards) and in each other
/// (identity's profile extensions), and what they register holds the core.
/// That is how a server is meant to be, one core for the life of the process;
/// in a test binary it would keep every test's idle connections open until
/// the process exits. So when a test's thread ends, its connections are closed
/// from the server's side, and only then may another test have its seat
/// ([`close_finished`]). The name is the thread's and not the app's: a test
/// may build more cores from an app's configuration and drop the app.
struct Connections {
    name: String,
    /// Taken before the test's first core; the others are counted with it.
    seat: Option<Seat>,
}

thread_local! {
    static CONNECTIONS: RefCell<Connections> = {
        static NEXT: AtomicU64 = AtomicU64::new(0);
        let n = NEXT.fetch_add(1, Ordering::Relaxed);
        RefCell::new(Connections { name: format!("tokuly-test-{}-{n}", std::process::id()), seat: None })
    };
}

impl Drop for Connections {
    fn drop(&mut self) {
        if let Some(seat) = self.seat.take() {
            let test = std::thread::current().name().unwrap_or("?").to_owned();
            let finished = Finished { name: std::mem::take(&mut self.name), test, _seat: seat };
            // Without the thread that closes them the process is ending, and its connections with it.
            let _ = FINISHED.get().expect("testkit: started with the first seat").send(finished);
        }
    }
}

/// Before the test running on this thread connects: waits until the server has
/// room for it.
pub(crate) async fn admit(base: &Config, machine: &Machine) {
    if CONNECTIONS.with_borrow(|connections| connections.seat.is_some()) {
        return;
    }
    FINISHED.get_or_init(|| {
        let (finished, tests) = mpsc::channel();
        let url = base.database_url.clone();
        std::thread::spawn(move || close_finished(&url, &tests));
        finished
    });
    let seat = machine.seat(|| room(base)).await;
    CONNECTIONS.with_borrow_mut(|connections| connections.seat = Some(seat));
}

/// What the server allows, and what others than tests have of it.
async fn room(base: &Config) -> Room {
    let mut admin = admin(base).await.unwrap_or_else(|e| unreachable_server(&e));
    let (max_connections, held): (i32, i64) = sqlx::query_as(
        "SELECT current_setting('max_connections')::int,
                (SELECT count(*) FROM pg_stat_activity
                 WHERE backend_type = 'client backend' AND pid <> pg_backend_pid()
                   AND NOT starts_with(datname, 'tokuly_test_') AND NOT starts_with(application_name, 'tokuly-test-'))",
    )
    .fetch_one(&mut admin)
    .await
    .expect("testkit: the connections of the server");
    let _ = admin.close().await;
    let number = |n: i64| usize::try_from(n).expect("testkit: a number of connections");
    Room { max_connections: number(max_connections.into()), held: number(held) }
}

/// `url` with the `application_name` of the test running on this thread.
pub(crate) fn of_this_test(url: &str) -> String {
    let name = CONNECTIONS.with_borrow(|connections| connections.name.clone());
    format!("{url}{}application_name={name}", if url.contains('?') { '&' } else { '?' })
}

/// A test whose thread ended.
struct Finished {
    name: String,
    test: String,
    /// Given back when this is dropped.
    _seat: Seat,
}

static FINISHED: OnceLock<mpsc::Sender<Finished>> = OnceLock::new();

/// Closes what finished tests left open and gives their seats back, for as
/// long as the process lives.
fn close_finished(url: &str, tests: &mpsc::Receiver<Finished>) {
    while let Ok(first) = tests.recv() {
        let batch: Vec<Finished> = std::iter::once(first).chain(tests.try_iter()).collect();
        let names: Vec<String> = batch.iter().map(|test| test.name.clone()).collect();
        // While the server does not answer, the connections may still be there: so are the seats.
        let closed = loop {
            match crate::env::block_on(close(url, &names)) {
                Ok(closed) => break closed,
                Err(_) => std::thread::sleep(Duration::from_millis(100)),
            }
        };
        for test in &batch {
            let open = closed.iter().filter(|name| **name == test.name).count();
            if open > machine::OF_A_TEST {
                eprintln!(
                    "testkit: {} held {open} connections to PostgreSQL; a test has room for {}, three cores",
                    test.test,
                    machine::OF_A_TEST
                );
            }
        }
    }
}

/// Closes the connections of these names, waits until they are gone, and
/// returns whose each was.
async fn close(url: &str, names: &[String]) -> sqlx::Result<Vec<String>> {
    let mut admin = PgConnection::connect(url).await?;
    // Closed in the list of what is selected, which is worked out for the rows
    // that the condition let through; within the condition it could come first.
    let closed: Vec<(String, bool)> = sqlx::query_as(
        "SELECT application_name, pg_terminate_backend(pid) FROM pg_stat_activity WHERE application_name = ANY($1)",
    )
    .bind(names)
    .fetch_all(&mut admin)
    .await?;
    // Asked here: the server's own waiting looks once in a tenth of a second, connection by connection.
    while sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE application_name = ANY($1))")
        .bind(names)
        .fetch_one(&mut admin)
        .await?
    {
        tokio::time::sleep(Duration::from_millis(5)).await;
    }
    let _ = admin.close().await;
    Ok(closed.into_iter().map(|(name, _)| name).collect())
}

fn unreachable_server(error: &dyn std::fmt::Display) -> ! {
    panic!(
        "testkit: cannot connect to PostgreSQL at TOKULY_DATABASE_URL ({error}). Start the dev infrastructure: \
         tools/dev/infra.sh up && eval \"$(tools/dev/infra.sh env)\"{}",
        who_connects(&error.to_string())
    )
}

/// Whose connections a server on this machine has, when it refused one more
/// with this error; nothing for other errors. Read from the names its
/// processes carry, since it answers no question any more.
pub(crate) fn who_connects(error: &str) -> String {
    if !["too many clients", "remaining connection slots"].iter().any(|full| error.contains(full)) {
        return String::new();
    }
    let processes = std::process::Command::new("ps").args(["-axww", "-o", "command="]).output();
    let processes = processes.map(|output| String::from_utf8_lossy(&output.stdout).into_owned()).unwrap_or_default();
    format!(". Its connections by database: {}", connections_by_database(&processes))
}

/// `tokuly_dev 22, tokuly_test_1795702429_ab12cd 6`, from processes named
/// `postgres: <user> <database> <host>(<port>) <state>`.
fn connections_by_database(processes: &str) -> String {
    let mut databases = BTreeMap::<&str, usize>::new();
    for process in processes.lines().filter_map(|line| line.strip_prefix("postgres: ")) {
        if let [_user, database, client, ..] = process.split(' ').collect::<Vec<_>>()[..]
            && (client.ends_with(')') || client == "[local]")
        {
            *databases.entry(database).or_default() += 1;
        }
    }
    let databases: Vec<String> = databases.into_iter().map(|(name, count)| format!("{name} {count}")).collect();
    databases.join(", ")
}

/// Drops the databases of runs that are gone; returns how many.
pub(crate) async fn sweep(cfg: &Config, gone: &Gone) -> anyhow::Result<usize> {
    let mut admin = admin(cfg).await?;
    let names: Vec<String> = sqlx::query_scalar("SELECT datname FROM pg_database WHERE starts_with(datname, $1)")
        .bind(HEAD)
        .fetch_all(&mut admin)
        .await?;
    let mut dropped = 0;
    for name in names.iter().filter(|name| gone.has(name, HEAD, '_')) {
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
    use crate::{
        env::base_config,
        run::{self, STALE_AFTER},
    };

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

    #[test]
    fn a_full_server_s_connections_are_told_by_database() {
        let processes = "postgres: checkpointer \npostgres: logical replication launcher \n\
                         postgres: tokuly tokuly_dev 127.0.0.1(50123) idle\n\
                         postgres: tokuly tokuly_dev 127.0.0.1(50124) SELECT\n\
                         postgres: tokuly tokuly [local] idle\nvim postgres: a b c(1)\n";
        assert_eq!(connections_by_database(processes), "tokuly 1, tokuly_dev 2");
        assert_eq!(who_connects("connection refused"), "");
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
        let me = Run::new();
        let stale = database(&Run::inside(&me, now - STALE_AFTER.as_secs() - 60));
        let live = database(&Run::inside(&me, now - 60));
        let foreign = format!("tokuly_sweep_{}", Run::new().name("", '_'));
        for name in [&stale, &live, &foreign] {
            create_empty(&cfg, name).await;
        }
        sweep(&cfg, &Gone::nobody_inside(&me, now)).await.unwrap();
        assert!(!Gone::nobody(now + 2 * STALE_AFTER.as_secs()).has(&foreign, HEAD, '_'), "nobody's to sweep");
        assert!(!exists(&cfg, &stale).await);
        assert!(exists(&cfg, &live).await);
        assert!(exists(&cfg, &foreign).await);
        let mut admin = admin(&cfg).await.unwrap();
        for name in [&live, &foreign] {
            drop_database(&mut admin, name).await.unwrap();
        }
    }
}
