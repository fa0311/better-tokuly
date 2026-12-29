//! The settings of the binary: which sections exist, and resolving their
//! layers at start-up (see `tokuly_core::settings`).
use std::{collections::HashMap, ffi::OsString, path::PathBuf, sync::Arc};

use clap::{Args, CommandFactory as _, FromArgMatches as _};
use tokuly_admin::AdminConfig;
use tokuly_ask::AskConfig;
use tokuly_chat::ChatConfig;
use tokuly_community::CommunityConfig;
use tokuly_core::{
    config::Config,
    keys::Keys,
    settings::{self, Layers, Process, Registry, Renamed, Retired, SectionSpec, Source, State},
};
use tokuly_dev::DevConfig;
use tokuly_emoji::EmojiConfig;
use tokuly_engagement::EngagementConfig;
use tokuly_federation::FederationConfig;
use tokuly_feed::FeedConfig;
use tokuly_geo::GeoConfig;
use tokuly_identity::IdentityConfig;
use tokuly_live::LiveConfig;
use tokuly_media::MediaConfig;
use tokuly_moments::MomentsConfig;
use tokuly_monetization::MonetizationConfig;
use tokuly_notes::NotesConfig;
use tokuly_notify::NotifyConfig;
use tokuly_plans::PlansConfig;
use tokuly_quest::QuestConfig;
use tokuly_realtime::RealtimeConfig;
use tokuly_school::SchoolConfig;
use tokuly_search::SearchConfig;
use tokuly_shorts::ShortsConfig;
use tokuly_social::SocialConfig;
use tokuly_spaces::SpacesConfig;
use tokuly_stamp::StampConfig;
use tokuly_video::VideoConfig;
use tokuly_wallet::WalletConfig;

use crate::Cli;

/// The variable naming the `tokuly.toml` to read.
pub const CONFIG_ENV: &str = "TOKULY_CONFIG";

/// Settings of the API listener.
#[derive(Args, Clone, Debug)]
pub struct ApiConfig {
    /// Address the API listens on.
    #[arg(long, env = "TOKULY_API_LISTEN", default_value = "0.0.0.0:8081")]
    pub listen: std::net::SocketAddr,
    /// Extra origins whose pages may use a person's session (comma separated);
    /// pages of any other site call the API with an API token only.
    /// The public URL is always allowed; in development so is any localhost port.
    #[arg(long, env = "TOKULY_CORS_ORIGINS", value_parser = tokuly_core::host::setting, value_delimiter = ',', default_value = "")]
    pub cors_origins: Vec<String>,
    /// Seconds a call that is not a stream may take before the server gives
    /// up on it (DEADLINE_EXCEEDED): what a client gets that names no
    /// timeout of its own, and the most it can ask for. Keep it above the
    /// slowest thing a call waits for (the chat assistant's provider).
    #[arg(long, env = "TOKULY_API_REQUEST_TIMEOUT_SECONDS", default_value_t = 120, value_parser = clap::value_parser!(u64).range(5..=3600))]
    pub request_timeout_seconds: u64,
}

impl Default for ApiConfig {
    fn default() -> Self {
        Self { listen: ([0, 0, 0, 0], 8081).into(), cors_origins: Vec::new(), request_timeout_seconds: 120 }
    }
}

/// Settings of the processes that work in the background (`tokuly worker`, `tokuly media`).
#[derive(Args, Clone, Debug)]
pub struct WorkerConfig {
    /// Address of the health endpoint of `tokuly worker` (`/healthz`: the
    /// outbox relay is running) and of `tokuly media` (it takes its jobs),
    /// for the container health check. Two of them on one machine outside
    /// containers need an address each.
    #[arg(
        long = "worker-health-listen",
        id = "worker_health_listen",
        env = "TOKULY_WORKER_HEALTH_LISTEN",
        default_value = "0.0.0.0:8083"
    )]
    pub health_listen: std::net::SocketAddr,
}

impl Default for WorkerConfig {
    fn default() -> Self {
        Self { health_listen: ([0, 0, 0, 0], 8083).into() }
    }
}

/// Settings of the process that runs the models (`tokuly models`).
#[derive(Args, Clone, Debug)]
pub struct ModelsConfig {
    /// Address `tokuly models` answers the other processes on (they find it
    /// at `TOKULY_MODELS_URL`), with its `/healthz`. For the internal network:
    /// do not publish the port.
    #[arg(long = "models-listen", id = "models_listen", env = "TOKULY_MODELS_LISTEN", default_value = "0.0.0.0:8084")]
    pub listen: std::net::SocketAddr,
}

