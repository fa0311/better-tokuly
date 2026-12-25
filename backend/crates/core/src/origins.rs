//! Which web pages may talk to this server from a browser.
//!
//! A browser names the page a request comes from in `Origin`: scheme, host and
//! port, the host in ASCII (RFC 6454, section 6.2; the URL standard's
//! serialization). The settings it is compared with are written by people, so
//! both sides are parsed and compared as [`Site`]s. CORS and the realtime
//! gateway ask the same list.
use url::Url;

use crate::host::{Host, Site};

/// Scheme, host and port of an address. `ws` is the origin `http` and `wss`
/// is `https`: a WebSocket is opened by a page of that origin.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Origin {
    scheme: String,
    pub site: Site,
}

impl Origin {
    /// The origin of an address; `None` for what has no host. A custom scheme
    /// has no origin in the URL standard, but Tauri's pages send one
    /// (`tauri://localhost`).
    pub fn parse(address: &str) -> Option<Self> {
        let url = Url::parse(address.trim()).ok()?;
        let scheme = match url.scheme() {
            "ws" => "http",
            "wss" => "https",
            other => other,
        };
        Some(Self { scheme: scheme.to_owned(), site: Site::of(&url)? })
    }

    /// What an `Origin` header names: scheme, host and port and nothing else
    /// (RFC 6454, section 7.1), so none for `null`, a path or user
    /// information. The slash of an empty path is let through.
    pub fn of_header(header: &str) -> Option<Self> {
        let url = Url::parse(header).ok()?;
        let bare = url.username().is_empty()
            && url.password().is_none()
            && matches!(url.path(), "" | "/")
            && url.query().is_none()
            && url.fragment().is_none();
        bare.then(|| Self::parse(header)).flatten()
    }

    /// Whether `authority` (a `Host` header) is where this origin's pages are.
    pub fn is_at(&self, authority: &str) -> bool {
        Self::parse(&format!("{}://{}", self.scheme, authority.trim())).as_ref() == Some(self)
    }

    /// A page served from this machine: dev servers, Expo web and Tauri run
    /// on assorted local ports.
    fn is_local(&self) -> bool {
        let local = |host: &Host| matches!(host.as_str(), "localhost" | "127.0.0.1" | "[::1]" | "tauri.localhost");
        match self.scheme.as_str() {
            "http" | "https" => local(&self.site.host),
            "tauri" => self.site.host.as_str() == "localhost",
            _ => false,
        }
    }
}

/// None by default: every page is a foreign one.
#[derive(Debug, Clone, Default)]
pub struct AllowedOrigins {
    allowed: Vec<Origin>,
    /// Development: any page served from this machine.
    local: bool,
}

impl AllowedOrigins {
    /// `addresses` are the public URL and what the operator adds; one that is
    /// no address (an empty setting) allows nothing.
    pub fn new<'a>(addresses: impl IntoIterator<Item = &'a str>, local: bool) -> Self {
        Self { allowed: addresses.into_iter().filter_map(Origin::parse).collect(), local }
    }

    pub fn has(&self, origin: &Origin) -> bool {
        self.allowed.contains(origin) || (self.local && origin.is_local())
    }

    /// [`Self::has`] for an `Origin` header as it came.
    pub fn allows(&self, header: &str) -> bool {
        Origin::of_header(header).is_some_and(|origin| self.has(&origin))
    }

    /// Whether a request comes from a page outside this list. Apps and
    /// servers name no `Origin`, nor do the plain page loads of a browser.
    pub fn is_foreign(&self, headers: &http::HeaderMap) -> bool {
        headers
            .get_all(http::header::ORIGIN)
            .iter()
            .any(|origin| !origin.to_str().is_ok_and(|origin| self.allows(origin)))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const ASCII: &str = "https://xn--y8j6b9ett.xn--w8j2f.com";

    fn production() -> AllowedOrigins {
        AllowedOrigins::new(
            ["https://tokuly.example", "wss://rt.tokuly.example/rt/ws", "https://studio.tokuly.example/", "", "nope"],
            false,
        )
    }

    #[test]
    fn a_page_under_a_japanese_name_is_known_however_the_setting_is_written() {
        for setting in
            ["https://とくりー.ゆき.com", "wss://とくりー。ゆき。com/rt/ws", "https://とくりー.ゆき.com./", ASCII]
        {
            let allowed = AllowedOrigins::new([setting], false);
            assert!(allowed.allows(ASCII), "{setting}");
            for other in ["https://xn--w8j2f.com", "http://xn--y8j6b9ett.xn--w8j2f.com", &format!("{ASCII}:8443")] {
                assert!(!allowed.allows(other), "{setting} {other}");
            }
        }
    }

    #[test]
    fn scheme_host_and_port_have_to_match() {
        let allowed = production();
        assert!(allowed.allows("https://tokuly.example"));
        assert!(allowed.allows("https://tokuly.example:443"), "the scheme's own port");
        assert!(allowed.allows("https://studio.tokuly.example"));
        assert!(allowed.allows("https://rt.tokuly.example"), "the page of a WebSocket's address");
        for other in [
            "https://evil.example",
            "http://tokuly.example",
            "https://tokuly.example:8443",
            "https://tokuly.example.evil.example",
            "https://tokuly.example@evil.example",
            "https://evil@tokuly.example",
            "https://tokuly.example/page",
            "https://tokuly.example?x",
            "https://tokuly.example#x",
            "https://example",
            "https://evil-tokuly.example",
            "https://a.tokuly.example",
            "https://evil.example, https://tokuly.example",
            "null",
            "",
        ] {
            assert!(!allowed.allows(other), "{other}");
        }
    }

    #[test]
    fn a_page_of_this_machine_is_allowed_in_development_only() {
        let development = AllowedOrigins::new(["http://localhost:8080"], true);
        for origin in [
            "http://localhost:5173",
            "http://127.0.0.1:3000",
            "https://localhost",
            "tauri://localhost",
            "http://tauri.localhost",
            "http://[::1]:19006",
        ] {
            assert!(development.allows(origin), "{origin}");
            assert!(!production().allows(origin), "{origin}");
        }
        for other in ["http://localhost.evil.example", "https://evil.example", "tauri://evil.example"] {
            assert!(!development.allows(other), "{other}");
        }
    }

    #[test]
    fn an_origin_is_at_the_address_its_pages_are_served_from() {
        let origin = Origin::parse("http://192.168.1.20:8082").unwrap();
        assert!(origin.is_at("192.168.1.20:8082"));
        assert!(!origin.is_at("192.168.1.20:3000"));
        assert!(Origin::parse(ASCII).unwrap().is_at("XN--Y8J6B9ETT.xn--w8j2f.com:443"));
        assert!(!origin.is_at(""));
    }
}
