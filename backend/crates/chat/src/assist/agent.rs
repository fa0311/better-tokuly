//! Tokuly Bot's runs: the model of the asker's route, the tools they allowed,
//! and a loop that calls the tools the model asks for until it answers
//! ([`rig_agent`], over the provider wires of [`rig_core`]).
//!
//! The runtime has no HTTP engine of its own here: every request goes
//! through [`GuardedHttp`], the outbound guard ([`tokuly_core::egress`]):
//! the URL, what its name resolves to, the peer, and a capped answer. The
//! assistant's requests ([`super::Assistant`]) are runs too, without tools
//! and answered whole; the bot's are streamed (server-sent events, which the
//! runtime reads) and shown as they are written ([`super::writing`]). It also
//! notes when the model declined, since a run that ends that way reports only
//! a failed completion.
use std::{
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
    time::Duration,
};

use bytes::Bytes;
use futures::StreamExt as _;
use rig_agent::{AgentBuilder, agent::MultiTurnStreamItem, completion::PromptError};
use rig_core::{
    DynModel,
    http_client::{self, BoxedStream, HttpClientExt, LazyBody, MultipartForm, StreamingResponse, framing::Framing},
    message::AssistantContent,
    operation::Completion,
    providers::{anthropic::AnthropicConfig, openai::OpenAIConfig},
    streaming::{Item, StreamEvent},
};
use tokio::sync::watch;
use tokuly_core::{
    egress::{self, HostAllowance, Policy},
    prelude::*,
};
use tokuly_proto::chat::{self as pb, AiProvider};
use url::Url;

use super::{
    MAX_ATTEMPTS, ai_refused, ai_unavailable,
    bot::MAX_ANSWER_CHARS,
    settings::{Route, ensure_agreed},
    tools::BotTools,
};
use crate::Chat;

/// Model calls in one run of the bot: the question, a tool or two, the answer.
const MAX_TURNS: usize = 4;
/// Room for the answer. Models may think before they write, and thinking
/// counts towards this limit, so it is far more than the answers need.
pub(crate) const MAX_TOKENS: u32 = 16000;
/// The most of an answer that is read.
const MAX_ANSWER_BYTES: usize = 1 << 20;
/// Beta that enables Anthropic's `fallbacks: "default"`.
const FALLBACK_BETA: &str = "server-side-fallback-2026-07-01";

/// The bot's transport (see the module).
#[derive(Clone)]
pub(crate) struct GuardedHttp {
    policy: Policy,
    allowance: Option<HostAllowance>,
    timeout: Duration,
    /// Set once an answer said the model declined.
    refused: Arc<AtomicBool>,
}

fn guard_refused(what: &str, reason: impl std::fmt::Display) -> http_client::Error {
    http_client::Error::permanent(format!("the outbound guard refused the {what}: {reason}"))
}

impl GuardedHttp {
    /// Sends a request and has the head of its answer, past every check of the guard.
    async fn open(&self, request: http::Request<Bytes>) -> http_client::Result<reqwest::Response> {
        let (parts, body) = request.into_parts();
        let url = Url::parse(&parts.uri.to_string()).map_err(http_client::Error::permanent)?;
        egress::check_url_allowing(&url, self.policy, self.allowance.as_ref())
            .map_err(|refused| guard_refused("address", refused))?;
        let builder = match &self.allowance {
            Some(allowance) => egress::client_builder_allowing(self.policy, allowance.clone(), self.timeout),
            None => egress::client_builder(Some(self.policy), self.timeout),
        };
        let client = builder.user_agent("Tokuly/1.0").build().map_err(http_client::Error::permanent)?;
        let mut outgoing = client.request(parts.method, url);
        for (name, value) in &parts.headers {
            // A server without keys (a local one) gets no `Authorization` at all, not an empty one.
            if name == http::header::AUTHORIZATION && value.as_bytes().trim_ascii() == b"Bearer" {
                continue;
            }
            outgoing = outgoing.header(name, value);
        }
        let response = outgoing.body(body).send().await.map_err(|e| match egress::refusal_of(&e) {
            Some(refused) => guard_refused("address", refused),
            None => http_client::Error::transient(e.without_url()),
        })?;
        egress::check_peer_allowing(&response, self.policy, self.allowance.as_ref())
            .map_err(|refused| guard_refused("peer", refused))?;
        Ok(response)
    }

