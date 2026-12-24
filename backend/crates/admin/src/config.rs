//! Admin-specific settings.
use clap::Args;

#[derive(Debug, Clone, Args)]
pub struct AdminConfig {
    /// E-mail address of the account that runs this deployment. The account
    /// holding it is given the `admin` role once that address is verified
    /// (at startup, or the moment it is), and only once per deployment and
    /// address: whoever holds the address later is not promoted. A handle is
    /// not accepted (whoever signed up first would hold it). Empty: nobody is
    /// promoted automatically.
    #[arg(long, env = "TOKULY_ADMIN_USER", default_value = "")]
    pub bootstrap_admin: String,

    /// IANA time zone whose midnight starts "today" in the server stats
    /// (new accounts today, daily active users).
    #[arg(long, env = "TOKULY_ADMIN_STATS_TIME_ZONE", default_value = "Asia/Tokyo")]
    pub stats_time_zone: String,

    /// An announcement broadcast notifies accounts with a signed-in device
    /// that was active within this many days.
    #[arg(long, env = "TOKULY_ANNOUNCEMENT_NOTIFY_ACTIVE_DAYS", default_value_t = 30)]
    pub announcement_notify_active_days: i32,

    /// Users notified per transaction during an announcement broadcast.
    #[arg(long, env = "TOKULY_ANNOUNCEMENT_NOTIFY_CHUNK", default_value_t = 100)]
    pub announcement_notify_chunk: i64,

    /// Suspensions, bans, warnings and takedowns one moderator may issue per
    /// hour. Admins are not limited. Guards against a compromised or runaway
    /// moderator account.
    #[arg(long, env = "TOKULY_MODERATOR_SANCTIONS_PER_HOUR", default_value_t = 120)]
    pub moderator_sanctions_per_hour: u32,

    /// Authors of anonymous posts one staff member (admins included) may be
    /// shown per hour, counted once per case. Guards the anonymity of every
    /// such post against a compromised or curious staff account.
    #[arg(long, env = "TOKULY_MODERATOR_REVEALS_PER_HOUR", default_value_t = 30)]
    pub moderator_reveals_per_hour: u32,

    /// Days the uploads of reported content stay held for a case after it
    /// is resolved (see `evidence.rs`).
    #[arg(long, env = "TOKULY_MODERATION_EVIDENCE_DAYS", default_value_t = 90)]
    pub moderation_evidence_days: i32,

    /// Days a person has to appeal against a decision (a removal, a warning, a
    /// suspension, a withheld upload). What a removal took is kept that long,
    /// and until an appeal is answered, so that it can be given back.
    #[arg(long, env = "TOKULY_MODERATION_APPEAL_DAYS", default_value_t = 30)]
    pub moderation_appeal_days: i32,

    /// Minutes between two measurements of what the object store holds, by
    /// kind (the dashboard's storage numbers and the `tokuly.storage.*`
    /// metrics). A measurement lists every object, a thousand per request.
    /// 0 turns it off.
    #[arg(long, env = "TOKULY_ADMIN_STORAGE_USAGE_INTERVAL_MINUTES", default_value_t = 60)]
    pub storage_usage_interval_minutes: u32,

    /// Address of the monitoring stack's Alertmanager, inside the deployment
    /// (the Compose stack: `http://alertmanager:9093`). The staff console's
    /// dashboard then lists the alerts that fire. Empty: it shows none.
    #[arg(long, env = "TOKULY_ADMIN_ALERTMANAGER_URL", value_parser = tokuly_core::host::setting, default_value = "")]
    pub alertmanager_url: String,

    /// Whether the errors the web and the apps report about themselves are
    /// kept: counted in the `tokuly.client.errors` metric and written to the
    /// log, without an account, a text or a position. Off, the reports are
    /// dropped. A person can also turn the reporting off on their device.
    #[arg(long, env = "TOKULY_ADMIN_CLIENT_ERROR_REPORTS", action = clap::ArgAction::Set, default_value_t = true)]
    pub client_error_reports: bool,

    /// DSN of the operator's own error tracker, one that takes Sentry's
    /// protocol: GlitchTip or Sentry, self-hosted or not
    /// (`https://<key>@<host>/<project>`). The errors the web and the apps
    /// report then go there too, from this server, cleaned: never an account,
    /// a text, a position or a person's address. Empty: nothing is sent
    /// anywhere.
    #[arg(long, env = "TOKULY_ADMIN_ERROR_TRACKER_DSN", hide_env_values = true, default_value = "")]
    pub error_tracker_dsn: String,

    /// Where the published Tokuly releases are listed (GitHub's API format).
    /// Once a day a worker reads it, and the staff console says when a newer
    /// version is out; admins are notified of a security release. The request
    /// says nothing about this server. Not asked while the public address is
    /// one only this machine or network reaches. Empty: never asked.
    #[arg(
        long,
        env = "TOKULY_ADMIN_RELEASES_URL",
        value_parser = tokuly_core::host::setting,
        default_value = "https://api.github.com/repos/fa0311/better-tokuly/releases"
    )]
    pub releases_url: String,

    /// The release that runs here, compared with the published ones. The
    /// Compose stack passes `TOKULY_VERSION`; a build that is no release
    /// (`edge`) is shown and never compared.
    #[arg(long, env = "TOKULY_ADMIN_RUNNING_VERSION", default_value = "")]
    pub running_version: String,
}

