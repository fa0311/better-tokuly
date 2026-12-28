//! BCP 47 language tags as every domain accepts them.

//!
//! And the one place that says which language the server writes in: for whoever
//! asks, that of the app in front of them ([`Core::reply_language`]); for who
//! did not ask (a push, a mail), that of their account
//! ([`Core::account_language`]).

use connectrpc::RequestContext;
pub use icu_locale_core::LanguageIdentifier;
use uuid::Uuid;

use crate::{core::Core, ctx::CtxExt as _, error::AppResult};

/// Japanese first: whoever says nothing of their language gets it.
const FIRST: &str = "ja";

/// What `Accept-Language` prefers most, lowercased; empty when it names none.
/// Kept to this crate: [`Core::reply_language`] is how a handler reads it.
#[derive(Debug, Clone, Default)]
pub struct AskedLanguage(pub(crate) String);

impl Core {
    /// The language of the words the server writes into the answer of a
    /// request: the one the app asks for (`Accept-Language`), so that they fit
    /// what the app says around them. Of a client that asks for none: the
    /// account's, and Japanese for nobody's.
    pub async fn reply_language(&self, ctx: &RequestContext) -> AppResult<String> {
        let AskedLanguage(asked) = ctx.client().language;
        if !asked.is_empty() {
            return Ok(asked);
        }
        // (Whether a bad token is refused is the handler's to say.)
        match ctx.maybe_user_id().ok().flatten() {
            Some(user_id) => self.account_language(user_id).await,
            None => Ok(FIRST.to_owned()),
        }
    }

    /// The language of words nobody's request asks for: what is pushed or
    /// mailed to `user_id`, or kept.
    pub async fn account_language(&self, user_id: Uuid) -> AppResult<String> {
        let locale: Option<String> =
            sqlx::query_scalar("SELECT locale FROM users WHERE id = $1").bind(user_id).fetch_optional(&self.db).await?;
        Ok(locale.filter(|locale| !locale.is_empty()).unwrap_or_else(|| FIRST.to_owned()))
    }
}

/// Whether `language` is Japanese, for text the server has in two languages.
pub fn is_japanese(language: &str) -> bool {
    language.get(..2).is_some_and(|start| start.eq_ignore_ascii_case(FIRST))
}

/// Parses a language tag ("ja", "en-US", "zh-Hant-TW"; `_` works as `-`).
/// The language subtag is an ISO 639 code of two or three letters; extensions
/// and private use are not accepted. `None` for anything else, including an
/// empty tag. `to_string()` gives the conventional casing (`pt-BR`, `zh-Hant`).
pub fn parse_tag(input: &str) -> Option<LanguageIdentifier> {
    let input = input.trim();
    if input.len() > MAX_TAG_LEN {
        return None;
    }
    // ICU4X takes `-` only; `ja_JP` is what many systems write.
    let tag = LanguageIdentifier::try_from_str(&input.replace('_', "-")).ok()?;
    (2..=3).contains(&tag.language.as_str().len()).then_some(tag)
}

/// Longer than any tag people use; keeps a stored tag short.
const MAX_TAG_LEN: usize = 35;

#[cfg(test)]
mod tests {
    use super::*;

    fn canonical(input: &str) -> Option<String> {
        parse_tag(input).map(|tag| tag.to_string())
    }

    #[test]
    fn tags_are_parsed_and_cased() {
        assert_eq!(canonical("ja").as_deref(), Some("ja"));
        assert_eq!(canonical(" EN-us ").as_deref(), Some("en-US"));
        assert_eq!(canonical("zh_hant_tw").as_deref(), Some("zh-Hant-TW"));
        // Variants come out in canonical (sorted) order.
        assert_eq!(canonical("sl-rozaj-biske").as_deref(), Some("sl-biske-rozaj"));
        assert_eq!(canonical("es-419").as_deref(), Some("es-419"));
        assert_eq!(parse_tag("en-US").unwrap().language.as_str(), "en");
    }

    #[test]
    fn japanese_is_told_from_other_languages() {
        assert!(["ja", "JA-jp", "ja_JP"].into_iter().all(is_japanese));
        assert!(["", "j", "en", "日本"].into_iter().all(|language| !is_japanese(language)));
    }

    #[test]
    fn anything_else_is_refused() {
        for input in ["", " ", "j", "japanese", "日本", "en-", "-en", "en--US", "en-u-ca-gregory", "x-private", "e1"]
        {
            assert_eq!(canonical(input), None, "{input:?}");
        }
        assert_eq!(canonical(&format!("en{}", "-abcdefgh".repeat(4))), None);
    }
}
