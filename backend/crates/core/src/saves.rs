//! What a person saved, for the domains whose content it is.
//!
//! Everything saved is in one place, the bookmarks of the engagement domain:
//! a domain keeps no saved list of its own, and asks here for what it shows of
//! its content (whether this one is saved, the saved ones to play one after the
//! other) or takes from it (what a person likes to watch).
//!
//! The engagement domain plugs itself in. Without it (a tool or a test that
//! runs one domain alone) nobody saved anything.
use std::{
    collections::{HashMap, HashSet},
    sync::{Arc, OnceLock},
};

use async_trait::async_trait;
use tokuly_proto::common::{PageInfo, SubjectType};
use uuid::Uuid;

use crate::{error::AppResult, page::Page, time::Time};

/// Which of the lists everybody has.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Shelf {
    /// Everything they saved (保存したもの).
    Saved,
    /// お気に入り.
    Favorites,
}

/// A saved subject and when it was saved: the keyset of a list of them.
pub type SavedAt = (Time, Uuid);

/// Whoever keeps what is saved.
#[async_trait]
pub trait Bookmarks: Send + Sync {
    /// Those of `ids` that `user_id` has on `shelf`.
    async fn saved_among(
        &self,
        user_id: Uuid,
        shelf: Shelf,
        kind: SubjectType,
        ids: &[Uuid],
    ) -> AppResult<HashSet<Uuid>>;

    /// What `user_id` has on `shelf`, the latest saved first, after `before`.
    async fn saved_by(
        &self,
        user_id: Uuid,
        shelf: Shelf,
        kind: SubjectType,
        before: Option<SavedAt>,
        limit: i64,
    ) -> AppResult<Vec<SavedAt>>;

    /// Those of `users` who saved one of `ids` after `since`.
    async fn savers_among(
        &self,
        users: &[Uuid],
        kind: SubjectType,
        ids: &[Uuid],
        since: Time,
    ) -> AppResult<HashSet<Uuid>>;

    /// How many collections `viewer` can open hold the subject: those shown to
    /// everybody, and their own. Everything they saved is not one of them.
    async fn collections_with(&self, viewer: Uuid, kind: SubjectType, id: Uuid) -> AppResult<i64>;
}

/// See the module.
#[derive(Default)]
pub struct Saves {
    bookmarks: OnceLock<Arc<dyn Bookmarks>>,
}

/// Saved subjects looked at in one go when a page is filled.
const STEP: i64 = 100;

impl Saves {
    pub fn plug_in(&self, bookmarks: Arc<dyn Bookmarks>) {
        if self.bookmarks.set(bookmarks).is_err() {
            tracing::warn!("bookmarks were plugged in twice; keeping the first");
        }
    }

    /// Those of `ids` that `user_id` (`None`: a visitor, who has none) has on `shelf`.
    pub async fn among(
        &self,
        user_id: Option<Uuid>,
        shelf: Shelf,
        kind: SubjectType,
        ids: &[Uuid],
    ) -> AppResult<HashSet<Uuid>> {
        match (self.bookmarks.get(), user_id) {
            (Some(bookmarks), Some(user_id)) if !ids.is_empty() => {
                bookmarks.saved_among(user_id, shelf, kind, ids).await
            }
            _ => Ok(HashSet::new()),
        }
    }

    /// The latest `limit` things `user_id` saved, whoever may see them.
    pub async fn latest(&self, user_id: Uuid, kind: SubjectType, limit: i64) -> AppResult<Vec<SavedAt>> {
        match self.bookmarks.get() {
            Some(bookmarks) => bookmarks.saved_by(user_id, Shelf::Saved, kind, None, limit).await,
            None => Ok(Vec::new()),
        }
    }

