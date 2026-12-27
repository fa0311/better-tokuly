//! NATS: the message bus between services.
//!
//! - Core NATS subjects (`rt.>`, `sys.>`) carry ephemeral fan-out traffic such
//!   as realtime frames and cache invalidations.
//! - JetStream streams carry durable work: `EVENTS` (domain events from the
//!   outbox), `ANALYTICS` (product analytics rows on their way to ClickHouse),
//!   `LOCATIONS` (location samples for the geo pipeline) and `DEAD` (events
//!   their handlers gave up on, see [`crate::dead_letters`]).
//!
//! Background jobs are not here but in PostgreSQL ([`crate::jobs`]).
use std::time::Duration;

pub use async_nats::connection::State as ConnectionState;
use async_nats::jetstream::{
    self, ErrorCode,
    consumer::{self, pull},
    context::GetStreamErrorKind,
    stream::{self, RetentionPolicy, StorageType},
};
use bytes::Bytes;

use crate::error::{AppError, AppResult};

pub const STREAM_EVENTS: &str = "EVENTS";
pub const STREAM_ANALYTICS: &str = "ANALYTICS";
pub const STREAM_LOCATIONS: &str = "LOCATIONS";
pub const STREAM_DEAD: &str = "DEAD";

/// Where a durable consumer starts reading the first time it is created.
/// An existing consumer keeps its place whatever it is asked for.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum StartAt {
    /// What is published from when this process connected to the bus on:
    /// a consumer a release adds does not work through a week of history
    /// first, and on a new deployment it still gets what the first worker
    /// relays before the consumer exists.
    #[default]
    New,
    /// Everything the stream still holds: for readers that catch up on what was
    /// published before they first ran.
    All,
}

#[derive(Clone)]
pub struct Bus {
    /// The raw client. Prefer the methods below: they apply the namespace.
    pub client: async_nats::Client,
    pub js: jetstream::Context,
    /// Namespace for subjects and streams (`TOKULY_NATS_PREFIX`), so several
    /// deployments or test runs can share one NATS server. Empty by default.
    prefix: String,
    /// How long the `DEAD` stream keeps a message.
    dead_letter_retention: Duration,
    /// Where [`StartAt::New`] starts.
    connected_at: async_nats::datetime::DateTime,
    /// Of the outbox relay that publishes here.
    pub(crate) last_round: crate::events::relay::LastRound,
}

impl Bus {
    pub async fn connect(url: &str, prefix: &str) -> anyhow::Result<Self> {
        anyhow::ensure!(
            prefix.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_'),
            "TOKULY_NATS_PREFIX may only contain letters, digits and underscores"
        );
        let client = async_nats::ConnectOptions::new()
            .name("tokuly")
            .retry_on_initial_connect()
            .connection_timeout(Duration::from_secs(5))
            .connect(url)
            .await
            .map_err(|e| anyhow::anyhow!("cannot connect to NATS at {url}: {e}"))?;
        let js = jetstream::new(client.clone());
        Ok(Self {
            connected_at: async_nats::datetime::now(),
            client,
            js,
            prefix: prefix.to_owned(),
            dead_letter_retention: crate::dead_letters::DEFAULT_RETENTION,
            last_round: Default::default(),
        })
    }

    /// Whether the outbox relay that publishes here got through a round within
    /// `within` (the worker's health check). One that stands by goes round every
    /// two seconds, the one at work far more often.
    pub fn relay_running(&self, within: Duration) -> bool {
        self.last_round.within(within)
    }

    /// Keeps buried messages for `retention` instead of
    /// [`crate::dead_letters::DEFAULT_RETENTION`] (applied by
    /// [`Self::ensure_streams`]).
    pub fn with_dead_letter_retention(mut self, retention: Duration) -> Self {
        self.dead_letter_retention = retention;
        self
    }

    /// The namespaced form of a subject.
    pub fn subject(&self, subject: &str) -> String {
        if self.prefix.is_empty() { subject.to_owned() } else { format!("{}.{subject}", self.prefix) }
    }

