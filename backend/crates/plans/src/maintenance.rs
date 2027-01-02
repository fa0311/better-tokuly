//! Background work: reactions to other domains' events, everything that is
//! sent when its time comes (reminders, attendance, poll deadlines,
//! milestones), and the personal data export.
use std::collections::HashMap;

use async_trait::async_trait;
use chrono::{DateTime, Utc};
use sqlx::PgConnection;
use tokuly_core::{
    events::{self as bus, ConsumeOptions, Event},
    export::DataExporter,
    jobs::{JobKind, Kind, Tick, Turns},
    outbound::{self, ActivityAudience, ActivityEntry, ActivityKind},
    prelude::*,
    takedown::{self, Kept, RESTORED_TOPIC, Restored},
};
use tokuly_identity::maintenance::UserRef;
use tokuly_media::assets;
use tokuly_proto::{
    common::SubjectType,
    plans::{PlanChange, PlanRole, Rsvp},
};
use tokuly_social::{
    events::{BlockChanged, FRIEND_REMOVED, FriendRemoved, USER_BLOCKED},
    graph,
};

use crate::{
    Plans,
    anniversaries::anniversary_ended,
    circle::{StaffAct, StaffActKind},
    copy,
    notices::{self, Reminder},
    on_map::map_changed,
    outing,
    participants::{in_split, plans_with, release_claims},
    plan::{PlanRow, cover_holder, participant_ids, plan_changed, plan_columns, plan_path, remove_plan},
    polls::poll_deleted,
};

const USER_DELETED: &str = "identity.user.deleted";
const CONTENT_REMOVED: &str = "admin.content.removed";
const ASSET_DELETED: &str = "media.asset.deleted";

/// A takedown only marks a plan (`removed_at`): its people, checklist and split stay.
pub(crate) const KEPT: &[Kept] =
    &[Kept { marked: true, ..Kept::content("plans", "plans", SubjectType::SUBJECT_TYPE_PLAN) }];

/// Payload of `media.asset.deleted`, as far as this domain reads it.
#[derive(Debug, serde::Deserialize)]
struct AssetDeleted {
    asset_id: Uuid,
}

/// Payload of `admin.content.removed`, as far as this domain reads it.
#[derive(Debug, serde::Deserialize)]
struct ContentRemoved {
    #[serde(default)]
    subject_type: i32,
    subject_id: Uuid,
    #[serde(default)]
    reason: String,
    #[serde(default)]
    moderator_id: Option<Uuid>,
}

/// Sends whatever has become due ([`Plans::run_due_work`]), every `worker_interval_seconds`.
pub(crate) struct Due;

impl Kind for Due {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("plans.due");
}

/// What one pass of the worker did (see [`Plans::run_due_work`]).
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct WorkDone {
    /// Free statuses whose window ended.
    pub statuses_expired: u64,
    /// Plans whose "tomorrow" / "soon" reminder went out.
    pub day_before_reminders: u64,
    pub soon_reminders: u64,
    /// Plans whose attendance was announced.
    pub plans_attended: u64,
    pub polls_closed: u64,
    /// Polls whose automatic reminder went out.
    pub polls_reminded: u64,
    /// Countdowns that reached their day.
    pub countdowns_reached: u64,
    /// Counters checked for a milestone.
    pub counters_checked: u64,
}

impl Plans {
    /// Consumes the events this domain reacts to until shutdown.
    pub(crate) async fn run_event_consumer(&self) {
        let plans = self.clone();
        bus::consume(
            self.core.bus.clone(),
            "plans",
            &[USER_DELETED, FRIEND_REMOVED, USER_BLOCKED, CONTENT_REMOVED, RESTORED_TOPIC, ASSET_DELETED],
            ConsumeOptions::default(),
            self.core.shutdown.clone(),
            move |event| {
                let plans = plans.clone();
                async move { plans.handle_event(&event).await }
            },
        )
        .await;
    }

    /// Reacts to one event from another domain. Every reaction is idempotent
    /// (events are delivered at least once). Public so tests can deliver
    /// events directly.
    pub async fn handle_event(&self, event: &Event) -> AppResult<()> {
        match event.topic.as_str() {
            USER_DELETED => self.forget_user(event.data::<UserRef>()?.user_id).await,
            FRIEND_REMOVED => {
                let removed: FriendRemoved = event.data()?;
                self.separate(removed.user_id, removed.friend_id).await
            }
            USER_BLOCKED => {
                let blocked: BlockChanged = event.data()?;
                self.separate(blocked.user_id, blocked.blocked_id).await
            }
            CONTENT_REMOVED => {
                let removed: ContentRemoved = event.data()?;
                if removed.subject_type == SubjectType::SUBJECT_TYPE_PLAN as i32 {
                    self.take_down_plan(&removed, event.committed_at()).await
                } else {
                    Ok(())
                }
            }
            RESTORED_TOPIC => {
                let restored: Restored = event.data()?;
                if restored.subject_type == SubjectType::SUBJECT_TYPE_PLAN as i32 {
                    self.give_plan_back(&restored).await
                } else {
                    Ok(())
                }
            }
            // A file taken down by force: whatever showed it stops showing it.
            ASSET_DELETED => {
                sqlx::query("UPDATE plans SET cover = NULL, cover_asset_id = NULL WHERE cover_asset_id = $1")
                    .bind(event.data::<AssetDeleted>()?.asset_id)
                    .execute(&self.core.db)
                    .await?;
                Ok(())
            }
            _ => Ok(()),
        }
    }

