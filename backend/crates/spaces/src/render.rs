//! Stored rooms → API messages, per viewer.
//!
//! A room is rendered either for one person (their own relation
//! to it filled in as `viewer`) or for nobody in particular (realtime
//! pushes, which many people receive).
use std::collections::HashMap;

use tokuly_core::prelude::*;
use tokuly_identity::users;
use tokuly_proto::{common::UserSummary, spaces as pb};

use crate::{
    Spaces,
    model::{PARTICIPANT, ParticipantRow, SpaceRow, end, role},
    rules,
};

/// Stage members shown with a room in lists (the detail view has all).
const STAGE_PREVIEW: i64 = 4;
/// Friends shown with a room in "live among friends".
const FRIENDS_PREVIEW: usize = 5;

/// What a list of rooms carries besides the rooms themselves.
#[derive(Debug, Clone, Copy, Default)]
pub(crate) struct Detail<'a> {
    /// Every stage member rather than a preview.
    pub full_stage: bool,
    /// Friends of the viewer inside each room, by room.
    pub friends_inside: Option<&'a HashMap<Uuid, Vec<Uuid>>>,
}

#[derive(sqlx::FromRow)]
struct ViewerFacts {
    space_id: Uuid,
    role: Option<i16>,
    inside: bool,
    hand_raised: bool,
    stage_invited: bool,
    reminder_set: bool,
    invited: bool,
}

/// How much of a participant a reader gets to see.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Sight {
    /// Anyone in or following the room. A listener may have been hidden
    /// (not sharing their online status) for part of their stay, so
    /// nothing timed from that part comes out: no `joined_at` but the time
    /// they came on stage, no hand that went up while hidden.
    Public,
    /// The past as anyone but the moderators sees it: people who left the
    /// room from the stage, with that departure's time and nothing of any
    /// stay since (which may have been hidden, or may still go on).
    PublicPast,
    /// The moderators and the person themselves: everything but a pending
    /// stage invitation (realtime pushes to them).
    Private,
    /// The moderators and the person themselves, in a list they asked for.
    Full,
}

fn participant_proto(row: &ParticipantRow, users: &HashMap<Uuid, UserSummary>, sight: Sight) -> pb::SpaceParticipant {
    // Of someone who is gone, the record says what they were at most.
    let role = if row.is_inside() { row.role } else { row.top_role };
    let mut participant = pb::SpaceParticipant {
        user: users::pick(users, row.user_id).into(),
        role: i32::from(role).into(),
        hand_raised_at: opt_ts(row.hand_raised_at),
        stage_invited: sight == Sight::Full && row.stage_invited_at.is_some(),
        joined_at: ts(row.joined_at),
        left_at: opt_ts(row.left_at),
        leave_reason: i32::from(row.leave_reason).into(),
        ..Default::default()
    };
    match sight {
        Sight::Public => {
            if !row.hand_public {
                participant.hand_raised_at = Default::default();
            }
            participant.joined_at = opt_ts(row.stage_since.filter(|_| row.is_inside()));
            participant.left_at = Default::default();
            participant.leave_reason = Default::default();
        }
        Sight::PublicPast => {
            participant.role = i32::from(row.top_role).into();
            participant.hand_raised_at = Default::default();
            participant.joined_at = Default::default();
            participant.left_at = opt_ts(row.left_stage_at);
            participant.leave_reason = i32::from(row.left_stage_reason).into();
        }
        Sight::Private | Sight::Full => {}
    }
    participant
}

impl Spaces {
    /// One participant, as `sight` allows.
    pub(crate) async fn render_participant(
        &self,
        row: &ParticipantRow,
        sight: Sight,
    ) -> AppResult<pb::SpaceParticipant> {
        let users = tokuly_identity::summaries(&self.core, &[row.user_id]).await?;
        Ok(participant_proto(row, &users, sight))
    }

    pub(crate) async fn render_participants(
        &self,
        rows: &[ParticipantRow],
        viewer: Uuid,
        viewer_moderates: bool,
        past: bool,
    ) -> AppResult<Vec<pb::SpaceParticipant>> {
        let ids: Vec<Uuid> = rows.iter().map(|row| row.user_id).collect();
        let users = tokuly_identity::summaries(&self.core, &ids).await?;
        Ok(rows
            .iter()
            .map(|row| {
                let sight = match (viewer_moderates || row.user_id == viewer, past) {
                    (true, _) => Sight::Full,
                    (false, true) => Sight::PublicPast,
                    (false, false) => Sight::Public,
                };
                participant_proto(row, &users, sight)
            })
            .collect())
    }

    /// One room in full, as `viewer` sees it (`None`: as nobody in
    /// particular, for pushes and anonymous readers).
    pub(crate) async fn render_space(&self, space: &SpaceRow, viewer: Option<Uuid>) -> AppResult<pb::Space> {
        let detail = Detail { full_stage: true, friends_inside: None };
        let mut rendered = self.render_spaces(std::slice::from_ref(space), viewer, detail).await?;
        Ok(rendered.pop().expect("one room in, one room out"))
    }