impl ApiConfig {
    /// How long calls may run. A client may ask for less, down to a second:
    /// a deadline shorter than that is a way to have a handler dropped
    /// half-way through at a moment of the caller's choosing. Streams are
    /// only held to it until they open.
    pub fn deadlines(&self) -> connectrpc::DeadlinePolicy {
        let longest = std::time::Duration::from_secs(self.request_timeout_seconds);
        connectrpc::DeadlinePolicy::new()
            .with_min(std::time::Duration::from_secs(1))
            .with_max(longest)
            .with_default_timeout(longest)
    }
}

const ALL: &[Process] = &[Process::Api, Process::Realtime, Process::Worker, Process::Media, Process::Models];

/// The sections of the domains whose jobs the media role does.
const WITH_MEDIA: &[Process] = &[Process::Api, Process::Worker, Process::Media];

/// The media domain's, which also owns a model (the cut-out).
const WITH_MEDIA_AND_MODELS: &[Process] = &[Process::Api, Process::Worker, Process::Media, Process::Models];

/// The sections of the other domains that own a model.
const WITH_MODELS: &[Process] = &[Process::Api, Process::Worker, Process::Models];

/// The AI provider settings, which the staff console edits on its own
/// screen (with the environment as initial values).
const CHAT_AI_SCREEN: &[(&str, tokuly_core::pages::PagePath)] = &[
    ("anthropic_api_key", tokuly_core::pages::ADMIN_CHAT_AI),
    ("anthropic_base_url", tokuly_core::pages::ADMIN_CHAT_AI),
    ("ai_model", tokuly_core::pages::ADMIN_CHAT_AI),
    ("ai_default_provider", tokuly_core::pages::ADMIN_CHAT_AI),
    ("openai_api_key", tokuly_core::pages::ADMIN_CHAT_AI),
    ("openai_base_url", tokuly_core::pages::ADMIN_CHAT_AI),
    ("openai_model", tokuly_core::pages::ADMIN_CHAT_AI),
    ("openai_compat_", tokuly_core::pages::ADMIN_CHAT_AI),
];

/// The live media limits: read per upload and per transcode.
const MEDIA_LIVE: &[&str] = &[
    "max_avatar_mb",
    "max_image_mb",
    "max_comment_image_mb",
    "max_emoji_mb",
    "max_clip_mb",
    "max_video_mb",
    "max_short_mb",
    "max_audio_mb",
    "max_file_mb",
    "max_secret_file_mb",
    "max_location_import_mb",
    "max_unused_gb",
    "daily_upload_gb",
    "max_video_hours",
    "transcodes_per_account",
    "long_transcodes",
    "daily_transcode_minutes",
    "screening_sexual_review",
    "screening_sexual_hold",
    "screening_violence_review",
    "screening_violence_hold",
];

/// A section check calling the domain's `validate()`.
macro_rules! check {
    ($config:ty) => {
        |matches, _production| <$config>::from_arg_matches(matches)?.validate()
    };
    ($config:ty, production) => {
        |matches, production| <$config>::from_arg_matches(matches)?.validate(production)
    };
}

