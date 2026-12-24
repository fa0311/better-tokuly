//! oEmbed (<https://oembed.com>): the endpoint a page names for itself, and
//! what is read of its answer.
//!
//! A page names its endpoint in a `<link rel="alternate"
//! type="application/json+oembed">` ([`super::html`]) or in a `Link` header
//! with the same `rel` and `type` ([`in_header`]). Only JSON is read: the XML
//! form is left out.
//!
//! Both the address and the answer are the page author's to write, so the
//! endpoint is asked like any page (`Previews::ask_endpoint`), and of the
//! answer only a title, two names and a picture's address are kept. Its
//! `html` is never read: which player is embedded is decided by
//! [`super::embed::recognise`].
use serde_json::{Map, Value};
use tokuly_core::host::Site;
use url::Url;

use super::{
    fetch::Page,
    html::{self, PageMeta},
    resolve_reference,
};

/// The resource types of the specification (section 2.3.4). An answer of any
/// other is not an oEmbed document.
const TYPES: [&str; 4] = ["photo", "video", "link", "rich"];

/// Whether a link with this `rel` and `type` names a JSON endpoint.
pub(super) fn is_discovery(rel: &str, media_type: &str) -> bool {
    rel.split_ascii_whitespace().any(|token| token.eq_ignore_ascii_case("alternate")) && is_json_oembed(media_type)
}

fn is_json_oembed(media_type: &str) -> bool {
    media_type.trim().eq_ignore_ascii_case("application/json+oembed")
}

/// The endpoint a `Link` header value names, as written there.
///
/// Read by the algorithm of RFC 8288, appendix B.2, so a fault in the value
/// costs what follows it and not the links before it, and a target may hold
/// anything but `>`: Pinterest forgets a `;` behind its endpoint, and many a
/// site names a font with a `|` in its address.
fn in_header(value: &str) -> Option<String> {
    let mut rest = value;
    loop {
        let (target, parameters) = rest.trim_start_matches([' ', '\t', ',']).strip_prefix('<')?.split_once('>')?;
        rest = parameters;
        let (mut rel, mut media_type, mut anchored) = (None, None, false);
        while let Some((name, value, after)) = parameter(rest) {
            rest = after;
            // Of a parameter written twice the first counts.
            match name.to_ascii_lowercase().as_str() {
                "rel" => _ = rel.get_or_insert(value),
                "type" => _ = media_type.get_or_insert(value),
                // A link about another resource than the page is not the page's.
                "anchor" => anchored = true,
                _ => {}
            }
        }
        if !anchored && is_discovery(&rel.unwrap_or_default(), &media_type.unwrap_or_default()) {
            return Some(target.to_owned());
        }
    }
}

/// The parameter (name and value) `input` begins with, and what follows it
/// (RFC 8288, appendix B.3).
fn parameter(input: &str) -> Option<(&str, String, &str)> {
    const SPACE: [char; 2] = [' ', '\t'];
    let split = |text: &str, ends: &[char]| text.find(ends).unwrap_or(text.len());
    let input = input.trim_start_matches(SPACE).strip_prefix(';')?.trim_start_matches(SPACE);
    let (name, rest) = input.split_at(split(input, &[' ', '\t', '=', ';', ',']));
    let Some(value) = rest.trim_start_matches(SPACE).strip_prefix('=') else {
        return Some((name, String::new(), rest));
    };
    let value = value.trim_start_matches(SPACE);
    if let Some(quoted) = value.strip_prefix('"') {
        let (value, rest) = unquote(quoted);
        return Some((name, value, rest));
    }
    let (value, rest) = value.split_at(split(value, &[';', ',']));
    Some((name, value.to_owned(), rest))
}

/// The quoted string `input` is in, and what follows it (appendix B.4).
fn unquote(input: &str) -> (String, &str) {
    let mut text = String::new();
    let mut characters = input.char_indices();
    while let Some((at, character)) = characters.next() {
        match character {
            '"' => return (text, &input[at + 1..]),
            '\\' => text.extend(characters.next().map(|(_, escaped)| escaped)),
            _ => text.push(character),
        }
    }
    (text, "")
}

/// The endpoint `page` names, when there is one to ask: an http(s) address
/// that is not the page again, by the address it was asked for (`requested`)
/// or the one it came from.
pub(super) fn endpoint(requested: &Url, page: &Page, meta: &PageMeta) -> Option<Url> {
    let written = std::iter::once(meta.oembed.clone()).chain(page.links.iter().filter_map(|value| in_header(value)));
    let mut endpoint =
        written.map(|reference| resolve_reference(&page.url, &reference)).find_map(|url| Url::parse(&url).ok())?;
    endpoint.set_fragment(None);
    (!same_page(&endpoint, requested) && !same_page(&endpoint, &page.url)).then_some(endpoint)
}

