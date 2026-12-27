//! The moderation log: every action taken against an account or a piece of
//! content. An account's moderation history is the entries targeting it.
use std::collections::HashMap;

use chrono::{DateTime, Utc};
use sqlx::{PgConnection, Postgres, QueryBuilder};
use tokuly_core::prelude::*;
use tokuly_proto::{
    admin::{AppealState, ModerationAction, ModerationActionKind},
    common::{SubjectRef, UserSummary},
};

use crate::{
    Admin,
    logs::{push_page, push_told},
    staff::Staff,
};

macro_rules! action_columns {
    () => {
        "id, shown_id, shown_at, untimed, kind, moderator_id, target_user_id, target_hidden, subject_type, subject_id, subject_title, case_id, reason, note, expires_at, created_at, \
         CASE WHEN kind IN (2, 3, 4, 5, 8, 9) AND target_user_id IS NOT NULL \
              THEN created_at + make_interval(days => appeal_days) END AS appeal_until, undone_at, \
         (SELECT p.id FROM moderation_appeals p WHERE p.action_id = moderation_actions.id) AS appeal_id, \
         COALESCE((SELECT CASE WHEN p.answered_at IS NOT NULL THEN 3 WHEN p.taken_at IS NOT NULL THEN 2 ELSE 1 END \
                   FROM moderation_appeals p WHERE p.action_id = moderation_actions.id), 0) AS appeal_state"
    };
}
pub(crate) use action_columns;

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct ActionRow {
    pub id: Uuid,
    /// The ID and the time the log shows (`logs.rs`): of an `untimed` entry a
    /// random one, and the day.
    pub shown_id: Uuid,
    pub shown_at: DateTime<Utc>,
    pub untimed: bool,
    pub kind: i32,
    pub moderator_id: Option<Uuid>,
    pub target_user_id: Option<Uuid>,
    /// The target is the hidden author of anonymous content (`owners.rs`).
    pub target_hidden: bool,
    pub subject_type: Option<i32>,
    pub subject_id: Option<Uuid>,
    pub subject_title: String,
    pub case_id: Option<Uuid>,
    pub reason: String,
    pub note: String,
    pub expires_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    /// Until when the target may appeal; `None` for never.
    pub appeal_until: Option<DateTime<Utc>>,
    /// Reversed or changed by an appeal, or the held upload was released.
    pub undone_at: Option<DateTime<Utc>>,
    pub appeal_id: Option<Uuid>,
    /// `AppealState as i32`.
    pub appeal_state: i32,
}

impl ActionRow {
    pub fn is(&self, kind: ModerationActionKind) -> bool {
        self.kind == kind as i32
    }

    /// An entry against nobody about nothing, for tests to fill in.
    #[cfg(test)]
    pub fn sample(kind: ModerationActionKind) -> Self {
        Self {
            id: Uuid::now_v7(),
            shown_id: Uuid::now_v7(),
            shown_at: Utc::now(),
            untimed: false,
            kind: kind as i32,
            moderator_id: None,
            target_user_id: None,
            target_hidden: false,
            subject_type: None,
            subject_id: None,
            subject_title: String::new(),
            case_id: None,
            reason: String::new(),
            note: String::new(),
            expires_at: None,
            created_at: Utc::now(),
            appeal_until: None,
            undone_at: None,
            appeal_id: None,
            appeal_state: 0,
        }
    }

    /// `(SubjectType as i32, id)` of the content concerned.
    pub fn subject(&self) -> Option<(i32, Uuid)> {
        self.subject_type.zip(self.subject_id)
    }
}

/// How much of a log entry about anonymous content a view may show.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Shown {
    /// Everything, the sanctioned account included.
    All,
    /// The entry without the account it was taken against, and without
    /// anything that could be matched against that account's own record:
    /// no expiry, no reason or note, only the day.
    WithoutTarget,
    /// The entry of a day that is untold to the reader (`logs.rs`): what was
    /// done, by whom and when, and nothing that leads to a person.
    WithoutPerson,
}

impl ActionRow {
    fn people(&self, shown: Shown) -> impl Iterator<Item = Uuid> {
        [self.moderator_id, self.target_user_id.filter(|_| shown == Shown::All)].into_iter().flatten()
    }