/// Every section, in the order of the example file and the console.
pub fn sections() -> Vec<SectionSpec> {
    vec![
        SectionSpec::new("core", Config::augment_args)
            .processes(ALL)
            .editable(Config::CONSOLE_EDITABLE)
            .empty_is_value(Config::EMPTY_IS_A_VALUE)
            .check(check!(Config)),
        SectionSpec::new("api", ApiConfig::augment_args).processes(&[Process::Api]),
        SectionSpec::new("worker", WorkerConfig::augment_args).processes(&[Process::Worker, Process::Media]),
        SectionSpec::new("models", ModelsConfig::augment_args).processes(&[Process::Models]),
        SectionSpec::new("realtime", RealtimeConfig::augment_args)
            .env_prefix("RT")
            .processes(&[Process::Realtime])
            .editable(RealtimeConfig::CONSOLE_EDITABLE)
            .empty_is_value(RealtimeConfig::EMPTY_IS_A_VALUE)
            .check(check!(RealtimeConfig)),
        SectionSpec::new("identity", IdentityConfig::augment_args).editable(IdentityConfig::CONSOLE_EDITABLE),
        SectionSpec::new("media", MediaConfig::augment_args)
            .processes(WITH_MEDIA_AND_MODELS)
            .editable(MediaConfig::CONSOLE_EDITABLE)
            .live(MEDIA_LIVE)
            .check(check!(MediaConfig)),
        SectionSpec::new("social", SocialConfig::augment_args).editable(SocialConfig::CONSOLE_EDITABLE),
        SectionSpec::new("geo", GeoConfig::augment_args).editable(GeoConfig::CONSOLE_EDITABLE).check(check!(GeoConfig)),
        SectionSpec::new("stamp", StampConfig::augment_args).editable(StampConfig::CONSOLE_EDITABLE),
        SectionSpec::new("wallet", WalletConfig::augment_args)
            .editable(WalletConfig::CONSOLE_EDITABLE)
            .live(&["minor_monthly_limit_yen"])
            .empty_is_value(WalletConfig::EMPTY_IS_A_VALUE)
            .check(check!(WalletConfig)),
        SectionSpec::new("monetization", MonetizationConfig::augment_args)
            .editable(MonetizationConfig::CONSOLE_EDITABLE)
            .check(check!(MonetizationConfig)),
        SectionSpec::new("notify", NotifyConfig::augment_args)
            .editable(NotifyConfig::CONSOLE_EDITABLE)
            .empty_is_value(NotifyConfig::EMPTY_IS_A_VALUE)
            .check(check!(NotifyConfig, production)),
        SectionSpec::new("admin", AdminConfig::augment_args)
            .editable(AdminConfig::CONSOLE_EDITABLE)
            .empty_is_value(AdminConfig::EMPTY_IS_A_VALUE)
            .check(check!(AdminConfig)),
        SectionSpec::new("feed", FeedConfig::augment_args)
            .processes(WITH_MODELS)
            .editable(FeedConfig::CONSOLE_EDITABLE)
            .check(check!(FeedConfig, production)),
        SectionSpec::new("chat", ChatConfig::augment_args)
            .editable(ChatConfig::CONSOLE_EDITABLE)
            .empty_is_value(ChatConfig::EMPTY_IS_A_VALUE)
            .managed(CHAT_AI_SCREEN)
            .check(check!(ChatConfig)),
        SectionSpec::new("notes", NotesConfig::augment_args)
            .editable(NotesConfig::CONSOLE_EDITABLE)
            .check(check!(NotesConfig)),
        SectionSpec::new("video", VideoConfig::augment_args)
            .editable(VideoConfig::CONSOLE_EDITABLE)
            .check(check!(VideoConfig)),
        SectionSpec::new("search", SearchConfig::augment_args)
            .editable(SearchConfig::CONSOLE_EDITABLE)
            .check(check!(SearchConfig)),
        SectionSpec::new("emoji", EmojiConfig::augment_args)
            .editable(EmojiConfig::CONSOLE_EDITABLE)
            .empty_is_value(EmojiConfig::EMPTY_IS_A_VALUE)
            .check(check!(EmojiConfig)),
        SectionSpec::new("ask", AskConfig::augment_args)
            .editable(AskConfig::CONSOLE_EDITABLE)
            .empty_is_value(AskConfig::EMPTY_IS_A_VALUE)
            .check(check!(AskConfig)),
        SectionSpec::new("plans", PlansConfig::augment_args).editable(PlansConfig::CONSOLE_EDITABLE),
        SectionSpec::new("school", SchoolConfig::augment_args).editable(SchoolConfig::CONSOLE_EDITABLE),
        SectionSpec::new("quest", QuestConfig::augment_args)
            .editable(QuestConfig::CONSOLE_EDITABLE)
            .check(check!(QuestConfig)),
        SectionSpec::new("live", LiveConfig::augment_args)
            .processes(WITH_MEDIA)
            .editable(LiveConfig::CONSOLE_EDITABLE)
            .empty_is_value(LiveConfig::EMPTY_IS_A_VALUE)
            .check(check!(LiveConfig)),
        SectionSpec::new("shorts", ShortsConfig::augment_args)
            .processes(WITH_MEDIA)
            .editable(ShortsConfig::CONSOLE_EDITABLE)
            .check(check!(ShortsConfig)),
        SectionSpec::new("spaces", SpacesConfig::augment_args)
            .editable(SpacesConfig::CONSOLE_EDITABLE)
            .check(check!(SpacesConfig)),
        SectionSpec::new("moments", MomentsConfig::augment_args)
            .editable(MomentsConfig::CONSOLE_EDITABLE)
            .check(check!(MomentsConfig)),
        SectionSpec::new("community", CommunityConfig::augment_args)
            .editable(CommunityConfig::CONSOLE_EDITABLE)
            .check(check!(CommunityConfig)),
        SectionSpec::new("dev", DevConfig::augment_args)
            .editable(DevConfig::CONSOLE_EDITABLE)
            .check(check!(DevConfig, production)),
        SectionSpec::new("federation", FederationConfig::augment_args)
            .editable(FederationConfig::CONSOLE_EDITABLE)
            .check(check!(FederationConfig, production)),
        SectionSpec::new("engagement", EngagementConfig::augment_args)
            .editable(EngagementConfig::CONSOLE_EDITABLE)
            .empty_is_value(EngagementConfig::EMPTY_IS_A_VALUE),
    ]
}

