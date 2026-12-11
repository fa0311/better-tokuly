//! Monetization-specific settings.
//!
//! These are money and abuse-control knobs: operators set them in
//! `tokuly.toml` or the environment, never from the staff console. The
//! program is off unless `enabled` is set: whether creators earn from
//! impressions at all, and at what rates, is the operator's decision.
use clap::Args;

#[derive(Debug, Clone, Args)]
pub struct MonetizationConfig {
    /// Pay verified creators for impressions. Off: no view event is written,
    /// nothing is admitted and settlement does nothing; rows admitted while
    /// it was on wait, unpaid, until it is on again.
    #[arg(
        id = "monetization_enabled",
        long = "monetization-enabled",
        env = "TOKULY_MONETIZATION_ENABLED",
        default_value_t = false,
        action = clap::ArgAction::Set
    )]
    pub enabled: bool,

    /// Coins earned per 1000 note impressions.
    #[arg(
        id = "monetization_rpm_note",
        long = "monetization-rpm-note",
        env = "TOKULY_MONETIZATION_RPM_NOTE",
        default_value_t = 10
    )]
    pub rpm_note: i64,

    /// Coins earned per 1000 short impressions.
    #[arg(
        id = "monetization_rpm_short",
        long = "monetization-rpm-short",
        env = "TOKULY_MONETIZATION_RPM_SHORT",
        default_value_t = 20
    )]
    pub rpm_short: i64,

    /// Coins earned per 1000 video impressions.
    #[arg(
        id = "monetization_rpm_video",
        long = "monetization-rpm-video",
        env = "TOKULY_MONETIZATION_RPM_VIDEO",
        default_value_t = 50
    )]
    pub rpm_video: i64,

    /// Coins earned per 1000 live impressions.
    #[arg(
        id = "monetization_rpm_live",
        long = "monetization-rpm-live",
        env = "TOKULY_MONETIZATION_RPM_LIVE",
        default_value_t = 30
    )]
    pub rpm_live: i64,

    /// Minimum age of a viewer's account for their impressions to earn money.
    #[arg(
        id = "monetization_min_viewer_account_age_hours",
        long = "monetization-min-viewer-account-age-hours",
        env = "TOKULY_MONETIZATION_MIN_VIEWER_ACCOUNT_AGE_HOURS",
        default_value_t = 24
    )]
    pub min_viewer_account_age_hours: i64,

    /// Monetizable impressions one viewer may cause in a rolling 24 hours.
    #[arg(
        id = "monetization_max_viewer_impressions_per_day",
        long = "monetization-max-viewer-impressions-per-day",
        env = "TOKULY_MONETIZATION_MAX_VIEWER_IMPRESSIONS_PER_DAY",
        default_value_t = 500
    )]
    pub max_viewer_impressions_per_day: i64,

    /// Monetizable impressions one viewer may give one creator in a rolling
    /// 24 hours.
    #[arg(
        id = "monetization_max_viewer_creator_impressions_per_day",
        long = "monetization-max-viewer-creator-impressions-per-day",
        env = "TOKULY_MONETIZATION_MAX_VIEWER_CREATOR_IMPRESSIONS_PER_DAY",
        default_value_t = 20
    )]
    pub max_viewer_creator_impressions_per_day: i64,

    /// Seconds between settlement rounds.
    #[arg(
        id = "monetization_settle_interval_seconds",
        long = "monetization-settle-interval-seconds",
        env = "TOKULY_MONETIZATION_SETTLE_INTERVAL_SECONDS",
        default_value_t = 3600
    )]
    pub settle_interval_seconds: u64,
}

impl Default for MonetizationConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            rpm_note: 10,
            rpm_short: 20,
            rpm_video: 50,
            rpm_live: 30,
            min_viewer_account_age_hours: 24,
            max_viewer_impressions_per_day: 500,
            max_viewer_creator_impressions_per_day: 20,
            settle_interval_seconds: 3600,
        }
    }
}

impl MonetizationConfig {
    pub fn validate(&self) -> anyhow::Result<()> {
        for (name, rpm) in [
            ("TOKULY_MONETIZATION_RPM_NOTE", self.rpm_note),
            ("TOKULY_MONETIZATION_RPM_SHORT", self.rpm_short),
            ("TOKULY_MONETIZATION_RPM_VIDEO", self.rpm_video),
            ("TOKULY_MONETIZATION_RPM_LIVE", self.rpm_live),
        ] {
            anyhow::ensure!((0..=100_000).contains(&rpm), "{name} must be between 0 and 100000");
        }
        anyhow::ensure!(
            (0..=24 * 365).contains(&self.min_viewer_account_age_hours),
            "TOKULY_MONETIZATION_MIN_VIEWER_ACCOUNT_AGE_HOURS must be between 0 and 8760"
        );
        anyhow::ensure!(
            (1..=100_000).contains(&self.max_viewer_impressions_per_day),
            "TOKULY_MONETIZATION_MAX_VIEWER_IMPRESSIONS_PER_DAY must be between 1 and 100000"
        );
        anyhow::ensure!(
            (1..=self.max_viewer_impressions_per_day).contains(&self.max_viewer_creator_impressions_per_day),
            "TOKULY_MONETIZATION_MAX_VIEWER_CREATOR_IMPRESSIONS_PER_DAY must be between 1 and TOKULY_MONETIZATION_MAX_VIEWER_IMPRESSIONS_PER_DAY"
        );
        anyhow::ensure!(
            self.settle_interval_seconds >= 1,
            "TOKULY_MONETIZATION_SETTLE_INTERVAL_SECONDS must be positive"
        );
        Ok(())
    }

    /// The settings the staff console may change. Money and abuse-control
    /// settings are deployment settings only.
    pub const CONSOLE_EDITABLE: &'static [&'static str] = &[];
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_valid_and_nonsense_is_refused() {
        assert!(MonetizationConfig::default().validate().is_ok());
        assert!(!MonetizationConfig::default().enabled, "impression earnings are off unless an operator turns them on");
        assert!(
            MonetizationConfig { max_viewer_creator_impressions_per_day: 0, ..Default::default() }.validate().is_err()
        );
        assert!(
            MonetizationConfig { max_viewer_creator_impressions_per_day: 501, ..Default::default() }
                .validate()
                .is_err()
        );
        assert!(MonetizationConfig { rpm_video: -1, ..Default::default() }.validate().is_err());
        assert!(MonetizationConfig { min_viewer_account_age_hours: -1, ..Default::default() }.validate().is_err());
        assert!(MonetizationConfig { max_viewer_impressions_per_day: 0, ..Default::default() }.validate().is_err());
        assert!(MonetizationConfig { settle_interval_seconds: 0, ..Default::default() }.validate().is_err());
    }

    #[test]
    fn the_command_line_defaults_match_default() {
        #[derive(clap::Parser)]
        struct Cli {
            #[command(flatten)]
            monetization: MonetizationConfig,
        }
        use clap::Parser as _;
        let parsed = Cli::parse_from(["test"]).monetization;
        assert_eq!(format!("{parsed:?}"), format!("{:?}", MonetizationConfig::default()));
    }

    #[test]
    fn money_settings_are_not_console_editable() {
        assert!(MonetizationConfig::CONSOLE_EDITABLE.is_empty());
    }
}
