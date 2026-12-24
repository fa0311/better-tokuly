//! Taking happenings off the maps of those who may not have them any more.
//!
//! Nothing here decides who may have what: a change says which `Where`s it
//! may concern ([`Feed::handle_withdrawal`]), and for each friend whose map is
//! open the list's own reading is done again ([`Feed::recheck`]). Who may not
//! have one is told that it is gone, and not why; a map without it ignores
//! that. What changes between two people (a friendship's end, a ban) takes the
//! person's pin off the map as well and is told by the geo domain.
use std::collections::HashSet;

use buffa::Enumeration as _;
use futures::{StreamExt as _, TryStreamExt as _, stream};
use serde::{Deserialize, Serialize};
use tokuly_core::{
    events::Event,
    outbound::{SUBJECT_RESTRICTED_TOPIC, SubjectDeleted},
    prelude::*,
    presence,
};
use tokuly_geo::wheres::{WHERE_WITHDRAWN, WhereWithdrawn};
use tokuly_identity::maintenance::{BirthdateGiven, UserRef};
use tokuly_proto::common::SubjectType;
use tokuly_social::{
    events::{
        BlockChanged, CIRCLE_DELETED, CIRCLE_MEMBERS_CHANGED, CircleDeleted, CircleMembersChanged, FOLLOW_REMOVED,
        FollowRemoved, USER_BLOCKED,
    },
    graph,
};

use crate::{Feed, activity::AUDIENCE_FRIENDS, withdrawals};

pub const BIRTHDATE_GIVEN: &str = "identity.user.birthdate_given";
pub const ANSWER_PUBLISHED: &str = "ask.answer.published";
pub const VIDEO_OWNER_SUSPENDED: &str = "video.owner.suspended";
pub const LIVE_OWNER_SUSPENDED: &str = "live.owner.suspended";
pub const MOMENT_DELETED: &str = "moments.moment.deleted";
pub const VLOG_EXPIRED: &str = "moments.vlog.expired";
pub const VLOGS_HIDDEN: &str = "moments.vlogs.hidden";
/// Emitted and followed here: someone hides a kind of entry from others.
pub const KIND_HIDDEN: &str = "feed.activity.kind_hidden";

/// Topics after which something may leave maps, besides those of
/// [`withdrawals::RULES`]. (Some are followed for other reasons too.)
pub const TOPICS: &[&str] = &[
    WHERE_WITHDRAWN,
    KIND_HIDDEN,
    ANSWER_PUBLISHED,
    SUBJECT_RESTRICTED_TOPIC,
    VIDEO_OWNER_SUSPENDED,
    LIVE_OWNER_SUSPENDED,
    USER_BLOCKED,
    BIRTHDATE_GIVEN,
    FOLLOW_REMOVED,
    CIRCLE_MEMBERS_CHANGED,
    CIRCLE_DELETED,
    MOMENT_DELETED,
    VLOG_EXPIRED,
    VLOGS_HIDDEN,
];

/// People looked at at the same time.
const AT_ONCE: usize = 8;

/// Payload of [`KIND_HIDDEN`]: only a hint, the preferences are read again.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KindHidden {
    pub user_id: Uuid,
}

/// `ask.answer.published`, mirrored from the ask domain (not a dependency):
/// an answer got the audience it has now.
#[derive(Debug, Clone, Serialize, Deserialize)]
struct AnswerPublished {
    question_id: Uuid,
}

/// `moments.moment.posted` and `.deleted`, mirrored from the moments domain.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct MomentEvent {
    pub moment_id: Uuid,
    pub owner_id: Uuid,
}

/// `moments.vlog.posted` and `.expired`, mirrored from the moments domain.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct VlogEvent {
    pub vlog_id: Uuid,
    pub owner_id: Uuid,
}

/// `moments.vlogs.hidden`, mirrored from the moments domain.
#[derive(Debug, Clone, Serialize, Deserialize)]
struct VlogsHidden {
    user_id: Uuid,
    owner_ids: Vec<Uuid>,
}

