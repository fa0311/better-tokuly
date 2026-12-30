//! Realtime pushes: `CommunityEvent` on the topic `community:<id>` and to
//! the users concerned. Best effort, always after the change committed.
use std::{collections::HashSet, time::Duration};

use tokuly_core::{prelude::*, realtime::MAX_EXCEPT};
use tokuly_proto::community::{self as pb, MemberRole, community_event::Event as Push};

use crate::{
    Community,
    access::Caller,
    model::{self, CommunityRow},
};

fn community_event(event: Push) -> pb::CommunityEvent {
    pb::CommunityEvent { event: Some(event), ..Default::default() }
}

/// Who a post is not there for, because of a block with whoever wrote it.
/// They hear nothing of it.
pub(crate) enum Away {
    Known(Vec<Uuid>),
    /// More than a push can leave out (or not known right now). Everybody is
    /// told by ID, and the fetch refuses those it is not for.
    TooMany,
}

impl Away {
    /// Those a push can leave out.
    pub fn known(&self) -> &[Uuid] {
        match self {
            Self::Known(people) => people,
            Self::TooMany => &[],
        }
    }

    /// Whether a push may carry the post itself.
    ///
    /// The topic is guarded when it is subscribed to, not afterwards: someone
    /// removed from a restricted or hidden community (or subscribed while it
    /// was still public) keeps listening. So only a public community's posts
    /// travel on its topic; everywhere else it carries IDs, and the fetch
    /// checks who is asking.
    pub fn carries_posts_of(&self, community: &CommunityRow) -> bool {
        community.is_public() && matches!(self, Self::Known(_))
    }
}

/// How a reply left public view.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Left {
    /// Its author and the staff still list it.
    Hidden,
    Deleted,
}

impl Community {
    /// Whom a post by the first of `authors`, under those by the others, is not
    /// there for. An anonymous one is there for everybody.
    pub(crate) async fn away_from(&self, authors: &[Uuid], anonymous: bool) -> Away {
        if anonymous {
            return Away::Known(Vec::new());
        }
        let mut away: HashSet<Uuid> = HashSet::new();
        for author in authors {
            match self.blocked(Some(*author)).await {
                Ok(blocked) => away.extend(blocked),
                Err(error) => {
                    tracing::warn!(%error, "whom a post is not for could not be read");
                    return Away::TooMany;
                }
            }
        }
        // One place is left for the author, who may hear of their own post apart.
        if away.len() >= MAX_EXCEPT { Away::TooMany } else { Away::Known(away.into_iter().collect()) }
    }

    /// [`Self::push_topic`], but not to `except`.
    pub(crate) async fn push_topic_except(&self, community_id: Uuid, event: impl Into<Push>, except: &[Uuid]) {
        let event = community_event(event.into());
        self.core.rt.notify_topic_except(&model::topic(community_id), &event, except).await;
    }

    /// Pushes an event to those of `people` who follow the community's topic.
    pub(crate) async fn push_topic_only(&self, community_id: Uuid, event: impl Into<Push>, people: &[Uuid]) {
        let event = community_event(event.into());
        self.core.rt.notify_topic_only(&model::topic(community_id), &event, people).await;
    }

    /// Pushes an event to everyone following the community's topic.
    pub(crate) async fn push_topic(&self, community_id: Uuid, event: impl Into<Push>) {
        self.core.rt.notify_topic(&model::topic(community_id), &community_event(event.into())).await;
    }

    /// Pushes an event to every connected device of some users.
    pub(crate) async fn push_users(&self, user_ids: impl IntoIterator<Item = Uuid>, event: impl Into<Push>) {
        self.core.rt.notify_users(user_ids, &community_event(event.into())).await;
    }

