//! Mock-server tests: no real Tokuly server or external mock crate is used.

use std::{
    collections::HashMap,
    sync::{
        atomic::{AtomicUsize, Ordering},
        Arc,
    },
    time::Duration,
};

use serde_json::json;
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
};
use tokuly_sdk::{AuthCapabilities, Client, Error, AUTH_SERVICE};

async fn read_request(socket: &mut TcpStream) -> String {
    let mut data = Vec::new();
    let mut chunk = [0u8; 4096];
    let header_end = loop {
        let read = socket
            .read(&mut chunk)
            .await
            .expect("failed to read request");
        assert!(
            read > 0,
            "client closed the connection before sending headers"
        );
        data.extend_from_slice(&chunk[..read]);
        if let Some(position) = data.windows(4).position(|window| window == b"\r\n\r\n") {
            break position + 4;
        }
    };

    let head = String::from_utf8_lossy(&data[..header_end]);
    let content_length = head
        .lines()
        .find_map(|line| {
            let (name, value) = line.split_once(':')?;
            name.eq_ignore_ascii_case("content-length")
                .then(|| value.trim().parse::<usize>().expect("bad content-length"))
        })
        .unwrap_or(0);
    while data.len() < header_end + content_length {
        let read = socket
            .read(&mut chunk)
            .await
            .expect("failed to read request body");
        assert!(
            read > 0,
            "client closed the connection before sending the body"
        );
        data.extend_from_slice(&chunk[..read]);
    }
    String::from_utf8(data).expect("request was not UTF-8")
}

async fn serve_once(listener: TcpListener, status: u16, body: &str, extra_headers: &str) -> String {
    let (mut socket, _) = listener
        .accept()
        .await
        .expect("failed to accept connection");
    let request = read_request(&mut socket).await;
    let reason = match status {
        200 => "OK",
        400 => "Bad Request",
        401 => "Unauthorized",
        429 => "Too Many Requests",
        _ => "Error",
    };
    let response = format!(
        "HTTP/1.1 {status} {reason}\r\ncontent-type: application/json\r\n{extra_headers}content-length: {}\r\nconnection: close\r\n\r\n{body}",
        body.len()
    );
    socket
        .write_all(response.as_bytes())
        .await
        .expect("failed to write response");
    socket.flush().await.expect("failed to flush response");
    request
}

fn parse_request(raw: &str) -> (String, HashMap<String, String>, String) {
    let (head, body) = raw
        .split_once("\r\n\r\n")
        .expect("request has no header terminator");
    let mut lines = head.lines();
    let request_line = lines.next().expect("missing request line").to_owned();
    let headers = lines
        .filter_map(|line| {
            let (name, value) = line.split_once(':')?;
            Some((name.trim().to_ascii_lowercase(), value.trim().to_owned()))
        })
        .collect();
    (request_line, headers, body.to_owned())
}

#[tokio::test]
async fn typed_call_sends_connect_headers_and_decodes_response() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let server = tokio::spawn(serve_once(
        listener,
        200,
        r#"{"capabilities":{"passkeysAvailable":true}}"#,
        "",
    ));

    let client = Client::builder()
        .base_url(format!("http://{address}/"))
        .access_token("test-token")
        .client_name("rust-tests")
        .build()
        .unwrap();
    let capabilities = client.get_auth_capabilities().await.unwrap();
    assert_eq!(
        capabilities,
        AuthCapabilities {
            passkeys_available: true
        }
    );

    let (request_line, headers, body) = parse_request(&server.await.unwrap());
    assert_eq!(
        request_line,
        format!("POST /{AUTH_SERVICE}/GetAuthCapabilities HTTP/1.1")
    );
    assert_eq!(
        headers.get("content-type").map(String::as_str),
        Some("application/json")
    );
    assert_eq!(
        headers.get("connect-protocol-version").map(String::as_str),
        Some("1")
    );
    assert_eq!(
        headers.get("authorization").map(String::as_str),
        Some("Bearer test-token")
    );
    assert_eq!(
        headers.get("x-tokuly-client").map(String::as_str),
        Some("rust-tests")
    );
    assert_eq!(body, "{}");
}

#[tokio::test]
async fn low_level_call_sends_json_body_and_uses_token_provider() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let server = tokio::spawn(serve_once(
        listener,
        200,
        r#"{"available":true,"normalized":"nakasyou","reason":""}"#,
        "",
    ));

    let calls = Arc::new(AtomicUsize::new(0));
    let calls_in_provider = calls.clone();
    let client = Client::builder()
        .base_url(format!("http://{address}"))
        .token_provider(move || {
            calls_in_provider.fetch_add(1, Ordering::SeqCst);
            Some("provider-token".to_owned())
        })
        .timeout(Duration::from_secs(2))
        .client_name("cli")
        .build()
        .unwrap();

    let response = client
        .call(AUTH_SERVICE, "CheckHandle", json!({ "handle": "nakasyou" }))
        .await
        .unwrap();
    assert_eq!(response["available"], true);
    assert_eq!(response["normalized"], "nakasyou");
    assert_eq!(calls.load(Ordering::SeqCst), 1);

    let (request_line, headers, body) = parse_request(&server.await.unwrap());
    assert_eq!(
        request_line,
        format!("POST /{AUTH_SERVICE}/CheckHandle HTTP/1.1")
    );
    assert_eq!(
        headers.get("authorization").map(String::as_str),
        Some("Bearer provider-token")
    );
    assert_eq!(
        headers.get("x-tokuly-client").map(String::as_str),
        Some("cli")
    );
    assert_eq!(body, r#"{"handle":"nakasyou"}"#);
}

