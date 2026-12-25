//! Process configuration.
//!
//! Every setting is an environment variable (prefixed `TOKULY_`) and also a
//! command-line flag, with defaults that work for local development. Domain
//! crates define their own `clap::Args` structs for domain-specific settings
//! and the server binary flattens them next to this one.
use clap::Args;

use crate::host::Host;

#[derive(Debug, Clone, Args)]
pub struct Config {
    /// Public origin of the web app (scheme + host [+ port], no trailing slash).
    #[arg(long, env = "TOKULY_PUBLIC_URL", value_parser = crate::host::setting, default_value = "http://localhost:8080")]
    pub public_url: String,

    /// Path prefix under which the edge proxy exposes the API to browsers
    /// (it strips the prefix before forwarding). Cookies scoped to RPC paths
    /// must include it. Empty when the API is served at the origin root.
    #[arg(long, env = "TOKULY_API_PATH_PREFIX", default_value = "/api")]
    pub api_path_prefix: String,

    /// Master secret (>= 32 chars). Signing keys, token peppers and cursor MACs
    /// are derived from it, so every service must share the same value.
    #[arg(long, env = "TOKULY_SECRET", hide_env_values = true)]
    pub secret: String,

    /// The master secret being replaced (docs/operate/configuration.md): what was
    /// signed or sealed under it is still accepted, nothing new is made
    /// with it. Empty when no replacement is under way.
    #[arg(long, env = "TOKULY_SECRET_PREVIOUS", default_value = "", hide_env_values = true)]
    pub secret_previous: String,

    /// Deployment environment name: "development" | "production".
    #[arg(long, env = "TOKULY_ENV", default_value = "development")]
    pub env: String,

    /// Enforce the per-user and per-address request limits that guard against
    /// abuse (sign-ups per hour, messages per minute, ...). Turn off only for
    /// local development, automated browser tests and load tests, where one
    /// address legitimately creates many accounts.
    #[arg(long, env = "TOKULY_RATE_LIMITS", default_value_t = true, action = clap::ArgAction::Set)]
    pub rate_limits: bool,

    /// RPCs one signed-in account may make per minute, over all its sessions
    /// and devices, before the limits of single RPCs apply. The web app
    /// makes about 25 when it opens and 50 a minute when someone moves from
    /// screen to screen without pause. 0 = no limit.
    #[arg(long, env = "TOKULY_RATE_LIMIT_ACCOUNT_PER_MINUTE", default_value_t = 900)]
    pub rate_limit_account_per_minute: u32,

    /// RPCs one client address may make per minute without signing in (IPv6
    /// counts per /64). Everyone behind one shared address (a school, a
    /// carrier's NAT) shares it, and every app that opens refreshes its
    /// session without signing in: the default lets a school of a thousand
    /// open the app in the minute after the bell. 0 = no limit.
    #[arg(long, env = "TOKULY_RATE_LIMIT_ADDRESS_PER_MINUTE", default_value_t = 1800)]
    pub rate_limit_address_per_minute: u32,

    /// RPCs all callers without an account from one IPv6 /48 may make per
    /// minute together, over all of its /64s: holding a /48 does not give
    /// 65536 counts of the address limit. A carrier may hand the /64s of
    /// one /48 to many phones, so it is ten addresses' worth. 0 = no limit.
    #[arg(long, env = "TOKULY_RATE_LIMIT_NETWORK_PER_MINUTE", default_value_t = 18000)]
    pub rate_limit_network_per_minute: u32,

    /// Proxies in front of the API whose `X-Forwarded-For` header names the
    /// real client (addresses or CIDR ranges, comma separated). From any
    /// other peer the header is ignored. The default covers an edge proxy on
    /// the same host or container network; add the ranges of a CDN in front
    /// of it, or set it empty if the API is exposed directly.
    #[arg(long, env = "TOKULY_TRUSTED_PROXIES", value_delimiter = ',', default_value = crate::proxies::DEFAULT_TRUSTED_PROXIES)]
    pub trusted_proxies: Vec<String>,

