//! Asking a model for an answer while somebody waits for it.
//!
//! Models are loaded by one role, `tokuly models`: what they take (the ONNX
//! Runtime, the GPU, gigabytes of memory) then never takes the API or the
//! worker down with it. A domain describes a model it owns as a
//! [`ModelService`] and registers it when it is constructed
//! ([`ModelCalls::register`]), in every process; it gets a [`ModelHandle`] to
//! ask it with. Registering loads nothing. The process of the models role
//! starts what is registered ([`ModelCalls::start_here`]) and answers the
//! others over HTTP ([`ModelCalls::router`]) at `TOKULY_MODELS_URL`; `tokuly
//! all`, which is that role too, answers itself. Which models the role serves
//! is written nowhere else.
//!
//! This is for a person waiting within one request. Work nobody waits for is
//! a job ([`crate::jobs`]).
//!
//! Every way of not getting an answer is an [`AppError`] with the code
//! `unavailable`, which the domain turns into what its clients know:
//! [`UNREACHABLE`] (no such process, or it went away in the middle),
//! [`BUSY`] (more callers wait than [`ModelService::QUEUE`]) and
//! [`TIMED_OUT`]. Nothing is tried again here: the person can, and an answer
//! that took a process down would take the next one too.
//!
//! A call that waited in vain (the process hangs, or its machine is gone)
//! would cost the next person the same wait, on every page: for [`PAUSE`]
//! after it the model counts as unreachable at once, then one call tries it
//! again. A process that refuses connections answers fast enough by itself,
//! and is asked again as soon as it is back.
//!
//! The endpoint belongs on the internal network only. It takes nothing
//! without a token derived from `TOKULY_SECRET`, so whoever reaches it by
//! mistake cannot use it.
use std::{
    future::Future,
    pin::Pin,
    sync::{
        Arc, LazyLock,
        atomic::{AtomicBool, Ordering},
    },
    time::{Duration, Instant},
};

use async_trait::async_trait;
use axum::{
    extract::{Path, Request, State},
    middleware::Next,
    response::{IntoResponse as _, Response},
    routing::{get, post},
};
use bytes::Bytes;
use connectrpc::ErrorCode;
use futures::{FutureExt as _, StreamExt as _};
use http::{HeaderMap, StatusCode, header};
use opentelemetry::{KeyValue, metrics::Histogram};
use parking_lot::Mutex;
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use tokio::sync::{OwnedSemaphorePermit, Semaphore};

use crate::{
    Core,
    error::{AppError, AppResult},
    keys::Keys,
};

/// Reason of the error when no process of the models role answers.
pub const UNREACHABLE: &str = "MODEL_UNREACHABLE";
/// Reason of the error when too many wait for the model already.
pub const BUSY: &str = "MODEL_BUSY";
/// Reason of the error when the answer took longer than [`ModelService::TIMEOUT`].
pub const TIMED_OUT: &str = "MODEL_TIMED_OUT";

/// What the token of the endpoint is derived with.
const TOKEN_LABEL: &str = "models/call";
/// How long connecting may take: the process is on the same network or missing.
const CONNECT_TIMEOUT: Duration = Duration::from_secs(3);
/// How long a request may take to arrive once its headers have.
const RECEIVE_TIMEOUT: Duration = Duration::from_secs(10);
/// A call without an answer that took this long is followed by a [`PAUSE`].
const COSTLY: Duration = Duration::from_secs(1);
/// How long a model that let a caller wait in vain is not asked.
const PAUSE: Duration = Duration::from_secs(15);
/// How often a process that asks models looks whether they are served; the
/// first look leaves the models process of the same deploy the time to come up.
const CHECK_EVERY: Duration = Duration::from_secs(60);

