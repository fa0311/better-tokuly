//! A note's text (`tokuly.notes.v1.RichText`) as the HTML other servers show,
//! with the hashtags and the accounts it names. Pure functions, no I/O.
//!
//! The HTML is what Mastodon and Misskey keep of a post: paragraphs, line
//! breaks, quotes, code, emphasis and links; the class names on hashtags and
//! mentions are the ones they and other servers look for. It is written with maud, which
//! escapes everything that is not a tag written here. An effect is its text, a custom emoji its `:name:`.
use std::collections::HashSet;

use maud::{Html, html};
use tokuly_core::{links::international_host, prelude::*};
use tokuly_proto::notes::{RichText, TextInline, TextParagraph, TextStyle, text_block::Block, text_inline::Inline};

use crate::{
    documents::{Mentioned, Named, Urls},
    remote,
};

/// `rel` of a link in a text.
pub const REL: &str = "nofollow noopener noreferrer";
/// Accounts elsewhere a note can name, like the accounts here
/// (`tokuly_notes::text::MAX_MENTIONS`).
pub const MAX_ADDRESSES: usize = 10;

/// A text for other servers.
#[derive(Debug, Default, PartialEq, Eq)]
pub struct Written {
    pub html: String,
    /// The hashtags in it, normalized, each once.
    pub hashtags: Vec<String>,
    /// The accounts it names that other servers know, each once.
    pub mentions: Vec<Named>,
}

/// The text as HTML. Who is in `mentioned` becomes a mention; any other name stays text.
pub fn html(urls: &Urls, body: &RichText, mentioned: &Mentioned) -> Written {
    let mut writer = Writer { urls, mentioned, out: Written::default() };
    let html =
        html! { @for block in body.blocks.iter().filter_map(|block| block.block.as_ref()) { (writer.block(block)) } };
    Written { html: html.into_string(), ..writer.out }
}

/// The accounts here a text names.
pub fn accounts(body: &RichText) -> HashSet<Uuid> {
    let mut found = HashSet::new();
    each_inline(body, &mut |inline| {
        if let Inline::Mention(mention) = inline
            && let Ok(user_id) = mention.user_id.parse()
        {
            found.insert(user_id);
        }
    });
    found
}

/// The addresses of accounts on other servers (`@name@host`) a text names, as
/// [`address_key`] writes them: each once, at most [`MAX_ADDRESSES`].
pub fn addresses(body: &RichText) -> Vec<String> {
    let mut found: Vec<String> = Vec::new();
    each_inline(body, &mut |inline| {
        if let Inline::Text(text) = inline {
            for address in addresses_in(text) {
                if found.len() < MAX_ADDRESSES && !found.contains(&address.key) {
                    found.push(address.key);
                }
            }
        }
    });
    found
}

/// How an address is compared and stored: `@name@host`, lowercase.
pub fn address_key(name: &str, host: &str) -> String {
    format!("@{}@{}", name.to_ascii_lowercase(), host.to_ascii_lowercase())
}

struct Address {
    range: std::ops::Range<usize>,
    key: String,
    name: String,
}

/// How much of `text` (from an `@`) may be an address. A host in another
/// alphabet ends where one in a link does ([`international_host`]).
fn address_length(text: &str) -> usize {
    let ascii = |rest: &str, more: &[char]| {
        rest.find(|c: char| !(c.is_ascii_alphanumeric() || more.contains(&c))).unwrap_or(rest.len())
    };
    let host = 1 + ascii(&text[1..], &['_', '.', '-']) + 1;
    if let Some(length) = text.get(host..).filter(|_| text[..host].ends_with('@')).and_then(international_host) {
        let end = host + length;
        let port = text[end..]
            .strip_prefix(':')
            .map_or(0, |port| port.len() - port.trim_start_matches(|c: char| c.is_ascii_digit()).len());
        return if port > 0 { end + 1 + port } else { end };
    }
    text[..ascii(text, &['@', '_', '.', '-', ':'])].trim_end_matches(['.', '-', ':', '_']).len()
}

/// The addresses written in plain text, in order. One glued to a word before it (an
/// e-mail address) is not one, nor one whose host has no dot; a full stop after it
/// ends the sentence.
fn addresses_in(text: &str) -> Vec<Address> {
    let mut found = Vec::new();
    let mut end = 0;
    for (start, _) in text.match_indices('@') {
        let glued = text[..start].chars().next_back().is_some_and(|c| c.is_ascii_alphanumeric() || "@_/.-".contains(c));
        if start < end || glued {
            continue;
        }
        let written = &text[start..start + address_length(&text[start..])];
        let Some((name, host)) = remote::parse_address(written) else { continue };
        if !host.contains('.') {
            continue;
        }
        end = start + written.len();
        found.push(Address { range: start..end, key: address_key(&name, &host), name });
    }
    found
}

