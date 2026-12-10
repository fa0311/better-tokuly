//! `ClientReportService`: the web and the apps report their own errors.
use serde_json::json;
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
