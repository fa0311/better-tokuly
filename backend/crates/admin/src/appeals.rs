//! Appeals: a decision against a person is looked at again, once.
//!
//! Every removal, warning, suspension, ban and withheld upload is an entry of
//! the moderation log ([`crate::actions`]) with a last day to appeal. The
//! person writes why; a moderator answers, and not the one who decided unless
//! there is nobody else. The answer is one transaction with everything it
//! does, through the code that applied the decision:
//!
//! | decision | reversed |
//! | --- | --- |
//! | removal | `tokuly_core::takedown::reverse`, `admin.content.restored` |
//! | marked for adults only | the mark goes, the owner's own with it |
//! | warning | the mark goes |
//! | suspension, ban | [`Admin::reverse_suspension`] |
//! | withheld upload | its case is dismissed ([`Admin::apply_resolution`]) |
//!
//! A decision that was *changed* is reversed, and the milder one takes its
//! place with no appeal of its own.
use chrono::{DateTime, Utc};
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    adults_only, events as core_events,
    jobs::Turns,
    outbound,
    prelude::*,
    takedown::{self, EXPUNGED_TOPIC, HandedOver, RESTORED_TOPIC, Return},
    text::clean,
};
use tokuly_identity::session_source::AccountChanged;
use tokuly_proto::{
    admin::{AppealBlock, AppealOutcome, ContentReturn, ModerationActionKind},
    common::PageInfo,
};

use crate::{
    Admin,
    actions::{ActionRow, action_columns},
    audit::Audit,
    notices,
    resolution::{Resolution, action_name},
    sanctions::{Sanction, Target},
    staff::{self, Staff, suspension_duration},
};

use AppealOutcome::{
    APPEAL_OUTCOME_CHANGED as CHANGED, APPEAL_OUTCOME_REVERSED as REVERSED, APPEAL_OUTCOME_UPHELD as UPHELD,
};
use ModerationActionKind::{
    MODERATION_ACTION_KIND_BAN as BAN, MODERATION_ACTION_KIND_DISMISS as DISMISS, MODERATION_ACTION_KIND_HOLD as HOLD,
    MODERATION_ACTION_KIND_MARK_ADULTS_ONLY as MARK_ADULTS_ONLY,
    MODERATION_ACTION_KIND_REMOVE_CONTENT as REMOVE_CONTENT, MODERATION_ACTION_KIND_SUSPEND as SUSPEND,
    MODERATION_ACTION_KIND_WARN as WARN,
};

/// Longest appeal.
pub(crate) const TEXT_MAX_CHARS: usize = 2000;
/// Appeals one account sends in a day, whatever it was decided about.
const APPEALS_PER_DAY: u32 = 10;
/// Staff looked at to find somebody else who could answer.
const COLLEAGUES: i64 = 50;

/// What a decision against a person is, on the moderation log.
const DECISIONS: [i32; 6] =
    [REMOVE_CONTENT as i32, WARN as i32, SUSPEND as i32, BAN as i32, HOLD as i32, MARK_ADULTS_ONLY as i32];

macro_rules! appeal_columns {
    () => {
        "id, action_id, appellant_id, text, created_at, assignee_id, taken_at, answered_at, answered_by, outcome, \
         answer, note, \
         CASE WHEN content_return = 2 AND content_waits_on IS NULL THEN 3 ELSE content_return END AS content_return, \
         (SELECT CASE WHEN has.subject_id = decided.subject_id THEN whole.subject_type ELSE has.subject_type END \
          FROM content_takedowns has JOIN moderation_actions decided ON decided.id = moderation_appeals.action_id \
          LEFT JOIN content_takedowns whole ON whole.action_id = has.part_of \
          WHERE has.action_id = moderation_appeals.content_waits_on) AS content_stands_on"
    };
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct AppealRow {
    pub id: Uuid,
    pub action_id: Uuid,
    pub appellant_id: Uuid,
    pub text: String,
    pub created_at: DateTime<Utc>,
    pub assignee_id: Option<Uuid>,
    pub taken_at: Option<DateTime<Utc>>,
    pub answered_at: Option<DateTime<Utc>>,
    pub answered_by: Option<Uuid>,
    /// `AppealOutcome as i32`.
    pub outcome: Option<i32>,
    pub answer: String,
    pub note: String,
    /// `ContentReturn as i32`, as it is by now: what waited may be lost since.
    pub content_return: Option<i32>,
    /// While it waits: the type of what it stands on ([`takedown::Waits`]).
    pub content_stands_on: Option<i32>,
}

/// How an appeal is answered, for [`Admin::record_answer`].
#[derive(Debug, Clone, Copy)]
pub(crate) struct Answer<'a> {
    pub outcome: AppealOutcome,
    pub answer: &'a str,
    pub note: &'a str,
    /// Of a removal that was taken back: what it comes to for the content.
    pub content: Option<Return>,
    /// What takes the decision's place.
    pub replacement: Option<&'a ActionRow>,
}

