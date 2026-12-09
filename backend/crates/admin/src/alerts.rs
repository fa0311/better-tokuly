//! What the monitoring stack reports as wrong, for the operations dashboard.
//!
//! The alerts are Prometheus rules (`infra/prometheus/rules`) and Alertmanager
//! keeps the ones that fire; this asks it for them (`GET /api/v2/alerts`), so
//! an operator without Grafana open sees them where the other numbers are.
use std::{collections::HashMap, time::Duration};

use chrono::{DateTime, Utc};
use serde::Deserialize;
use tokuly_core::prelude::*;
use tokuly_proto::admin::{AlertSource, ServerAlert};

use crate::Admin;

/// The dashboard must stay responsive while the monitoring stack is down.
const TIMEOUT: Duration = Duration::from_secs(3);

/// More than this is a storm: the first ones say enough, and the page of
/// Alertmanager has the rest.
const MAX_ALERTS: usize = 50;

/// One alert as Alertmanager's API v2 lists it; only what the dashboard shows.
#[derive(Debug, Deserialize)]
struct Listed {
    #[serde(default)]
    labels: HashMap<String, String>,
    #[serde(default)]
    annotations: HashMap<String, String>,
    #[serde(rename = "startsAt")]
    starts_at: DateTime<Utc>,
}

/// Critical before everything else, then the longest-standing first.
fn order(alerts: &mut [Listed]) {
    alerts.sort_by_key(|alert| (alert.labels.get("severity").map(String::as_str) != Some("critical"), alert.starts_at));
}

fn parse(body: &[u8]) -> Result<Vec<ServerAlert>, serde_json::Error> {
    let mut alerts: Vec<Listed> = serde_json::from_slice(body)?;
    order(&mut alerts);
    Ok(alerts
        .into_iter()
        .take(MAX_ALERTS)
        .map(|mut alert| ServerAlert {
            name: alert.labels.remove("alertname").unwrap_or_default(),
            severity: alert.labels.remove("severity").unwrap_or_default(),
            summary: alert.annotations.remove("summary").unwrap_or_default(),
            description: alert.annotations.remove("description").unwrap_or_default(),
            started_at: ts(alert.starts_at),
            ..Default::default()
        })
        .collect())
}

impl Admin {
    /// The alerts that fire now, and whether they could be asked for.
    pub(crate) async fn alerts(&self) -> (AlertSource, Vec<ServerAlert>) {
        let base = self.cfg.alertmanager_url.trim().trim_end_matches('/');
        if base.is_empty() {
            return (AlertSource::ALERT_SOURCE_NOT_CONFIGURED, Vec::new());
        }
        let request = self
            .core
            .http
            .get(format!("{base}/api/v2/alerts"))
            .query(&[("active", "true"), ("silenced", "false"), ("inhibited", "false"), ("unprocessed", "false")])
            .timeout(TIMEOUT);
        let listed = async {
            let body = request.send().await?.error_for_status()?.bytes().await?;
            anyhow::Ok(parse(&body)?)
        };
        match listed.await {
            Ok(alerts) => (AlertSource::ALERT_SOURCE_REACHABLE, alerts),
            Err(error) => {
                tracing::warn!(error = %error, "alerts not read from Alertmanager");
                (AlertSource::ALERT_SOURCE_UNREACHABLE, Vec::new())
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn alerts_are_read_critical_first_then_oldest() {
        let body = br#"[
          {"labels":{"alertname":"DiskSpaceLow","severity":"warning","mountpoint":"/"},
           "annotations":{"summary":"/ has 10% free","description":"Less than 15% of / is free."},
           "startsAt":"2026-01-02T03:00:00.000Z","endsAt":"2026-01-02T03:10:00.000Z","fingerprint":"a",
           "status":{"state":"active","silencedBy":[],"inhibitedBy":[]},"receivers":[{"name":"operator"}]},
          {"labels":{"alertname":"ServiceDown","severity":"critical","service":"worker"},
           "annotations":{"summary":"worker does not answer its health check"},
           "startsAt":"2026-01-02T04:00:00.000Z"},
          {"labels":{"alertname":"DeadLetters","severity":"warning"},
           "annotations":{"summary":"2 messages were given up on"},
           "startsAt":"2026-01-01T00:00:00.000Z"}
        ]"#;
        let alerts = parse(body).unwrap();
        let names: Vec<&str> = alerts.iter().map(|alert| alert.name.as_str()).collect();
        assert_eq!(names, ["ServiceDown", "DeadLetters", "DiskSpaceLow"]);
        assert_eq!(alerts[0].severity, "critical");
        assert_eq!(alerts[2].summary, "/ has 10% free");
        assert_eq!(alerts[2].description, "Less than 15% of / is free.");
        assert_eq!(alerts[1].description, "");
        assert!(alerts[0].started_at.is_set());
    }

    #[test]
    fn a_storm_is_cut_and_nonsense_is_an_error() {
        let one = r#"{"labels":{"alertname":"A"},"annotations":{},"startsAt":"2026-01-02T03:00:00Z"}"#;
        let many = format!("[{}]", vec![one; MAX_ALERTS + 20].join(","));
        assert_eq!(parse(many.as_bytes()).unwrap().len(), MAX_ALERTS);
        assert!(parse(b"[]").unwrap().is_empty());
        assert!(parse(b"<html>").is_err());
    }
}
