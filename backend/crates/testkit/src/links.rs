//! What links name, for tests of the lines other domains write.
use std::collections::HashMap;

use async_trait::async_trait;
use tokuly_core::{
    AppResult,
    link_names::{LinkName, LinkNamer},
    subject::SubjectState,
};
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::TestApp;

/// Stands in for the engagement domain: "/notes/1" is a note that only
/// `reader` may see.
pub struct OneNote {
    pub reader: Uuid,
}

#[async_trait]
impl LinkNamer for OneNote {
    async fn names(&self, viewer: Option<Uuid>, urls: Vec<String>) -> AppResult<Vec<Option<LinkName>>> {
        let note =
            || LinkName::Thing { kind: SubjectType::SUBJECT_TYPE_NOTE, title: "はじめてのノート".to_owned() };
        let seen = viewer == Some(self.reader);
        Ok(urls
            .iter()
            .map(|url| url.ends_with("/notes/1").then(|| if seen { note() } else { LinkName::Unavailable }))
            .collect())
    }
}

impl TestApp {
    /// The titles on the cards of `references` for `viewer`, by reference.
    /// Asserts that the answer for all at once is the one each gets alone:
    /// `SubjectResolver::cards` against `resolve` and `state`.
    pub async fn card_titles(
        &self,
        kind: SubjectType,
        references: &[&str],
        viewer: Option<Uuid>,
    ) -> HashMap<String, String> {
        let subjects = &self.core.subjects;
        let asked: Vec<String> = references.iter().map(|&reference| reference.to_owned()).collect();
        let cards = subjects.cards(kind, &asked, viewer).await.unwrap();
        for reference in references {
            let alone = match subjects.resolve(kind, reference, viewer).await {
                Ok(info) => Some((info.id, subjects.state(kind, info.id, viewer).await.unwrap())),
                Err(error) => {
                    assert!(error.is_absent(), "{error}");
                    None
                }
            };
            let alone = alone.filter(|(_, state)| *state != SubjectState::Removed);
            let together = cards.get(*reference).map(|(info, state)| (info.id, *state));
            assert_eq!(together, alone, "{kind:?} {reference} for {viewer:?}");
        }
        cards.into_iter().map(|(reference, (info, _))| (reference, info.title)).collect()
    }
}