/// A model of the models role: what it is called, what it takes and answers,
/// and how. One run at a time.
#[async_trait]
pub trait ModelService: Send + Sync + 'static {
    /// Its name in the endpoint's path, logs and metrics.
    const NAME: &'static str;
    /// The longest a caller waits, its place in the queue and the loading of
    /// the model included.
    const TIMEOUT: Duration;
    /// How many callers may wait while another one's run is going on; one
    /// more is told [`BUSY`] at once.
    const QUEUE: usize;
    /// The largest encoded request.
    const MAX_REQUEST_BYTES: usize;
    type Request: Payload;
    type Answer: Payload;

    /// Run once when the process that serves the model starts: what is better
    /// done before the first request (fetching weights, checking files).
    async fn warm_up(&self) {}

    async fn answer(&self, request: Self::Request) -> AppResult<Self::Answer>;
}

/// What travels between the processes: bytes as they are, or [`Json`].
pub trait Payload: Sized + Send + 'static {
    fn encode(self) -> AppResult<Vec<u8>>;
    fn decode(bytes: Bytes) -> AppResult<Self>;
}

impl Payload for Vec<u8> {
    fn encode(self) -> AppResult<Vec<u8>> {
        Ok(self)
    }

    fn decode(bytes: Bytes) -> AppResult<Self> {
        Ok(bytes.into())
    }
}

/// A payload sent as JSON.
#[derive(Debug, Clone, PartialEq)]
pub struct Json<T>(pub T);

impl<T: Serialize + DeserializeOwned + Send + 'static> Payload for Json<T> {
    fn encode(self) -> AppResult<Vec<u8>> {
        Ok(serde_json::to_vec(&self.0)?)
    }

    fn decode(bytes: Bytes) -> AppResult<Self> {
        Ok(Self(serde_json::from_slice(&bytes)?))
    }
}

/// The models of this server, whichever process runs them. Cloning shares it.
#[derive(Clone)]
pub struct ModelCalls(Arc<Inner>);

struct Inner {
    /// Where the models process answers, without a trailing slash.
    url: String,
    keys: Keys,
    http: reqwest::Client,
    registered: Mutex<Vec<Arc<dyn Registered>>>,
    /// Whether this process runs the models itself.
    here: AtomicBool,
}

/// A registered model, for asking it. Cloning shares it.
pub struct ModelHandle<S: ModelService> {
    calls: ModelCalls,
    entry: Arc<Entry<S>>,
}

impl<S: ModelService> Clone for ModelHandle<S> {
    fn clone(&self) -> Self {
        Self { calls: self.calls.clone(), entry: self.entry.clone() }
    }
}

struct Entry<S> {
    service: Arc<S>,
    /// One for the run going on and one for each caller that may wait.
    places: Arc<Semaphore>,
    turn: Arc<Semaphore>,
    /// Until when the models process is not asked for this model ([`PAUSE`]).
    paused_until: Mutex<Option<Instant>>,
}

/// An [`Entry`] whatever its service is.
trait Registered: Send + Sync {
    fn name(&self) -> &'static str;
    fn max_request_bytes(&self) -> usize;
    fn warm_up(&self) -> Pin<Box<dyn Future<Output = ()> + Send>>;
    /// A place among those who run or wait, or [`BUSY`].
    fn place(&self) -> AppResult<OwnedSemaphorePermit>;
    fn answer(
        &self,
        place: OwnedSemaphorePermit,
        request: Bytes,
    ) -> Pin<Box<dyn Future<Output = AppResult<Vec<u8>>> + Send + '_>>;
}

impl<S: ModelService> Entry<S> {
    /// Waits for the turn and runs, for [`ModelService::TIMEOUT`] at most.
    async fn run(&self, place: OwnedSemaphorePermit, request: S::Request) -> AppResult<S::Answer> {
        let answer = tokio::time::timeout(S::TIMEOUT, self.run_in_turn(place, request)).await;
        answer.unwrap_or_else(|_| Err(timed_out(S::NAME)))
    }

    async fn run_in_turn(&self, place: OwnedSemaphorePermit, request: S::Request) -> AppResult<S::Answer> {
        let turn = self.turn.clone().acquire_owned().await.expect("the semaphore is never closed");
        let service = self.service.clone();
        // A caller that stops waiting leaves the queue. A run that has begun goes on to its end
        // all the same, on its thread, so it keeps its turn until then.
        tokio::spawn(async move {
            let _held = (place, turn);
            service.answer(request).await
        })
        .await?
    }