impl Feed {
    /// Looks again at what `event` may have taken off somebody's map. Asks
    /// for the state as it is now, so it may run twice and in any order.
    pub(crate) async fn handle_withdrawal(&self, event: &Event) -> AppResult<()> {
        use SubjectType::{SUBJECT_TYPE_QUESTION as QUESTION, SUBJECT_TYPE_USER as USER};
        match event.topic.as_str() {
            WHERE_WITHDRAWN => {
                let withdrawn: WhereWithdrawn = event.data()?;
                self.recheck(withdrawn.owner_id, &withdrawn.where_ids, None).await
            }
            KIND_HIDDEN => self.drop_all_of(event.data::<KindHidden>()?.user_id, None).await,
            ANSWER_PUBLISHED => {
                self.recheck_subjects(QUESTION as i32, &[event.data::<AnswerPublished>()?.question_id], None).await
            }
            SUBJECT_RESTRICTED_TOPIC => {
                let restricted: SubjectDeleted = event.data()?;
                self.recheck_changed(restricted.subject_type, restricted.subject_id).await
            }
            // Its own happenings leave with its pin: the geo domain tells that.
            VIDEO_OWNER_SUSPENDED | LIVE_OWNER_SUSPENDED => {
                self.recheck_made_from(USER, event.data::<UserRef>()?.user_id, None).await
            }
            USER_BLOCKED => {
                let blocked: BlockChanged = event.data()?;
                self.recheck_between(blocked.user_id, blocked.blocked_id).await?;
                self.recheck_between(blocked.blocked_id, blocked.user_id).await
            }
            BIRTHDATE_GIVEN => {
                let given: BirthdateGiven = event.data()?;
                if given.replaces.is_some() && given.minor { self.recheck_minor(given.user_id).await } else { Ok(()) }
            }
            // Who a source reaches may hang on who follows its owner, or is
            // in a circle of theirs. (What friends post reaches friends.)
            FOLLOW_REMOVED => {
                let removed: FollowRemoved = event.data()?;
                self.recheck_made_from(USER, removed.followee_id, Some(&[removed.follower_id])).await
            }
            CIRCLE_MEMBERS_CHANGED => {
                let changed: CircleMembersChanged = event.data()?;
                self.recheck_circle(changed.owner_id, &changed.removed).await
            }
            CIRCLE_DELETED => {
                let deleted: CircleDeleted = event.data()?;
                self.recheck_circle(deleted.owner_id, &deleted.member_ids).await
            }
            // The moment itself left with its `Where`. Without one of today
            // its owner's friends' are locked again.
            MOMENT_DELETED => self.recheck_moments_for(event.data::<MomentEvent>()?.owner_id).await,
            VLOG_EXPIRED => {
                let expired: VlogEvent = event.data()?;
                let place = self.place_of(expired.owner_id, SubjectType::SUBJECT_TYPE_VLOG, expired.vlog_id).await?;
                self.recheck(expired.owner_id, place.as_slice(), None).await
            }
            // As with a circle: the owner's things are read again.
            VLOGS_HIDDEN => {
                let hidden: VlogsHidden = event.data()?;
                for owner in hidden.owner_ids {
                    self.drop_all_of(owner, Some(&[hidden.user_id])).await?;
                }
                Ok(())
            }
            _ => {
                let Some(change) = withdrawals::subject_change(event) else { return Ok(()) };
                self.recheck_changed(change.subject_type, change.subject_id).await
            }
        }
    }

    /// Fewer people may see this subject: it is looked at again, and what was
    /// made from it.
    async fn recheck_changed(&self, subject_type: i32, subject_id: Uuid) -> AppResult<()> {
        use SubjectType::{SUBJECT_TYPE_LIVE_STREAM as STREAM, SUBJECT_TYPE_VIDEO as VIDEO};
        self.recheck_subjects(subject_type, &[subject_id], None).await?;
        match SubjectType::from_i32(subject_type) {
            Some(source @ (VIDEO | STREAM)) => self.recheck_made_from(source, subject_id, None).await,
            _ => Ok(()),
        }
    }

    /// Reads again, for `owner` and each friend, what they may have of these
    /// `Where`s now, and tells them of the others. `among`: only these people.
    ///
    /// Only an open app is told: every other one reads its map when it opens.
    pub(crate) async fn recheck(&self, owner: Uuid, where_ids: &[Uuid], among: Option<&[Uuid]>) -> AppResult<()> {
        if where_ids.is_empty() {
            return Ok(());
        }
        let mut viewers = self.friends_among(owner, among).await?;
        if among.is_none_or(|among| among.contains(&owner)) {
            viewers.push(owner);
        }
        let viewers: Vec<Uuid> = presence::online_among(&self.core.cache, &viewers).await?.into_iter().collect();
        if viewers.is_empty() {
            return Ok(());
        }
        let left = self.geo.wheres_left(where_ids).await?;
        let people: Vec<_> =
            viewers.into_iter().map(|viewer| self.recheck_one(owner, viewer, where_ids, &left)).collect();
        stream::iter(people).buffer_unordered(AT_ONCE).try_collect().await
    }

    /// [`Self::recheck`] for one person; `left` of the `Where`s are not deleted.
    async fn recheck_one(&self, owner: Uuid, viewer: Uuid, where_ids: &[Uuid], left: &[Uuid]) -> AppResult<()> {
        let seen = self.still_on_map(viewer, left).await?;
        let gone: Vec<Uuid> = where_ids.iter().copied().filter(|id| !seen.contains(id)).collect();
        self.geo.tell_gone(&[viewer], owner, &gone).await;
        Ok(())
    }

    /// Too much of `owner`'s may have changed to name it: friends' open maps
    /// drop all of theirs and read again. `among`: only these people's.
    async fn drop_all_of(&self, owner: Uuid, among: Option<&[Uuid]>) -> AppResult<()> {
        let viewers = self.friends_among(owner, among).await?;
        self.geo.tell_all_gone(&viewers, owner).await;
        Ok(())
    }

