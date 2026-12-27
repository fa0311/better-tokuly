//! `Cache::moment` against a real Valkey: numbers in order that count nothing.
use std::time::Duration;

use redis::AsyncCommands as _;
use tokuly_core::cache::Cache;
use uuid::Uuid;

async fn cache() -> Cache {
    let url = std::env::var("TOKULY_VALKEY_URL").unwrap_or_else(|_| "redis://localhost:6379".to_owned());
    Cache::connect(&url).await.expect("Valkey is reachable")
}

/// Valkey's clock, in microseconds.
async fn clock(cache: &Cache) -> i64 {
    let (seconds, micros): (i64, i64) = redis::cmd("TIME").query_async(&mut cache.conn()).await.unwrap();
    seconds * 1_000_000 + micros
}

#[tokio::test]
async fn a_later_moment_is_higher_and_tells_only_the_time() {
    let cache = cache().await;
    let key = format!("test:{}", Uuid::now_v7());
    let start = clock(&cache).await;
    let first = cache.moment(&key).await.unwrap();
    let mut others = futures::future::try_join_all((0..200).map(|_| cache.moment(&key))).await.unwrap();
    others.sort_unstable();
    let last = cache.moment(&key).await.unwrap();
    let end = clock(&cache).await;

    assert!(first < others[0] && others.is_sorted_by(|a, b| a < b) && others[199] < last, "{first} {others:?} {last}");
    assert!(start <= first && last <= end, "the time, however many were given: {start} {first} {last} {end}");
    cache.del(&key).await.unwrap();
}

/// A clock that was set back would give a later reading a lower number.
#[tokio::test]
async fn the_order_holds_while_the_clock_is_behind() {
    let cache = cache().await;
    let key = format!("test:{}", Uuid::now_v7());
    let ahead = clock(&cache).await + 600_000_000;
    cache.conn().set::<_, _, ()>(&key, ahead).await.unwrap();
    assert_eq!(cache.moment(&key).await.unwrap(), ahead + 1);
    assert_eq!(cache.moment(&key).await.unwrap(), ahead + 2);

    // Caught up again, it is the time.
    let near = clock(&cache).await + 20_000;
    cache.conn().set::<_, _, ()>(&key, near).await.unwrap();
    tokio::time::sleep(Duration::from_millis(50)).await;
    let now = cache.moment(&key).await.unwrap();
    assert!(near < now && now <= clock(&cache).await, "{near} {now}");
    cache.del(&key).await.unwrap();
}
