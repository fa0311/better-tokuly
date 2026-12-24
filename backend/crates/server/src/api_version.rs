//! The one place that decides whether a client's version of the API is
//! served (`docs/develop/proto.md#the-apis-version`): before anything else
//! runs, on every route. (The realtime gateway asks the same of its `Hello`.)
use axum::{
    body::Body,
    extract::Request,
    http::{HeaderName, HeaderValue, header::CACHE_CONTROL},
    middleware::Next,
    response::Response,
};
use tokuly_api_version::{API_VERSION, HEADER, Mismatch};
use tokuly_core::{AppError, auth::from_our_web};

pub const HEADER_NAME: HeaderName = HeaderName::from_static(HEADER);

/// Refuses a client of another version, and says the server's in every answer.
pub async fn versioned(request: Request, next: Next) -> Response {
    // What is not even text is no version either.
    let sent = request.headers().get(HEADER_NAME).map(|value| value.to_str().unwrap_or("?"));
    let mut response = match API_VERSION.serves_sent(sent, from_our_web(request.headers())) {
        Ok(()) => next.run(request).await,
        Err(mismatch) => {
            let mut refused = refusal(mismatch).into_http_response(request.headers()).map(Body::new);
            // It is about who asked, not about what: never the answer to the next one who asks.
            refused.headers_mut().insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
            refused
        }
    };
    response.headers_mut().insert(HEADER_NAME, API_VERSION.to_string().parse().expect("digits and a dot"));
    response
}

fn refusal(mismatch: Mismatch) -> connectrpc::ConnectError {
    let message = match mismatch {
        Mismatch::ClientOutdated => "this client was built for an older version of the API: update it",
        Mismatch::ServerOutdated => "this client was built for a newer version of the API than this server's",
    };
    AppError::precondition(mismatch.reason(), message).into()
}

#[cfg(test)]
mod tests {
    use axum::{Router, middleware::from_fn, routing::post};
    use http::StatusCode;
    use tower::ServiceExt as _;

    use super::*;

    async fn answer(sent: Option<&[u8]>, content_type: &str) -> Response {
        let app = Router::new().route("/call", post(|| async { "served" })).layer(from_fn(versioned));
        let mut request = Request::post("/call").header("content-type", content_type).body(Body::empty()).unwrap();
        if let Some(sent) = sent {
            request.headers_mut().insert(HEADER_NAME, http::HeaderValue::from_bytes(sent).unwrap());
        }
        app.oneshot(request).await.unwrap()
    }

    #[tokio::test]
    async fn every_answer_says_the_version_and_only_another_one_is_refused() {
        let (major, minor) = (API_VERSION.major, API_VERSION.minor);
        for (sent, refused) in [
            (None, None),
            (Some(format!("{major}.{minor}")), None),
            (Some(format!("{major}.0")), None),
            (Some(format!("{}.{minor}", major - 1)), Some("CLIENT_OUTDATED")),
            (Some("nonsense".to_owned()), Some("CLIENT_OUTDATED")),
            (Some(format!("{major}.{}", minor + 1)), Some("SERVER_OUTDATED")),
            (Some(format!("{}.0", major + 1)), Some("SERVER_OUTDATED")),
        ] {
            let response = answer(sent.as_deref().map(str::as_bytes), "application/json").await;
            assert_eq!(response.headers()[HEADER_NAME], API_VERSION.to_string(), "{sent:?}");
            let reason = response.headers().get("x-tokuly-error").map(|reason| reason.to_str().unwrap());
            assert_eq!(reason, refused, "{sent:?}");
            let status = if refused.is_some() { StatusCode::BAD_REQUEST } else { StatusCode::OK };
            assert_eq!(response.status(), status, "{sent:?}");
            let kept = response.headers().get(CACHE_CONTROL).map(|value| value.to_str().unwrap());
            assert_eq!(kept, refused.map(|_| "no-store"), "{sent:?}");
        }
        let response = answer(Some(b"\xff"), "application/json").await;
        assert_eq!(response.headers()["x-tokuly-error"], "CLIENT_OUTDATED");
    }

    /// A page of Tokuly's web that names no version is one from before pages named theirs.
    #[tokio::test]
    async fn a_page_of_the_web_names_its_version() {
        let app = Router::new().route("/call", post(|| async { "served" })).layer(from_fn(versioned));
        let ask = |client: &str| Request::post("/call").header("x-tokuly-client", client).body(Body::empty()).unwrap();
        let page = app.clone().oneshot(ask("web")).await.unwrap();
        assert_eq!(page.headers()["x-tokuly-error"], "CLIENT_OUTDATED");
        assert_eq!(app.oneshot(ask("my-app/1.0")).await.unwrap().status(), StatusCode::OK);
    }

    /// A stream and gRPC are refused as their protocols say: in a body or a status of their own.
    #[tokio::test]
    async fn the_refusal_has_the_shape_of_the_call() {
        let stream = answer(Some(b"0.1"), "application/connect+proto").await;
        assert_eq!(stream.status(), StatusCode::OK);
        assert_eq!(stream.headers()["x-tokuly-error"], "CLIENT_OUTDATED");
        assert_eq!(answer(Some(b"0.1"), "application/grpc").await.headers()["grpc-status"], "9");
    }
}