/// An appeal that was just answered: what its mail says ([`Admin::mail_answer`]).
#[derive(Debug)]
pub(crate) struct AnsweredAppeal {
    appellant_id: Uuid,
    decided: ModerationActionKind,
    outcome: AppealOutcome,
    answer: String,
    content: Option<Return>,
}

/// A moderator's answer, validated.
#[derive(Debug)]
pub(crate) struct Verdict {
    outcome: AppealOutcome,
    answer: String,
    note: String,
    change: Option<Change>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Change {
    Warning,
    /// From the start of the original one.
    Suspension(chrono::Duration),
}

impl Verdict {
    /// Validates the fields of an `AnswerAppealRequest`.
    pub fn parse(
        outcome: buffa::EnumValue<AppealOutcome>,
        answer: &str,
        note: &str,
        change_to: buffa::EnumValue<ModerationActionKind>,
        suspension_seconds: i64,
    ) -> AppResult<Self> {
        let outcome = outcome
            .as_known()
            .filter(|o| matches!(o, UPHELD | REVERSED | CHANGED))
            .ok_or_else(|| AppError::invalid("OUTCOME_INVALID", "outcome must be UPHELD, REVERSED or CHANGED"))?;
        let answer = staff::reason_text(answer, true)?;
        let note = staff::note_text(note)?;
        let unchanged = change_to.to_i32() == 0;
        let change = match (outcome, change_to.as_known()) {
            (CHANGED, Some(WARN)) => Some(Change::Warning),
            (CHANGED, Some(SUSPEND)) => Some(Change::Suspension(suspension_duration(suspension_seconds)?)),
            (CHANGED, _) => bail!(invalid, "CHANGE_INVALID", "a decision is changed to WARN or SUSPEND"),
            (_, _) if unchanged => None,
            _ => bail!(invalid, "CHANGE_INVALID", "only CHANGED names what takes the decision's place"),
        };
        ensure!(
            suspension_seconds == 0 || matches!(change, Some(Change::Suspension(_))),
            invalid,
            "SUSPENSION_DURATION_INVALID",
            "only SUSPEND takes a duration"
        );
        Ok(Self { outcome, answer, note, change })
    }

    /// The suspension `decision` is shortened to ends then. Refuses a change
    /// that is not milder than the decision.
    fn shortened_until(&self, decision: &ActionRow, now: DateTime<Utc>) -> AppResult<Option<DateTime<Utc>>> {
        let milder = match self.change {
            None => true,
            Some(Change::Warning) => [REMOVE_CONTENT, SUSPEND, BAN].iter().any(|kind| decision.is(*kind)),
            Some(Change::Suspension(_)) => decision.is(SUSPEND) || decision.is(BAN),
        };
        ensure!(milder, invalid, "CHANGE_INVALID", "that is not milder than the decision");
        let Some(Change::Suspension(length)) = self.change else { return Ok(None) };
        let until = decision.created_at + length;
        ensure!(
            until > now && decision.expires_at.is_none_or(|original| until < original),
            invalid,
            "CHANGE_INVALID",
            "the shorter suspension has to end in the future and before the original one"
        );
        Ok(Some(until))
    }
}

/// Whether a staff member may answer an appeal.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct MayAnswer {
    pub block: AppealBlock,
    /// They made the decision and nobody else can answer.
    pub own_decision: bool,
}

fn involved() -> AppError {
    AppError::denied(
        "CONFLICT_OF_INTEREST",
        "you sent this appeal or are involved in what it is about; another moderator has to answer",
    )
}

impl MayAnswer {
    /// The refusal of a staff member who may not.
    fn check(self) -> AppResult<Self> {
        match self.block {
            AppealBlock::APPEAL_BLOCK_CONFLICT_OF_INTEREST => Err(involved()),
            AppealBlock::APPEAL_BLOCK_OTHER_MODERATOR_REQUIRED => {
                bail!(denied, "OTHER_MODERATOR_REQUIRED", "you made this decision; another moderator has to answer")
            }
            AppealBlock::APPEAL_BLOCK_TARGET_IS_STAFF => {
                bail!(denied, "TARGET_IS_STAFF", "only admins can answer the appeal of a staff account")
            }
            AppealBlock::APPEAL_BLOCK_UNSPECIFIED => Ok(self),
        }
    }
}

fn not_found() -> AppError {
    AppError::not_found("APPEAL_NOT_FOUND", "appeal not found")
}

fn already_answered() -> AppError {
    AppError::precondition("APPEAL_ALREADY_ANSWERED", "this appeal has already been answered")
}

