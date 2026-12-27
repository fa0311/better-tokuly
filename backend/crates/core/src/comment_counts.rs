//! How many comments a subject has for one reader.
//!
//! A domain that shows how many comments its content has keeps a copy of the
//! number (`SubjectResolver::counter_changed`), which counts what is in public
//! view. The list of comments leaves out whoever is in a block with its reader
//! and has their own that nobody else sees, so the number beside it does too
//! (`docs/develop/backend/cross-domain.md`, "Content only some may see"):
//!
//! ```text
//! let comments = core.comment_counts.apart(viewer, SUBJECT_TYPE_VIDEO, &ids).await?;
//! comment_count: comments.of(row.id, row.comment_count),
//! ```
//!
//! The engagement domain, which has the comments, plugs itself in. Without it
//! (a tool or a test that runs one domain alone) every number is as stored.
use std::{
    collections::HashMap,
    sync::{Arc, OnceLock},
};

use async_trait::async_trait;
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::error::AppResult;

/// Whoever knows the comments.
#[async_trait]
pub trait Comments: Send + Sync {
    /// How far the number of comments of these subjects is for `reader` from
    /// the one in public view. Those not in it are the same. One statement for
    /// any number of subjects.
    async fn apart(&self, reader: Uuid, kind: SubjectType, ids: &[Uuid]) -> AppResult<HashMap<Uuid, i64>>;
}

/// See the module.
#[derive(Default)]
pub struct CommentCounts {
    comments: OnceLock<Arc<dyn Comments>>,
}

impl CommentCounts {
    pub fn plug_in(&self, comments: Arc<dyn Comments>) {
        if self.comments.set(comments).is_err() {
            tracing::warn!("comments were plugged in twice; keeping the first");
        }
    }

    /// How far the numbers of `reader` (`None`: a visitor, who has everybody's) are from the stored ones.
    pub async fn apart(&self, reader: Option<Uuid>, kind: SubjectType, ids: &[Uuid]) -> AppResult<CommentsApart> {
        Ok(CommentsApart(match (self.comments.get(), reader) {
            (Some(comments), Some(reader)) if !ids.is_empty() => comments.apart(reader, kind, ids).await?,
            _ => HashMap::new(),
        }))
    }
}

/// What [`CommentCounts::apart`] found.
#[derive(Debug, Clone, Default)]
pub struct CommentsApart(HashMap<Uuid, i64>);

impl CommentsApart {
    /// The reader's number of comments of a subject that has `stored` in public view.
    pub fn of<N: Copy + Into<i64> + TryFrom<i64>>(&self, id: Uuid, stored: N) -> N {
        match self.0.get(&id) {
            Some(apart) => N::try_from((stored.into() + apart).max(0)).unwrap_or(stored),
            None => stored,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_readers_number_never_goes_below_none() {
        let (fewer, more, same) = (Uuid::now_v7(), Uuid::now_v7(), Uuid::now_v7());
        let apart = CommentsApart(HashMap::from([(fewer, -3), (more, 2)]));
        assert_eq!((apart.of(fewer, 2_i32), apart.of(fewer, 5_i64)), (0, 2));
        assert_eq!((apart.of(more, 2_i64), apart.of(same, 7_i32)), (4, 7));
    }
}
