//! [`Core`]: the bundle of shared infrastructure handed to every domain.
use std::{ops::Deref, sync::Arc};

use futures::StreamExt as _;
use serde::Serialize;
use sqlx::PgPool;
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

use crate::{
    analytics::Analytics,
    api_tokens::ApiTokens,
    auth::{AuthLayer, Tokens},
    bus::Bus,
    cache::Cache,
    comment_counts::CommentCounts,
    config::Config,
    content_tables::ContentTables,
    copies::Copies,
    dated::DatedSources,
    db,
    error::AppResult,
    events,
    export::Exporters,
    flags::Flags,
    hashtags::Hashtags,
    job_coverage,
    jobs::{Jobs, failed},
    keys::Keys,
    link_names::LinkNames,
    livekit::LiveKit,
    mail::{self, Mailer},
    model_calls::ModelCalls,
    outings::Outings,
    realtime::{Realtime, TopicGuards},
    saves::Saves,
    settings::{self, Settings},
    staff_changes::StaffChanges,
    staff_looks::StaffLooks,
    storage::Storage,
    subject::Subjects,
    takedown::{self, Takedowns},
    text_tables::TextTables,
    together::TogetherSources,
    view_events::ViewEvents,
    wheres::Wheres,
};

/// How far ahead of the database's clock [`Core::sessions_cut_off`] cuts.
pub const SESSIONS_CUT_OFF_MARGIN: chrono::TimeDelta = chrono::TimeDelta::seconds(2);
/// Broadcast after a console settings change: every process reloads the console layer.
const SETTINGS_CHANGED_SUBJECT: &str = "sys.settings.changed";
/// How often every process looks at the console layer without being told.
const SETTINGS_RECHECK: std::time::Duration = std::time::Duration::from_secs(60);

pub struct CoreInner {
    pub cfg: Config,
    pub keys: Keys,
    pub db: PgPool,
    pub cache: Cache,
    pub bus: Bus,
    pub rt: Realtime,
    pub jobs: Jobs,
    /// The models (ML inference), which the models role runs.
    pub models: ModelCalls,
    pub storage: Storage,
    pub tokens: Tokens,
    /// Where the domain that issues API tokens registers their verifier.
    pub api_tokens: ApiTokens,
    /// State for [`crate::auth::auth_middleware`] on every HTTP router serving RPCs.
    pub auth_layer: AuthLayer,
    pub mail: Mailer,
    pub analytics: Analytics,
    pub search: meilisearch_sdk::client::Client,
    pub http: reqwest::Client,
    /// Voice and video rooms; not configured unless the `TOKULY_LIVEKIT_*`
    /// settings are present.
    pub livekit: LiveKit,
    pub subjects: Subjects,
    /// What a link to one of our own things reads as in a line of text.
    pub link_names: LinkNames,
    /// The domains whose hashtags are found in search.
    pub hashtags: Hashtags,
    /// Which content comes back when its takedown is reversed.
    pub takedowns: Takedowns,
    /// What the domains have that staff see counted.
    pub content_tables: ContentTables,
    /// The tables whose texts have the card of their first link.
    pub text_tables: TextTables,
    /// Which columns repeat addresses of uploads.
    pub copies: Copies,
    /// Where a look of staff at one person goes on record before it is answered.
    pub staff_looks: StaffLooks,
    /// Where changes of staff go on record (the admin domain plugs its audit log in).
    pub staff_changes: StaffChanges,
    pub topic_guards: TopicGuards,
    pub exporters: Exporters,
    /// What the domains have with a date, for the calendar.
    pub dated: DatedSources,
    /// Where people are together right now, for the list of it.
    pub together: TogetherSources,
    /// Where things happened, which the geo domain records and shows.
    pub wheres: Wheres,
    /// How many comments a subject has for one reader.
    pub comment_counts: CommentCounts,
    /// What a person saved, for the domains whose content it is.
    pub saves: Saves,
    /// Where plans lead and who is in them, for trips to one.
    pub outings: Outings,
    pub flags: Flags,
    /// Whether a domain asked for per-view events (see [`crate::view_events`]).
    pub view_events: ViewEvents,
    /// Every setting with where its value comes from; the live ones are read through it.
    pub settings: Settings,
    /// Cancelled when the process is asked to stop; background loops watch it.
    pub shutdown: CancellationToken,
}