    /// Sends everything that has become due: expired statuses are dropped,
    /// plan reminders go out, attendance of finished plans is announced,
    /// polls past their deadline close, people who have not answered a poll
    /// are reminded, countdowns that reached zero and anniversary milestones
    /// are announced. Each of them is claimed (`SKIP LOCKED`), marked and told
    /// in a transaction of its own, so that one that fails keeps no other from
    /// its turn, and several processes may run this at once. Public so tests
    /// and operators can trigger a pass.
    pub async fn run_due_work(&self) -> AppResult<WorkDone> {
        let mut turns = Turns::new("plans that are due");
        let done = WorkDone {
            statuses_expired: turns.took("statuses expired", self.expire_free_statuses().await).unwrap_or(0),
            day_before_reminders: turns
                .took("day before reminders", self.send_plan_reminders(Reminder::DayBefore).await)
                .unwrap_or(0),
            soon_reminders: turns.took("soon reminders", self.send_plan_reminders(Reminder::Soon).await).unwrap_or(0),
            plans_attended: turns.took("plans attended", self.announce_attendance().await).unwrap_or(0),
            polls_closed: turns.took("polls closed", self.close_due_polls().await).unwrap_or(0),
            polls_reminded: turns.took("polls reminded", self.remind_due_polls().await).unwrap_or(0),
            countdowns_reached: turns.took("countdowns reached", self.notify_due_countdowns().await).unwrap_or(0),
            counters_checked: turns.took("counters checked", self.announce_due_milestones().await).unwrap_or(0),
        };
        turns.end().map(|()| done)
    }

    /// Reminds the people going, maybe going or interested of the plans whose
    /// reminder of this kind is due. Returns how many plans were handled.
    async fn send_plan_reminders(&self, reminder: Reminder) -> AppResult<u64> {
        let due: Vec<(Uuid, Uuid)> = sqlx::query_as(match reminder {
            Reminder::DayBefore => {
                "SELECT id, host_id FROM plans WHERE day_before_due_at <= now() ORDER BY day_before_due_at"
            }
            Reminder::Soon => "SELECT id, host_id FROM plans WHERE before_due_at <= now() ORDER BY before_due_at",
        })
        .fetch_all(&self.core.db)
        .await?;
        let mut done = 0;
        let mut turns = Turns::new("reminding of a plan");
        for (plan_id, host_id) in due {
            let went = self.send_plan_reminder(reminder, plan_id, host_id).await;
            done += u64::from(turns.took(plan_id, went).unwrap_or(false));
        }
        turns.end().map(|()| done)
    }

    /// Reminds of one plan; false if another worker has it, or there was
    /// nothing to say.
    async fn send_plan_reminder(&self, reminder: Reminder, plan_id: Uuid, host_id: Uuid) -> AppResult<bool> {
        // A reminder speaks for the host. Who is in a block with them is
        // asked first: the transaction below uses its own connection only,
        // and claims the plan only while it is still theirs. (A community
        // speaks for itself: see `remind_of_plan`.)
        let hidden = graph::blocked_ids_either(&self.core, host_id).await?;
        let mut tx = self.core.db.begin().await?;
        let claimed: Option<bool> = sqlx::query_scalar(match reminder {
            Reminder::DayBefore => {
                "SELECT COALESCE(day_before_sent_for = sort_at, false) FROM plans
                 WHERE id = $1 AND host_id = $2 AND day_before_due_at <= now() FOR UPDATE SKIP LOCKED"
            }
            Reminder::Soon => {
                "SELECT COALESCE(before_sent_for = sort_at, false) FROM plans
                 WHERE id = $1 AND host_id = $2 AND before_due_at <= now() FOR UPDATE SKIP LOCKED"
            }
        })
        .bind(plan_id)
        .bind(host_id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(sent_already) = claimed else { return Ok(false) };
        let plan: PlanRow = sqlx::query_as(match reminder {
            Reminder::DayBefore => concat!(
                "UPDATE plans p SET day_before_due_at = NULL, day_before_sent_for = sort_at WHERE p.id = $1 RETURNING ",
                plan_columns!()
            ),
            Reminder::Soon => concat!(
                "UPDATE plans p SET before_due_at = NULL, before_sent_for = sort_at WHERE p.id = $1 RETURNING ",
                plan_columns!()
            ),
        })
        .bind(plan_id)
        .fetch_one(&mut *tx)
        .await?;
        // A reminder that came due again for a start time it was already
        // sent for (the lead time was changed back and forth) is dropped.
        if !sent_already {
            self.remind_of_plan(&mut tx, reminder, &plan, &hidden).await?;
        }
        tx.commit().await?;
        Ok(!sent_already)
    }

    /// For plans whose time has passed: records an
    /// activity entry for everyone who was going. Once per plan:
    /// a plan that is moved to another day afterwards is not counted again.
    /// Returns how many plans were handled.
    async fn announce_attendance(&self) -> AppResult<u64> {
        let over: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM plans WHERE attended_due_at <= now() AND attended_at IS NULL ORDER BY attended_due_at",
        )
        .fetch_all(&self.core.db)
        .await?;
        let mut done = 0;
        let mut turns = Turns::new("announcing who attended a plan");
        for plan_id in over {
            done += u64::from(turns.took(plan_id, self.announce_attendance_of(plan_id).await).unwrap_or(false));
        }
        turns.end().map(|()| done)
    }