    async fn exchange(&self, request: http::Request<Bytes>) -> http_client::Result<http::Response<LazyBody>> {
        let mut response = self.open(request).await?;
        let head = head_of(&response);
        let bytes = egress::read_capped(&mut response, MAX_ANSWER_BYTES)
            .await
            .map_err(|e| http_client::Error::transient(e.without_url()))?;
        if response.status().is_success() && declined(&bytes) {
            self.refused.store(true, Ordering::Relaxed);
        }
        let body: LazyBody = Box::pin(async move { Ok(bytes) });
        head.body(body).map_err(http_client::Error::permanent)
    }

    /// An answer that is read as it comes, no more of it than of a whole one.
    async fn stream(&self, request: http::Request<Bytes>) -> http_client::Result<StreamingResponse> {
        let response = self.open(request).await?;
        let head = head_of(&response);
        // Whoever reads the events sees each chunk after this did: what a model wrote to
        // decline is known for that before its first word is handed on.
        let events = Framing::Sse.framer().filter(|_| response.status().is_success());
        let reading = (response, events, MAX_ANSWER_BYTES, self.refused.clone());
        let body = futures::stream::try_unfold(reading, |(mut response, mut events, room, refused)| async move {
            if room == 0 {
                return Err(http_client::Error::permanent("the answer is too long"));
            }
            let Some(mut chunk) = response.chunk().await.map_err(|e| http_client::Error::transient(e.without_url()))?
            else {
                return Ok(None);
            };
            chunk.truncate(room);
            let room = room - chunk.len();
            if let Some(events) = &mut events
                && events.push(&chunk).flatten().any(|event| event_declines(event.as_bytes()))
            {
                refused.store(true, Ordering::Relaxed);
            }
            Ok(Some((chunk, (response, events, room, refused))))
        });
        head.body(Box::pin(body) as BoxedStream).map_err(http_client::Error::permanent)
    }
}

/// The status and headers of an answer, for the runtime.
fn head_of(response: &reqwest::Response) -> http::response::Builder {
    let head = http::Response::builder().status(response.status());
    response.headers().iter().fold(head, |head, (name, value)| head.header(name, value))
}

/// Whether an answer of the Messages or Chat Completions API says the model
/// declined: `stop_reason: "refusal"`, `finish_reason: "content_filter"` or
/// a `refusal` text.
fn declined(bytes: &[u8]) -> bool {
    let Ok(answer) = serde_json::from_slice::<serde_json::Value>(bytes) else { return false };
    let choice = &answer["choices"][0];
    answer["stop_reason"] == "refusal"
        || choice["finish_reason"] == "content_filter"
        || choice["message"]["refusal"].as_str().is_some_and(|text| !text.is_empty())
}

/// [`declined`] for one event of a streamed answer.
fn event_declines(event: &[u8]) -> bool {
    let Ok(event) = serde_json::from_slice::<serde_json::Value>(event) else { return false };
    let choice = &event["choices"][0];
    event["delta"]["stop_reason"] == "refusal"
        || choice["finish_reason"] == "content_filter"
        || choice["delta"]["refusal"].as_str().is_some_and(|text| !text.is_empty())
}

impl HttpClientExt for GuardedHttp {
    fn send(
        &self,
        request: http::Request<Bytes>,
    ) -> impl Future<Output = http_client::Result<http::Response<LazyBody>>> + Send + 'static {
        let this = self.clone();
        async move { this.exchange(request).await }
    }

    // The trait asks for a `'static` future, which an `async fn` borrowing `&self` is not.
    #[allow(clippy::manual_async_fn)]
    fn send_multipart(
        &self,
        _: http::Request<MultipartForm>,
    ) -> impl Future<Output = http_client::Result<http::Response<LazyBody>>> + Send + 'static {
        async { Err(http_client::Error::permanent("the bot sends no forms")) }
    }

    async fn send_streaming(&self, request: http::Request<Bytes>) -> http_client::Result<StreamingResponse> {
        self.stream(request).await
    }
}

/// Why a run gave no answer.
#[derive(Debug)]
pub(crate) enum Failure {
    /// Worth another attempt: the service did not answer, or answered "busy".
    Transient(String),
    /// Will not get better by retrying (a rejected request, a wrong key, a
    /// cut-off answer); the status, when the service answered with one.
    Permanent { status: Option<u16>, reason: String },
    /// The model declined.
    Refused,
}

