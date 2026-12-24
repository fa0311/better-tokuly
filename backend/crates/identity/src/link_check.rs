//! Verified profile links: a link is marked verified while the page it
//! points to links back to the profile with `rel="me"` (the convention
//! Mastodon and Misskey use), so a visitor can tell that the YouTube
//! channel or blog on a profile is really that person's.
//!
//! The check runs in the background (job [`CheckLinks`]),
//! after links change, when the handle changes (the profile URL moves with
//! it), on request (`RecheckProfileLinks`) and again for every link a week
//! after its last check. At most 20 new links per account and day are
//! checked (more wait for the next day) and at most two pages are fetched
//! from one host at once. Pages are fetched through media's guarded fetcher
//! (`tokuly_core::egress` underneath): public addresses only, every redirect
//! hop checked, at most 512 KiB read, five seconds per page.
//!
//! A page that could not be asked (`FetchError::may_pass`: no answer, a
//! server in trouble, one that asks to wait) says nothing about the link:
//! the mark stays, and the page is looked at again after ten minutes and
//! then after longer and longer waits ([`look_again_in`]). One that still
//! gives no answer [`PATIENCE`] after the first failure loses the mark.
//! What is stored is since when, not how often: a run that is repeated, or
//! asked for in between, neither shortens nor extends the time.
use std::{ops::ControlFlow, time::Duration};

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    host::same_origin,
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, Tick},
    prelude::*,
};
use tokuly_media::link_preview::fetch::{self, FetchError};
use url::Url;

use crate::Identity;

/// What a page may weigh before the rest is ignored.
const MAX_PAGE_BYTES: usize = 512 * 1024;
/// New links checked per account and day; more wait for the next day.
pub const NEW_LINK_CHECKS_PER_DAY: u32 = 20;
/// Pages fetched from one host at once, per process.
pub const PER_HOST_FETCHES: usize = 2;
/// A checked link is checked again after this long.
const RECHECK_AFTER_DAYS: i32 = 7;
/// How long a page may give no answer before its link loses the mark.
pub const PATIENCE: Duration = Duration::from_secs(24 * 3600);
/// The first wait before a page that gave no answer is looked at again.
const FIRST_WAIT: Duration = Duration::from_secs(10 * 60);
/// A host that failed this often in a row, each time within [`HOST_PAUSE`],
/// is left alone for that long.
pub const HOST_FAILURES: u32 = 3;
const HOST_PAUSE: Duration = Duration::from_secs(10 * 60);

/// When to look again at a page that has given no answer `failing_for` long:
/// ten minutes after the first failure, then 40 minutes, 2 h 40 min, 10 h
/// 40 min and a day after it. A longer wait the site asks for is kept, up to the
/// day. `None`: that was the last look.
fn look_again_in(failing_for: Duration, retry_after: Option<Duration>) -> Option<Duration> {
    let left = PATIENCE.checked_sub(failing_for).filter(|left| !left.is_zero())?;
    Some((failing_for * 3).max(FIRST_WAIT).max(retry_after.unwrap_or_default()).min(left))
}

