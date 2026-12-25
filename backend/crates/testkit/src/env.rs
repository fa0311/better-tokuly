//! The shared infrastructure as the tests of one module see it: what the
//! first of them creates when it starts, and what is removed when the process
//! exits.
//!
//! A test binary made of several modules (`tests/<crate>/main.rs`) gives each
//! of them an environment of its own, as if every module were its own binary:
//! a database, streams, buckets and indexes that the tests of the other
//! modules never see. The module is the first segment of the test's name
//! (`places::a_place_is_saved` → `places`), which libtest gives the thread a
//! test runs on; a binary whose tests are not in modules has one environment.
//!
//! - start-up: remove what killed runs left behind ([`crate::machine`]), once
//!   per process, then create the module's resources;
//! - exit: remove them again ([`run::at_exit`]), whether the tests passed or
//!   panicked. Each removal is bounded by [`REMOVE_TIMEOUT`], so a service
//!   that went away cannot hang the end of `cargo test`. PostgreSQL finishes a
//!   `DROP DATABASE` whose client has gone: one that waited longer than that for
//!   the server's checkpoint is done all the same, and what is not, the sweep of
//!   the next run finds.
use std::{
    collections::HashMap,
    sync::{Mutex, OnceLock},
    time::Duration,
};

use clap::Parser;
use futures::StreamExt as _;
use tokuly_core::config::Config;

use crate::{
    buckets, clickhouse,
    machine::{Gone, Machine, Presence},
    nats, postgres,
    run::{self, Run},
    search_indexes, valkey,
};

const REMOVE_TIMEOUT: Duration = Duration::from_secs(10);

/// Everything shared by the tests of one module.
pub(crate) struct TestEnv {
    /// The configuration pointing at this run's resources.
    pub cfg: Config,
    /// ClickHouse was reachable and has the run's database.
    clickhouse: bool,
    /// The object store was reachable and has the run's buckets.
    buckets: bool,
}

/// One module's run and, once a test of it started an app, its environment.
struct Scope {
    run: Run,
    env: OnceLock<TestEnv>,
}

static SCOPES: Mutex<Option<HashMap<String, &'static Scope>>> = Mutex::new(None);

/// The module of the test running on this thread: the first segment of its
/// name, or nothing for a test at the root of its binary. Threads a test
/// starts itself have other names and fall to the root as well.
fn module() -> String {
    let thread = std::thread::current();
    thread.name().and_then(|name| name.split_once("::")).map(|(module, _)| module.to_owned()).unwrap_or_default()
}

fn scope() -> &'static Scope {
    let mut scopes = SCOPES.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
    scopes
        .get_or_insert_default()
        .entry(module())
        .or_insert_with(|| Box::leak(Box::new(Scope { run: Run::new(), env: OnceLock::new() })))
}

fn scopes() -> Vec<&'static Scope> {
    SCOPES
        .lock()
        .unwrap_or_else(|poisoned| poisoned.into_inner())
        .iter()
        .flat_map(|scopes| scopes.values().copied())
        .collect()
}

#[derive(Parser)]
struct EnvConfig {
    #[command(flatten)]
    core: Config,
}

pub(crate) fn base_config() -> Config {
    // Reads TOKULY_* from the environment; the secret gets a test default.
    let mut args = vec!["tokuly-test".to_owned()];
    if std::env::var("TOKULY_SECRET").is_err() {
        args.push("--secret".to_owned());
        args.push("test-secret-test-secret-test-secret-test".to_owned());
    }
    EnvConfig::parse_from(args).core
}

/// The process among the others of this machine.
static PRESENCE: tokio::sync::OnceCell<Presence> = tokio::sync::OnceCell::const_new();

/// The machine whose server the tests of this process use.
pub(crate) fn machine(base: &Config) -> &'static Machine {
    static MACHINE: OnceLock<Machine> = OnceLock::new();
    MACHINE.get_or_init(|| {
        Machine::of(&base.database_url).expect("testkit: a directory that the test runs of this machine share")
    })
}

/// The run of the calling test's module.
pub(crate) fn run() -> &'static Run {
    &scope().run
}

/// The environment of the calling test's module, set up by the first caller
/// with its `migrations`.
pub(crate) fn get(migrations: &[&str]) -> &'static TestEnv {
    let migrations: Vec<String> = migrations.iter().map(|m| m.to_string()).collect();
    let scope = scope();
    scope.env.get_or_init(|| {
        // Each #[tokio::test] has its own runtime; do the one-time setup on a dedicated one.
        std::thread::spawn(move || block_on(set_up(migrations, &scope.run)))
            .join()
            .expect("testkit: environment setup panicked")
    })
}

