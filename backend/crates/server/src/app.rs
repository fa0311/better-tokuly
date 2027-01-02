//! Wiring: domains, the HTTP application, workers and setup tasks.
use std::{collections::HashSet, net::SocketAddr, time::Duration};

use axum::{
    Json,
    extract::{MatchedPath, State},
    http::StatusCode,
    routing::get,
};
use clap::Args;
use http::{HeaderName, HeaderValue, Method, header};
use tokuly_admin::{Admin, AdminConfig};
use tokuly_ask::{Ask, AskConfig};
use tokuly_chat::{Chat, ChatConfig};
use tokuly_community::{Community, CommunityConfig};
use tokuly_core::{
    Core, analytics, auth::auth_middleware, events, origins::AllowedOrigins, settings::Process,
    validation::RequestChecks,
};
use tokuly_dev::{Dev, DevConfig};
use tokuly_emoji::{Emoji, EmojiConfig};
use tokuly_engagement::{Engagement, EngagementConfig};
use tokuly_federation::{Federation, FederationConfig};
use tokuly_feed::{Feed, FeedConfig};
use tokuly_geo::{Geo, GeoConfig};
use tokuly_identity::{Identity, IdentityConfig};
use tokuly_invites::Invites;
use tokuly_live::{Live, LiveConfig};
use tokuly_media::{Media, MediaConfig};
use tokuly_moments::{Moments, MomentsConfig};
use tokuly_monetization::{Monetization, MonetizationConfig};
use tokuly_notes::{Notes, NotesConfig};
use tokuly_notify::{Notify, NotifyConfig};
use tokuly_plans::{Plans, PlansConfig};
use tokuly_quest::{Quest, QuestConfig};
use tokuly_realtime::{Gateway, RealtimeConfig};
use tokuly_school::{School, SchoolConfig};
use tokuly_search::{Search, SearchConfig};
use tokuly_shorts::{Shorts, ShortsConfig};
use tokuly_social::{Social, SocialConfig};
use tokuly_spaces::{Spaces, SpacesConfig};
use tokuly_stamp::{Stamp, StampConfig};
use tokuly_video::{Video, VideoConfig};
use tokuly_wallet::{Wallet, WalletConfig};
use tower_http::{
    cors::{AllowCredentials, AllowOrigin, CorsLayer},
    trace::TraceLayer,
};

use crate::{
    api_version::{self, versioned},
    health,
    settings::{ApiConfig, ModelsConfig, WorkerConfig},
};

/// Domain-specific settings, flattened into the command line.
#[derive(Args, Clone)]
pub struct DomainConfigs {
    #[command(flatten)]
    pub identity: IdentityConfig,
    #[command(flatten)]
    pub media: MediaConfig,
    #[command(flatten)]
    pub social: SocialConfig,
    #[command(flatten)]
    pub geo: GeoConfig,
    #[command(flatten)]
    pub stamp: StampConfig,
    #[command(flatten)]
    pub wallet: WalletConfig,
    #[command(flatten)]
    pub monetization: MonetizationConfig,
    #[command(flatten)]
    pub notify: NotifyConfig,
    #[command(flatten)]
    pub admin: AdminConfig,
    #[command(flatten)]
    pub feed: FeedConfig,
    #[command(flatten)]
    pub chat: ChatConfig,
    #[command(flatten)]
    pub notes: NotesConfig,
    #[command(flatten)]
    pub video: VideoConfig,
    #[command(flatten)]
    pub search: SearchConfig,
    #[command(flatten)]
    pub emoji: EmojiConfig,
    #[command(flatten)]
    pub ask: AskConfig,
    #[command(flatten)]
    pub plans: PlansConfig,
    #[command(flatten)]
    pub school: SchoolConfig,
    #[command(flatten)]
    pub quest: QuestConfig,
    #[command(flatten)]
    pub live: LiveConfig,
    #[command(flatten)]
    pub shorts: ShortsConfig,
    #[command(flatten)]
    pub spaces: SpacesConfig,
    #[command(flatten)]
    pub moments: MomentsConfig,
    #[command(flatten)]
    pub community: CommunityConfig,
    #[command(flatten)]
    pub dev: DevConfig,
    #[command(flatten)]
    pub federation: FederationConfig,
    #[command(flatten)]
    pub engagement: EngagementConfig,
    #[command(flatten)]
    pub realtime: RealtimeConfig,
}

/// Every domain, constructed once and shared by the API and the workers.
#[derive(Clone)]
pub struct Domains {
    pub media: Media,
    pub identity: Identity,
    pub social: Social,
    pub geo: Geo,
    pub stamp: Stamp,
    pub wallet: Wallet,
    pub monetization: Monetization,
    pub notify: Notify,
    pub admin: Admin,
    pub feed: Feed,
    pub chat: Chat,
    pub notes: Notes,
    pub video: Video,
    pub search: Search,
    pub emoji: Emoji,
    pub ask: Ask,
    pub plans: Plans,
    pub school: School,
    pub quest: Quest,
    pub live: Live,
    pub shorts: Shorts,
    pub spaces: Spaces,
    pub invites: Invites,
    pub moments: Moments,
    pub community: Community,
    pub dev: Dev,
    pub federation: Federation,
    pub engagement: Engagement,
    pub gateway: Gateway,
}

impl Domains {
    /// Constructs the domains in dependency order. Construction also registers
    /// each domain's hooks (profile extensions, subject resolvers, exporters).
    pub fn new(core: Core, cfg: DomainConfigs) -> anyhow::Result<Self> {
        let media = Media::new(core.clone(), cfg.media)?;
        let identity = Identity::new(core.clone(), cfg.identity)?;
        let social = Social::new(core.clone(), identity.clone(), cfg.social)?;
        let geo = Geo::new(core.clone(), identity.clone(), cfg.geo, &social)?;
        let wallet = Wallet::new(core.clone(), identity.clone(), cfg.wallet)?;
        let monetization = Monetization::new(core.clone(), identity.clone(), cfg.monetization)?;
        let stamp = Stamp::new(core.clone(), identity.clone(), cfg.stamp)?;
        let notify = Notify::new(core.clone(), identity.clone(), cfg.notify)?;
        let admin = Admin::new(core.clone(), identity.clone(), cfg.admin)?;
        let feed = Feed::new(core.clone(), identity.clone(), geo.clone(), cfg.feed)?;
        let chat = Chat::new(core.clone(), identity.clone(), &social, cfg.chat)?;
        chat.show_bot_pictures(media.clone());
        let notes = Notes::new(core.clone(), identity.clone(), cfg.notes)?;
        let video = Video::new(core.clone(), identity.clone(), cfg.video)?;
        let search = Search::new(core.clone(), identity.clone(), cfg.search)?;
        let emoji = Emoji::new(core.clone(), identity.clone(), cfg.emoji)?;
        let ask = Ask::new(core.clone(), identity.clone(), cfg.ask)?;
        let plans = Plans::new(core.clone(), identity.clone(), cfg.plans)?;
        let school = School::new(core.clone(), identity.clone(), cfg.school)?;
        let quest = Quest::new(core.clone(), identity.clone(), cfg.quest)?;
        let live = Live::new(core.clone(), identity.clone(), cfg.live, wallet.clone(), media.clone())?;
        let shorts = Shorts::new(core.clone(), identity.clone(), cfg.shorts, media.ffmpeg())?;
        let spaces = Spaces::new(core.clone(), identity.clone(), cfg.spaces)?;
        let invites = Invites::new(core.clone());
        spaces.open_to_links(&invites);
        school.open_to_links(&invites);
        let moments = Moments::new(core.clone(), identity.clone(), cfg.moments, media.clone())?;
        let community = Community::new(core.clone(), identity.clone(), plans.clone(), cfg.community)?;
        // From here on `tkl_…` bearer tokens authenticate.
        let dev = Dev::new(core.clone(), identity.clone(), cfg.dev)?;
        let federation = Federation::new(core.clone(), identity.clone(), cfg.federation)?;
        // After every domain that owns subjects: engagement only fills in the
        // subject types nobody else registered a resolver for.
        let engagement = Engagement::new(core.clone(), identity.clone(), cfg.engagement)?;
        // Anonymous connections follow content topics only where guests are let in: the same setting as
        // the RPC gate (`RequestChecks::guests` below).
        core.topic_guards.let_guests_in(identity.cfg.guests_may_view());
        let gateway = Gateway::new(core.clone(), cfg.realtime)?;
        let domains = Self {
            media,
            identity,
            social,
            geo,
            stamp,
            wallet,
            monetization,
            notify,
            admin,
            feed,
            chat,
            notes,
            video,
            search,
            emoji,
            ask,
            plans,
            school,
            quest,
            live,
            shorts,
            spaces,
            invites,
            moments,
            community,
            dev,
            federation,
            engagement,
            gateway,
        };
        crate::bridges::connect(&core, &domains);
        Ok(domains)
    }

    /// Every RPC service of every domain on one Connect router.
    pub(crate) fn connect_router(&self) -> connectrpc::Router {
        let mut router = connectrpc::Router::new();
        router = self.identity.register(router);
        router = self.media.register(router);
        router = self.social.register(router);
        router = self.geo.register(router);
        router = self.stamp.register(router);
        router = self.wallet.register(router);
        router = self.notify.register(router);
        router = self.admin.register(router);
        router = self.feed.register(router);
        router = self.chat.register(router);
        router = self.notes.register(router);
        router = self.video.register(router);
        router = self.search.register(router);
        router = self.emoji.register(router);
        router = self.ask.register(router);
        router = self.plans.register(router);
        router = self.school.register(router);
        router = self.quest.register(router);
        router = self.live.register(router);
        router = self.shorts.register(router);
        router = self.spaces.register(router);
        router = self.invites.register(router);
        router = self.moments.register(router);
        router = self.community.register(router);
        router = self.dev.register(router);
        router = self.federation.register(router);
        router = self.engagement.register(router);
        router = self.gateway.register(router);
        router
    }
}

/// All PostgreSQL migrations, embedded at compile time from `backend/migrations`.
static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("../../migrations");

/// ClickHouse schema files, embedded from `backend/clickhouse` (applied in
/// order): the shared event tables, then what the domains keep there.
fn clickhouse_schema() -> Vec<(&'static str, &'static str)> {
    let mut schema = vec![("0001_events", include_str!("../../../clickhouse/0001_events.sql"))];
    schema.extend_from_slice(tokuly_geo::CLICKHOUSE_SCHEMA);
    schema
}

