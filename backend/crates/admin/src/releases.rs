//! Whether a newer Tokuly has been released, for the operations dashboard.
//!
//! Once a day a worker reads the public list of releases
//! (`TOKULY_ADMIN_RELEASES_URL`) and keeps the newest stable one and the
//! newest that fixes a vulnerability. The comparison with the running
//! version happens here: the request is a plain GET without a version, an
//! address or a number in it. A server nobody reaches from outside does not
//! ask at all.
use std::time::Duration;

use chrono::{DateTime, Utc};
use semver::Version;
use serde::{Deserialize, Serialize};
use sqlx::types::Json;
use tokuly_core::{config::is_public_address, egress, outbound, prelude::*};
use tokuly_proto::admin::ServerRelease;
use uuid::Uuid;

use crate::{Admin, notices};

const TIMEOUT: Duration = Duration::from_secs(20);

/// The newest page is enough, at the most the API gives: release candidates
/// are listed too and must not push the last stable release off it.
const PER_PAGE: &str = "100";
const MAX_BODY_BYTES: usize = 8 * 1024 * 1024;

/// How the notes of a release that fixes a vulnerability begin
/// (`docs/agents/release.md`, "The tag").
const SECURITY_MARK: &str = "security:";

/// One release as GitHub's API lists it; only what is used here.
#[derive(Debug, Deserialize)]
struct Listed {
    tag_name: String,
    html_url: String,
    #[serde(default)]
    draft: bool,
    #[serde(default)]
    prerelease: bool,
    #[serde(default)]
    body: Option<String>,
    #[serde(default)]
    published_at: Option<DateTime<Utc>>,
}

/// A stable release as it is remembered.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct Release {
    version: Version,
    notes_url: String,
    published_at: Option<DateTime<Utc>>,
}

/// The newest stable release and the newest security release among them.
#[derive(Debug, Default, PartialEq)]
struct Newest {
    stable: Option<Release>,
    security: Option<Release>,
}

/// `v1.2.3` or `1.2.3`; `None` for a build without a release (`edge`).
fn parse_version(text: &str) -> Option<Version> {
    let text = text.trim();
    Version::parse(text.strip_prefix('v').unwrap_or(text)).ok()
}

fn newest_of(body: &[u8]) -> Result<Newest, serde_json::Error> {
    let mut newest = Newest::default();
    for listed in serde_json::from_slice::<Vec<Listed>>(body)? {
        let Some(version) = parse_version(&listed.tag_name) else { continue };
        // The link is shown to an admin: nothing but a web page.
        if listed.draft || listed.prerelease || !version.pre.is_empty() || !listed.html_url.starts_with("https://") {
            continue;
        }
        let notes = listed.body.unwrap_or_default();
        let security = notes
            .trim_start()
            .get(..SECURITY_MARK.len())
            .is_some_and(|start| start.eq_ignore_ascii_case(SECURITY_MARK));
        let release = Release { version, notes_url: listed.html_url, published_at: listed.published_at };
        let beats = |held: &Option<Release>| held.as_ref().is_none_or(|held| release.version > held.version);
        if security && beats(&newest.security) {
            newest.security = Some(release.clone());
        }
        if beats(&newest.stable) {
            newest.stable = Some(release);
        }
    }
    Ok(newest)
}

impl Admin {
    /// The newest stable release when it is newer than what runs here.
    /// `None` too when this build does not know its version.
    pub(crate) async fn newer_release(&self) -> AppResult<Option<ServerRelease>> {
        let Some(running) = parse_version(&self.cfg.running_version) else { return Ok(None) };
        if self.cfg.releases_url.trim().is_empty() {
            return Ok(None);
        }
        let row: Option<(Option<Json<Release>>, Option<Json<Release>>)> =
            sqlx::query_as("SELECT newest, newest_security FROM admin_releases").fetch_optional(&self.core.db).await?;
        let Some((Some(Json(newest)), security)) = row else { return Ok(None) };
        Ok((newest.version > running).then(|| ServerRelease {
            version: newest.version.to_string(),
            notes_url: newest.notes_url,
            published_at: opt_ts(newest.published_at),
            security: security.is_some_and(|Json(release)| release.version > running),
            ..Default::default()
        }))
    }

    /// Looks for releases when the last look is a day old. `false`: nothing
    /// was due, or this server does not look.
    pub(crate) async fn check_releases_if_due(&self) -> AppResult<bool> {
        let url = self.cfg.releases_url.trim();
        if url.is_empty() || !is_public_address(self.core.cfg.public_url()) {
            return Ok(false);
        }
        // Taken before asking, so one worker asks and a failure waits for tomorrow too.
        let due = sqlx::query(
            "INSERT INTO admin_releases (checked_at) VALUES (now())
             ON CONFLICT (only_row) DO UPDATE SET checked_at = now()
             WHERE admin_releases.checked_at <= now() - interval '1 day'",
        )
        .execute(&self.core.db)
        .await?
        .rows_affected()
            > 0;
        if !due {
            return Ok(false);
        }
        self.record_releases(&fetch(url).await.map_err(AppError::internal)?).await?;
        Ok(true)
    }