/// The person: what was decided about them, and their appeal.
impl Admin {
    /// One page of the decisions about an account, newest first. What replaced
    /// one of them is part of that one's appeal, not an entry of its own.
    pub(crate) async fn decisions_about(&self, user_id: Uuid, page: &Page) -> AppResult<(Vec<ActionRow>, PageInfo)> {
        let mut rows: Vec<ActionRow> = sqlx::query_as(concat!(
            "SELECT ",
            action_columns!(),
            " FROM moderation_actions
             WHERE target_user_id = $1 AND kind = ANY($2) AND replaces IS NULL AND ($3::uuid IS NULL OR id < $3)
             ORDER BY id DESC LIMIT $4"
        ))
        .bind(user_id)
        .bind(DECISIONS)
        .bind(page.decode::<Uuid>()?)
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |row| row.id);
        Ok((rows, info))
    }

    /// A decision about `user_id`, or `DECISION_NOT_FOUND`: also for one about
    /// somebody else.
    pub(crate) async fn decision_about(&self, user_id: Uuid, decision_id: Uuid) -> AppResult<ActionRow> {
        sqlx::query_as(concat!(
            "SELECT ",
            action_columns!(),
            " FROM moderation_actions WHERE id = $1 AND target_user_id = $2 AND kind = ANY($3) AND replaces IS NULL"
        ))
        .bind(decision_id)
        .bind(user_id)
        .bind(DECISIONS)
        .fetch_optional(&self.core.db)
        .await?
        .or_not_found("DECISION_NOT_FOUND", "decision not found")
    }

    /// Whether an appeal against the decision is taken at this moment.
    pub(crate) fn can_appeal(decision: &ActionRow) -> bool {
        decision.appeal_id.is_none()
            && decision.undone_at.is_none()
            && decision.appeal_until.is_some_and(|until| until > Utc::now())
    }

    /// Files the one appeal a decision has.
    pub(crate) async fn appeal(&self, user_id: Uuid, decision_id: Uuid, text: &str) -> AppResult<()> {
        let text = clean(text);
        ensure!(
            (1..=TEXT_MAX_CHARS).contains(&text.chars().count()),
            invalid,
            "APPEAL_TEXT_INVALID",
            "an appeal has 1 to {TEXT_MAX_CHARS} characters"
        );
        let decision = self.decision_about(user_id, decision_id).await?;
        self.core
            .cache
            .rate_limit(&format!("appeals:{user_id}"), APPEALS_PER_DAY, std::time::Duration::from_secs(86_400))
            .await?;
        let mut tx = self.core.db.begin().await?;
        // Against the decision ending meanwhile: what it took is let go of
        // under the same lock ([`Self::let_go_of_final_takedowns`]).
        let decision: ActionRow = sqlx::query_as(concat!(
            "SELECT ",
            action_columns!(),
            " FROM moderation_actions WHERE id = $1 AND target_user_id = $2 FOR UPDATE"
        ))
        .bind(decision.id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?
        .or_not_found("DECISION_NOT_FOUND", "decision not found")?;
        ensure!(decision.appeal_id.is_none(), precondition, "APPEAL_ALREADY_SENT", "you have already appealed");
        ensure!(
            decision.undone_at.is_none() && decision.appeal_until.is_some(),
            precondition,
            "DECISION_FINAL",
            "this decision no longer applies or cannot be appealed"
        );
        ensure!(Self::can_appeal(&decision), precondition, "APPEAL_TOO_LATE", "the time to appeal is over");
        let sent: Option<Uuid> = sqlx::query_scalar(
            "INSERT INTO moderation_appeals (action_id, appellant_id, text) VALUES ($1, $2, $3)
             ON CONFLICT (action_id) DO NOTHING RETURNING id",
        )
        .bind(decision.id)
        .bind(user_id)
        .bind(&text)
        .fetch_optional(&mut *tx)
        .await?;
        ensure!(sent.is_some(), precondition, "APPEAL_ALREADY_SENT", "you have already appealed");
        tx.commit().await?;
        Ok(())
    }

    /// The appeals against these decisions.
    pub(crate) async fn appeals_of(&self, action_ids: &[Uuid]) -> AppResult<Vec<AppealRow>> {
        Ok(sqlx::query_as(concat!("SELECT ", appeal_columns!(), " FROM moderation_appeals WHERE action_id = ANY($1)"))
            .bind(action_ids)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// What took the place of these decisions, with the decision each replaced.
    pub(crate) async fn replacements_of(&self, action_ids: &[Uuid]) -> AppResult<Vec<(Uuid, ActionRow)>> {
        #[derive(sqlx::FromRow)]
        struct Replacement {
            replaces: Uuid,
            #[sqlx(flatten)]
            action: ActionRow,
        }
        let rows: Vec<Replacement> = sqlx::query_as(concat!(
            "SELECT replaces, ",
            action_columns!(),
            " FROM moderation_actions WHERE replaces = ANY($1)"
        ))
        .bind(action_ids)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows.into_iter().map(|row| (row.replaces, row.action)).collect())
    }
}

/// The moderator: the queue and the answer.
impl Admin {
    pub(crate) async fn find_appeals(&self, answered: bool, page: &Page) -> AppResult<(Vec<AppealRow>, PageInfo)> {
        let cursor = page.decode::<(DateTime<Utc>, Uuid)>()?;
        let query = if answered {
            concat!(
                "SELECT ",
                appeal_columns!(),
                " FROM moderation_appeals
                 WHERE answered_at IS NOT NULL AND ($1::timestamptz IS NULL OR (answered_at, id) < ($1, $2))
                 ORDER BY answered_at DESC, id DESC LIMIT $3"
            )
        } else {
            concat!(
                "SELECT ",
                appeal_columns!(),
                " FROM moderation_appeals
                 WHERE answered_at IS NULL AND ($1::timestamptz IS NULL OR (created_at, id) > ($1, $2))
                 ORDER BY created_at, id LIMIT $3"
            )
        };
        let mut rows: Vec<AppealRow> = sqlx::query_as(query)
            .bind(cursor.map(|c| c.0))
            .bind(cursor.map(|c| c.1))
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
        let info = page.finish(&mut rows, |row| (row.answered_at.unwrap_or(row.created_at), row.id));
        Ok((rows, info))
    }

    pub(crate) async fn appeal_row(&self, appeal_id: Uuid) -> AppResult<AppealRow> {
        sqlx::query_as(concat!("SELECT ", appeal_columns!(), " FROM moderation_appeals WHERE id = $1"))
            .bind(appeal_id)
            .fetch_optional(&self.core.db)
            .await?
            .ok_or_else(not_found)
    }

    /// Entries of the moderation log by ID, in no order.
    pub(crate) async fn actions_by_id(&self, ids: &[Uuid]) -> AppResult<Vec<ActionRow>> {
        Ok(sqlx::query_as(concat!("SELECT ", action_columns!(), " FROM moderation_actions WHERE id = ANY($1)"))
            .bind(ids)
            .fetch_all(&self.core.db)
            .await?)
    }

    pub(crate) async fn action_of(&self, appeal: &AppealRow) -> AppResult<ActionRow> {
        self.actions_by_id(&[appeal.action_id]).await?.pop().ok_or_else(not_found)
    }

    /// Whether `staff_id` has a part in what was decided about: it is about
    /// them, they reported it, or they are involved in the anonymous post.
    async fn is_party_to_decision(
        &self,
        conn: &mut PgConnection,
        staff_id: Uuid,
        decision: &ActionRow,
    ) -> AppResult<bool> {
        if decision.target_user_id == Some(staff_id) {
            return Ok(true);
        }
        let Some((subject_type, subject_id)) = decision.subject() else { return Ok(false) };
        if decision.target_hidden {
            return self.is_party_to_hidden(conn, staff_id, subject_type, subject_id).await;
        }
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM moderation_reports r JOIN moderation_cases c ON c.id = r.case_id
                            WHERE r.reporter_id = $1 AND ((c.subject_type = $2 AND c.subject_id = $3) OR c.id = $4))",
        )
        .bind(staff_id)
        .bind(subject_type)
        .bind(subject_id)
        .bind(decision.case_id)
        .fetch_one(conn)
        .await?)
    }

    /// Whether `staff` may answer an appeal against `decision`, or why not.
    pub(crate) async fn may_answer(&self, staff: &Staff, decision: &ActionRow) -> AppResult<MayAnswer> {
        let blocked = |block| Ok(MayAnswer { block, own_decision: false });
        if self.is_party_to_decision(&mut *self.core.db.acquire().await?, staff.id, decision).await? {
            return blocked(AppealBlock::APPEAL_BLOCK_CONFLICT_OF_INTEREST);
        }
        let about_staff = match decision.target_user_id {
            Some(user_id) => match self.target(user_id).await {
                Ok(target) => staff::is_staff(&target.roles),
                Err(error) if error.is_not_found() => false,
                Err(error) => return Err(error),
            },
            None => false,
        };
        if about_staff && !staff.is_admin {
            return blocked(AppealBlock::APPEAL_BLOCK_TARGET_IS_STAFF);
        }
        let own_decision = decision.moderator_id == Some(staff.id);
        if own_decision && self.has_colleague_for(staff, decision, about_staff).await? {
            return blocked(AppealBlock::APPEAL_BLOCK_OTHER_MODERATOR_REQUIRED);
        }
        Ok(MayAnswer { block: AppealBlock::APPEAL_BLOCK_UNSPECIFIED, own_decision })
    }

    /// Whether anybody but `staff` could answer the appeal.
    async fn has_colleague_for(&self, staff: &Staff, decision: &ActionRow, about_staff: bool) -> AppResult<bool> {
        let roles: &[&str] = if about_staff { &["admin"] } else { &["admin", "moderator"] };
        let colleagues: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM users WHERE id <> $1 AND roles && $2 AND deleted_at IS NULL AND banned_at IS NULL
             ORDER BY id LIMIT $3",
        )
        .bind(staff.id)
        .bind(roles)
        .bind(COLLEAGUES)
        .fetch_all(&self.core.db)
        .await?;
        let mut conn = self.core.db.acquire().await?;
        for colleague in colleagues {
            if !self.is_party_to_decision(&mut conn, colleague, decision).await? {
                return Ok(true);
            }
        }
        Ok(false)
    }

    /// Says that `staff` is looking at the appeal.
    pub(crate) async fn take_appeal(&self, staff: &Staff, appeal_id: Uuid) -> AppResult<()> {
        let appeal = self.appeal_row(appeal_id).await?;
        let decision = self.action_of(&appeal).await?;
        self.may_answer(staff, &decision).await?.check()?;
        let mut tx = self.core.db.begin().await?;
        let taken: Option<Uuid> = sqlx::query_scalar(
            "UPDATE moderation_appeals SET assignee_id = $2, taken_at = now()
             WHERE id = $1 AND answered_at IS NULL RETURNING id",
        )
        .bind(appeal.id)
        .bind(staff.id)
        .fetch_optional(&mut *tx)
        .await?;
        taken.ok_or_else(already_answered)?;
        Audit::by(staff, "appeal.taken")
            .appeal(appeal.id, &decision)
            .before(serde_json::json!({ "assignee_id": appeal.assignee_id }))
            .after(serde_json::json!({ "assignee_id": staff.id }))
            .record(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(())
    }

    /// Answers an appeal and does what the answer says, all or nothing.
    pub(crate) async fn answer_appeal(&self, staff: &Staff, appeal_id: Uuid, verdict: &Verdict) -> AppResult<()> {
        // What can refuse the answer without a lock is checked first; what
        // another answer may have changed, again under it.
        let appeal = self.appeal_row(appeal_id).await?;
        let decision = self.action_of(&appeal).await?;
        let may = self.may_answer(staff, &decision).await?.check()?;
        if appeal.answered_at.is_some() {
            return Err(already_answered());
        }
        let until = verdict.shortened_until(&decision, Utc::now())?;
        let target = self.target(appeal.appellant_id).await?;
        if decision.is(HOLD) {
            return self.answer_hold(staff, &decision, verdict).await;
        }
        self.limit_sanctions(staff).await?;
        let mut tx = self.core.db.begin().await?;
        let open: Option<Uuid> =
            sqlx::query_scalar("SELECT id FROM moderation_appeals WHERE id = $1 AND answered_at IS NULL FOR UPDATE")
                .bind(appeal.id)
                .fetch_optional(&mut *tx)
                .await?;
        open.ok_or_else(already_answered)?;
        if self.is_party_to_decision(&mut tx, staff.id, &decision).await? {
            return Err(involved());
        }
        let done = self.carry_out(&mut tx, staff, &target, &decision, verdict, until).await?;
        if may.own_decision {
            Audit::by(staff, "appeal.own_decision").appeal(appeal.id, &decision).record(&mut *tx).await?;
        }
        let answer = Answer {
            outcome: verdict.outcome,
            answer: &verdict.answer,
            note: &verdict.note,
            content: done.content,
            replacement: done.replacement.as_ref(),
        };
        let answered = self.record_answer(&mut tx, staff, &decision, answer).await?;
        if let Some(answered) = &answered {
            self.mail_answer(&mut tx, answered).await?;
        }
        tx.commit().await?;
        if let Some(changed) = done.changed {
            self.identity.account_changed(changed).await;
        }
        Ok(())
    }

    /// A withheld upload: the answer decides its case, as any decision on the
    /// case answers the appeal.
    async fn answer_hold(&self, staff: &Staff, decision: &ActionRow, verdict: &Verdict) -> AppResult<()> {
        let resolution = match verdict.outcome {
            UPHELD => Resolution::takedown(verdict.answer.clone(), verdict.note.clone()),
            _ => Resolution {
                action: DISMISS,
                remove_content: false,
                reason: verdict.answer.clone(),
                note: verdict.note.clone(),
                suspension: None,
            },
        };
        let case_id = decision.case_id.ok_or_else(not_found)?;
        match self.apply_resolution(staff, case_id, &resolution).await {
            Ok(_) => Ok(()),
            Err(error) if error.reason == "CASE_ALREADY_RESOLVED" => Err(already_answered()),
            Err(error) => Err(error),
        }
    }

    /// Does what the verdict says to the decision, on the transaction that
    /// holds the appeal's lock.
    async fn carry_out(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        target: &Target,
        decision: &ActionRow,
        verdict: &Verdict,
        until: Option<DateTime<Utc>>,
    ) -> AppResult<Done> {
        let mut done = Done::default();
        if verdict.outcome == UPHELD {
            // Nobody can reverse it any more.
            self.let_go_of(conn, decision.id, Some(staff.id)).await?;
            return Ok(done);
        }
        sqlx::query("UPDATE moderation_actions SET undone_at = now(), undone_by = $2 WHERE id = $1")
            .bind(decision.id)
            .bind(staff.id)
            .execute(&mut *conn)
            .await?;
        let sanction = Sanction {
            replaces: Some(decision),
            ..Sanction::direct(&verdict.answer, &verdict.note, self.cfg.moderation_appeal_days)
        };
        if decision.is(REMOVE_CONTENT) {
            done.content = Some(self.give_back(conn, staff, decision).await?);
        }
        if decision.is(MARK_ADULTS_ONLY)
            && let Some((subject_type, subject_id)) = decision.subject()
            && let Some((subject_type, marks)) = self.marks_of(subject_type)
        {
            // Nothing to unmark where the content was deleted since.
            adults_only::mark_by_staff(conn, marks, subject_type, subject_id, false).await?;
        }
        if let Some(until) = until {
            ensure!(
                Self::suspension_in_force(&mut *conn, decision).await?,
                precondition,
                "CHANGE_INVALID",
                "this suspension is no longer the one in force"
            );
            let (action, changed) = self.suspend(conn, staff, target, sanction, Some(until)).await?;
            done.replacement = Some(action);
            done.changed = Some(changed);
            return Ok(done);
        }
        if decision.is(SUSPEND) || decision.is(BAN) {
            done.changed = self.reverse_suspension(conn, staff, target, decision, &verdict.note).await?;
        }
        if verdict.change == Some(Change::Warning) {
            done.replacement = Some(self.warn(conn, staff, target, sanction).await?);
        }
        Ok(done)
    }

    /// Gives back what a removal took, as far as that comes back, and with it
    /// what waited for this removal to go ([`Return::Waits`]).
    async fn give_back(&self, conn: &mut PgConnection, staff: &Staff, decision: &ActionRow) -> AppResult<Return> {
        let Some((subject_type, subject_id)) = decision.subject() else { return Ok(Return::Never) };
        // Nothing begins to wait for it from here on.
        takedown::one_at_a_time(&mut *conn).await?;
        let waiting: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT p.id, p.content_waits_on FROM moderation_appeals p
             JOIN content_takedowns t ON t.action_id = p.content_waits_on
             WHERE t.action_id = $1 OR t.part_of = $1 ORDER BY p.id FOR UPDATE OF p",
        )
        .bind(decision.id)
        .fetch_all(&mut *conn)
        .await?;
        let waited_on = |id: Uuid| -> Vec<Uuid> {
            waiting.iter().filter(|(_, on)| *on == id).map(|(appeal_id, _)| *appeal_id).collect()
        };
        let reversal = takedown::reverse(&self.core.takedowns, &mut *conn, decision.id).await?;
        for handed in &reversal.handed_over {
            self.follow(&mut *conn, handed).await?;
        }
        for content in &reversal.given_back {
            // Whoever is to be told of it is told by its domain, once it is there again.
            let comes_to = reversal.comes_to(content.action_id);
            sqlx::query("UPDATE moderation_appeals SET content_return = $2, content_waits_on = $3 WHERE id = ANY($1)")
                .bind(waited_on(content.action_id))
                .bind(content_return(comes_to) as i32)
                .bind(waits_on(comes_to))
                .execute(&mut *conn)
                .await?;
            let id = content.subject_id;
            core_events::emit(&mut *conn, RESTORED_TOPIC, Key::of("subject", id), Some(staff.id), content).await?;
        }
        for content in &reversal.lost {
            let id = content.subject_id;
            core_events::emit(&mut *conn, EXPUNGED_TOPIC, Key::of("subject", id), Some(staff.id), content).await?;
        }
        let itself = reversal.itself();
        let comes_back = reversal.given_back.iter().any(|content| content.action_id == decision.id);
        if itself == Return::Never && !comes_back {
            return Ok(itself);
        }
        Audit::by(staff, "content.restored")
            .subject(subject_type, subject_id, decision.target_user_id, decision.target_hidden)
            .after(serde_json::json!({ "action_id": decision.id, "waits_for": waits_on(itself) }))
            .record(conn)
            .await?;
        Ok(itself)
    }

    /// What one takedown handed to another: the uploads, and the appeals whose
    /// content waits for it.
    pub(crate) async fn follow(&self, conn: &mut PgConnection, handed: &HandedOver) -> AppResult<()> {
        self.hand_uploads_over(&mut *conn, handed).await?;
        sqlx::query(
            "UPDATE moderation_appeals SET content_waits_on = $2
             WHERE content_waits_on = $1 AND ($3 OR action_id = ANY($4))",
        )
        .bind(handed.from)
        .bind(handed.to)
        .bind(handed.same)
        .bind(&handed.waiting)
        .execute(conn)
        .await?;
        Ok(())
    }

    /// Writes the answer to the open appeal against `decision` and tells the
    /// person, on the transaction that carries it out. `None` when there is no
    /// open appeal.
    pub(crate) async fn record_answer(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        decision: &ActionRow,
        answer: Answer<'_>,
    ) -> AppResult<Option<AnsweredAppeal>> {
        let answered: Option<(Uuid, Uuid)> = sqlx::query_as(
            "UPDATE moderation_appeals
             SET answered_at = now(), answered_by = $2, outcome = $3, answer = $4, note = $5, content_return = $6, content_waits_on = $7
             WHERE action_id = $1 AND answered_at IS NULL RETURNING id, appellant_id",
        )
        .bind(decision.id)
        .bind(staff.id)
        .bind(answer.outcome as i32)
        .bind(answer.answer)
        .bind(answer.note)
        .bind(answer.content.map(|content| content_return(content) as i32))
        .bind(answer.content.and_then(waits_on))
        .fetch_optional(&mut *conn)
        .await?;
        let Some((appeal_id, appellant_id)) = answered else { return Ok(None) };
        let decided = kind_of(decision);
        let notice =
            notices::appeal_answered(appellant_id, decision.id, decided, answer.outcome, answer.answer, answer.content);
        outbound::notify(&mut *conn, &notice).await?;
        Audit::by(staff, "appeal.answered")
            .appeal(appeal_id, decision)
            .reason(answer.answer)
            .before(serde_json::json!({ "action_id": decision.id, "action": action_name(decided) }))
            .after(serde_json::json!({
                "outcome": outcome_name(answer.outcome),
                "replaced_by": answer.replacement.map(|action| action.id),
                "content": answer.content.map(return_name),
                "note": answer.note,
            }))
            .record(&mut *conn)
            .await?;
        Ok(Some(AnsweredAppeal {
            appellant_id,
            decided,
            outcome: answer.outcome,
            answer: answer.answer.to_owned(),
            content: answer.content,
        }))
    }

    /// Mails the answer to somebody who cannot read a notification: the account
    /// is suspended, or was until this answer. In the transaction of the answer,
    /// after what it changes.
    pub(crate) async fn mail_answer(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        answered: &AnsweredAppeal,
    ) -> AppResult<()> {
        let target = match Target::load(&mut **tx, answered.appellant_id).await {
            Ok(target) => target,
            Err(error) if error.is_not_found() => return Ok(()),
            Err(error) => return Err(error),
        };
        if target.banned_at.is_none() && !matches!(answered.decided, SUSPEND | BAN) {
            return Ok(());
        }
        let expires_at: Option<Option<DateTime<Utc>>> =
            sqlx::query_scalar("SELECT expires_at FROM user_suspensions WHERE user_id = $1 AND ended_at IS NULL")
                .bind(target.id)
                .fetch_optional(&mut **tx)
                .await?;
        let standing = match target.banned_at {
            None => notices::Standing::Free,
            Some(_) => match expires_at.flatten() {
                Some(until) => notices::Standing::SuspendedUntil(until),
                None => notices::Standing::Banned,
            },
        };
        let mail = notices::appeal_answered_mail(
            &target.locale,
            &target.time_zone,
            answered.decided,
            answered.outcome,
            &answered.answer,
            answered.content,
            standing,
        );
        self.queue_mail(tx, &target, mail).await
    }

    /// Forgets what a removal took and tells the domains. `false` when nothing
    /// of it was kept, or it came back.
    pub(crate) async fn let_go_of(
        &self,
        conn: &mut PgConnection,
        action_id: Uuid,
        actor: Option<Uuid>,
    ) -> AppResult<bool> {
        let gone = takedown::forget(&mut *conn, action_id).await?;
        for content in &gone {
            core_events::emit(&mut *conn, EXPUNGED_TOPIC, Key::of("subject", content.subject_id), actor, content)
                .await?;
        }
        Ok(!gone.is_empty())
    }

    /// Lets go of what was removed once nobody can appeal for it any more: the
    /// time is over and no appeal is open. Returns how much. Safe to run from
    /// several workers at once.
    pub async fn let_go_of_final_takedowns(&self) -> AppResult<u64> {
        let mut turns = Turns::new("letting go of content past appeal");
        turns.took("takedowns given back", takedown::forget_restored(&self.core.db, RESTORED_DAYS).await);
        let due: Vec<Uuid> = sqlx::query_scalar(
            "SELECT t.action_id FROM content_takedowns t LEFT JOIN moderation_actions a ON a.id = t.action_id
             WHERE t.part_of IS NULL AND t.restored_at IS NULL AND (a.appeal_days IS NULL OR a.created_at + make_interval(days => a.appeal_days) <= now())
               AND NOT EXISTS (SELECT 1 FROM moderation_appeals p WHERE p.action_id = t.action_id AND p.answered_at IS NULL)
             ORDER BY t.taken_at",
        )
        .fetch_all(&self.core.db)
        .await?;
        let mut gone = 0;
        for action_id in due {
            gone += u64::from(turns.took(action_id, self.let_go_of_final(action_id).await).unwrap_or(false));
        }
        turns.end().map(|()| gone)
    }

    async fn let_go_of_final(&self, action_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        // An appeal is filed under this lock, and only while there is time.
        sqlx::query("SELECT 1 FROM moderation_actions WHERE id = $1 FOR UPDATE")
            .bind(action_id)
            .execute(&mut *tx)
            .await?;
        let open: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM moderation_appeals WHERE action_id = $1 AND answered_at IS NULL)",
        )
        .bind(action_id)
        .fetch_one(&mut *tx)
        .await?;
        let gone = !open && self.let_go_of(&mut tx, action_id, None).await?;
        tx.commit().await?;
        Ok(gone)
    }
}