/// One-time and idempotent setup: database migrations, analytics schema,
/// buckets, streams, and the first admin.
pub async fn migrate(core: &Core, domains: &Domains) -> anyhow::Result<()> {
    tokuly_core::db::migrate(&core.db, &MIGRATOR).await?;
    tracing::info!("database migrations applied");
    domains.dev.read_earlier_oauth_records().await.map_err(|e| anyhow::anyhow!("OAuth records: {e}"))?;
    domains.dev.place_webhooks().await.map_err(|e| anyhow::anyhow!("destinations of webhooks: {e}"))?;
    core.bus.ensure_streams().await?;
    core.storage.ensure_buckets().await?;
    tracing::info!("object storage buckets ready");
    match analytics::apply_schema(&core.cfg, &clickhouse_schema()).await {
        Ok(()) => tracing::info!("analytics schema applied"),
        // Analytics is not required to serve users; keep going and say so.
        Err(e) => {
            tracing::warn!(error = %e, "analytics schema not applied; dashboards will be empty until ClickHouse is reachable")
        }
    }
    match domains.search.setup().await {
        Ok(()) => tracing::info!("search indexes ready"),
        // Search is not required to serve users; the indexer creates the indexes when the engine is back.
        Err(e) => {
            tracing::warn!(error = %e, "search indexes not prepared; search stays empty until Meilisearch is reachable")
        }
    }
    // Country and prefecture boundaries for footprints, bundled with the binary.
    domains.geo.seed_regions().await.map_err(|e| anyhow::anyhow!("could not load the map regions: {e}"))?;
    tracing::info!("map regions ready");
    // The account named by TOKULY_ADMIN_USER, if it already exists; otherwise
    // the admin worker promotes it when it signs up.
    if let Err(e) = domains.admin.grant_bootstrap_admin().await {
        tracing::warn!(error = %e, "could not grant the admin role");
    }
    Ok(())
}

/// The roles that work behind the API and the gateway: `tokuly all` is all of them.
pub const BACKGROUND_ROLES: &[Process] = &[Process::Worker, Process::Media, Process::Models];

/// Starts what `roles` do in the background. Which jobs a role does is said by
/// the jobs' kinds (`tokuly_core::jobs::JobKind`), and which models are run by
/// the domains that own one (`tokuly_core::model_calls`), nowhere here.
pub fn spawn_roles(core: &Core, domains: &Domains, roles: &[Process]) {
    if roles.contains(&Process::Worker) {
        spawn_workers(core, domains);
    }
    if roles.contains(&Process::Media) {
        domains.media.find_video_encoder();
        domains.media.keep_scratch_tidy();
    }
    if roles.contains(&Process::Models) {
        core.models.start_here();
    }
    core.start_jobs(roles);
}

/// Starts the outbox relay and every event consumer and timer: what the
/// worker role does besides its jobs.
pub(crate) fn spawn_workers(core: &Core, domains: &Domains) {
    tokio::spawn(events::run_outbox_relay(core.db.clone(), core.bus.clone(), core.shutdown.clone()));
    tokio::spawn(tokuly_core::backlog::report(core.db.clone(), core.bus.clone(), core.shutdown.clone()));
    let bus = core.bus.clone();
    tokio::spawn(async move { tokuly_core::jobs::warn_of_jobs_left_on_the_bus(&bus).await });
    let analytics = core.analytics.clone();
    let cancel = core.shutdown.clone();
    tokio::spawn(async move { analytics.run_sink(cancel).await });
    domains.identity.spawn_workers();
    domains.media.spawn_workers();
    domains.social.spawn_workers();
    domains.geo.spawn_workers();
    domains.stamp.spawn_workers();
    domains.wallet.spawn_workers();
    domains.monetization.spawn_workers();
    domains.notify.spawn_workers();
    domains.admin.spawn_workers();
    domains.feed.spawn_workers();
    domains.chat.spawn_workers();
    domains.notes.spawn_workers();
    domains.video.spawn_workers();
    domains.search.spawn_workers();
    domains.emoji.spawn_workers();
    domains.ask.spawn_workers();
    domains.plans.spawn_workers();
    domains.school.spawn_workers();
    domains.quest.spawn_workers();
    domains.live.spawn_workers();
    domains.shorts.spawn_workers();
    domains.spaces.spawn_workers();
    domains.moments.spawn_workers();
    domains.community.spawn_workers();
    domains.dev.spawn_workers();
    domains.federation.spawn_workers();
    domains.engagement.spawn_workers();
    tracing::info!("workers started");
}

/// A page of any origin may call the API and read the answer; only Tokuly's
/// own (`own`) send their cookies along. What the others may do is decided
/// where every request passes ([`auth_middleware`]), not by the browser.
fn cors_layer(own: AllowedOrigins) -> CorsLayer {
    let credentials = AllowCredentials::predicate(move |origin: &HeaderValue, _| {
        origin.to_str().is_ok_and(|origin| own.allows(origin))
    });
    CorsLayer::new()
        .allow_origin(AllowOrigin::mirror_request())
        .allow_credentials(credentials)
        .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
        .allow_headers([
            header::CONTENT_TYPE,
            header::AUTHORIZATION,
            header::ACCEPT,
            HeaderName::from_static("connect-protocol-version"),
            HeaderName::from_static("connect-timeout-ms"),
            HeaderName::from_static("connect-accept-encoding"),
            HeaderName::from_static("connect-content-encoding"),
            HeaderName::from_static("grpc-timeout"),
            HeaderName::from_static("x-grpc-web"),
            HeaderName::from_static("x-user-agent"),
            HeaderName::from_static("x-tokuly-client"),
            api_version::HEADER_NAME,
        ])
        .expose_headers([
            HeaderName::from_static("x-tokuly-error"),
            api_version::HEADER_NAME,
            HeaderName::from_static("grpc-status"),
            HeaderName::from_static("grpc-message"),
            HeaderName::from_static("grpc-status-details-bin"),
            HeaderName::from_static("connect-content-encoding"),
            // What a client of the developer platform reads: its rate limit,
            // the scope a refused call needed, and when to try again.
            HeaderName::from_static("x-ratelimit-limit"),
            HeaderName::from_static("x-ratelimit-remaining"),
            HeaderName::from_static("x-ratelimit-reset"),
            HeaderName::from_static("x-tokuly-scope"),
            header::WWW_AUTHENTICATE,
            header::RETRY_AFTER,
        ])
        .max_age(Duration::from_secs(7200))
}

async fn healthz() -> &'static str {
    "ok"
}

/// Readiness: can this instance reach its dependencies?
async fn readyz(State(core): State<Core>) -> (StatusCode, Json<serde_json::Value>) {
    let postgres = tokuly_core::db::ping(&core.db).await;
    let valkey = core.cache.answers().await;
    let nats = core.bus.client.connection_state() == tokuly_core::bus::ConnectionState::Connected;
    let ready = postgres && valkey && nats;
    let status = if ready { StatusCode::OK } else { StatusCode::SERVICE_UNAVAILABLE };
    (status, Json(serde_json::json!({ "ready": ready, "postgres": postgres, "valkey": valkey, "nats": nats })))
}

/// Answers the processes that ask the models, and the health check, until shutdown.
pub async fn serve_models(core: Core, models: ModelsConfig) -> anyhow::Result<()> {
    // "Busy" and "still loading" are answers like any other: who asked logs what it makes of them.
    let trace = TraceLayer::new_for_http().on_failure(());
    let router = health::jobs_router(core.clone()).merge(core.models.router()).layer(trace);
    serve(core, models.listen, "TOKULY_MODELS_LISTEN", router).await
}

/// Serves the health endpoint of a process without an API until shutdown.
pub async fn serve_health(core: Core, worker: WorkerConfig, router: axum::Router) -> anyhow::Result<()> {
    serve(core, worker.health_listen, "TOKULY_WORKER_HEALTH_LISTEN", router).await
}

/// Serves `router` on `listen`, which `setting` names, until shutdown.
async fn serve(core: Core, listen: SocketAddr, setting: &str, router: axum::Router) -> anyhow::Result<()> {
    let listener = tokio::net::TcpListener::bind(listen)
        .await
        .map_err(|e| anyhow::anyhow!("cannot listen on {listen} ({setting}): {e}"))?;
    tracing::info!(%listen, "listening");
    let shutdown = core.shutdown.clone();
    axum::serve(listener, router).with_graceful_shutdown(async move { shutdown.cancelled().await }).await?;
    Ok(())
}

/// Request count, duration and sizes per route (`http.server.request.duration`
/// and its siblings, after the OpenTelemetry HTTP semantic conventions). The
/// route is the axum route template, or the RPC's path when it is one of
/// `rpcs`; anything else (a path nobody serves) has none, so the number of
/// series stays bounded whatever callers send. Spans come from the tracing
/// layer, not from here.
fn request_metrics(
    rpcs: HashSet<String>,
) -> opentelemetry_instrumentation_tower::http::server::Layer<
    impl opentelemetry_instrumentation_tower::http::extractors::RouteExtractor<axum::body::Body>,
> {
    opentelemetry_instrumentation_tower::http::server::LayerBuilder::builder()
        .with_tracing(false)
        .with_route_extractor_fn(move |request: &axum::extract::Request| {
            let path = request.uri().path();
            match request.extensions().get::<MatchedPath>() {
                Some(matched) => Some(matched.as_str().to_owned()),
                None => rpcs.contains(path).then(|| path.to_owned()),
            }
        })
        .build()
        .expect("the request metrics layer has nothing that can fail without custom options")
}

/// Refuses a request whose method is not one of HTTP's own (an extension
/// method such as `FOO1`) before it is measured: the request metrics keep
/// `http.request.method` as sent, so each made-up method would add series.
/// No route of the API takes one.
async fn standard_methods(request: axum::extract::Request, next: axum::middleware::Next) -> axum::response::Response {
    const STANDARD: [Method; 9] = [
        Method::GET,
        Method::POST,
        Method::PUT,
        Method::DELETE,
        Method::HEAD,
        Method::OPTIONS,
        Method::PATCH,
        Method::CONNECT,
        Method::TRACE,
    ];
    if STANDARD.contains(request.method()) {
        next.run(request).await
    } else {
        axum::response::IntoResponse::into_response(StatusCode::METHOD_NOT_ALLOWED)
    }
}

pub fn api_router(core: Core, domains: &Domains, api: &ApiConfig) -> axum::Router {
    let connect = domains.connect_router();
    let own_pages = core.cfg.allowed_origins(&api.cors_origins);
    tracing::info!(methods = connect.methods().count(), "RPC methods registered");
    let metrics =
        request_metrics(connect.methods().map(|method| format!("/{}", method.trim_start_matches('/'))).collect());
    axum::Router::new()
        .route("/healthz", get(healthz))
        .route("/readyz", get(readyz))
        .with_state(core.clone())
        // The OAuth endpoints and the API descriptor; they read the client
        // address the auth middleware works out.
        .merge(domains.dev.http_routes())
        // The pictures of link previews, fetched on the viewers' behalf.
        .merge(domains.media.http_routes())
        // The streams of videos with their subtitle tracks listed.
        .merge(domains.video.http_routes())
        // An app opening the web signed in (a one-time code for a cookie).
        .merge(domains.identity.http_routes())
        // ActivityPub: WebFinger and `/ap/*`, for other servers (off unless federation is on).
        .merge(domains.federation.http_routes())
        .fallback_service(
            connect
                .into_axum_service()
                .with_interceptor(
                    // Callers without an account read public content only where the operator lets guests in.
                    RequestChecks::from_descriptors(tokuly_proto::FILE_DESCRIPTOR_SET)
                        .guests(domains.identity.cfg.guests_may_view()),
                )
                .with_deadline_policy(api.deadlines()),
        )
        .layer(axum::middleware::from_fn_with_state(
            core.auth_layer.clone().with_origins(own_pages.clone()),
            auth_middleware,
        ))
        // Live streams in several qualities: several requests a second from every viewer, each with a
        // playback session of its own, so nothing here asks who is signed in.
        .nest("/live/hls", domains.live.playback_routes())
        // Their recordings, for rewinding, likewise.
        .nest("/live/dvr", domains.live.dvr_routes())
        // Our own infrastructure calling in. Both prove who they are in
        // `Authorization` with something that is not a token of ours, so they
        // stay outside the auth middleware; the edge does not pass them on.
        // LiveKit's webhook for audio rooms:
        .merge(domains.spaces.http_routes())
        // The media server asking who may publish and watch a live stream:
        .nest("/hooks/live", domains.live.http_routes())
        .layer(axum::middleware::from_fn(versioned))
        .layer(metrics)
        .layer(axum::middleware::from_fn(standard_methods))
        .layer(TraceLayer::new_for_http())
        .layer(cors_layer(own_pages))
}

