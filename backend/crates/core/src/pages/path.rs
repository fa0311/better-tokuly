//! The address of a page, as the server publishes it.
//!
//! A [`PagePath`] is made only in this module's parent: from an entry of the
//! list of pages ([`super::list`]) or of the table of things. What publishes
//! an address (a notification, an activity entry, a search hit, a card, a
//! share's URL) takes this type instead of a string, so an address that is
//! not on the list does not compile, and the list is held against the web's
//! routes and the app's screens by their unit tests.
use std::{borrow::Cow, fmt};

use iri_string::{
    spec::UriSpec,
    template::{UriTemplateStr, simple_context::SimpleContext},
};
use serde::{Deserialize, Serialize};
use sqlx::error::BoxDynError;
use url::Url;

/// A path of the web app with its query, e.g. `/map?friend=aoi`.
///
/// Reading one back from where it was kept (an event, a job, a row) is the
/// one way to hold a value that was not made here: it was, when it was
/// written.
#[derive(Clone, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(transparent)]
pub struct PagePath(Cow<'static, str>);

impl PagePath {
    /// A page without anything to fill in.
    pub(super) const fn fixed(path: &'static str) -> Self {
        Self(Cow::Borrowed(path))
    }

    /// A path this module put together from parts that need no escaping.
    pub(super) fn made(path: String) -> Self {
        Self(Cow::Owned(path))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }

    /// This page, opened at one of the comments on its thing.
    #[must_use]
    pub fn at_comment(&self, comment_id: impl fmt::Display) -> Self {
        let joint = if self.0.contains('?') { '&' } else { '?' };
        Self::made(format!("{}{joint}{COMMENT}={comment_id}", self.0))
    }
}

/// The query key of a comment: every page of a thing that takes comments reads it.
pub const COMMENT: &str = "comment";

impl fmt::Display for PagePath {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

impl AsRef<str> for PagePath {
    fn as_ref(&self) -> &str {
        &self.0
    }
}

/// An address is compared with text as it is; nothing is made of the text.
impl PartialEq<str> for PagePath {
    fn eq(&self, other: &str) -> bool {
        self.0 == other
    }
}

impl PartialEq<&str> for PagePath {
    fn eq(&self, other: &&str) -> bool {
        self.0 == *other
    }
}

impl PartialEq<String> for PagePath {
    fn eq(&self, other: &String) -> bool {
        self.0 == *other
    }
}

impl From<PagePath> for String {
    fn from(path: PagePath) -> Self {
        path.0.into_owned()
    }
}

/// A column that keeps a page: written as its text, and read back as an
/// event is.
impl sqlx::Type<sqlx::Postgres> for PagePath {
    fn type_info() -> sqlx::postgres::PgTypeInfo {
        <String as sqlx::Type<sqlx::Postgres>>::type_info()
    }

    fn compatible(ty: &sqlx::postgres::PgTypeInfo) -> bool {
        <String as sqlx::Type<sqlx::Postgres>>::compatible(ty)
    }
}

impl<'q> sqlx::Encode<'q, sqlx::Postgres> for PagePath {
    fn encode_by_ref(&self, buf: &mut sqlx::postgres::PgArgumentBuffer) -> Result<sqlx::encode::IsNull, BoxDynError> {
        <&str as sqlx::Encode<sqlx::Postgres>>::encode_by_ref(&self.as_str(), buf)
    }
}

impl<'r> sqlx::Decode<'r, sqlx::Postgres> for PagePath {
    fn decode(value: sqlx::postgres::PgValueRef<'r>) -> Result<Self, BoxDynError> {
        <String as sqlx::Decode<sqlx::Postgres>>::decode(value).map(Self::made)
    }
}

/// For a field that may name no page: kept as the empty string, as it was
/// before pages had a type, so nothing stored changes.
pub mod or_none {
    use serde::{Deserialize, Deserializer, Serializer};

    use super::PagePath;

    pub fn serialize<S: Serializer>(path: &Option<PagePath>, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.serialize_str(path.as_ref().map_or("", PagePath::as_str))
    }

    pub fn deserialize<'de, D: Deserializer<'de>>(deserializer: D) -> Result<Option<PagePath>, D::Error> {
        let path = Option::<String>::deserialize(deserializer)?.unwrap_or_default();
        Ok((!path.is_empty()).then(|| PagePath::made(path)))
    }
}

/// The address a URI Template (RFC 6570) names with these values; a variable
/// without a value is left out, as the RFC says.
///
/// # Panics
/// When the template is not one. Every template is an entry of the list,
/// and the list's test expands each.
pub(super) fn expand(template: &'static str, values: &[(&'static str, String)]) -> PagePath {
    let mut context = SimpleContext::new();
    for (name, value) in values {
        context.insert(*name, value.as_str());
    }
    let expanded = UriTemplateStr::new(template)
        .and_then(|template| template.expand::<UriSpec, _>(&context).map(|expanded| expanded.to_string()))
        .unwrap_or_else(|error| panic!("the page template {template} does not expand: {error}"));
    PagePath::made(expanded)
}

/// What the address has in the place of `variable` when it is one of the
/// template's, with how many segments of the path the template says: the more,
/// the closer it is meant. A variable of the path is found on the pages below
/// it too (`/g/{handle}` at `/g/neko/manage`), one of the query on that page only.
///
/// It reads what the entries that name a thing are made of: literal segments,
/// `{variable}` for a whole one, and a query at the end.
pub(super) fn read(template: &str, variable: &str, segments: &[&str], url: &Url) -> Option<(usize, String)> {
    let (path, query) = template.split_once("{?").unwrap_or((template, ""));
    let parts: Vec<&str> = path.split('/').filter(|part| !part.is_empty()).collect();
    let is_variable = |part: &str| part.starts_with('{');
    let fits = segments.len() >= parts.len()
        && parts.iter().zip(segments).all(|(part, segment)| is_variable(part) || part == segment);
    if !fits {
        return None;
    }
    let value = if query.trim_end_matches('}').split(',').any(|name| name == variable) {
        if segments.len() > parts.len() {
            return None;
        }
        url.query_pairs().find(|(key, _)| key == variable)?.1.into_owned()
    } else {
        let at = parts.iter().position(|part| part.trim_matches(['{', '}']) == variable && is_variable(part))?;
        segments[at].to_owned()
    };
    Some((parts.len(), value))
}

/// The names of a template's variables, in the order they stand.
#[cfg(test)]
pub(super) fn variables(template: &'static str) -> Vec<String> {
    UriTemplateStr::new(template)
        .map(|template| template.variables().map(|name| name.as_str().to_owned()).collect())
        .unwrap_or_else(|error| panic!("the page template {template} is not a URI Template: {error}"))
}
