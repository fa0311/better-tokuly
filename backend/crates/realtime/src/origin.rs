//! Which browser origins may open a realtime connection.
//!
//! Connections authenticate with a token inside the `Hello` frame, never
//! with cookies, so a foreign page cannot act as a signed-in user. The
//! origin check is still worth having: it keeps other sites from using the
//! gateway as their own anonymous event stream.
use tokuly_core::origins::{AllowedOrigins, Origin};

/// Whether a connection request may proceed. `origin` is the `Origin`
/// header; `host` is the authority the request was sent to.
pub(crate) fn may_connect(allowed: &AllowedOrigins, origin: Option<&str>, host: Option<&str>) -> bool {
    // Native apps and server-side clients send no Origin: nothing to check.
    let Some(origin) = origin else { return true };
    let Some(origin) = Origin::of_header(origin) else { return false };
    // Some native WebSocket stacks (React Native) invent an Origin from
    // the URL they connect to. No web page lives on the gateway's own
    // address, so an origin equal to it cannot be a foreign site.
    allowed.has(&origin) || host.is_some_and(|host| origin.is_at(host))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_page_the_gateway_itself_and_clients_without_an_origin_may_connect() {
        let allowed = AllowedOrigins::new(["https://とくりー.ゆき.com"], false);
        let may = |origin, host| may_connect(&allowed, origin, host);
        assert!(may(None, None));
        assert!(may(Some("https://xn--y8j6b9ett.xn--w8j2f.com"), None));
        assert!(may(Some("http://192.168.1.20:8082"), Some("192.168.1.20:8082")));
        assert!(may(Some("https://xn--w8j2f.com"), Some("xn--w8j2f.com")));
        assert!(!may(Some("http://192.168.1.20:3000"), Some("192.168.1.20:8082")));
        assert!(!may(Some("https://xn--w8j2f.com"), Some("rt.example")));
        assert!(!may(Some("null"), Some("rt.example")));
        assert!(!may(Some("https://a@rt.example"), Some("rt.example")));
    }
}