pub async fn serve_api(core: Core, domains: Domains, api: ApiConfig) -> anyhow::Result<()> {
    let app = api_router(core.clone(), &domains, &api);
    let listen = api.listen;
    let listener =
        tokio::net::TcpListener::bind(listen).await.map_err(|e| anyhow::anyhow!("cannot listen on {listen}: {e}"))?;
    tracing::info!(%listen, "API listening");
    let shutdown = core.shutdown.clone();
    axum::serve(listener, app.into_make_service_with_connect_info::<SocketAddr>())
        .with_graceful_shutdown(async move { shutdown.cancelled().await })
        .await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use clap::{CommandFactory as _, FromArgMatches as _, Parser as _};
    use tokuly_core::limits;
    use tokuly_media::link_preview::image_proxy::{Kind, proxy_url};
    use tokuly_proto::{
        geo::{LocationSample, ReportLocationsRequest, ReportLocationsResponse},
        identity::{PrivacyChange, UpdateSettingsRequest, UpdateSettingsResponse},
        social::{DiscoverNearbyRequest, DiscoverNearbyResponse},
    };
    use tokuly_testkit::{TestApp, TestUser};
    use tower::ServiceExt as _;

    use super::*;
    use crate::testing::{MIGRATIONS, Settings};

    /// Every request is measured; the route is named only for routes and RPCs
    /// the server has, so a scan of random paths adds no series, and a made-up
    /// method is refused before it is measured.
    #[tokio::test]
    async fn requests_are_measured_by_route_and_unknown_paths_by_none() {
        use opentelemetry_sdk::metrics::{
            InMemoryMetricExporter, PeriodicReader, SdkMeterProvider,
            data::{AggregatedMetrics, MetricData},
        };
        let exporter = InMemoryMetricExporter::default();
        let provider =
            SdkMeterProvider::builder().with_reader(PeriodicReader::builder(exporter.clone()).build()).build();
        opentelemetry::global::set_meter_provider(provider.clone());
        let app = axum::Router::new()
            .route("/healthz", get(|| async { "ok" }))
            .fallback(|| async { StatusCode::NOT_FOUND })
            .layer(request_metrics(HashSet::from(["/tokuly.demo.v1.DemoService/Ping".to_owned()])))
            .layer(axum::middleware::from_fn(standard_methods));
        for path in
            ["/healthz", "/tokuly.demo.v1.DemoService/Ping", "/tokuly.demo.v1.DemoService/Nonsense", "/wp-login.php"]
        {
            let request = axum::http::Request::post(path).body(axum::body::Body::empty()).unwrap();
            app.clone().oneshot(request).await.unwrap();
        }
        for method in ["FOO1", "FOO2"] {
            let request = axum::http::Request::builder().method(method).uri("/healthz").body(axum::body::Body::empty());
            let response = app.clone().oneshot(request.unwrap()).await.unwrap();
            assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED, "{method}");
        }
        provider.force_flush().unwrap();

        let mut routes: Vec<(Option<String>, u64)> = Vec::new();
        for resource in exporter.get_finished_metrics().unwrap() {
            for metric in resource.scope_metrics().flat_map(|scope| scope.metrics()) {
                if metric.name() != "http.server.request.duration" {
                    continue;
                }
                let AggregatedMetrics::F64(MetricData::Histogram(histogram)) = metric.data() else { continue };
                for point in histogram.data_points() {
                    let route =
                        point.attributes().find(|kv| kv.key.as_str() == "http.route").map(|kv| kv.value.to_string());
                    routes.push((route, point.count()));
                }
            }
        }
        routes.sort();
        assert_eq!(
            routes,
            [(None, 2), (Some("/healthz".to_owned()), 1), (Some("/tokuly.demo.v1.DemoService/Ping".to_owned()), 1)]
        );
    }

    /// The API's router holds callers to the overall limits of the settings:
    /// past the default for one address, any RPC is refused before it runs.
    #[tokio::test]
    async fn the_api_holds_callers_to_the_overall_limits() {
        let app = tokuly_testkit::TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let core = app.core.clone();
        let domains = Domains::new(core.clone(), Settings::parse_from(["tokuly"]).domains).expect("domains");
        let router = api_router(core.clone(), &domains, &ApiConfig::default());
        let random = uuid::Uuid::now_v7().as_u128();
        let peer = std::net::IpAddr::from(std::net::Ipv6Addr::new(
            0x2001,
            0xdb8,
            random as u16,
            (random >> 16) as u16,
            0,
            0,
            0,
            1,
        ));
        let call = || {
            // An RPC nobody serves: the limit comes before any handler.
            let request = axum::http::Request::post("/tokuly.nothing.v1.NothingService/Call")
                .header("content-type", "application/json")
                .extension(axum::extract::ConnectInfo(SocketAddr::new(peer, 4000)))
                .body(axum::body::Body::from("{}"))
                .unwrap();
            router.clone().oneshot(request)
        };
        let limit = core.cfg.rate_limit_address_per_minute;
        assert!(limit > 0, "on by default");
        core.cache.hold_minute();
        for _ in 0..limit {
            assert_ne!(call().await.unwrap().status(), StatusCode::TOO_MANY_REQUESTS);
        }
        let refused = call().await.unwrap();
        assert_eq!(refused.status(), StatusCode::TOO_MANY_REQUESTS);
        assert_eq!(refused.headers()["x-tokuly-error"], "RATE_LIMITED");
        assert!(refused.headers().contains_key(header::RETRY_AFTER));
    }

    /// A client of another version is refused before anything of the API
    /// runs: before its token is looked at, on what is open to everyone, and
    /// on the routes beside the RPCs. A browser of another origin (the Studio)
    /// may send its version, and read the refusal.
    #[tokio::test]
    async fn a_client_of_another_version_reaches_nothing() {
        let app = TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let domains = Domains::new(app.core.clone(), Settings::parse_from(["tokuly"]).domains).expect("domains");
        let router = api_router(app.core.clone(), &domains, &ApiConfig::default());
        let ask = |method: Method, path: &'static str, headers: Vec<(&'static str, String)>| {
            let router = router.clone();
            async move {
                let mut request = axum::http::Request::builder().method(method).uri(path);
                for (name, value) in headers {
                    request = request.header(name, value);
                }
                router.oneshot(request.body(axum::body::Body::from("{}")).unwrap()).await.unwrap()
            }
        };
        let own = tokuly_api_version::API_VERSION;
        let json = ("content-type", "application/json".to_owned());
        const OPEN: &str = "/tokuly.identity.v1.AuthService/GetAuthCapabilities";
        const OWN: &str = "/tokuly.identity.v1.AccountService/GetMe";
        for (version, reason) in
            [(format!("{}.9", own.major - 1), "CLIENT_OUTDATED"), (format!("{}.0", own.major + 1), "SERVER_OUTDATED")]
        {
            let version = ("tokuly-api-version", version);
            for (method, path, more) in [
                (Method::POST, OPEN, json.clone()),
                (Method::POST, OWN, ("authorization", "Bearer nonsense".to_owned())),
                (Method::GET, "/healthz", json.clone()),
            ] {
                let origin = ("origin", app.core.cfg.public_url().to_owned());
                let refused = ask(method, path, vec![json.clone(), more, origin, version.clone()]).await;
                assert_eq!(refused.status(), StatusCode::BAD_REQUEST, "{path}");
                assert_eq!(refused.headers()["x-tokuly-error"], reason, "{path}");
                let exposed = refused.headers()["access-control-expose-headers"].to_str().unwrap();
                assert!(exposed.contains("tokuly-api-version") && exposed.contains("x-tokuly-error"), "{exposed}");
            }
        }
        // Its own version, and a caller that names none.
        for version in [vec![json.clone(), ("tokuly-api-version", own.to_string())], vec![json.clone()]] {
            let served = ask(Method::POST, OPEN, version).await;
            assert_eq!(served.status(), StatusCode::OK);
            assert_eq!(served.headers()["tokuly-api-version"], own.to_string());
        }
        // A page of the web from before pages named theirs.
        let page = ask(Method::POST, OPEN, vec![json.clone(), ("x-tokuly-client", "web".to_owned())]).await;
        assert_eq!(page.headers()["x-tokuly-error"], "CLIENT_OUTDATED");
        // Who is no client of ours names none, and what answers is the way in itself: other servers, applications
        // and mini apps, the media servers' callbacks, players, checks of our own.
        for (method, path) in [
            (Method::POST, "/ap/inbox"),
            (Method::GET, "/.well-known/webfinger?resource=acct:a@b"),
            (Method::GET, "/.well-known/nodeinfo"),
            (Method::POST, "/oauth/token"),
            (Method::GET, "/.well-known/oauth-authorization-server"),
            (Method::POST, tokuly_spaces::WEBHOOK_PATH),
            (Method::POST, "/hooks/live/auth"),
            (Method::GET, "/live/hls/nothing/index.m3u8"),
            (Method::GET, "/healthz"),
            (Method::GET, "/readyz"),
        ] {
            let served = ask(method, path, vec![json.clone()]).await;
            let reason = served.headers().get("x-tokuly-error").map(|reason| reason.to_str().unwrap().to_owned());
            assert!(!matches!(reason.as_deref(), Some("CLIENT_OUTDATED" | "SERVER_OUTDATED")), "{path}");
        }
        let preflight = vec![
            ("origin", app.core.cfg.public_url().to_owned()),
            ("access-control-request-method", "POST".to_owned()),
            ("access-control-request-headers", "tokuly-api-version".to_owned()),
        ];
        let allowed = ask(Method::OPTIONS, OPEN, preflight).await;
        let allowed = allowed.headers()["access-control-allow-headers"].to_str().unwrap().to_owned();
        assert!(allowed.contains("tokuly-api-version"), "{allowed}");
    }

    /// A page under a Japanese name sends its name in ASCII, whichever way the operator wrote it.
    #[tokio::test]
    async fn every_page_may_call_and_only_our_own_send_cookies() {
        let app = tokuly_testkit::TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let added = ["https://とくりー.ゆき.com/".to_owned(), String::new()];
        let router = axum::Router::new()
            .route("/", axum::routing::get(|| async {}))
            .layer(cors_layer(app.core.cfg.allowed_origins(&added)));
        for (origin, own) in [
            ("https://xn--y8j6b9ett.xn--w8j2f.com", true),
            (app.core.cfg.public_url(), true),
            ("https://xn--w8j2f.com", false),
            ("null", false),
        ] {
            let request = axum::http::Request::get("/").header("origin", origin).body(axum::body::Body::empty());
            let response = router.clone().oneshot(request.unwrap()).await.unwrap();
            let answer = |name: &str| response.headers().get(name).map(|value| value.to_str().unwrap().to_owned());
            assert_eq!(answer("access-control-allow-origin").as_deref(), Some(origin));
            assert_eq!(answer("access-control-allow-credentials").as_deref(), own.then_some("true"), "{origin}");
        }
    }

    /// The whole router, with the session cookie of somebody signed in on the web.
    #[tokio::test]
    async fn another_site_cannot_use_the_session_of_who_visits_it() {
        const REFRESH: &str = "/tokuly.identity.v1.AuthService/RefreshToken";
        let app = tokuly_testkit::TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let domains =
            Domains::new(app.core.clone(), Settings::parse_from(["tokuly"]).domains).expect("the domains start");
        let added =
            ApiConfig { cors_origins: vec!["https://とくりー.ゆき.com".to_owned()], ..ApiConfig::default() };
        let router = api_router(app.core.clone(), &domains, &added);
        let user = app.user("visitor").await;
        let row = tokuly_identity::users::get(&app.core, user.id).await.unwrap();
        let web = app.identity.create_session(&row, None, &Default::default()).await.unwrap();
        let ask = |origin: &str, path: &str, more: Vec<(&'static str, String)>| {
            let mut request = axum::http::Request::post(path)
                .header("content-type", "application/json")
                .header("tokuly-api-version", tokuly_api_version::API_VERSION.to_string())
                .header("x-tokuly-client", "web")
                .header("origin", origin);
            for (name, value) in more {
                request = request.header(name, value);
            }
            let request = request
                .extension(axum::extract::ConnectInfo(SocketAddr::new(app.ip, 4000)))
                .body(axum::body::Body::from("{}"))
                .unwrap();
            let router = router.clone();
            async move {
                let response = router.oneshot(request).await.unwrap();
                let reason = response.headers().get("x-tokuly-error").map(|reason| reason.to_str().unwrap().to_owned());
                (response.status().as_u16(), reason, response.headers().contains_key("set-cookie"))
            }
        };
        let session = || vec![("authorization", format!("Bearer {}", user.token))];
        let foreign = (403, Some("ORIGIN_NOT_ALLOWED".to_owned()), false);
        const ME: &str = "/tokuly.identity.v1.AccountService/GetMe";
        assert_eq!(ask("https://evil.example", ME, session()).await, foreign);
        assert_eq!(ask("https://xn--y8j6b9ett.xn--w8j2f.com", ME, session()).await.0, 200);
        // The cookie alone: only our own page has it looked at.
        let cookie = || vec![("cookie", format!("tokuly_rt={}", web.refresh_token))];
        assert_eq!(ask("https://evil.example", REFRESH, cookie()).await, foreign);
        assert_eq!(ask("https://xn--y8j6b9ett.xn--w8j2f.com", REFRESH, cookie()).await, (200, None, true));
    }

    /// The pictures of link previews are served by the API's router, behind
    /// the auth layer: it is what tells the route the client's address.
    #[tokio::test]
    async fn link_preview_pictures_are_routed_with_the_client_address() {
        let app = tokuly_testkit::TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let core = app.core.clone();
        let domains = Domains::new(core.clone(), Settings::parse_from(["tokuly"]).domains).expect("domains");
        let router = api_router(core.clone(), &domains, &ApiConfig::default());
        let get = |path: String, peer: std::net::IpAddr| {
            let router = router.clone();
            async move {
                let request = axum::http::Request::get(path)
                    .extension(axum::extract::ConnectInfo(SocketAddr::new(peer, 4000)))
                    .body(axum::body::Body::empty())
                    .unwrap();
                let response = router.oneshot(request).await.unwrap();
                let cache = response.headers().get("cache-control").map(|v| v.to_str().unwrap().to_owned());
                (response.status().as_u16(), cache)
            }
        };
        // A signed URL of a picture on an address the egress guard refuses:
        // answered by the route ("nothing to show", remembered for a while),
        // not by the Connect fallback.
        let target = format!("http://169.254.169.254/{}.png", uuid::Uuid::now_v7());
        let proxied = proxy_url(&core, Kind::Image, &target);
        let path = proxied[proxied.find("/media/link-image/").unwrap()..].to_owned();
        // Of 240.0.0.0/4, which is reserved: no other run uses up its limit.
        let peer = std::net::IpAddr::V4((0xf000_0000 | (uuid::Uuid::now_v7().as_u128() as u32 >> 4)).into());
        assert_eq!(get(path.clone(), peer).await, (404, Some("public, max-age=1800".to_owned())));

        // The client's address reaches the per-client limit: once it is used
        // up, a miss is turned away (and not remembered).
        core.cache.wait_for_counts();
        for _ in 0..120 {
            let _ = core.cache.rate_limit(limits::MEDIA_LINK_IMAGE_CLIENT, peer, 120, Duration::from_secs(60)).await;
        }
        let other = format!("http://169.254.169.254/{}.png", uuid::Uuid::now_v7());
        let proxied = proxy_url(&core, Kind::Image, &other);
        let busy = proxied[proxied.find("/media/link-image/").unwrap()..].to_owned();
        assert_eq!(get(busy, peer).await, (503, Some("no-store".to_owned())));
        core.cache.del(&limits::MEDIA_LINK_IMAGE_CLIENT.key(peer)).await.unwrap();
    }

    /// What a media process takes: everything that runs ffmpeg or decodes
    /// media, and nothing a worker process can do.
    #[tokio::test]
    async fn the_media_role_does_the_media_jobs_and_the_worker_role_the_others() {
        let app = TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let _domains = Domains::new(app.core.clone(), Settings::parse_from(["tokuly"]).domains).expect("domains");
        let of = |role| {
            let kinds = app.core.jobs.declared().into_iter().filter(|kind| kind.role() == role);
            kinds.map(|kind| kind.name()).collect::<std::collections::BTreeSet<_>>()
        };
        let media = [
            "live.archive",
            "live.clip",
            "live.ladder",
            "media.process",
            "media.remote_picture",
            "media.remote_video",
            "media.transcode",
            "media.unseal",
            "moments.vlog.day",
            "shorts.cover",
        ];
        assert_eq!(of(Process::Media), media.into());
        let models = ["media.screen", "media.screen_backfill", "media.screen_remote"];
        assert_eq!(of(Process::Models), models.into(), "only it loads a model");
        let worker = of(Process::Worker);
        assert!(worker.contains("notify.push") && worker.contains("chat.notices"), "{worker:?}");
        let timers = ["chat.ringing", "geo.sos", "live.reconcile", "media.janitor", "shorts.flush", "feed.retention"];
        assert!(timers.iter().all(|kind| worker.contains(kind)), "{worker:?}");
        assert!(
            app.core.jobs.declared().iter().all(|kind| BACKGROUND_ROLES.contains(&kind.role())),
            "`tokuly all` does every kind"
        );
    }

    /// The dashboard shows what every domain has, under names the web has
    /// words for (`dashboard.content.names`), from tables that exist.
    #[tokio::test]
    async fn the_dashboard_counts_the_content_of_every_domain() {
        let app = TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let _domains = Domains::new(app.core.clone(), Settings::parse_from(["tokuly"]).domains).expect("domains");
        let counts = app.core.content_tables.count(&app.core.db).await.unwrap();
        let words = include_str!("../../../../apps/web/src/i18n/en/admin.ts");
        let words = words.split_once("approximate: \"").unwrap().1.split_once("names: {").unwrap().1;
        let words = words.split_once('}').unwrap().0;
        let named: std::collections::BTreeSet<&str> =
            words.lines().filter_map(|line| line.trim().split_once(": ")).map(|(name, _)| name).collect();
        assert_eq!(counts.iter().map(|c| c.name).collect::<std::collections::BTreeSet<_>>(), named);
        assert_eq!(counts.len(), named.len(), "each once");
    }

    /// Everything a suspended account can call with the token its refused
    /// sign-in hands out, over every RPC of the API: `DecisionService`, the
    /// deletion of the account and its taking back, and nothing else. The token goes both ways a caller could try it, as the
    /// session's and in the request.
    #[tokio::test]
    async fn a_suspended_account_reaches_its_decisions_its_deletion_and_no_other_rpc() {
        use tokuly_core::api_access::{Caller, caller_for, classified, open_to_suspended};

        let mut slot = None;
        let app = TestApp::start(MIGRATIONS, |core, _identity, _router| {
            let domains = Domains::new(core.clone(), Settings::parse_from(["tokuly"]).domains).expect("domains");
            let router = domains.connect_router();
            slot = Some(domains);
            router
        })
        .await;
        // A walk over the whole API from one address.
        app.core.cache.set_rate_limits(false);
        let user = app.user("suspended").await;
        let old_session = user.token.clone();
        let hash = tokuly_identity::password::hash_new("correct horse battery", Default::default()).await.unwrap();
        sqlx::query("UPDATE users SET password_hash = $2 WHERE id = $1")
            .bind(user.id)
            .bind(hash)
            .execute(&app.core.db)
            .await
            .unwrap();
        app.identity.set_banned(user.id, Some("テスト")).await.unwrap();
        let sign_in = serde_json::json!({ "identifier": user.handle, "password": "correct horse battery" });
        let (_, _, body) = app.raw("tokuly.identity.v1.AuthService/SignIn", None, &sign_in).await;
        let body: serde_json::Value = serde_json::from_str(&body).unwrap();
        let detail = body["details"][0]["value"].as_str().expect("the refusal's detail");
        let detail = tokuly_core::keys::b64url_decode(&detail.replace('+', "-").replace('/', "_")).expect("base64");
        use buffa::Message as _;
        let token = tokuly_proto::identity::AccountSuspended::decode_from_slice(&detail).unwrap().appeal_token;

        let open: Vec<String> = open_to_suspended().collect();
        assert_eq!(
            open,
            [
                "/tokuly.admin.v1.DecisionService/ListMyDecisions",
                "/tokuly.admin.v1.DecisionService/GetMyDecision",
                "/tokuly.admin.v1.DecisionService/AppealDecision",
                "/tokuly.identity.v1.AccountService/RequestAccountDeletion",
                "/tokuly.identity.v1.AccountService/CancelAccountDeletion",
            ]
        );
        let bearer = |token: &str| TestUser { token: token.to_owned(), ..user.clone() };
        let in_request = serde_json::json!({ "appealToken": token });
        // The deletion asks for the password too, as it does of everybody; nothing else is given for it.
        let with_password = serde_json::json!({ "appealToken": token, "currentPassword": "correct horse battery" });
        let as_session_only = serde_json::json!({ "currentPassword": "correct horse battery" });
        let needs_account = |caller: Caller| caller == Caller::SignedIn || caller.is_staff();
        let mut paths = 0;
        for (path, _) in classified() {
            paths += 1;
            let procedure = path.trim_start_matches('/');
            // As a session it is worth what any made-up one is, everywhere.
            for as_session in [&token, &old_session] {
                if open.contains(&path) {
                    let refused = refusal(&app, procedure, Some(&bearer(as_session)), &as_session_only).await;
                    assert_eq!(refused.as_deref(), Some("unauthenticated"), "{path}");
                    continue;
                }
                let refused = refusal(&app, procedure, Some(&bearer(as_session)), &in_request).await;
                match caller_for(&path) {
                    Some(caller) if needs_account(caller) => {
                        assert_eq!(refused.as_deref(), Some("unauthenticated"), "{path}")
                    }
                    // Read by anybody: without the account, as made up.
                    _ => {
                        let made_up = refusal(&app, procedure, Some(&bearer("made-up")), &in_request).await;
                        assert_eq!(refused, made_up, "{path}");
                    }
                }
            }
            // In the request it opens the five, and nothing that wants an account.
            let refused = refusal(&app, procedure, None, &with_password).await;
            if open.contains(&path) {
                assert_ne!(refused.as_deref(), Some("unauthenticated"), "{path}");
            } else if caller_for(&path).is_some_and(needs_account) {
                assert_eq!(refused.as_deref(), Some("unauthenticated"), "{path}");
            }
        }
        assert!(paths > 600, "the whole API: {paths}");
    }

    /// Over every RPC of the API: what is for staff refuses everybody else,
    /// whatever they send, and leaves nothing in the audit log. A service has
    /// RPCs for staff or for people (announcements have both), so one that was added without
    /// its class does not hide among those that have it.
    #[tokio::test]
    async fn what_is_for_staff_refuses_everybody_else_and_is_classed_as_a_whole() {
        use tokuly_core::api_access::{Caller, caller_for, classified};

        let (app, _domains) = crate::testing::every_domain().await;
        app.core.cache.set_rate_limits(false);
        let user = app.user("curious").await;
        let mut services = std::collections::BTreeMap::<String, Vec<(String, bool)>>::new();
        let mut looks = 0;
        for (path, _) in classified() {
            let caller = caller_for(&path).expect("classified");
            let (service, method) = path.trim_start_matches('/').split_once('/').unwrap();
            services.entry(service.to_owned()).or_default().push((method.to_owned(), caller.is_staff()));
            if !caller.is_staff() {
                continue;
            }
            looks += usize::from(caller == Caller::StaffLook);
            for request in [serde_json::json!({}), serde_json::json!({ "userId": user.id })] {
                let refused = app.call::<_, serde_json::Value>(&path, Some(&user), &request).await.unwrap_err();
                assert_eq!(refused.reason, "FORBIDDEN", "{path}");
            }
            assert_eq!(refusal(&app, &path, None, &serde_json::json!({})).await.as_deref(), Some("unauthenticated"));
        }
        assert!(looks >= 18, "the looks of staff: {looks}");
        for (service, methods) in services {
            let staff = methods.iter().filter(|(_, staff)| *staff).count();
            let mixed = service == "tokuly.admin.v1.AnnouncementService";
            assert!(mixed || staff == 0 || staff == methods.len(), "{service}: {methods:?}");
        }
        let recorded: i64 = sqlx::query_scalar("SELECT count(*) FROM admin_audit_log WHERE actor_id = $1")
            .bind(user.id)
            .fetch_one(&app.core.db)
            .await
            .unwrap();
        assert_eq!(recorded, 0);
    }

    /// Over every RPC of the API: a token is let through with exactly what the
    /// table names, and turned away without it. Whoever classes an RPC is
    /// covered here without writing a test for it.
    #[tokio::test]
    async fn a_token_reaches_what_the_table_says_and_nothing_else() {
        use tokuly_core::api_access::{Access, classified};

        let (app, _domains) = crate::testing::every_domain().await;
        app.core.cache.set_rate_limits(false);
        let everything: Vec<String> = tokuly_dev::scopes::catalogue().into_iter().map(|scope| scope.scope).collect();
        let everything = holder(&app, &everything).await;
        let mut holders = std::collections::BTreeMap::<Vec<String>, TestUser>::new();
        let (mut open, mut closed) = (0, 0);
        for (path, access) in classified() {
            // Every set that is enough for the call, and that with each scope in turn left out.
            let (enough, too_little) = match access {
                Access::SessionOnly => {
                    assert_eq!(
                        turned_away(&app, &path, &everything, &[]).await.as_deref(),
                        Some("SESSION_REQUIRED"),
                        "{path}"
                    );
                    closed += 1;
                    continue;
                }
                Access::AnyToken => (vec![vec!["realtime:read".to_owned()]], Vec::new()),
                Access::AnyScope(scopes) => {
                    let domain = scopes[0].split_once(':').expect("a domain and a power").0;
                    let mut too_little = vec![vec!["emoji:read".to_owned()]];
                    // Reading is too little for a call that writes; for one that reads it is one of those enough.
                    let read = format!("{domain}:read");
                    if !scopes.contains(&read) {
                        too_little.push(vec![read]);
                    }
                    (scopes.into_iter().map(|scope| vec![scope]).collect(), too_little)
                }
                Access::Scopes(scopes) | Access::OwnToken(scopes) => {
                    let without = |left_out: &String| {
                        let kept = scopes.iter().filter(|scope| *scope != left_out).cloned();
                        let other = if left_out.starts_with("emoji:") { "search:read" } else { "emoji:read" };
                        kept.chain([other.to_owned()]).collect::<Vec<_>>()
                    };
                    let mut too_little: Vec<_> = scopes.iter().map(without).collect();
                    // Reading a domain does not write it, and neither gives a power with a name of its own.
                    if let [scope] = scopes.as_slice() {
                        match scope.split_once(':').expect("a domain and a power") {
                            (_, "read") => {}
                            (domain, "write") => too_little.push(vec![format!("{domain}:read")]),
                            (domain, _) => too_little.push(vec![format!("{domain}:write")]),
                        }
                    }
                    (vec![scopes], too_little)
                }
            };
            for scopes in enough.iter().chain(&too_little) {
                if !holders.contains_key(scopes) {
                    holders.insert(scopes.clone(), holder(&app, scopes).await);
                }
            }
            for scopes in &enough {
                assert_eq!(turned_away(&app, &path, &holders[scopes], scopes).await, None, "{path} with {scopes:?}");
            }
            for scopes in &too_little {
                let refused = turned_away(&app, &path, &holders[scopes], scopes).await;
                assert_eq!(refused.as_deref(), Some("INSUFFICIENT_SCOPE"), "{path} with {scopes:?}");
            }
            open += 1;
        }
        assert!(open > 900 && closed > 250, "{open} open, {closed} closed");
    }

    /// Somebody new, calling with a token of theirs that holds `scopes`.
    async fn holder(app: &TestApp, scopes: &[String]) -> TestUser {
        let person = app.user("holder").await;
        let request = serde_json::json!({ "name": "t", "scopes": scopes });
        let created: serde_json::Value =
            app.call("tokuly.dev.v1.TokenService/CreateToken", Some(&person), &request).await.expect("a token");
        TestUser { token: created["secret"].as_str().expect("its secret").to_owned(), ..person }
    }

    /// Why the token of `caller` may not call `path` at all, or `None` when the
    /// call reaches its handler, whatever that says to an empty request.
    /// Asks for nothing, but where the scope that is enough goes by what is asked for: a new plan is
    /// one among friends unless it names a community.
    async fn turned_away(app: &TestApp, path: &str, caller: &TestUser, scopes: &[String]) -> Option<String> {
        let of_a_community = path.ends_with(".PlanService/CreatePlan") && scopes == ["community:write"];
        let request = if of_a_community {
            serde_json::json!({ "communityId": uuid::Uuid::nil() })
        } else {
            serde_json::json!({})
        };
        let (_, headers, _) = app.raw(path.trim_start_matches('/'), Some(caller), &request).await;
        let reason = headers.get(tokuly_core::error::REASON_HEADER)?.to_str().ok()?.to_owned();
        ["SESSION_REQUIRED", "INSUFFICIENT_SCOPE", "TOKEN_NOT_ALLOWED"].contains(&reason.as_str()).then_some(reason)
    }

    /// What needs no account needs no scope either, and answers a token as it
    /// answers nobody; a handle is looked up before it is changed.
    #[tokio::test]
    async fn an_application_reads_the_public_pages_and_checks_a_handle() {
        let (app, _domains) = crate::testing::every_domain().await;
        let scoped = |scopes: &[&str]| scopes.iter().map(|scope| (*scope).to_owned()).collect::<Vec<_>>();
        let call = async |by: &TestUser, method: &str, request: serde_json::Value| {
            app.call::<_, serde_json::Value>(&format!("tokuly.{method}"), Some(by), &request).await
        };
        let nobody = async |method: &str, request: &serde_json::Value| {
            app.call::<_, serde_json::Value>(&format!("tokuly.{method}"), None, request).await.expect("open to anybody")
        };

        // A token of another domain reads the update log and an application's card.
        let plain = holder(&app, &scoped(&["emoji:read"])).await;
        let title = serde_json::json!({ "ja": "おしらせ", "en": "News" });
        let admin = app.user_with_roles("editor", &["admin"]).await;
        let draft = serde_json::json!({ "category": "ANNOUNCEMENT_CATEGORY_UPDATE", "title": title, "summary": title, "body": title });
        let draft = call(&admin, "admin.v1.AnnouncementService/CreateAnnouncement", draft).await.expect("a draft");
        let id = serde_json::json!({ "id": draft["announcement"]["id"] });
        let read = "admin.v1.AnnouncementService/GetAnnouncement";
        assert_eq!(call(&plain, read, id.clone()).await.unwrap_err().reason, "ANNOUNCEMENT_NOT_FOUND", "a draft");
        call(&admin, "admin.v1.AnnouncementService/PublishAnnouncement", id.clone()).await.expect("published");
        let page = call(&plain, read, id.clone()).await.unwrap();
        assert_eq!(page["announcement"]["id"], id["id"]);
        assert_eq!(page, nobody(read, &id).await);
        let listed =
            call(&plain, "admin.v1.AnnouncementService/ListAnnouncements", serde_json::json!({})).await.unwrap();
        assert!(listed["announcements"].as_array().is_some_and(|all| all.iter().any(|one| one["id"] == id["id"])));
        assert_eq!(listed, nobody("admin.v1.AnnouncementService/ListAnnouncements", &serde_json::json!({})).await);

        let dana = app.user("dana").await;
        let registered = serde_json::json!({ "name": "Shop", "redirectUris": ["https://shop.example/back"],
            "scopes": ["notes:read"], "clientType": "APP_CLIENT_TYPE_PUBLIC" });
        let registered = call(&dana, "dev.v1.AppService/CreateApp", registered).await.expect("an application");
        let card = serde_json::json!({ "appId": registered["app"]["id"] });
        let anybodys = nobody("dev.v1.AuthorizationService/GetPublicApp", &card).await;
        let card = call(&plain, "dev.v1.AuthorizationService/GetPublicApp", card).await.unwrap();
        assert_eq!(card, anybodys);
        assert_eq!(card["app"]["name"], "Shop");
        assert!(card["app"].get("redirectUris").is_none(), "the card, not the registration: {card}");

        // A handle: with `identity:read`.
        let handle = serde_json::json!({ "handle": dana.handle });
        let check = "identity.v1.AuthService/CheckHandle";
        assert_eq!(call(&plain, check, handle.clone()).await.unwrap_err().reason, "INSUFFICIENT_SCOPE");
        let reader = holder(&app, &scoped(&["identity:read"])).await;
        let anybodys = nobody(check, &handle).await;
        assert_eq!(anybodys["reason"], "TAKEN");
        assert_eq!(call(&reader, check, handle).await.unwrap(), anybodys);
    }

    /// The error code of a call, or `None` when it is answered. A stream is
    /// asked as one: a plain request to it says nothing about the caller.
    async fn refusal(
        app: &TestApp,
        procedure: &str,
        user: Option<&TestUser>,
        request: &serde_json::Value,
    ) -> Option<String> {
        let (status, _, body) = app.raw(procedure, user, request).await;
        if status == 415 {
            let wait = Duration::from_millis(300);
            return app.stream::<_, serde_json::Value>(procedure, user, request, 1, wait).await.err().map(|e| e.code);
        }
        let body: serde_json::Value = serde_json::from_str(&body).unwrap_or_default();
        (status != 200).then(|| body["code"].as_str().unwrap_or("no code").to_owned())
    }

    /// Every process but that of the models role starts and serves without
    /// the models' files and the ONNX Runtime: they are neither read nor
    /// missed until that role starts.
    #[tokio::test]
    async fn the_api_starts_and_serves_without_the_models_files() {
        let app = TestApp::start(MIGRATIONS, |_, _, router| router).await;
        let core = app.core.clone();
        let missing = std::env::temp_dir().join(format!("tokuly-no-models-{}", uuid::Uuid::now_v7()));
        // Whatever the shell sets (`tools/dev/infra.sh env`) is not a default.
        let command = Settings::command().mut_args(|arg| arg.env(clap::builder::Resettable::Reset));
        let mut cfg = Settings::from_arg_matches(&command.get_matches_from(["tokuly"])).unwrap().domains;
        assert_ne!(cfg.media.cutout_device, tokuly_media::config::CutoutDevice::Off, "on by default");
        cfg.media.cutout_onnxruntime = missing.join("libonnxruntime.so");
        cfg.media.cutout_models = missing.join("cutout");
        assert!(cfg.media.screening_on(), "on by default");
        cfg.media.screening_onnxruntime = missing.join("libonnxruntime.so");
        cfg.media.screening_models = missing.join("screening");
        cfg.feed.news_ranker_onnxruntime = missing.join("libonnxruntime.so");
        cfg.feed.news_ranker_model_dir = Some(missing.join("ranker"));
        cfg.feed.news_ranker_model_sha256 = Some("0".repeat(64));
        let domains = Domains::new(core.clone(), cfg).expect("domains");
        assert_eq!(core.models.registered(), ["cutout", "news-ranker"], "what the models role serves");
        let router = api_router(core.clone(), &domains, &ApiConfig::default());
        let request = axum::http::Request::get("/readyz").body(axum::body::Body::empty()).unwrap();
        assert_eq!(router.oneshot(request).await.unwrap().status(), StatusCode::OK);
        assert!(!missing.exists(), "nothing was fetched");
    }

    /// From an upload to the moderator's screen and back: while nobody showed
    /// it to everyone no moderator comes near it, whatever its score; the
    /// attempt to makes media ask for the case, the case shows the picture
    /// with its scores and where it is, and the decision gives it back.
    #[tokio::test]
    async fn an_upload_that_screening_holds_is_worked_like_any_case() {
        use tokuly_media::{
            assets,
            screening::{Classifier, Scores},
        };
        use tokuly_proto::{admin::*, common::SubjectType, media::AssetPurpose};

        struct Sure;
        #[async_trait::async_trait]
        impl Classifier for Sure {
            fn version(&self) -> &str {
                "sure@1"
            }
            async fn classify(&self, pictures: Vec<image::RgbImage>) -> anyhow::Result<Vec<Scores>> {
                Ok(vec![Scores { sexual: 0.1, violence: 0.99 }; pictures.len()])
            }
        }
        let mut slot = None;
        let app = TestApp::start(MIGRATIONS, |core, _identity, _router| {
            let mut cfg = Settings::parse_from(["tokuly"]).domains;
            // Also where the environment has no model to load: the test brings its own.
            cfg.media.screening_device = tokuly_media::config::ScreeningDevice::Auto;
            let domains = Domains::new(core.clone(), cfg).expect("domains");
            domains.media.set_classifier(std::sync::Arc::new(Sure));
            let router = domains.connect_router();
            slot = Some(domains);
            router
        })
        .await;
        let (core, domains) = (&app.core, slot.unwrap());
        core.storage.ensure_buckets().await.unwrap();
        let (author, moderator) = (app.user("author").await, app.user_with_roles("mod", &["moderator"]).await);

        let file = std::env::temp_dir().join(format!("tokuly-shapes-{}.png", uuid::Uuid::now_v7()));
        image::RgbImage::from_fn(300, 200, |x, y| image::Rgb([x as u8, y as u8, 90])).save(&file).unwrap();
        let purpose = AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE;
        let upload = async || {
            let made = tokuly_media::create_asset_from_file(core, author.id, purpose, &file, "a.png").await.unwrap();
            domains.media.process_now(made.id).await.unwrap();
            domains.media.screen_waiting(made.id).await.unwrap();
            made
        };
        let (asset, for_friends, unseen) = (upload().await, upload().await, upload().await);
        std::fs::remove_file(&file).unwrap();
        let rules: tokuly_proto::notes::GetNoteRulesResponse = app
            .call(
                "tokuly.notes.v1.NoteService/GetNoteRules",
                Some(&author),
                &tokuly_proto::notes::GetNoteRulesRequest::default(),
            )
            .await
            .unwrap();
        let agree = tokuly_proto::notes::AgreeToNoteRulesRequest { version: rules.version, ..Default::default() };
        let _: tokuly_proto::notes::AgreeToNoteRulesResponse =
            app.call("tokuly.notes.v1.NoteService/AgreeToNoteRules", Some(&author), &agree).await.unwrap();
        let request = tokuly_proto::notes::CreateNoteRequest {
            text: "図形".into(),
            asset_ids: vec![asset.id.to_string()],
            visibility: tokuly_proto::common::Visibility::VISIBILITY_PUBLIC.into(),
            ..Default::default()
        };
        let create = "tokuly.notes.v1.NoteService/CreateNote";
        let of_uploads =
            ListCasesRequest { subject_type: SubjectType::SUBJECT_TYPE_UPLOAD.into(), ..Default::default() };

        // One is posted to friends, the other not at all: no case, and the
        // moderators are told no more of them than anyone else.
        let to_friends = tokuly_proto::notes::CreateNoteRequest {
            asset_ids: vec![for_friends.id.to_string()],
            visibility: tokuly_proto::common::Visibility::VISIBILITY_FRIENDS.into(),
            ..request.clone()
        };
        let posted: tokuly_proto::notes::CreateNoteResponse =
            app.call(create, Some(&author), &to_friends).await.expect("the score does nothing there");
        assert!(app.events("media.asset.flagged").await.is_empty());
        let queue: ListCasesResponse =
            app.call("tokuly.admin.v1.ModerationService/ListCases", Some(&moderator), &of_uploads).await.unwrap();
        assert!(queue.cases.is_empty());
        let get = tokuly_proto::media::GetAssetRequest { asset_id: asset.id.to_string(), ..Default::default() };
        let looked_up = app
            .call::<_, tokuly_proto::media::GetAssetResponse>(
                "tokuly.media.v1.MediaService/GetAsset",
                Some(&moderator),
                &get,
            )
            .await;
        assert_eq!(looked_up.unwrap_err().reason, "ASSET_NOT_FOUND");
        let takedown = TakedownContentRequest {
            subject: tokuly_proto::common::SubjectRef {
                r#type: SubjectType::SUBJECT_TYPE_UPLOAD.into(),
                id: unseen.id.to_string(),
                ..Default::default()
            }
            .into(),
            reason: "見ずに削除".into(),
            ..Default::default()
        };
        // Whoever knows its ID can remove it unseen, as anything else; that opens no case to look at it by.
        let taken: TakedownContentResponse =
            app.call("tokuly.admin.v1.ModerationService/TakedownContent", Some(&moderator), &takedown).await.unwrap();
        assert!(!taken.resolved_case.is_set());
        let queue: ListCasesResponse =
            app.call("tokuly.admin.v1.ModerationService/ListCases", Some(&moderator), &of_uploads).await.unwrap();
        assert!(queue.cases.is_empty());

        // Opened to everyone later, the note's picture meets the same gate as a new one.
        let open_up = tokuly_proto::notes::SetNoteVisibilityRequest {
            note_id: posted.note.id.clone(),
            visibility: tokuly_proto::common::Visibility::VISIBILITY_PUBLIC.into(),
            ..Default::default()
        };
        let opened = app
            .call::<_, tokuly_proto::notes::SetNoteVisibilityResponse>(
                "tokuly.notes.v1.NoteService/SetNoteVisibility",
                Some(&author),
                &open_up,
            )
            .await;
        assert_eq!(opened.unwrap_err().reason, "ASSET_BEING_CHECKED");
        // Its friends still see it: what was refused is the wider audience.
        assert!(!assets::find(core, for_friends.id).await.unwrap().unwrap().held);
        assert_eq!(app.events("media.asset.flagged").await.len(), 1);

        let refused = app.call::<_, tokuly_proto::notes::CreateNoteResponse>(create, Some(&author), &request).await;
        assert_eq!(refused.unwrap_err().reason, "ASSET_BEING_CHECKED", "not to everyone");
        assert!(assets::find(core, asset.id).await.unwrap().unwrap().held);
        let flagged = app.events("media.asset.flagged").await.pop().expect("media asks for a case");
        domains.admin.handle_event(flagged).await.unwrap();
        let queue: ListCasesResponse =
            app.call("tokuly.admin.v1.ModerationService/ListCases", Some(&moderator), &of_uploads).await.unwrap();
        assert!(!queue.screening_off);
        let case_id = queue.cases[0].id.clone();
        let get = GetCaseRequest { case_id: case_id.clone(), ..Default::default() };
        let opened: GetCaseResponse =
            app.call("tokuly.admin.v1.ModerationService/GetCase", Some(&moderator), &get).await.unwrap();
        let upload = &opened.uploads[0];
        assert!(upload.held && upload.model == "sure@1" && upload.violence_score > 0.9 && upload.sexual_score < 0.2);
        assert!(upload.shown_in.is_empty(), "the post was refused");
        assert!(upload.viewable);
        let view =
            |asset_id: String| ViewCaseUploadRequest { case_id: case_id.clone(), asset_id, ..Default::default() };
        let method = "tokuly.admin.v1.ModerationService/ViewCaseUpload";
        let refused = app.call::<_, ViewCaseUploadResponse>(method, Some(&author), &view(asset.id.to_string())).await;
        assert!(refused.is_err(), "for moderators only");
        let another = app.call::<_, ViewCaseUploadResponse>(method, Some(&moderator), &view(case_id.clone())).await;
        assert_eq!(another.unwrap_err().reason, "CASE_UPLOAD_NOT_FOUND", "only what belongs to the case");
        let seen: ViewCaseUploadResponse =
            app.call(method, Some(&moderator), &view(asset.id.to_string())).await.unwrap();
        let picture = reqwest::get(&seen.image.as_option().unwrap().url).await.unwrap();
        assert!(picture.status().is_success(), "the moderator sees what nobody else can");
        let looked: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM admin_audit_log WHERE action = 'case.upload_viewed' AND actor_id = $1",
        )
        .bind(moderator.id)
        .fetch_one(&core.db)
        .await
        .unwrap();
        assert_eq!(looked, 1, "who looked is on record");

        let dismiss = ResolveCaseRequest {
            case_id: case_id.clone(),
            action: ModerationActionKind::MODERATION_ACTION_KIND_DISMISS.into(),
            ..Default::default()
        };
        let _: ResolveCaseResponse =
            app.call("tokuly.admin.v1.ModerationService/ResolveCase", Some(&moderator), &dismiss).await.unwrap();
        for event in app.events("admin.content.released").await {
            domains.media.on_hold_event(event).await.unwrap();
        }
        assert!(!assets::find(core, asset.id).await.unwrap().unwrap().held);
        let _: tokuly_proto::notes::CreateNoteResponse =
            app.call(create, Some(&author), &request).await.expect("let go, it can be posted");
        let opened: GetCaseResponse =
            app.call("tokuly.admin.v1.ModerationService/GetCase", Some(&moderator), &get).await.unwrap();
        assert_eq!(opened.uploads[0].shown_in.len(), 1, "the note");
    }

    /// The server plugs the geo domain's check of claimed positions into the
    /// social domain: without it every nearby session and bump is refused.
    #[tokio::test]
    async fn a_real_fix_lets_a_nearby_session_open_there() {
        let app = TestApp::start(MIGRATIONS, |core, _identity, _router| {
            let cfg = Settings::try_parse_from(["tokuly"]).expect("default settings").domains;
            Domains::new(core.clone(), cfg).expect("domains").connect_router()
        })
        .await;
        let aoi = app.user("aoi").await;
        let discoverable = PrivacyChange { nearby_discoverable: Some(true), ..Default::default() };
        let _: UpdateSettingsResponse = app
            .call(
                "tokuly.identity.v1.AccountService/UpdateSettings",
                Some(&aoi),
                &UpdateSettingsRequest { privacy_change: discoverable.into(), ..Default::default() },
            )
            .await
            .unwrap();
        let spot = (35.6595 + rand_offset(aoi.id), 139.7005);
        let open = |at: (f64, f64)| {
            let request = DiscoverNearbyRequest {
                location: tokuly_proto::common::LatLng { lat: at.0, lng: at.1, ..Default::default() }.into(),
                accuracy_meters: 5.0,
                ..Default::default()
            };
            let (app, aoi) = (&app, aoi.clone());
            async move {
                app.stream::<_, DiscoverNearbyResponse>(
                    "tokuly.social.v1.FriendService/DiscoverNearby",
                    Some(&aoi),
                    &request,
                    1,
                    Duration::from_secs(3),
                )
                .await
            }
        };
        assert_eq!(open(spot).await.unwrap_err().reason, "LOCATION_NOT_VERIFIED", "no fix yet");

        let sample = LocationSample {
            position: tokuly_proto::common::LatLng { lat: spot.0, lng: spot.1, ..Default::default() }.into(),
            accuracy_meters: 10.0,
            recorded_at: tokuly_core::time::ts(chrono::Utc::now()),
            foreground: true,
            ..Default::default()
        };
        let reported: ReportLocationsResponse = app
            .call(
                "tokuly.geo.v1.LocationService/ReportLocations",
                Some(&aoi),
                &ReportLocationsRequest { samples: vec![sample], ..Default::default() },
            )
            .await
            .expect("report a fix");
        assert_eq!(reported.accepted_count, 1);

        let first = open(spot).await.expect("a session where the fix is");
        assert_eq!(first.len(), 1, "the first snapshot arrives at once");
        assert_eq!(
            open((spot.0 + 0.05, spot.1)).await.unwrap_err().reason,
            "LOCATION_NOT_VERIFIED",
            "5 km off the fix"
        );
    }

    /// A bot handed over: the server's bridge has chat queue the notice, and
    /// chat's job posts it into the bot's direct conversations only.
    #[tokio::test]
    async fn a_bots_direct_conversations_hear_it_has_a_new_owner() {
        let mut slot = None;
        let app = TestApp::start(MIGRATIONS, |core, _identity, _router| {
            let cfg = Settings::try_parse_from(["tokuly"]).expect("default settings").domains;
            let domains = Domains::new(core.clone(), cfg).expect("domains");
            let router = domains.connect_router();
            slot = Some(domains);
            router
        })
        .await;
        let domains = slot.expect("domains were built");
        let (owen, rita, alice) = (app.user("owen").await, app.user("rita").await, app.user("alice").await);
        let handle = format!("helper_{}", tokuly_core::ids::random_base62(6).to_lowercase());
        let request =
            tokuly_proto::dev::CreateBotRequest { handle, display_name: "Helper".into(), ..Default::default() };
        let created: tokuly_proto::dev::CreateBotResponse =
            app.call("tokuly.dev.v1.BotService/CreateBot", Some(&owen), &request).await.expect("a bot");
        let bot: uuid::Uuid = created.bot.as_option().unwrap().user.as_option().unwrap().id.parse().unwrap();

        // A direct conversation of the bot, and a group it is in.
        let direct = domains.chat.open_direct(bot, alice.id).await.unwrap();
        let group: uuid::Uuid = sqlx::query_scalar(
            "INSERT INTO chat_conversations (kind, name, created_by, member_count) VALUES (2, 'bots', $1, 2) RETURNING id",
        )
        .bind(alice.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
        sqlx::query("INSERT INTO chat_members (conversation_id, user_id) VALUES ($1, $2), ($1, $3)")
            .bind(group)
            .bind(bot)
            .bind(alice.id)
            .execute(&app.core.db)
            .await
            .unwrap();

        // The hand-over's event reaches the developer platform's consumer.
        let event = tokuly_core::events::Event {
            id: uuid::Uuid::now_v7(),
            topic: "dev.bot.transferred".into(),
            actor_id: Some(rita.id),
            occurred_at: chrono::Utc::now(),
            data: serde_json::json!({ "bot_id": bot, "from_id": owen.id, "to_id": rita.id }),
        };
        domains.dev.on_account_event(&event).await.expect("queued");

        // Chat's job worker, as worker processes run it.
        let stop = app.core.shutdown.child_token();
        app.core.jobs.start_kind(<tokuly_chat::Notices as tokuly_core::jobs::Kind>::KIND, &stop);
        let notices = |conversation: uuid::Uuid| {
            let db = app.core.db.clone();
            async move {
                sqlx::query_scalar::<_, String>(
                    "SELECT system->'notice'->>'ja' FROM chat_messages
                     WHERE conversation_id = $1 AND sender_id IS NULL AND system->>'type' = '11'",
                )
                .bind(conversation)
                .fetch_all(&db)
                .await
                .unwrap()
            }
        };
        let started = std::time::Instant::now();
        while notices(direct).await.is_empty() && started.elapsed() < Duration::from_secs(15) {
            tokio::time::sleep(Duration::from_millis(100)).await;
        }
        // Delivered again: nothing new.
        domains.dev.on_account_event(&event).await.expect("queued again");
        tokio::time::sleep(Duration::from_millis(500)).await;
        stop.cancel();
        assert_eq!(notices(direct).await, vec!["このボットの持ち主が変わったよ".to_owned()]);
        assert!(notices(group).await.is_empty(), "groups are not told");
    }

    /// A latitude offset per run (Valkey is shared with other test runs).
    fn rand_offset(id: uuid::Uuid) -> f64 {
        (id.as_u128() % 10_000) as f64 / 100_000.0
    }

    /// An application plans a room with its host's friends invited, and opens none: going on air is another power.
    #[tokio::test]
    async fn a_token_plans_an_audio_room_and_never_goes_live() {
        let (app, _domains) = crate::testing::every_domain().await;
        let (host, friend) = (app.user("host").await, app.user("friend").await);
        let call = async |by: &TestUser, method: &str, request: serde_json::Value| {
            app.call::<_, serde_json::Value>(&format!("tokuly.{method}"), Some(by), &request).await
        };
        for (from, to) in [(&host, &friend), (&friend, &host)] {
            let request = serde_json::json!({ "userId": to.id });
            call(from, "social.v1.FriendService/SendFriendRequest", request).await.expect("friends");
        }
        let token = async |scope: &str| {
            let request = serde_json::json!({ "name": "t", "scopes": [scope] });
            let created = call(&host, "dev.v1.TokenService/CreateToken", request).await.expect("a token");
            TestUser { token: created["secret"].as_str().expect("its secret").to_owned(), ..host.clone() }
        };
        let (planner, writer) = (token("spaces:schedule").await, token("spaces:write").await);
        let schedule = "spaces.v1.SpaceService/ScheduleSpace";
        let at = tokuly_core::time::now() + chrono::Duration::hours(1);
        let plan =
            serde_json::json!({ "title": "作戦会議", "scheduledAt": at.to_rfc3339(), "inviteeIds": [friend.id] });

        let planned = call(&planner, schedule, plan.clone()).await.expect("planned");
        assert_eq!(planned["space"]["state"], "SPACE_STATE_SCHEDULED");
        assert_eq!(planned["space"]["host"]["id"], host.id.to_string());
        assert_eq!(planned.as_object().unwrap().keys().collect::<Vec<_>>(), ["space"], "no way into the audio");
        let id = serde_json::json!({ "spaceId": planned["space"]["id"] });
        let seen = call(&friend, "spaces.v1.SpaceService/GetSpace", id.clone()).await.expect("invited");
        assert_eq!(seen["space"]["viewer"]["invited"], true);

        // Allowed to change rooms, it was not asked about announcing them; and the other way round.
        assert_eq!(call(&writer, schedule, plan).await.unwrap_err().reason, "INSUFFICIENT_SCOPE");
        let cancel = "spaces.v1.SpaceService/CancelSpace";
        assert_eq!(call(&planner, cancel, id.clone()).await.unwrap_err().reason, "INSUFFICIENT_SCOPE");
        let now = serde_json::json!({ "title": "いますぐ" });
        for (method, request) in [("CreateSpace", now), ("StartSpace", id.clone()), ("JoinSpace", id)] {
            let refused = call(&planner, &format!("spaces.v1.SpaceService/{method}"), request).await.unwrap_err();
            assert_eq!(refused.reason, "INSUFFICIENT_SCOPE", "{method}");
        }
    }

    /// Both kinds of room, a call and an audio room, are entered with a token as the person could, and by a
    /// token that was not asked about it, neither.
    #[tokio::test]
    async fn a_token_enters_calls_and_audio_rooms_as_the_person_could() {
        let (app, _domains) = crate::testing::every_domain().await;
        let (host, guest) = (app.user("host").await, app.user("guest").await);
        let call = async |by: &TestUser, method: &str, request: serde_json::Value| {
            app.call::<_, serde_json::Value>(&format!("tokuly.{method}"), Some(by), &request).await
        };
        for (from, to) in [(&host, &guest), (&guest, &host)] {
            let request = serde_json::json!({ "userId": to.id });
            call(from, "social.v1.FriendService/SendFriendRequest", request).await.expect("friends");
        }
        let token = async |of: &TestUser, scopes: &str| {
            let scopes: Vec<&str> = scopes.split(' ').collect();
            let request = serde_json::json!({ "name": "t", "scopes": scopes });
            let created = call(of, "dev.v1.TokenService/CreateToken", request).await.expect("a token");
            TestUser { token: created["secret"].as_str().expect("its secret").to_owned(), ..of.clone() }
        };
        let audio = |answer: &serde_json::Value| {
            assert!(answer["credentials"]["token"].as_str().is_some_and(|token| !token.is_empty()), "{answer}");
        };
        let (hosts, guests) = (token(&host, "spaces:join").await, token(&guest, "spaces:join").await);
        let writer = token(&guest, "spaces:write").await;
        let (space, group) = ("spaces.v1.SpaceService", "spaces.v1.GroupRoomService");

        // A room the person planned is started, and entered as whoever they are in it.
        let at = tokuly_core::time::now() + chrono::Duration::hours(1);
        let plan = serde_json::json!({ "title": "ラジオ", "scheduledAt": at.to_rfc3339() });
        let planned = call(&host, &format!("{space}/ScheduleSpace"), plan).await.expect("planned");
        let id = serde_json::json!({ "spaceId": planned["space"]["id"] });
        audio(&call(&hosts, &format!("{space}/StartSpace"), id.clone()).await.expect("started"));
        let refused = call(&writer, &format!("{space}/JoinSpace"), id.clone()).await.unwrap_err();
        assert_eq!(refused.reason, "INSUFFICIENT_SCOPE", "its words say that it cannot enter");
        let inside = call(&guests, &format!("{space}/JoinSpace"), id.clone()).await.expect("entered");
        audio(&inside);
        assert_eq!(inside["me"]["role"], "SPACE_ROLE_LISTENER");
        let invited = serde_json::json!({ "spaceId": id["spaceId"], "userId": guest.id });
        call(&host, &format!("{space}/InviteToStage"), invited).await.expect("invited");
        let yes = serde_json::json!({ "spaceId": id["spaceId"], "accept": true });
        let spoken = call(&guests, &format!("{space}/RespondToStageInvite"), yes).await.expect("on stage");
        audio(&spoken);
        assert_eq!(spoken["me"]["role"], "SPACE_ROLE_SPEAKER");

        // Whoever may enter may leave, and whoever could leave before still may.
        for leaving in [&guests, &writer] {
            call(leaving, &format!("{space}/LeaveSpace"), id.clone()).await.expect("left");
        }

        // A room on the spot.
        let now = serde_json::json!({ "title": "いますぐ" });
        let refused = call(&writer, &format!("{space}/CreateSpace"), now.clone()).await.unwrap_err();
        assert_eq!(refused.reason, "INSUFFICIENT_SCOPE");
        audio(&call(&guests, &format!("{space}/CreateSpace"), now).await.expect("live"));

        // The voice room of a group of theirs, and nobody else's; which groups they are in is theirs to show.
        let made = serde_json::json!({ "name": "いつもの", "asksFirst": true });
        let made = call(&host, "chat.v1.ConversationService/CreateGroup", made).await.expect("a group");
        let id = serde_json::json!({ "groupId": made["conversation"]["id"] });
        let refused = call(&hosts, &format!("{group}/JoinGroupRoom"), id.clone()).await.unwrap_err();
        assert_eq!(refused.reason, "INSUFFICIENT_SCOPE", "a room of theirs, and one of their chats");
        let (hosts, guests) =
            (token(&host, "spaces:join chat:read").await, token(&guest, "spaces:join chat:read").await);
        audio(&call(&hosts, &format!("{group}/JoinGroupRoom"), id.clone()).await.expect("entered"));
        call(&hosts, &format!("{group}/LeaveGroupRoom"), id.clone()).await.expect("left");
        let person = call(&guest, &format!("{group}/JoinGroupRoom"), id.clone()).await.unwrap_err();
        let theirs = call(&guests, &format!("{group}/JoinGroupRoom"), id).await.unwrap_err();
        assert_eq!(theirs.reason, person.reason, "a token is refused what the person is");

        // A call, with the power it always took.
        let (caller, callee) = (token(&host, "chat:write").await, token(&guest, "chat:write").await);
        let request = serde_json::json!({ "userId": guest.id });
        let opened = call(&host, "chat.v1.ConversationService/OpenDirect", request).await.expect("a conversation");
        let request = serde_json::json!({ "conversationId": opened["conversation"]["id"] });
        let started = call(&caller, "chat.v1.CallService/StartCall", request).await.expect("a call");
        audio(&started);
        let request = serde_json::json!({ "callId": started["call"]["id"] });
        audio(&call(&callee, "chat.v1.CallService/JoinCall", request).await.expect("answered"));
    }

    /// A bot writes where people write (here: a short), answers to its
    /// owner's blocks wherever blocks are checked, carries its new owner's
    /// blocks once handed over, and never earns or spends coins.
    #[tokio::test]
    async fn a_bot_posts_like_a_person_but_never_past_its_owners_blocks_or_for_money() {
        use tokuly_proto::dev::{
            AcceptBotTransferRequest, AcceptBotTransferResponse, CreateBotRequest, CreateBotResponse,
            CreateBotTokenRequest, CreateBotTokenResponse, OfferBotTransferRequest, OfferBotTransferResponse,
        };
        let mut slot = None;
        let app = TestApp::start(MIGRATIONS, |core, _identity, _router| {
            let cfg = Settings::try_parse_from(["tokuly"]).expect("default settings").domains;
            let domains = Domains::new(core.clone(), cfg).expect("domains");
            let router = domains.connect_router();
            slot = Some(domains);
            router
        })
        .await;
        let _domains = slot.expect("domains were built");
        let (owen, rita, alice) = (app.user("owen").await, app.user("rita").await, app.user("alice").await);
        let handle = format!("poster_{}", tokuly_core::ids::random_base62(6).to_lowercase());
        let request = CreateBotRequest { handle, display_name: "Poster".into(), ..Default::default() };
        let created: CreateBotResponse =
            app.call("tokuly.dev.v1.BotService/CreateBot", Some(&owen), &request).await.expect("a bot");
        let bot_id = created.bot.as_option().unwrap().user.as_option().unwrap().id.clone();
        let bot: uuid::Uuid = bot_id.parse().unwrap();
        let token = |scopes: &[&str]| CreateBotTokenRequest {
            bot_id: bot_id.clone(),
            name: "t".into(),
            scopes: scopes.iter().map(|scope| scope.to_string()).collect(),
            ..Default::default()
        };
        let create_token = "tokuly.dev.v1.BotService/CreateBotToken";
        for money in [&["wallet:write"][..], &["shorts:write", "wallet:read"]] {
            let refused = app.call::<_, CreateBotTokenResponse>(create_token, Some(&owen), &token(money)).await;
            assert_eq!(refused.unwrap_err().reason, "SCOPE_NOT_FOR_BOTS", "{money:?}");
        }
        let scopes = ["shorts:write", "video:write", "chat:write", "social:write", "stamp:write"];
        let secret =
            app.call::<_, CreateBotTokenResponse>(create_token, Some(&owen), &token(&scopes)).await.unwrap().secret;
        let as_bot = tokuly_testkit::TestUser { id: bot, token: secret, ..owen.clone() };

        // A channel and a short, made with the bot's token.
        let channel = format!("bot{}", tokuly_core::ids::random_base62(8).to_lowercase());
        let _: serde_json::Value = app
            .call(
                "tokuly.video.v1.ChannelService/CreateChannel",
                Some(&as_bot),
                &serde_json::json!({ "handle": channel, "name": "Bot channel" }),
            )
            .await
            .expect("a bot makes a channel");
        let asset =
            tokuly_media::testing::ready_video(&app.core, bot, tokuly_proto::media::AssetPurpose::ASSET_PURPOSE_SHORT)
                .await
                .unwrap();
        let short: serde_json::Value = app
            .call(
                "tokuly.shorts.v1.ShortService/CreateShort",
                Some(&as_bot),
                &serde_json::json!({ "assetId": asset.id.to_string(), "caption": "hello from a bot" }),
            )
            .await
            .expect("a bot posts a short");
        assert!(short["short"]["id"].is_string(), "{short}");
        // Its stamp packs are free: a bot sells nothing.
        let pack = |price: i32| serde_json::json!({ "name": "Bot stamps", "price": price });
        let studio = "tokuly.stamp.v1.StampStudioService/CreatePack";
        let refused = app.call::<_, serde_json::Value>(studio, Some(&as_bot), &pack(100)).await.unwrap_err();
        assert_eq!(refused.reason, "NOT_FOR_BOTS");
        let _: serde_json::Value = app.call(studio, Some(&as_bot), &pack(0)).await.expect("a free pack");

        // Rita blocks the owner: the bot cannot reach her, nor she it.
        let block = tokuly_proto::social::BlockUserRequest { user_id: owen.id.to_string(), ..Default::default() };
        let _: tokuly_proto::social::BlockUserResponse =
            app.call("tokuly.social.v1.FriendService/BlockUser", Some(&rita), &block).await.unwrap();
        // Rita's hidden list is cached before the hand-over below.
        assert!(tokuly_social::graph::blocked_ids_either(&app.core, rita.id).await.unwrap().contains(&bot));
        assert!(tokuly_social::graph::is_blocked_either(&app.core, bot, rita.id).await.unwrap());
        for (procedure, body) in [
            ("tokuly.chat.v1.ConversationService/OpenDirect", serde_json::json!({ "userId": rita.id.to_string() })),
            ("tokuly.social.v1.FriendService/SendFriendRequest", serde_json::json!({ "userId": rita.id.to_string() })),
        ] {
            let refused = app.call::<_, serde_json::Value>(procedure, Some(&as_bot), &body).await.unwrap_err();
            assert_eq!(refused.reason, "USER_NOT_FOUND", "{procedure}");
        }
        // Alice is in no block with Owen: what stops the bot there is the
        // reach policy, judged by its owner's age (none given: protected).
        let refused = app
            .call::<_, serde_json::Value>(
                "tokuly.chat.v1.ConversationService/OpenDirect",
                Some(&as_bot),
                &serde_json::json!({ "userId": alice.id.to_string() }),
            )
            .await
            .unwrap_err();
        assert_eq!(refused.reason, "DM_NOT_ALLOWED");

        // Handed to Alice, the bot carries her blocks, not Owen's, at once.
        let offer =
            OfferBotTransferRequest { bot_id: bot_id.clone(), user_id: alice.id.to_string(), ..Default::default() };
        let offered: OfferBotTransferResponse =
            app.call("tokuly.dev.v1.BotService/OfferBotTransfer", Some(&owen), &offer).await.unwrap();
        let accept = AcceptBotTransferRequest {
            transfer_id: offered.transfer.as_option().unwrap().id.clone(),
            ..Default::default()
        };
        let _: AcceptBotTransferResponse =
            app.call("tokuly.dev.v1.BotService/AcceptBotTransfer", Some(&alice), &accept).await.unwrap();
        assert!(!tokuly_social::graph::is_blocked_either(&app.core, bot, rita.id).await.unwrap());
        assert!(!tokuly_social::graph::blocked_ids_either(&app.core, rita.id).await.unwrap().contains(&bot));
        assert!(tokuly_social::graph::blocked_ids_either(&app.core, rita.id).await.unwrap().contains(&owen.id));

        // No coins reach or leave a bot, whatever would pay it.
        let granted =
            tokuly_wallet::ledger::grant(&app.core, bot, 10, "test", &format!("bot-{bot}"), serde_json::json!({}))
                .await
                .unwrap_err();
        assert_eq!(granted.reason, tokuly_wallet::ledger::NOT_FOR_BOTS);
        let paid = tokuly_wallet::ledger::transfer(
            &app.core,
            alice.id,
            bot,
            10,
            0,
            "test",
            &format!("to-bot-{bot}"),
            serde_json::json!({}),
            tokuly_wallet::ledger::Hides::Nobody,
        )
        .await
        .unwrap_err();
        assert_eq!(paid.reason, tokuly_wallet::ledger::NOT_FOR_BOTS);
    }
}