    pub fn to_proto(&self, people: &HashMap<Uuid, UserSummary>, shown: Shown) -> ModerationAction {
        let person = |id: Option<Uuid>| id.and_then(|id| people.get(&id).cloned());
        let untold = shown == Shown::WithoutPerson;
        let subject = match (self.subject_type, self.subject_id) {
            // Without an ID: an account that is erased.
            (Some(subject_type), id) if !untold => Some(SubjectRef {
                r#type: subject_type.into(),
                id: id.map(|id| id.to_string()).unwrap_or_default(),
                ..Default::default()
            }),
            _ => None,
        };
        let opaque = shown == Shown::WithoutTarget;
        // Whoever is named the author is told when it was too.
        let day_only = self.untimed && !(self.target_hidden && shown == Shown::All);
        let text = |text: &str| if opaque || untold { String::new() } else { text.to_owned() };
        let id = |id: Option<Uuid>| id.filter(|_| !untold).map(|id| id.to_string()).unwrap_or_default();
        ModerationAction {
            id: self.shown_id.to_string(),
            kind: self.kind.into(),
            moderator: person(self.moderator_id).into(),
            target_user: person(self.target_user_id.filter(|_| shown == Shown::All)).into(),
            target_withheld: opaque,
            day_withheld: untold,
            subject: subject.into(),
            subject_title: if untold { String::new() } else { self.subject_title.clone() },
            case_id: id(self.case_id),
            reason: text(&self.reason),
            note: text(&self.note),
            expires_at: opt_ts(self.expires_at.filter(|_| !opaque && !untold)),
            created_at: ts(if day_only { self.shown_at } else { self.created_at }),
            day_only,
            undone_at: opt_ts(self.undone_at.map(|at| if opaque { crate::logs::day_of(at) } else { at })),
            appeal_id: id(self.appeal_id),
            appeal_state: buffa::EnumValue::<AppealState>::from(self.appeal_state),
            ..Default::default()
        }
    }
}

/// A log entry about to be written.
#[derive(Debug)]
pub(crate) struct NewAction<'a> {
    pub kind: ModerationActionKind,
    /// `None` for automatic actions.
    pub moderator_id: Option<Uuid>,
    pub target_user_id: Option<Uuid>,
    /// The target is the hidden author of anonymous content.
    pub target_hidden: bool,
    /// `(SubjectType as i32, id)` of the content concerned.
    pub subject: Option<(i32, Uuid)>,
    pub subject_title: &'a str,
    pub case_id: Option<Uuid>,
    pub reason: &'a str,
    pub note: &'a str,
    pub expires_at: Option<DateTime<Utc>>,
    /// Days the target has to appeal; `None`: they cannot.
    pub appeal_days: Option<i32>,
    /// The decision this one takes the place of.
    pub replaces: Option<Uuid>,
    /// The log says the day, not the moment (`logs.rs`); always so of a hidden target.
    pub untimed: bool,
}

impl<'a> NewAction<'a> {
    pub fn new(kind: ModerationActionKind, moderator_id: Option<Uuid>) -> Self {
        Self {
            kind,
            moderator_id,
            target_user_id: None,
            target_hidden: false,
            subject: None,
            subject_title: "",
            case_id: None,
            reason: "",
            note: "",
            expires_at: None,
            appeal_days: None,
            replaces: None,
            untimed: false,
        }
    }

    pub fn untimed(mut self) -> Self {
        self.untimed = true;
        self
    }

    /// The target may appeal for `days`; without a target nobody can.
    pub fn appealable(mut self, days: i32) -> Self {
        self.appeal_days = Some(days);
        self
    }

    /// Answers an appeal in the place of `action_id`, for good.
    pub fn replacing(mut self, action_id: Option<Uuid>) -> Self {
        self.replaces = action_id;
        self
    }

    /// The target is the author of content that hides its author.
    pub fn hidden_target(mut self, hidden: bool) -> Self {
        self.target_hidden = hidden;
        self
    }

    pub fn target(mut self, user_id: Option<Uuid>) -> Self {
        self.target_user_id = user_id;
        self
    }

    /// `(SubjectType as i32, id)` of what the action is about.
    pub fn subject(mut self, subject: Option<(i32, Uuid)>, title: &'a str) -> Self {
        self.subject = subject;
        self.subject_title = title;
        self
    }

    pub fn case(mut self, case_id: Option<Uuid>) -> Self {
        self.case_id = case_id;
        self
    }

