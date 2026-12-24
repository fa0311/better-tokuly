//! How texts are compared when people type them: emoji names and aliases,
//! word filters. The apps fold the same way (`@tokuly/core/text`), and both
//! are tested with the same table (`packages/core/src/text/folding.json`).
//! And how a text is shortened for a title, a push message or a quote.

use unicode_normalization::UnicodeNormalization as _;
use unicode_segmentation::UnicodeSegmentation as _;
use wana_kana::{ConvertJapanese as _, Options};

use crate::links;

/// What a person wrote for others to read, as stored: line endings unified, control characters dropped,
/// surrounding whitespace trimmed.
pub fn clean(input: &str) -> String {
    let unified = input.replace("\r\n", "\n").replace('\r', "\n");
    unified.chars().filter(|c| *c == '\n' || !c.is_control()).collect::<String>().trim().to_owned()
}

/// Katakana the two libraries do not convert alike (wana_kana makes ヷ
/// `わ`, wanakana a code point that is no letter): kept as written.
const KEPT: std::ops::RangeInclusive<char> = '\u{30F7}'..='\u{30FA}';

/// `text` folded for comparison: compatibility forms unified (NFKC:
/// full-width `ＡＢＣ` = `ABC`, half-width `ﾈｺ` = `ネコ`), lowercase, and
/// katakana read as hiragana (wana_kana: `ネコ` = `ねこ`, `ヴ` = `ゔ`; romaji
/// and `ー` stay), so 「ネコ」, 「ﾈｺ」 and 「ねこ」 are the same word.
pub fn fold(text: &str) -> String {
    let text: String = text.nfkc().flat_map(char::to_lowercase).collect();
    let options = Options { pass_romaji: true, keep_prolonged_sound_mark: true, ..Default::default() };
    let mut folded = String::with_capacity(text.len());
    let mut rest = text.as_str();
    while let Some(at) = rest.find(|c| KEPT.contains(&c)) {
        folded.push_str(&rest[..at].to_hiragana_with_opt(options.clone()));
        let kept = rest[at..].chars().next().unwrap_or_default();
        folded.push(kept);
        rest = &rest[at + kept.len_utf8()..];
    }
    folded.push_str(&rest.to_hiragana_with_opt(options));
    folded
}

/// `text` in at most `max_chars` characters (code points, as a `varchar`
/// counts them), ending with an ellipsis when something was cut. The cut
/// falls between grapheme clusters (UAX #29, unicode-segmentation), so an
/// emoji made of several code points (a family, a flag, a skin tone) or a
/// letter with its combining marks is kept whole or left out, never halved;
/// white space before the ellipsis goes.
pub fn shorten(text: &str, max_chars: usize) -> String {
    if text.chars().count() <= max_chars {
        return text.to_owned();
    }
    let room = max_chars.saturating_sub(1);
    let (mut kept, mut chars) = (0, 0);
    for (at, cluster) in text.grapheme_indices(true) {
        chars += cluster.chars().count();
        if chars > room {
            break;
        }
        kept = at + cluster.len();
    }
    format!("{}…", text[..kept].trim_end())
}

/// The longest address [`excerpt`] keeps whole past its limit, in characters.
const WHOLE_LINK_CHARS: usize = 200;

/// `text` on one line, at most `max` characters as people count them (grapheme
/// clusters), with an ellipsis after them when something was cut: a
/// notification's body, a quote, the title of a thing made from its text.
///
/// A link that begins within the limit is kept whole, or it would lead nowhere
/// and nobody could say what it names ([`crate::link_names`]); one of more than
/// 200 characters is cut like any text. The ellipsis stands right after what it
/// cut, and apart from a link that is whole.
pub fn excerpt(text: &str, max: usize) -> String {
    let line = text.split_whitespace().collect::<Vec<_>>().join(" ");
    let Some((cut, _)) = line.grapheme_indices(true).nth(max) else { return line };
    let link = links::http_links(&line).take_while(|link| link.start < cut).find(|link| link.end >= cut);
    match link.filter(|link| link.len() <= WHOLE_LINK_CHARS) {
        Some(link) if link.end == line.len() => line,
        Some(link) => format!("{} …", &line[..link.end]),
        None => format!("{}…", line[..cut].trim_end()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_excerpt_is_one_line_with_a_mark_where_it_was_cut() {
        assert_eq!(excerpt("  一行目\n二行目  ", 20), "一行目 二行目");
        assert_eq!(excerpt("abcd", 4), "abcd");
        assert_eq!(excerpt("abcdefghij", 4), "abcd…");
        assert_eq!(excerpt("word then cut", 5), "word…", "no space before the ellipsis");
        assert_eq!(excerpt("👨\u{200d}👩\u{200d}👧👍🏽🎉", 2), "👨\u{200d}👩\u{200d}👧👍🏽…");
        assert_eq!(excerpt("", 4), "");
        assert_eq!(excerpt("abc", 0), "…");
    }

    #[test]
    fn an_excerpt_keeps_a_link_whole() {
        let link = "https://tokuly.example/notes/0190a1b2-0000-7000-8000-000000000001";
        assert_eq!(excerpt(link, 10), link);
        assert_eq!(excerpt(&format!("見て {link} すごい"), 10), format!("見て {link} …"));
        assert_eq!(excerpt(&format!("見て {link}"), 3 + link.len()), format!("見て {link}"));
        assert_eq!(excerpt(&format!("見て{link}すごい"), 2 + link.len()), format!("見て{link} …"));
        assert_eq!(excerpt(&format!("あいうえお {link}"), 5), "あいうえお…", "it begins after the limit");
        let long = format!("https://example.com/{}", "a".repeat(300));
        assert_eq!(excerpt(&long, 10), "https://ex…");
    }

    #[test]
    fn shortening_counts_characters_and_marks_the_cut() {
        assert_eq!(shorten("短い", 5), "短い");
        assert_eq!(shorten("abcdef", 6), "abcdef");
        assert_eq!(shorten("", 3), "");
        assert_eq!(shorten("あいうえおかきくけこ", 5), "あいうえ…");
        assert_eq!(shorten("こんにちは", 3), "こん…");
        assert_eq!(shorten("word then cut", 6), "word…", "no space before the ellipsis");
        assert_eq!(shorten("abc", 0), "…");
    }

    #[test]
    fn shortening_never_halves_an_emoji_or_a_letter_with_its_marks() {
        // A family is seven code points, a flag two, the é here two (e and a combining accent).
        let family = "👨\u{200d}👩\u{200d}👧\u{200d}👦";
        assert_eq!(shorten(&format!("ab{family}cd"), 5), "ab…", "the family does not fit in what is left");
        assert_eq!(shorten(&format!("{family}{family}"), 8), format!("{family}…"));
        assert_eq!(shorten("a🇯🇵🇯🇵🇯🇵", 4), "a🇯🇵…");
        assert_eq!(shorten("cafe\u{301} au lait", 5), "caf…", "é needs two of the four");
        assert_eq!(shorten("cafe\u{301} au lait", 6), "cafe\u{301}…");
    }

    /// The table both sides are tested with.
    #[test]
    fn the_shared_folding_table() {
        let table: serde_json::Value =
            serde_json::from_str(include_str!("../../../../packages/core/src/text/folding.json")).unwrap();
        let cases = table["cases"].as_array().unwrap();
        assert!(cases.len() >= 20);
        for case in cases {
            let (text, folded) = (case[0].as_str().unwrap(), case[1].as_str().unwrap());
            assert_eq!(fold(text), folded, "{text:?}");
        }
    }
}
