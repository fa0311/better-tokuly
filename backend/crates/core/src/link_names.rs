//! Links to this instance's own things in a line of text the server writes:
//! a notification, a push, a search result, a quote, the title of a thing
//! made from its text.
//!
//! In a line, a link to a note is 「📝 ノート: はじめてのノート」, never its
//! address. What it is called is for whoever reads the line: the engagement
//! domain answers through [`LinkNamer`] with the rules of a link's card
//! (`EngagementService.ResolveLinks`), so what the reader may not see, what is
//! gone and what never was all read the same. So a text is stored as it was
//! written, and its links are named each time it is shown. The apps do the
//! same for the lines they make themselves (`@tokuly/core/link-cards`,
//! `textInLine`), in the same words.
use std::{
    collections::{BTreeMap, BTreeSet},
    ops::Range,
    sync::{Arc, LazyLock},
};

use async_trait::async_trait;
use parking_lot::RwLock;
use serde::Deserialize;
use tokuly_proto::common::SubjectType;
use url::Url;
use uuid::Uuid;

use crate::{error::AppResult, host::Site, links, server_locale};

/// What a link names, for one reader.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum LinkName {
    /// A thing the reader may not see, or that is not there.
    Unavailable,
    Thing {
        kind: SubjectType,
        title: String,
    },
}

/// The domain that knows what a link names.
#[async_trait]
pub trait LinkNamer: Send + Sync + 'static {
    /// What each of `urls` names for `viewer` (`None`: a visitor), in order;
    /// `None` for one that is not the page of a thing.
    async fn names(&self, viewer: Option<Uuid>, urls: Vec<String>) -> AppResult<Vec<Option<LinkName>>>;
}

/// How many addresses are named for one response. A page has a link here and
/// there; this bounds what texts stuffed with links make one reader ask.
/// What comes after says only that it is a link.
const MAX_NAMED: usize = 100;

/// Where the engagement domain registers itself as the [`LinkNamer`].
#[derive(Default)]
pub struct LinkNames {
    namer: RwLock<Option<Arc<dyn LinkNamer>>>,
}

impl LinkNames {
    pub fn register(&self, namer: Arc<dyn LinkNamer>) {
        *self.namer.write() = Some(namer);
    }

    /// What each of `urls` names for `viewer`, in order: for a domain that
    /// takes the address of a thing as its input. In a build without the
    /// engagement domain nothing is the page of a thing.
    pub async fn of(&self, viewer: Option<Uuid>, urls: Vec<String>) -> AppResult<Vec<Option<LinkName>>> {
        // The guard must not live across the await.
        let namer = self.namer.read().clone();
        match namer {
            Some(namer) if !urls.is_empty() => namer.names(viewer, urls).await,
            _ => Ok(vec![None; urls.len()]),
        }
    }

    /// The names of the own links in `texts` as `viewer` may see them. Most
    /// texts have none and cost a string search. Never fails: a line whose
    /// links could not be read keeps their addresses, and is sent. At most
    /// [`MAX_NAMED`] addresses are named, the first ones.
    pub async fn read<'a>(
        &self,
        public_url: &str,
        viewer: Option<Uuid>,
        texts: impl IntoIterator<Item = &'a str>,
    ) -> NamedLinks {
        let Some(own) = Site::of_address(public_url) else { return NamedLinks::default() };
        let mut urls = BTreeSet::new();
        let mut unasked = BTreeSet::new();
        for text in texts {
            for link in own_links(&own, text) {
                let url = &text[link.range];
                if link.cut || urls.contains(url) {
                    continue;
                }
                if urls.len() < MAX_NAMED {
                    urls.insert(url.to_owned());
                } else {
                    unasked.insert(url.to_owned());
                }
            }
        }
        let mut named = NamedLinks { own: Some(own), names: BTreeMap::new(), unasked };
        // The guard must not live across the await.
        let namer = self.namer.read().clone();
        if let (Some(namer), false) = (namer, urls.is_empty()) {
            let urls: Vec<String> = urls.into_iter().collect();
            match namer.names(viewer, urls.clone()).await {
                Ok(names) => {
                    named.names = urls.into_iter().zip(names).filter_map(|(url, name)| Some((url, name?))).collect();
                }
                Err(error) => tracing::warn!(%error, "links in a text could not be named; their addresses stay"),
            }
        }
        named
    }
}

struct OwnLink {
    range: Range<usize>,
    /// The text was cut within the address, which so names nothing.
    cut: bool,
}

/// The links to this instance (`own`) in `text`, in order.
fn own_links<'a>(own: &'a Site, text: &'a str) -> impl Iterator<Item = OwnLink> + 'a {
    let may_have_one = text.contains("://");
    may_have_one
        .then(|| links::http_links(text))
        .into_iter()
        .flatten()
        .filter(|range| Url::parse(&text[range.clone()]).is_ok_and(|url| own.has(&url)))
        .map(|range| OwnLink { cut: text[range.end..].starts_with('…'), range })
}