    /// Whether the models process may be asked now. After a pause it is one
    /// caller who finds out; the others go on without until it has.
    fn may_ask(&self) -> bool {
        let mut paused_until = self.paused_until.lock();
        match *paused_until {
            None => true,
            Some(until) if Instant::now() < until => false,
            Some(_) => {
                *paused_until = Some(Instant::now() + PAUSE);
                true
            }
        }
    }

    /// Learns from a call that took `took` and ended with `answer`.
    fn asked(&self, answer: &AppResult<S::Answer>, took: Duration) {
        let in_vain = took >= COSTLY
            && answer.as_ref().is_err_and(|error| matches!(error.reason.as_ref(), UNREACHABLE | TIMED_OUT));
        *self.paused_until.lock() = in_vain.then(|| Instant::now() + PAUSE);
    }
}

impl<S: ModelService> Registered for Entry<S> {
    fn name(&self) -> &'static str {
        S::NAME
    }

    fn max_request_bytes(&self) -> usize {
        S::MAX_REQUEST_BYTES
    }

    fn warm_up(&self) -> Pin<Box<dyn Future<Output = ()> + Send>> {
        let service = self.service.clone();
        async move { service.warm_up().await }.boxed()
    }

    fn place(&self) -> AppResult<OwnedSemaphorePermit> {
        self.places
            .clone()
            .try_acquire_owned()
            .map_err(|_| AppError::unavailable(BUSY, format!("too many are waiting for the model {} already", S::NAME)))
    }

    fn answer(
        &self,
        place: OwnedSemaphorePermit,
        request: Bytes,
    ) -> Pin<Box<dyn Future<Output = AppResult<Vec<u8>>> + Send + '_>> {
        async move { self.run(place, S::Request::decode(request)?).await?.encode() }.boxed()
    }
}

/// An error the model's service answered, as sent between the processes. The
/// endpoint's own refusals (no token, no such model) have no such body.
#[derive(Serialize, Deserialize)]
struct Refusal {
    code: String,
    reason: String,
    message: String,
}

impl<S: ModelService> ModelHandle<S> {
    /// The model's answer, from this process when it runs the models and from
    /// the models process otherwise.
    pub async fn call(&self, request: S::Request) -> AppResult<S::Answer> {
        let started = Instant::now();
        let answer = if self.calls.is_here() {
            match self.entry.place() {
                Ok(place) => self.entry.run(place, request).await,
                Err(busy) => Err(busy),
            }
        } else if self.entry.may_ask() {
            let answer = self.ask(request).await;
            self.entry.asked(&answer, started.elapsed());
            answer
        } else {
            Err(unreachable(S::NAME))
        };
        record(S::NAME, outcome(&answer), started.elapsed());
        answer
    }

    async fn ask(&self, request: S::Request) -> AppResult<S::Answer> {
        let calls = &self.calls.0;
        let failed = |error: reqwest::Error| {
            let error = error.without_url();
            tracing::warn!(model = S::NAME, error = %format!("{:#}", anyhow::Error::new(error)), "the models process gave no answer");
        };
        let sent = calls
            .http
            .post(format!("{}/models/{}", calls.url, S::NAME))
            .bearer_auth(self.calls.token())
            .timeout(S::TIMEOUT)
            .body(request.encode()?)
            .send()
            .await;
        let received = match sent {
            Ok(response) => {
                let status = response.status();
                response.bytes().await.map(|body| (status, body))
            }
            Err(error) => Err(error),
        };
        let (status, body) = match received {
            Ok(received) => received,
            Err(error) => {
                let late = error.is_timeout() && !error.is_connect();
                failed(error);
                return Err(if late { timed_out(S::NAME) } else { unreachable(S::NAME) });
            }
        };
        if status.is_success() {
            return S::Answer::decode(body);
        }
        match serde_json::from_slice::<Refusal>(&body) {
            Ok(refusal) => {
                let code = refusal.code.parse().unwrap_or(ErrorCode::Internal);
                Err(AppError::new(code, refusal.reason, refusal.message))
            }
            // Not the model's answer: another secret, a version without this model, something else at the address.
            Err(_) => {
                tracing::error!(model = S::NAME, %status, "what answers at TOKULY_MODELS_URL refused the call");
                Err(unreachable(S::NAME))
            }
        }
    }
}