impl Default for AdminConfig {
    fn default() -> Self {
        Self {
            bootstrap_admin: String::new(),
            stats_time_zone: "Asia/Tokyo".to_owned(),
            announcement_notify_active_days: 30,
            announcement_notify_chunk: 100,
            moderator_sanctions_per_hour: 120,
            moderator_reveals_per_hour: 30,
            moderation_evidence_days: 90,
            moderation_appeal_days: 30,
            storage_usage_interval_minutes: 60,
            alertmanager_url: String::new(),
            client_error_reports: true,
            error_tracker_dsn: String::new(),
            releases_url: "https://api.github.com/repos/fa0311/better-tokuly/releases".to_owned(),
            running_version: String::new(),
        }
    }
}

impl AdminConfig {
    pub fn validate(&self) -> anyhow::Result<()> {
        anyhow::ensure!(
            self.stats_time_zone.parse::<chrono_tz::Tz>().is_ok(),
            "TOKULY_ADMIN_STATS_TIME_ZONE is not an IANA time zone: {}",
            self.stats_time_zone
        );
        anyhow::ensure!(
            self.announcement_notify_active_days >= 1,
            "TOKULY_ANNOUNCEMENT_NOTIFY_ACTIVE_DAYS must be at least 1"
        );
        anyhow::ensure!(
            (1..=5000).contains(&self.announcement_notify_chunk),
            "TOKULY_ANNOUNCEMENT_NOTIFY_CHUNK must be between 1 and 5000"
        );
        anyhow::ensure!(self.moderation_evidence_days >= 1, "TOKULY_MODERATION_EVIDENCE_DAYS must be at least 1");
        anyhow::ensure!(
            (1..=365).contains(&self.moderation_appeal_days),
            "TOKULY_MODERATION_APPEAL_DAYS must be between 1 and 365"
        );
        if !self.alertmanager_url.trim().is_empty() {
            let url = url::Url::parse(self.alertmanager_url.trim())
                .map_err(|e| anyhow::anyhow!("TOKULY_ADMIN_ALERTMANAGER_URL is not a URL: {e}"))?;
            anyhow::ensure!(
                matches!(url.scheme(), "http" | "https") && url.host().is_some(),
                "TOKULY_ADMIN_ALERTMANAGER_URL must be an http or https address"
            );
        }
        crate::client_errors::parse_dsn(&self.error_tracker_dsn)?;
        if !self.releases_url.trim().is_empty() {
            let url = url::Url::parse(self.releases_url.trim())
                .map_err(|e| anyhow::anyhow!("TOKULY_ADMIN_RELEASES_URL is not a URL: {e}"))?;
            tokuly_core::egress::check_url(&url, tokuly_core::egress::Policy::default())
                .map_err(|_| anyhow::anyhow!("TOKULY_ADMIN_RELEASES_URL must be an address on the public internet"))?;
        }
        Ok(())
    }
}

impl AdminConfig {
    /// Settings whose empty value means something (none, off): an empty
    /// environment variable is that value, not "unset".
    pub const EMPTY_IS_A_VALUE: &'static [&'static str] = &["releases_url"];

    /// The settings the staff console (「サーバー設定」) may change, by
    /// `tokuly.toml` key. Everything else is set in tokuly.toml or the
    /// environment only: addresses, credentials, egress guards, paths,
    /// money and privacy floors never belong here (backend/README.md,
    /// "Declaring a setting").
    pub const CONSOLE_EDITABLE: &'static [&'static str] = &[
        "stats_time_zone",
        "announcement_notify_active_days",
        "announcement_notify_chunk",
        "moderator_sanctions_per_hour",
        "moderator_reveals_per_hour",
        "moderation_evidence_days",
        "moderation_appeal_days",
        "storage_usage_interval_minutes",
        "client_error_reports",
    ];
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_valid_and_bad_values_are_rejected() {
        assert!(AdminConfig::default().validate().is_ok());
        let bad_zone = AdminConfig { stats_time_zone: "Mars/Olympus".into(), ..Default::default() };
        assert!(bad_zone.validate().is_err());
        let bad_chunk = AdminConfig { announcement_notify_chunk: 0, ..Default::default() };
        assert!(bad_chunk.validate().is_err());
        for days in [0, 366] {
            assert!(AdminConfig { moderation_appeal_days: days, ..Default::default() }.validate().is_err());
        }
        let alerts = AdminConfig { alertmanager_url: "http://alertmanager:9093".into(), ..Default::default() };
        assert!(alerts.validate().is_ok());
        let bad_alerts = AdminConfig { alertmanager_url: "alertmanager:9093".into(), ..Default::default() };
        assert!(bad_alerts.validate().is_err());
        let tracker = |dsn: &str| AdminConfig { error_tracker_dsn: dsn.into(), ..Default::default() };
        assert!(tracker("http://key@glitchtip:8000/1").validate().is_ok());
        assert!(tracker("http://glitchtip:8000").validate().is_err());
        let no_releases = AdminConfig { releases_url: String::new(), ..Default::default() };
        assert!(no_releases.validate().is_ok());
        let bad_releases = AdminConfig { releases_url: "http://169.254.169.254/".into(), ..Default::default() };
        assert!(bad_releases.validate().is_err());
    }
}
