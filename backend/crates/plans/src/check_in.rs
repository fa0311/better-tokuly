//! Check-in: that somebody is where the plan is, by the code on the host's
//! screen or by the host's own hand.
use std::time::Duration;

use sqlx::PgConnection;
use tokuly_core::{
    keys::Keys,
    outbound::{self, ActivityAudience, ActivityEntry, ActivityKind, Localized},
    prelude::*,
};
use tokuly_proto::{
    common::SubjectType,
    plans::{Plan, PlanChange, PlanParticipant, Rsvp},
};

use crate::{
    Plans,
    circle::{Asker, Circle},
    participants::find_participant,
    plan::{Access, PlanRow, load_access, participant_ids, plan_changed, plan_path},
};

/// Check-in opens this long before the start and closes this long after the end.
const OPENS_BEFORE: chrono::Duration = chrono::Duration::hours(1);
const CLOSES_AFTER: chrono::Duration = chrono::Duration::hours(6);
/// Label of the HMAC key of check-in codes.
const CODE_KEY_LABEL: &str = "plans/check-in/v1";
/// Six digits can be tried: codes one person may enter for one plan in a minute.
const TRIES_PER_MINUTE: u32 = 10;
/// People one organizer may check in by hand in an hour.
const BY_HAND_PER_HOUR: u32 = 600;

/// The check-in code of a plan during one period: six digits from a keyed
/// hash of the plan and the period's number. Knowing one code tells nothing
/// about the next, or about another plan's.
pub fn check_in_code(keys: &Keys, plan_id: Uuid, step: i64) -> String {
    let mut input = [0u8; 24];
    input[..16].copy_from_slice(plan_id.as_bytes());
    input[16..].copy_from_slice(&step.to_be_bytes());
    let mac = keys.mac(CODE_KEY_LABEL, &input);
    let number = u32::from_be_bytes([mac[0], mac[1], mac[2], mac[3]]) % 1_000_000;
    format!("{number:06}")
}

/// Whether `code` is the code of the current period or of the one before
/// (a code is accepted a little longer than it is shown).
fn code_matches(keys: &Keys, plan_id: Uuid, step: i64, code: &str) -> bool {
    let code = code.trim();
    code.len() == 6 && [step, step - 1].into_iter().any(|step| check_in_code(keys, plan_id, step) == code)
}

/// Whether check-in is open at `at`; never for a plan whose time is to be decided.
fn is_open(plan: &PlanRow, at: Time) -> bool {
    plan.sort_at.zip(plan.over_at).is_some_and(|(start, end)| at >= start - OPENS_BEFORE && at <= end + CLOSES_AFTER)
}

fn ensure_open(access: &Access) -> AppResult<()> {
    access.ensure_active()?;
    ensure!(
        is_open(&access.plan, now()),
        precondition,
        "CHECK_IN_CLOSED",
        "check-in opens an hour before the plan and closes six hours after it"
    );
    Ok(())
}

fn ensure_holds_a_place(rsvp: Rsvp) -> AppResult<()> {
    ensure!(
        rsvp == Rsvp::RSVP_GOING,
        precondition,
        "NOT_GOING",
        "only someone who answered that they are going (and holds a place) is checked in"
    );
    Ok(())
}

impl Plans {
    /// The number of the current period.
    fn check_in_step(&self, at: Time) -> i64 {
        at.timestamp().div_euclid(self.cfg.check_in_code_seconds as i64)
    }

    /// The code to show where people meet right now, and when it changes.
    pub(crate) async fn current_check_in_code(&self, asker: &Asker, plan_id: Uuid) -> AppResult<(String, Time)> {
        let access = self.plan_access(plan_id, asker).await?;
        access.ensure_organizer()?;
        ensure_open(&access)?;
        let period = self.cfg.check_in_code_seconds as i64;
        let step = self.check_in_step(now());
        let expires_at = chrono::DateTime::from_timestamp((step + 1) * period, 0).unwrap_or_else(now);
        Ok((check_in_code(&self.core.keys, plan_id, step), expires_at))
    }

    /// Checks the asker in with the code on the host's screen. Whoever holds
    /// a place may: a timeout in a community silences and does not send home.
    pub(crate) async fn check_in(&self, asker: &Asker, plan_id: Uuid, code: &str) -> AppResult<Plan> {
        let user_id = asker.account()?;
        let access = self.plan_access(plan_id, asker).await?;
        if let Circle::Community(standing) = &access.circle {
            standing.require_member()?;
        }
        ensure_open(&access)?;
        ensure_holds_a_place(access.rsvp())?;
        self.core
            .cache
            .rate_limit(
                limits::PLANS_CHECK_IN,
                format!("{plan_id}:{user_id}"),
                TRIES_PER_MINUTE,
                Duration::from_secs(60),
            )
            .await?;
        ensure!(
            code_matches(&self.core.keys, plan_id, self.check_in_step(now()), code),
            invalid,
            "CODE_INVALID",
            "that is not the code on the host's screen"
        );
        let mut tx = self.core.db.begin().await?;
        let access = load_access(&mut tx, plan_id, asker, &access.circle, true).await?;
        let checked = self.record_attendance(&mut tx, &access.plan, user_id, None).await?;
        let everyone = participant_ids(&mut tx, plan_id).await?;
        tx.commit().await?;
        if checked {
            self.tell(&access.plan, everyone, plan_changed(plan_id, PlanChange::PLAN_CHANGE_PARTICIPANTS)).await;
        }
        self.plan_after(plan_id, asker).await
    }

