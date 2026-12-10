//! `ClientReportService`: errors of the web and the apps, for the operator.
//!
//! A report becomes one count of `tokuly.client.errors` and one log line
//! (`client error`); nothing is stored. It names no account: the caller is
//! only used to limit how many reports one account or address may send.
//! The message is cleaned again here ([`scrub`]), whatever the client did.
use std::{
    collections::HashSet,
    sync::{LazyLock, Mutex, PoisonError},
    time::Duration,
};

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use opentelemetry::{KeyValue, metrics::Counter};
use sha2::{Digest as _, Sha256};
use tokuly_core::prelude::*;
use tokuly_proto::admin::*;

use crate::Admin;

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

fn or_unknown(value: &str) -> String {
    if value.is_empty() { "unknown".to_owned() } else { value.to_owned() }
}

/// `text` without what could name a person or a place: words with an `@`
/// (addresses, handles), web addresses, quoted text and every run of
/// digits. What is left says what kind of error it was.
pub(crate) fn scrub(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut quote: Option<char> = None;
    for word in text.split_inclusive(char::is_whitespace) {
        let (body, space) = word.split_at(word.trim_end().len());
        if quote.is_none() && (body.contains('@') || body.contains("://")) {
            out.push_str("<redacted>");
        } else {
            let mut digits = false;
            for c in body.chars() {
                match quote {
                    Some(open) => {
                        if c == open {
                            quote = None;
                            out.push(c);
                        }
                    }
                    None if matches!(c, '"' | '\'' | '`' | '「') => {
                        quote = Some(if c == '「' { '」' } else { c });
                        out.push(c);
                        out.push('…');
                        digits = false;
                    }
                    None if c.is_ascii_digit() => {
                        if !digits {
                            out.push('0');
                        }
                        digits = true;
                    }
                    None => {
                        out.push(c);
                        digits = false;
                    }
                }
            }
        }
        if quote.is_none() {
            out.push_str(space);
        }
    }
    out
}

/// The frames of a stack: function names and positions in the program's own
/// files. Lines that are not frames go (the first line of a stack repeats
/// the message), and so do the origin and the query of each file's address.
pub(crate) fn scrub_stack(stack: &str) -> String {
    stack.lines().map(str::trim).filter(|line| is_frame(line)).take(40).map(frame).collect::<Vec<_>>().join("\n")
}

/// `at name (file:1:2)` (V8, Hermes) or `name@file:1:2` (Firefox, Safari).
fn is_frame(line: &str) -> bool {
    line.starts_with("at ")
        || (line.contains('@') && !line.contains(char::is_whitespace) && line.ends_with(|c: char| c.is_ascii_digit()))
}

/// How many bytes at the end of `text` are `:line` or `:line:column`.
fn position_len(text: &str) -> usize {
    let mut kept = text;
    loop {
        let digits = kept.trim_end_matches(|c: char| c.is_ascii_digit());
        match digits.strip_suffix(':') {
            Some(before) if digits.len() < kept.len() => kept = before,
            _ => break,
        }
    }
    text.len() - kept.len()
}

fn frame(line: &str) -> String {
    let mut out = String::with_capacity(line.len());
    let mut rest = line;
    while let Some(at) = rest.find("://") {
        // The scheme before it, then the host after it.
        let scheme = rest[..at]
            .char_indices()
            .rev()
            .find(|(_, c)| !(c.is_ascii_alphanumeric() || matches!(c, '+' | '-' | '.')))
            .map_or(0, |(i, c)| i + c.len_utf8());
        out.push_str(&rest[..scheme]);
        let after = &rest[at + 3..];
        let end = after.find(|c: char| c.is_whitespace() || c == ')').unwrap_or(after.len());
        let address = &after[..end];
        let path = address.find('/').map_or("", |slash| &address[slash..]);
        // `:line:column` at the end survives a query being cut.
        let position = &path[path.len() - position_len(path)..];
        let file = &path[..path.len() - position.len()];
        out.push_str(file.split(['?', '#']).next().unwrap_or(file));
        out.push_str(position);
        rest = &after[end..];
    }
    out.push_str(rest);
    out
}