    // ── PostgreSQL ──
    /// PostgreSQL connection URL (with the password).
    #[arg(
        long,
        env = "TOKULY_DATABASE_URL",
        value_parser = crate::host::setting,
        default_value = "postgres://tokuly:tokuly@localhost:5432/tokuly",
        hide_env_values = true
    )]
    pub database_url: String,
    /// Connections each process keeps in its PostgreSQL pool.
    #[arg(long, env = "TOKULY_DATABASE_MAX_CONNECTIONS", default_value_t = 20)]
    pub database_max_connections: u32,

    // ── Valkey ──
    /// Valkey (Redis protocol) URL: caches, rate limits, short-lived tokens.
    #[arg(long, env = "TOKULY_VALKEY_URL", value_parser = crate::host::setting, default_value = "redis://localhost:6379", hide_env_values = true)]
    pub valkey_url: String,

    // ── NATS ──
    /// NATS URL: events, jobs and realtime fan-out.
    #[arg(long, env = "TOKULY_NATS_URL", value_parser = crate::host::setting, default_value = "nats://localhost:4222", hide_env_values = true)]
    pub nats_url: String,

    /// Namespace for NATS subjects and streams, so several deployments can
    /// share one NATS server. Letters, digits and underscores only.
    #[arg(long, env = "TOKULY_NATS_PREFIX", default_value = "")]
    pub nats_prefix: String,
    /// Days an event or job its handler gave up on is kept, payload
    /// included, for `tokuly dead-letters redrive` (1 to 30). Letters about
    /// an erased account go when the account does.
    #[arg(long, env = "TOKULY_DEAD_LETTER_RETENTION_DAYS", default_value_t = 7)]
    pub dead_letter_retention_days: u32,

    // ── Object storage (S3 API) ──
    /// Endpoint the backend uses to reach the object store.
    #[arg(long, env = "TOKULY_S3_ENDPOINT", value_parser = crate::host::setting, default_value = "http://localhost:9000")]
    pub s3_endpoint: String,
    /// Endpoint browsers and apps use for presigned uploads/downloads.
    /// Defaults to `TOKULY_S3_ENDPOINT`.
    #[arg(long, env = "TOKULY_S3_PUBLIC_ENDPOINT", value_parser = crate::host::setting)]
    pub s3_public_endpoint: Option<String>,
    /// Region the object store signs requests for.
    #[arg(long, env = "TOKULY_S3_REGION", default_value = "us-east-1")]
    pub s3_region: String,
    /// Access key of the object store.
    #[arg(long, env = "TOKULY_S3_ACCESS_KEY", default_value = "tokuly", hide_env_values = true)]
    pub s3_access_key: String,
    /// Secret key of the object store.
    #[arg(long, env = "TOKULY_S3_SECRET_KEY", default_value = "tokuly-secret", hide_env_values = true)]
    pub s3_secret_key: String,
    /// Bucket for processed, publicly served media.
    #[arg(long, env = "TOKULY_S3_MEDIA_BUCKET", default_value = "tokuly-media")]
    pub s3_media_bucket: String,
    /// Bucket for original uploads and private files (presigned access only).
    #[arg(long, env = "TOKULY_S3_PRIVATE_BUCKET", default_value = "tokuly-private")]
    pub s3_private_bucket: String,
    /// Base URL under which the media bucket is served to clients.
    /// Defaults to `{public_url}/media`.
    #[arg(long, env = "TOKULY_MEDIA_URL", value_parser = crate::host::setting)]
    pub media_url: Option<String>,

    // ── ClickHouse ──
    /// ClickHouse HTTP URL (product analytics).
    #[arg(long, env = "TOKULY_CLICKHOUSE_URL", value_parser = crate::host::setting, default_value = "http://localhost:8123")]
    pub clickhouse_url: String,
    /// ClickHouse user.
    #[arg(long, env = "TOKULY_CLICKHOUSE_USER", default_value = "tokuly")]
    pub clickhouse_user: String,
    /// ClickHouse password. Empty: none (a local server's `default` user).
    #[arg(long, env = "TOKULY_CLICKHOUSE_PASSWORD", default_value = "tokuly", hide_env_values = true)]
    pub clickhouse_password: String,
    /// ClickHouse database holding the analytics tables.
    #[arg(long, env = "TOKULY_CLICKHOUSE_DATABASE", default_value = "tokuly")]
    pub clickhouse_database: String,

    // ── Meilisearch ──
    /// Meilisearch URL (search).
    #[arg(long, env = "TOKULY_MEILI_URL", value_parser = crate::host::setting, default_value = "http://localhost:7700")]
    pub meili_url: String,
    /// Meilisearch master key.
    #[arg(long, env = "TOKULY_MEILI_KEY", default_value = "tokuly-meili-key", hide_env_values = true)]
    pub meili_key: String,

    // ── Mail ──
    /// SMTP URL, e.g. `smtp://mailpit:1025` or `smtps://user:pass@smtp.example.com`.
    /// Empty disables outgoing mail (messages are logged instead).
    #[arg(long, env = "TOKULY_SMTP_URL", value_parser = crate::host::setting, default_value = "", hide_env_values = true)]
    pub smtp_url: String,
    /// Sender of outgoing mail (`Name <address>`).
    #[arg(long, env = "TOKULY_MAIL_FROM", value_parser = crate::mail::mailbox_setting, default_value = "Tokuly <no-reply@tokuly.localhost>")]
    pub mail_from: String,

    // ── LiveKit (voice and video) ──
    /// LiveKit server API (Twirp) endpoint, e.g. `http://livekit:7880`.
    /// Voice and video are off unless this, the public URL, the key and the
    /// secret are all set (see `tokuly_core::livekit`).
    #[arg(long, env = "TOKULY_LIVEKIT_URL", value_parser = crate::host::setting, default_value = "")]
    pub livekit_url: String,
    /// LiveKit URL clients connect to (`ws://` / `wss://`).
    #[arg(long, env = "TOKULY_LIVEKIT_PUBLIC_URL", value_parser = crate::host::setting, default_value = "")]
    pub livekit_public_url: String,
    /// LiveKit API key.
    #[arg(long, env = "TOKULY_LIVEKIT_API_KEY", default_value = "", hide_env_values = true)]
    pub livekit_api_key: String,
    /// LiveKit API secret.
    #[arg(long, env = "TOKULY_LIVEKIT_API_SECRET", default_value = "", hide_env_values = true)]
    pub livekit_api_secret: String,

    // ── Models (ML inference) ──
    /// Where the other processes reach `tokuly models`, which runs the models
    /// (the cut-out, the news ranker). An address of the internal network:
    /// never one the internet reaches. `tokuly all` runs them itself.
    #[arg(long, env = "TOKULY_MODELS_URL", value_parser = crate::host::setting, default_value = "http://127.0.0.1:8084")]
    pub models_url: String,
    /// Seconds a model (the cut-out, the news ranker) stays loaded after its
    /// last use; then its memory, on the GPU above all, goes back to video
    /// encoding and everything else. The next use loads it again, which
    /// takes a few seconds.
    #[arg(long, env = "TOKULY_MODEL_IDLE_SECONDS", default_value_t = 300)]
    pub model_idle_seconds: u64,
    /// Keep every model loaded from its first use on, never releasing it:
    /// for a server whose GPU does nothing else.
    #[arg(long, env = "TOKULY_MODEL_KEEP_LOADED", default_value_t = false, action = clap::ArgAction::Set)]
    pub model_keep_loaded: bool,

    // ── Telemetry ──
    /// OTLP gRPC endpoint (e.g. `http://otel:4317`). Empty disables export.
    #[arg(long, env = "TOKULY_OTLP_ENDPOINT", value_parser = crate::host::setting, default_value = "")]
    pub otlp_endpoint: String,
    /// OTLP/HTTP endpoint for metrics only, the whole URL (e.g. Prometheus 3:
    /// `http://prometheus:9090/api/v1/otlp/v1/metrics`). Takes metrics away
    /// from `otlp_endpoint`; empty sends them there.
    #[arg(long, env = "TOKULY_OTLP_METRICS_ENDPOINT", value_parser = crate::host::setting, default_value = "")]
    pub otlp_metrics_endpoint: String,
    /// "pretty" | "json".
    #[arg(long, env = "TOKULY_LOG_FORMAT", default_value = "pretty")]
    pub log_format: String,
}