#[tokio::test]
async fn connect_error_is_preserved() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let body = r#"{"code":"invalid_argument","message":"handle is taken","details":[{"type":"tokuly.common.v1.Reason","value":"HANDLE_TAKEN"}]}"#;
    let server = tokio::spawn(serve_once(
        listener,
        400,
        body,
        "x-tokuly-error: HANDLE_TAKEN\r\n",
    ));

    let client = Client::builder()
        .base_url(format!("http://{address}"))
        .build()
        .unwrap();
    let error = client.check_handle("taken").await.unwrap_err();
    match error {
        Error::Api(api) => {
            assert_eq!(api.status, 400);
            assert_eq!(api.code.as_deref(), Some("invalid_argument"));
            assert_eq!(api.message, "handle is taken");
            assert_eq!(api.reason.as_deref(), Some("HANDLE_TAKEN"));
            assert_eq!(api.details.len(), 1);
            assert_eq!(api.details[0]["type"], "tokuly.common.v1.Reason");
            assert_eq!(api.details[0]["value"], "HANDLE_TAKEN");
        }
        other => panic!("expected an API error, got {other:?}"),
    }

    let (_, headers, body) = parse_request(&server.await.unwrap());
    assert_eq!(body, r#"{"handle":"taken"}"#);
    assert!(
        !headers.contains_key("authorization"),
        "no token should mean no Authorization header"
    );
}

#[tokio::test]
async fn non_json_error_keeps_status_and_reason() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let server = tokio::spawn(serve_once(
        listener,
        429,
        "slow down",
        "x-tokuly-error: RATE_LIMITED\r\n",
    ));

    let client = Client::builder()
        .base_url(format!("http://{address}"))
        .build()
        .unwrap();
    let error = client.get_auth_capabilities().await.unwrap_err();
    match error {
        Error::Api(api) => {
            assert_eq!(api.status, 429);
            assert_eq!(api.message, "slow down");
            assert_eq!(api.reason.as_deref(), Some("RATE_LIMITED"));
            assert_eq!(api.code, None);
            assert!(api.details.is_empty());
        }
        other => panic!("expected an API error, got {other:?}"),
    }
    server.await.unwrap();
}

#[tokio::test]
async fn generated_unary_wrapper_uses_the_full_rpc_path() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let server = tokio::spawn(serve_once(
        listener,
        200,
        r#"{"available":true,"normalized":"alice","reason":""}"#,
        "",
    ));

    let client = Client::builder()
        .base_url(format!("http://{address}"))
        .build()
        .unwrap();
    let response = client
        .identity_v1()
        .auth_service()
        .check_handle(json!({ "handle": "Alice" }))
        .await
        .unwrap();
    assert_eq!(response["available"], true);

    let (request_line, _headers, body) = parse_request(&server.await.unwrap());
    assert_eq!(
        request_line,
        "POST /tokuly.identity.v1.AuthService/CheckHandle HTTP/1.1"
    );
    assert_eq!(body, r#"{"handle":"Alice"}"#);
}

fn connect_frame(payload: &str, end: bool) -> Vec<u8> {
    let mut frame = vec![if end { 2 } else { 0 }];
    frame.extend_from_slice(&(payload.len() as u32).to_be_bytes());
    frame.extend_from_slice(payload.as_bytes());
    frame
}

#[tokio::test]
async fn generated_server_streaming_wrapper_decodes_connect_json_frames() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let server = tokio::spawn(async move {
        let (mut socket, _) = listener.accept().await.unwrap();
        let request = read_request(&mut socket).await;
        let mut body = connect_frame(r#"{"n":1}"#, false);
        body.extend_from_slice(&connect_frame(r#"{"n":2}"#, false));
        body.extend_from_slice(&connect_frame("{}", true));
        let response = format!(
            "HTTP/1.1 200 OK\r\ncontent-type: application/connect+json\r\ncontent-length: {}\r\nconnection: close\r\n\r\n",
            body.len()
        );
        socket.write_all(response.as_bytes()).await.unwrap();
        socket.write_all(&body).await.unwrap();
        socket.flush().await.unwrap();
        request
    });

    let client = Client::builder()
        .base_url(format!("http://{address}"))
        .access_token("stream-token")
        .build()
        .unwrap();
    let mut stream = client
        .geo_v1()
        .location_service()
        .watch_friend_locations(json!({}))
        .await
        .unwrap();
    assert_eq!(stream.next_message().await.unwrap(), Some(json!({ "n": 1 })));
    assert_eq!(stream.next_message().await.unwrap(), Some(json!({ "n": 2 })));
    assert_eq!(stream.next_message().await.unwrap(), None);

    let (request_line, headers, body) = parse_request(&server.await.unwrap());
    assert_eq!(
        request_line,
        "POST /tokuly.geo.v1.LocationService/WatchFriendLocations HTTP/1.1"
    );
    assert_eq!(
        headers.get("content-type").map(String::as_str),
        Some("application/connect+json")
    );
    assert_eq!(
        headers.get("authorization").map(String::as_str),
        Some("Bearer stream-token")
    );
    assert_eq!(body.len(), 7);
    assert_eq!(&body.as_bytes()[5..], b"{}");
}