pub fn registry() -> anyhow::Result<Registry> {
    Registry::new(sections())?.with_renamed(RENAMED)?.with_retired(RETIRED)
}

/// Settings that moved, whose old names keep working with a warning.
const RENAMED: &[Renamed] = &[
    // The events of communities are plans.
    Renamed {
        section: "community",
        key: "check_in_code_seconds",
        env: "TOKULY_COMMUNITY_CHECK_IN_CODE_SECONDS",
        now: ("plans", "check_in_code_seconds"),
    },
    // The cut-out became the media domain's, for every editor (#1474).
    Renamed {
        section: "stamp",
        key: "cutout_device",
        env: "TOKULY_STAMP_CUTOUT_DEVICE",
        now: ("media", "cutout_device"),
    },
    Renamed {
        section: "stamp",
        key: "onnxruntime",
        env: "TOKULY_STAMP_ONNXRUNTIME",
        now: ("media", "cutout_onnxruntime"),
    },
    Renamed {
        section: "stamp",
        key: "cutout_models",
        env: "TOKULY_STAMP_CUTOUT_MODELS",
        now: ("media", "cutout_models"),
    },
];

/// Settings that are gone, which an operator's `tokuly.toml` or `.env` may still set.
const RETIRED: &[Retired] = &[
    // Rewinding a stream is HLS over the recorded fragments (#2984).
    Retired { section: "live", key: "playback_url", env: "TOKULY_LIVE_PLAYBACK_URL" },
    // A saved short is a bookmark, and `[engagement] max_bookmarks` counts it (#3054).
    Retired { section: "shorts", key: "max_saves", env: "TOKULY_SHORTS_MAX_SAVES" },
    // A hangout is a group with its voice room, and the group's own limits hold (#3201).
    Retired { section: "spaces", key: "max_hangouts", env: "TOKULY_SPACES_MAX_HANGOUTS" },
    Retired { section: "spaces", key: "max_hangout_members", env: "TOKULY_SPACES_MAX_HANGOUT_MEMBERS" },
    Retired { section: "spaces", key: "max_hangout_memberships", env: "TOKULY_SPACES_MAX_HANGOUT_MEMBERSHIPS" },
];

/// The command line, the environment and `tokuly.toml`, and the console
/// values as read (checked when the state is made).
pub struct Resolved {
    pub registry: Arc<Registry>,
    pub layers: Layers,
    pub file: Option<PathBuf>,
    pub console: HashMap<String, String>,
}

/// How the process started: with the console values, or (the last resort)
/// without them, after the error they were blamed for.
pub enum Started<T> {
    WithConsole(T),
    WithoutConsole(T, anyhow::Error),
}

/// Starts the process (`attempt(true)` with the console values,
/// `attempt(false)` without them). A start that fails with the console
/// values is tried once more with them (the infrastructure may have been
/// away for a moment), then without them; only when that works are they
/// blamed. A start without console values that fails too returns the
/// first error: they were not the cause.
pub async fn start_with_fallback<T, F, Fut>(has_console: bool, mut attempt: F) -> anyhow::Result<Started<T>>
where
    F: FnMut(bool) -> Fut,
    Fut: std::future::Future<Output = anyhow::Result<T>>,
{
    let first = match attempt(true).await {
        Ok(started) => return Ok(Started::WithConsole(started)),
        Err(e) if has_console => e,
        Err(e) => return Err(e),
    };
    tracing::warn!(error = %first, "the server did not start; trying again");
    let again = match attempt(true).await {
        Ok(started) => return Ok(Started::WithConsole(started)),
        Err(e) => e,
    };
    match attempt(false).await {
        Ok(started) => Ok(Started::WithoutConsole(started, again)),
        Err(_) => Err(first),
    }
}

