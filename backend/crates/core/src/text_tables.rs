//! The tables whose texts have the card of their first link to another site.
//!
//! A message, a note, a comment, a bio, a plan and what a community writes all
//! show a link the same way, so the lookup, the sweep of what was given up on
//! and the look at what was written before are one piece of code in the media
//! domain (`tokuly_media::text_links`), which knows none of them. Each domain
//! says at start which of its tables hold such texts ([`TextTables::register`]).
//!
//! Such a table has a `uuid` as its key and four columns:
//!
//! ```sql
//! link_url        text,         -- the first link, normalised
//! link_preview    jsonb,        -- tokuly.media.v1.LinkPreview as proto JSON
//! link_checked_at timestamptz,  -- when it was looked up, whatever came of it
//! link_set_at     timestamptz NOT NULL DEFAULT now()  -- when this link was written
//! ```
use std::sync::Arc;

use futures::future::BoxFuture;
use parking_lot::RwLock;
use uuid::Uuid;

use crate::error::AppResult;

/// Tells whoever has a text open that its card changed.
pub type Changed = Arc<dyn Fn(Uuid) -> BoxFuture<'static, AppResult<()>> + Send + Sync>;

/// One table of texts. All of it but `changed` is the domain's constants, never input: they are part of statements.
#[derive(Clone)]
pub struct TextTable {
    pub table: &'static str,
    /// The column of its key: `id`, or `user_id` where an account has one row.
    pub key: &'static str,
    /// The table, or a view of it, that has only what can still be read.
    pub rows: &'static str,
    /// The column of the text.
    pub text: &'static str,
    /// The column of who wrote it, whose lookups are limited; it may be NULL.
    pub author: &'static str,
    /// Which of `rows` are worth a lookup.
    pub live: &'static str,
    /// Whether texts from before the table had these columns are gone through once.
    pub walked: bool,
    /// `None` when nothing is pushed: a client that shows a pending card asks for the preview itself.
    pub changed: Option<Changed>,
}

#[derive(Default)]
pub struct TextTables(RwLock<Vec<TextTable>>);

impl TextTables {
    /// One registration per table: a second one takes the place of the first.
    pub fn register(&self, table: TextTable) {
        let mut tables = self.0.write();
        tables.retain(|known| known.table != table.table);
        tables.push(table);
    }

    pub fn get(&self, table: &str) -> Option<TextTable> {
        self.0.read().iter().find(|known| known.table == table).cloned()
    }

    pub fn all(&self) -> Vec<TextTable> {
        self.0.read().clone()
    }
}
