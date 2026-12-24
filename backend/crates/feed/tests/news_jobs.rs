//! A news source whose address is corrected while the old one is still being
//! fetched. (On its own: its worker takes every fetch there is.)
#[path = "feed/common/mod.rs"]
mod common;

use std::time::{Duration, Instant};

use common::{server::*, *};
use tokuly_core::jobs::Kind as _;
use tokuly_feed::events::FetchSource;
use tokuly_proto::feed::*;
use uuid::Uuid;

async fn until(what: &str, mut done: impl AsyncFnMut() -> bool) {
    let started = Instant::now();
    while !done().await {
        assert!(started.elapsed() < Duration::from_secs(30), "{what}");
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
}

#[tokio::test(flavor = "multi_thread")]
async fn an_address_corrected_during_a_fetch_is_fetched_after_it() {
    let ctx = start().await;
    let (core, db) = (&ctx.app.core, &ctx.app.core.db);
    let server = FeedServer::start().await;
    server.publish("right", rss("Right", "https://right.example/", &[]));
    let admin = ctx.admin().await;
    core.jobs.start_kind(FetchSource::KIND, &core.shutdown);

    // The first address answers too late: the fetch holds the source until its time is up.
    let request = CreateNewsSourceRequest { feed_url: server.url("slow"), ..Default::default() };
    let created: CreateNewsSourceResponse =
        ctx.call(NEWS_ADMIN, "CreateNewsSource", Some(&admin), &request).await.unwrap();
    let source_id: Uuid = created.source.id.parse().unwrap();
    let lock = format!("feed:news:fetching:{source_id}");
    until("the first fetch runs", async || core.cache.get_string(&lock).await.unwrap().is_some()).await;

    let request = UpdateNewsSourceRequest {
        source_id: source_id.to_string(),
        feed_url: Some(server.feed_url("right")),
        ..Default::default()
    };
    let _: UpdateNewsSourceResponse = ctx.call(NEWS_ADMIN, "UpdateNewsSource", Some(&admin), &request).await.unwrap();
    until("the corrected address is fetched", async || !server.hits("/right").is_empty()).await;
    until("its feed is stored", async || ctx.managed_source(&admin, &source_id.to_string()).await.name == "Right")
        .await;
    let failures: i32 = sqlx::query_scalar("SELECT consecutive_failures FROM news_sources WHERE id = $1")
        .bind(source_id)
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!(failures, 0, "what became of the old address is not held against the new one");
}