    /// A subject as received from the bus without this deployment's
    /// namespace: the inverse of [`Self::subject`].
    pub fn plain_subject<'a>(&self, subject: &'a str) -> &'a str {
        if self.prefix.is_empty() {
            return subject;
        }
        subject.strip_prefix(self.prefix.as_str()).and_then(|rest| rest.strip_prefix('.')).unwrap_or(subject)
    }

    /// The namespaced form of a stream name.
    pub fn stream_name(&self, name: &str) -> String {
        if self.prefix.is_empty() { name.to_owned() } else { format!("{}_{name}", self.prefix) }
    }

    /// Creates the JetStream streams if they do not exist yet. Idempotent.
    pub async fn ensure_streams(&self) -> anyhow::Result<()> {
        let day = Duration::from_secs(24 * 3600);
        let specs = [
            (STREAM_EVENTS, vec!["evt.>"], RetentionPolicy::Limits, 7 * day),
            (STREAM_ANALYTICS, vec!["an.>"], RetentionPolicy::Limits, 3 * day),
            (STREAM_LOCATIONS, vec!["loc.>"], RetentionPolicy::Limits, day),
            (STREAM_DEAD, vec!["dead.>"], RetentionPolicy::Limits, self.dead_letter_retention),
        ];
        for (name, subjects, retention, max_age) in specs {
            // Create-or-update, so a release that changes a stream's settings
            // takes effect on deployments that already have the stream.
            self.js
                .create_or_update_stream(stream::Config {
                    name: self.stream_name(name),
                    subjects: subjects.into_iter().map(|s| self.subject(s)).collect(),
                    retention,
                    max_age,
                    storage: StorageType::File,
                    // JetStream refuses a window longer than the stream's age.
                    duplicate_window: Duration::from_secs(120).min(max_age),
                    ..Default::default()
                })
                .await
                .map_err(|e| anyhow::anyhow!("cannot create JetStream stream {name}: {e}"))?;
        }
        Ok(())
    }

    /// How many messages a stream holds; `None` when there is no such stream.
    pub(crate) async fn messages_in(&self, stream: &str) -> AppResult<Option<u64>> {
        match self.js.get_stream(self.stream_name(stream)).await {
            Ok(stream) => Ok(Some(stream.cached_info().state.messages)),
            Err(e) => match e.kind() {
                GetStreamErrorKind::JetStream(e) if e.error_code() == ErrorCode::STREAM_NOT_FOUND => Ok(None),
                _ => Err(AppError::unavailable("BUS_UNAVAILABLE", format!("stream cannot be read: {e}"))),
            },
        }
    }

    /// Fire-and-forget publish on core NATS.
    pub async fn publish(&self, subject: impl Into<String>, payload: impl Into<Bytes>) -> AppResult<()> {
        self.client
            .publish(self.subject(&subject.into()), payload.into())
            .await
            .map_err(|e| AppError::unavailable("BUS_UNAVAILABLE", format!("bus publish failed: {e}")))
    }

    /// Like [`Self::publish`], with headers (read by the receiver, never
    /// passed on with the payload).
    pub async fn publish_with_headers(
        &self,
        subject: impl Into<String>,
        headers: async_nats::HeaderMap,
        payload: impl Into<Bytes>,
    ) -> AppResult<()> {
        self.client
            .publish_with_headers(self.subject(&subject.into()), headers, payload.into())
            .await
            .map_err(|e| AppError::unavailable("BUS_UNAVAILABLE", format!("bus publish failed: {e}")))
    }

    /// Core NATS subscription (every subscriber receives every message).
    pub async fn subscribe(&self, subject: impl Into<String>) -> AppResult<async_nats::Subscriber> {
        self.client
            .subscribe(self.subject(&subject.into()))
            .await
            .map_err(|e| AppError::unavailable("BUS_UNAVAILABLE", format!("bus subscribe failed: {e}")))
    }

    /// Queue subscription: one member of `group` receives each message.
    pub async fn queue_subscribe(
        &self,
        subject: impl Into<String>,
        group: impl Into<String>,
    ) -> AppResult<async_nats::Subscriber> {
        self.client
            .queue_subscribe(self.subject(&subject.into()), group.into())
            .await
            .map_err(|e| AppError::unavailable("BUS_UNAVAILABLE", format!("bus subscribe failed: {e}")))
    }

    /// Durable publish: resolves once JetStream has stored the message.
    /// `dedupe_id` makes retries of the same logical message idempotent.
    pub async fn publish_durable(
        &self,
        subject: impl Into<String>,
        payload: impl Into<Bytes>,
        dedupe_id: Option<&str>,
    ) -> AppResult<()> {
        let mut headers = async_nats::HeaderMap::new();
        if let Some(id) = dedupe_id {
            headers.insert("Nats-Msg-Id", id);
        }
        self.publish_durable_with_headers(subject, headers, payload).await
    }

    /// [`Self::publish_durable`] with headers of the caller's choosing.
    pub async fn publish_durable_with_headers(
        &self,
        subject: impl Into<String>,
        headers: async_nats::HeaderMap,
        payload: impl Into<Bytes>,
    ) -> AppResult<()> {
        let subject = self.subject(&subject.into());
        let unavailable = |e: String| AppError::unavailable("BUS_UNAVAILABLE", format!("durable publish failed: {e}"));
        let ack = if headers.is_empty() {
            self.js.publish(subject, payload.into()).await
        } else {
            self.js.publish_with_headers(subject, headers, payload.into()).await
        }
        .map_err(|e| unavailable(e.to_string()))?;
        ack.await.map_err(|e| unavailable(e.to_string()))?;
        Ok(())
    }

    /// A durable pull consumer on `stream_name`. It is created if missing,
    /// starting at `start`, and brought up to date if it exists with other
    /// settings: a consumer keeps its position, so a release that subscribes
    /// it to more topics starts receiving them without losing anything.
    pub async fn durable_consumer(
        &self,
        stream_name: &str,
        durable: &str,
        filter_subjects: Vec<String>,
        ack_wait: Duration,
        max_deliver: i64,
        start: StartAt,
    ) -> AppResult<consumer::Consumer<pull::Config>> {
        let config = pull::Config { filter_subjects, ack_wait, max_deliver, ..Default::default() };
        self.pull_consumer(stream_name, durable, config, start).await
    }

    /// [`Self::durable_consumer`] with one message in flight at a time across
    /// everyone who reads it: the next is handed out once the one before is
    /// acknowledged or terminated. A negative acknowledgement keeps it in
    /// flight, also while its delay lasts, and so does silence: after
    /// `ack_wait` it is delivered again, still ahead of the rest. The server
    /// never gives up on a message; the reader has to.
    pub async fn ordered_consumer(
        &self,
        stream_name: &str,
        durable: &str,
        filter_subjects: Vec<String>,
        ack_wait: Duration,
        start: StartAt,
    ) -> AppResult<consumer::Consumer<pull::Config>> {
        let config =
            pull::Config { filter_subjects, ack_wait, max_deliver: -1, max_ack_pending: 1, ..Default::default() };
        self.pull_consumer(stream_name, durable, config, start).await
    }

    async fn pull_consumer(
        &self,
        stream_name: &str,
        durable: &str,
        config: pull::Config,
        start: StartAt,
    ) -> AppResult<consumer::Consumer<pull::Config>> {
        let unavailable = |e: String| AppError::unavailable("BUS_UNAVAILABLE", format!("consumer setup failed: {e}"));
        let stream = self.js.get_stream(self.stream_name(stream_name)).await.map_err(|e| unavailable(e.to_string()))?;
        // JetStream refuses to move an existing consumer's start.
        let deliver_policy = match stream.consumer_info(durable).await {
            Ok(existing) => existing.config.deliver_policy,
            Err(_) => match start {
                StartAt::New => consumer::DeliverPolicy::ByStartTime { start_time: self.connected_at },
                StartAt::All => consumer::DeliverPolicy::All,
            },
        };
        stream
            .create_consumer(pull::Config {
                durable_name: Some(durable.to_owned()),
                filter_subjects: config.filter_subjects.iter().map(|s| self.subject(s)).collect(),
                deliver_policy,
                ..config
            })
            .await
            .map_err(|e| unavailable(e.to_string()))
    }
}