/// [`parse`] without requiring anything: whether every value given parses.
pub fn check_values(argv: &[OsString], state: &State) {
    let cmd = settings::apply(Cli::command(), &state.registry, &state.layers, false).mut_args(|a| a.required(false));
    if let Err(e) = cmd.try_get_matches_from(argv) {
        e.exit();
    }
}

impl Resolved {
    /// Reads every layer but the console's. `argv` is the process's arguments.
    pub fn read(argv: &[OsString]) -> anyhow::Result<Self> {
        let registry = Arc::new(registry()?);
        let mut layers = Layers::default();
        // Lenient: only to learn which settings the command line gives.
        let lenient = Cli::command().mut_args(|a| a.required(false)).ignore_errors(true);
        if let Ok(matches) = lenient.try_get_matches_from(argv) {
            layers.read_cli(&registry, &matches);
        }
        layers.read_env(&registry, |name| std::env::var(name).ok());
        let file = std::env::var_os(CONFIG_ENV).filter(|p| !p.is_empty()).map(PathBuf::from);
        let file = match file {
            Some(path) => match std::fs::read_to_string(&path) {
                Ok(text) => {
                    let (values, renamed) =
                        settings::file::parse_with_warnings(&registry, &text, &path.display().to_string())?;
                    layers.file = values;
                    layers.renamed.extend(renamed);
                    Some(path)
                }
                // Optional: Compose names the file whether or not the operator wrote one.
                Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
                    eprintln!("tokuly: {} does not exist; running without a settings file", path.display());
                    None
                }
                Err(e) => anyhow::bail!("cannot read {} ({CONFIG_ENV}): {e}", path.display()),
            },
            None => None,
        };
        Ok(Self { registry, layers, file, console: HashMap::new() })
    }

    /// The value in force of a `[core]` setting, before the console layer.
    fn core_value(&self, key: &str) -> Option<String> {
        let def = self.registry.get("core", key)?;
        self.layers.effective(def).0.map(str::to_owned)
    }

    /// Adds the console layer from the database (absent before the first migration).
    pub async fn read_console(&mut self) -> anyhow::Result<()> {
        let (Some(url), Some(secret)) = (self.core_value("database_url"), self.core_value("secret")) else {
            return Ok(());
        };
        let db = sqlx::postgres::PgPoolOptions::new()
            .max_connections(1)
            .acquire_timeout(std::time::Duration::from_secs(15))
            .connect(&url)
            .await
            .map_err(|e| anyhow::anyhow!("cannot connect to PostgreSQL to read the console settings: {e}"))?;
        let keys = Keys::new(&secret).with_previous(&self.core_value("secret_previous").unwrap_or_default());
        self.console = settings::store::load(&db, &self.registry, &keys).await?;
        db.close().await;
        Ok(())
    }

    fn production(&self) -> bool {
        self.core_value("env").as_deref() == Some("production")
    }

    /// What the process starts with: the console values of a section that
    /// does not pass its checks with them are set aside (and logged).
    pub fn state(&self) -> State {
        State::with_console(
            self.registry.clone(),
            self.layers.clone(),
            self.console.clone(),
            self.file.clone(),
            self.production(),
        )
    }

    /// The last resort when the server does not start with the console
    /// values at all: every one of them set aside, with `reason`.
    pub fn state_without_console(&self, reason: &str) -> State {
        let mut state = State::new(self.registry.clone(), self.layers.clone(), self.file.clone(), self.production());
        state.rejected_sections = self
            .console
            .keys()
            .filter_map(|id| self.registry.by_id(id))
            .map(|d| (d.section.to_owned(), reason.to_owned()))
            .collect();
        state.rejected = self.console.clone();
        state.without_console = true;
        state
    }
}

/// Parses the command line with every layer of `state` below it as defaults.
pub fn parse(argv: &[OsString], state: &State) -> Cli {
    let cmd = settings::apply(Cli::command(), &state.registry, &state.layers, false);
    let matches = cmd.try_get_matches_from(argv).unwrap_or_else(|e| e.exit());
    Cli::from_arg_matches(&matches).unwrap_or_else(|e| e.exit())
}