/// Days a reversed takedown is remembered: every domain has put its rows back
/// long before.
const RESTORED_DAYS: i32 = 7;

/// What carrying a verdict out came to.
#[derive(Default)]
struct Done {
    replacement: Option<ActionRow>,
    /// To announce after the commit.
    changed: Option<AccountChanged>,
    /// REMOVE_CONTENT only.
    content: Option<Return>,
}

pub(crate) fn kind_of(action: &ActionRow) -> ModerationActionKind {
    buffa::EnumValue::<ModerationActionKind>::from(action.kind)
        .as_known()
        .unwrap_or(ModerationActionKind::MODERATION_ACTION_KIND_UNSPECIFIED)
}

pub(crate) fn content_return(content: Return) -> ContentReturn {
    match content {
        Return::Now => ContentReturn::CONTENT_RETURN_SHOWN_AGAIN,
        Return::Waits(_) => ContentReturn::CONTENT_RETURN_WAITS,
        Return::Never => ContentReturn::CONTENT_RETURN_NEVER,
    }
}

/// The takedown it waits for.
fn waits_on(content: Return) -> Option<Uuid> {
    match content {
        Return::Waits(waits) => Some(waits.on),
        Return::Now | Return::Never => None,
    }
}

/// The same for the audit log.
fn return_name(content: Return) -> &'static str {
    match content {
        Return::Now => "shown_again",
        Return::Waits(_) => "waits",
        Return::Never => "never",
    }
}

