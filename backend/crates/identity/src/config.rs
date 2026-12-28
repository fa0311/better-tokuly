//! Identity-specific settings.
use clap::{Args, ValueEnum};

#[derive(Debug, Clone, Args)]
pub struct IdentityConfig {
    /// Allow new accounts to be created.
    #[arg(long, env = "TOKULY_REGISTRATION_OPEN", default_value_t = true, action = clap::ArgAction::Set)]
    pub registration_open: bool,

    /// Take sign-ups by invitation only: a new account needs the invite
    /// code or link of a person already on the server. Nothing changes
    /// while `registration_open` is off.
    #[arg(long, env = "TOKULY_REGISTRATION_INVITE_ONLY", default_value_t = false, action = clap::ArgAction::Set)]
    pub registration_invite_only: bool,

    /// Whether someone without an account may open what everyone may see
    /// (a public video, note or profile, by its link). `auto` lets them
    /// where anyone may sign up, and not on a server that takes sign-ups by
    /// invitation only or not at all. `on` and `off` say it outright. Off,
    /// every such page asks to sign in and the API answers guests nothing
    /// but what signing in needs.
    #[arg(long, env = "TOKULY_GUEST_VIEWING", value_enum, default_value_t = GuestViewing::Auto)]
    pub guest_viewing: GuestViewing,

    /// Whether an account must confirm its email address before it can do
    /// anything but confirm it, change it, sign out or delete itself.
    /// `auto` asks for it when mail is delivered: an SMTP server is set that
    /// is not the mail catcher of the stack. `on` and `off` say it outright.
    #[arg(long, env = "TOKULY_REQUIRE_VERIFIED_EMAIL", value_enum, default_value_t = RequireVerifiedEmail::Auto)]
    pub require_verified_email: RequireVerifiedEmail,

    /// What a client must answer before a sign-up, a password reset mail
    /// and a sign-in after repeated failures: `off`, or `pow`, a proof of
    /// work the device computes by itself (nobody is shown anything, no
    /// third party is asked).
    #[arg(long, env = "TOKULY_CHALLENGE", value_enum, default_value_t = Challenge::Off)]
    pub challenge: Challenge,

    /// How much work the proof of work asks for: the number of hashes a
    /// device computes at most (three quarters of it on average). 200000 is
    /// well under a second in a browser and a second or two on a phone.
    /// Kept between 1000 and 20000000.
    #[arg(long, env = "TOKULY_CHALLENGE_WORK", default_value_t = 200_000)]
    pub challenge_work: u32,

    /// Minimum age in years to sign up.
    #[arg(long, env = "TOKULY_MIN_AGE", default_value_t = 13)]
    pub min_age: u32,

    /// Refresh token lifetime in days (sliding: renewed on every refresh).
    #[arg(long, env = "TOKULY_SESSION_DAYS", default_value_t = 60)]
    pub session_days: i64,

    /// Days between an account deletion request and the actual purge.
    #[arg(long, env = "TOKULY_DELETION_GRACE_DAYS", default_value_t = 30)]
    pub deletion_grace_days: i64,

    /// Spotify application credentials for the "now playing" connection.
    /// Leave empty to disable the integration.
    #[arg(long, env = "TOKULY_SPOTIFY_CLIENT_ID", default_value = "")]
    pub spotify_client_id: String,
    /// Spotify app client secret (profile music connection).
    #[arg(long, env = "TOKULY_SPOTIFY_CLIENT_SECRET", default_value = "", hide_env_values = true)]
    pub spotify_client_secret: String,
    /// Base URL of the Spotify Web API (a test double in tests).
    #[arg(long, env = "TOKULY_SPOTIFY_API_URL", value_parser = tokuly_core::host::setting, default_value = "https://api.spotify.com")]
    pub spotify_api_url: String,
    /// Spotify's sign-in and token host (overridable for testing).
    #[arg(long, env = "TOKULY_SPOTIFY_ACCOUNTS_URL", value_parser = tokuly_core::host::setting, default_value = "https://accounts.spotify.com")]
    pub spotify_accounts_url: String,

    /// How many accounts one device may hold for quick switching.
    #[arg(long, env = "TOKULY_DEVICE_ACCOUNT_LIMIT", default_value_t = 5)]
    pub device_account_limit: i32,

