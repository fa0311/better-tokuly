//! Recognising links that clients can show as rich inline embeds:
//! YouTube videos, Spotify content, and pages of this Tokuly instance.
use tokuly_core::host::{Host, Site};
use tokuly_core::pages;
use tokuly_proto::common::SubjectType;
use url::Url;

/// The provider of this instance's own pages.
pub const OWN: &str = "tokuly";

/// A recognised embeddable link.
///
/// The clients recognise the players themselves too, for the frame of a link
/// the server has not seen (`embedOf` of `@tokuly/core/link-cards`): both are
/// tested with `packages/core/src/link-cards/embeds.json`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Embed {
    /// `youtube`, `spotify` or `tokuly`.
    pub provider: &'static str,
    /// Provider-specific ID; see `LinkPreview.embed_id` in the proto.
    pub id: String,
}

impl Embed {
    fn new(provider: &'static str, id: impl Into<String>) -> Self {
        Self { provider, id: id.into() }
    }

    /// The oEmbed endpoint that describes this embed (title, thumbnail).
    ///
    /// Written out here although both providers' pages name it themselves
    /// ([`super::oembed`]): the link alone says which one it is, so it is one
    /// small request, where discovery would load the whole page first.
    pub fn oembed_url(&self, page: &Url) -> Option<Url> {
        let endpoint = match self.provider {
            "youtube" => "https://www.youtube.com/oembed",
            "spotify" => "https://open.spotify.com/oembed",
            _ => return None,
        };
        Url::parse_with_params(endpoint, [("url", page.as_str()), ("format", "json")]).ok()
    }

    /// A thumbnail that exists without asking the provider.
    pub fn fallback_image(&self) -> Option<String> {
        (self.provider == "youtube").then(|| format!("https://i.ytimg.com/vi/{}/hqdefault.jpg", self.id))
    }

    pub fn site_name(&self) -> &'static str {
        match self.provider {
            "youtube" => "YouTube",
            "spotify" => "Spotify",
            _ => "Tokuly",
        }
    }
}

fn is_youtube_id(id: &str) -> bool {
    id.len() == 11 && id.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}

fn youtube(url: &Url, host: &str) -> Option<Embed> {
    let mut segments = url.path_segments()?;
    let first = segments.next().unwrap_or_default();
    let id = match host {
        "youtu.be" => first.to_owned(),
        "youtube.com" | "m.youtube.com" | "music.youtube.com" | "youtube-nocookie.com" => match first {
            "watch" => url.query_pairs().find(|(key, _)| key == "v")?.1.into_owned(),
            "shorts" | "embed" | "live" | "v" => segments.next()?.to_owned(),
            _ => return None,
        },
        _ => return None,
    };
    is_youtube_id(&id).then(|| Embed::new("youtube", id))
}

fn spotify(url: &Url) -> Option<Embed> {
    let mut segments: Vec<&str> = url.path_segments()?.filter(|s| !s.is_empty()).collect();
    // Localised links carry a prefix: /intl-ja/track/…
    if segments.first().is_some_and(|s| s.starts_with("intl-")) {
        segments.remove(0);
    }
    let [kind, id, ..] = segments.as_slice() else { return None };
    let known = matches!(*kind, "track" | "album" | "playlist" | "episode" | "show" | "artist");
    (known && id.len() == 22 && id.bytes().all(|b| b.is_ascii_alphanumeric()))
        .then(|| Embed::new("spotify", format!("{kind}/{id}")))
}

/// Pages of this instance that have a native card: the list of pages
/// ([`tokuly_core::pages`]) says what the address is of. The client asks the
/// domain of the thing with the viewer's own permissions, so a hidden
/// community stays hidden from whoever may not read it.
fn tokuly(url: &Url) -> Option<Embed> {
    let (kind, id) = pages::named(url)?;
    let kind = match kind {
        SubjectType::SUBJECT_TYPE_USER => "user",
        SubjectType::SUBJECT_TYPE_CHANNEL => "channel",
        SubjectType::SUBJECT_TYPE_VIDEO => "video",
        SubjectType::SUBJECT_TYPE_SHORT => "short",
        SubjectType::SUBJECT_TYPE_LIVE_STREAM => "live",
        SubjectType::SUBJECT_TYPE_CLIP => "clip",
        SubjectType::SUBJECT_TYPE_NOTE => "note",
        SubjectType::SUBJECT_TYPE_PLAYLIST => "playlist",
        SubjectType::SUBJECT_TYPE_STAMP_PACK => "stamps",
        SubjectType::SUBJECT_TYPE_COMMUNITY => "community",
        SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD => "community_thread",
        SubjectType::SUBJECT_TYPE_PLAN => "plan",
        _ => return None,
    };
    Some(Embed::new(OWN, format!("{kind}/{id}")))
}

/// Whether `url` points at this instance.
pub fn is_own(url: &Url, public_url: &str) -> bool {
    Site::of_address(public_url).is_some_and(|own| own.has(url))
}

