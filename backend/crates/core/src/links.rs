//! Links in plain text (chat messages, notes, captions, comments), found by
//! linkify.
//!
//! A link ends at the first character that is not ASCII: Japanese is written
//! without spaces around links, so in 「https://example.com/aを見てw」 the link
//! is `https://example.com/a`. Within that, linkify's rules apply: sentence
//! punctuation after a link (`.`, `,`, `!`, `?`, `:`, `;`) and a closing
//! bracket that was not opened inside it are not part of it. A link glued to
//! a word before it (`xhttps://…`) is not one.
//!
//! The host is the exception, for it may be written in any alphabet
//! (`https://とくりー.ゆき.com/a`): letters, digits, marks, `-` and `.` right
//! behind the scheme are read as one name when they hold a dot and the URL
//! standard takes them ([`Host`]). Where Japanese text follows a name without
//! a space, the name ends with its top-level domain: none mixes ASCII with
//! other letters, so `https://ゆき.comを見て` is `https://ゆき.com`.
//!
//! The apps find links with linkifyjs (`@tokuly/core/links`), which stops at
//! the same characters (anything not printable ASCII, and `< > " ` |`) and
//! agrees on Japanese text, sentence punctuation and brackets around a link.
//! Both are tested with the same texts, `packages/core/src/links/cases.json`;
//! the cases where the two libraries' rules differ (a trailing `*` or `%`, a
//! `)` or `'` inside a path, hosts no browser opens, IPv6 literals) say so there.

use std::{borrow::Cow, ops::Range};

use linkify::{LinkFinder, LinkKind};
use unicode_normalization::char::is_combining_mark;

use crate::host::Host;

/// The `http(s)` links in `text`, as byte ranges, in order.
pub fn http_links(text: &str) -> impl Iterator<Item = Range<usize>> + '_ {
    links(text, true).filter(|range| has_http_scheme(&text[range.clone()]))
}

/// The links in `text` with any scheme (`ftp://…`) or none (`example.com/a`,
/// `www.example.jp`), as byte ranges, in order. Without a scheme linkify takes
/// anything shaped like a domain (`next.js`); callers judge the host.
pub fn links_and_domains(text: &str) -> impl Iterator<Item = Range<usize>> + '_ {
    links(text, false)
}

/// If an `http(s)` link starts at the beginning of `chars`, how many
/// characters it has. For scanners that walk a text character by character;
/// the caller checks that the character before is not part of a word.
pub fn http_link_at(chars: &[char]) -> Option<usize> {
    // Behind its host a link is ASCII without spaces, so it lies within this prefix.
    let head = "https://".len() + MAX_HOST_CHARS;
    let candidate: String = chars
        .iter()
        .enumerate()
        .take_while(|(at, c)| c.is_ascii_graphic() || (*at < head && in_a_name(**c)))
        .map(|(_, c)| c)
        .collect();
    if !has_http_scheme(&candidate) {
        return None;
    }
    http_links(&candidate).next().filter(|link| link.start == 0).map(|link| candidate[link].chars().count())
}

/// Top-level domains common enough that `name.tld` in running text is taken
/// for a link by [`contains_link`].
const LINK_TLDS: &[&str] = &[
    "com", "net", "org", "jp", "io", "co", "me", "tv", "gg", "ly", "app", "dev", "xyz", "info", "biz", "link", "shop",
    "site", "online", "live", "page", "club", "top", "cc", "be", "to", "fm",
];

/// Whether a text contains something that reads as a link, for the filters
/// that hold or refuse them: an address, or a bare name in any alphabet
/// (`example.com`, `とくりー.ゆき.com`), also with Japanese text behind it. The
/// caller has made the letters lower case and of one width.
pub fn contains_link(text: &str) -> bool {
    links_and_domains(text).any(|link| text[link].contains("://"))
        || text.split(|c: char| !in_a_name(c)).any(|name| {
            let labels: Vec<&str> = name.split('.').skip_while(|label| label.is_empty()).collect();
            let has_letter = |label: &&str| label.contains(char::is_alphabetic);
            labels.first() == Some(&"www") && labels.len() > 1 && !labels[1].is_empty()
                || (1..labels.len()).any(|at| {
                    let tld = ascii_letters(labels[at]);
                    // A sentence may go on behind the dot (`next.to.nothing`), but not a name.
                    let ends = labels[at + 1..].iter().all(|label| !label.starts_with(|c: char| c.is_ascii()));
                    let known = labels[at].starts_with("xn--")
                        || LINK_TLDS.contains(&tld) && !labels[at][tld.len()..].starts_with(|c: char| c.is_ascii());
                    ends && known && !labels[at - 1].is_empty() && labels[..at].iter().any(has_letter)
                })
        })
}

/// The ASCII letters `label` starts with.
fn ascii_letters(label: &str) -> &str {
    &label[..label.find(|c: char| !c.is_ascii_alphabetic()).unwrap_or(label.len())]
}