fn unreachable(model: &str) -> AppError {
    AppError::unavailable(UNREACHABLE, format!("the process that runs the model {model} does not answer"))
}

fn timed_out(model: &str) -> AppError {
    AppError::unavailable(TIMED_OUT, format!("the model {model} took too long"))
}

impl ModelCalls {
    /// The models process is asked at `url`, with a token made from `keys`.
    pub fn new(url: &str, keys: Keys) -> anyhow::Result<Self> {
        let http = reqwest::Client::builder()
            // Inside the deployment: never through the proxy the environment may name.
            .no_proxy()
            .redirect(reqwest::redirect::Policy::none())
            .connect_timeout(CONNECT_TIMEOUT)
            .build()
            .map_err(|e| anyhow::anyhow!("http client of the models: {e}"))?;
        Ok(Self(Arc::new(Inner {
            url: url.trim_end_matches('/').to_owned(),
            keys,
            http,
            registered: Mutex::default(),
            here: AtomicBool::new(false),
        })))
    }

    /// Adds a model. Called while a domain is constructed, in every process;
    /// nothing is loaded.
    pub fn register<S: ModelService>(&self, service: S) -> ModelHandle<S> {
        let entry = Arc::new(Entry {
            service: Arc::new(service),
            places: Arc::new(Semaphore::new(1 + S::QUEUE)),
            turn: Arc::new(Semaphore::new(1)),
            paused_until: Mutex::default(),
        });
        self.0.registered.lock().push(entry.clone());
        ModelHandle { calls: self.clone(), entry }
    }

    /// The names of the registered models, whichever process runs them.
    pub fn registered(&self) -> Vec<&'static str> {
        self.0.registered.lock().iter().map(|model| model.name()).collect()
    }

    fn is_here(&self) -> bool {
        self.0.here.load(Ordering::Relaxed)
    }

    /// Makes this process the one that runs the models: warms them up and
    /// answers its own calls. Call once, after the domains are constructed.
    pub fn start_here(&self) {
        self.0.here.store(true, Ordering::Relaxed);
        for model in self.0.registered.lock().iter() {
            tokio::spawn(model.warm_up());
        }
        tracing::info!(models = ?self.registered(), "models served by this process");
    }

    fn token(&self) -> String {
        hex::encode(self.0.keys.mac(TOKEN_LABEL, b""))
    }

    /// Under the current or the previous secret: the processes of a
    /// deployment do not restart at the same moment.
    fn authorized(&self, headers: &HeaderMap) -> bool {
        let token = headers.get(header::AUTHORIZATION).and_then(|value| value.to_str().ok()?.strip_prefix("Bearer "));
        token
            .and_then(|token| hex::decode(token).ok())
            .is_some_and(|tag| self.0.keys.verify_mac(TOKEN_LABEL, b"", &tag))
    }

    /// The endpoint of the models process: `POST /models/<name>` answers a
    /// call, `GET /models` lists the names.
    pub fn router(&self) -> axum::Router {
        axum::Router::new()
            .route("/models", get(names))
            .route("/models/{name}", post(answer))
            .layer(axum::middleware::from_fn_with_state(self.clone(), authorize))
            .with_state(self.clone())
    }

    /// The registered models that no process serves.
    pub async fn unserved(&self) -> Vec<&'static str> {
        let registered = self.registered();
        if registered.is_empty() || self.is_here() {
            return Vec::new();
        }
        let list = async {
            let url = format!("{}/models", self.0.url);
            let response = self.0.http.get(url).bearer_auth(self.token()).timeout(CONNECT_TIMEOUT).send().await?;
            response.error_for_status()?.json::<Vec<String>>().await
        };
        match list.await {
            Ok(served) => registered.into_iter().filter(|name| !served.iter().any(|served| served == name)).collect(),
            Err(error) => {
                tracing::debug!(%error, "the models process cannot be asked what it serves");
                registered
            }
        }
    }
}

