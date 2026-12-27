//! Host names, in one spelling.
//!
//! A name is written in any alphabet (`とくりー.ゆき.com`) and travels in ASCII
//! (`xn--y8j6b9ett.xn--w8j2f.com`). [`Host`] is the second: read by the URL
//! standard's host parser (UTS #46: lower case, `。` and full-width letters
//! mapped, RFC 5891 for the rest), without the root's trailing dot. Only
//! parsing makes one, so what is compared, stored or sent as a `Host` has one
//! spelling. [`Site`] is a host with its port, what an address on the web is
//! compared by.
//!
//! What a person reads is a matter of whose name it is: this server's own, and
//! one the person typed, in its own alphabet ([`Host::unicode`]); another
//! site's only where it cannot be taken for a different name
//! ([`Host::shown`]). The apps' side of the same rules is `@tokuly/core/hosts`.
use std::fmt;

use unicode_security::{RestrictionLevel, RestrictionLevelDetection as _, skeleton};
use url::Url;

/// A host as the wire has it: a domain in ASCII, an IPv4 address, or an IPv6
/// address in brackets.
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct Host(String);

impl Host {
    /// The host `text` names, in whatever spelling. `None` for anything that
    /// is not one host (empty, a port or a path with it, a name IDNA refuses).
    pub fn parse(text: &str) -> Option<Self> {
        Self::from_parsed(&url::Host::parse(text.trim()).ok()?)
    }

    /// The host of `url`, of any scheme.
    pub fn of(url: &Url) -> Option<Self> {
        if is_special(url) {
            return Self::from_parsed(&url.host()?.to_owned());
        }
        // The standard keeps the host of a scheme it does not know (`smtp:`, `rtmp:`) as it is
        // written, percent-encoded: read it as the web's schemes are.
        let name = percent_encoding::percent_decode_str(url.host_str()?).decode_utf8().ok()?.into_owned();
        Self::parse(&name)
    }

    fn from_parsed(host: &url::Host<String>) -> Option<Self> {
        let name = host.to_string();
        let name = name.strip_suffix('.').unwrap_or(&name);
        (!name.is_empty() && !name.ends_with('.')).then(|| Self(name.to_owned()))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }

    /// The part of the name somebody registered, by the Public Suffix List:
    /// `example.co.jp` of `a.b.example.co.jp`, and `me.github.io`, under which
    /// others have names of their own. `None` for an address, and for a name
    /// anybody registers under (`co.jp`).
    pub fn registrable(&self) -> Option<&str> {
        let is_address = self.0.starts_with('[') || self.0.parse::<std::net::Ipv4Addr>().is_ok();
        if is_address { None } else { psl::domain_str(&self.0) }
    }

    /// The name in its own alphabet, for a name the reader has no reason to
    /// doubt: this server's own, or one they typed themselves.
    pub fn unicode(&self) -> String {
        self.0.split('.').map(own_alphabet).collect::<Vec<_>>().join(".")
    }

    /// Another site's name as a person is shown it: each part in its own
    /// alphabet, but the ones that could be read as something else, which stay
    /// `xn--…` as a browser's address bar has them.
    ///
    /// The rule is UTS #39's: letters of one writing system, or of Latin with
    /// Japanese, Chinese or Korean ("Highly Restrictive", section 5.2), and
    /// not all of them look-alikes of ASCII (section 4's skeleton).
    pub fn shown(&self) -> String {
        let shown = |label: &str| {
            let own = own_alphabet(label);
            if own != label && looks_like_another(&own) { label.to_owned() } else { own }
        };
        self.0.split('.').map(shown).collect::<Vec<_>>().join(".")
    }
}

/// A label of a host, `xn--` undone.
fn own_alphabet(label: &str) -> String {
    match idna::domain_to_unicode(label) {
        (name, Ok(())) => name,
        _ => label.to_owned(),
    }
}

fn looks_like_another(label: &str) -> bool {
    label.detect_restriction_level() > RestrictionLevel::HighlyRestrictive || skeleton(label).all(|c| c.is_ascii())
}

/// Whether the URL standard knows the scheme, and so read the host by its rules.
fn is_special(url: &Url) -> bool {
    matches!(url.scheme(), "http" | "https" | "ws" | "wss" | "ftp")
}