/// What groups the same error across reports: its class and where it was
/// thrown (the first three frames of the stack), not its message.
pub(crate) fn fingerprint(name: &str, stack: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(name.as_bytes());
    for line in stack.lines().map(str::trim).filter(|line| !line.is_empty()).take(3) {
        hasher.update([0]);
        hasher.update(line.as_bytes());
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
                Some(user_id) => format!("client-errors:user:{user_id}"),
                None => format!("client-errors:address:{}", ctx.client().ip),
            };
            self.core.cache.rate_limit(&sender, REPORTS_PER_HOUR, Duration::from_secs(3600)).await?;
            if !self.cfg.client_error_reports {
                return ok(ReportClientErrorResponse::default());
            }
            let platform = platform_label(request.platform.as_known().unwrap_or_default());
            let kind = kind_label(request.kind.as_known().unwrap_or_default());
            let (release, route) = labels(request.release, request.route);
            let stack = scrub_stack(request.stack);
            ERRORS.add(
                1,
                &[
                    KeyValue::new("platform", platform),
                    KeyValue::new("kind", kind),
                    KeyValue::new("release", release),
                    KeyValue::new("route", route),
                ],
            );
            tracing::warn!(
                target: "tokuly::client_error",
                platform,
                kind,
                release = request.release,
                route = request.route,
                os = %scrub(request.os),
                device_class = request.device_class,
                error = %scrub(request.name),
                message = %scrub(request.message),
                stack = %stack,
                fingerprint = %fingerprint(request.name, &stack),
                "client error"
            );
            ok(ReportClientErrorResponse::default())
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scrubbing_takes_out_what_could_name_someone() {
        assert_eq!(
            scrub("Cannot read properties of undefined (reading 'displayName')"),
            "Cannot read properties of undefined (reading '…')"
        );
        assert_eq!(
            scrub("failed for hana@example.org at https://tokuly.example/u/hana?x=1 ok"),
            "failed for <redacted> at <redacted> ok"
        );
        assert_eq!(scrub("user 0190a7c2-33aa at 35.6812, 139.7671"), "user 0a0c0-0aa at 0.0, 0.0");
        assert_eq!(scrub("「ひみつの はなし」 was too long"), "「…」 was too long");
        assert_eq!(scrub("@hana said hi"), "<redacted> said hi");
    }

    #[test]
    fn a_stack_keeps_its_frames_and_loses_origins_and_queries() {
        let stack = "TypeError: hana@example.org is not a function\n    at render (https://tokuly.example/assets/index-0a1b.js?v=3:12:3401)\n    at async load (app:///main.jsbundle:1:99)\nshow@https://tokuly.example/assets/a.js:4:5\n  note: something";
        assert_eq!(
            scrub_stack(stack),
            "at render (/assets/index-0a1b.js:12:3401)\nat async load (/main.jsbundle:1:99)\nshow@/assets/a.js:4:5"
        );
        assert_eq!(scrub_stack("no frames here"), "");
    }

    #[test]
    fn the_fingerprint_groups_by_class_and_place_not_by_message() {
        let stack = "at one (a.js:1:2)\nat two (b.js:3:4)\nat three (c.js:5:6)\nat four (d.js:7:8)";
        let other_tail = "at one (a.js:1:2)\nat two (b.js:3:4)\nat three (c.js:5:6)\nat five (e.js:9:9)";
        assert_eq!(fingerprint("TypeError", stack), fingerprint("TypeError", other_tail));
        assert_ne!(fingerprint("TypeError", stack), fingerprint("RangeError", stack));
        assert_eq!(fingerprint("TypeError", stack).len(), 12);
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