/// Cheap to clone; every domain service holds one.
#[derive(Clone)]
pub struct Core(Arc<CoreInner>);

impl Deref for Core {
    type Target = CoreInner;

    fn deref(&self) -> &CoreInner {
        &self.0
    }
}

impl Core {
    /// Connects to every backing service. Fails fast with a readable error
    /// when a required dependency is unreachable.
    pub async fn connect(cfg: Config) -> anyhow::Result<Self> {
        Self::connect_with(cfg, Settings::default()).await
    }

    /// [`Self::connect`] for a process whose settings were resolved from
    /// their layers (the server binary).
    pub async fn connect_with(cfg: Config, settings: Settings) -> anyhow::Result<Self> {
        let cache = Cache::connect(&cfg.valkey_url).await?;
        Self::assemble(cfg, settings, cache).await
    }

    /// [`Self::connect_with`] for a command that must work while Valkey is
    /// unreachable: it is connected to with the first use.
    pub async fn connect_valkey_later(cfg: Config, settings: Settings) -> anyhow::Result<Self> {
        let cache = Cache::connect_later(&cfg.valkey_url)?;
        Self::assemble(cfg, settings, cache).await
    }

    async fn assemble(cfg: Config, settings: Settings, cache: Cache) -> anyhow::Result<Self> {
        cfg.validate()?;
        let keys = Keys::new(&cfg.secret).with_previous(&cfg.secret_previous);
        let written = events::Written::default();
        let db = db::connect(&cfg.database_url, cfg.database_max_connections, written.clone()).await?;
        let cache = cache.with_rate_limits(cfg.rate_limits);
        if !cfg.rate_limits {
            tracing::warn!(
                "request rate limits are OFF (TOKULY_RATE_LIMITS=false): never expose this deployment to the internet"
            );
        }
        let bus = Bus::connect(&cfg.nats_url, &cfg.nats_prefix)
            .await?
            .with_dead_letter_retention(cfg.dead_letter_retention());
        bus.ensure_streams().await?;
        let tokens = Tokens::new(&keys)?.with_cache(cache.clone()).in_namespace(&cfg.nats_prefix);
        let api_tokens = ApiTokens::default();
        let auth_layer = AuthLayer::new(tokens.clone(), cfg.trusted_proxies()?)
            .with_api_tokens(api_tokens.clone(), Some(cache.clone()))
            .with_request_limits(cfg.request_limits(), cache.clone())
            .with_origins(cfg.allowed_origins(&[]));
        let storage = Storage::new(&cfg);
        let mail = Mailer::new(&cfg.smtp_url, &cfg.mail_from)?;
        let analytics = Analytics::new(bus.clone(), &cfg);
        let search = meilisearch_sdk::client::Client::new(&cfg.meili_url, Some(&cfg.meili_key))
            .map_err(|e| anyhow::anyhow!("invalid Meilisearch configuration: {e}"))?;
        let http = reqwest::Client::builder()
            .user_agent("Tokuly/1.0")
            // A host that is down may answer nothing at all: requests of people wait for these.
            .connect_timeout(std::time::Duration::from_secs(5))
            .timeout(std::time::Duration::from_secs(20))
            .build()
            .map_err(|e| anyhow::anyhow!("http client: {e}"))?;
        let livekit = LiveKit::from_config(&cfg)?;
        let models = ModelCalls::new(&cfg.models_url, keys.clone())?;
        let core = Self(Arc::new(CoreInner {
            rt: Realtime::new(bus.clone()),
            jobs: Jobs::new(db.clone()),
            models,
            flags: Flags::new(db.clone()),
            view_events: ViewEvents::default(),
            exporters: Exporters::default(),
            dated: DatedSources::default(),
            together: TogetherSources::default(),
            wheres: Wheres::default(),
            comment_counts: CommentCounts::default(),
            saves: Saves::default(),
            outings: Outings::default(),
            topic_guards: TopicGuards::default(),
            cfg,
            keys,
            subjects: Subjects::new(db.clone()),
            db,
            cache,
            bus,
            storage,
            tokens,
            api_tokens,
            auth_layer,
            mail,
            analytics,
            search,
            http,
            livekit,
            link_names: LinkNames::default(),
            hashtags: Hashtags::default(),
            takedowns: Takedowns::default(),
            content_tables: ContentTables::default(),
            text_tables: TextTables::default(),
            copies: Copies::default(),
            staff_looks: StaffLooks::default(),
            staff_changes: StaffChanges::default(),
            settings,
            shutdown: CancellationToken::new(),
        }));
        failed::register_pruning(&core);
        mail::register_sending(&core);
        core.copies.register(&[takedown::COPIED]);
        tokio::spawn(written.announce(core.bus.clone(), core.shutdown.clone()));
        core.spawn_system_listeners().await?;
        Ok(core)
    }