impl fmt::Display for Host {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

impl AsRef<str> for Host {
    fn as_ref(&self) -> &str {
        &self.0
    }
}

/// A host and its port (`host[:port]`), the scheme's own port left out. Two
/// addresses of one site are equal whatever the scheme: a link typed as
/// `http://` names the same page.
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct Site {
    pub host: Host,
    pub port: Option<u16>,
}

impl Site {
    pub fn of(url: &Url) -> Option<Self> {
        Some(Self { host: Host::of(url)?, port: url.port() })
    }

    /// The site of an address (`https://host[:port]/…`).
    pub fn of_address(address: &str) -> Option<Self> {
        Self::of(&Url::parse(address.trim()).ok()?)
    }

    /// Whether `url` is a page of this site on the web.
    pub fn has(&self, url: &Url) -> bool {
        matches!(url.scheme(), "http" | "https") && Self::of(url).as_ref() == Some(self)
    }

    /// `host[:port]` with the host in its own alphabet ([`Host::unicode`]).
    pub fn unicode(&self) -> String {
        with_port(&self.host.unicode(), self.port)
    }

    /// `host[:port]` as another site is shown ([`Host::shown`]).
    pub fn shown(&self) -> String {
        with_port(&self.host.shown(), self.port)
    }
}

fn with_port(host: &str, port: Option<u16>) -> String {
    match port {
        Some(port) => format!("{host}:{port}"),
        None => host.to_owned(),
    }
}

impl fmt::Display for Site {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&with_port(self.host.as_str(), self.port))
    }
}

/// What the site of `url` is called where nobody says: its host as another
/// site is shown ([`Host::shown`]), without `www.`; empty without a host.
pub fn site_name(url: &Url) -> String {
    let host = Host::of(url).map(|host| host.shown()).unwrap_or_default();
    host.strip_prefix("www.").unwrap_or(&host).to_owned()
}

/// Another site's address as a person is shown it: its host as [`Host::shown`]
/// has it, so that no letter passes for another's.
pub fn shown_address(url: &Url) -> String {
    match (url.host_str(), Host::of(url)) {
        (Some(raw), Some(host)) => url.as_str().replacen(raw, &host.shown(), 1),
        _ => url.to_string(),
    }
}

/// The server requests to `url` go to, as what is allowed towards one server is
/// counted: `host:port`, one key however the name is spelled. Every limit,
/// slot or pause per server is keyed by this, or by [`Host`] where the port
/// plays no part, never by the name as it is written.
pub fn server(url: &Url) -> String {
    let host = Host::of(url).map(|host| host.to_string()).unwrap_or_default();
    format!("{host}:{}", url.port_or_known_default().unwrap_or(0))
}

/// Whether two addresses have one origin: scheme, host and port.
pub fn same_origin(one: &Url, other: &Url) -> bool {
    one.scheme() == other.scheme() && Site::of(one).is_some_and(|site| Some(site) == Site::of(other))
}

/// `address` with its host in the one spelling and every other character as it
/// is. `None` when it is no address with a host.
pub fn address(address: &str) -> Option<String> {
    let address = address.trim();
    let host = Host::of(&Url::parse(address).ok()?)?;
    // The parser has found an authority; RFC 3986, section 3.2 has its parts.
    let start = address.find("://")? + "://".len();
    let end = address[start..].find(['/', '\\', '?', '#']).map_or(address.len(), |at| start + at);
    if start == end {
        return None;
    }
    let start = start + address[start..end].rfind('@').map_or(0, |at| at + 1);
    let end = match address[start..end].rfind(':') {
        Some(at) if !address[start + at..end].contains(']') => start + at,
        _ => end,
    };
    Some(format!("{}{host}{}", &address[..start], &address[end..]))
}