    /// Several rooms, in the order given.
    pub(crate) async fn render_spaces(
        &self,
        spaces: &[SpaceRow],
        viewer: Option<Uuid>,
        detail: Detail<'_>,
    ) -> AppResult<Vec<pb::Space>> {
        if spaces.is_empty() {
            return Ok(Vec::new());
        }
        let db = &self.core.db;
        let ids: Vec<Uuid> = spaces.iter().map(|space| space.id).collect();

        let stage: Vec<ParticipantRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {PARTICIPANT} FROM (
                 SELECT q.*, row_number() OVER (PARTITION BY q.space_id ORDER BY q.role DESC, q.stage_since, q.user_id) AS position
                 FROM space_participants q
                 WHERE q.space_id = ANY($1) AND q.left_at IS NULL AND q.role >= $2
             ) p
             WHERE p.position <= $3
             ORDER BY p.space_id, p.position"
        )))
        .bind(&ids)
        .bind(role::SPEAKER)
        .bind(if detail.full_stage { i64::MAX } else { STAGE_PREVIEW })
        .fetch_all(db)
        .await?;

        let facts: HashMap<Uuid, ViewerFacts> = match viewer {
            None => HashMap::new(),
            Some(viewer) => sqlx::query_as::<_, ViewerFacts>(
                "SELECT s.id AS space_id, p.role,
                        (p.user_id IS NOT NULL AND p.left_at IS NULL) AS inside,
                        (p.left_at IS NULL AND p.hand_raised_at IS NOT NULL) AS hand_raised,
                        (p.left_at IS NULL AND p.stage_invited_at IS NOT NULL) AS stage_invited,
                        EXISTS (SELECT 1 FROM space_reminders r WHERE r.space_id = s.id AND r.user_id = $2) AS reminder_set,
                        EXISTS (SELECT 1 FROM space_invites i
                                WHERE i.space_id = s.id AND i.user_id = $2 AND i.revoked_at IS NULL) AS invited
                 FROM unnest($1::uuid[]) AS s(id)
                 LEFT JOIN space_participants p ON p.space_id = s.id AND p.user_id = $2",
            )
            .bind(&ids)
            .bind(viewer)
            .fetch_all(db)
            .await?
            .into_iter()
            .map(|facts| (facts.space_id, facts))
            .collect(),
        };

        let no_friends = HashMap::new();
        let friends_inside = detail.friends_inside.unwrap_or(&no_friends);

        let mut user_ids: Vec<Uuid> = spaces.iter().map(|space| space.host_id).collect();
        user_ids.extend(stage.iter().map(|row| row.user_id));
        user_ids.extend(friends_inside.values().flat_map(|friends| friends.iter().take(FRIENDS_PREVIEW)));
        user_ids.sort_unstable();
        user_ids.dedup();
        let users = tokuly_identity::summaries(&self.core, &user_ids).await?;

        Ok(spaces
            .iter()
            .map(|space| {
                let viewer_proto = viewer.map(|viewer| {
                    let facts = facts.get(&space.id);
                    let inside = facts.is_some_and(|facts| facts.inside);
                    let held = facts.and_then(|facts| facts.role).unwrap_or(role::LISTENER);
                    let role = if viewer == space.host_id {
                        role::HOST
                    } else if inside || rules::is_moderator(held) {
                        held.min(role::COHOST)
                    } else {
                        role::LISTENER
                    };
                    pb::SpaceViewer {
                        inside,
                        role: i32::from(role).into(),
                        hand_raised: facts.is_some_and(|facts| facts.hand_raised),
                        stage_invited: facts.is_some_and(|facts| facts.stage_invited),
                        reminder_set: facts.is_some_and(|facts| facts.reminder_set),
                        invited: facts.is_some_and(|facts| facts.invited),
                        ..Default::default()
                    }
                });
                pb::Space {
                    id: space.id.to_string(),
                    title: space.title.clone(),
                    tags: space.tags.clone(),
                    language: space.language.clone(),
                    audience: i32::from(space.audience).into(),
                    state: i32::from(space.state).into(),
                    host: users::pick(&users, space.host_id).into(),
                    scheduled_at: opt_ts(space.scheduled_at),
                    started_at: opt_ts(space.started_at),
                    ended_at: opt_ts(space.ended_at),
                    // That an account was closed is the account's business.
                    end_reason: match space.end_reason {
                        end::ACCOUNT_CLOSED if viewer != Some(space.host_id) => i32::from(end::HOST_LEFT).into(),
                        reason => i32::from(reason).into(),
                    },
                    listener_count: space.listener_count,
                    speaker_count: space.speaker_count,
                    hand_count: space.hand_count,
                    peak_listeners: space.peak_listeners,
                    total_listeners: space.total_listeners,
                    max_speakers: self.cfg.max_speakers,
                    pin: space.pin().into(),
                    stage: stage
                        .iter()
                        .filter(|row| row.space_id == space.id)
                        .map(|row| participant_proto(row, &users, Sight::Public))
                        .collect(),
                    reminder_count: space.reminder_count,
                    created_at: ts(space.created_at),
                    viewer: viewer_proto.into(),
                    friends_inside: friends_inside
                        .get(&space.id)
                        .map(|friends| {
                            friends.iter().take(FRIENDS_PREVIEW).map(|friend| users::pick(&users, *friend)).collect()
                        })
                        .unwrap_or_default(),
                    ..Default::default()
                }
            })
            .collect())
    }
}
