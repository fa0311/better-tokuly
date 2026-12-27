//! `ClientReportService`: errors of the web and the apps, for the operator.
//!
//! A report becomes one count of `tokuly.client.errors`, one log line
//! (`client error`) and, where the operator has one, one event of their error
//! tracker ([`tracker`]); nothing is stored here. It names no account: the
//! caller is only used to limit how many reports one account or address may
//! send. Everything in it is cleaned again here ([`scrub`]), whatever the
//! client did.
use std::{
    collections::HashSet,
    net::IpAddr,
    sync::{LazyLock, Mutex, PoisonError},
    time::Duration,
};

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use opentelemetry::{KeyValue, metrics::Counter};
use sha2::{Digest as _, Sha256};
use tokuly_core::{prelude::*, proxies};
use tokuly_proto::admin::*;

use crate::Admin;

mod scrub;
mod tracker;

use scrub::Frame;
pub(crate) use tracker::{Tracker, parse_dsn};

/// Reports one account or one address may send in an hour: a client that
/// fails in a loop says so a few times, not for ever.
const REPORTS_PER_HOUR: u32 = 30;

/// Different (release, route) pairs the metric names before the rest is
/// counted as `other`: the labels come from clients, and a metric with
/// unbounded labels takes the monitoring down with it.
const MAX_LABEL_PAIRS: usize = 500;

static ERRORS: LazyLock<Counter<u64>> = LazyLock::new(|| {
    opentelemetry::global::meter("tokuly")
        .u64_counter("tokuly.client.errors")
        .with_description("Errors the web and the apps reported (attributes platform, kind, release, route)")
        .build()
});

static LABEL_PAIRS: LazyLock<Mutex<HashSet<(String, String)>>> = LazyLock::new(Mutex::default);

/// The release and route to count under: the report's own while this
/// process has named fewer than [`MAX_LABEL_PAIRS`] pairs, `other` after.
fn labels(release: &str, route: &str) -> (String, String) {
    let pair = (or_unknown(release), or_unknown(route));
    let mut seen = LABEL_PAIRS.lock().unwrap_or_else(PoisonError::into_inner);
    if seen.contains(&pair) || seen.len() < MAX_LABEL_PAIRS {
        seen.insert(pair.clone());
        pair
    } else {
        ("other".to_owned(), "other".to_owned())
    }
}

/// Whom an address stands for: whoever has one IPv6 address has the whole
/// /64, and would otherwise fill the operator's tracker from it.
fn subscriber(ip: &str) -> String {
    ip.parse::<IpAddr>().map_or_else(|_| ip.to_owned(), |ip| proxies::subscriber_of(ip).to_string())
}

fn or_unknown(value: &str) -> String {
    if value.is_empty() { "unknown".to_owned() } else { value.to_owned() }
}

/// A report as it is kept, cleaned.
pub(crate) struct Report {
    platform: &'static str,
    kind: &'static str,
    release: String,
    route: String,
    name: String,
    message: String,
    stack: Vec<Frame>,
    /// The system and its version.
    os: Option<(String, Option<String>)>,
    device_class: String,
    fingerprint: String,
}

impl Report {
    fn new(request: &ReportClientErrorRequestView<'_>) -> Self {
        let name = scrub::name(request.name).to_owned();
        let stack = scrub::stack(request.stack);
        Self {
            platform: platform_label(request.platform.as_known().unwrap_or_default()),
            kind: kind_label(request.kind.as_known().unwrap_or_default()),
            release: request.release.to_owned(),
            route: request.route.to_owned(),
            message: scrub::message(request.message),
            os: scrub::system(request.os).map(|(name, version)| (name.to_owned(), version.map(str::to_owned))),
            device_class: request.device_class.to_owned(),
            fingerprint: fingerprint(&name, &stack),
            name,
            stack,
        }
    }

    /// Which program failed: the studio's window runs the web's build.
    fn build(&self) -> &'static str {
        match self.platform {
            "android" | "ios" => self.platform,
            _ => "web",
        }
    }
}

/// What groups the same error across reports: its class and where it was
/// thrown (the first three frames of the stack), not its message.
fn fingerprint(name: &str, stack: &[Frame]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(name.as_bytes());
    for frame in stack.iter().take(3) {
        hasher.update([0]);
        hasher.update(frame.to_string().as_bytes());
    }
    hex::encode(&hasher.finalize()[..6])
}

