//! A test binary removes what it created when it exits, even when its tests
//! panicked: this test runs a child copy of itself whose only test starts an
//! app and panics, then checks that nothing of the child's run is left. What a
//! killed one leaves, the next one removes.
use std::{
    collections::HashMap,
    io::{BufRead as _, BufReader},
    process::{Command, Stdio},
    time::Duration,
};

use bytes::Bytes;
use clap::Parser;
use futures::TryStreamExt as _;
use sqlx::{Connection as _, PgConnection};
use tokuly_core::{config::Config, storage::Bucket};
use tokuly_testkit::TestApp;

const CHILD: &str = "TOKULY_TESTKIT_AT_EXIT_CHILD";

#[derive(Parser)]
struct EnvConfig {
    #[command(flatten)]
    core: Config,
}

fn config() -> Config {
    EnvConfig::parse_from(["at-exit", "--secret", "test-secret-test-secret-test-secret-test"]).core
}

/// This binary with the child's test alone; `then` is what it does with its app.
fn child(then: &str) -> Command {
    let mut command = Command::new(std::env::current_exe().unwrap());
    command
        .args(["--exact", "at_exit::child_starts_an_app_and_panics", "--nocapture", "--test-threads", "1"])
        .env(CHILD, then);
    command
}

async fn database_exists(cfg: &Config, name: &str) -> bool {
    let mut admin = PgConnection::connect(&cfg.database_url).await.unwrap();
    let exists = sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = $1)");
    exists.bind(name).fetch_one(&mut admin).await.unwrap()
}

/// Whether the server is at this moment dropping the database.
async fn being_dropped(cfg: &Config, name: &str) -> bool {
    let mut admin = PgConnection::connect(&cfg.database_url).await.unwrap();
    let dropping = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM pg_stat_activity
                        WHERE state = 'active' AND query LIKE 'DROP DATABASE%' AND strpos(query, $1) > 0)",
    );
    dropping.bind(name).fetch_one(&mut admin).await.unwrap()
}

#[tokio::test]
async fn the_next_run_removes_what_a_killed_one_left() {
    let cfg = config();
    let mut killed = child("wait").stdout(Stdio::piped()).spawn().expect("run the child");
    let lines = BufReader::new(killed.stdout.take().unwrap()).lines().map_while(Result::ok);
    let database = lines
        .into_iter()
        .find_map(|line| Some(line.split_once("child-run database=")?.1.to_owned()))
        .expect("the child printed its database");
    // Another run beside it leaves a live one alone.
    child("panic").output().expect("run a second child");
    assert!(database_exists(&cfg, &database).await, "{database} is in use");

    killed.kill().expect("kill the child");
    killed.wait().expect("the child is gone");
    assert!(database_exists(&cfg, &database).await, "nobody removed {database} yet");
    child("panic").output().expect("run a third child");
    assert!(!database_exists(&cfg, &database).await, "{database} was removed");
}

#[tokio::test]
async fn a_panicking_test_binary_leaves_nothing_behind() {
    let output = child("panic").output().expect("run the child");
    let stdout = String::from_utf8_lossy(&output.stdout);
    assert!(!output.status.success(), "the child's test panics:\n{stdout}");
    // What the child's run created, as it printed it. libtest's own
    // "test … ..." may precede a print on the same line.
    let printed: HashMap<&str, &str> =
        stdout.lines().filter_map(|line| line.split_once("child-run ")?.1.split_once('=')).collect();
    let of_child = |key: &str| *printed.get(key).unwrap_or_else(|| panic!("the child printed its {key}:\n{stdout}"));
    let cfg = config();

    let database = of_child("database");
    // The child waits a limited time for a busy server; the server goes on with what it was asked.
    while being_dropped(&cfg, database).await {
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    assert!(!database_exists(&cfg, database).await, "{database} was dropped");

    let nats_prefix = of_child("nats_prefix");
    let js = async_nats::jetstream::new(async_nats::connect(&cfg.nats_url).await.unwrap());
    let streams: Vec<String> = js.stream_names().try_collect().await.unwrap();
    let streams_left: Vec<&String> =
        streams.iter().filter(|name| name.starts_with(&format!("{nats_prefix}_"))).collect();
    assert!(streams_left.is_empty(), "the streams of {nats_prefix} were deleted: {streams_left:?}");

    let analytics = of_child("clickhouse_database");
    let clickhouse = clickhouse::Client::default()
        .with_url(&cfg.clickhouse_url)
        .with_user(&cfg.clickhouse_user)
        .with_password(&cfg.clickhouse_password);
    let analytics_left: u64 = clickhouse
        .query("SELECT count() FROM system.databases WHERE name = ?")
        .bind(analytics)
        .fetch_one()
        .await
        .unwrap();
    assert_eq!(analytics_left, 0, "{analytics} was dropped");

    let s3 = aws_sdk_s3::Client::from_conf(
        aws_sdk_s3::Config::builder()
            .behavior_version(aws_sdk_s3::config::BehaviorVersion::latest())
            .region(aws_sdk_s3::config::Region::new(cfg.s3_region.clone()))
            .endpoint_url(&cfg.s3_endpoint)
            .credentials_provider(aws_sdk_s3::config::Credentials::new(
                &cfg.s3_access_key,
                &cfg.s3_secret_key,
                None,
                None,
                "at-exit",
            ))
            .force_path_style(true)
            .build(),
    );
    for bucket in [of_child("media_bucket"), of_child("private_bucket")] {
        assert!(bucket.starts_with("tokuly-test-"), "the child had buckets of its own: {bucket}");
        assert!(s3.head_bucket().bucket(bucket).send().await.is_err(), "{bucket} was deleted");
    }

    // Meilisearch deletes indexes asynchronously.
    let index = of_child("search_index");
    let search = meilisearch_sdk::client::Client::new(&cfg.meili_url, Some(&cfg.meili_key)).unwrap();
    let mut index_left = true;
    for _ in 0..50 {
        index_left = search.get_index(index).await.is_ok();
        if !index_left {
            break;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    assert!(!index_left, "{index} was deleted");
}

#[tokio::test]
async fn child_starts_an_app_and_panics() {
    let Ok(then) = std::env::var(CHILD) else { return };
    let app = TestApp::start(&["0001", "0100", "0400"], |_, _, router| router).await;
    let cfg = &app.core.cfg;
    let database = cfg.database_url.rsplit('/').next().unwrap().split('?').next().unwrap();
    println!("child-run database={database}");
    if then == "wait" {
        // To be killed; not for ever, should its parent be.
        tokio::time::sleep(Duration::from_secs(120)).await;
    }
    println!("child-run nats_prefix={}", cfg.nats_prefix);
    println!("child-run clickhouse_database={}", cfg.clickhouse_database);
    // Something to empty before the bucket can go.
    let upload = app.core.storage.put(Bucket::Private, "left/behind.txt", Bytes::from_static(b"x"), "text/plain").await;
    upload.expect("upload to the run's bucket");
    let index = format!("{}_users", tokuly_testkit::search_index_prefix());
    let task = app.core.search.create_index(&index, Some("id")).await.expect("create an index");
    task.wait_for_completion(&app.core.search, None, Some(Duration::from_secs(10))).await.expect("index created");
    println!("child-run search_index={index}");
    println!("child-run media_bucket={}", cfg.s3_media_bucket);
    println!("child-run private_bucket={}", cfg.s3_private_bucket);
    panic!("the child's test fails");
}