impl Config {
    /// Whether mail leaves for the people it is addressed to
    /// ([`mail_is_delivered`]). What depends on a mail arriving (asking for a
    /// confirmed address) goes by this unless the operator says otherwise.
    pub fn mail_is_delivered(&self) -> bool {
        mail_is_delivered(&self.smtp_url)
    }
}

/// Whether mail sent through `smtp_url` leaves for the people it is
/// addressed to: a server is set, and it is not the catcher the stack ships
/// (`mailpit`) or one on this machine itself.
pub fn mail_is_delivered(smtp_url: &str) -> bool {
    // `url` reads the host of a scheme it does not know as a name, an IP address included.
    let Ok(url) = url::Url::parse(smtp_url) else { return false };
    let Some(host) = Host::of(&url) else { return false };
    let host = host.as_str();
    match host.trim_matches(['[', ']']).parse::<std::net::IpAddr>() {
        Ok(address) => !address.is_loopback(),
        Err(_) => !matches!(host, "mailpit" | "localhost"),
    }
}

impl Config {
    /// Whether mail stays in the catcher (or is not sent at all) while the
    /// server answers on an address others reach: the operator has not set
    /// up mail yet, and every confirmation and reset mail reaches nobody.
    pub fn mail_is_caught_on_a_public_address(&self) -> bool {
        !self.mail_is_delivered() && is_public_address(self.public_url())
    }
}