fn platform_label(platform: ClientPlatform) -> &'static str {
    match platform {
        ClientPlatform::CLIENT_PLATFORM_WEB => "web",
        ClientPlatform::CLIENT_PLATFORM_ANDROID => "android",
        ClientPlatform::CLIENT_PLATFORM_IOS => "ios",
        ClientPlatform::CLIENT_PLATFORM_DESKTOP => "desktop",
        ClientPlatform::CLIENT_PLATFORM_UNSPECIFIED => "unknown",
    }
}

fn kind_label(kind: ClientErrorKind) -> &'static str {
    match kind {
        ClientErrorKind::CLIENT_ERROR_KIND_UNCAUGHT => "uncaught",
        ClientErrorKind::CLIENT_ERROR_KIND_UNHANDLED_REJECTION => "unhandled_rejection",
        ClientErrorKind::CLIENT_ERROR_KIND_RENDER => "render",
        ClientErrorKind::CLIENT_ERROR_KIND_NATIVE_CRASH => "native_crash",
        ClientErrorKind::CLIENT_ERROR_KIND_UNSPECIFIED => "unknown",
    }
}

#[protovalidate_buffa::connect_impl]
impl ClientReportService for Admin {
    async fn report_client_error(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ReportClientErrorRequest>,
    ) -> ServiceResult<ReportClientErrorResponse> {
        handle(async {
            // Who sends it only limits how much they send.
            let sender = match ctx.maybe_user_id()? {
                Some(user_id) => format!("user:{user_id}"),
                None => format!("address:{}", subscriber(&ctx.client().ip)),
            };
            self.core
                .cache
                .rate_limit(limits::CLIENT_ERRORS, sender, REPORTS_PER_HOUR, Duration::from_secs(3600))
                .await?;
            if !self.cfg.client_error_reports {
                return ok(ReportClientErrorResponse::default());
            }
            let report = Report::new(&request);
            let (release, route) = labels(&report.release, &report.route);
            ERRORS.add(
                1,
                &[
                    KeyValue::new("platform", report.platform),
                    KeyValue::new("kind", report.kind),
                    KeyValue::new("release", release),
                    KeyValue::new("route", route),
                ],
            );
            let stack = report.stack.iter().map(ToString::to_string).collect::<Vec<_>>().join("\n");
            let (os, os_version) = report.os.clone().unwrap_or_default();
            tracing::warn!(
                target: "tokuly::client_error",
                platform = report.platform,
                kind = report.kind,
                release = report.release,
                route = report.route,
                os = os,
                os_version = os_version.unwrap_or_default(),
                device_class = report.device_class,
                error = report.name,
                message = %report.message,
                stack = %stack,
                fingerprint = report.fingerprint,
                "client error"
            );
            if let Some(tracker) = &self.error_tracker {
                tracker.send(&report);
            }
            ok(ReportClientErrorResponse::default())
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_fingerprint_groups_by_class_and_place_not_by_message() {
        let stack = "at one (a.js:1:2)\nat two (b.js:3:4)\nat three (c.js:5:6)\nat four (d.js:7:8)";
        let other_tail = "at one (a.js:1:2)\nat two (b.js:3:4)\nat three (c.js:5:6)\nat five (e.js:9:9)";
        let of = |name, stack| fingerprint(name, &scrub::stack(stack));
        assert_eq!(of("TypeError", stack), of("TypeError", other_tail));
        assert_ne!(of("TypeError", stack), of("RangeError", stack));
        assert_eq!(of("TypeError", stack).len(), 12);
    }

    #[test]
    fn every_address_of_one_subscriber_counts_as_one_sender() {
        assert_eq!(subscriber("2001:db8:1:2::1"), subscriber("2001:db8:1:2:ffff::9"));
        assert_ne!(subscriber("2001:db8:1:2::1"), subscriber("2001:db8:1:3::1"));
        assert_ne!(subscriber("203.0.113.7"), subscriber("203.0.113.8"));
        assert_eq!(subscriber(""), "");
    }

    #[test]
    fn the_metric_names_a_bounded_number_of_releases_and_routes() {
        for n in 0..MAX_LABEL_PAIRS + 50 {
            labels("1.0.0", &format!("/bounded-test/{n}"));
        }
        assert_eq!(labels("1.0.0", "/bounded-test/one-more"), ("other".to_owned(), "other".to_owned()));
        // A pair already named keeps its name.
        assert_eq!(labels("1.0.0", "/bounded-test/0"), ("1.0.0".to_owned(), "/bounded-test/0".to_owned()));
        assert_eq!(or_unknown(""), "unknown");
    }
}