/// The names of the own links of some texts, for one reader
/// ([`LinkNames::read`]).
#[derive(Debug, Clone, Default)]
pub struct NamedLinks {
    /// This instance.
    own: Option<Site>,
    names: BTreeMap<String, LinkName>,
    /// Addresses beyond [`MAX_NAMED`].
    unasked: BTreeSet<String>,
}

impl NamedLinks {
    /// What stands in `text` in place of its links, by byte range and in
    /// order, in the language of `locale`. An address the text was cut within
    /// is only a link.
    pub fn labels(&self, text: &str, locale: &str) -> Vec<(Range<usize>, String)> {
        let Some(own) = &self.own else { return Vec::new() };
        own_links(own, text)
            .filter_map(|link| {
                let label = if link.cut || self.unasked.contains(&text[link.range.clone()]) {
                    a_link(locale)
                } else {
                    label(self.names.get(&text[link.range.clone()])?, own, locale)
                };
                Some((link.range, label))
            })
            .collect()
    }

    /// `text` with what its links name in place of their addresses.
    pub fn in_line(&self, text: &str, locale: &str) -> String {
        replace(text, &self.labels(text, locale))
    }
}

/// A piece of a text whose links were replaced.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Piece {
    /// What stays, by its byte range in the text.
    Kept(Range<usize>),
    /// What stands in place of a link, with the spaces that part it from the
    /// words around it.
    Named(String),
}

/// `text` with `labels` in place of the ranges they stand for, in pieces.
pub fn pieces(text: &str, labels: &[(Range<usize>, String)]) -> Vec<Piece> {
    let mut pieces = Vec::with_capacity(labels.len() * 2 + 1);
    let mut from = 0;
    for (range, label) in labels {
        pieces.push(Piece::Kept(from..range.start));
        // A label glued to a word would read as part of it; brackets and marks part it already.
        let before = if text[..range.start].ends_with(char::is_alphanumeric) { " " } else { "" };
        let after = if text[range.end..].starts_with(char::is_alphanumeric) { " " } else { "" };
        pieces.push(Piece::Named(format!("{before}{label}{after}")));
        from = range.end;
    }
    pieces.push(Piece::Kept(from..text.len()));
    pieces.retain(|piece| !matches!(piece, Piece::Kept(range) if range.is_empty()));
    pieces
}

fn replace(text: &str, labels: &[(Range<usize>, String)]) -> String {
    if labels.is_empty() {
        return text.to_owned();
    }
    let mut line = String::with_capacity(text.len());
    for piece in pieces(text, labels) {
        match piece {
            Piece::Kept(range) => line.push_str(&text[range]),
            Piece::Named(label) => line.push_str(&label),
        }
    }
    line
}

/// The words for a link of which no more is said.
fn a_link(locale: &str) -> String {
    format!("🔗 {}", server_locale::catalog(locale).text("links.link"))
}

fn label(name: &LinkName, own: &Site, locale: &str) -> String {
    let catalog = server_locale::catalog(locale);
    let LinkName::Thing { kind, title } = name else {
        return format!("🫥 {}", catalog.text("links.unavailable"));
    };
    let kind = kind_of(*kind);
    let kind = format!("{} {}", kind.emoji, catalog.text(&format!("links.kinds.{}", kind.key)));
    // A thing's title made from its text may hold a link again: that one is just a link.
    let nested: Vec<_> = own_links(own, title).map(|link| (link.range, a_link(locale))).collect();
    let title = replace(title, &nested).split_whitespace().collect::<Vec<_>>().join(" ");
    if title.is_empty() { kind } else { catalog.format("links.line", &[("kind", &kind), ("title", &title)]) }
}

/// How a kind of thing is shown: the key of its name and its emoji.
#[derive(Debug, Deserialize)]
struct Kind {
    key: String,
    emoji: String,
    types: Vec<String>,
}

/// The table the apps are tested with too (`subjectTypeKey`, `SUBJECT_TYPE_EMOJI`).
static KINDS: LazyLock<Vec<Kind>> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../../../../packages/core/src/engagement/kinds.json"))
        .expect("the table of kinds is valid JSON")
});

fn kind_of(kind: SubjectType) -> &'static Kind {
    let name = format!("{kind:?}");
    KINDS
        .iter()
        .find(|kind| kind.types.contains(&name))
        .or_else(|| KINDS.iter().find(|kind| kind.key == "other"))
        .expect("the table has a catch-all")
}

#[cfg(test)]
mod tests {
    use super::*;

    const PUBLIC: &str = "https://tokuly.example";

    struct Things;

    #[async_trait]
    impl LinkNamer for Things {
        async fn names(&self, viewer: Option<Uuid>, urls: Vec<String>) -> AppResult<Vec<Option<LinkName>>> {
            let note =
                |title: &str| Some(LinkName::Thing { kind: SubjectType::SUBJECT_TYPE_NOTE, title: title.to_owned() });
            Ok(urls
                .iter()
                .map(|url| match url.trim_start_matches(PUBLIC) {
                    "/notes/1" if viewer.is_some() => note("はじめての\nノート"),
                    "/notes/linking" => note("見て https://tokuly.example/notes/1"),
                    "/notes/untitled" => note(""),
                    "/settings" => None,
                    _ => Some(LinkName::Unavailable),
                })
                .collect())
        }
    }