    /// Checks somebody in by hand (a dead phone). Being there is recorded for
    /// them, with the plan's place: whoever runs the plan confirms an answer
    /// they gave, and cannot make one up for them.
    pub(crate) async fn check_in_participant(
        &self,
        asker: &Asker,
        plan_id: Uuid,
        user_id: Uuid,
    ) -> AppResult<PlanParticipant> {
        let actor = asker.account()?;
        let access = self.plan_access(plan_id, asker).await?;
        access.ensure_organizer()?;
        ensure_open(&access)?;
        self.core
            .cache
            .rate_limit(limits::PLANS_CHECK_IN_BY_HAND, actor, BY_HAND_PER_HOUR, Duration::from_secs(3600))
            .await?;
        let mut tx = self.core.db.begin().await?;
        let access = load_access(&mut tx, plan_id, asker, &access.circle, true).await?;
        ensure_holds_a_place(find_participant(&mut tx, plan_id, user_id).await?.rsvp())?;
        let checked = self.record_attendance(&mut tx, &access.plan, user_id, Some(actor)).await?;
        let row = find_participant(&mut tx, plan_id, user_id).await?;
        let everyone = participant_ids(&mut tx, plan_id).await?;
        tx.commit().await?;
        if checked {
            self.tell(&access.plan, everyone, plan_changed(plan_id, PlanChange::PLAN_CHANGE_PARTICIPANTS)).await;
        }
        self.participant_for_organizer(&row).await
    }

    /// Marks `user_id` as present, with the plan locked. False when they were
    /// checked in already. Of a community's plan it goes into their own
    /// activity log; who was at a plan among friends goes there when it is
    /// over ([`crate::maintenance`]).
    async fn record_attendance(
        &self,
        conn: &mut PgConnection,
        plan: &PlanRow,
        user_id: Uuid,
        by: Option<Uuid>,
    ) -> AppResult<bool> {
        let checked = sqlx::query(
            "UPDATE plan_participants SET checked_in_at = now(), checked_in_by = $3
             WHERE plan_id = $1 AND user_id = $2 AND rsvp = $4 AND checked_in_at IS NULL",
        )
        .bind(plan.id)
        .bind(user_id)
        .bind(by)
        .bind(Rsvp::RSVP_GOING as i32 as i16)
        .execute(&mut *conn)
        .await?;
        if checked.rows_affected() == 0 {
            return Ok(false);
        }
        let Some(community_id) = plan.community_id else { return Ok(true) };
        // The plan's place, which its host named: not a position of the member.
        let where_id = self.record_place(conn, plan, user_id, false).await?;
        let name = plan.name();
        let entry = ActivityEntry::new(
            user_id,
            ActivityKind::CommunityEventAttended,
            ActivityAudience::Private,
            Localized::new(format!("「{name}」に参加したよ！"), format!("Attended \"{name}\"")),
        )
        .subject(SubjectType::SUBJECT_TYPE_PLAN, plan.id)
        .path(plan_path(plan.id))
        .data(serde_json::json!({ "community_id": community_id, "plan_id": plan.id }))
        .happened_at(where_id);
        outbound::activity(&mut *conn, &entry).await?;
        Ok(true)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn keys() -> Keys {
        Keys::new("check-in-test-secret-check-in-test-secret")
    }

    #[test]
    fn codes_are_six_digits_and_rotate() {
        let plan = Uuid::from_u128(7);
        let code = check_in_code(&keys(), plan, 100);
        assert_eq!(code.len(), 6);
        assert!(code.bytes().all(|b| b.is_ascii_digit()));
        assert_eq!(code, check_in_code(&keys(), plan, 100));
        // Over many periods the code keeps changing, and other plans have other codes.
        let distinct: std::collections::HashSet<String> =
            (0..200).map(|step| check_in_code(&keys(), plan, step)).collect();
        assert!(distinct.len() > 190);
        let same = (0..200)
            .filter(|step| check_in_code(&keys(), plan, *step) == check_in_code(&keys(), Uuid::from_u128(8), *step))
            .count();
        assert!(same < 3);
    }

    #[test]
    fn the_current_and_the_previous_code_are_accepted() {
        let (keys, plan) = (keys(), Uuid::from_u128(7));
        let current = check_in_code(&keys, plan, 50);
        let previous = check_in_code(&keys, plan, 49);
        let older = check_in_code(&keys, plan, 48);
        assert!(code_matches(&keys, plan, 50, &current));
        assert!(code_matches(&keys, plan, 50, &format!(" {previous} ")));
        assert!(!code_matches(&keys, plan, 50, &older) || older == current || older == previous);
        assert!(!code_matches(&keys, plan, 50, ""));
        assert!(!code_matches(&keys, plan, 50, "12345"));
    }
}