/// The most characters a host name has (RFC 1035, section 2.3.4).
const MAX_HOST_CHARS: usize = 253;

/// Whether a host name may hold `c`, in the spelling a person types.
fn in_a_name(c: char) -> bool {
    c.is_alphanumeric() || matches!(c, '-' | '.') || is_combining_mark(c)
}

/// The length of the host written in other letters than ASCII that `text`
/// starts with, whatever comes behind it. `None` for one in ASCII, whose end
/// every finder sees by itself.
pub fn international_host(text: &str) -> Option<usize> {
    let run = text.char_indices().take(MAX_HOST_CHARS + 1).find(|(_, c)| !in_a_name(*c)).map(|(at, _)| at);
    let run = &text[..run.unwrap_or_else(|| text.char_indices().nth(MAX_HOST_CHARS).map_or(text.len(), |(at, _)| at))];
    let run = run.trim_end_matches(['.', '-']);
    let mut start = 0;
    let mut end = run.len();
    let last = run.rfind('.')? + 1;
    for (at, label) in run.split('.').enumerate() {
        let tld = ascii_letters(label);
        let glued = tld.len() >= 2 && label[tld.len()..].starts_with(|c: char| !c.is_ascii());
        // The text behind a name may hold a dot of its own (`https://ゆき.comを見て.次`).
        let prose =
            glued && label[tld.len()..].starts_with(without_spaces) && !run[last..].starts_with(|c: char| c.is_ascii());
        if at > 0 && glued && (start == last || prose) {
            end = start + tld.len();
            break;
        }
        start += label.len() + 1;
    }
    let host = &run[..end];
    (!host.is_ascii() && host.contains('.') && Host::parse(host).is_some()).then_some(host.len())
}

/// Letters of the scripts written without spaces between words: Japanese,
/// Chinese, Thai, Lao, Khmer and Burmese; and Korean, whose particles follow a
/// name without one.
fn without_spaces(c: char) -> bool {
    matches!(c, '\u{3005}'..='\u{3007}' | '\u{3040}'..='\u{30FF}' | '\u{3400}'..='\u{9FFF}' | '\u{AC00}'..='\u{D7AF}'
        | '\u{0E00}'..='\u{0EFF}' | '\u{1000}'..='\u{109F}' | '\u{1780}'..='\u{17FF}')
}

/// `text` with the hosts in other alphabets written as ASCII letters of the
/// same length: linkify's rules then hold for them, and its positions are the
/// text's.
fn with_ascii_hosts(text: &str) -> Cow<'_, str> {
    if text.is_ascii() || !text.contains("://") {
        return Cow::Borrowed(text);
    }
    let mut out = String::with_capacity(text.len());
    let mut done = 0;
    for (at, mark) in text.match_indices("://") {
        let host = at + mark.len();
        let Some(length) = international_host(&text[host..]) else { continue };
        if host < done {
            continue;
        }
        out.push_str(&text[done..host]);
        for c in text[host..host + length].chars() {
            if c.is_ascii() { out.push(c) } else { out.extend(std::iter::repeat_n('x', c.len_utf8())) }
        }
        done = host + length;
    }
    out.push_str(&text[done..]);
    Cow::Owned(out)
}

fn has_http_scheme(text: &str) -> bool {
    let starts = |scheme: &str| text.get(..scheme.len()).is_some_and(|start| start.eq_ignore_ascii_case(scheme));
    (starts("https://") || starts("http://")) && text.len() > "http://".len()
}

fn links(text: &str, must_have_scheme: bool) -> impl Iterator<Item = Range<usize>> + '_ {
    let mut finder = LinkFinder::new();
    finder.kinds(&[LinkKind::Url]).url_must_have_scheme(must_have_scheme).url_can_be_iri(false);
    let ascii = with_ascii_hosts(text);
    let links: Vec<Range<usize>> = ascii_runs(&ascii)
        .flat_map(|run| {
            finder
                .links(&ascii[run.clone()])
                .map(|link| run.start + link.start()..run.start + link.end())
                .collect::<Vec<_>>()
        })
        .filter(|link| !text[..link.start].ends_with(|c: char| c.is_ascii_alphanumeric()))
        .collect();
    links.into_iter()
}

