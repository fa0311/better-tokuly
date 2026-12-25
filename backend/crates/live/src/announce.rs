//! Telling people that a stream went on air.
//!
//! When a stream starts, three groups hear about it, in this order, each in
//! batches of `announce_batch_size` handled by one `live.announce` job that
//! queues the next:
//!
//! 1. **reminders**: whoever asked ("tell me when it starts") gets
//!    `live.reminder`, whatever the stream's visibility allows them to see;
//! 2. **subscribers** of the channel get `live.started`: level ALL inbox
//!    and push, PERSONALIZED inbox only, NONE nothing. For a friends-only
//!    stream only subscribers who are friends of the owner; streams that
//!    are not listed (NO_FEED, UNLISTED, PRIVATE) are not announced;
//! 3. **friends** of the owner, for friends-only streams, get
//!    `live.started` with the owner as actor (friends may know who is
//!    behind a channel; nobody else is told).
//!
//! All notifications of one stream share a collapse key, so someone in two
//! groups ends up with one entry. How far it got is stored with the stream
//! (`announce_phase`, `announce_cursor`) and moved in the transaction that
//! tells a batch and queues the next job: no batch is told twice.
use std::collections::HashSet;

use tokuly_core::{
    jobs::{self, EnqueueOptions},
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_social::{graph, lock_copies::Hold};
use tokuly_video::channels::{self, ChannelRow, NotifyLevel};

use crate::{
    Live,
    access::{CIRCLE, CLOSE_FRIENDS, FOLLOWERS, FRIENDS, PUBLIC},
    events::{Announce, AnnounceJob, AnnouncePhase},
    streams::{self, StreamRow},
};

fn phase_name(phase: AnnouncePhase) -> &'static str {
    match phase {
        AnnouncePhase::Reminders => "reminders",
        AnnouncePhase::Subscribers => "subscribers",
        AnnouncePhase::Friends => "friends",
    }
}

fn phase_of(name: &str) -> Option<AnnouncePhase> {
    [AnnouncePhase::Reminders, AnnouncePhase::Subscribers, AnnouncePhase::Friends]
        .into_iter()
        .find(|phase| phase_name(*phase) == name)
}

/// `announce_phase` of a stream of which everybody was told.
const FINISHED: &str = "finished";

/// The phase after `phase` for a stream of this visibility, if any.
fn next_phase(phase: AnnouncePhase, visibility: i32) -> Option<AnnouncePhase> {
    match (phase, visibility) {
        (AnnouncePhase::Reminders, PUBLIC | FRIENDS | FOLLOWERS | CLOSE_FRIENDS | CIRCLE) => {
            Some(AnnouncePhase::Subscribers)
        }
        (AnnouncePhase::Subscribers, FRIENDS) => Some(AnnouncePhase::Friends),
        _ => None,
    }
}

/// Whether a stream of this visibility is told in this phase at all.
fn has_phase(phase: AnnouncePhase, visibility: i32) -> bool {
    match phase {
        AnnouncePhase::Reminders => true,
        AnnouncePhase::Subscribers => next_phase(AnnouncePhase::Reminders, visibility).is_some(),
        AnnouncePhase::Friends => next_phase(AnnouncePhase::Subscribers, visibility).is_some(),
    }
}