impl Resolved {
    /// The settings in force (secrets left out) as a `tokuly.toml` with the source of each.
    pub fn show(&self) -> String {
        let values = self
            .registry
            .defs()
            .iter()
            .filter(|d| !d.secret)
            .filter_map(|d| match self.layers.effective(d) {
                (Some(v), source) if source != Source::Default => {
                    Some((d.id.clone(), (v.to_owned(), format!("from {}", source.label()))))
                }
                _ => None,
            })
            .collect();
        settings::file::export(
            &self.registry,
            &values,
            "The settings in force from the command line, the environment and tokuly.toml\n(console values and secrets are not shown).",
        )
    }
}

#[cfg(test)]
mod tests {
    use tokuly_core::settings::Kind;

    use super::*;

    /// A caller may shorten its deadline, never below a second and never
    /// past the server's; saying nothing gets the server's.
    #[test]
    fn calls_are_held_to_the_api_timeout() {
        let policy = ApiConfig { request_timeout_seconds: 45, ..Default::default() }.deadlines();
        let seconds = std::time::Duration::from_secs;
        assert_eq!(
            (policy.min(), policy.max(), policy.default_timeout()),
            (seconds(1), Some(seconds(45)), Some(seconds(45)))
        );
        assert_eq!(ApiConfig::default().deadlines().max(), Some(seconds(120)));
    }

    /// Environment variables that hold credentials: each must be a secret
    /// (`hide_env_values`), so the console never shows or exports it.
    #[test]
    fn credentials_are_secrets() {
        let registry = registry().unwrap();
        let credential = |env: &str| {
            [
                "SECRET",
                "PASSWORD",
                "API_KEY",
                "PRIVATE_KEY",
                "KEY_P8",
                "SERVICE_ACCOUNT",
                "MEILI_KEY",
                "DATABASE_URL",
                "SMTP_URL",
            ]
            .iter()
            .any(|w| env.contains(w))
        };
        let missing: Vec<&str> = registry
            .defs()
            .iter()
            .filter(|d| credential(&d.env) && d.kind == Kind::Text && !d.secret)
            .map(|d| d.env.as_str())
            .collect();
        assert!(missing.is_empty(), "add `hide_env_values = true` to {missing:?}");
    }

    /// The start-up path: a console value the mailer would refuse does
    /// not reach Core::connect; its section's console values are set aside.
    #[test]
    fn console_values_the_server_cannot_start_with_are_set_aside() {
        let mut resolved = Resolved {
            registry: Arc::new(registry().unwrap()),
            layers: Layers::default(),
            file: None,
            console: HashMap::new(),
        };
        resolved.layers.cli.insert("secret".into(), "0123456789abcdef0123456789abcdef".into());
        resolved.console.insert("mail_from".into(), "not a mailbox".into());
        resolved.console.insert("max_video_hours".into(), "4".into());
        let state = resolved.state();
        assert_eq!(state.layers.console.get("max_video_hours").map(String::as_str), Some("4"));
        assert!(!state.layers.console.contains_key("mail_from"));
        let mail_from = state.registry.get("core", "mail_from").unwrap();
        assert!(
            state.rejection(mail_from).is_some_and(|r| r.contains("TOKULY_MAIL_FROM")),
            "{:?}",
            state.rejection(mail_from)
        );
        // And the command line parses without it. The secret is on the command line so the
        // test does not depend on TOKULY_SECRET being set in the environment.
        let argv: Vec<OsString> =
            ["tokuly", "--secret", "0123456789abcdef0123456789abcdef", "api"].iter().map(Into::into).collect();
        let cli = parse(&argv, &state);
        assert_eq!(cli.core.mail_from, "Tokuly <no-reply@tokuly.localhost>");
        assert_eq!(cli.domains.media.max_video_hours, 4);
    }