/// The embed a URL stands for, if any. `public_url` is this instance's origin.
pub fn recognise(url: &Url, public_url: &str) -> Option<Embed> {
    if is_own(url, public_url) {
        return tokuly(url);
    }
    let host = Host::of(url)?;
    let host = host.as_str().strip_prefix("www.").unwrap_or(host.as_str());
    match host {
        "youtube.com" | "m.youtube.com" | "music.youtube.com" | "youtu.be" | "youtube-nocookie.com" => {
            youtube(url, host)
        }
        "open.spotify.com" => spotify(url),
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const OWN: &str = "https://tokuly.example";

    fn embed(url: &str) -> Option<(&'static str, String)> {
        recognise(&Url::parse(url).unwrap(), OWN).map(|e| (e.provider, e.id))
    }

    /// The apps draw the frame of a link before the server has seen it: both read the same addresses.
    #[test]
    fn players_are_known_by_the_address_as_the_apps_know_them() {
        #[derive(serde::Deserialize)]
        struct Case {
            url: String,
            embed: Option<(String, String)>,
        }
        #[derive(serde::Deserialize)]
        struct Cases {
            cases: Vec<Case>,
        }
        let read: Cases =
            serde_json::from_str(include_str!("../../../../../packages/core/src/link-cards/embeds.json")).unwrap();
        assert!(!read.cases.is_empty());
        for Case { url, embed: expected } in read.cases {
            let found = embed(&url).map(|(provider, id)| (provider.to_owned(), id));
            assert_eq!(found, expected, "{url}");
        }
    }

    #[test]
    fn this_instance_is_recognised_however_its_name_is_spelled() {
        let spellings = ["とくりー.example", "xn--y8j6b9ett.example", "XN--Y8J6B9ETT.Example", "とくりー.example."];
        for (own, host) in spellings.iter().flat_map(|own| spellings.map(|host| (own, host))) {
            let link = Url::parse(&format!("https://{host}/watch/abc")).unwrap();
            let found = recognise(&link, &format!("https://{own}"));
            assert_eq!(found, Some(Embed::new("tokuly", "video/abc")), "{host} on {own}");
        }
    }

    #[test]
    fn own_pages_become_native_cards() {
        assert_eq!(
            embed("https://tokuly.example/watch/dQw4w9WgXcQ?t=10"),
            Some(("tokuly", "video/dQw4w9WgXcQ".into()))
        );
        assert_eq!(embed("https://tokuly.example/shorts/abc123DEF45"), Some(("tokuly", "short/abc123DEF45".into())));
        assert_eq!(
            embed("https://tokuly.example/live/0190a1b2-0000-7000-8000-000000000001"),
            Some(("tokuly", "live/0190a1b2-0000-7000-8000-000000000001".into()))
        );
        assert_eq!(embed("https://tokuly.example/@alice"), Some(("tokuly", "user/alice".into())));
        assert_eq!(embed("https://tokuly.example/c/@games"), Some(("tokuly", "channel/games".into())));
        assert_eq!(embed("https://tokuly.example/notes/abc/replies"), Some(("tokuly", "note/abc".into())));
        assert_eq!(embed("https://tokuly.example/g/neko"), Some(("tokuly", "community/neko".into())));
        assert_eq!(embed("https://tokuly.example/g/neko/manage"), Some(("tokuly", "community/neko".into())));
        assert_eq!(
            embed("https://tokuly.example/g/neko/t/bXou6FpLkfK"),
            Some(("tokuly", "community_thread/bXou6FpLkfK".into()))
        );
        assert_eq!(
            embed("https://tokuly.example/g/neko/events/0190a1b2-0000-7000-8000-000000000001"),
            Some(("tokuly", "plan/0190a1b2-0000-7000-8000-000000000001".into()))
        );
        assert_eq!(
            embed("https://tokuly.example/plans/0190a1b2-0000-7000-8000-000000000001"),
            Some(("tokuly", "plan/0190a1b2-0000-7000-8000-000000000001".into()))
        );
        assert_eq!(embed("https://tokuly.example/g/"), None);
        assert_eq!(embed("https://tokuly.example/settings"), None);
        assert_eq!(embed("https://tokuly.example/"), None);
        assert_eq!(embed("https://tokuly.example/watch/%3Cscript%3E"), None);
        // Same host on another port is another site.
        assert_eq!(embed("https://tokuly.example:8443/watch/abc"), None);
        // A page beside the things of its area, and an address without a page.
        assert_eq!(embed("https://tokuly.example/notes/tags/neko"), None);
        assert_eq!(embed("https://tokuly.example/video/abc"), None);
        assert!(is_own(&Url::parse("https://tokuly.example:443/x").unwrap(), OWN));
        assert!(is_own(&Url::parse("http://tokuly.example/x").unwrap(), OWN), "the same page, whatever the scheme");
        assert!(!is_own(&Url::parse("https://tokuly.example:8443/x").unwrap(), OWN));
        for own in ["https://とくりー.ゆき.com", "https://xn--y8j6b9ett.xn--w8j2f.com"] {
            for link in ["https://とくりー.ゆき.com/x", "https://xn--y8j6b9ett.xn--w8j2f.com./x"] {
                assert!(is_own(&Url::parse(link).unwrap(), own), "{link} {own}");
            }
        }
    }

    #[test]
    fn oembed_endpoints() {
        let page = Url::parse("https://www.youtube.com/watch?v=dQw4w9WgXcQ").unwrap();
        let embed = recognise(&page, OWN).unwrap();
        assert_eq!(
            embed.oembed_url(&page).unwrap().as_str(),
            "https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DdQw4w9WgXcQ&format=json"
        );
        assert_eq!(embed.fallback_image().as_deref(), Some("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg"));
        assert_eq!(Embed { provider: "tokuly", id: "video/x".into() }.oembed_url(&page), None);
    }
}