fn each_inline(body: &RichText, visit: &mut impl FnMut(&Inline)) {
    fn walk(inlines: &[TextInline], visit: &mut impl FnMut(&Inline)) {
        for inline in inlines.iter().filter_map(|node| node.inline.as_ref()) {
            visit(inline);
            match inline {
                Inline::Span(span) => walk(&span.children, visit),
                Inline::Effect(effect) => walk(&effect.children, visit),
                _ => {}
            }
        }
    }
    for block in &body.blocks {
        match &block.block {
            Some(Block::Paragraph(paragraph)) => walk(&paragraph.inlines, visit),
            Some(Block::Quote(paragraphs) | Block::Center(paragraphs)) => {
                paragraphs.paragraphs.iter().for_each(|paragraph| walk(&paragraph.inlines, visit));
            }
            Some(Block::Code(_)) | None => {}
        }
    }
}

struct Writer<'a> {
    urls: &'a Urls,
    mentioned: &'a Mentioned,
    out: Written,
}

impl Writer<'_> {
    fn block(&mut self, block: &Block) -> Html {
        match block {
            Block::Paragraph(paragraph) => self.paragraph(paragraph),
            Block::Quote(quote) => html! { blockquote { (self.paragraphs(&quote.paragraphs)) } },
            Block::Center(center) => self.paragraphs(&center.paragraphs),
            Block::Code(code) => html! { pre { code { (code.code) } } },
        }
    }

    fn paragraphs(&mut self, paragraphs: &[TextParagraph]) -> Html {
        html! { @for paragraph in paragraphs { (self.paragraph(paragraph)) } }
    }

    fn paragraph(&mut self, paragraph: &TextParagraph) -> Html {
        html! { p { (self.inlines(&paragraph.inlines, true)) } }
    }

    /// `linked`: links, hashtags and mentions are made (not inside a link's label).
    fn inlines(&mut self, inlines: &[TextInline], linked: bool) -> Html {
        html! {
            @for inline in inlines.iter().filter_map(|node| node.inline.as_ref()) { (self.inline(inline, linked)) }
        }
    }

    fn inline(&mut self, inline: &Inline, linked: bool) -> Html {
        match inline {
            Inline::Text(text) => self.text(text, linked),
            Inline::Span(span) => {
                let inner = self.inlines(&span.children, linked);
                match span.style.as_known() {
                    Some(TextStyle::TEXT_STYLE_BOLD) => html! { strong { (inner) } },
                    Some(TextStyle::TEXT_STYLE_ITALIC) => html! { em { (inner) } },
                    Some(TextStyle::TEXT_STYLE_STRIKE) => html! { del { (inner) } },
                    Some(TextStyle::TEXT_STYLE_SMALL) => html! { small { (inner) } },
                    Some(TextStyle::TEXT_STYLE_UNSPECIFIED) | None => html! { span { (inner) } },
                }
            }
            Inline::Code(code) => html! { code { (lines(code)) } },
            Inline::Link(link) => {
                let label =
                    if link.label.is_empty() || !linked { lines(&link.url) } else { self.inlines(&link.label, false) };
                web_link(&link.url, REL, &label).filter(|_| linked).unwrap_or_else(|| lines(&link.url))
            }
            Inline::Mention(mention) => {
                let named = mention.user_id.parse().ok().and_then(|id: Uuid| self.mentioned.local.get(&id));
                match named.filter(|_| linked) {
                    Some(named) => self.mention(named, &mention.handle),
                    None => html! { "@" (mention.handle) },
                }
            }
            Inline::Hashtag(hashtag) if linked => {
                if !self.out.hashtags.contains(&hashtag.tag) {
                    self.out.hashtags.push(hashtag.tag.clone());
                }
                html! {
                    a href=(self.urls.hashtag_page(&hashtag.tag)) class="mention hashtag" rel="tag" {
                        "#" span { (hashtag.text) }
                    }
                }
            }
            Inline::Hashtag(hashtag) => html! { "#" (hashtag.text) },
            Inline::Emoji(emoji) => html! { ":" (emoji.name) ":" },
            Inline::Effect(effect) => self.inlines(&effect.children, linked),
        }
    }

    /// Plain text, the addresses in it made mentions.
    fn text(&mut self, text: &str, linked: bool) -> Html {
        let mut parts = Vec::new();
        let mut written = 0;
        for address in if linked { addresses_in(text) } else { Vec::new() } {
            let Some(named) = self.mentioned.remote.get(&address.key) else { continue };
            parts.push(lines(&text[written..address.range.start]));
            parts.push(self.mention(named, &address.name));
            written = address.range.end;
        }
        html! { @for part in parts { (part) } (lines(&text[written..])) }
    }

    fn mention(&mut self, named: &Named, name: &str) -> Html {
        if !self.out.mentions.contains(named) {
            self.out.mentions.push(named.clone());
        }
        html! {
            span class="h-card" translate="no" { a href=(named.page) class="u-url mention" { "@" span { (name) } } }
        }
    }
}