/// Lets in who has the token, before anything of the request is read.
async fn authorize(State(calls): State<ModelCalls>, request: Request, next: Next) -> Response {
    if calls.authorized(request.headers()) { next.run(request).await } else { StatusCode::UNAUTHORIZED.into_response() }
}

async fn names(State(calls): State<ModelCalls>) -> axum::Json<Vec<&'static str>> {
    axum::Json(calls.registered())
}

async fn answer(State(calls): State<ModelCalls>, Path(name): Path<String>, request: Request) -> Response {
    let Some(model) = calls.0.registered.lock().iter().find(|model| model.name() == name).cloned() else {
        return StatusCode::NOT_FOUND.into_response();
    };
    let (body, limit) = (request.into_body(), model.max_request_bytes());
    // The place first: only the requests of those who have one are held in memory.
    let place = match model.place() {
        Ok(place) => place,
        Err(busy) => {
            discard(body, limit).await;
            return refuse(&name, busy);
        }
    };
    let body = match tokio::time::timeout(RECEIVE_TIMEOUT, axum::body::to_bytes(body, limit)).await {
        Ok(Ok(body)) => body,
        Ok(Err(_)) => return StatusCode::PAYLOAD_TOO_LARGE.into_response(),
        Err(_) => return StatusCode::REQUEST_TIMEOUT.into_response(),
    };
    match model.answer(place, body).await {
        Ok(answer) => answer.into_response(),
        Err(error) => refuse(&name, error),
    }
}

/// Lets a request that is not going to be answered arrive, keeping none of it:
/// a caller still sending when the connection closes would not see the refusal.
async fn discard(body: axum::body::Body, limit: usize) {
    let mut chunks = body.into_data_stream();
    let mut left = limit;
    let arrive = async {
        while let Some(Ok(chunk)) = chunks.next().await {
            let Some(rest) = left.checked_sub(chunk.len()) else { return };
            left = rest;
        }
    };
    let _ = tokio::time::timeout(RECEIVE_TIMEOUT, arrive).await;
}

fn refuse(model: &str, error: AppError) -> Response {
    if let Some(source) = &error.source {
        tracing::error!(model, error = %format!("{source:#}"), "model failed");
    }
    let refusal = Refusal {
        code: error.code.as_str().to_owned(),
        reason: error.reason.into_owned(),
        message: error.message.into_owned(),
    };
    (error.code.http_status(), axum::Json(refusal)).into_response()
}

/// Reports, until the process stops, the models it asks that nobody serves: a
/// deployment without the models process (a Compose file from before it
/// existed) answers everything else, so nothing else would say so.
pub async fn watch(core: Core) {
    let gauge = opentelemetry::global::meter("tokuly")
        .u64_gauge("tokuly.models.unserved")
        .with_description("1 for a model (`model`) that no running process serves")
        .build();
    let mut checking = tokio::time::interval_at(tokio::time::Instant::now() + CHECK_EVERY, CHECK_EVERY);
    checking.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    loop {
        tokio::select! {
            _ = core.shutdown.cancelled() => return,
            _ = checking.tick() => {}
        }
        let unserved = core.models.unserved().await;
        for model in core.models.registered() {
            let missing = unserved.contains(&model);
            gauge.record(u64::from(missing), &[KeyValue::new("model", model)]);
            if missing {
                tracing::error!(
                    model,
                    "no process serves this model: start `tokuly models` (the Compose service `models`) and see that TOKULY_MODELS_URL leads to it"
                );
            }
        }
    }
}

fn outcome<T>(answer: &AppResult<T>) -> &'static str {
    match answer {
        Ok(_) => "ok",
        Err(error) => match error.reason.as_ref() {
            UNREACHABLE => "unreachable",
            BUSY => "busy",
            TIMED_OUT => "timed_out",
            _ if matches!(error.code, ErrorCode::Unavailable | ErrorCode::Internal) => "failed",
            _ => "refused",
        },
    }
}

