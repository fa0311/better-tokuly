//! Hashtags as somebody finds them in search.
//!
//! A hashtag has one search document for all readers, and its number is that of
//! a visitor's page. Who sees more (posts for adults only,
//! [`crate::adults_only`]) or less (a block) gets another number, and a hashtag
//! of which nothing is there for them is not found. Only the domain whose posts
//! carry the hashtag can say; so search asks it each time, and the domain
//! answers with the numbers of its own pages.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use parking_lot::RwLock;
use uuid::Uuid;

use crate::error::AppResult;

/// Fields of the `extra` of a search document.
pub type Extra = serde_json::Map<String, serde_json::Value>;

/// A domain that has hashtags with search documents.
#[async_trait]
pub trait HashtagSource: Send + Sync + 'static {
    /// Of `ids`, the domain's hashtags of which something is there for `viewer`
    /// (`None`: a visitor), each with the fields of its document that hold
    /// their number, as the hashtag's page has it for them.
    async fn shown_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Extra>>;
}

/// Where the domains with hashtags register.
#[derive(Default)]
pub struct Hashtags(RwLock<Vec<Arc<dyn HashtagSource>>>);

impl Hashtags {
    pub fn register(&self, source: Arc<dyn HashtagSource>) {
        self.0.write().push(source);
    }

    /// Of `ids`, the hashtags that are there for `viewer` right now, with what
    /// their document says to them. `None`: this process serves no domain that
    /// has hashtags, so there is nobody to ask.
    pub async fn shown_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Option<HashMap<Uuid, Extra>>> {
        // The guard must not live across the await.
        let sources = self.0.read().clone();
        if sources.is_empty() {
            return Ok(None);
        }
        let mut shown = HashMap::new();
        if !ids.is_empty() {
            for source in sources {
                shown.extend(source.shown_now(ids, viewer).await?);
            }
        }
        Ok(Some(shown))
    }
}