/// The asker's route (their choice, their key, the operator's URL) as a
/// model, with the settings every AI request uses: the Anthropic version,
/// effort and refusal fallback, OpenAI's reasoning effort.
pub(crate) struct Connected {
    model: DynModel<Completion>,
    /// Body fields the wires have no option for (effort, fallbacks).
    extra: serde_json::Map<String, serde_json::Value>,
    refused: Arc<AtomicBool>,
    pub kind: AiProvider,
    pub model_name: String,
    pub base_url: String,
    pub timeout: Duration,
}

impl Connected {
    pub(crate) fn new(chat: &Chat, route: Route) -> Self {
        let Route { settings, api_key, own_key: _ } = route;
        let timeout = Duration::from_secs(chat.cfg.ai_timeout_seconds);
        let refused = Arc::new(AtomicBool::new(false));
        let http = GuardedHttp {
            policy: chat.ai_policy(),
            allowance: settings.allowance(),
            timeout,
            refused: refused.clone(),
        };
        let mut extra = serde_json::Map::new();
        let model: DynModel<Completion> = match settings.provider {
            AiProvider::AI_PROVIDER_ANTHROPIC => {
                let mut config = AnthropicConfig::new(api_key.unwrap_or_default())
                    .with_base_url(&settings.base_url)
                    .with_version(chat.cfg.anthropic_version.clone());
                if !chat.cfg.ai_effort.is_empty() {
                    extra.insert("output_config".into(), serde_json::json!({ "effort": chat.cfg.ai_effort }));
                }
                if chat.cfg.ai_refusal_fallback {
                    // A request the safety classifiers decline is retried by the API on the
                    // fallback model Anthropic recommends for that case.
                    config = config.with_beta(FALLBACK_BETA);
                    extra.insert("fallbacks".into(), "default".into());
                }
                config.connect(http).completion(settings.model.clone()).into()
            }
            kind => {
                if kind == AiProvider::AI_PROVIDER_OPENAI && !chat.cfg.openai_reasoning_effort.is_empty() {
                    extra.insert("reasoning_effort".into(), chat.cfg.openai_reasoning_effort.clone().into());
                }
                OpenAIConfig::new(api_key.unwrap_or_default())
                    .with_base_url(settings.base_url.trim_end_matches('/'))
                    .connect(http)
                    .chat(settings.model.clone())
                    .into()
            }
        };
        Self {
            model,
            extra,
            refused,
            kind: settings.provider,
            model_name: settings.model,
            base_url: settings.base_url,
            timeout,
        }
    }

    /// An OpenAI-compatible server rather than a provider itself.
    pub(crate) fn compatible(&self) -> bool {
        self.kind == AiProvider::AI_PROVIDER_OPENAI_COMPATIBLE
    }

    /// One attempt: `prompt` under `system`, with `tools` (and nothing else)
    /// at hand and `fields` over the request body (an object merges into the
    /// one of the same name), for at most `turns` model calls. The answer's
    /// text.
    pub(crate) async fn run(
        &self,
        system: &str,
        prompt: &str,
        tools: &BotTools,
        fields: serde_json::Map<String, serde_json::Value>,
        turns: usize,
    ) -> Result<String, Failure> {
        let answered = self.agent(system, tools, fields).prompt(prompt).max_turns(turns).await;
        // A declined answer must never pass for one: rig reads a Chat Completions `refusal` as
        // text, so the transport's note decides, whatever the run returned.
        if self.refused.load(Ordering::Relaxed) {
            return Err(Failure::Refused);
        }
        match answered {
            Ok(response) => Ok(response
                .content
                .iter()
                .filter_map(|content| match content {
                    AssistantContent::Text(text) => Some(text.text.as_str()),
                    _ => None,
                })
                .collect()),
            Err(e) => Err(failed(&e)),
        }
    }