    /// What the console must never change: where the server talks to
    /// (and who may talk to it), what it executes and writes to, the egress
    /// guards, the infrastructure, money, and privacy floors.
    const NEVER_FROM_THE_CONSOLE: &[(&str, &str)] = &[
        ("api", "cors_origins"),
        ("realtime", "public_ws_url"),
        ("realtime", "public_wt_url"),
        ("realtime", "allowed_origins"),
        ("realtime", "trusted_proxies"),
        ("core", "trusted_proxies"),
        ("core", "smtp_url"),
        ("core", "rate_limits"),
        ("core", "livekit_url"),
        ("core", "livekit_api_secret"),
        ("chat", "livekit_url"),
        ("chat", "livekit_public_url"),
        ("chat", "livekit_api_key"),
        ("chat", "livekit_api_secret"),
        ("chat", "ai_allow_loopback"),
        ("geo", "geocoder_url"),
        ("geo", "routing_url"),
        ("geo", "weather_url"),
        ("dev", "webhook_allow_private"),
        ("dev", "demo_operators"),
        ("dev", "demo_password"),
        ("feed", "news_allow_loopback"),
        ("feed", "news_feeds"),
        ("identity", "profile_links_allow_loopback"),
        ("identity", "min_age"),
        ("identity", "spotify_client_id"),
        ("identity", "spotify_client_secret"),
        ("notify", "webpush_allow_insecure"),
        ("notify", "webpush_allowed_hosts"),
        ("media", "ffmpeg_path"),
        ("media", "ffprobe_path"),
        ("media", "work_dir"),
        ("live", "recordings_dir"),
        ("live", "mediamtx_api_url"),
        ("live", "mediamtx_rtmp_url"),
        ("live", "mediamtx_hls_url"),
        ("search", "index_prefix"),
        ("quest", "keyspace"),
        ("wallet", "dev_provider"),
        ("wallet", "minor_monthly_limit_yen"),
        ("wallet", "payout_min_age"),
        ("wallet", "payout_minor_per_100_coins"),
        ("wallet", "platform_fee_percent"),
        ("stamp", "fee_percent"),
        ("community", "anonymous_min_members"),
        ("video", "analytics_min_audience"),
    ];

    fn console_editable(def: &tokuly_core::settings::Def) -> bool {
        def.editable && def.managed_at.is_none()
    }

    #[test]
    fn the_console_edits_only_what_domains_allow() {
        let registry = registry().unwrap();
        let editable: Vec<String> = NEVER_FROM_THE_CONSOLE
            .iter()
            .map(|(section, key)| {
                registry.get(section, key).unwrap_or_else(|| panic!("[{section}] {key} does not exist"))
            })
            .filter(|d| console_editable(d))
            .map(|d| d.name())
            .collect();
        assert!(editable.is_empty(), "editable from the console: {editable:?}");
        // Limits and tuning stay editable.
        for (section, key) in [
            ("media", "max_video_hours"),
            ("admin", "moderator_sanctions_per_hour"),
            ("core", "mail_from"),
            ("chat", "max_group_members"),
        ] {
            assert!(console_editable(registry.get(section, key).unwrap()), "[{section}] {key}");
        }
    }

    /// A setting whose description says what an empty value does must
    /// keep an empty variable as that value (`empty_is_a_value`).
    #[test]
    fn documented_empty_values_are_kept() {
        let registry = registry().unwrap();
        let missing: Vec<&str> = registry
            .defs()
            .iter()
            .filter(|d| {
                matches!(d.kind, Kind::Text | Kind::List) && d.default.as_deref().is_some_and(|v| !v.is_empty())
            })
            .filter(|d| d.help.to_lowercase().contains("empty"))
            .filter(|d| !d.empty_is_value)
            .map(|d| d.env.as_str())
            .collect();
        assert!(missing.is_empty(), "list these in EMPTY_IS_A_VALUE: {missing:?}");
    }

    /// Runs [`start_with_fallback`] against scripted attempts; returns the
    /// outcome and the attempts made (`true`: with the console values).
    fn scripted(has_console: bool, results: &[(bool, bool)]) -> (Result<bool, String>, Vec<bool>) {
        let script = std::cell::RefCell::new(results.iter().copied().collect::<std::collections::VecDeque<_>>());
        let made = std::cell::RefCell::new(Vec::new());
        let outcome = futures::executor::block_on(start_with_fallback(has_console, |with| {
            made.borrow_mut().push(with);
            let (expected, ok) = script.borrow_mut().pop_front().expect("an attempt nobody scripted");
            assert_eq!(with, expected, "attempt {} with the console: {with}", made.borrow().len());
            async move { if ok { Ok(()) } else { Err(anyhow::anyhow!("down")) } }
        }));
        let outcome = outcome.map(|started| matches!(started, Started::WithoutConsole(..))).map_err(|e| e.to_string());
        (outcome, made.into_inner())
    }

    #[test]
    fn a_passing_failure_is_retried_with_the_console() {
        // NATS away for a moment: the second try with the console works.
        assert_eq!(scripted(true, &[(true, false), (true, true)]), (Ok(false), vec![true, true]));
    }