impl Live {
    /// Queues the announcement of a stream that went on air (once per stream).
    pub async fn start_announcing(&self, stream_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let first = sqlx::query(
            "UPDATE live_streams SET announced_at = now(), announce_phase = $2
             WHERE id = $1 AND announced_at IS NULL AND status = 2",
        )
        .bind(stream_id)
        .bind(phase_name(AnnouncePhase::Reminders))
        .execute(&mut *tx)
        .await?
        .rows_affected()
            == 1;
        if first {
            let job = AnnounceJob { stream_id, phase: AnnouncePhase::Reminders, after: None };
            jobs::enqueue(&mut tx, Announce, &job, EnqueueOptions::default()).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    fn started_notification(
        &self,
        stream: &StreamRow,
        channel: &ChannelRow,
        user_id: Uuid,
        kind: &str,
    ) -> NotificationRequest {
        // No actor: the channel speaks, not the account behind it.
        let mut request = NotificationRequest::new(
            user_id,
            kind,
            Localized::same(channel.name.clone()),
            Localized::new(
                format!("ライブ配信が始まったよ！「{}」", stream.title),
                format!("Live now: {}", stream.title),
            ),
            stream.path(),
        )
        .subject(streams::SUBJECT, stream.id)
        .collapse(format!("live.started:{}", stream.id))
        .data(serde_json::json!({
            "stream_id": stream.id,
            "short_id": stream.short_id,
            "channel_id": channel.id,
            "channel_handle": channel.handle,
            "channel_name": channel.name,
            "channel_icon_url": channel.icon_url(),
        }));
        if let Some(url) = stream.thumbnail_url() {
            request = request.image(url);
        }
        request
    }

    /// Handles one `live.announce` job: notifies the next batch of the
    /// phase the stream is in and queues what comes after. Returns how many
    /// notifications were requested.
    pub async fn announce(&self, job: AnnounceJob) -> AppResult<u64> {
        let core = &self.core;
        let Some(stream) = streams::find_by_id(core, job.stream_id).await? else { return Ok(0) };
        if !stream.is_live() || stream.suspended {
            return Ok(0);
        }
        let Some(channel) = channels::find_by_id(core, stream.channel_id).await? else { return Ok(0) };
        let told: Option<(Option<String>, Option<Uuid>)> =
            sqlx::query_as("SELECT announce_phase, announce_cursor FROM live_streams WHERE id = $1")
                .bind(stream.id)
                .fetch_optional(&core.db)
                .await?;
        let Some((told_phase, told_through)) = told else { return Ok(0) };
        let (phase, after) = match told_phase.as_deref() {
            None => (job.phase, job.after),
            Some(name) => match phase_of(name) {
                Some(phase) => (phase, told_through),
                None => return Ok(0), // finished
            },
        };
        if !has_phase(phase, stream.visibility) {
            // Its owner took it off the lists while it was announced: the rest is not told.
            return Ok(0);
        }
        let batch_size = self.cfg.announce_batch_size as usize;
        let hidden: HashSet<Uuid> = graph::blocked_ids_either(core, stream.owner_id).await?.into_iter().collect();
        let friends: HashSet<Uuid> = if stream.visibility == FRIENDS {
            graph::friend_ids(core, stream.owner_id).await?.into_iter().collect()
        } else {
            HashSet::new()
        };
        let later = |user_id: &Uuid| after.is_none_or(|after| *user_id > after);

        // The batch, as (recipient, push as well as inbox), and where the next
        // of this phase begins: a batch may be full of people told before.
        let (batch, more_after): (Vec<(Uuid, bool)>, Option<Uuid>) = match phase {
            AnnouncePhase::Reminders => {
                let ids: Vec<Uuid> = sqlx::query_scalar(
                    "SELECT user_id FROM live_reminders WHERE stream_id = $1 AND ($2::uuid IS NULL OR user_id > $2)
                     ORDER BY user_id LIMIT $3",
                )
                .bind(stream.id)
                .bind(after)
                .bind(batch_size as i64)
                .fetch_all(&core.db)
                .await?;
                let more_after = ids.last().copied().filter(|_| ids.len() == batch_size);
                (ids.into_iter().map(|id| (id, true)).collect(), more_after)
            }
            AnnouncePhase::Subscribers => {
                let everything: HashSet<Uuid> =
                    channels::subscriber_ids(core, channel.id, NotifyLevel::All).await?.into_iter().collect();
                let ids: Vec<Uuid> = channels::subscriber_ids(core, channel.id, NotifyLevel::Personalized)
                    .await?
                    .into_iter()
                    .filter(later)
                    .take(batch_size)
                    .collect();
                let more_after = ids.last().copied().filter(|_| ids.len() == batch_size);
                (ids.into_iter().map(|id| (id, everything.contains(&id))).collect(), more_after)
            }
            AnnouncePhase::Friends => {
                let mut ids: Vec<Uuid> = friends.iter().copied().filter(later).collect();
                ids.sort_unstable();
                ids.truncate(batch_size);
                let more_after = ids.last().copied().filter(|_| ids.len() == batch_size);
                // Subscribers among the friends heard in the previous phase.
                let told: HashSet<Uuid> =
                    channels::subscriber_ids(core, channel.id, NotifyLevel::Personalized).await?.into_iter().collect();
                (ids.into_iter().filter(|id| !told.contains(id)).map(|id| (id, true)).collect(), more_after)
            }
        };

        // People with a reminder were told in the first phase.
        let reminded: HashSet<Uuid> = if phase == AnnouncePhase::Reminders || batch.is_empty() {
            HashSet::new()
        } else {
            let ids: Vec<Uuid> = batch.iter().map(|(id, _)| *id).collect();
            sqlx::query_scalar("SELECT user_id FROM live_reminders WHERE stream_id = $1 AND user_id = ANY($2)")
                .bind(stream.id)
                .bind(&ids)
                .fetch_all(&core.db)
                .await?
                .into_iter()
                .collect()
        };

        let next = match more_after {
            Some(last) => Some(AnnounceJob { stream_id: stream.id, phase, after: Some(last) }),
            None => next_phase(phase, stream.visibility).map(|phase| AnnounceJob {
                stream_id: stream.id,
                phase,
                after: None,
            }),
        };

        // Whom the stream reaches right now, not by the copy. The members are read
        // before the transaction, for the account as it seems to be; under the hold
        // of every pass over its streams it is asked again.
        let mut locked = tokuly_video::access::is_locked_now(core, stream.owner_id).await?;
        let (mut tx, members) = loop {
            let members: Option<HashSet<Uuid>> =
                streams::audience_members(core, stream.owner_id, stream.audience(locked))
                    .await?
                    .map(|members| members.into_iter().collect());
            let mut tx = core.db.begin().await?;
            let owner = streams::hold_owner(&mut tx, stream.owner_id, Hold::Row).await?;
            if owner.suspended {
                return Ok(0);
            }
            if owner.locked == locked {
                break (tx, members);
            }
            locked = owner.locked;
        };
        // Who of the batch may be told at all.
        let allowed = |user_id: &Uuid| {
            *user_id != stream.owner_id
                && !hidden.contains(user_id)
                && members.as_ref().is_none_or(|members| members.contains(user_id))
        };
        // Claim the batch: whoever moves the stream past it tells it.
        let claimed = sqlx::query(
            "UPDATE live_streams SET announce_phase = $2, announce_cursor = $3
             WHERE id = $1 AND announce_phase IS NOT DISTINCT FROM $4 AND announce_cursor IS NOT DISTINCT FROM $5",
        )
        .bind(stream.id)
        .bind(next.as_ref().map_or(FINISHED, |next| phase_name(next.phase)))
        .bind(next.as_ref().and_then(|next| next.after))
        .bind(&told_phase)
        .bind(told_through)
        .execute(&mut *tx)
        .await?
        .rows_affected()
            == 1;
        if !claimed {
            // Another run is ahead of this one, and queues what comes next.
            return Ok(0);
        }
        let mut notified = 0;
        for (user_id, push) in &batch {
            if !allowed(user_id) || reminded.contains(user_id) {
                continue;
            }
            let kind = if phase == AnnouncePhase::Reminders { "live.reminder" } else { "live.started" };
            let mut request = self.started_notification(&stream, &channel, *user_id, kind);
            if phase == AnnouncePhase::Friends {
                request = request.actor(stream.owner_id);
            }
            if !push {
                request = request.inbox_only();
            }
            outbound::notify(&mut *tx, &request).await?;
            notified += 1;
        }
        if let Some(next) = &next {
            jobs::enqueue(&mut tx, Announce, next, EnqueueOptions::default()).await?;
        }
        tx.commit().await?;
        Ok(notified)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::access::{NO_FEED, PRIVATE, UNLISTED};

    #[test]
    fn who_hears_about_a_stream_depends_on_its_visibility() {
        use AnnouncePhase::*;
        // Public: reminders, then subscribers.
        assert_eq!(next_phase(Reminders, PUBLIC), Some(Subscribers));
        assert_eq!(next_phase(Subscribers, PUBLIC), None);
        // Friends-only: reminders, subscribers (the friends among them), friends.
        assert_eq!(next_phase(Reminders, FRIENDS), Some(Subscribers));
        assert_eq!(next_phase(Subscribers, FRIENDS), Some(Friends));
        assert_eq!(next_phase(Friends, FRIENDS), None);
        assert!(has_phase(Friends, FRIENDS) && !has_phase(Friends, PUBLIC));
        // Unlisted streams only reach people who asked.
        for visibility in [NO_FEED, UNLISTED, PRIVATE] {
            assert_eq!(next_phase(Reminders, visibility), None);
            assert!(has_phase(Reminders, visibility));
            assert!(!has_phase(Subscribers, visibility) && !has_phase(Friends, visibility));
        }
    }
}