    /// The attendance of one plan; false if another worker has it.
    async fn announce_attendance_of(&self, plan_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let claimed: Option<PlanRow> = sqlx::query_as(concat!(
            "UPDATE plans p SET attended_due_at = NULL, attended_at = now()
             WHERE p.id = (SELECT id FROM plans WHERE id = $1 AND attended_due_at <= now() AND attended_at IS NULL FOR UPDATE SKIP LOCKED)
             RETURNING ",
            plan_columns!()
        ))
        .bind(plan_id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(plan) = claimed else { return Ok(false) };
        let attendees: Vec<Uuid> = if plan.is_active() {
            sqlx::query_scalar(
                "SELECT user_id FROM plan_participants WHERE plan_id = $1 AND rsvp = $2 ORDER BY user_id",
            )
            .bind(plan.id)
            .bind(Rsvp::RSVP_GOING as i32 as i16)
            .fetch_all(&mut *tx)
            .await?
        } else {
            Vec::new()
        };
        for user_id in &attendees {
            // One entry per person, in their own log, naming the others:
            // together the entries are visible to the participants and nobody else. (So is what
            // a map has of it, which [`crate::on_map`] answers.)
            let where_id = self.place_attendance(&mut tx, &plan, *user_id).await?;
            let entry = ActivityEntry::new(
                *user_id,
                ActivityKind::PlanAttended,
                ActivityAudience::Private,
                copy::plan_attended_summary(&plan.name()),
            )
            .subject(SubjectType::SUBJECT_TYPE_PLAN, plan.id)
            .with(attendees.iter().copied().filter(|other| other != user_id).take(20))
            .path(plan_path(plan.id))
            .happened_at(where_id);
            outbound::activity(&mut *tx, &entry).await?;
        }
        // It is over: whoever made it has it no longer as ahead.
        map_changed(&mut tx, plan.id).await?;
        tx.commit().await?;
        Ok(true)
    }

    /// Removes everything this domain holds about a deleted account. Plans
    /// the account hosted pass to someone else in them (or disappear when
    /// nobody is left); where the account is part of a cost split its place
    /// stays, as a declined guest without a comment, so that the others'
    /// balances still add up — the account itself is an anonymous tombstone
    /// by then.
    async fn forget_user(&self, user_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;

        // ひま, countdowns, settings.
        const SIMPLE: &[&str] = &[
            "DELETE FROM free_statuses WHERE user_id = $1",
            "DELETE FROM free_answers WHERE user_id = $1",
            "DELETE FROM free_alerts WHERE user_id = $1 OR friend_id = $1",
            "UPDATE free_statuses SET chosen_ids = array_remove(chosen_ids, $1) WHERE chosen_ids @> ARRAY[$1]::uuid[]",
            "DELETE FROM plan_countdowns WHERE user_id = $1",
            "UPDATE plan_countdowns SET shared_ids = array_remove(shared_ids, $1) WHERE shared_ids @> ARRAY[$1]::uuid[]",
            "DELETE FROM plan_settings WHERE user_id = $1",
            "DELETE FROM plan_past_participants WHERE user_id = $1",
            "UPDATE plan_participants SET checked_in_by = NULL WHERE checked_in_by = $1",
        ];
        for statement in SIMPLE {
            sqlx::query(*statement).bind(user_id).execute(&mut *tx).await?;
        }

        // Counters end for the other person too.
        let ended: Vec<(Uuid, Uuid, Uuid)> = sqlx::query_as(
            "DELETE FROM plan_anniversaries WHERE user_lo = $1 OR user_hi = $1 RETURNING id, user_lo, user_hi",
        )
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;

        // Their polls disappear; in other people's polls their answers do.
        let poll_members: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT m.poll_id, m.user_id FROM date_poll_participants m JOIN date_polls q ON q.id = m.poll_id WHERE q.creator_id = $1 AND m.user_id <> $1",
        )
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        sqlx::query("DELETE FROM date_polls WHERE creator_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM date_poll_answers WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM date_poll_participants WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;

        // Plans, one by one.
        let plans: Vec<PlanRow> = sqlx::query_as(concat!(
            "SELECT ",
            plan_columns!(),
            " FROM plans p WHERE p.id IN (",
            plans_with!(),
            ") ORDER BY p.id FOR UPDATE"
        ))
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        let mut changed_plans = Vec::new();
        let mut of_communities: Vec<&PlanRow> = Vec::new();
        for plan in &plans {
            if plan.community_id.is_some() {
                self.forget_in_community(&mut tx, plan, user_id).await?;
                of_communities.push(plan);
                continue;
            }
            if plan.host_id == user_id {
                // A co-host takes over, else whoever is going, else anyone.
                let successor: Option<Uuid> = sqlx::query_scalar(
                    "SELECT user_id FROM plan_participants WHERE plan_id = $1 AND user_id <> $2
                     ORDER BY role, (rsvp = $3) DESC, created_at, user_id LIMIT 1",
                )
                .bind(plan.id)
                .bind(user_id)
                .bind(Rsvp::RSVP_GOING as i32 as i16)
                .fetch_optional(&mut *tx)
                .await?;
                let Some(successor) = successor else {
                    sqlx::query("DELETE FROM plans WHERE id = $1").bind(plan.id).execute(&mut *tx).await?;
                    outbound::subject_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_PLAN, plan.id).await?;
                    continue;
                };
                sqlx::query("UPDATE plan_participants SET role = $3, rsvp = $4, waitlisted_at = NULL WHERE plan_id = $1 AND user_id = $2")
                    .bind(plan.id)
                    .bind(successor)
                    .bind(PlanRole::PLAN_ROLE_HOST as i32 as i16)
                    .bind(Rsvp::RSVP_GOING as i32 as i16)
                    .execute(&mut *tx)
                    .await?;
                sqlx::query("UPDATE plans SET host_id = $2 WHERE id = $1")
                    .bind(plan.id)
                    .bind(successor)
                    .execute(&mut *tx)
                    .await?;
            }
            let in_split = in_split(&mut tx, plan.id, user_id).await?;
            if in_split {
                sqlx::query("UPDATE plan_participants SET role = $3, rsvp = $4, comment = '', waitlisted_at = NULL WHERE plan_id = $1 AND user_id = $2")
                    .bind(plan.id)
                    .bind(user_id)
                    .bind(PlanRole::PLAN_ROLE_GUEST as i32 as i16)
                    .bind(Rsvp::RSVP_DECLINED as i32 as i16)
                    .execute(&mut *tx)
                    .await?;
            } else {
                sqlx::query("DELETE FROM plan_participants WHERE plan_id = $1 AND user_id = $2")
                    .bind(plan.id)
                    .bind(user_id)
                    .execute(&mut *tx)
                    .await?;
            }
            release_claims(&mut tx, plan.id, user_id).await?;
            outing::people_changed(&mut tx, plan.id).await?;
            // Their place, if they had one, goes to the waitlist.
            if plan.is_active() {
                self.promote_waitlisted(&mut tx, plan).await?;
            }
            changed_plans.push(plan.id);
        }
        let plan_members: Vec<(Uuid, Uuid)> =
            sqlx::query_as("SELECT plan_id, user_id FROM plan_participants WHERE plan_id = ANY($1) AND user_id <> $2")
                .bind(&changed_plans)
                .bind(user_id)
                .fetch_all(&mut *tx)
                .await?;
        tx.commit().await?;

        for (anniversary_id, lo, hi) in ended {
            self.push([if lo == user_id { hi } else { lo }], anniversary_ended(anniversary_id)).await;
        }
        for (poll_id, members) in grouped(poll_members) {
            self.push(members, poll_deleted(poll_id)).await;
        }
        for (plan_id, members) in grouped(plan_members) {
            self.push(members, plan_changed(plan_id, PlanChange::PLAN_CHANGE_PARTICIPANTS)).await;
        }
        for plan in of_communities {
            self.tell(plan, [], plan_changed(plan.id, PlanChange::PLAN_CHANGE_PARTICIPANTS)).await;
        }
        Ok(())
    }