/// Stable lowercase name of an outcome, for the audit log and the export.
pub(crate) fn outcome_name(outcome: AppealOutcome) -> &'static str {
    match outcome {
        UPHELD => "upheld",
        REVERSED => "reversed",
        CHANGED => "changed",
        AppealOutcome::APPEAL_OUTCOME_UNSPECIFIED => "unspecified",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const NONE: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_UNSPECIFIED;

    fn verdict(outcome: AppealOutcome, to: ModerationActionKind, seconds: i64) -> AppResult<Verdict> {
        Verdict::parse(outcome.into(), "確認しました", "", to.into(), seconds)
    }

    fn decision(kind: ModerationActionKind, days: Option<i64>) -> ActionRow {
        let created_at = Utc::now() - chrono::Duration::days(2);
        ActionRow {
            expires_at: days.map(|days| created_at + chrono::Duration::days(days)),
            created_at,
            ..ActionRow::sample(kind)
        }
    }

    #[test]
    fn an_answer_has_words_and_only_a_change_names_what_comes_instead() {
        assert_eq!(Verdict::parse(UPHELD.into(), " ", "", NONE.into(), 0).unwrap_err().reason, "REASON_REQUIRED");
        let unspecified = AppealOutcome::APPEAL_OUTCOME_UNSPECIFIED;
        assert_eq!(verdict(unspecified, NONE, 0).unwrap_err().reason, "OUTCOME_INVALID");
        assert!(verdict(UPHELD, NONE, 0).unwrap().change.is_none());
        assert_eq!(verdict(REVERSED, WARN, 0).unwrap_err().reason, "CHANGE_INVALID");
        assert_eq!(verdict(CHANGED, NONE, 0).unwrap_err().reason, "CHANGE_INVALID");
        assert_eq!(verdict(CHANGED, BAN, 0).unwrap_err().reason, "CHANGE_INVALID");
        assert_eq!(verdict(CHANGED, SUSPEND, 0).unwrap_err().reason, "SUSPENSION_DURATION_INVALID");
        assert_eq!(verdict(CHANGED, WARN, 86_400).unwrap_err().reason, "SUSPENSION_DURATION_INVALID");
    }

    #[test]
    fn a_change_is_milder_than_the_decision() {
        let day = 86_400;
        let refused = |to, seconds, decided: &ActionRow| {
            verdict(CHANGED, to, seconds).unwrap().shortened_until(decided, Utc::now()).unwrap_err().reason
        };
        assert_eq!(refused(WARN, 0, &decision(WARN, None)), "CHANGE_INVALID");
        assert_eq!(refused(WARN, 0, &decision(HOLD, None)), "CHANGE_INVALID");
        assert_eq!(refused(SUSPEND, 7 * day, &decision(REMOVE_CONTENT, None)), "CHANGE_INVALID");
        // Longer than the original, or over before it is given.
        assert_eq!(refused(SUSPEND, 10 * day, &decision(SUSPEND, Some(7))), "CHANGE_INVALID");
        assert_eq!(refused(SUSPEND, day, &decision(BAN, None)), "CHANGE_INVALID");

        let ban = decision(BAN, None);
        let until = verdict(CHANGED, SUSPEND, 7 * day).unwrap().shortened_until(&ban, Utc::now()).unwrap();
        assert_eq!(until, Some(ban.created_at + chrono::Duration::days(7)), "counted from when it began");
        for decided in [decision(REMOVE_CONTENT, None), decision(SUSPEND, Some(7)), decision(BAN, None)] {
            assert_eq!(verdict(CHANGED, WARN, 0).unwrap().shortened_until(&decided, Utc::now()).unwrap(), None);
        }
    }
}