    pub fn texts(mut self, reason: &'a str, note: &'a str) -> Self {
        self.reason = reason;
        self.note = note;
        self
    }

    pub fn expires(mut self, expires_at: Option<DateTime<Utc>>) -> Self {
        self.expires_at = expires_at;
        self
    }

    /// Appends the entry to the moderation log. A target that was erased
    /// meanwhile is not named, nor is it as the subject (1, an account), and
    /// the title goes with it: their erasure finds the entry by its target.
    pub async fn insert(self, conn: &mut PgConnection) -> AppResult<ActionRow> {
        Ok(sqlx::query_as(concat!(
            "INSERT INTO moderation_actions (kind, moderator_id, target_user_id, subject_type, subject_id, subject_title, case_id, reason, note, expires_at, target_hidden, replaces, appeal_days, untimed)
             SELECT $1, $2, person.id, $4, CASE WHEN $4 = 1 THEN existing_account($5) ELSE $5 END,
                    CASE WHEN $3 IS NULL OR person.id IS NOT NULL THEN $6 ELSE '' END, $7, $8, $9, $10, $11, $12, $13, $14
             FROM (SELECT existing_account($3) AS id) person RETURNING ",
            action_columns!()
        ))
        .bind(self.kind as i32)
        .bind(self.moderator_id)
        .bind(self.target_user_id)
        .bind(self.subject.map(|s| s.0))
        .bind(self.subject.map(|s| s.1))
        .bind(self.subject_title)
        .bind(self.case_id)
        .bind(self.reason)
        .bind(self.note)
        .bind(self.expires_at)
        .bind(self.target_hidden)
        .bind(self.replaces)
        .bind(self.appeal_days.filter(|_| self.target_user_id.is_some() && self.replaces.is_none()))
        .bind(self.untimed)
        .fetch_one(conn)
        .await?)
    }
}

/// Filters of `ModerationService.ListModerationActions`.
#[derive(Debug, Default)]
pub(crate) struct ActionFilter {
    pub target_user_id: Option<Uuid>,
    pub moderator_id: Option<Uuid>,
    /// `ModerationActionKind as i32`; 0 = any.
    pub kind: i32,
    pub case_id: Option<Uuid>,
}

impl Admin {
    /// One page of the moderation log, newest first. The history of one account
    /// has no entry about its anonymous content: the entry itself would say
    /// whose it was. Left out by the query, since a page that comes short, or
    /// empty with a cursor to the next, would say that there is one.
    /// The days that are `untold` to `staff` are left out for the same reason.
    pub(crate) async fn list_actions(
        &self,
        staff: &Staff,
        filter: &ActionFilter,
        page: &Page,
    ) -> AppResult<(Vec<ActionRow>, tokuly_proto::common::PageInfo)> {
        let mut query: QueryBuilder<Postgres> =
            QueryBuilder::new(concat!("SELECT ", action_columns!(), " FROM moderation_actions WHERE true"));
        if let Some(user_id) = filter.target_user_id {
            query.push(" AND NOT target_hidden AND target_user_id = ").push_bind(user_id);
            push_told(&mut query, "moderator_id", staff, &self.untold_days_of(staff, user_id).await?);
        }
        if let Some(moderator_id) = filter.moderator_id {
            query.push(" AND moderator_id = ").push_bind(moderator_id);
        }
        if filter.kind != 0 {
            query.push(" AND kind = ").push_bind(filter.kind);
        }
        if let Some(case_id) = filter.case_id {
            query.push(" AND case_id = ").push_bind(case_id);
        }
        push_page(&mut query, "shown_id", page)?;
        let mut rows: Vec<ActionRow> = query.build_query_as().fetch_all(&self.core.db).await?;
        let info = page.finish(&mut rows, |r| (r.shown_at, r.shown_id));
        Ok((rows, info))
    }

    /// Log entries as the answer to the change that wrote them, with
    /// moderator and target resolved. The author of anonymous content is
    /// not named (`owners.rs`): the moderator acted on the post, not on a
    /// person they were shown.
    pub(crate) async fn actions_to_proto(&self, rows: &[ActionRow]) -> AppResult<Vec<ModerationAction>> {
        let shown: Vec<Shown> =
            rows.iter().map(|row| if row.target_hidden { Shown::WithoutTarget } else { Shown::All }).collect();
        self.actions_shown(rows, &shown).await
    }