/// Whether two addresses are one page, however the host is spelled and
/// whichever of http and https is written.
fn same_page(a: &Url, b: &Url) -> bool {
    Site::of(a) == Site::of(b) && a.path() == b.path() && a.query() == b.query()
}

/// What is read of an oEmbed document, each text as short and as clean as
/// one from the page itself.
#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub(super) struct OEmbed {
    pub title: String,
    pub author_name: String,
    pub provider_name: String,
    /// An absolute http(s) address, or empty.
    pub thumbnail_url: String,
    pub thumbnail_width: i32,
    pub thumbnail_height: i32,
}

impl OEmbed {
    /// Reads the answer of an endpoint; `None` when it is no oEmbed document.
    /// A field that is not what the specification says counts as missing.
    pub fn read(answer: &Page) -> Option<Self> {
        // JSON is UTF-8 (RFC 8259); this also drops a byte order mark.
        let (text, _, _) = encoding_rs::UTF_8.decode(&answer.body);
        let Value::Object(document) = serde_json::from_str(&text).ok()? else { return None };
        if !document.get("type").and_then(Value::as_str).is_some_and(|kind| TYPES.contains(&kind)) {
            return None;
        }
        let text = |key: &str| document.get(key).and_then(Value::as_str).unwrap_or_default();
        // Texts are plain by the specification, but WordPress, most of the
        // web's endpoints, writes them as HTML (`6.7 &#8220;Rollins&#8221;`).
        let words = |key: &str| tokuly_core::html::decode(text(key));
        Some(Self {
            title: html::tidy_title(&words("title")),
            author_name: html::tidy_description(&words("author_name")),
            provider_name: html::tidy_title(&words("provider_name")),
            thumbnail_url: resolve_reference(&answer.url, text("thumbnail_url")),
            thumbnail_width: size(&document, "thumbnail_width"),
            thumbnail_height: size(&document, "thumbnail_height"),
        })
    }

    /// Fills what `meta` lacks. What the page said of itself stays.
    pub fn fill(self, meta: &mut PageMeta) {
        let fill = |slot: &mut String, value: String| {
            if slot.is_empty() {
                *slot = value;
            }
        };
        if meta.image.is_empty() {
            // The size is that of its own picture only.
            (meta.image_width, meta.image_height) = (self.thumbnail_width, self.thumbnail_height);
        }
        fill(&mut meta.image, self.thumbnail_url);
        fill(&mut meta.title, self.title);
        fill(&mut meta.description, self.author_name);
        fill(&mut meta.site_name, self.provider_name);
    }
}

