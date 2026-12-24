//! Hands the reports on to the operator's own error tracker, when one is
//! configured (`TOKULY_ADMIN_ERROR_TRACKER_DSN`): anything that takes
//! Sentry's protocol, GlitchTip and Sentry among them. Without one nothing
//! leaves this server.
//!
//! The event is built here from the cleaned report, field by field: a client
//! cannot put anything into it that is not listed in [`event`], and the
//! tracker sees this server's address, never a person's.
use std::{borrow::Cow, sync::Arc, time::Duration};

use sentry_types::{
    Dsn,
    protocol::v7::{ClientSdkInfo, DeviceContext, Envelope, Event, Exception, Mechanism, OsContext, Stacktrace},
};
use tokio::sync::Semaphore;

use super::{Report, scrub::Frame};

const TIMEOUT: Duration = Duration::from_secs(10);

/// Reports on their way at once. More than that is a tracker that does not
/// answer: the rest stay in the log and the metric, as every report does.
const MAX_AT_ONCE: usize = 16;

const CLIENT: &str = concat!("tokuly/", env!("CARGO_PKG_VERSION"));

pub(crate) struct Tracker {
    dsn: Dsn,
    http: reqwest::Client,
    room: Arc<Semaphore>,
}

/// The setting's value; `None` when it is empty.
pub(crate) fn parse_dsn(dsn: &str) -> anyhow::Result<Option<Dsn>> {
    let dsn = dsn.trim();
    if dsn.is_empty() {
        return Ok(None);
    }
    dsn.parse().map(Some).map_err(|e| anyhow::anyhow!("TOKULY_ADMIN_ERROR_TRACKER_DSN is not a DSN: {e}"))
}

impl Tracker {
    /// The tracker of `dsn`; `None` when it is empty.
    pub fn new(dsn: &str) -> anyhow::Result<Option<Self>> {
        let Some(dsn) = parse_dsn(dsn)? else { return Ok(None) };
        // Its address is the operator's choice, on a private network as well;
        // it follows no redirect, which would be somebody else's choice.
        let http = tokuly_core::egress::client_builder(None, TIMEOUT).build()?;
        Ok(Some(Self { dsn, http, room: Arc::new(Semaphore::new(MAX_AT_ONCE)) }))
    }

    /// Sends `report` in the background. A failure is logged and never the
    /// client's business.
    pub fn send(&self, report: &Report) {
        let Ok(place) = self.room.clone().try_acquire_owned() else {
            tracing::warn!("error tracker: too many reports on their way, one was not handed on");
            return;
        };
        let mut body = Vec::new();
        if let Err(error) = Envelope::from(event(report)).to_writer(&mut body) {
            tracing::warn!(%error, "error tracker: a report could not be written");
            return;
        }
        let request = self
            .http
            .post(self.dsn.envelope_api_url())
            .header("x-sentry-auth", self.dsn.to_auth(Some(CLIENT)).to_string())
            .header(reqwest::header::CONTENT_TYPE, "application/x-sentry-envelope")
            .header(reqwest::header::USER_AGENT, CLIENT)
            .body(body);
        tokio::spawn(async move {
            let _place = place;
            match request.send().await {
                Ok(answer) if answer.status().is_success() => {}
                Ok(answer) => {
                    tracing::warn!(status = answer.status().as_u16(), "error tracker: a report was not taken");
                }
                Err(error) => {
                    tracing::warn!(error = %error.without_url(), "error tracker: a report could not be sent");
                }
            }
        });
    }
}