    async fn friends_among(&self, owner: Uuid, among: Option<&[Uuid]>) -> AppResult<Vec<Uuid>> {
        let mut friends = graph::friend_ids(&self.core, owner).await?;
        friends.retain(|friend| among.is_none_or(|among| among.contains(friend)));
        Ok(friends)
    }

    /// Those of these `Where`s that `viewer`'s map may show right now.
    async fn still_on_map(&self, viewer: Uuid, where_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        if where_ids.is_empty() {
            return Ok(HashSet::new());
        }
        let reader = self.reader_for(viewer).await?;
        let wheres = self.geo.seen_wheres(Some(viewer), where_ids).await?.into_values().collect();
        Ok(self.on_map(&reader, wheres).await?.into_iter().map(|item| item.place.id).collect())
    }

    /// [`Self::recheck`] for the entries about these subjects.
    async fn recheck_subjects(&self, subject_type: i32, ids: &[Uuid], among: Option<&[Uuid]>) -> AppResult<()> {
        let entries: Vec<(Uuid, Vec<Uuid>)> = sqlx::query_as(
            "SELECT user_id, array_agg(where_id) FROM activities
             WHERE subject_type = $1 AND subject_id = ANY($2) AND where_id IS NOT NULL
             GROUP BY user_id",
        )
        .bind(subject_type)
        .bind(ids)
        .fetch_all(&self.core.db)
        .await?;
        for (owner, where_ids) in entries {
            self.recheck(owner, &where_ids, among).await?;
        }
        Ok(())
    }

    /// [`Self::recheck`] for what was made from a source that may reach fewer
    /// people now: a video, a stream, or anything of an account's.
    async fn recheck_made_from(
        &self,
        source_type: SubjectType,
        source_id: Uuid,
        among: Option<&[Uuid]>,
    ) -> AppResult<()> {
        if among.is_some_and(<[Uuid]>::is_empty) {
            return Ok(());
        }
        for (kind, ids) in self.core.subjects.made_from(source_type, source_id).await? {
            self.recheck_subjects(kind as i32, &ids, among).await?;
        }
        Ok(())
    }

    /// `viewer` and `other` are in a block: friends' entries that name
    /// `other`, and what was made from `other`'s footage. (Their own things
    /// went with the friendship.)
    async fn recheck_between(&self, viewer: Uuid, other: Uuid) -> AppResult<()> {
        let mut authors = graph::friend_ids(&self.core, viewer).await?;
        authors.push(viewer);
        let entries: Vec<(Uuid, Vec<Uuid>)> = sqlx::query_as(
            "SELECT user_id, array_agg(where_id) FROM activities
             WHERE (with_user_ids @> ARRAY[$2]::uuid[] OR (subject_type = $4 AND subject_id = $2))
               AND user_id = ANY($1) AND audience >= $3 AND where_id IS NOT NULL
             GROUP BY user_id",
        )
        .bind(authors)
        .bind(other)
        .bind(AUDIENCE_FRIENDS)
        .bind(SubjectType::SUBJECT_TYPE_USER as i32)
        .fetch_all(&self.core.db)
        .await?;
        for (owner, where_ids) in entries {
            self.recheck(owner, &where_ids, Some(&[viewer])).await?;
        }
        self.recheck_made_from(SubjectType::SUBJECT_TYPE_USER, other, Some(&[viewer])).await
    }

    /// People left a circle of `owner`'s: what was shared with it (a moment
    /// for close friends, a vlog), and what was made from the owner's footage.
    async fn recheck_circle(&self, owner: Uuid, left: &[Uuid]) -> AppResult<()> {
        if left.is_empty() {
            return Ok(());
        }
        self.drop_all_of(owner, Some(left)).await?;
        self.recheck_made_from(SubjectType::SUBJECT_TYPE_USER, owner, Some(left)).await
    }

    /// The moments of `user`'s friends, on `user`'s map.
    async fn recheck_moments_for(&self, user: Uuid) -> AppResult<()> {
        if presence::online_among(&self.core.cache, &[user]).await?.is_empty() {
            return Ok(());
        }
        let friends = graph::friend_ids(&self.core, user).await?;
        // A day's moments may be taken well into the next one.
        let since = now() - chrono::Duration::days(2);
        for (friend, ids) in self.geo.wheres_of_kind(&friends, SubjectType::SUBJECT_TYPE_MOMENT, since).await? {
            self.recheck(friend, &ids, Some(&[user])).await?;
        }
        Ok(())
    }

    /// A moderator found that `user` is a minor: what is for adults goes for
    /// them.
    async fn recheck_minor(&self, user: Uuid) -> AppResult<()> {
        for friend in graph::friend_ids(&self.core, user).await? {
            self.drop_all_of(friend, Some(&[user])).await?;
        }
        Ok(())
    }
}