    /// A switch to an account with two-factor authentication asks for the
    /// code again when its session on that device has not passed it within
    /// this many hours.
    #[arg(long, env = "TOKULY_ACCOUNT_SWITCH_MFA_HOURS", default_value_t = 12)]
    pub switch_mfa_hours: i64,

    /// The version of the terms of service and community rules. Raise it
    /// when they change: everyone signed in who agreed to an older version
    /// is asked once to agree again. 0 asks no one.
    #[arg(long, env = "TOKULY_TERMS_VERSION", default_value_t = 0)]
    pub terms_version: u32,

    /// SHA-256 fingerprints (`AB:CD:…`, comma-separated) of the keys that
    /// sign this server's Android app, as the web's `assetlinks.json` names
    /// them: passkeys made or used in that app are accepted.
    #[arg(long, env = "TOKULY_ANDROID_CERT_SHA256", default_value = "")]
    pub android_cert_sha256: String,
    /// The Apple app IDs (`<team>.<bundle>`, comma-separated) of this
    /// server's iOS app, as the web's `apple-app-site-association` names
    /// them: the app is told that it can make and use passkeys.
    #[arg(long, env = "TOKULY_IOS_APP_ID", default_value = "")]
    pub ios_app_id: String,

    /// Let the profile link check reach loopback addresses and other ports
    /// (development and tests only; refused in production).
    #[arg(long, env = "TOKULY_PROFILE_LINKS_ALLOW_LOOPBACK", default_value_t = false, action = clap::ArgAction::Set)]
    pub profile_links_allow_loopback: bool,
}

/// Whether someone without an account sees public content.
#[derive(Debug, Clone, Copy, PartialEq, Eq, ValueEnum)]
pub enum GuestViewing {
    /// Where anyone may sign up.
    Auto,
    On,
    Off,
}

/// What stands in front of sign-up, password reset and repeated failed sign-ins.
#[derive(Debug, Clone, Copy, PartialEq, Eq, ValueEnum)]
pub enum Challenge {
    Off,
    /// A proof of work (`crate::challenge::ProofOfWork`).
    Pow,
}

/// Whether an unconfirmed address holds an account back.
#[derive(Debug, Clone, Copy, PartialEq, Eq, ValueEnum)]
pub enum RequireVerifiedEmail {
    /// When mail is delivered (`tokuly_core::config::Config::mail_is_delivered`).
    Auto,
    On,
    Off,
}

impl Default for IdentityConfig {
    fn default() -> Self {
        Self {
            registration_open: true,
            registration_invite_only: false,
            guest_viewing: GuestViewing::Auto,
            require_verified_email: RequireVerifiedEmail::Auto,
            challenge: Challenge::Off,
            challenge_work: 200_000,
            min_age: 13,
            session_days: 60,
            deletion_grace_days: 30,
            spotify_client_id: String::new(),
            spotify_client_secret: String::new(),
            spotify_api_url: "https://api.spotify.com".to_owned(),
            spotify_accounts_url: "https://accounts.spotify.com".to_owned(),
            device_account_limit: 5,
            switch_mfa_hours: 12,
            terms_version: 0,
            android_cert_sha256: String::new(),
            ios_app_id: String::new(),
            profile_links_allow_loopback: false,
        }
    }
}

impl IdentityConfig {
    /// Whether callers without an account are shown what everyone may see.
    pub fn guests_may_view(&self) -> bool {
        match self.guest_viewing {
            GuestViewing::On => true,
            GuestViewing::Off => false,
            GuestViewing::Auto => self.registration_open && !self.registration_invite_only,
        }
    }

    pub fn spotify_enabled(&self) -> bool {
        !self.spotify_client_id.is_empty() && !self.spotify_client_secret.is_empty()
    }
}

impl IdentityConfig {
    /// The settings the staff console (「サーバー設定」) may change, by
    /// `tokuly.toml` key. Everything else is set in tokuly.toml or the
    /// environment only: addresses, credentials, egress guards, paths,
    /// money and privacy floors never belong here (backend/README.md,
    /// "Declaring a setting").
    pub const CONSOLE_EDITABLE: &'static [&'static str] = &[
        "registration_open",
        "registration_invite_only",
        "guest_viewing",
        "require_verified_email",
        "challenge",
        "challenge_work",
        "session_days",
        "deletion_grace_days",
        "device_account_limit",
        "account_switch_mfa_hours",
        "terms_version",
    ];
}