    async fn line(viewer: Option<Uuid>, text: &str, locale: &str) -> String {
        let names = LinkNames::default();
        names.register(Arc::new(Things));
        names.read(PUBLIC, viewer, [text]).await.in_line(text, locale)
    }

    #[tokio::test]
    async fn a_link_reads_as_what_it_names_for_the_reader() {
        let reader = Some(Uuid::nil());
        for (text, ja, en) in [
            ("https://tokuly.example/notes/1", "📝 ノート: はじめての ノート", "📝 Note: はじめての ノート"),
            (
                "これhttps://tokuly.example/notes/1見て",
                "これ 📝 ノート: はじめての ノート 見て",
                "これ 📝 Note: はじめての ノート 見て",
            ),
            ("🗨 https://tokuly.example/notes/2 !", "🗨 🫥 ここからは見られないよ !", "🗨 🫥 You can't see this here !"),
            ("「https://tokuly.example/notes/untitled」", "「📝 ノート」", "「📝 Note」"),
            ("https://tokuly.example/notes/linking", "📝 ノート: 見て 🔗 リンク", "📝 Note: 見て 🔗 Link"),
        ] {
            assert_eq!(line(reader, text, "ja").await, ja);
            assert_eq!(line(reader, text, "en-US").await, en);
        }
        assert_eq!(line(None, "https://tokuly.example/notes/1", "ja").await, "🫥 ここからは見られないよ");
    }

    #[tokio::test]
    async fn other_links_and_pages_stay_as_they_are() {
        for text in [
            "https://example.com/notes/1",
            "https://tokuly.example.evil.test/notes/1",
            "https://tokuly.example/settings",
            "tokuly.example/notes/1",
            "no link",
            "",
        ] {
            assert_eq!(line(Some(Uuid::nil()), text, "ja").await, text);
        }
    }

    #[tokio::test]
    async fn a_server_with_a_japanese_name_knows_its_links() {
        let names = LinkNames::default();
        names.register(Arc::new(Things));
        let link = "https://xn--y8j6b9ett.xn--w8j2f.com/notes/1";
        for own in ["https://とくりー.ゆき.com", "https://xn--y8j6b9ett.xn--w8j2f.com"] {
            assert_ne!(names.read(own, None, [link]).await.in_line(link, "ja"), link, "{own}");
        }
        assert_eq!(names.read("https://ゆき.com", None, [link]).await.in_line(link, "ja"), link);
    }

    #[tokio::test]
    async fn an_address_cut_short_is_only_a_link() {
        assert_eq!(line(Some(Uuid::nil()), "見て https://tokuly.example/no…", "ja").await, "見て 🔗 リンク…");
    }

    #[tokio::test]
    async fn a_link_nobody_can_name_keeps_its_address() {
        struct Down;
        #[async_trait]
        impl LinkNamer for Down {
            async fn names(&self, _: Option<Uuid>, _: Vec<String>) -> AppResult<Vec<Option<LinkName>>> {
                Err(crate::error::AppError::unavailable("DOWN", "down"))
            }
        }
        let text = "https://tokuly.example/notes/1";
        let names = LinkNames::default();
        assert_eq!(names.read(PUBLIC, None, [text]).await.in_line(text, "ja"), text, "nobody registered");
        names.register(Arc::new(Down));
        assert_eq!(names.read(PUBLIC, None, [text]).await.in_line(text, "ja"), text);
    }

    #[tokio::test]
    async fn past_the_limit_an_address_is_only_a_link() {
        let names = LinkNames::default();
        names.register(Arc::new(Things));
        let texts: Vec<String> = (0..=MAX_NAMED).map(|n| format!("{PUBLIC}/notes/untitled?{n}")).collect();
        let named = names.read(PUBLIC, None, texts.iter().chain(&texts[..1]).map(String::as_str)).await;
        assert_eq!(named.in_line(&texts[MAX_NAMED - 1], "ja"), "🫥 ここからは見られないよ", "asked");
        assert_eq!(named.in_line(&texts[MAX_NAMED], "ja"), "🔗 リンク");
        assert_eq!(named.in_line(&texts[0], "ja"), "🫥 ここからは見られないよ");
    }

    #[test]
    fn every_kind_has_a_name() {
        let catalogs = ["ja", "en"].map(server_locale::catalog);
        for kind in KINDS.iter() {
            for catalog in catalogs {
                assert!(!catalog.text(&format!("links.kinds.{}", kind.key)).is_empty(), "{}", kind.key);
            }
        }
        assert_eq!(kind_of(SubjectType::SUBJECT_TYPE_NOTE).emoji, "📝");
        assert_eq!(kind_of(SubjectType::SUBJECT_TYPE_UPLOAD).key, "other");
    }
}