/// `tokuly.model.call_duration`: how long callers waited, by `model` and `outcome`.
fn record(model: &'static str, outcome: &'static str, took: Duration) {
    static DURATION: LazyLock<Histogram<f64>> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .f64_histogram("tokuly.model.call_duration")
            .with_unit("s")
            .with_description(
                "Time a caller waited for a model (attribute outcome: ok, refused, failed, busy, timed_out, unreachable)",
            )
            .build()
    });
    DURATION.record(took.as_secs_f64(), &[KeyValue::new("model", model), KeyValue::new("outcome", outcome)]);
}

#[cfg(test)]
mod tests {
    use std::sync::atomic::AtomicUsize;

    use tokio::{net::TcpListener, task::JoinHandle};

    use super::*;

    const SECRET: &str = "0123456789abcdef0123456789abcdef";

    /// Answers what it was sent; `b"wait"` waits for `gate`, `b"bad"` is refused.
    struct Echo {
        warmed: Arc<AtomicUsize>,
        runs: Arc<AtomicUsize>,
        gate: Arc<Semaphore>,
    }

    #[async_trait]
    impl ModelService for Echo {
        const NAME: &'static str = "echo";
        const TIMEOUT: Duration = Duration::from_secs(2);
        const QUEUE: usize = 1;
        const MAX_REQUEST_BYTES: usize = 1024 * 1024;
        type Request = Vec<u8>;
        type Answer = Vec<u8>;

        async fn warm_up(&self) {
            self.warmed.fetch_add(1, Ordering::SeqCst);
        }

        async fn answer(&self, request: Vec<u8>) -> AppResult<Vec<u8>> {
            self.runs.fetch_add(1, Ordering::SeqCst);
            match request.as_slice() {
                b"bad" => Err(AppError::invalid("ECHO_BAD", "not that")),
                b"wait" => {
                    self.gate.acquire().await.unwrap().forget();
                    Ok(request)
                }
                _ => Ok(request),
            }
        }
    }

    struct Side {
        calls: ModelCalls,
        echo: ModelHandle<Echo>,
        warmed: Arc<AtomicUsize>,
        runs: Arc<AtomicUsize>,
        gate: Arc<Semaphore>,
    }

    fn side(url: &str, keys: Keys) -> Side {
        let calls = ModelCalls::new(url, keys).unwrap();
        let (warmed, runs, gate) = (Arc::default(), Arc::default(), Arc::new(Semaphore::new(0)));
        let echo = Echo { warmed: Arc::clone(&warmed), runs: Arc::clone(&runs), gate: gate.clone() };
        let echo = calls.register(echo);
        Side { calls, echo, warmed, runs, gate }
    }

    /// A models process and an API process that asks it.
    async fn pair() -> (Side, Side, JoinHandle<()>) {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let url = format!("http://{}/", listener.local_addr().unwrap());
        let models = side(&url, Keys::new(SECRET));
        let serving = serve(&models, listener);
        (side(&url, Keys::new(SECRET)), models, serving)
    }

    fn serve(models: &Side, listener: TcpListener) -> JoinHandle<()> {
        models.calls.start_here();
        let router = models.calls.router();
        tokio::spawn(async move { axum::serve(listener, router).await.unwrap() })
    }

    fn reason<T>(answer: AppResult<T>) -> (ErrorCode, String) {
        let error = answer.err().expect("an error");
        (error.code, error.reason.into_owned())
    }

    async fn until(what: &str, done: impl Fn() -> bool) {
        let started = Instant::now();
        while !done() {
            assert!(started.elapsed() < Duration::from_secs(5), "{what}");
            tokio::time::sleep(Duration::from_millis(5)).await;
        }
    }

    #[tokio::test]
    async fn the_models_process_answers_and_the_asking_one_runs_nothing() {
        let (api, models, _serving) = pair().await;
        assert_eq!(api.echo.call(b"hello".to_vec()).await.unwrap(), b"hello");
        // What the model says against a request reaches the caller as it was said.
        assert_eq!(reason(api.echo.call(b"bad".to_vec()).await), (ErrorCode::InvalidArgument, "ECHO_BAD".into()));
        until("the models process warms up", || models.warmed.load(Ordering::SeqCst) == 1).await;
        assert_eq!((models.runs.load(Ordering::SeqCst), api.runs.load(Ordering::SeqCst)), (2, 0));
        assert_eq!(api.warmed.load(Ordering::SeqCst), 0, "the API loads nothing");
        assert_eq!(api.calls.unserved().await, Vec::<&str>::new());
    }

