//! What a person typed to find somebody by name or handle, read the one way every such search reads it.

use unicode_normalization::UnicodeNormalization as _;

use crate::{db, error::AppResult};

/// The longest name or handle that is searched for, in characters as they were typed.
const MAX_CHARS: usize = 64;

/// `text` with its compatibility forms unified: NFKC, as PostgreSQL's `normalize(…, NFKC)` of what it is compared with.
pub fn plain(text: &str) -> String {
    text.nfkc().collect()
}

/// A name or a handle as typed into a search of people, in the one form names are compared in ([`plain`]): what a
/// Japanese keyboard writes full-width (`＠ｍｅｉ＿０１`) is the half-width word, and a leading `@` is left out.
///
/// A display name or a nickname may hold such letters itself: a query compares `normalize(display_name, NFKC)`,
/// which `users_plain_display_name_trgm` holds. A handle is ASCII ([`plain`] of it is itself) and is compared as stored.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NameQuery(String);

impl NameQuery {
    /// Refuses what is longer than any name.
    pub fn parse(input: &str) -> AppResult<Self> {
        let typed = input.trim().trim_start_matches(['@', '＠']).trim();
        crate::ensure!(typed.chars().count() <= MAX_CHARS, invalid, "QUERY_TOO_LONG", "search query is too long");
        Ok(Self(plain(typed).trim().to_owned()))
    }

    /// Nothing to look for was typed.
    pub fn is_empty(&self) -> bool {
        self.0.is_empty()
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }

    /// The `ILIKE` pattern of the names and handles that contain it.
    pub fn contained(&self) -> String {
        db::like_contains(&self.0)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn read(input: &str) -> NameQuery {
        NameQuery::parse(input).unwrap()
    }

    #[test]
    fn a_handle_is_the_same_in_full_width() {
        for typed in ["mei_01", "@mei_01", "＠ｍｅｉ＿０１", " ＠@ mei＿０1 ", "\u{3000}ｍｅｉ＿０１\u{3000}"]
        {
            assert_eq!(read(typed).as_str(), "mei_01", "{typed:?}");
        }
        assert_eq!(read("＠ｍｅｉ＿０１").contained(), "%mei\\_01%");
    }

    #[test]
    fn a_name_is_read_in_one_form() {
        assert_eq!(read("Ｍｅｉ").as_str(), "Mei");
        assert_eq!(read("ﾒｲ").as_str(), "メイ");
        assert_eq!(read("めい").as_str(), "めい");
    }

    #[test]
    fn nothing_typed_and_too_much() {
        assert!(read("").is_empty() && read(" ＠ ").is_empty());
        // Counted as typed: `㌖` is six letters in NFKC.
        assert_eq!(read(&"㌖".repeat(64)).as_str().chars().count(), 64 * 6);
        assert_eq!(NameQuery::parse(&"あ".repeat(65)).unwrap_err().reason, "QUERY_TOO_LONG");
    }
}