/// The maximal runs of ASCII characters in `text`, as byte ranges.
fn ascii_runs(text: &str) -> impl Iterator<Item = Range<usize>> + '_ {
    text.split(|c: char| !c.is_ascii()).filter(|run| !run.is_empty()).map(move |run| {
        let start = run.as_ptr() as usize - text.as_ptr() as usize;
        start..start + run.len()
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn http(text: &str) -> Vec<&str> {
        http_links(text).map(|range| &text[range]).collect()
    }

    /// The texts both finders are tested with: this one and the apps'
    /// (`packages/core/src/links`). Where the libraries differ the case gives
    /// `server` and `apps` apart.
    #[test]
    fn the_shared_cases() {
        let shared: serde_json::Value =
            serde_json::from_str(include_str!("../../../../packages/core/src/links/cases.json")).unwrap();
        let cases = shared["cases"].as_array().unwrap();
        assert!(cases.len() > 30);
        for case in cases {
            let text = case["text"].as_str().unwrap();
            let expected: Vec<&str> = case
                .get("server")
                .or_else(|| case.get("links"))
                .and_then(serde_json::Value::as_array)
                .unwrap_or_else(|| panic!("{text:?} has no expected links"))
                .iter()
                .map(|link| link.as_str().unwrap())
                .collect();
            assert_eq!(http(text), expected, "{text:?}");
        }
    }

    #[test]
    fn links_end_where_japanese_text_starts() {
        assert_eq!(http("見て https://example.com/a?b=1。すごい"), ["https://example.com/a?b=1"]);
        assert_eq!(http("これhttps://youtu.be/dQw4w9WgXcQ見て！"), ["https://youtu.be/dQw4w9WgXcQ"]);
        assert_eq!(
            http("「https://example.com/a」、https://example.com/b。"),
            ["https://example.com/a", "https://example.com/b"]
        );
        assert_eq!(http("https://example.com/aを見てw"), ["https://example.com/a"]);
        assert_eq!(http("（https://example.com/x）"), ["https://example.com/x"]);
    }

    #[test]
    fn punctuation_and_brackets_follow_the_text() {
        assert_eq!(http("(see http://Example.com/x)."), ["http://Example.com/x"]);
        assert_eq!(
            http("wiki: https://en.wikipedia.org/wiki/Rust_(programming_language)!"),
            ["https://en.wikipedia.org/wiki/Rust_(programming_language)"]
        );
        assert_eq!(http("HTTPS://Example.com/x, next"), ["HTTPS://Example.com/x"]);
        assert_eq!(
            http("<https://example.com/a>\"https://example.com/b\""),
            ["https://example.com/a", "https://example.com/b"]
        );
    }

    #[test]
    fn only_http_links_standing_on_their_own() {
        assert!(http("xhttps://example.com https:// http:// ftp://example.com example.com").is_empty());
        assert!(http("no link here").is_empty());
        let found: Vec<&str> = links_and_domains("ftp://a.example 見てねexample.com/x。")
            .map(|r| &"ftp://a.example 見てねexample.com/x。"[r])
            .collect();
        assert_eq!(found, ["ftp://a.example", "example.com/x"]);
    }

    #[test]
    fn a_link_at_the_start_of_characters() {
        let chars = |text: &str| text.chars().collect::<Vec<_>>();
        assert_eq!(http_link_at(&chars("https://example.com/a。次")), Some(21));
        assert_eq!(http_link_at(&chars("https://example.com/a, next")), Some(21));
        assert_eq!(http_link_at(&chars("[x](https://e.example/b)")), None);
        assert_eq!(http_link_at(&chars("https://e.example/b)")), Some(19));
        assert_eq!(http_link_at(&chars("http://")), None);
    }

    #[test]
    fn a_link_in_another_alphabet_at_the_start_of_characters() {
        let at = |text: &str| http_link_at(&text.chars().collect::<Vec<_>>());
        assert_eq!(at("https://とくりー.ゆき.com/a?b。次"), Some("https://とくりー.ゆき.com/a?b".chars().count()));
        assert_eq!(at("https://とくりー.ゆき.comを見て"), Some("https://とくりー.ゆき.com".chars().count()));
        assert_eq!(at("https://を見て"), None);
    }

    #[test]
    fn a_text_with_a_bare_name_contains_a_link() {
        for text in [
            "とくりー.ゆき.com",
            "見て とくりー.ゆき.com/a ね",
            "ゆき.comだよ",
            "これはexample.comです",
            "https://ゆき.みんな/",
            "xn--w8j2f.xn--q9jyb4c",
            "www.example.museum",
            "example.com.",
            "example.comを見て.次",
        ] {
            assert!(contains_link(text), "{text}");
        }
        for text in [
            "行こう.みんなで",
            "えっ...なに",
            "すごい。to be",
            "3.com",
            "next.to.nothing",
            "ver.1.2",
            "a..com",
            ".com",
            "見て.comma",
        ] {
            assert!(!contains_link(text), "{text}");
        }
    }

    #[test]
    fn scanning_stays_linear() {
        let japanese = "https://ゆき.comを見て".repeat(20_000) + &"https://".repeat(5_000) + &"ゆき.".repeat(50_000);
        let started = std::time::Instant::now();
        assert!(http_links(&japanese).count() >= 20_000);
        let _ = contains_link(&japanese);
        assert!(started.elapsed() < std::time::Duration::from_secs(4), "{:?}", started.elapsed());

        let garbage = "http://a(".repeat(20_000) + &"https://".repeat(20_000) + &"a.".repeat(50_000);
        let started = std::time::Instant::now();
        let _ = http_links(&garbage).count();
        let _ = links_and_domains(&garbage).count();
        assert!(started.elapsed() < std::time::Duration::from_secs(2));
    }
}