    #[tokio::test]
    async fn one_process_for_everything_answers_itself() {
        // Nothing listens at the address, and nothing needs to.
        let all = side("http://127.0.0.1:9", Keys::new(SECRET));
        all.calls.start_here();
        assert_eq!(all.echo.call(b"hello".to_vec()).await.unwrap(), b"hello");
        assert_eq!(reason(all.echo.call(b"wait".to_vec()).await), (ErrorCode::Unavailable, TIMED_OUT.into()));
        assert_eq!(all.calls.unserved().await, Vec::<&str>::new());
    }

    #[tokio::test]
    async fn only_a_process_with_the_secret_is_answered() {
        let (_, models, _serving) = pair().await;
        let url = models.calls.0.url.clone();
        let stranger = side(&url, Keys::new("another secret, another deployment"));
        assert_eq!(reason(stranger.echo.call(b"hello".to_vec()).await), (ErrorCode::Unavailable, UNREACHABLE.into()));
        assert_eq!(stranger.calls.unserved().await, ["echo"]);
        let bare = reqwest::Client::new();
        for request in [bare.get(format!("{url}/models")), bare.post(format!("{url}/models/echo")).body("hello")] {
            assert_eq!(request.send().await.unwrap().status(), 401);
        }
        assert_eq!(models.runs.load(Ordering::SeqCst), 0);

        // While the secret is being replaced, a process still on the old one is.
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let url = format!("http://{}", listener.local_addr().unwrap());
        let replaced = side(&url, Keys::new("the new secret of the deployment").with_previous(SECRET));
        let _serving = serve(&replaced, listener);
        assert_eq!(side(&url, Keys::new(SECRET)).echo.call(b"hello".to_vec()).await.unwrap(), b"hello");
    }

    #[tokio::test]
    async fn more_than_the_queue_holds_are_told_at_once_and_who_leaves_frees_the_place() {
        let (api, models, _serving) = pair().await;
        let ask = |what: &'static [u8]| {
            let echo = api.echo.clone();
            tokio::spawn(async move { echo.call(what.to_vec()).await })
        };
        let running = ask(b"wait");
        until("the first runs", || models.runs.load(Ordering::SeqCst) == 1).await;
        let places = || models.echo.entry.places.available_permits();
        let waiting = ask(b"second");
        until("the second waits", || places() == 0).await;
        assert_eq!(reason(api.echo.call(b"third".to_vec()).await), (ErrorCode::Unavailable, BUSY.into()));
        // A large request is told the same: it is not kept, nor cut off while it is being sent.
        assert_eq!(reason(api.echo.call(vec![0; 1024 * 1024]).await), (ErrorCode::Unavailable, BUSY.into()));