/// A size in pixels, written as a number or (as some do) as a string; 0 for
/// anything else.
fn size(document: &Map<String, Value>, key: &str) -> i32 {
    let pixels = match document.get(key) {
        Some(Value::Number(number)) => number.as_i64(),
        Some(Value::String(text)) => text.trim().parse().ok(),
        _ => None,
    };
    pixels.and_then(|pixels| i32::try_from(pixels).ok()).unwrap_or(0).max(0)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn page(url: &str, links: &[&str], body: &str) -> Page {
        Page {
            url: Url::parse(url).unwrap(),
            content_type: "application/json".to_owned(),
            links: links.iter().map(|link| (*link).to_owned()).collect(),
            body: bytes::Bytes::copy_from_slice(body.as_bytes()),
            truncated: false,
        }
    }

    fn found(page: &Page, html: &str) -> Option<String> {
        endpoint(&page.url, page, &html::extract(html)).map(String::from)
    }

    fn read(body: &str) -> Option<OEmbed> {
        OEmbed::read(&page("https://example.com/oembed", &[], body))
    }

    #[test]
    fn the_endpoint_is_found_in_the_page_and_in_the_header() {
        let plain = page("https://example.com/a/b", &[], "");
        let element = |attributes: &str| found(&plain, &format!("<title>T</title><link {attributes}>"));
        let expected = Some("https://example.com/oembed?url=x&format=json".to_owned());
        assert_eq!(
            element(r#"rel="alternate" type="application/json+oembed" href="/oembed?url=x&amp;format=json""#),
            expected
        );
        assert_eq!(
            element(r#"rel="Alternate nofollow" type=" Application/JSON+oEmbed" href="/oembed?url=x&format=json#f""#),
            expected
        );
        for other in [
            r#"rel="alternate" type="text/xml+oembed" href="/oembed""#,
            r#"rel="alternate" type="application/rss+xml" href="/feed""#,
            r#"rel="stylesheet" type="application/json+oembed" href="/oembed""#,
            r#"rel="alternate" type="application/json+oembed""#,
            r#"rel="alternate" type="application/json+oembed" href="ftp://example.com/oembed""#,
            r#"rel="alternate" type="application/json+oembed" href="javascript:alert(1)""#,
        ] {
            assert_eq!(element(other), None, "{other}");
        }

        // The specification's own example of the header, XML form first.
        let header = page(
            "https://example.com/a",
            &[
                r#"<http://flickr.com/oembed?a=1,2;3&format=xml>; rel="alternate"; type="text/xml+oembed"; title="Bacon, \"Lollys\"""#,
                r#"</style.css>; rel=preload; as=style, <http://flickr.com/oembed?a=1,2;3&format=json>; rel="alternate"; type="application/json+oembed"; title="B""#,
            ],
            "",
        );
        assert_eq!(found(&header, ""), Some("http://flickr.com/oembed?a=1,2;3&format=json".to_owned()));
        // As Pinterest sends it: no `;` before the title.
        let pinterest = r#"<https://i.pinimg.com>; rel=preconnect; crossorigin=anonymous,<https://www.pinterest.com/oembed.json?url=x&ref=y>; rel="alternate"; type="application/json+oembed" title="Find""#;
        assert_eq!(
            found(&page("https://www.pinterest.com/pin/1/", &[pinterest], ""), ""),
            Some("https://www.pinterest.com/oembed.json?url=x&ref=y".to_owned())
        );
        // The page's own element comes first.
        let both = r#"<link rel=alternate type=application/json+oembed href=/own>"#;
        assert_eq!(found(&header, both), Some("https://example.com/own".to_owned()));
        for broken in [
            "",
            "<",
            "</oembed",
            "</oembed>; rel",
            r#"</oembed>; rel="alternate"#,
            r#"</oembed>; rel=alternate; type="application/json+oembed"; anchor="/other""#,
            r#"</oembed>; rel=next; rel=alternate; type="application/json+oembed""#,
            r#"</oembed>; title="; rel=alternate; type=application/json+oembed""#,
            // Of links, only what stands before the fault is read.
            r#"a, </oembed>; rel=alternate; type="application/json+oembed""#,
        ] {
            assert_eq!(found(&page("https://example.com/a", &[broken], ""), ""), None, "{broken}");
        }

        let named = r#"</oembed>; REL="nofollow Alternate" ; Type = "application/json+oembed""#;
        for around in [
            named.to_owned(),
            r#"</oembed>; rel=alternate; type=application/json+oembed"#.to_owned(),
            r#"</oembed>; title="a, <b>; \"c"; rel=alternate; type="application\/json+oembed""#.to_owned(),
            format!("<https://fonts.example/css?family=A|B>; rel=preload; crossorigin, {named}"),
            format!("{named}, <https://fonts.example/css?family=A|B>; rel=preload"),
            format!("{named};, </x%zz>; title=\"never closed"),
            format!("{named}, </never-closed"),
            format!(",, ,{named} and more"),
        ] {
            let expected = Some("https://example.com/oembed".to_owned());
            assert_eq!(found(&page("https://example.com/a", &[&around], ""), ""), expected, "{around}");
        }
        // Read once from front to back, however long and wrong it is.
        let started = std::time::Instant::now();
        for hostile in ["<", ",", ";", "</a>;", "</a>; rel=x, ", "; a=b", "</a>;t=\"\\", "あ<>\"\\"] {
            let value = hostile.repeat(400_000 / hostile.len());
            assert_eq!(in_header(&value), None, "{hostile}");
            assert_eq!(in_header(&format!("</a>{value}")), None, "{hostile}");
        }
        assert!(started.elapsed() < std::time::Duration::from_secs(5), "{:?}", started.elapsed());
    }

    #[test]
    fn a_page_is_not_its_own_endpoint_in_any_spelling() {
        let link = |href: &str| format!(r#"<link rel="alternate" type="application/json+oembed" href="{href}">"#);
        let requested = Url::parse("https://短縮.example/x").unwrap();
        let page = page("https://とくりー.ゆき.com/a?b=1", &[], "");
        let find = |href: &str| endpoint(&requested, &page, &html::extract(&link(href))).map(String::from);
        for itself in [
            "",
            "#top",
            "?b=1",
            "https://とくりー.ゆき.com/a?b=1",
            "https://xn--y8j6b9ett.xn--w8j2f.com/a?b=1",
            "https://XN--Y8J6B9ETT.xn--w8j2f.com./a?b=1#x",
            "https://とくりー。ゆき。com/a?b=1",
            "http://とくりー.ゆき.com/a?b=1",
            "https://短縮.example/x",
        ] {
            assert_eq!(find(itself), None, "{itself}");
        }
        // The endpoint's own host, in either spelling, is asked for by its ASCII name.
        for other in ["https://とくりー.ゆき.com/oembed", "https://xn--y8j6b9ett.xn--w8j2f.com/oembed"] {
            assert_eq!(find(other).as_deref(), Some("https://xn--y8j6b9ett.xn--w8j2f.com/oembed"));
        }
    }

    #[test]
    fn only_what_the_specification_says_is_read() {
        let document = read(
            "\u{feff}{\"type\":\"rich\",\"version\":\"1.0\",\"title\":\" a\\u0000\\u0007 b\\n c \",\"author_name\":\"だれか\",
             \"provider_name\":\"Site\",\"thumbnail_url\":\"/t.png\",\"thumbnail_width\":\"640\",\"thumbnail_height\":480,
             \"html\":\"<script>alert(1)</script>\"}",
        )
        .expect("a document");
        assert_eq!(
            document,
            OEmbed {
                title: "a b c".into(),
                author_name: "だれか".into(),
                provider_name: "Site".into(),
                thumbnail_url: "https://example.com/t.png".into(),
                thumbnail_width: 640,
                thumbnail_height: 480,
            }
        );

        for not_one in [
            "",
            "null",
            "[]",
            "\"x\"",
            "3",
            "<oembed></oembed>",
            r#"{"title":"no type"}"#,
            r#"{"type":"hologram","title":"T"}"#,
            r#"{"type":["rich"],"title":"T"}"#,
            r#"{"type":"rich","title":"cut o"#,
            &format!(r#"{{"type":"rich","x":{}"#, "[".repeat(100_000)),
        ] {
            assert_eq!(read(not_one), None, "{:.60}", not_one);
        }

        // One wrong field does not spoil the others.
        let odd = read(
            r#"{"type":"photo","title":"T","author_name":7,"provider_name":null,"thumbnail_url":"javascript:alert(1)",
                "thumbnail_width":-5,"thumbnail_height":1e99}"#,
        );
        assert_eq!(odd, Some(OEmbed { title: "T".into(), ..Default::default() }));
        for (written, pixels) in [("99999999999", 0), ("\"-3\"", 0), ("\"12px\"", 0), ("true", 0), ("\" 12 \"", 12)] {
            let document = read(&format!(r#"{{"type":"link","thumbnail_width":{written}}}"#)).unwrap();
            assert_eq!(document.thumbnail_width, pixels, "{written}");
        }

        // WordPress writes its texts as HTML.
        let wordpress =
            read(r#"{"type":"rich","title":"6.7 &#8220;Rollins&#8221;","provider_name":"A &amp; B"}"#).unwrap();
        assert_eq!((wordpress.title.as_str(), wordpress.provider_name.as_str()), ("6.7 “Rollins”", "A & B"));

        let long = read(&format!(r#"{{"type":"link","title":"{0}","author_name":"{0}"}}"#, "あ".repeat(900))).unwrap();
        assert_eq!((long.title.chars().count(), long.author_name.chars().count()), (300, 500));
    }

    #[test]
    fn what_the_page_said_stays() {
        let document = OEmbed {
            title: "o title".into(),
            author_name: "o author".into(),
            provider_name: "o site".into(),
            thumbnail_url: "https://o.example/t.png".into(),
            thumbnail_width: 10,
            thumbnail_height: 20,
        };
        let mut full = html::extract(
            r#"<meta property=og:title content=t><meta property=og:description content=d><meta property=og:site_name content=s>
               <meta property=og:image content=/i.png><meta property=og:image:width content=5>"#,
        );
        let before = full.clone();
        document.clone().fill(&mut full);
        assert_eq!(full, before);

        let mut titled = html::extract("<title>t</title>");
        document.fill(&mut titled);
        assert_eq!((titled.title.as_str(), titled.description.as_str()), ("t", "o author"));
        assert_eq!((titled.image.as_str(), titled.image_width), ("https://o.example/t.png", 10));
    }
}