    pub(crate) async fn action_to_proto(&self, row: &ActionRow) -> AppResult<ModerationAction> {
        Ok(self.actions_to_proto(std::slice::from_ref(row)).await?.remove(0))
    }

    /// Log entries as the log or a history shows them: also without the people
    /// of a day that is untold to `staff`.
    pub(crate) async fn log_listed(&self, staff: &Staff, rows: &[ActionRow]) -> AppResult<Vec<ModerationAction>> {
        let untold = self.untold_days(staff, rows.iter().map(|row| row.created_at)).await?;
        let shown: Vec<Shown> = rows
            .iter()
            .map(|row| match row {
                row if row.target_hidden => Shown::WithoutTarget,
                row if untold.hide(staff, row.moderator_id, row.created_at) => Shown::WithoutPerson,
                _ => Shown::All,
            })
            .collect();
        let mut actions = self.actions_shown(rows, &shown).await?;
        Self::without_notes_about(staff, rows, &mut actions);
        Ok(actions)
    }

    /// The entries behind appeals, as their queue shows them. An entry about
    /// anonymous content never names the account it hit, to anyone:
    /// `GetCase` is the one place a hidden author is named (counted and on
    /// record, `owners.rs`).
    pub(crate) async fn actions_listed(&self, staff: &Staff, rows: &[ActionRow]) -> AppResult<Vec<ModerationAction>> {
        let mut actions = self.actions_to_proto(rows).await?;
        Self::without_notes_about(staff, rows, &mut actions);
        Ok(actions)
    }

    /// The log entries of one case in `GetCase`: an anonymous post's author
    /// is named only when the case view named them (`revealed`).
    pub(crate) async fn case_actions(
        &self,
        staff: &Staff,
        rows: &[ActionRow],
        revealed: bool,
    ) -> AppResult<Vec<ModerationAction>> {
        let shown: Vec<Shown> = rows
            .iter()
            .map(|row| if row.target_hidden && !revealed { Shown::WithoutTarget } else { Shown::All })
            .collect();
        let mut actions = self.actions_shown(rows, &shown).await?;
        Self::without_notes_about(staff, rows, &mut actions);
        Ok(actions)
    }

    /// Internal notes are about the account an action hit, written for
    /// other staff: a staff member reads the reason of what was done to
    /// them, not what colleagues noted about it.
    fn without_notes_about(staff: &Staff, rows: &[ActionRow], actions: &mut [ModerationAction]) {
        for (row, action) in rows.iter().zip(actions.iter_mut()) {
            if row.target_user_id == Some(staff.id) {
                action.note.clear();
            }
        }
    }

    async fn actions_shown(&self, rows: &[ActionRow], shown: &[Shown]) -> AppResult<Vec<ModerationAction>> {
        let ids: Vec<Uuid> = rows.iter().zip(shown).flat_map(|(row, shown)| row.people(*shown)).collect();
        let people = tokuly_identity::summaries(&self.core, &ids).await?;
        Ok(rows.iter().zip(shown).map(|(row, shown)| row.to_proto(&people, *shown)).collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn direct_account_actions_have_no_subject_or_case() {
        let (moderator, user) = (Uuid::now_v7(), Uuid::now_v7());
        let row = ActionRow {
            moderator_id: Some(moderator),
            target_user_id: Some(user),
            reason: "spam".into(),
            note: "third strike".into(),
            expires_at: Some(Utc::now()),
            ..ActionRow::sample(ModerationActionKind::MODERATION_ACTION_KIND_SUSPEND)
        };
        let people = HashMap::from([(user, UserSummary { id: user.to_string(), ..Default::default() })]);
        let action = row.to_proto(&people, Shown::All);
        assert_eq!(action.kind, ModerationActionKind::MODERATION_ACTION_KIND_SUSPEND);
        assert!(action.subject.is_unset() && action.case_id.is_empty());
        assert!(action.moderator.is_unset(), "unknown moderators stay unset");
        assert_eq!(action.target_user.as_option().unwrap().id, user.to_string());
        assert!(action.expires_at.is_set());
        assert!(!action.target_withheld);

        // The same entry without the account it hit.
        let withheld = row.to_proto(&people, Shown::WithoutTarget);
        assert!(withheld.target_withheld && withheld.target_user.is_unset());
        assert!(!row.people(Shown::WithoutTarget).any(|id| id == user), "a withheld target is not even looked up");
    }
}
