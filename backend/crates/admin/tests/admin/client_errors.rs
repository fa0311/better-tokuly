//! `ClientReportService`: the web and the apps report their own errors.
use std::time::Duration;

use axum::{Router, body::Bytes, http::HeaderMap, routing::post};
use serde_json::json;
use tokio::sync::mpsc;
use tokuly_admin::AdminConfig;

use crate::common::*;

const REPORT: &str = "tokuly.admin.v1.ClientReportService/ReportClientError";

fn report() -> serde_json::Value {
    json!({
        "platform": "CLIENT_PLATFORM_WEB",
        "kind": "CLIENT_ERROR_KIND_UNCAUGHT",
        "release": "0.4.1+a1b2c3",
        "route": "/u/$handle",
        "name": "TypeError",
        "message": "Cannot read properties of undefined (reading 'x')",
        "stack": "at render (https://tokuly.example/assets/index-0a1b.js:12:3401)",
        "os": "Android 15",
        "deviceClass": "phone",
    })
}

#[tokio::test]
async fn anyone_reports_an_error_and_a_malformed_report_is_refused() {
    let (app, _admin) = start().await;
    let user = app.user("reporter").await;
    // A client can fail before anyone signs in.
    app.call::<_, serde_json::Value>(REPORT, None, &report()).await.unwrap();
    app.call::<_, serde_json::Value>(REPORT, Some(&user), &report()).await.unwrap();

    for (field, value) in [
        ("platform", json!("CLIENT_PLATFORM_UNSPECIFIED")),
        ("kind", json!("CLIENT_ERROR_KIND_UNSPECIFIED")),
        ("release", json!("1.0 <script>")),
        ("route", json!("/u/hana?tab=1")),
        ("message", json!("x".repeat(501))),
        ("deviceClass", json!("Phone 12")),
    ] {
        let mut bad = report();
        bad[field] = value;
        let refused = app.call::<_, serde_json::Value>(REPORT, None, &bad).await.unwrap_err();
        assert_eq!(refused.reason, "INVALID_CLIENT_REPORT", "{field}");
    }
}

#[tokio::test]
async fn reports_turned_off_by_the_operator_answer_the_same() {
    let (app, _admin) = start_with(AdminConfig { client_error_reports: false, ..AdminConfig::default() }).await;
    app.call::<_, serde_json::Value>(REPORT, None, &report()).await.unwrap();
}

/// A stand-in for the operator's error tracker: its DSN, and what it is sent.
async fn tracker() -> (String, mpsc::UnboundedReceiver<(HeaderMap, String)>) {
    let (sent, received) = mpsc::unbounded_channel();
    let take = move |headers: HeaderMap, body: Bytes| async move {
        sent.send((headers, String::from_utf8(body.to_vec()).unwrap())).unwrap();
    };
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let app = Router::new().route("/api/7/envelope/", post(take));
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (format!("http://publickey@{address}/7"), received)
}

#[tokio::test]
async fn the_operators_tracker_gets_the_cleaned_report_and_nothing_else() {
    let (dsn, mut received) = tracker().await;
    let (app, _admin) = start_with(AdminConfig { error_tracker_dsn: dsn, ..AdminConfig::default() }).await;
    let user = app.user("reporter").await;
    let mut said = report();
    said["message"] = json!("hana@example.org wrote \"see you\" あした at 35.6812, 139.7671");
    said["stack"] = json!(
        "TypeError: see you\nat open (https://tokuly.example/assets/index-0a1b.js?u=hana:12:3401)\nat https://tokuly.example/u/hana:1:2\nat boot (https://tokuly.example/assets/index-0a1b.js:1:9)"
    );
    app.call::<_, serde_json::Value>(REPORT, Some(&user), &said).await.unwrap();

    let (headers, body) = tokio::time::timeout(Duration::from_secs(10), received.recv()).await.unwrap().unwrap();
    assert!(headers["x-sentry-auth"].to_str().unwrap().contains("sentry_key=publickey"));
    let lines: Vec<serde_json::Value> = body.lines().map(|line| serde_json::from_str(line).unwrap()).collect();
    let [envelope, item, event] = &lines[..] else { panic!("one event: {body}") };
    assert_eq!(item["type"], "event");
    // The whole event: a field added to it has to be added here.
    let frame = |function: &str, line: u32, column: u32| {
        json!({
            "function": function, "filename": "app:///assets/index-0a1b.js", "abs_path": "app:///assets/index-0a1b.js",
            "lineno": line, "colno": column, "in_app": true,
        })
    };
    assert_eq!(
        event,
        &json!({
            "event_id": envelope["event_id"].as_str().unwrap().replace('-', ""),
            "timestamp": event["timestamp"],
            "platform": "javascript",
            "release": "tokuly-web@0.4.1+a1b2c3",
            "transaction": "/u/$handle",
            "exception": { "values": [{
                "type": "TypeError",
                "value": "<redacted> wrote \"…\" … at 0.0, 0.0",
                "stacktrace": { "frames": [frame("boot", 1, 9), frame("open", 12, 3401)] },
                "mechanism": { "type": "uncaught", "handled": false },
            }] },
            "tags": {
                "platform": "web", "kind": "uncaught", "device_class": "phone",
                "fingerprint": event["tags"]["fingerprint"],
            },
            "contexts": {
                "os": { "type": "os", "name": "Android", "version": "15" },
                "device": { "type": "device", "family": "phone" },
            },
            "sdk": event["sdk"],
        })
    );
    assert_eq!(event["sdk"]["name"], "tokuly");
}

#[tokio::test]
async fn a_tracker_gets_nothing_while_reports_are_turned_off_and_a_dead_one_disturbs_nobody() {
    let (dsn, mut received) = tracker().await;
    let off = AdminConfig { error_tracker_dsn: dsn, client_error_reports: false, ..AdminConfig::default() };
    let (app, _admin) = start_with(off).await;
    app.call::<_, serde_json::Value>(REPORT, None, &report()).await.unwrap();
    assert!(tokio::time::timeout(Duration::from_millis(500), received.recv()).await.is_err());

    let dsn = format!("http://key@{}/7", tokuly_testkit::nobody_listens());
    let dead = AdminConfig { error_tracker_dsn: dsn, ..AdminConfig::default() };
    let (app, _admin) = start_with(dead).await;
    app.call::<_, serde_json::Value>(REPORT, None, &report()).await.unwrap();
}