/// What a look at a page came to.
enum Look {
    Answered {
        links_back: bool,
    },
    /// No answer yet, and how long the site asks to be left alone.
    NoAnswer {
        retry_after: Option<Duration>,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LinkCheckJob {
    pub user_id: Uuid,
    /// The look at pages that gave no answer, which waits for its time: a
    /// job of its own, so that it never takes the place of a check at once.
    #[serde(default)]
    pub again: bool,
}

/// Checks the links of one account that are due.
pub(crate) struct CheckLinks;

impl Kind for CheckLinks {
    type Payload = LinkCheckJob;
    const KIND: JobKind = JobKind::worker("identity.profile.links");
    const RETRIES: Retries = Retries { tries: 3, ..Retries::DEFAULT };
    const WAS_ON_THE_BUS: bool = true;

    fn key(job: &LinkCheckJob) -> Option<String> {
        Some(if job.again { format!("{}:again", job.user_id) } else { job.user_id.to_string() })
    }
}

/// Queues the links that were checked a week ago, those that were left for
/// another day and those whose next look was missed, every six hours.
pub(crate) struct Recheck;

impl Kind for Recheck {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("identity.profile.recheck");
}

/// The `href`s of the `<a>` and `<link>` elements of `html` whose `rel`
/// contains `me` (any case), resolved against `base`. The whole page is read
/// as a browser tokenizes it ([`tokuly_core::html`]), template contents left out.
pub fn rel_me_targets(html: &str, base: &Url) -> Vec<Url> {
    let mut targets = Vec::new();
    tokuly_core::html::scan(html, "a[href], link[href]", None, |tag| {
        let rel_me =
            tag.attr("rel").is_some_and(|rel| rel.split_ascii_whitespace().any(|t| t.eq_ignore_ascii_case("me")));
        if rel_me && let Some(url) = tag.attr("href").and_then(|href| base.join(href.trim()).ok()) {
            targets.push(url);
        }
        ControlFlow::Continue(())
    });
    targets
}

/// Whether `target` is the profile of `handle` on this server
/// (`<public url>/u/<handle>` or `/@<handle>`, any case, with or without a
/// trailing slash, query or fragment).
pub fn is_profile_url(target: &Url, public_url: &str, handle: &str) -> bool {
    let Ok(ours) = Url::parse(public_url) else { return false };
    if !same_origin(target, &ours) {
        return false;
    }
    let base = ours.path().trim_end_matches('/');
    let path = target.path().trim_end_matches('/');
    let Some(rest) = path.strip_prefix(base) else { return false };
    let rest = rest.to_ascii_lowercase();
    let handle = handle.to_ascii_lowercase();
    rest == format!("/u/{handle}") || rest == format!("/@{handle}")
}

impl Identity {
    /// Checks the links of one account that are due: never checked, or last
    /// checked a week ago, or without an answer and to be looked at again.
    /// Each answer is stored at once. Repeating the job is harmless.
    pub async fn check_profile_links(&self, user_id: Uuid) -> AppResult<usize> {
        let Some(user) = crate::users::find_by_id(&self.core, user_id).await?.filter(|u| u.is_active()) else {
            return Ok(0);
        };
        let due: Vec<(Uuid, String, bool, Option<DateTime<Utc>>)> = sqlx::query_as(
            "SELECT id, url, checked_at IS NULL, failing_since FROM profile_links
             WHERE user_id = $1 AND (checked_at IS NULL OR checked_at < now() - make_interval(days => $2)
                                     OR look_again_at <= now())
             ORDER BY position",
        )
        .bind(user_id)
        .bind(RECHECK_AFTER_DAYS)
        .fetch_all(&self.core.db)
        .await?;
        let policy = self.link_policy();
        let client =
            fetch::guarded_client(policy, "TokulyBot/1.0 (+profile link check)").map_err(AppError::internal)?;
        let mut checked = 0;
        for (link_id, url, new, failing_since) in &due {
            // Saving links again and again must not make the server fetch
            // pages without end: new links get a daily budget per account;
            // the rest wait for the sweep (the next day).
            if *new
                && self
                    .core
                    .cache
                    .rate_limit(
                        &format!("link-check-new:{user_id}"),
                        NEW_LINK_CHECKS_PER_DAY,
                        Duration::from_secs(24 * 3600),
                    )
                    .await
                    .is_err()
            {
                tracing::debug!(%user_id, "daily budget of new link checks used up");
                break;
            }
            let now = Utc::now();
            let failing_for = failing_since.and_then(|since| (now - since).to_std().ok()).unwrap_or_default();
            let look = match Url::parse(url) {
                Ok(url) => self.look_at_page(&client, url, &user.handle, failing_for >= PATIENCE).await?,
                Err(_) => Look::Answered { links_back: false },
            };
            let again = match look {
                Look::Answered { .. } => None,
                Look::NoAnswer { retry_after } => look_again_in(failing_for, retry_after),
            };
            // Only the link as it still is: an edit in between starts over.
            if let Some(wait) = again {
                sqlx::query(
                    "UPDATE profile_links SET checked_at = now(), failing_since = COALESCE(failing_since, $3),
                         look_again_at = $4
                     WHERE id = $1 AND url = $2",
                )
                .bind(link_id)
                .bind(url)
                .bind(now)
                .bind(now + wait)
                .execute(&self.core.db)
                .await?;
            } else {
                sqlx::query(
                    "UPDATE profile_links SET checked_at = now(), failing_since = NULL, look_again_at = NULL,
                         verified_at = CASE WHEN $3 THEN COALESCE(verified_at, now()) END
                     WHERE id = $1 AND url = $2",
                )
                .bind(link_id)
                .bind(url)
                .bind(matches!(look, Look::Answered { links_back: true }))
                .execute(&self.core.db)
                .await?;
            }
            checked += 1;
        }
        self.queue_next_look(user_id).await?;
        Ok(checked)
    }

    /// Looks at the page of a link. `last`: the mark hangs on this look, so the
    /// page itself is asked, also when its host is being left alone.
    async fn look_at_page(&self, client: &reqwest::Client, url: Url, handle: &str, last: bool) -> AppResult<Look> {
        let host = format!(
            "{}:{}",
            url.host_str().unwrap_or_default().to_ascii_lowercase(),
            url.port_or_known_default().unwrap_or_default()
        );
        // Few requests at a time to any one site, whoever's links point there.
        let _slot = self.link_host_slot(&host).await;
        // And few in all while it is down. Counted without a lock: a failure that is lost
        // to another at the same moment costs one more request.
        let failures_key = format!("link-check-failing:{host}");
        let failures = self.core.cache.get_json::<u32>(&failures_key).await?.unwrap_or_default();
        if failures >= HOST_FAILURES && !last {
            return Ok(Look::NoAnswer { retry_after: None });
        }
        let policy = self.link_policy();
        let look =
            match fetch::fetch_limited(client, policy, url, "text/html,application/xhtml+xml", MAX_PAGE_BYTES).await {
                Ok(page) => {
                    let html = String::from_utf8_lossy(&page.body);
                    let links_back = rel_me_targets(&html, &page.url)
                        .iter()
                        .any(|target| is_profile_url(target, self.core.cfg.public_url(), handle));
                    Look::Answered { links_back }
                }
                Err(error) => {
                    tracing::debug!(%error, "profile link not fetched");
                    match error {
                        FetchError::Status { retry_after, .. } if error.may_pass() => Look::NoAnswer { retry_after },
                        _ if error.may_pass() => Look::NoAnswer { retry_after: None },
                        _ => Look::Answered { links_back: false },
                    }
                }
            };
        match look {
            Look::NoAnswer { .. } => {
                self.core.cache.set_json(&failures_key, &failures.saturating_add(1), Some(HOST_PAUSE)).await?;
            }
            Look::Answered { .. } if failures > 0 => self.core.cache.del(&failures_key).await?,
            Look::Answered { .. } => {}
        }
        Ok(look)
    }

    /// Queues the account's next look at pages that gave no answer.
    async fn queue_next_look(&self, user_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let next: Option<DateTime<Utc>> =
            sqlx::query_scalar("SELECT min(look_again_at) FROM profile_links WHERE user_id = $1")
                .bind(user_id)
                .fetch_one(&mut *tx)
                .await?;
        if next.is_some() {
            let job = LinkCheckJob { user_id, again: true };
            jobs::enqueue(&mut tx, CheckLinks, &job, EnqueueOptions { run_at: next }).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// Every link is to be checked again: on request, or because the handle
    /// changed and with it the profile URL they must link back to.
    pub(crate) async fn check_links_again(&self, tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
        sqlx::query("UPDATE profile_links SET checked_at = NULL WHERE user_id = $1")
            .bind(user_id)
            .execute(&mut **tx)
            .await?;
        jobs::enqueue(tx, CheckLinks, &LinkCheckJob { user_id, again: false }, EnqueueOptions::default()).await
    }

    /// Queues the check of accounts whose links are due: the weekly recheck,
    /// and links that waited for the next day's budget.
    pub async fn sweep_profile_links(&self) -> AppResult<usize> {
        let mut tx = self.core.db.begin().await?;
        let due: Vec<Uuid> = sqlx::query_scalar(
            "SELECT DISTINCT user_id FROM profile_links
             WHERE checked_at IS NULL OR checked_at < now() - make_interval(days => $1)
                OR look_again_at <= now()
             LIMIT 500",
        )
        .bind(RECHECK_AFTER_DAYS)
        .fetch_all(&mut *tx)
        .await?;
        let checks: Vec<LinkCheckJob> = due.into_iter().map(|user_id| LinkCheckJob { user_id, again: false }).collect();
        jobs::enqueue_all(&mut tx, CheckLinks, &checks, EnqueueOptions::default()).await?;
        tx.commit().await?;
        Ok(checks.len())
    }

    /// A slot for fetching from `host`: at most [`PER_HOST_FETCHES`] at once
    /// in this process (each worker process keeps its own count).
    async fn link_host_slot(&self, host: &str) -> Option<tokio::sync::OwnedSemaphorePermit> {
        let semaphore = {
            let mut hosts = self.link_hosts.lock();
            // Idle hosts are dropped now and then, so the map stays small.
            if hosts.len() > 1024 {
                hosts.retain(|_, s| s.available_permits() < PER_HOST_FETCHES);
            }
            hosts
                .entry(host.to_ascii_lowercase())
                .or_insert_with(|| std::sync::Arc::new(tokio::sync::Semaphore::new(PER_HOST_FETCHES)))
                .clone()
        };
        semaphore.acquire_owned().await.ok()
    }

    fn link_policy(&self) -> tokuly_core::egress::Policy {
        tokuly_core::egress::Policy { allow_loopback: self.cfg.profile_links_allow_loopback }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_page_without_an_answer_is_looked_at_a_few_times_in_a_day() {
        let minutes = |minutes: u64| Duration::from_secs(minutes * 60);
        let (mut failing_for, mut looks) = (Duration::ZERO, Vec::new());
        while let Some(wait) = look_again_in(failing_for, None) {
            failing_for += wait;
            looks.push(failing_for);
        }
        assert_eq!(looks, [10, 40, 160, 640, 1440].map(minutes));
        assert_eq!(look_again_in(Duration::ZERO, Some(minutes(60))), Some(minutes(60)), "as the site asks");
        assert_eq!(look_again_in(Duration::ZERO, Some(minutes(1))), Some(FIRST_WAIT), "not sooner");
        assert_eq!(look_again_in(minutes(1430), Some(Duration::MAX)), Some(minutes(10)), "within the day");
    }

    #[test]
    fn finds_rel_me_links_in_anchors_and_link_elements() {
        let base = Url::parse("https://blog.example.com/about/").unwrap();
        let html = r#"<html><head><LINK REL="me authn" href="https://tokuly.app/u/Yui"></head>
            <body><a href='/other' rel=nofollow>x</a><a rel="noopener me" href="https://tokuly.app/@yui?ref=1">me</a>
            <a href="https://tokuly.app/u/someone">not me</a></body></html>"#;
        let targets: Vec<String> = rel_me_targets(html, &base).into_iter().map(|u| u.to_string()).collect();
        assert_eq!(targets, ["https://tokuly.app/u/Yui", "https://tokuly.app/@yui?ref=1"]);
    }

    #[test]
    fn hostile_pages_yield_only_real_rel_me_links() {
        let base = Url::parse("https://blog.example.com/").unwrap();
        let html = r#"<!-- <a rel="me" href="https://tokuly.app/u/comment"> -->
            <script>document.write('<a rel="me" href="https://tokuly.app/u/script">')</script>
            <textarea><a rel=me href="https://tokuly.app/u/textarea"></textarea>
            <a rel="meme" href="https://tokuly.app/u/meme">x</a>
            <a rel="ME" href="https://tokuly.app/u/a?x=1&amp;y=2&hellip;">ok</a>
            <a rel="me" href="https://tokuly.app/u/unterminated"#;
        let targets: Vec<String> = rel_me_targets(html, &base).into_iter().map(|u| u.to_string()).collect();
        assert_eq!(targets, ["https://tokuly.app/u/a?x=1&y=2%E2%80%A6"]);
        // Inert template contents are no back-link.
        let templated = r#"<template><a rel="me" href="https://tokuly.app/u/inert"></a></template>"#;
        assert!(rel_me_targets(templated, &base).is_empty());
        // A large profile page (GitHub's: the links come after 100 KB) is read
        // whole, and hostile nesting stays linear.
        let github =
            format!("{}<a rel=\"nofollow me\" href=\"https://tokuly.app/@yui\">", "<div><span>x</span>".repeat(10_000));
        assert!(github.len() > 150_000);
        assert_eq!(rel_me_targets(&github, &base).len(), 1);
        let garbage = "<div>".repeat(512 * 1024 / 5) + "<a rel=me href=https://tokuly.app/u/late>";
        let started = std::time::Instant::now();
        assert_eq!(rel_me_targets(&garbage, &base).len(), 1);
        assert!(started.elapsed() < std::time::Duration::from_secs(5), "{:?}", started.elapsed());
    }

    #[test]
    fn only_this_servers_profile_of_this_handle_counts() {
        let public = "https://tokuly.app";
        let ok = |u: &str| is_profile_url(&Url::parse(u).unwrap(), public, "yui");
        assert!(ok("https://tokuly.app/u/yui"));
        assert!(ok("https://TOKULY.app/u/YUI/"));
        assert!(ok("https://tokuly.app/@yui#top"));
        assert!(!ok("https://tokuly.app/u/yuiko"));
        assert!(!ok("http://tokuly.app/u/yui"));
        assert!(!ok("https://evil.example/u/yui"));
        assert!(!ok("https://tokuly.app.evil.example/u/yui"));
        let prefixed = Url::parse("https://example.com/app/u/yui").unwrap();
        let japanese = Url::parse("https://とくりー.ゆき.com./@yui").unwrap();
        assert!(is_profile_url(&japanese, "https://xn--y8j6b9ett.xn--w8j2f.com", "yui"));
        assert!(!is_profile_url(&japanese, "https://ゆき.com", "yui"));
        assert!(is_profile_url(&prefixed, "https://example.com/app/", "yui"));
    }
}
