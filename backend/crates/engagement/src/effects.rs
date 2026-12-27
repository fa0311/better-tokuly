//! What a committed change still owes the outside world.
//!
//! Code that changes comments, reactions or bookmarks inside a transaction
//! records the consequences in an [`Effects`] value instead of acting on
//! them: the owning domain's counter callbacks, realtime pushes, the owner's
//! review-queue badge. [`Engagement::apply`] carries them out once the
//! transaction has committed — never before, so nobody is told about a
//! change that was rolled back, and never inside it, so a slow subscriber
//! cannot hold locks.
use std::collections::{HashMap, HashSet};

use tokuly_core::{prelude::*, realtime::MAX_EXCEPT};
use tokuly_proto::engagement::{
    Comment, CommentAdded, CommentPinned, CommentRemoved, CommentUpdated, EngagementEvent, ReviewQueueChanged,
    engagement_event::Event,
};

use crate::{Engagement, comments, comments::counts::Repliers, stats::Counter, subjects::SubjectKey};

/// A realtime event about a comment, as far as it is known inside the
/// transaction. Events carrying the comment itself are filled in from the
/// committed row.
#[derive(Debug, Clone, PartialEq)]
pub(crate) enum Push {
    /// The comment entered public view, with the replies of `under`.
    Added {
        key: SubjectKey,
        comment_id: Uuid,
        under: Repliers,
    },
    /// A comment in public view changed.
    Updated {
        key: SubjectKey,
        comment_id: Uuid,
        /// Who wrote the reply that came or went under it, when that is the change.
        under: Repliers,
    },
    /// The replies of a comment changed for `person` alone. Nobody else is
    /// told that there was something.
    Outdated {
        key: SubjectKey,
        comment_id: Uuid,
        person: Uuid,
    },
    /// The comment left public view, with `removed_count` comments in all.
    Removed {
        key: SubjectKey,
        comment_id: Uuid,
        parent_id: Option<Uuid>,
        removed_count: i32,
        /// Who wrote it, and what it answers.
        authors: Vec<Uuid>,
    },
    Pinned {
        key: SubjectKey,
        comment_id: Uuid,
        author: Uuid,
        pinned: bool,
    },
}

/// Whose comments and reactions moved the counters of a subject: those whose
/// lists leave them out never counted them.
#[derive(Debug, Default, Clone, PartialEq)]
pub(crate) struct MovedBy {
    pub people: HashSet<Uuid>,
    /// Somebody the change cannot name: everybody reads again.
    pub anyone: bool,
}

/// A comment as everybody gets it pushed.
struct Shown {
    parent_id: String,
    comment: Comment,
    /// `None`: more people than a push can tell apart. Everybody fetches the
    /// comment then, and those it is not there for are refused.
    audience: Option<Audience>,
}

struct Audience {
    /// Not there for them: they hear nothing.
    without: HashSet<Uuid>,
    /// They fetch it, because what they get differs.
    asking: HashSet<Uuid>,
}

fn event_of(key: SubjectKey, event: Event) -> EngagementEvent {
    EngagementEvent { subject: key.to_ref().into(), event: Some(event), ..Default::default() }
}

fn comment_updated(comment_id: Uuid, parent_id: String, comment: Option<Comment>) -> Event {
    CommentUpdated { comment_id: comment_id.to_string(), parent_id, comment: comment.into(), ..Default::default() }
        .into()
}

#[derive(Debug, Default)]
pub(crate) struct Effects {
    counters: Vec<(SubjectKey, Counter, i64)>,
    moved_by: HashMap<SubjectKey, MovedBy>,
    outdated_for: HashMap<SubjectKey, HashSet<Uuid>>,
    /// The account behind it is erased, and who was in a block with it may be forgotten already.
    by_an_erased_account: bool,
    pushes: Vec<Push>,
    review_queues: Vec<Uuid>,
}

impl Effects {
    pub(crate) fn of_an_erased_account() -> Self {
        Self { by_an_erased_account: true, ..Default::default() }
    }

    /// Whose doing it was that counters of `key` moved.
    pub(crate) fn moved_by(&mut self, key: SubjectKey, people: impl IntoIterator<Item = Uuid>) {
        self.moved_by.entry(key).or_default().people.extend(people);
    }

    pub(crate) fn moved_by_anyone(&mut self, key: SubjectKey) {
        self.moved_by.entry(key).or_default().anyone = true;
    }

