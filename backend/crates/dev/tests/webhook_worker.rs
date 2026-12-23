//! Webhook deliveries made by the job worker. A test binary of its own: a
//! worker does every delivery that waits in the database, those of other
//! tests included.
#[allow(dead_code)]
#[path = "dev/common.rs"]
mod common;

use std::time::Duration;

use common::*;
use tokuly_core::jobs::Kind as _;
use tokuly_dev::{DevConfig, delivery};
use tokuly_proto::dev::*;

/// The whole way: stored with its job, attempted by the worker, retried by
/// the job the attempt queued.
#[tokio::test]
async fn the_worker_delivers_and_retries_when_the_time_has_come() {
    // Retries at once.
    let ctx = start_with(DevConfig { webhook_retry_seconds: 0, ..config() }).await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let receiver = Receiver::start().await;
    let (webhook, _) = create_webhook(&ctx, &alice, &receiver.url, &["friend.request_received"]).await;
    receiver.answer_with(503);
    let stop = ctx.app.core.shutdown.child_token();
    ctx.app.core.jobs.start_kind(delivery::Deliver::KIND, &stop);
    ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap();
    let id = delivery_ids(&ctx, &webhook.id).await[0];
    let status = async || deliveries(&ctx, &alice, &webhook.id).await[0].clone();
    let started = std::time::Instant::now();
    while status().await.attempt_count == 0 {
        assert!(started.elapsed() < Duration::from_secs(20), "no attempt was made");
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    receiver.answer_with(200);
    while status().await.status.as_known() != Some(DeliveryStatus::DELIVERY_STATUS_SUCCEEDED) {
        assert!(started.elapsed() < Duration::from_secs(40), "not delivered: {:?}", status().await);
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    assert!(status().await.attempt_count >= 2);
    tokio::time::sleep(Duration::from_millis(500)).await;
    assert!(jobs_of(&ctx, id).await.is_empty(), "nothing is left to do");
    stop.cancel();
}