    /// Process-wide listeners every service needs (settings changes).
    async fn spawn_system_listeners(&self) -> anyhow::Result<()> {
        let mut changed = self
            .bus
            .subscribe(SETTINGS_CHANGED_SUBJECT)
            .await
            .map_err(|e| anyhow::anyhow!("cannot subscribe to system subjects: {e}"))?;
        let core = self.clone();
        tokio::spawn(async move {
            // The broadcast is fire-and-forget: one lost while NATS was away
            // must not leave this process stale, so it also looks every minute.
            let mut every_minute = tokio::time::interval(SETTINGS_RECHECK);
            every_minute.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            every_minute.tick().await;
            loop {
                tokio::select! {
                    _ = core.shutdown.cancelled() => break,
                    message = changed.next() => {
                        if message.is_none() { break }
                    }
                    _ = every_minute.tick() => {}
                }
                if let Err(e) = core.reload_settings().await {
                    tracing::warn!(error = %e, "settings: reloading the console layer failed");
                }
            }
        });
        Ok(())
    }

    /// Where `tokuly sessions revoke-all` cuts: the database's clock (that of
    /// every `created_at`), not the operator's machine's, plus
    /// [`SESSIONS_CUT_OFF_MARGIN`] for the servers that make session IDs
    /// with a clock ahead of it. Who signs in within the margin signs in again.
    pub async fn sessions_cut_off(&self) -> AppResult<crate::time::Time> {
        let now: crate::time::Time = sqlx::query_scalar("SELECT now()").fetch_one(&self.db).await?;
        Ok(now + SESSIONS_CUT_OFF_MARGIN)
    }

    /// Reads the console layer of the settings again and applies the live
    /// settings core owns (the rate limits). Does nothing without registered settings.
    pub async fn reload_settings(&self) -> anyhow::Result<()> {
        let Some(state) = self.settings.state() else { return Ok(()) };
        let console = settings::store::load(&self.db, &state.registry, &self.keys).await?;
        // Unchanged (the periodic check): keep the state, and the parses cached for it.
        if !self.settings.needs_reload(&console) {
            return Ok(());
        }
        self.settings.set_console(console);
        if let Some(cfg) = self.settings.current::<Config>("core") {
            self.cache.set_rate_limits(cfg.rate_limits);
        }
        Ok(())
    }

    /// After a console settings change was committed: applies it here and
    /// tells the other processes to do the same.
    pub async fn settings_changed(&self) -> anyhow::Result<()> {
        self.reload_settings().await?;
        if let Err(e) = self.bus.publish(SETTINGS_CHANGED_SUBJECT, String::new()).await {
            tracing::warn!(error = %e, "settings change broadcast failed");
        }
        Ok(())
    }

    /// Does the background jobs of `roles` in this process ([`crate::jobs`])
    /// until it is asked to stop, says so to the other processes and watches
    /// that every kind is done by somebody ([`crate::job_coverage`]). Call
    /// once, after the domains are constructed.
    pub fn start_jobs(&self, roles: &[settings::Process]) {
        let started = self.jobs.start(roles, &self.shutdown);
        tokio::spawn(job_coverage::watch(self.clone(), started));
    }

    /// Emits a domain event outside of a transaction. Prefer
    /// [`events::emit`] with the open transaction when one exists.
    pub async fn emit<T: Serialize + ?Sized>(
        &self,
        topic: &str,
        key: events::Key,
        actor_id: Option<Uuid>,
        data: &T,
    ) -> AppResult<()> {
        events::emit(&self.db, topic, key, actor_id, data).await
    }

    /// Absolute URL of a page of the web app.
    pub fn web_url(&self, page: &crate::pages::PagePath) -> String {
        format!("{}/{}", self.cfg.public_url(), page.as_str().trim_start_matches('/'))
    }
}