    /// The numbers of `key` changed for `person` otherwise than for everybody.
    pub(crate) fn outdated_for(&mut self, key: SubjectKey, person: Uuid) {
        self.outdated_for.entry(key).or_default().insert(person);
    }

    /// A counter of `key` moved by `delta` in this transaction.
    pub(crate) fn count(&mut self, key: SubjectKey, counter: Counter, delta: i64) {
        match self.counters.iter_mut().find(|(k, c, _)| *k == key && *c == counter) {
            Some((_, _, total)) => *total += delta,
            None => self.counters.push((key, counter, delta)),
        }
    }

    pub(crate) fn push(&mut self, push: Push) {
        self.pushes.push(push);
    }

    /// The number of comments waiting for `owner_id`'s review may have changed.
    pub(crate) fn review_queue(&mut self, owner_id: Uuid) {
        if !owner_id.is_nil() && !self.review_queues.contains(&owner_id) {
            self.review_queues.push(owner_id);
        }
    }

    #[cfg(test)]
    pub(crate) fn counted(&self, key: SubjectKey, counter: Counter) -> i64 {
        self.counters.iter().filter(|(k, c, _)| *k == key && *c == counter).map(|(_, _, delta)| delta).sum()
    }
}

impl Engagement {
    /// Carries out the effects of a committed transaction. Nothing here can
    /// fail the request: what could not be delivered is logged.
    pub(crate) async fn apply(&self, mut effects: Effects) {
        let mut dirty: Vec<SubjectKey> = Vec::new();
        for (key, counter, delta) in effects.counters {
            self.counter_changed(key, counter, delta).await;
            if !dirty.contains(&key) {
                dirty.push(key);
            }
        }
        for push in effects.pushes {
            if let Err(error) = self.push_comment_event(push).await {
                tracing::warn!(%error, "comment event was not pushed");
            }
        }
        for (key, people) in effects.outdated_for {
            self.counters_outdated(key, &people.into_iter().collect::<Vec<_>>()).await;
        }
        for key in dirty {
            let mut moved_by = effects.moved_by.remove(&key).unwrap_or_default();
            moved_by.anyone |= effects.by_an_erased_account;
            self.counters_dirty(key, moved_by).await;
        }
        for owner_id in effects.review_queues {
            if let Err(error) = self.push_review_queue(owner_id).await {
                tracing::warn!(%error, "review queue count was not pushed");
            }
        }
    }

    async fn push_comment_event(&self, push: Push) -> AppResult<()> {
        match push {
            Push::Added { key, comment_id, under } => {
                let Some(shown) = self.public_comment(comment_id, &under).await? else { return Ok(()) };
                let event = |comment: Option<Comment>| {
                    CommentAdded {
                        comment_id: comment_id.to_string(),
                        parent_id: shown.parent_id.clone(),
                        comment: comment.into(),
                        ..Default::default()
                    }
                    .into()
                };
                self.push_comment(key, &shown, event).await;
            }
            Push::Updated { key, comment_id, under } => {
                let Some(shown) = self.public_comment(comment_id, &under).await? else { return Ok(()) };
                let event = |comment: Option<Comment>| comment_updated(comment_id, shown.parent_id.clone(), comment);
                self.push_comment(key, &shown, event).await;
            }
            Push::Outdated { key, comment_id, person } => {
                let event = event_of(key, comment_updated(comment_id, String::new(), None));
                self.core.rt.notify_topic_only(&key.topic(), &event, &[person]).await;
            }
            Push::Removed { key, comment_id, parent_id, removed_count, authors } => {
                let event = CommentRemoved {
                    comment_id: comment_id.to_string(),
                    parent_id: parent_id.map(|id| id.to_string()).unwrap_or_default(),
                    removed_count,
                    ..Default::default()
                };
                self.push_apart_from(key, authors.into_iter().collect(), event.into()).await?;
            }
            Push::Pinned { key, comment_id, author, pinned } => {
                let event = CommentPinned { comment_id: comment_id.to_string(), pinned, ..Default::default() };
                self.push_apart_from(key, [author].into(), event.into()).await?;
            }
        }
        Ok(())
    }

    /// An event that says no more than which comment it is about, to everybody
    /// but those in a block with `authors`, for whom it was never there. More
    /// of them than a push can leave out are told as well: an ID says nothing
    /// to a client that does not list it.
    async fn push_apart_from(&self, key: SubjectKey, authors: HashSet<Uuid>, event: Event) -> AppResult<()> {
        let apart = self.apart_from(authors, false).await?.unwrap_or_default();
        self.core.rt.notify_topic_except(&key.topic(), &event_of(key, event), &apart).await;
        Ok(())
    }