/// Whether `url` names a host others reach: not `localhost`, a
/// `.localhost`, `.local`, `.internal` or `.test` name, or a loopback,
/// private or link-local address.
pub fn is_public_address(url: &str) -> bool {
    let Ok(url) = url::Url::parse(url) else { return false };
    match url.host() {
        Some(url::Host::Ipv4(address)) => {
            !(address.is_loopback() || address.is_private() || address.is_link_local() || address.is_unspecified())
        }
        Some(url::Host::Ipv6(address)) => {
            let local = address.is_loopback()
                || address.is_unspecified()
                || address.is_unique_local()
                || address.is_unicast_link_local();
            !local
        }
        Some(url::Host::Domain(_)) => {
            let Some(name) = Host::of(&url) else { return false };
            let name = name.as_str();
            name != "localhost"
                && ![".localhost", ".local", ".internal", ".test"].iter().any(|suffix| name.ends_with(suffix))
        }
        None => false,
    }
}

impl Config {
    pub fn is_production(&self) -> bool {
        self.env == "production"
    }

    /// When the models are released (`TOKULY_MODEL_*`).
    pub fn model_policy(&self) -> crate::models::ModelPolicy {
        crate::models::ModelPolicy {
            idle: std::time::Duration::from_secs(self.model_idle_seconds),
            keep_loaded: self.model_keep_loaded,
        }
    }

    /// The API path prefix without a trailing slash (`""` or e.g. `"/api"`).
    pub fn api_path_prefix(&self) -> &str {
        self.api_path_prefix.trim_end_matches('/')
    }

    pub fn public_url(&self) -> &str {
        self.public_url.trim_end_matches('/')
    }

    /// Tokuly's own pages: those at the public URL, at the origins the
    /// operator adds (`more`) and, in development, any page of this machine.
    pub fn allowed_origins(&self, more: &[String]) -> crate::origins::AllowedOrigins {
        crate::origins::AllowedOrigins::new(
            std::iter::once(self.public_url()).chain(more.iter().map(String::as_str)),
            !self.is_production(),
        )
    }

    /// Base URL of publicly served media, without trailing slash.
    pub fn media_url(&self) -> String {
        match &self.media_url {
            Some(url) if !url.is_empty() => url.trim_end_matches('/').to_owned(),
            _ => format!("{}/media", self.public_url()),
        }
    }

    pub fn s3_public_endpoint(&self) -> &str {
        match &self.s3_public_endpoint {
            Some(url) if !url.is_empty() => url,
            _ => &self.s3_endpoint,
        }
    }

    /// Host part of the public URL (the WebAuthn relying party ID).
    pub fn public_host(&self) -> String {
        url::Url::parse(self.public_url())
            .ok()
            .and_then(|url| crate::host::Host::of(&url))
            .map_or_else(|| "localhost".to_owned(), |host| host.to_string())
    }

    /// The overall request limits (`TOKULY_RATE_LIMIT_*_PER_MINUTE`).
    pub fn request_limits(&self) -> crate::request_limits::RequestLimits {
        crate::request_limits::RequestLimits {
            per_account: self.rate_limit_account_per_minute,
            per_address: self.rate_limit_address_per_minute,
            per_network: self.rate_limit_network_per_minute,
        }
    }

    /// The parsed `TOKULY_TRUSTED_PROXIES`.
    pub fn trusted_proxies(&self) -> anyhow::Result<crate::proxies::TrustedProxies> {
        crate::proxies::TrustedProxies::parse(&self.trusted_proxies)
            .map_err(|e| anyhow::anyhow!("TOKULY_TRUSTED_PROXIES: {e}"))
    }