/// The `value_parser` of a setting that is an address: whichever spelling the
/// operator wrote, what is built from the setting and compared with it has
/// the one. A value that is no address stays as it is, for the domain's
/// `validate()` to refuse.
pub fn setting(text: &str) -> Result<String, std::convert::Infallible> {
    Ok(address(text).unwrap_or_else(|| text.to_owned()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_registrable_name_is_what_somebody_registered() {
        for (host, name) in [
            ("a.b.example.co.jp", Some("example.co.jp")),
            ("example.com", Some("example.com")),
            // Services under which others have names of their own.
            ("a.me.github.io", Some("me.github.io")),
            // In Unicode and in Punycode, also where the suffix itself is international.
            ("hooks.とくりー.ゆき.com", Some("xn--w8j2f.com")),
            ("HOOKS.xn--y8j6b9ett.xn--w8j2f.com.", Some("xn--w8j2f.com")),
            ("a.b.公司.cn", Some("b.xn--55qx5d.cn")),
            ("a.b.xn--55qx5d.cn", Some("b.xn--55qx5d.cn")),
            ("co.jp", None),
            ("localhost", None),
            ("192.0.2.7", None),
            ("[2001:db8::1]", None),
        ] {
            assert_eq!(Host::parse(host).unwrap().registrable(), name, "{host}");
        }
    }

    const UNICODE: &str = "とくりー.ゆき.com";
    const ASCII: &str = "xn--y8j6b9ett.xn--w8j2f.com";

    fn url(text: &str) -> Url {
        Url::parse(text).unwrap()
    }

    #[test]
    fn every_spelling_of_a_name_is_one_host() {
        for spelling in [
            UNICODE,
            ASCII,
            "XN--Y8J6B9ETT.xn--w8j2f.COM",
            "とくりー。ゆき。com",
            "とくりー.ゆき.com.",
            " とくりー.ゆき.ｃｏｍ ",
        ] {
            assert_eq!(Host::parse(spelling).unwrap().as_str(), ASCII, "{spelling}");
        }
        // A voiced kana as two characters, as some keyboards and file systems write it.
        assert_eq!(Host::parse("か\u{3099}.jp"), Host::parse("が.jp"));
        assert_eq!(Host::parse("127.0.0.1").unwrap().as_str(), "127.0.0.1");
        assert_eq!(Host::parse("[::1]").unwrap().as_str(), "[::1]");
        for bad in ["", ".", "a b", "とくりー.com/x", "とくりー.com:80", "xn--zz--.com", "mei@ゆき.com", "ゆき.com.."]
        {
            assert_eq!(Host::parse(bad), None, "{bad}");
        }
    }

    #[test]
    fn the_host_of_an_address_of_any_scheme() {
        for scheme in ["https", "wss", "smtp", "smtps", "rtmp", "srt"] {
            assert_eq!(Host::of(&url(&format!("{scheme}://{UNICODE}:25/x"))).unwrap().as_str(), ASCII, "{scheme}");
        }
        assert_eq!(Host::of(&url("smtp://127.0.0.1:25")).unwrap().as_str(), "127.0.0.1");
        assert_eq!(Host::of(&url("mailto:mei@example.com")), None);
    }

    #[test]
    fn a_name_is_shown_in_its_own_alphabet() {
        let host = Host::parse(ASCII).unwrap();
        assert_eq!((host.unicode(), host.shown()), (UNICODE.to_owned(), UNICODE.to_owned()));
        assert_eq!(Host::parse("tokuly.example").unwrap().unicode(), "tokuly.example");
    }

    /// The names both sides are tested with (`@tokuly/core/hosts` too).
    #[test]
    fn a_name_that_reads_as_another_stays_ascii() {
        let shared: serde_json::Value =
            serde_json::from_str(include_str!("../../../../packages/core/src/hosts/cases.json")).unwrap();
        let cases = shared["shown"].as_array().unwrap();
        assert!(cases.len() > 10);
        for case in cases {
            let (name, shown) = (case["name"].as_str().unwrap(), case["shown"].as_bool().unwrap());
            let host = Host::parse(name).unwrap();
            assert_eq!(host.shown(), if shown { name } else { host.as_str() }, "{name}");
            assert_eq!(host.unicode(), name);
        }
    }

    #[test]
    fn a_site_is_called_by_its_host() {
        assert_eq!(site_name(&url("https://www.とくりー.ゆき.com./a")), UNICODE);
        assert_eq!(site_name(&url("https://bаnk.example/")), "xn--bnk-6cd.example");
        assert_eq!(site_name(&url("mailto:mei@example.com")), "");
    }

    #[test]
    fn an_address_is_shown_with_its_host_in_its_alphabet() {
        assert_eq!(
            shown_address(&url("https://xn--w8j2f.com:8443/a?b=xn--w8j2f.com")),
            "https://ゆき.com:8443/a?b=xn--w8j2f.com"
        );
        assert_eq!(shown_address(&url("https://bаnk.example/login")), "https://xn--bnk-6cd.example/login");
        assert_eq!(shown_address(&url("mailto:mei@example.com")), "mailto:mei@example.com");
    }

    /// RFC 1034, section 3.1: a name with the root's dot is the same name. The
    /// URL standard's parser keeps that dot, so a key made of `host_str` has two.
    #[test]
    fn a_server_is_counted_once_however_it_is_spelled() {
        for spelling in [UNICODE, ASCII, "XN--Y8J6B9ETT.xn--w8j2f.COM", "とくりー.ゆき.com."] {
            assert_eq!(server(&url(&format!("https://{spelling}/a"))), format!("{ASCII}:443"), "{spelling}");
        }
        assert_eq!(url("https://a.example./").host_str(), Some("a.example."), "why `server` is needed");
        assert_eq!(server(&url("http://example.com./x")), "example.com:80");
        assert_eq!(server(&url("https://example.com.:8443/x")), "example.com:8443");
        assert_eq!(server(&url("http://127.0.0.1:8000/")), "127.0.0.1:8000");
        assert_eq!(server(&url("http://127.0.0.1./")), "127.0.0.1:80");
        assert_eq!(server(&url("http://[::1]:9000/")), "[::1]:9000");
    }

    #[test]
    fn a_site_is_compared_by_its_host_and_port() {
        let site = Site::of_address(&format!("https://{UNICODE}")).unwrap();
        for own in
            [format!("https://{ASCII}/notes/1"), format!("http://{UNICODE}/notes/1"), format!("https://{ASCII}.:443/")]
        {
            assert!(site.has(&url(&own)), "{own}");
        }
        for other in [format!("https://{ASCII}:8443/"), "https://ゆき.com/".into(), format!("ftp://{ASCII}/")] {
            assert!(!site.has(&url(&other)), "{other}");
        }
        assert_eq!(site.to_string(), ASCII);
        assert_eq!(Site::of_address("http://ゆき.localhost:8080").unwrap().unicode(), "ゆき.localhost:8080");
        assert!(same_origin(&url(&format!("https://{UNICODE}./a")), &url(&format!("https://{ASCII}:443/b"))));
        assert!(!same_origin(&url(&format!("http://{UNICODE}/a")), &url(&format!("https://{ASCII}/a"))));
    }

    #[test]
    fn an_address_in_the_settings_gets_the_one_spelling() {
        let read = |text: &str| setting(text).unwrap();
        assert_eq!(read("https://とくりー.ゆき.com"), format!("https://{ASCII}"));
        assert_eq!(read("https://とくりー.ゆき.com/"), format!("https://{ASCII}/"));
        assert_eq!(read("wss://とくりー.ゆき.com:8443/rt/ws"), format!("wss://{ASCII}:8443/rt/ws"));
        assert_eq!(read("smtps://mei:p%40ss@とくりー.ゆき.com:465"), format!("smtps://mei:p%40ss@{ASCII}:465"));
        assert_eq!(read("https://Tokuly.Example.:8443?a=ゆき@x:y"), "https://tokuly.example:8443?a=ゆき@x:y");
        assert_eq!(read("http://ゆき.com/{z}/{x}.png"), "http://xn--w8j2f.com/{z}/{x}.png");
        for same in [
            "",
            "nope",
            "http://localhost:8080",
            "ws://localhost:7880",
            "tauri://localhost",
            "rtmp://127.0.0.1:1935",
            "smtp://user:pa%2Fss@mail.example:25",
            "http://[::1]:9000/",
            "http://[::1]",
            "postgres://tokuly@%2Frun%2Fpostgresql/tokuly",
            "https:///ゆき.com",
            "nats://a:4222,nats://b:4222",
            "postgres:///tokuly?host=/run/postgresql",
        ] {
            assert_eq!(read(same), same);
        }
    }
}