    /// Sends a comment to those who may have it as everybody does, and only
    /// that there is something to fetch to those who get it another way.
    async fn push_comment(&self, key: SubjectKey, shown: &Shown, event: impl Fn(Option<Comment>) -> Event) {
        let topic = key.topic();
        match &shown.audience {
            Some(Audience { without, asking }) => {
                let others: Vec<Uuid> = without.union(asking).copied().collect();
                let asking: Vec<Uuid> = asking.difference(without).copied().collect();
                let full = event_of(key, event(Some(shown.comment.clone())));
                self.core.rt.notify_topic_except(&topic, &full, &others).await;
                self.core.rt.notify_topic_only(&topic, &event_of(key, event(None)), &asking).await;
            }
            None => self.core.rt.notify_topic(&topic, &event_of(key, event(None))).await,
        }
    }

    /// The comment as the public sees it now, for an event, and whom it goes
    /// to; `None` when it is not (or no longer) in public view. Whoever is in a
    /// block with one of `under`, who wrote the replies the push tells of, has
    /// another number of them; so has who wrote one that only they see.
    async fn public_comment(&self, comment_id: Uuid, under: &Repliers) -> AppResult<Option<Shown>> {
        let Some(row) = comments::find(&self.core.db, comment_id).await? else { return Ok(None) };
        let parent = match row.parent_id {
            Some(parent_id) => comments::find(&self.core.db, parent_id).await?,
            None => None,
        };
        if !row.in_public_view(parent.as_ref()) {
            return Ok(None);
        }
        let Some(comment) = self.render_comments(std::slice::from_ref(&row), None, &Default::default()).await?.pop()
        else {
            return Ok(None);
        };
        let authors = std::iter::once(row.author_id).chain(parent.map(|parent| parent.author_id)).collect();
        // Whom it names is not named to those in a block with them.
        let answered = comment.reply_to.as_option().and_then(|author| author.user.as_option());
        let named = comment.mentions.iter().chain(answered).filter_map(|user| Uuid::parse_str(&user.id).ok());
        let differently = under.published.iter().copied().chain(named).collect();
        let without = self.apart_from(authors, false).await?;
        let asking = self.apart_from(differently, false).await?;
        let audience = without.zip(asking).filter(|_| !under.too_many).and_then(|(without, asking)| {
            let asking = asking.into_iter().chain(under.unseen.iter().copied()).collect();
            let audience = Audience { without: without.into_iter().collect(), asking };
            (audience.without.union(&audience.asking).count() <= MAX_EXCEPT).then_some(audience)
        });
        Ok(Some(Shown { parent_id: row.parent_id.map(|id| id.to_string()).unwrap_or_default(), comment, audience }))
    }

    async fn push_review_queue(&self, owner_id: Uuid) -> AppResult<()> {
        let held_count = comments::held_count(&self.core.db, owner_id).await?;
        let event = EngagementEvent {
            event: Some(ReviewQueueChanged { held_count, ..Default::default() }.into()),
            ..Default::default()
        };
        self.core.rt.notify_user(owner_id, &event).await;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use tokuly_proto::common::SubjectType;

    use super::*;

    #[test]
    fn counter_deltas_of_one_subject_add_up() {
        let (a, b) = (
            SubjectKey::new(SubjectType::SUBJECT_TYPE_VIDEO, Uuid::now_v7()),
            SubjectKey::new(SubjectType::SUBJECT_TYPE_NOTE, Uuid::now_v7()),
        );
        let mut effects = Effects::default();
        effects.count(a, Counter::Comment, 3);
        effects.count(a, Counter::Comment, -1);
        effects.count(a, Counter::Like, 1);
        effects.count(b, Counter::Comment, 1);
        assert_eq!(effects.counted(a, Counter::Comment), 2);
        assert_eq!(effects.counted(a, Counter::Like), 1);
        assert_eq!(effects.counted(b, Counter::Comment), 1);
        assert_eq!(effects.counters.len(), 3);
    }

    #[test]
    fn each_owner_is_told_once_and_nobody_owns_nothing() {
        let owner = Uuid::now_v7();
        let mut effects = Effects::default();
        effects.review_queue(owner);
        effects.review_queue(owner);
        effects.review_queue(Uuid::nil());
        assert_eq!(effects.review_queues, [owner]);
    }
}