    /// One page of what `user_id` has on `shelf`, the latest saved first.
    /// `open` answers for the content: it gets IDs and returns the ones the
    /// person may see now. The others are passed over, so a page is full as
    /// long as there is something to fill it with.
    pub async fn page<T, Opened>(
        &self,
        user_id: Uuid,
        shelf: Shelf,
        kind: SubjectType,
        page: &Page,
        open: impl Fn(Vec<Uuid>) -> Opened,
    ) -> AppResult<(Vec<T>, PageInfo)>
    where
        Opened: Future<Output = AppResult<HashMap<Uuid, T>>>,
    {
        let mut before: Option<SavedAt> = page.decode()?;
        let Some(bookmarks) = self.bookmarks.get() else { return Ok((Vec::new(), PageInfo::default())) };
        let step = page.fetch().max(STEP);
        let mut found: Vec<(SavedAt, T)> = Vec::new();
        while (found.len() as i64) < page.fetch() {
            let saved = bookmarks.saved_by(user_id, shelf, kind, before, step).await?;
            before = saved.last().copied();
            let mut opened = open(saved.iter().map(|(_, id)| *id).collect()).await?;
            found.extend(saved.iter().filter_map(|at| Some((*at, opened.remove(&at.1)?))));
            if (saved.len() as i64) < step {
                break;
            }
        }
        let info = page.finish(&mut found, |(at, _)| *at);
        Ok((found.into_iter().map(|(_, thing)| thing).collect(), info))
    }

    /// Those of `users` who saved one of `ids` after `since`.
    pub async fn savers_among(
        &self,
        users: &[Uuid],
        kind: SubjectType,
        ids: &[Uuid],
        since: Time,
    ) -> AppResult<HashSet<Uuid>> {
        match self.bookmarks.get() {
            Some(bookmarks) if !users.is_empty() && !ids.is_empty() => {
                bookmarks.savers_among(users, kind, ids, since).await
            }
            _ => Ok(HashSet::new()),
        }
    }

    /// How many collections `viewer` can open hold the subject.
    pub async fn collections_with(&self, viewer: Uuid, kind: SubjectType, id: Uuid) -> AppResult<i64> {
        match self.bookmarks.get() {
            Some(bookmarks) => bookmarks.collections_with(viewer, kind, id).await,
            None => Ok(0),
        }
    }
}

#[cfg(test)]
mod tests {
    use chrono::DateTime;

    use super::*;

    /// 250 saved things; the ID says how many seconds after the epoch each was saved.
    struct Counted;

    fn at(second: i64) -> SavedAt {
        (DateTime::from_timestamp(second, 0).unwrap(), Uuid::from_u128(second as u128))
    }

    #[async_trait]
    impl Bookmarks for Counted {
        async fn saved_among(&self, _: Uuid, _: Shelf, _: SubjectType, ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
            Ok(ids.iter().copied().collect())
        }

        async fn saved_by(
            &self,
            _: Uuid,
            _: Shelf,
            _: SubjectType,
            before: Option<SavedAt>,
            limit: i64,
        ) -> AppResult<Vec<SavedAt>> {
            let all = (0..250).rev().map(at).filter(|saved| before.is_none_or(|before| *saved < before));
            Ok(all.take(limit as usize).collect())
        }

        async fn savers_among(&self, _: &[Uuid], _: SubjectType, _: &[Uuid], _: Time) -> AppResult<HashSet<Uuid>> {
            Ok(HashSet::new())
        }

        async fn collections_with(&self, _: Uuid, _: SubjectType, _: Uuid) -> AppResult<i64> {
            Ok(0)
        }
    }

    #[tokio::test]
    async fn a_page_passes_over_what_is_closed_and_the_next_goes_on_after_it() {
        let saves = Saves::default();
        saves.plug_in(Arc::new(Counted));
        // Only every fiftieth is open: four are found beyond the first step.
        let open = |ids: Vec<Uuid>| async move {
            Ok(ids.into_iter().filter(|id| id.as_u128() % 50 == 0).map(|id| (id, id.as_u128())).collect())
        };
        let kind = SubjectType::SUBJECT_TYPE_SHORT;
        let page = async |limit: i32, cursor: &str| {
            saves.page(Uuid::nil(), Shelf::Saved, kind, &Page::new(limit, cursor, 30, 100), open).await.unwrap()
        };
        let (first, info) = page(3, "").await;
        assert_eq!((first, info.has_more), (vec![200, 150, 100], true));
        let (rest, info) = page(3, &info.next_cursor).await;
        assert_eq!((rest, info.has_more), (vec![50, 0], false));
    }

    #[tokio::test]
    async fn without_the_bookmarks_nobody_saved_anything() {
        let (saves, user, kind) = (Saves::default(), Uuid::now_v7(), SubjectType::SUBJECT_TYPE_PLACE);
        assert!(saves.among(Some(user), Shelf::Favorites, kind, &[user]).await.unwrap().is_empty());
        assert!(saves.latest(user, kind, 5).await.unwrap().is_empty());
        assert_eq!(saves.collections_with(user, kind, user).await.unwrap(), 0);
    }
}
