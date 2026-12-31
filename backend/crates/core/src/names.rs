//! What a person typed to find somebody by name or handle, read the one way every such search reads it.

use unicode_normalization::UnicodeNormalization as _;

use crate::{db, error::AppResult};

/// The longest name or handle that is searched for, in characters as they were typed.
const MAX_CHARS: usize = 64;

/// A name or a handle as typed into a search of people. A handle is ASCII, so what a Japanese keyboard writes
/// full-width (`＠ｍｅｉ＿０１`) means the half-width one: compatibility forms are unified (NFKC) and a leading `@`
/// is left out. A display name may hold such letters itself, so those are looked for as typed too.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NameQuery {
    typed: String,
    plain: String,
}

impl NameQuery {
    /// Refuses what is longer than any name.
    pub fn parse(input: &str) -> AppResult<Self> {
        let typed = input.trim().trim_start_matches(['@', '＠']).trim();
        crate::ensure!(typed.chars().count() <= MAX_CHARS, invalid, "QUERY_TOO_LONG", "search query is too long");
        let plain: String = typed.nfkc().collect();
        Ok(Self { typed: typed.to_owned(), plain: plain.trim().to_owned() })
    }

    /// Nothing to look for was typed.
    pub fn is_empty(&self) -> bool {
        self.plain.is_empty()
    }

    /// What a handle is compared with.
    pub fn handle(&self) -> &str {
        &self.plain
    }

    /// What a display name or a nickname is compared with: any of these.
    pub fn names(&self) -> Vec<String> {
        let mut names = vec![self.plain.clone()];
        if self.typed != self.plain {
            names.push(self.typed.clone());
        }
        names
    }

    /// The `ILIKE` pattern of the handles that contain it.
    pub fn in_handle(&self) -> String {
        db::like_contains(&self.plain)
    }

    /// The patterns of the names that contain it, for `ILIKE ANY`.
    pub fn in_names(&self) -> Vec<String> {
        self.names().iter().map(|name| db::like_contains(name)).collect()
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
            assert_eq!(read(typed).handle(), "mei_01", "{typed:?}");
        }
        assert_eq!(read("＠ｍｅｉ＿０１").in_handle(), "%mei\\_01%");
    }

    #[test]
    fn a_name_is_looked_for_as_typed_too() {
        assert_eq!(read("Ｍｅｉ").names(), ["Mei", "Ｍｅｉ"]);
        assert_eq!(read("めい").names(), ["めい"]);
        assert_eq!(read("ﾒｲ").in_names(), ["%メイ%", "%ﾒｲ%"]);
    }

    #[test]
    fn nothing_typed_and_too_much() {
        assert!(read("").is_empty() && read(" ＠ ").is_empty());
        // Counted as typed: `㌖` is six letters in NFKC.
        assert_eq!(read(&"㌖".repeat(64)).handle().chars().count(), 64 * 6);
        assert_eq!(NameQuery::parse(&"あ".repeat(65)).unwrap_err().reason, "QUERY_TOO_LONG");
    }
}
