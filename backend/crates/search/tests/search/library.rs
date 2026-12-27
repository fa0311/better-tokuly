//! Stands in for the domains whose documents the tests publish: whatever was
//! published is there for everyone, with the owner its document names, until a
//! test keeps it from somebody. Accounts are asked of the reach policy, as the
//! real answer for them is.
use std::{
    collections::{HashMap, HashSet},
    sync::{Arc, Mutex},
};

use tokuly_core::{
    hashtags::{Extra, HashtagSource},
    outbound::{Localized, SearchDoc},
    prelude::*,
    subject::{Numbers, Seen, SubjectInfo, SubjectResolver},
};
use tokuly_proto::common::SubjectType;
use tokuly_search::kinds::{self, KINDS};
use tokuly_social::reach;

#[derive(Default)]
pub struct Library {
    /// Everything published, with its owner (nil: nobody's).
    owners: Mutex<HashMap<Uuid, Uuid>>,
    kept_from_all: Mutex<HashSet<Uuid>>,
    kept_from: Mutex<HashSet<(Uuid, Uuid)>>,
    pictures: Mutex<HashMap<Uuid, String>>,
    numbers: Mutex<HashMap<Uuid, Numbers>>,
    /// The content warnings over what is published.
    pub warnings: tokuly_testkit::Warned,
    /// How often a domain was asked what is there.
    pub asked: std::sync::atomic::AtomicUsize,
}

impl Library {
    /// Answers for every kind of document in `core`.
    pub fn open(core: &Core) -> Arc<Self> {
        let library = Arc::new(Self::default());
        for subject_type in KINDS.iter().filter_map(|kind| kinds::subject_type(kind.name)) {
            let shelf = Shelf { core: core.clone(), library: library.clone(), subject_type };
            core.subjects.register(subject_type, Arc::new(shelf));
        }
        core.hashtags.register(library.clone());
        library
    }

    pub fn add(&self, doc: &SearchDoc) {
        self.owners.lock().unwrap().insert(doc.id, doc.owner_id.unwrap_or_default());
    }

    /// Nobody but its owner is shown it from now on; no document changes.
    pub fn close(&self, id: Uuid) {
        self.kept_from_all.lock().unwrap().insert(id);
    }

    pub fn keep_from(&self, id: Uuid, viewer: Uuid) {
        self.kept_from.lock().unwrap().insert((id, viewer));
    }

    pub fn picture(&self, id: Uuid, url: &str) {
        self.pictures.lock().unwrap().insert(id, url.to_owned());
    }

    pub fn number(&self, id: Uuid, name: &str, number: i32) {
        self.numbers.lock().unwrap().insert(id, Numbers::from_iter([(name.to_owned(), number.into())]));
    }

    fn there(&self, ids: &[Uuid], viewer: Option<Uuid>) -> Seen {
        self.asked.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        let owners = self.owners.lock().unwrap();
        let (closed, kept) = (self.kept_from_all.lock().unwrap(), self.kept_from.lock().unwrap());
        ids.iter()
            .filter_map(|id| Some((*id, *owners.get(id)?)))
            .filter(|(id, owner)| {
                viewer == Some(*owner)
                    || !closed.contains(id) && !viewer.is_some_and(|viewer| kept.contains(&(*id, viewer)))
            })
            .collect()
    }
}

#[async_trait::async_trait]
impl HashtagSource for Library {
    async fn shown_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Extra>> {
        Ok(self.there(ids, viewer).into_keys().map(|id| (id, Extra::new())).collect())
    }
}

struct Shelf {
    core: Core,
    library: Arc<Library>,
    subject_type: SubjectType,
}

#[async_trait::async_trait]
impl SubjectResolver for Shelf {
    async fn resolve(&self, _id: &str, _viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        unreachable!("search asks about a page at once")
    }

    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        if self.subject_type == SubjectType::SUBJECT_TYPE_USER {
            let found = reach::may_many(&self.core, viewer, ids, reach::Action::Find).await?;
            return Ok(found.into_iter().map(|id| (id, id)).collect());
        }
        Ok(self.library.there(ids, viewer))
    }

    async fn pictures_now(&self, ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, String>> {
        let pictures = self.library.pictures.lock().unwrap();
        Ok(ids.iter().filter_map(|id| Some((*id, pictures.get(id)?.clone()))).collect())
    }

    async fn numbers_now(&self, ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Numbers>> {
        let numbers = self.library.numbers.lock().unwrap();
        Ok(ids.iter().filter_map(|id| Some((*id, numbers.get(id)?.clone()))).collect())
    }

    async fn behind_warning(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Localized>> {
        self.library.warnings.behind_warning(ids, viewer).await
    }
}
