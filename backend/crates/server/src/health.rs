//! The health of the processes without an API.
use std::time::Duration;

use axum::{Json, extract::State, http::StatusCode, routing::get};
use tokuly_core::Core;

/// How long the relay may go without a round before the worker counts as unhealthy.
const RELAY_STALE_AFTER: Duration = Duration::from_secs(30);

/// The worker's health: is the outbox relay of this process running?
async fn worker_healthz(State(core): State<Core>) -> (StatusCode, Json<serde_json::Value>) {
    let relay = core.bus.relay_running(RELAY_STALE_AFTER);
    let status = if relay { StatusCode::OK } else { StatusCode::SERVICE_UNAVAILABLE };
    (status, Json(serde_json::json!({ "relay": relay })))
}

pub fn worker_router(core: Core) -> axum::Router {
    axum::Router::new().route("/healthz", get(worker_healthz)).with_state(core)
}

/// How long a process with jobs may go without taking jobs of all its kinds
/// before it counts as unhealthy (it says so every ten seconds).
const JOBS_STALE_AFTER: Duration = Duration::from_secs(45);

/// The health of the media and the models role: does this process take the
/// jobs it is for (a role without any does as long as it can say so)?
async fn jobs_healthz(State(core): State<Core>) -> (StatusCode, Json<serde_json::Value>) {
    let jobs = core.jobs.running(JOBS_STALE_AFTER);
    let status = if jobs { StatusCode::OK } else { StatusCode::SERVICE_UNAVAILABLE };
    (status, Json(serde_json::json!({ "jobs": jobs })))
}

pub fn jobs_router(core: Core) -> axum::Router {
    axum::Router::new().route("/healthz", get(jobs_healthz)).with_state(core)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::MIGRATIONS;

    /// The worker is healthy once its outbox relay goes round, and only then.
    ///
    /// The relay empties the outbox of the database it runs on, which the tests of
    /// one top-level module share: none here may look for its events there.
    #[tokio::test]
    async fn the_worker_is_healthy_while_its_relay_runs() {
        use tower::ServiceExt as _;
        let app = tokuly_testkit::TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let core = app.core.clone();
        let status = || async {
            let request = axum::http::Request::get("/healthz").body(axum::body::Body::empty()).unwrap();
            worker_router(core.clone()).oneshot(request).await.unwrap().status()
        };
        assert_eq!(status().await, StatusCode::SERVICE_UNAVAILABLE, "no relay yet");
        tokio::spawn(tokuly_core::events::run_outbox_relay(core.db.clone(), core.bus.clone(), core.shutdown.clone()));
        let started = std::time::Instant::now();
        while status().await != StatusCode::OK {
            assert!(started.elapsed() < Duration::from_secs(10), "the relay never went round");
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
        core.shutdown.cancel();
    }
}