    /// The answer of an erased account to a community's plan, which stays its
    /// plan. What is ahead it takes back; how many came to what is over is
    /// history: the answer is counted from then on, and nobody's.
    async fn forget_in_community(&self, conn: &mut PgConnection, plan: &PlanRow, user_id: Uuid) -> AppResult<()> {
        let checked_in: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM plan_participants WHERE plan_id = $1 AND user_id = $2 AND checked_in_at IS NOT NULL)",
        )
        .bind(plan.id)
        .bind(user_id)
        .fetch_one(&mut *conn)
        .await?;
        if !checked_in && !plan.is_over(now()) && plan.removed_at.is_none() {
            return self.withdraw_answer(conn, plan, user_id).await;
        }
        sqlx::query(
            "UPDATE plans p SET
                 erased_going = erased_going + (m.rsvp = 2)::int, erased_maybe = erased_maybe + (m.rsvp = 3)::int,
                 erased_waitlisted = erased_waitlisted + (m.rsvp = 5)::int,
                 erased_interested = erased_interested + (m.rsvp = 6)::int,
                 erased_attended = erased_attended + (m.checked_in_at IS NOT NULL)::int
             FROM plan_participants m WHERE p.id = $1 AND m.plan_id = p.id AND m.user_id = $2",
        )
        .bind(plan.id)
        .bind(user_id)
        .execute(&mut *conn)
        .await?;
        let leave = if in_split(&mut *conn, plan.id, user_id).await? {
            "UPDATE plan_participants SET rsvp = 4, comment = '', waitlisted_at = NULL, checked_in_at = NULL
             WHERE plan_id = $1 AND user_id = $2"
        } else {
            "DELETE FROM plan_participants WHERE plan_id = $1 AND user_id = $2"
        };
        sqlx::query(leave).bind(plan.id).bind(user_id).execute(&mut *conn).await?;
        release_claims(conn, plan.id, user_id).await
    }

    /// Two people stopped being friends, or one blocked the other: they
    /// leave each other's audiences, unanswered invitations between them are
    /// withdrawn, each leaves the other's polls, and their counters end.
    /// Plans they share (and answered) keep both, listed as before. The
    /// end of a friendship and a block do exactly the same here, so nothing
    /// in this domain tells someone which of the two happened.
    ///
    /// Events can arrive late. If the two are friends by now (they made up
    /// before the event got here) nothing is separated: what they share today
    /// was set up after the state the event describes.
    async fn separate(&self, a: Uuid, b: Uuid) -> AppResult<()> {
        let core = &self.core;
        if graph::are_friends(core, a, b).await? {
            return Ok(());
        }
        let (lo, hi) = if a < b { (a, b) } else { (b, a) };
        let mut tx = core.db.begin().await?;

        // Audiences: chosen friends of a status or a countdown, "tell me when
        // they are free", and the "あそぼ！" one sent the other.
        const BOTH_WAYS: &[&str] = &[
            "UPDATE free_statuses SET chosen_ids = array_remove(chosen_ids, $2) WHERE user_id = $1 AND chosen_ids @> ARRAY[$2]::uuid[]",
            "DELETE FROM free_alerts WHERE user_id = $1 AND friend_id = $2",
            "DELETE FROM free_answers a USING free_statuses s WHERE a.status_id = s.id AND s.user_id = $1 AND a.user_id = $2",
            "UPDATE plan_countdowns SET shared_ids = array_remove(shared_ids, $2) WHERE user_id = $1 AND shared_ids @> ARRAY[$2]::uuid[]",
        ];
        for statement in BOTH_WAYS {
            for (owner, other) in [(a, b), (b, a)] {
                sqlx::query(*statement).bind(owner).bind(other).execute(&mut *tx).await?;
            }
        }

        // Invitations to a plan that one extended to the other (or to a plan
        // the other hosts) and that were never answered.
        // Whoever loses an invitation this way can still report the plan they
        // were shown (see `subject`): blocking someone must not be what makes
        // their invitation unreportable.
        let uninvited: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "WITH gone AS (
                 DELETE FROM plan_participants m USING plans p
                 WHERE m.plan_id = p.id AND m.rsvp = $3
                   AND ((m.user_id = $1 AND (m.invited_by = $2 OR p.host_id = $2)) OR (m.user_id = $2 AND (m.invited_by = $1 OR p.host_id = $1)))
                 RETURNING m.plan_id, m.user_id, m.invited_by
             )
             INSERT INTO plan_past_participants (plan_id, user_id, invited_by, title)
             SELECT gone.plan_id, gone.user_id, gone.invited_by, concat_ws(' ', NULLIF(p.emoji, ''), p.title)
             FROM gone JOIN plans p ON p.id = gone.plan_id
             ON CONFLICT (plan_id, user_id) DO UPDATE SET invited_by = EXCLUDED.invited_by, title = EXCLUDED.title, left_at = now()
             RETURNING plan_id, user_id",
        )
        .bind(a)
        .bind(b)
        .bind(Rsvp::RSVP_INVITED as i32 as i16)
        .fetch_all(&mut *tx)
        .await?;

        // Polls of the other: each leaves them, answers included. A poll is
        // among the creator's friends; someone who no longer is one does not
        // keep reading it.
        sqlx::query(
            "DELETE FROM date_poll_answers g USING date_polls q
             WHERE g.poll_id = q.id AND ((q.creator_id = $1 AND g.user_id = $2) OR (q.creator_id = $2 AND g.user_id = $1))",
        )
        .bind(a)
        .bind(b)
        .execute(&mut *tx)
        .await?;
        let left_polls: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "DELETE FROM date_poll_participants m USING date_polls q
             WHERE m.poll_id = q.id AND ((q.creator_id = $1 AND m.user_id = $2) OR (q.creator_id = $2 AND m.user_id = $1))
             RETURNING m.poll_id, m.user_id",
        )
        .bind(a)
        .bind(b)
        .fetch_all(&mut *tx)
        .await?;

        // Counters of the two, invitations included.
        let ended: Vec<Uuid> =
            sqlx::query_scalar("DELETE FROM plan_anniversaries WHERE user_lo = $1 AND user_hi = $2 RETURNING id")
                .bind(lo)
                .bind(hi)
                .fetch_all(&mut *tx)
                .await?;
        for (plan_id, _) in &uninvited {
            outing::people_changed(&mut tx, *plan_id).await?;
        }
        tx.commit().await?;

        for (plan_id, user_id) in uninvited {
            self.push([user_id], plan_changed(plan_id, PlanChange::PLAN_CHANGE_REMOVED)).await;
        }
        for (poll_id, user_id) in left_polls {
            self.push([user_id], poll_deleted(poll_id)).await;
        }
        for anniversary_id in ended {
            self.push([a, b], anniversary_ended(anniversary_id)).await;
        }
        Ok(())
    }

    /// A moderator removed a plan: it disappears for everyone in it, and a
    /// community reads in its log what happened to its own.
    async fn take_down_plan(&self, removed: &ContentRemoved, at: DateTime<Utc>) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let plan: Option<PlanRow> = sqlx::query_as(concat!(
            "SELECT ",
            plan_columns!(),
            " FROM plans p WHERE p.id = $1 AND p.removed_at IS NULL FOR UPDATE"
        ))
        .bind(removed.subject_id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(plan) = plan else { return Ok(()) };
        // Handled only after its reversal: the plan is back.
        if takedown::was_restored_after(&mut *tx, removed.subject_type, plan.id, at).await? {
            return Ok(());
        }
        remove_plan(&mut tx, plan.id).await?;
        if let Some(community_id) = plan.community_id {
            let act = StaffAct {
                plan_id: plan.id,
                host_id: plan.host_id,
                title: &plan.name(),
                reason: &removed.reason,
                how: StaffActKind::TakenDown,
                by: removed.moderator_id,
            };
            self.communities()?.log(&mut tx, community_id, &act).await?;
        }
        let everyone: Vec<Uuid> = sqlx::query_scalar("SELECT user_id FROM plan_participants WHERE plan_id = $1")
            .bind(plan.id)
            .fetch_all(&mut *tx)
            .await?;
        tx.commit().await?;
        self.tell(&plan, everyone, plan_changed(plan.id, PlanChange::PLAN_CHANGE_REMOVED)).await;
        Ok(())
    }

    /// The takedown of a plan was reversed: it is where it was, with its
    /// people, cover, checklist and split, unless it had been deleted before the
    /// takedown or its community has closed since. A reminder whose moment has
    /// passed meanwhile is not sent.
    async fn give_plan_back(&self, restored: &Restored) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let Some(before) = takedown::claim_marked(&mut tx, restored.action_id, "plans").await? else {
            return Ok(());
        };
        let plan: Option<PlanRow> = match before["removed_at"].is_null() {
            false => None,
            true => {
                sqlx::query_as(concat!(
                    "SELECT ",
                    plan_columns!(),
                    " FROM plans p WHERE p.id = $1 AND p.removed_at IS NOT NULL AND p.purged_at IS NULL FOR UPDATE"
                ))
                .bind(restored.subject_id)
                .fetch_optional(&mut *tx)
                .await?
            }
        };
        let closed = match plan.as_ref().and_then(|plan| plan.community_id) {
            Some(community_id) => self.communities()?.name_on(&mut tx, community_id).await?.is_none(),
            None => false,
        };
        let Some(plan) = plan.filter(|_| !closed) else {
            tx.commit().await?;
            return Ok(());
        };
        sqlx::query(
            "UPDATE plans p SET removed_at = NULL,
                 day_before_due_at = CASE WHEN k.day_before_due_at > now() THEN k.day_before_due_at END,
                 before_due_at = CASE WHEN k.before_due_at > now() THEN k.before_due_at END,
                 attended_due_at = k.attended_due_at
             FROM jsonb_populate_record(NULL::plans, $2) k WHERE p.id = $1",
        )
        .bind(plan.id)
        .bind(&before)
        .execute(&mut *tx)
        .await?;
        assets::show_again(&mut tx, &[cover_holder(plan.id)]).await?;
        outing::people_changed(&mut tx, plan.id).await?;
        if let Some(community_id) = plan.community_id {
            let act = StaffAct {
                plan_id: plan.id,
                host_id: plan.host_id,
                title: &plan.name(),
                reason: "",
                how: StaffActKind::GivenBack,
                by: None,
            };
            self.communities()?.log(&mut tx, community_id, &act).await?;
        }
        let everyone = participant_ids(&mut tx, plan.id).await?;
        tx.commit().await?;
        self.tell(&plan, everyone, plan_changed(plan.id, PlanChange::PLAN_CHANGE_UPDATED)).await;
        Ok(())
    }

    /// Writes the reminder of a plan for everybody going, maybe going or
    /// interested. Among friends without `hidden`: blocking the host stops
    /// what the host's plan sends. A community reminds those who are in it and
    /// did not turn its notices off.
    async fn remind_of_plan(
        &self,
        conn: &mut PgConnection,
        reminder: Reminder,
        plan: &PlanRow,
        hidden: &[Uuid],
    ) -> AppResult<()> {
        let now = now();
        // A reminder that comes after the plan started (the worker was down)
        // would only confuse.
        let Some(starts_at) = plan.sort_at.filter(|starts_at| *starts_at > now && plan.is_active()) else {
            return Ok(());
        };
        // Normally the configured lead time; the real one when the worker ran late.
        let left = ((starts_at - now).num_seconds() + 59) / 60;
        let minutes = if (left - plan.remind_minutes_before as i64).abs() <= 2 {
            plan.remind_minutes_before
        } else {
            left.max(1) as i32
        };
        let mut people: Vec<Uuid> =
            sqlx::query_scalar("SELECT user_id FROM plan_participants WHERE plan_id = $1 AND rsvp IN (2, 3, 6)")
                .bind(plan.id)
                .fetch_all(&mut *conn)
                .await?;
        let mut community = None;
        if let Some(id) = plan.community_id {
            let communities = self.communities()?;
            community = communities.name_on(&mut *conn, id).await?;
            if community.is_none() {
                return Ok(());
            }
            people = communities.who_hears(&mut *conn, id, &people).await?;
        } else {
            people.retain(|user_id| !hidden.contains(user_id));
        }
        let told: Vec<_> = people
            .into_iter()
            .map(|user_id| notices::reminder(user_id, plan, community.as_ref(), reminder, minutes))
            .collect();
        outbound::notify_all(conn, &told).await
    }
}

