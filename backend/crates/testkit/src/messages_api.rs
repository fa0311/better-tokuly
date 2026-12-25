//! What a stand-in for the Anthropic Messages API answers, whole or streamed
//! as the request asks, for the tests of whatever talks to an AI service.
use axum::{
    Json,
    body::Body,
    response::{IntoResponse as _, Response},
};
use futures::channel::mpsc;
use serde_json::{Value, json};

/// The hand that writes an answer of the stand-in while the test looks on.
/// Dropped, the connection ends as if the service was gone.
pub struct Pen(mpsc::UnboundedSender<Result<String, std::io::Error>>);

/// What a [`Pen`] writes on: the answer of the stand-in.
pub struct Paper(mpsc::UnboundedReceiver<Result<String, std::io::Error>>);

impl Paper {
    pub fn into_response(self) -> Response {
        event_stream(Body::from_stream(self.0))
    }
}

impl Pen {
    /// A text answer nobody wrote a word of yet.
    pub fn new() -> (Self, Paper) {
        let (pen, paper) = mpsc::unbounded();
        let start = message_start() + &block_start(0, json!({ "type": "text", "text": "" }));
        let _ = pen.unbounded_send(Ok(start));
        (Self(pen), Paper(paper))
    }

    /// False once nobody reads the answer any more.
    pub fn write(&self, text: &str) -> bool {
        self.0.unbounded_send(Ok(text_delta(text))).is_ok()
    }

    /// The answer ends as the API ends it.
    pub fn end(self, stop_reason: &str) {
        let _ = self.0.unbounded_send(Ok(block_stop(0) + &message_end(stop_reason)));
    }

    /// The connection breaks.
    pub fn cut(self) {
        let _ = self.0.unbounded_send(Err(std::io::ErrorKind::ConnectionReset.into()));
    }
}

/// The text of a Messages API content: a string, or text blocks.
pub fn text_of(content: &Value) -> String {
    match content {
        Value::String(text) => text.clone(),
        Value::Array(blocks) => blocks.iter().filter_map(|block| block["text"].as_str()).collect(),
        _ => String::new(),
    }
}

/// One event of the streamed Messages API, as server-sent events frame it.
fn event(data: Value) -> String {
    format!("event: {}\ndata: {data}\n\n", data["type"].as_str().unwrap_or_default())
}

fn message_start() -> String {
    let message = json!({
        "id": "msg_stub", "type": "message", "role": "assistant", "model": "stub", "content": [],
        "stop_reason": null, "usage": { "input_tokens": 1, "output_tokens": 1 },
    });
    event(json!({ "type": "message_start", "message": message }))
}

fn message_end(stop_reason: &str) -> String {
    let delta = json!({
        "type": "message_delta", "delta": { "stop_reason": stop_reason, "stop_sequence": null }, "usage": { "output_tokens": 1 },
    });
    event(delta) + &event(json!({ "type": "message_stop" }))
}

fn block_start(index: usize, block: Value) -> String {
    event(json!({ "type": "content_block_start", "index": index, "content_block": block }))
}

fn block_delta(index: usize, delta: Value) -> String {
    event(json!({ "type": "content_block_delta", "index": index, "delta": delta }))
}

fn block_stop(index: usize) -> String {
    event(json!({ "type": "content_block_stop", "index": index }))
}

fn text_delta(text: &str) -> String {
    block_delta(0, json!({ "type": "text_delta", "text": text }))
}

/// `body` as server-sent events.
pub fn event_stream(body: Body) -> Response {
    ([("content-type", "text/event-stream")], body).into_response()
}

/// An answer the API has at once: streamed when it was asked to, whole otherwise.
pub fn answer(body: &Value, content: Value, stop_reason: &str) -> Response {
    if body["stream"] != true {
        return Json(json!({
            "id": "msg_stub",
            "type": "message",
            "role": "assistant",
            "model": "stub",
            "content": content,
            "stop_reason": stop_reason,
            "usage": { "input_tokens": 1, "output_tokens": 1 },
        }))
        .into_response();
    }
    let mut events = message_start();
    for (index, block) in content.as_array().into_iter().flatten().enumerate() {
        if block["type"] == "tool_use" {
            let start = json!({ "type": "tool_use", "id": block["id"], "name": block["name"], "input": {} });
            let input = json!({ "type": "input_json_delta", "partial_json": block["input"].to_string() });
            events += &(block_start(index, start) + &block_delta(index, input) + &block_stop(index));
        } else {
            let start = json!({ "type": "text", "text": "" });
            let text = json!({ "type": "text_delta", "text": block["text"] });
            events += &(block_start(index, start) + &block_delta(index, text) + &block_stop(index));
        }
    }
    event_stream(Body::from(events + &message_end(stop_reason)))
}
