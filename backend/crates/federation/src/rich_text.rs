//! A note's text (`tokuly.notes.v1.RichText`) as the HTML other servers show,
//! with the hashtags and the accounts it names. Pure functions, no I/O.
//!
//! The HTML is what Mastodon and Misskey keep of a post: paragraphs, line
//! breaks, quotes, code, emphasis and links; the class names on hashtags and
//! mentions are the ones they and other servers look for. Everything a person
//! wrote is escaped. An effect is its text, a custom emoji its `:name:`.
use std::collections::HashSet;

use tokuly_core::prelude::*;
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
    for block in &body.blocks {
        match &block.block {
            Some(Block::Paragraph(paragraph)) => writer.paragraph(paragraph),
            Some(Block::Quote(quote)) => {
                writer.out.html.push_str("<blockquote>");
                quote.paragraphs.iter().for_each(|paragraph| writer.paragraph(paragraph));
                writer.out.html.push_str("</blockquote>");
            }
            Some(Block::Center(center)) => center.paragraphs.iter().for_each(|paragraph| writer.paragraph(paragraph)),
            Some(Block::Code(code)) => {
                writer.out.html.push_str("<pre><code>");
                html_escape::encode_quoted_attribute_to_string(&code.code, &mut writer.out.html);
                writer.out.html.push_str("</code></pre>");
            }
            None => {}
        }
    }
    writer.out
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
        let length = text[start..]
            .find(|c: char| !(c.is_ascii_alphanumeric() || matches!(c, '@' | '_' | '.' | '-' | ':')))
            .unwrap_or(text.len() - start);
        let written = text[start..start + length].trim_end_matches(['.', '-', ':', '_']);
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
    fn paragraph(&mut self, paragraph: &TextParagraph) {
        self.out.html.push_str("<p>");
        self.inlines(&paragraph.inlines, true);
        self.out.html.push_str("</p>");
    }

    /// `linked`: links, hashtags and mentions are made (not inside a link's label).
    fn inlines(&mut self, inlines: &[TextInline], linked: bool) {
        for inline in inlines.iter().filter_map(|node| node.inline.as_ref()) {
            match inline {
                Inline::Text(text) => self.text(text, linked),
                Inline::Span(span) => {
                    let tag = match span.style.as_known() {
                        Some(TextStyle::TEXT_STYLE_BOLD) => "strong",
                        Some(TextStyle::TEXT_STYLE_ITALIC) => "em",
                        Some(TextStyle::TEXT_STYLE_STRIKE) => "del",
                        Some(TextStyle::TEXT_STYLE_SMALL) => "small",
                        Some(TextStyle::TEXT_STYLE_UNSPECIFIED) | None => "span",
                    };
                    self.out.html.push_str(&format!("<{tag}>"));
                    self.inlines(&span.children, linked);
                    self.out.html.push_str(&format!("</{tag}>"));
                }
                Inline::Code(code) => {
                    self.out.html.push_str("<code>");
                    push_text(&mut self.out.html, code);
                    self.out.html.push_str("</code>");
                }
                Inline::Link(link) => {
                    let Some(address) = web_address(&link.url).filter(|_| linked) else {
                        push_text(&mut self.out.html, &link.url);
                        continue;
                    };
                    self.out.html.push_str(&open_link(&address, REL));
                    if link.label.is_empty() {
                        push_text(&mut self.out.html, &link.url);
                    } else {
                        self.inlines(&link.label, false);
                    }
                    self.out.html.push_str("</a>");
                }
                Inline::Mention(mention) => {
                    let named = mention.user_id.parse().ok().and_then(|id: Uuid| self.mentioned.local.get(&id));
                    match named.filter(|_| linked) {
                        Some(named) => self.mention(named, &mention.handle),
                        None => push_text(&mut self.out.html, &format!("@{}", mention.handle)),
                    }
                }
                Inline::Hashtag(hashtag) => {
                    if !linked {
                        push_text(&mut self.out.html, &format!("#{}", hashtag.text));
                        continue;
                    }
                    let page = self.urls.hashtag_page(&hashtag.tag);
                    self.out.html.push_str("<a href=\"");
                    html_escape::encode_double_quoted_attribute_to_string(&page, &mut self.out.html);
                    self.out.html.push_str("\" class=\"mention hashtag\" rel=\"tag\">#<span>");
                    push_text(&mut self.out.html, &hashtag.text);
                    self.out.html.push_str("</span></a>");
                    if !self.out.hashtags.contains(&hashtag.tag) {
                        self.out.hashtags.push(hashtag.tag.clone());
                    }
                }
                Inline::Emoji(emoji) => push_text(&mut self.out.html, &format!(":{}:", emoji.name)),
                Inline::Effect(effect) => self.inlines(&effect.children, linked),
            }
        }
    }

    /// Plain text, the addresses in it made mentions.
    fn text(&mut self, text: &str, linked: bool) {
        let mut written = 0;
        for address in if linked { addresses_in(text) } else { Vec::new() } {
            let Some(named) = self.mentioned.remote.get(&address.key) else { continue };
            push_text(&mut self.out.html, &text[written..address.range.start]);
            self.mention(named, &address.name);
            written = address.range.end;
        }
        push_text(&mut self.out.html, &text[written..]);
    }

    fn mention(&mut self, named: &Named, name: &str) {
        self.out.html.push_str("<span class=\"h-card\" translate=\"no\"><a href=\"");
        html_escape::encode_double_quoted_attribute_to_string(&named.page, &mut self.out.html);
        self.out.html.push_str("\" class=\"u-url mention\">@<span>");
        push_text(&mut self.out.html, name);
        self.out.html.push_str("</span></a></span>");
        if !self.out.mentions.contains(named) {
            self.out.mentions.push(named.clone());
        }
    }
}

/// The address of a link, if it leads to a web page.
fn web_address(url: &str) -> Option<String> {
    let url = url::Url::parse(url).ok()?;
    (matches!(url.scheme(), "http" | "https") && url.host_str().is_some()).then(|| url.into())
}

fn open_link(address: &str, rel: &str) -> String {
    let mut open = String::from("<a href=\"");
    html_escape::encode_double_quoted_attribute_to_string(address, &mut open);
    open.push_str(&format!("\" rel=\"{rel}\" target=\"_blank\">"));
    open
}

/// Writes a link to `url` around what `label` writes; whether it leads to a web page
/// (nothing is written otherwise).
pub fn push_link(html: &mut String, url: &str, rel: &str, label: impl FnOnce(&mut String)) -> bool {
    let Some(address) = web_address(url) else { return false };
    html.push_str(&open_link(&address, rel));
    label(html);
    html.push_str("</a>");
    true
}

/// Escaped text with its line breaks as `<br>`.
pub fn push_text(html: &mut String, text: &str) {
    for (index, line) in text.split('\n').enumerate() {
        if index > 0 {
            html.push_str("<br>");
        }
        html_escape::encode_quoted_attribute_to_string(line.replace('\r', ""), html);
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