/// Groups `(key, member)` pairs by key.
fn grouped(pairs: Vec<(Uuid, Uuid)>) -> HashMap<Uuid, Vec<Uuid>> {
    let mut groups: HashMap<Uuid, Vec<Uuid>> = HashMap::new();
    for (key, member) in pairs {
        groups.entry(key).or_default().push(member);
    }
    groups
}

/// The `plans` section of a personal data export.
pub(crate) struct PlansExporter {
    core: Core,
}

impl PlansExporter {
    pub(crate) fn new(core: Core) -> Self {
        Self { core }
    }

    /// Runs a query that aggregates its rows into one JSON value.
    async fn json(&self, sql: &'static str, user_id: Uuid) -> AppResult<serde_json::Value> {
        Ok(sqlx::query_scalar(sql).bind(user_id).fetch_one(&self.core.db).await?)
    }
}

#[async_trait]
impl DataExporter for PlansExporter {
    fn name(&self) -> &'static str {
        "plans"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        Ok(serde_json::json!({
            "free_status": self.json(
                "SELECT COALESCE((SELECT jsonb_build_object(
                     'window', window_kind, 'starts_at', starts_at, 'ends_at', ends_at, 'note', note, 'area_lat', area_lat, 'area_lng', area_lng,
                     'area_name', area_name, 'audience', audience, 'chosen_user_ids', chosen_ids, 'set_at', created_at)
                 FROM free_statuses WHERE user_id = $1), 'null'::jsonb)", user_id).await?,
            "free_answers_sent": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('to_user_id', s.user_id, 'message', a.message, 'at', a.created_at) ORDER BY a.created_at), '[]'::jsonb)
                 FROM free_answers a JOIN free_statuses s ON s.id = a.status_id WHERE a.user_id = $1", user_id).await?,
            "free_alerts": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object('friend_id', friend_id, 'since', created_at) ORDER BY created_at), '[]'::jsonb)
                 FROM free_alerts WHERE user_id = $1", user_id).await?,
            "plans": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'id', p.id, 'title', p.title, 'emoji', p.emoji, 'description', p.description, 'host_id', p.host_id,
                     'start_at', p.start_at, 'start_date', p.start_date, 'end_at', p.end_at, 'end_date', p.end_date, 'time_zone', p.time_zone,
                     'place_name', p.place_name, 'place_address', p.place_address, 'place_lat', p.place_lat, 'place_lng', p.place_lng,
                     'online', p.online, 'community_id', p.community_id,
                     'status', p.status, 'cancel_reason', p.cancel_reason, 'created_at', p.created_at,
                     'my_role', m.role, 'my_rsvp', m.rsvp, 'my_comment', m.comment, 'invited_by', m.invited_by, 'responded_at', m.responded_at,
                     'checked_in_at', m.checked_in_at) ORDER BY p.id), '[]'::jsonb)
                 FROM plans p LEFT JOIN plan_participants m ON m.plan_id = p.id AND m.user_id = $1
                 WHERE p.removed_at IS NULL AND (m.user_id IS NOT NULL OR p.host_id = $1)", user_id).await?,
            "checklist_items": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'plan_id', plan_id, 'kind', kind, 'text', text, 'written_by_me', created_by = $1, 'claimed_by_me', claimed_by = $1,
                     'ticked_by_me', done_by = $1, 'created_at', created_at) ORDER BY id), '[]'::jsonb)
                 FROM plan_checklist_items WHERE created_by = $1 OR claimed_by = $1 OR done_by = $1", user_id).await?,
            "expenses": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'plan_id', e.plan_id, 'title', e.title, 'amount', e.amount, 'currency', e.currency, 'paid_by_me', e.paid_by = $1,
                     'recorded_by_me', e.created_by = $1, 'my_share', s.amount, 'created_at', e.created_at) ORDER BY e.id), '[]'::jsonb)
                 FROM plan_expenses e LEFT JOIN plan_expense_shares s ON s.expense_id = e.id AND s.user_id = $1
                 WHERE e.paid_by = $1 OR e.created_by = $1 OR s.user_id IS NOT NULL", user_id).await?,
            "settlements": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'plan_id', plan_id, 'from_user_id', from_user_id, 'to_user_id', to_user_id, 'amount', amount, 'currency', currency,
                     'recorded_by_me', recorded_by = $1, 'at', created_at, 'taken_back_at', removed_at) ORDER BY id), '[]'::jsonb)
                 FROM plan_settlements WHERE from_user_id = $1 OR to_user_id = $1", user_id).await?,
            "polls": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'id', q.id, 'title', q.title, 'description', q.description, 'created_by_me', q.creator_id = $1, 'status', q.status,
                     'deadline', q.deadline, 'my_comment', m.comment, 'answered_at', m.answered_at,
                     'my_answers', (SELECT COALESCE(jsonb_agg(jsonb_build_object(
                          'start_at', s.start_at, 'date', s.slot_date, 'answer', g.answer) ORDER BY s.sort_at), '[]'::jsonb)
                          FROM date_poll_answers g JOIN date_poll_slots s ON s.id = g.slot_id WHERE g.poll_id = q.id AND g.user_id = $1)) ORDER BY q.id), '[]'::jsonb)
                 FROM date_polls q JOIN date_poll_participants m ON m.poll_id = q.id AND m.user_id = $1", user_id).await?,
            "countdowns": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'title', title, 'emoji', emoji, 'date', target_date, 'repeats_yearly', repeats_yearly, 'sharing', sharing,
                     'shared_with', shared_ids, 'created_at', created_at) ORDER BY id), '[]'::jsonb)
                 FROM plan_countdowns WHERE user_id = $1", user_id).await?,
            "anniversaries": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'kind', kind, 'with_user_id', CASE WHEN user_lo = $1 THEN user_hi ELSE user_lo END, 'start_date', start_date,
                     'title', title, 'emoji', emoji, 'status', status, 'started_by_me', created_by = $1,
                     'shown_on_my_profile', CASE WHEN user_lo = $1 THEN show_lo ELSE show_hi END, 'created_at', created_at) ORDER BY id), '[]'::jsonb)
                 FROM plan_anniversaries WHERE user_lo = $1 OR user_hi = $1", user_id).await?,
            "former_plans": self.json(
                "SELECT COALESCE(jsonb_agg(jsonb_build_object(
                     'plan_id', plan_id, 'title', title, 'invited_by', invited_by, 'left_at', left_at) ORDER BY left_at), '[]'::jsonb)
                 FROM plan_past_participants WHERE user_id = $1", user_id).await?,
            // The switch this domain offers; the setting itself is identity's.
            "settings": serde_json::json!({
                "share_birthday": tokuly_identity::birthdays::audience_of(&tokuly_identity::settings::privacy_of(&self.core, user_id).await?)
                    != tokuly_proto::identity::Audience::AUDIENCE_NOBODY,
            }),
        }))
    }
}
