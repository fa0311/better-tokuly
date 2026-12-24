//! A thing behind a content warning, for tests of what shows a copy of its words.
use std::{collections::HashMap, sync::Mutex};

use async_trait::async_trait;
use tokuly_core::{
    AppResult,
    outbound::Localized,
    subject::{SubjectInfo, SubjectResolver},
};
use uuid::Uuid;

/// Stands in for a domain whose authors put warnings over what they wrote: the
/// things in it, each with the line of its warning.
#[derive(Default)]
pub struct Warned {
    warnings: Mutex<HashMap<Uuid, String>>,
}

impl Warned {
    /// The author of `id` puts a warning over it, or changes its line.
    pub fn put(&self, id: Uuid, line: &str) {
        self.warnings.lock().unwrap().insert(id, line.to_owned());
    }
}

#[async_trait]
impl SubjectResolver for Warned {
    async fn resolve(&self, _id: &str, _viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        Ok(None)
    }

    async fn behind_warning(&self, ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Localized>> {
        let warnings = self.warnings.lock().unwrap();
        Ok(ids.iter().filter_map(|id| Some((*id, Localized::same(warnings.get(id)?.clone())))).collect())
    }
}
