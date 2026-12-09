//! How texts are compared when people type them: emoji names and aliases,
//! word filters. The apps fold the same way (`@tokuly/core/text`), and both
//! are tested with the same table (`packages/core/src/text/folding.json`).
//! And how a text is shortened for a title, a push message or a quote.

use unicode_normalization::UnicodeNormalization as _;
use unicode_segmentation::UnicodeSegmentation as _;
use wana_kana::{ConvertJapanese as _, Options};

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

#[cfg(test)]
mod tests {
    use super::*;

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