    /// [`Self::run`], telling `said` all the model wrote so far as it comes, for at most
    /// `most` characters. What it wrote before it looked something up stays, as a paragraph.
    async fn write(
        &self,
        system: &str,
        prompt: &str,
        tools: &BotTools,
        most: usize,
        said: &watch::Sender<String>,
    ) -> Result<(), Failure> {
        let mut answering =
            self.agent(system, tools, serde_json::Map::new()).prompt(prompt).max_turns(MAX_TURNS).stream();
        let mut whole = String::new();
        let mut looked = false;
        while let Some(item) = answering.next().await {
            if self.refused.load(Ordering::Relaxed) {
                return Err(Failure::Refused);
            }
            match item.map_err(|e| failed(&e))? {
                MultiTurnStreamItem::StreamAssistantItem(Item::Event(StreamEvent::Text { text, .. })) => {
                    if std::mem::take(&mut looked) && !whole.trim().is_empty() {
                        whole.push_str("\n\n");
                    }
                    whole.push_str(&text);
                    said.send_replace(whole.clone());
                    if whole.trim_start().chars().count() >= most {
                        return Ok(());
                    }
                }
                MultiTurnStreamItem::ToolExecutionStarted { .. } => looked = true,
                MultiTurnStreamItem::FinalResponse(_) => return Ok(()),
                _ => {}
            }
        }
        Err(Failure::Transient("the stream ended without an end".to_owned()))
    }

    fn agent(
        &self,
        system: &str,
        tools: &BotTools,
        fields: serde_json::Map<String, serde_json::Value>,
    ) -> rig_agent::Agent {
        self.refused.store(false, Ordering::Relaxed);
        AgentBuilder::new(self.model.clone())
            .preamble(system)
            .max_tokens(u64::from(MAX_TOKENS))
            .additional_params(serde_json::Value::Object(merged(&self.extra, fields)))
            .dynamic_tools(tools.all())
            .build()
    }
}

/// Why a run failed, from the library's error.
fn failed(error: &PromptError) -> Failure {
    if refusal(error) {
        Failure::Refused
    } else if retryable(error) {
        Failure::Transient(failure_of(error))
    } else {
        Failure::Permanent { status: status_of(error), reason: failure_of(error) }
    }
}

/// `extra` with `fields` over it; an object in both is merged one level down
/// (`output_config` carries both the effort and the answer's format).
fn merged(
    extra: &serde_json::Map<String, serde_json::Value>,
    fields: serde_json::Map<String, serde_json::Value>,
) -> serde_json::Map<String, serde_json::Value> {
    let mut out = extra.clone();
    for (key, value) in fields {
        match (out.get_mut(&key), value) {
            (Some(serde_json::Value::Object(held)), serde_json::Value::Object(more)) => held.extend(more),
            (_, value) => {
                out.insert(key, value);
            }
        }
    }
    out
}

/// One answer of the bot, ready to run.
pub(crate) struct BotRun {
    connected: Connected,
}

impl BotRun {
    /// Connects a route to its service, for an asker who agreed to `agreed`:
    /// refused when the conversation would go to any other recipient. The
    /// route compared is the one everything of this answer is sent over.
    pub(crate) fn new(chat: &Chat, route: Route, agreed: &[pb::AssistRecipient]) -> AppResult<Self> {
        ensure_agreed(&route, agreed)?;
        Ok(Self { connected: Connected::new(chat, route) })
    }

    /// Runs the model on `prompt` with `tools` (and nothing else) at hand,
    /// and tells `said` its answer as it is written. Transient failures are
    /// tried again until it said something: a second answer would not go on
    /// from the first. Retries included, a run never takes longer than the AI
    /// timeout.
    pub(crate) async fn answer(
        &self,
        system: &str,
        prompt: &str,
        tools: &BotTools,
        said: &watch::Sender<String>,
    ) -> AppResult<()> {
        let run = &self.connected;
        let exchange = async {
            let mut attempt = 1;
            loop {
                match run.write(system, prompt, tools, MAX_ANSWER_CHARS, said).await {
                    Ok(()) => break Ok(()),
                    Err(Failure::Refused) => break Err(ai_refused()),
                    Err(Failure::Transient(failure)) if attempt < MAX_ATTEMPTS && said.borrow().is_empty() => {
                        tracing::warn!(attempt, %failure, provider = ?run.kind, "bot run failed; retrying");
                        tokio::time::sleep(Duration::from_millis(400 * u64::from(attempt) * u64::from(attempt))).await;
                        attempt += 1;
                    }
                    Err(Failure::Transient(failure) | Failure::Permanent { reason: failure, .. }) => {
                        tracing::error!(%failure, provider = ?run.kind, model = %run.model_name, "bot run failed");
                        break Err(ai_unavailable());
                    }
                }
            }
        };
        match tokio::time::timeout(run.timeout, exchange).await {
            Ok(answer) => answer,
            Err(_) => {
                tracing::warn!(provider = ?run.kind, "bot run timed out");
                Err(ai_unavailable())
            }
        }
    }
}