pub(crate) fn block_on<F: Future>(future: F) -> F::Output {
    tokio::runtime::Builder::new_current_thread().enable_all().build().expect("testkit: runtime").block_on(future)
}

async fn set_up(migrations: Vec<String>, run: &Run) -> TestEnv {
    let base = base_config();
    let mut left = None;
    let presence = PRESENCE
        .get_or_init(async || {
            let (presence, gone) = machine(&base).enter(run::unix_now()).await;
            left = Some(gone);
            presence
        })
        .await;
    presence.owns(run);
    if let Some(gone) = left {
        sweep(&base, gone).await;
    }
    // Registered before anything exists, so a setup that panics half-way is
    // cleaned up too. (Only the first registration counts.)
    let exit_cfg = base.clone();
    run::at_exit(move || {
        let cfg = exit_cfg.clone();
        let _ = std::thread::spawn(move || block_on(remove(&cfg))).join();
    });

    let mut cfg = base.clone();
    cfg.database_url = postgres::create(&base, run, &migrations).await;
    cfg.nats_prefix = nats::prefix(run);
    cfg.valkey_url = valkey::for_tests(&base.valkey_url);
    let clickhouse = match clickhouse::create(&base, run).await {
        Some(database) => {
            cfg.clickhouse_database = database;
            true
        }
        None => false,
    };
    let buckets = match buckets::create(&cfg, run).await {
        Some(with_buckets) => {
            cfg = with_buckets;
            true
        }
        None => false,
    };
    TestEnv { cfg, clickhouse, buckets }
}

/// Removes leftovers of killed runs. Best effort: a service that is down
/// shows up when the run creates its own resources there, and the next run
/// looks again.
async fn sweep(base: &Config, gone: Gone) {
    let (databases, streams, analytics, objects, indexes) = tokio::join!(
        postgres::sweep(base, &gone),
        nats::sweep(base, &gone),
        clickhouse::sweep(base, &gone),
        buckets::sweep(base, &gone),
        search_indexes::sweep(base, &gone),
    );
    if [databases, streams, analytics, objects, indexes].iter().all(Result::is_ok) {
        gone.forget();
    }
}

/// Removes what the modules of this process created.
async fn remove(base: &Config) {
    // A few at a time: each removal is bounded, and a store asked to empty twenty buckets at
    // once takes longer than that over each.
    let removed = futures::stream::iter(scopes()).map(|scope| remove_scope(base, scope)).buffer_unordered(4);
    let all = removed.fold(true, async |all, removed| all && removed).await;
    if all && let Some(presence) = PRESENCE.get() {
        presence.leave();
    }
}

/// Whether nothing of it is left.
async fn remove_scope(base: &Config, scope: &Scope) -> bool {
    let run = &scope.run;
    // When setup panicked there is no environment: try everything.
    let env = scope.env.get();
    let (database, streams, analytics, objects, indexes) = tokio::join!(
        bounded(postgres::remove(base, run)),
        bounded(nats::remove(base, run)),
        bounded_if(env.is_none_or(|env| env.clickhouse), clickhouse::remove(base, run)),
        bounded_if(env.is_none_or(|env| env.buckets), buckets::remove(base, run)),
        bounded(search_indexes::remove(base, run)),
    );
    let removed = [
        report("PostgreSQL database", database),
        report("JetStream streams", streams),
        report("ClickHouse database", analytics),
        report("buckets", objects),
        report("Meilisearch indexes", indexes),
    ];
    removed.into_iter().all(|removed| removed)
}

async fn bounded_if(created: bool, removal: impl Future<Output = anyhow::Result<()>>) -> anyhow::Result<()> {
    if created { bounded(removal).await } else { Ok(()) }
}

async fn bounded(removal: impl Future<Output = anyhow::Result<()>>) -> anyhow::Result<()> {
    tokio::time::timeout(REMOVE_TIMEOUT, removal).await.unwrap_or_else(|_| Err(anyhow::anyhow!("timed out")))
}

fn report(what: &str, result: anyhow::Result<()>) -> bool {
    if let Err(e) = &result {
        eprintln!(
            "testkit: could not remove the test run's {what} ({e:#}); if it is still there, the next run on this \
             machine does"
        );
    }
    result.is_ok()
}
