//! Where the addresses of uploads are written down outside the media domain.
//!
//! A domain copies the picture of what it shows into its own rows (an `Image`
//! in a `jsonb` column, a single address in a `text` one). An upload whose
//! audience is narrowed gets new addresses, and then the copies have to say
//! them too. So each domain registers which of its columns hold such copies,
//! once, when it is built ([`Copies::register`]); media brings them up to date
//! (`tokuly_media::assets`, "Narrowed assets"). No domain does anything when it
//! narrows something.
use std::sync::Arc;

use parking_lot::RwLock;

/// Which rows of a table have copies of an upload's addresses.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Rows {
    /// The one whose `id` follows this in the name of the upload's holder.
    HeldAs(&'static str),
    /// Those that meet `condition` on `$1`, the text that follows `prefix`.
    HeldAsPart { prefix: &'static str, condition: &'static str },
    /// Those about the content that shows the upload: `condition` on `$1`, its
    /// ID, and `$3`, its `tokuly.common.v1.SubjectType`.
    About { condition: &'static str },
}

/// The columns of one table with copies.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Copied {
    pub table: &'static str,
    pub rows: Rows,
    /// `jsonb` columns, whatever is around the addresses in them.
    pub json: &'static [&'static str],
    /// `text` columns that are an address.
    pub text: &'static [&'static str],
}

impl Copied {
    /// `jsonb` columns of the row that holds the upload as `prefix` and its ID.
    pub const fn json(table: &'static str, prefix: &'static str, columns: &'static [&'static str]) -> Self {
        Self { table, rows: Rows::HeldAs(prefix), json: columns, text: &[] }
    }

    /// The row's columns that are an address, beside those in `json`.
    pub const fn and_text(self, columns: &'static [&'static str]) -> Self {
        Self { text: columns, ..self }
    }
}

/// What the domains registered. Cheap to clone.
#[derive(Clone, Default)]
pub struct Copies(Arc<RwLock<Vec<Copied>>>);

impl Copies {
    pub fn register(&self, copied: &[Copied]) {
        let mut all = self.0.write();
        for one in copied {
            if !all.contains(one) {
                all.push(*one);
            }
        }
    }

    pub fn all(&self) -> Vec<Copied> {
        self.0.read().clone()
    }
}