/// Everything a tracker is told.
fn event(report: &Report) -> Event<'static> {
    let jvm = report.stack.iter().any(|frame| frame.jvm);
    let mut event = Event::new();
    event.platform = Cow::Borrowed(if jvm { "java" } else { "javascript" });
    // The name the source maps are uploaded under (`tools/upload-source-maps.sh`).
    event.release =
        (!report.release.is_empty()).then(|| format!("tokuly-{}@{}", report.build(), report.release).into());
    event.transaction = (!report.route.is_empty()).then(|| report.route.clone());
    event.sdk = Some(Cow::Owned(ClientSdkInfo {
        name: "tokuly".to_owned(),
        version: env!("CARGO_PKG_VERSION").to_owned(),
        integrations: Vec::new(),
        packages: Vec::new(),
    }));
    // A tracker lists the outermost frame first.
    let frames: Vec<_> = report.stack.iter().rev().map(tracker_frame).collect();
    event.exception = vec![Exception {
        ty: report.name.clone(),
        value: Some(report.message.clone()),
        stacktrace: (!frames.is_empty()).then(|| Stacktrace { frames, ..Default::default() }),
        mechanism: Some(Mechanism { ty: report.kind.to_owned(), handled: Some(false), ..Default::default() }),
        ..Default::default()
    }]
    .into();
    event.tags = [
        ("platform", report.platform),
        ("kind", report.kind),
        ("device_class", &report.device_class),
        ("fingerprint", &report.fingerprint),
    ]
    .into_iter()
    .filter(|(_, value)| !value.is_empty())
    .map(|(key, value)| (key.to_owned(), value.to_owned()))
    .collect();
    if let Some((name, version)) = &report.os {
        let os = OsContext { name: Some(name.clone()), version: version.clone(), ..Default::default() };
        event.contexts.insert("os".to_owned(), os.into());
    }
    if !report.device_class.is_empty() {
        let device = DeviceContext { family: Some(report.device_class.clone()), ..Default::default() };
        event.contexts.insert("device".to_owned(), device.into());
    }
    event
}

fn tracker_frame(frame: &Frame) -> sentry_types::protocol::v7::Frame {
    let mut out = sentry_types::protocol::v7::Frame {
        function: Some(frame.function.clone()),
        lineno: frame.line.map(u64::from),
        // Hermes counts its bytecode from 0, the protocol from 1.
        colno: frame.column.map(|column| u64::from(column) + u64::from(frame.bytecode)),
        in_app: Some(true),
        ..Default::default()
    };
    if frame.jvm {
        if let Some((class, method)) = frame.function.rsplit_once('.') {
            out.in_app = Some(class.starts_with("app.tokuly."));
            out.module = Some(class.to_owned());
            out.function = Some(method.to_owned());
        }
        out.filename = frame.file.clone();
    } else {
        // `app:///` stands for wherever this program was loaded from: the
        // source maps are uploaded under it.
        out.abs_path = frame.file.as_ref().map(|file| format!("app:///{}", file.trim_start_matches('/')));
        out.filename = out.abs_path.clone();
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::client_errors::scrub;

    #[tokio::test]
    async fn without_a_dsn_there_is_no_tracker() {
        assert!(Tracker::new("").unwrap().is_none());
        assert!(Tracker::new("  ").unwrap().is_none());
        assert!(Tracker::new("https://key@tracker.example/1").unwrap().is_some());
        assert!(Tracker::new("https://tracker.example/1").is_err());
    }

    #[test]
    fn frames_are_named_as_their_source_maps_are() {
        let stack = scrub::stack(
            "at open (address at index.android.bundle:1:123)\nat app.tokuly.trim.Trimmer.start(Trimmer.kt:41)\nat android.os.Looper.loop(Looper.java:7)",
        );
        let frames: Vec<_> = stack.iter().map(tracker_frame).collect();
        assert_eq!(frames[0].abs_path.as_deref(), Some("app:///index.android.bundle"));
        assert_eq!((frames[0].lineno, frames[0].colno), (Some(1), Some(124)));
        assert_eq!(frames[1].module.as_deref(), Some("app.tokuly.trim.Trimmer"));
        assert_eq!(frames[1].function.as_deref(), Some("start"));
        assert_eq!(
            (frames[1].filename.as_deref(), frames[1].lineno, frames[1].in_app),
            (Some("Trimmer.kt"), Some(41), Some(true))
        );
        assert_eq!(frames[2].in_app, Some(false));
    }
}