/// A link around `label`; `None` for an address that does not lead to a web page.
pub fn web_link(url: &str, rel: &str, label: &Html) -> Option<Html> {
    let url = url::Url::parse(url).ok()?;
    let web = matches!(url.scheme(), "http" | "https") && url.host_str().is_some();
    web.then(|| html! { a href=(url.as_str()) rel=(rel) target="_blank" { (label) } })
}

/// Text with its line breaks as `<br>`.
pub fn lines(text: &str) -> Html {
    html! {
        @for (index, line) in text.split('\n').enumerate() {
            @if index > 0 { br; }
            (line.replace('\r', ""))
        }
    }
}

#[cfg(test)]
mod tests {
    use tokuly_notes::markup::parse;

    use super::*;

    fn write(text: &str, mentioned: &Mentioned) -> Written {
        html(&Urls::new("https://tokuly.example"), &parse(text), mentioned)
    }

    fn plain(text: &str) -> String {
        write(text, &Mentioned::default()).html
    }

    #[test]
    fn markup_becomes_the_html_other_servers_keep() {
        assert_eq!(plain("今日は\n**晴れ**"), "<p>今日は<br><strong>晴れ</strong></p>");
        assert_eq!(plain("> 引用\nです"), "<blockquote><p>引用</p></blockquote><p>です</p>");
        assert_eq!(plain("```rust\na < b\n```"), "<pre><code>a &lt; b</code></pre>");
        assert_eq!(plain("$[tada わーい] :neko:"), "<p>わーい :neko:</p>");
        assert_eq!(
            plain("[見て](https://e.example/a?b=1&c=2)"),
            format!("<p><a href=\"https://e.example/a?b=1&amp;c=2\" rel=\"{REL}\" target=\"_blank\">見て</a></p>")
        );
    }

    #[test]
    fn nothing_written_becomes_markup() {
        let html = plain("<script>alert(1)</script> `<b>` https://x.example/\"onmouseover=alert(1) \"'&");
        assert!(!html.contains("<script") && !html.contains("<b>") && !html.contains("\"onmouseover"), "{html}");
        // A tree not made by the parser: the scheme is still looked at.
        let mut body = parse("[x](https://e.example)");
        let Some(Block::Paragraph(paragraph)) = &mut body.blocks[0].block else { panic!("a paragraph") };
        let Some(Inline::Link(link)) = &mut paragraph.inlines[0].inline else { panic!("a link") };
        link.url = "javascript:alert(1)".into();
        let html = super::html(&Urls::new("https://tokuly.example"), &body, &Mentioned::default()).html;
        assert_eq!(html, "<p>javascript:alert(1)</p>");
    }

    #[test]
    fn hashtags_are_links_and_named_once() {
        let written = write("#Neko #neko", &Mentioned::default());
        assert_eq!(written.hashtags, ["neko"]);
        assert!(written.html.starts_with(
            "<p><a href=\"https://tokuly.example/notes/tags/neko\" class=\"mention hashtag\" rel=\"tag\">#<span>Neko</span></a>"
        ));
    }

    #[test]
    fn addresses_are_found_as_people_write_them() {
        let found = addresses(&parse(
            "@bob@M.example、(@alice@a.example). mail me@m.example @x@nodot `@code@m.example` **@bold@b.example** @Bob@m.example",
        ));
        assert_eq!(found, ["@bob@m.example", "@alice@a.example", "@bold@b.example"]);
        let japanese =
            addresses(&parse("@bob@とくりー.ゆき.comさん、@mei@ゆき.com:8443。@ren@xn--w8j2f.com @yui@ゆき"));
        assert_eq!(japanese, ["@bob@xn--y8j6b9ett.xn--w8j2f.com", "@mei@xn--w8j2f.com:8443", "@ren@xn--w8j2f.com"]);
        let many: String = (0..20).map(|n| format!("@u{n}@m.example ")).collect();
        assert_eq!(addresses(&parse(&many)).len(), MAX_ADDRESSES);
    }

    #[test]
    fn who_is_known_is_mentioned_and_who_is_not_stays_text() {
        let id = Uuid::now_v7();
        let yui = Named {
            actor: "https://tokuly.example/ap/users/1".into(),
            page: "https://tokuly.example/u/yui".into(),
            address: "@yui@tokuly.example".into(),
        };
        let mut body = parse("@yui @ren @bob@m.example");
        tokuly_notes::markup::for_each_inline(&mut body, &mut |node| {
            if let Some(Inline::Mention(mention)) = &mut node.inline
                && mention.handle == "yui"
            {
                mention.user_id = id.to_string();
            }
        });
        assert_eq!(accounts(&body), HashSet::from([id]));
        let mentioned = Mentioned { local: [(id, yui.clone())].into(), ..Default::default() };
        let written = html(&Urls::new("https://tokuly.example"), &body, &mentioned);
        assert_eq!(written.mentions, [yui]);
        assert_eq!(
            written.html,
            "<p><span class=\"h-card\" translate=\"no\"><a href=\"https://tokuly.example/u/yui\" class=\"u-url mention\">@<span>yui</span></a></span> @ren @bob@m.example</p>"
        );
    }
}