    /// Remembers what a list of releases says and tells every admin, once
    /// per release, of a security release newer than what runs here. Public
    /// for the tests, which have their own list.
    pub async fn record_releases(&self, body: &[u8]) -> AppResult<()> {
        let newest = newest_of(body)?;
        let mut tx = self.core.db.begin().await?;
        // A security release that has left the list's first page is still one.
        sqlx::query(
            "INSERT INTO admin_releases (newest, newest_security) VALUES ($1, $2)
             ON CONFLICT (only_row) DO UPDATE SET
                newest = coalesce(EXCLUDED.newest, admin_releases.newest),
                newest_security = coalesce(EXCLUDED.newest_security, admin_releases.newest_security)",
        )
        .bind(newest.stable.map(Json))
        .bind(newest.security.clone().map(Json))
        .execute(&mut *tx)
        .await?;
        if let (Some(release), Some(running)) = (newest.security, parse_version(&self.cfg.running_version))
            && release.version > running
        {
            let version = release.version.to_string();
            let untold = sqlx::query(
                "UPDATE admin_releases SET notified_version = $1 WHERE notified_version IS DISTINCT FROM $1",
            )
            .bind(&version)
            .execute(&mut *tx)
            .await?
            .rows_affected()
                > 0;
            if untold {
                let admins: Vec<Uuid> = sqlx::query_scalar(
                    "SELECT id FROM users WHERE 'admin' = ANY(roles) AND deleted_at IS NULL AND banned_at IS NULL",
                )
                .fetch_all(&mut *tx)
                .await?;
                for admin in admins {
                    outbound::notify(&mut *tx, &notices::security_release(admin, &version)).await?;
                }
            }
        }
        tx.commit().await?;
        Ok(())
    }
}

/// The list of releases, asked for the way any visitor would.
async fn fetch(url: &str) -> anyhow::Result<Vec<u8>> {
    let policy = egress::Policy::default();
    let url = url::Url::parse(url)?;
    egress::check_url(&url, policy).map_err(|refusal| anyhow::anyhow!("{refusal:?}"))?;
    let client = egress::client_builder(Some(policy), TIMEOUT).build()?;
    let mut response = client
        .get(url)
        .query(&[("per_page", PER_PAGE)])
        // GitHub answers no request without one; it names no version.
        .header("user-agent", "Tokuly")
        .header("accept", "application/vnd.github+json")
        .send()
        .await?;
    egress::check_peer(&response, policy).map_err(|refusal| anyhow::anyhow!("{refusal:?}"))?;
    anyhow::ensure!(response.status().is_success(), "the list of releases answered {}", response.status());
    Ok(egress::read_capped(&mut response, MAX_BODY_BYTES).await?.to_vec())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_newest_stable_and_security_releases_are_found() {
        let body = br#"[
          {"tag_name":"v2.0.0-rc.1","html_url":"https://example.com/2rc","prerelease":true,"body":"Security: no"},
          {"tag_name":"v3.0.0","html_url":"https://example.com/3","draft":true},
          {"tag_name":"v1.9.0","html_url":"https://example.com/1.9","body":"Maps","published_at":"2026-01-02T03:00:00Z"},
          {"tag_name":"v1.10.0","html_url":"https://example.com/1.10","body":null},
          {"tag_name":"v1.8.1","html_url":"https://example.com/1.8.1","body":"Security: a fix\n\nMore"},
          {"tag_name":"v9.0.0","html_url":"javascript:alert(1)","body":"x"},
          {"tag_name":"nightly","html_url":"https://example.com/n"}
        ]"#;
        let newest = newest_of(body).unwrap();
        assert_eq!(newest.stable.unwrap().version, Version::new(1, 10, 0));
        assert_eq!(newest.security.unwrap().version, Version::new(1, 8, 1));
        assert_eq!(newest_of(b"[]").unwrap(), Newest::default());
        assert!(newest_of(b"<html>").is_err());
    }

    #[test]
    fn a_build_without_a_release_has_no_version() {
        assert_eq!(parse_version("v0.3.0"), Some(Version::new(0, 3, 0)));
        assert!(parse_version("0.3.0-rc.10").unwrap() < Version::new(0, 3, 0));
        assert_eq!(parse_version("edge"), None);
        assert_eq!(parse_version(""), None);
    }
}