    /// Tells `user_id` what they now are to the community (after a join,
    /// an approval, a role change, a timeout, a removal or a ban).
    ///
    /// A change that ended their access (removed, banned, left a community
    /// that is not public) also ends their subscription to its topic: the
    /// guard is asked again, so one that changed nothing drops nothing. The
    /// same goes for the `subject:` topics (comments and counters) of the
    /// community's threads, replies and events they follow: topic names do
    /// not say which community a subject belongs to, so all of the person's
    /// `subject:` subscriptions are asked about (64 at most per connection).
    pub(crate) async fn push_membership(&self, community: &CommunityRow, user_id: Uuid) {
        self.core.rt.revoke(user_id, &model::topic(community.id)).await;
        self.core.rt.revoke_prefix(user_id, "subject").await;
        let access = match self.stance(&Caller::user(user_id), community.clone()).await {
            Ok(access) => access,
            Err(error) => {
                tracing::warn!(%error, "membership push skipped");
                return;
            }
        };
        let event = pb::MembershipChanged {
            community_id: community.id.to_string(),
            status: access.status().into(),
            role: access.role().map_or(MemberRole::MEMBER_ROLE_UNSPECIFIED, |role| role.to_proto()).into(),
            timeout_until: opt_ts(access.timeout()),
            ..Default::default()
        };
        self.push_users([user_id], event).await;
    }

    /// Tells the community's topic that its profile or member count changed.
    pub(crate) async fn push_community_changed(&self, community_id: Uuid) {
        let member_count: Option<i32> =
            sqlx::query_scalar("SELECT member_count FROM communities WHERE id = $1 AND deleted_at IS NULL")
                .bind(community_id)
                .fetch_optional(&self.core.db)
                .await
                .unwrap_or_default();
        let event = pb::CommunityChanged {
            community_id: community_id.to_string(),
            member_count: member_count.unwrap_or_default(),
            deleted: member_count.is_none(),
            ..Default::default()
        };
        self.push_topic(community_id, event).await;
    }

    /// Tells the staff how many join requests and hidden posts wait for them.
    pub(crate) async fn push_staff_queues(&self, community_id: Uuid) {
        let result: AppResult<()> = async {
            let staff = self.staff_ids(community_id).await?;
            let event = pb::StaffQueueChanged {
                community_id: community_id.to_string(),
                pending_request_count: self.pending_request_count(community_id).await?,
                review_queue_count: self.review_queue_count(community_id).await?,
                ..Default::default()
            };
            self.push_users(staff, event).await;
            Ok(())
        }
        .await;
        if let Err(error) = result {
            tracing::warn!(%error, "staff queue push skipped");
        }
    }

    /// Pushes a thread's counters to the topic, at most about once a
    /// second per thread: at once when nothing was pushed during the last
    /// second, otherwise once when that second is over.
    pub(crate) async fn push_thread_counts(&self, thread_id: Uuid) {
        let lead = format!("community:push:lead:{thread_id}");
        match self.core.cache.set_nx(&lead, "1", Duration::from_secs(1)).await {
            Ok(true) => self.push_thread_counts_now(thread_id).await,
            Ok(false) => {
                let trail = format!("community:push:trail:{thread_id}");
                if matches!(self.core.cache.set_nx(&trail, "1", Duration::from_secs(3)).await, Ok(true)) {
                    let community = self.clone();
                    tokio::spawn(async move {
                        tokio::time::sleep(Duration::from_millis(1100)).await;
                        let _ = community.core.cache.del(&trail).await;
                        community.push_thread_counts_now(thread_id).await;
                    });
                }
            }
            Err(error) => tracing::warn!(%error, "thread counter push skipped"),
        }
    }

    async fn push_thread_counts_now(&self, thread_id: Uuid) {
        let row: Result<Option<(Uuid, i32, i64)>, _> = sqlx::query_as(
            "SELECT community_id, reply_count, like_count FROM community_threads
             WHERE id = $1 AND deleted_at IS NULL AND state = 1",
        )
        .bind(thread_id)
        .fetch_optional(&self.core.db)
        .await;
        if let Ok(Some((community_id, reply_count, like_count))) = row {
            let event = pb::ThreadCountsChanged {
                community_id: community_id.to_string(),
                thread_id: thread_id.to_string(),
                reply_count,
                like_count,
                ..Default::default()
            };
            self.push_topic(community_id, event).await;
        }
    }
}