    /// How long the `DEAD` stream keeps a message (`TOKULY_DEAD_LETTER_RETENTION_DAYS`).
    pub fn dead_letter_retention(&self) -> std::time::Duration {
        std::time::Duration::from_secs(u64::from(self.dead_letter_retention_days) * 24 * 3600)
    }

    pub fn validate(&self) -> anyhow::Result<()> {
        self.trusted_proxies()?;
        // 0 would be "forever" to JetStream.
        anyhow::ensure!(
            (1..=30).contains(&self.dead_letter_retention_days),
            "TOKULY_DEAD_LETTER_RETENTION_DAYS must be between 1 and 30"
        );
        anyhow::ensure!(
            self.secret.len() >= 32,
            "TOKULY_SECRET must be at least 32 characters (generate one with `openssl rand -hex 32`)"
        );
        anyhow::ensure!(
            self.secret_previous.is_empty() || self.secret_previous.len() >= 32,
            "TOKULY_SECRET_PREVIOUS must be the old TOKULY_SECRET (at least 32 characters) or empty"
        );
        anyhow::ensure!(
            self.secret_previous != self.secret,
            "TOKULY_SECRET_PREVIOUS is the same as TOKULY_SECRET: set TOKULY_SECRET to the new secret"
        );
        url::Url::parse(self.public_url()).map_err(|e| anyhow::anyhow!("TOKULY_PUBLIC_URL is not a valid URL: {e}"))?;
        // What `Core::connect` builds from the settings without the network,
        // built here too: a console change is checked with this before it is
        // saved, and a value the server cannot start with must be refused.
        crate::mail::Mailer::new(&self.smtp_url, &self.mail_from)?;
        crate::livekit::LiveKit::from_config(self)?;
        let models_url = url::Url::parse(&self.models_url)
            .map_err(|e| anyhow::anyhow!("TOKULY_MODELS_URL is not a valid URL: {e}"))?;
        anyhow::ensure!(matches!(models_url.scheme(), "http" | "https"), "TOKULY_MODELS_URL must be an http(s) URL");
        anyhow::ensure!(self.model_idle_seconds >= 10, "TOKULY_MODEL_IDLE_SECONDS must be at least 10");
        Ok(())
    }
}

impl Config {
    /// Settings whose empty value means something (none, off): an empty
    /// environment variable is that value, not "unset".
    pub const EMPTY_IS_A_VALUE: &'static [&'static str] =
        &["api_path_prefix", "trusted_proxies", "clickhouse_password"];

    /// The settings the staff console (「サーバー設定」) may change, by
    /// `tokuly.toml` key. Everything else is set in tokuly.toml or the
    /// environment only: addresses, credentials, egress guards, paths,
    /// money and privacy floors never belong here (backend/README.md,
    /// "Declaring a setting").
    pub const CONSOLE_EDITABLE: &'static [&'static str] = &["mail_from", "model_idle_seconds", "model_keep_loaded"];
}

#[cfg(test)]
mod tests {
    use super::{is_public_address, mail_is_delivered};

    #[test]
    fn a_public_address_is_one_others_reach() {
        for url in ["https://tokuly.example.com", "http://203.0.113.5:8080", "https://[2001:db8::1]"] {
            assert!(is_public_address(url), "{url}");
        }
        for url in [
            "http://localhost:53000",
            "http://tokuly.localhost",
            "http://LOCALHOST.",
            "http://とくりー.localhost.",
            "http://box.local",
            "http://api.internal",
            "http://127.0.0.1",
            "http://192.168.1.10",
            "http://10.0.0.2",
            "http://[::1]:8080",
            "http://[fd00::1]",
            "nope",
        ] {
            assert!(!is_public_address(url), "{url}");
        }
    }

    #[test]
    fn mail_is_delivered_by_a_server_that_is_not_the_catcher() {
        for url in ["smtps://user:pass@smtp.example.com:465", "smtp://relay.internal:25", "smtp://192.0.2.10"] {
            assert!(mail_is_delivered(url), "{url}");
        }
        for url in [
            "",
            "smtp://mailpit:1025",
            "smtp://Mailpit.:1025",
            "smtp://localhost:1025",
            "smtp://127.0.0.1:1025",
            "smtp://[::1]:25",
            "nope",
        ] {
            assert!(!mail_is_delivered(url), "{url}");
        }
    }
}