        // The second gives up (its person closed the editor): somebody else may wait.
        waiting.abort();
        until("its place is free", || places() == 1).await;
        let next = ask(b"fourth");
        until("the fourth waits", || places() == 0).await;
        models.gate.add_permits(1);
        assert_eq!(running.await.unwrap().unwrap(), b"wait");
        assert_eq!(next.await.unwrap().unwrap(), b"fourth");
        assert_eq!(models.runs.load(Ordering::SeqCst), 2, "who left was never run");
    }

    #[tokio::test]
    async fn a_run_outlives_its_caller_and_keeps_its_turn() {
        let (api, models, _serving) = pair().await;
        assert_eq!(reason(api.echo.call(b"wait".to_vec()).await), (ErrorCode::Unavailable, TIMED_OUT.into()));
        // Still going: the next one, of another process, waits for it rather than running beside it.
        let other = side(&models.calls.0.url, Keys::new(SECRET));
        let next = tokio::spawn({
            let echo = other.echo.clone();
            async move { echo.call(b"next".to_vec()).await }
        });
        until("the next waits", || models.echo.entry.places.available_permits() == 0).await;
        assert_eq!(models.runs.load(Ordering::SeqCst), 1);
        models.gate.add_permits(1);
        assert_eq!(next.await.unwrap().unwrap(), b"next");
    }

    /// A listener whose port is still free after it was closed: on Linux on an address of
    /// 127.0.0.0/8 that nobody else uses, since a connection of the machine may get one of 127.0.0.1.
    async fn one_to_return_to() -> TcpListener {
        let [a, b, c, ..] = uuid::Uuid::new_v4().into_bytes();
        let own = if cfg!(target_os = "linux") { [127, 2 + a % 250, b, c] } else { [127, 0, 0, 1] };
        TcpListener::bind((std::net::Ipv4Addr::from(own), 0)).await.unwrap()
    }

    /// The models process killed in the middle of a call: the call fails at
    /// once instead of waiting for its timeout, and the next one is answered
    /// by the process that took its place.
    #[tokio::test]
    async fn a_models_process_that_dies_fails_the_call_and_its_successor_answers() {
        // A process that takes the request and is gone.
        let listener = one_to_return_to().await;
        let address = listener.local_addr().unwrap();
        let api = side(&format!("http://{address}"), Keys::new(SECRET));
        let dying = tokio::spawn(async move {
            let (connection, _) = listener.accept().await.unwrap();
            connection.readable().await.unwrap();
        });
        let started = Instant::now();
        assert_eq!(reason(api.echo.call(b"hello".to_vec()).await), (ErrorCode::Unavailable, UNREACHABLE.into()));
        dying.await.unwrap();
        // Nobody there.
        assert_eq!(reason(api.echo.call(b"hello".to_vec()).await), (ErrorCode::Unavailable, UNREACHABLE.into()));
        assert!(started.elapsed() < Echo::TIMEOUT, "neither waited for the timeout");
        assert_eq!(api.calls.unserved().await, ["echo"]);

        let models = side("", Keys::new(SECRET));
        let _serving = serve(&models, TcpListener::bind(address).await.unwrap());
        assert_eq!(api.echo.call(b"hello".to_vec()).await.unwrap(), b"hello");
        assert_eq!(api.calls.unserved().await, Vec::<&str>::new());
    }

    /// A models process that takes connections and answers nothing (it hangs)
    /// costs one caller the wait, not everybody.
    #[tokio::test]
    async fn after_a_wait_in_vain_nobody_waits_until_one_call_finds_it_back() {
        let listener = one_to_return_to().await;
        let address = listener.local_addr().unwrap();
        let api = side(&format!("http://{address}"), Keys::new(SECRET));
        assert_eq!(reason(api.echo.call(b"hello".to_vec()).await), (ErrorCode::Unavailable, TIMED_OUT.into()));
        let started = Instant::now();
        for _ in 0..20 {
            assert_eq!(reason(api.echo.call(b"hello".to_vec()).await), (ErrorCode::Unavailable, UNREACHABLE.into()));
        }
        assert!(started.elapsed() < COSTLY, "nobody waited: {:?}", started.elapsed());

        // The pause is over: one call tries, the others do not wait for what it finds.
        let pause_over = || *api.echo.entry.paused_until.lock() = Some(Instant::now());
        pause_over();
        assert_eq!((api.echo.entry.may_ask(), api.echo.entry.may_ask()), (true, false));

        drop(listener);
        let models = side("", Keys::new(SECRET));
        let _serving = serve(&models, TcpListener::bind(address).await.unwrap());
        pause_over();
        for _ in 0..2 {
            assert_eq!(api.echo.call(b"hello".to_vec()).await.unwrap(), b"hello");
        }
        assert!(api.echo.entry.paused_until.lock().is_none());
    }

    #[tokio::test]
    async fn a_request_larger_than_the_model_takes_is_refused_unread() {
        let (api, models, _serving) = pair().await;
        assert_eq!(reason(api.echo.call(vec![0; 2 * 1024 * 1024]).await).0, ErrorCode::Unavailable);
        assert_eq!(models.runs.load(Ordering::SeqCst), 0);
    }
}