    #[test]
    fn the_console_is_blamed_only_when_the_start_works_without_it() {
        assert_eq!(scripted(true, &[(true, false), (true, false), (false, true)]), (Ok(true), vec![true, true, false]));
        // Failing without the console values too: they were not the cause.
        assert_eq!(scripted(true, &[(true, false), (true, false), (false, false)]).0, Err("down".to_owned()));
        // Nothing to blame without console values.
        assert_eq!(scripted(false, &[(true, false)]), (Err("down".to_owned()), vec![true]));
    }

    #[test]
    fn every_setting_has_a_description() {
        let registry = registry().unwrap();
        let missing: Vec<&str> = registry.defs().iter().filter(|d| d.help.is_empty()).map(|d| d.env.as_str()).collect();
        assert!(missing.is_empty(), "document {missing:?}");
    }

    /// `tokuly.example.toml` is what `tokuly config example` writes. Regenerate it
    /// from the repository root with `cargo run --manifest-path backend/Cargo.toml
    /// -p tokuly-server -- config example > tokuly.example.toml.new && mv
    /// tokuly.example.toml.new tokuly.example.toml`: a redirect straight into the
    /// file empties it when the build fails.
    #[test]
    fn the_example_file_is_current() {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../../tokuly.example.toml");
        let current = std::fs::read_to_string(path).unwrap_or_default();
        let generated = settings::file::example(&registry().unwrap());
        // The first line that differs, so the log says what changed even where the build is CI's.
        let differs = current
            .lines()
            .zip(generated.lines())
            .enumerate()
            .find(|(_, (have, want))| have != want)
            .map(|(at, (have, want))| format!("line {}: the file has {have:?}, the settings give {want:?}", at + 1))
            .unwrap_or_else(|| {
                format!(
                    "the file has {} lines, the settings give {}",
                    current.lines().count(),
                    generated.lines().count()
                )
            });
        assert!(
            current == generated,
            "tokuly.example.toml is out of date ({differs}): run `cargo run --manifest-path backend/Cargo.toml -p tokuly-server -- config example > tokuly.example.toml.new && mv tokuly.example.toml.new tokuly.example.toml` from the repository root"
        );
    }

    #[test]
    fn a_file_of_an_earlier_release_still_starts() {
        let registry = registry().unwrap();
        let text = include_str!("../fixtures/settings-v0.3.0-rc.11.toml");
        let (values, warnings) = settings::file::parse_with_warnings(&registry, text, "tokuly.toml").unwrap();
        assert!(values.len() > 450, "{} settings parsed", values.len());
        let mut said: Vec<&str> = warnings.iter().filter_map(|w| w.split(": ").nth(1)).collect();
        said.sort_unstable();
        assert_eq!(
            said,
            [
                "[community] check_in_code_seconds is now [plans] check_in_code_seconds; it is read as that (rename it there)",
                "[live] playback_url is no longer a setting",
                "[shorts] max_saves is no longer a setting",
                "[spaces] max_hangout_members is no longer a setting",
                "[spaces] max_hangout_memberships is no longer a setting",
                "[spaces] max_hangouts is no longer a setting",
            ]
        );
        let layers = Layers { file: values, ..Default::default() };
        for section in registry.sections() {
            settings::check_section(&registry, &layers, section.name, false).unwrap();
        }
    }

    #[test]
    fn the_example_file_parses_when_uncommented() {
        let registry = registry().unwrap();
        let example = settings::file::example(&registry);
        // Each setting's last comment line is `# key = default`.
        let mut text = String::new();
        let mut previous = "";
        for line in example.lines() {
            if line.starts_with('[') {
                text.push_str(line);
                text.push('\n');
            }
            let setting = |l: &str| {
                l.starts_with("# ")
                    && !l.starts_with("# (")
                    && l.contains(" = ")
                    && !l.ends_with("# not set by default")
            };
            if line.is_empty() && setting(previous) {
                text.push_str(previous.trim_start_matches("# "));
                text.push('\n');
            }
            previous = line;
        }
        if previous.starts_with("# ") && !previous.ends_with("# not set by default") {
            text.push_str(previous.trim_start_matches("# "));
        }
        let values = settings::file::parse(&registry, &text, "example").unwrap();
        assert!(values.len() > 300, "{} settings parsed", values.len());
    }
}