/// Worth another attempt: the service did not answer, or answered "busy"
/// (408, 409, 429 or a server error, Anthropic's 529 "overloaded" included).
fn retryable(error: &PromptError) -> bool {
    let busy = status_of(error).is_some_and(|status| matches!(status, 408 | 409 | 429) || status >= 500);
    busy || match error {
        PromptError::Provider(e) => e.is_retryable(),
        PromptError::Report(report) => report.retryable,
        _ => false,
    }
}

/// The model declined, as the library reports it.
fn refusal(error: &PromptError) -> bool {
    matches!(error, PromptError::Report(report) if report.refusal)
}

/// The status the service answered with, if it did. A failure inside a run
/// (rather than of a lone completion) arrives as a report.
fn status_of(error: &PromptError) -> Option<u16> {
    match error {
        PromptError::Provider(e) => e.provider_response_status().map(|status| status.as_u16()),
        PromptError::Report(report) => report.http_status,
        _ => None,
    }
}

/// What failed, for a log line: the kind of failure and the status only.
/// The error's message may quote the service's answer, which quotes user
/// text.
fn failure_of(error: &PromptError) -> String {
    let kind = match error {
        PromptError::Provider(e) => format!("{:?}", e.kind()),
        PromptError::Report(report) => format!("{:?}", report.kind),
        PromptError::MaxTurns { .. } => "max turns".to_owned(),
        _ => "agent run".to_owned(),
    };
    match status_of(error) {
        Some(status) => format!("{kind} HTTP {status}"),
        None => kind,
    }
}

#[cfg(test)]
mod tests {
    use super::{declined, event_declines, merged};

    #[test]
    fn body_fields_merge_one_object_level_down() {
        let extra = serde_json::json!({ "output_config": { "effort": "low" }, "fallbacks": "default" });
        let fields = serde_json::json!({ "output_config": { "format": { "type": "json_schema" } } });
        let (serde_json::Value::Object(extra), serde_json::Value::Object(fields)) = (extra, fields) else {
            unreachable!()
        };
        assert_eq!(
            serde_json::Value::Object(merged(&extra, fields)),
            serde_json::json!({
                "output_config": { "effort": "low", "format": { "type": "json_schema" } },
                "fallbacks": "default",
            })
        );
    }

    #[test]
    fn a_declined_answer_is_noticed_in_either_api() {
        assert!(declined(br#"{"type":"message","content":[],"stop_reason":"refusal"}"#));
        assert!(declined(br#"{"choices":[{"finish_reason":"content_filter","message":{}}]}"#));
        assert!(declined(br#"{"choices":[{"finish_reason":"stop","message":{"refusal":"I can't"}}]}"#));
        assert!(!declined(br#"{"type":"message","content":[{"type":"text","text":"hi"}],"stop_reason":"end_turn"}"#));
        assert!(!declined(br#"{"choices":[{"finish_reason":"stop","message":{"content":"hi","refusal":null}}]}"#));
        assert!(!declined(b"not json"));
    }

    #[test]
    fn a_streamed_answer_that_declines_is_noticed_in_either_api() {
        assert!(event_declines(br#"{"type":"message_delta","delta":{"stop_reason":"refusal"}}"#));
        assert!(event_declines(br#"{"choices":[{"delta":{"refusal":"I can't"},"finish_reason":null}]}"#));
        assert!(event_declines(br#"{"choices":[{"delta":{},"finish_reason":"content_filter"}]}"#));
        assert!(!event_declines(br#"{"type":"message_delta","delta":{"stop_reason":"end_turn"}}"#));
        assert!(!event_declines(br#"{"type":"content_block_delta","delta":{"type":"text_delta","text":"hi"}}"#));
        assert!(!event_declines(br#"{"choices":[{"delta":{"content":"hi","refusal":null}}]}"#));
        assert!(!event_declines(b"[DONE]"));
    }
}
