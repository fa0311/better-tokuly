//! The audit log: one row per administrative action.
//!
//! Every state-changing admin RPC writes an [`Audit`] entry in the same
//! transaction as the change, so the log can never disagree with what
//! happened. Entries record who acted, on what, why, and (where it is
//! meaningful) the state before and after as JSON.
//!
//! Looks of staff at one person come from every domain through
//! `tokuly_core::staff_looks`, and changes of staff outside this domain through
//! `tokuly_core::staff_changes`: this is the log of both ([`Looks`], [`Changes`]).
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use chrono::{DateTime, Utc};
use serde_json::Value;
use sqlx::{PgConnection, PgExecutor, PgPool, Postgres, QueryBuilder};
use tokuly_core::{
    db,
    prelude::*,
    staff_changes::{Change, ChangeLog, Mark},
    staff_looks::{Look, LookLog, Looker},
};
use tokuly_proto::admin::AuditEntry;

use crate::{
    Admin,
    actions::ActionRow,
    cases::CaseRow,
    logs::{UntoldDays, push_page, push_since, push_told},
    staff::Staff,
};

/// `target_type` of the entries about access blocks.
pub(crate) const ACCESS_BLOCK: &str = "access_block";

/// An audit entry under construction: `Audit::by(&staff, "user.suspended").user(id).reason(..).record(&mut *tx)`.
#[derive(Debug)]
pub(crate) struct Audit {
    actor_id: Option<Uuid>,
    ip: String,
    action: &'static str,
    target_type: &'static str,
    target_id: String,
    target_user_id: Option<Uuid>,
    /// `(SubjectType as i32, id)` of the anonymous post the entry is about,
    /// whose author `target_user_id` is.
    hidden_subject: Option<(i32, Uuid)>,
    reason: String,
    before: Option<Value>,
    after: Option<Value>,
    /// The log says the day, not the moment (`logs.rs`); always so of a hidden subject.
    untimed: bool,
    /// Of the request that does it: its change is on record once this is written.
    change: Mark,
}

impl Audit {
    /// An action performed by a staff member.
    pub fn by(staff: &Staff, action: &'static str) -> Self {
        Self { change: staff.change.clone(), ..Self::new(Some(staff.id), staff.ip.clone(), action) }
    }

    /// An action the system performed on its own (expired suspensions,
    /// bootstrap configuration).
    pub fn system(action: &'static str) -> Self {
        Self::new(None, String::new(), action)
    }

    fn new(actor_id: Option<Uuid>, ip: String, action: &'static str) -> Self {
        Self {
            actor_id,
            ip,
            action,
            target_type: "",
            target_id: String::new(),
            target_user_id: None,
            hidden_subject: None,
            reason: String::new(),
            before: None,
            after: None,
            untimed: false,
            change: Mark::default(),
        }
    }

    pub fn untimed(mut self) -> Self {
        self.untimed = true;
        self
    }

    /// The action targets an account.
    pub fn user(mut self, user_id: Uuid) -> Self {
        self.target_type = "user";
        self.target_id = user_id.to_string();
        self.target_user_id = Some(user_id);
        self
    }

    /// The action targets a moderation case (and the owner of its content).
    pub fn case(mut self, case: &CaseRow) -> Self {
        self.target_type = "case";
        self.target_id = case.id.to_string();
        self.target_user_id = case.subject_owner_id;
        self.for_case(Some(case))
    }

    /// The action targets a piece of content owned by `owner`, who is its
    /// hidden author when `owner_hidden`.
    pub fn subject(mut self, subject_type: i32, subject_id: Uuid, owner: Option<Uuid>, owner_hidden: bool) -> Self {
        self.target_type = "subject";
        self.target_id = format!("{subject_type}:{subject_id}");
        self.target_user_id = owner;
        self.hidden_subject = owner_hidden.then_some((subject_type, subject_id));
        self
    }

    /// The action is the outcome of `case`: when its content hides its
    /// author, the entry is marked as being about them.
    pub fn for_case(mut self, case: Option<&CaseRow>) -> Self {
        if let Some(case) = case.filter(|case| case.owner_hidden) {
            self.hidden_subject = case.subject();
        }
        self
    }

    /// The entry is about what `action` was: when that was about content that
    /// hides its author, so is this.
    pub fn about_hidden(mut self, action: &ActionRow) -> Self {
        if action.target_hidden {
            self.hidden_subject = action.subject();
        }
        self
    }

    /// The action is about an appeal, and concerns who sent it.
    pub fn appeal(mut self, appeal_id: Uuid, action: &ActionRow) -> Self {
        self.target_type = "appeal";
        self.target_id = appeal_id.to_string();
        self.target_user_id = action.target_user_id;
        self.about_hidden(action)
    }

    /// The first-admin bootstrap for the configured `address`, which
    /// promoted `user_id`.
    pub fn bootstrap(mut self, address: &str, user_id: Uuid) -> Self {
        self.target_type = "bootstrap";
        self.target_id = address.to_owned();
        self.target_user_id = Some(user_id);
        self
    }

    pub fn flag(mut self, name: &str) -> Self {
        self.target_type = "flag";
        self.target_id = name.to_owned();
        self
    }

    /// A server setting (`ServerSettingsService`), as `section.key`.
    pub fn setting(mut self, section: &str, key: &str) -> Self {
        self.target_type = "setting";
        self.target_id = format!("{section}.{key}");
        self
    }

    /// The dead letters (`SystemService.RedriveDeadLetters`) of consumers
    /// whose name starts with `consumer_prefix`; `*` for all of them.
    pub fn dead_letters(mut self, consumer_prefix: &str) -> Self {
        self.target_type = "dead_letters";
        self.target_id = if consumer_prefix.is_empty() { "*".to_owned() } else { consumer_prefix.to_owned() };
        self
    }

    /// A block of an address or a mail domain. `before` and `after` name it
    /// under `target`, which goes when the block is forgotten
    /// (`Admin::forget_ended_blocks`).
    pub fn access_block(mut self, id: Uuid) -> Self {
        self.target_type = ACCESS_BLOCK;
        self.target_id = id.to_string();
        self
    }

    pub fn announcement(mut self, id: Uuid) -> Self {
        self.target_type = "announcement";
        self.target_id = id.to_string();
        self
    }

    pub fn reason(mut self, reason: impl Into<String>) -> Self {
        self.reason = reason.into();
        self
    }

    pub fn before(mut self, state: Value) -> Self {
        self.before = Some(state);
        self
    }

    pub fn after(mut self, state: Value) -> Self {
        self.after = Some(state);
        self
    }

    /// Writes the entry. Pass the open transaction of the change it describes.
    /// An affected account that is erased is not named, and its ID is not written.
    pub async fn record<'e, E: PgExecutor<'e>>(self, executor: E) -> AppResult<()> {
        sqlx::query(
            "INSERT INTO admin_audit_log (actor_id, action, target_type, target_id, target_user_id, reason, before, after, ip, target_hidden, subject_type, subject_id, untimed)
             SELECT $1, $2, $3, CASE WHEN $3 = 'user' AND person.id IS NULL THEN '' ELSE $4 END, person.id, $6, $7, $8, $9, $10, $11, $12, $13
             FROM (SELECT existing_account($5) AS id) person",
        )
        .bind(self.actor_id)
        .bind(self.action)
        .bind(self.target_type)
        .bind(self.target_id)
        .bind(self.target_user_id)
        .bind(self.reason)
        .bind(self.before)
        .bind(self.after)
        .bind(self.ip)
        .bind(self.hidden_subject.is_some())
        .bind(self.hidden_subject.map(|s| s.0))
        .bind(self.hidden_subject.map(|s| s.1))
        .bind(self.untimed)
        .execute(executor)
        .await?;
        self.change.set();
        Ok(())
    }
}

/// The audit log as the place where changes of staff in other domains are kept.
pub(crate) struct Changes;

#[async_trait]
impl ChangeLog for Changes {
    async fn record(&self, tx: &mut PgConnection, by: &Looker, change: Change) -> AppResult<()> {
        let entry = Audit {
            target_type: change.target_type,
            target_id: change.target_id,
            target_user_id: change.person,
            reason: change.reason,
            before: change.before,
            after: change.after,
            ..Audit::new(Some(by.staff_id), by.ip.clone(), change.kind.action())
        };
        entry.record(tx).await
    }
}

/// The audit log as the place where looks of staff are kept.
pub(crate) struct Looks {
    pub db: PgPool,
}

/// One entry for the calls of an hour: the unique index `admin_audit_log_one_look` decides which are one look,
/// also when they come at once. One at somebody hidden is never one with a look that names whose the thing is: a
/// question has one ID as what its recipient answered and as what its hidden sender asked.
///
/// Where there is no such account any more, the entry says that an account was
/// opened that is erased, and not which: the log does not take back an ID that the
/// erasure took out (`cleanup.rs`). Nothing tells two such looks for one, so each
/// is an entry of its own.
const LOOK: &str = "INSERT INTO admin_audit_log
        (actor_id, action, target_type, target_id, target_user_id, after, ip, target_hidden, subject_type, subject_id, look_hour)
     SELECT $1, $2, $3, CASE WHEN person.unnamed THEN '' ELSE $4 END, person.id, $6, $7, $8, $9, $10,
            CASE WHEN NOT person.unnamed THEN date_trunc('hour', now()) END
     FROM (SELECT id, $3 = 'user' AND id IS NULL AS unnamed FROM (SELECT existing_account($5) AS id) account) person
     ON CONFLICT (target_type, target_id, actor_id, action, look_hour, ip, target_hidden, COALESCE(after, 'null'::jsonb))
        WHERE look_hour IS NOT NULL
     DO UPDATE SET times = admin_audit_log.times + 1, last_at = now()";

#[async_trait]
impl LookLog for Looks {
    async fn record(&self, by: &Looker, looks: &[Look]) -> AppResult<()> {
        let mut tx = self.db.begin().await?;
        for look in looks {
            sqlx::query(LOOK)
                .bind(by.staff_id)
                .bind(look.kind.action())
                .bind(look.target_type)
                .bind(&look.target_id)
                .bind(look.person)
                .bind(&look.part)
                .bind(&by.ip)
                .bind(look.hidden)
                .bind(look.subject.map(|subject| subject.0))
                .bind(look.subject.map(|subject| subject.1))
                .execute(&mut *tx)
                .await?;
        }
        tx.commit().await?;
        Ok(())
    }
}

/// `target_type` of the looks at a community.
const COMMUNITY: &str = "community";

/// What the communities in the log are called: the community domain knows, on
/// which this one does not depend.
#[async_trait]
pub trait CommunityNames: Send + Sync + 'static {
    /// The names of `ids`, the hidden ones and those that were closed too. One
    /// that is gone altogether has none.
    async fn names(&self, ids: &[Uuid]) -> AppResult<HashMap<Uuid, String>>;
}

/// Filters of `SystemService.ListAuditLog`.
#[derive(Debug, Default)]
pub(crate) struct AuditFilter {
    pub actor_id: Option<Uuid>,
    /// Exact action, or a prefix when it ends with a dot (`user.`).
    pub action: String,
    pub target_type: String,
    pub target_id: String,
    pub target_user_id: Option<Uuid>,
    pub since: Option<DateTime<Utc>>,
    pub until: Option<DateTime<Utc>>,
}

#[derive(Debug, sqlx::FromRow)]
pub(crate) struct AuditRow {
    pub id: Uuid,
    pub actor_id: Option<Uuid>,
    pub action: String,
    pub target_type: String,
    pub target_id: String,
    pub target_user_id: Option<Uuid>,
    pub target_hidden: bool,
    pub reason: String,
    pub before: Option<Value>,
    pub after: Option<Value>,
    pub ip: String,
    /// When it was, as far as the log says it: of an `untimed` entry the day.
    pub shown_at: DateTime<Utc>,
    pub untimed: bool,
    pub times: i32,
    pub last_at: Option<DateTime<Utc>>,
}

impl AuditRow {
    /// Whether the entry says whom it is about.
    fn names_person(&self) -> bool {
        !self.target_hidden
            && (self.target_user_id.is_some() || (self.target_type == "user" && !self.target_id.is_empty()))
    }
}

/// What the snapshot of an entry about an anonymous post keeps of what is not a
/// number or a yes or no. Every other text may be something staff wrote, a time,
/// an ID that tells one (of a note, a decision), or the suspension its author's
/// account shows.
const TOLD_OF_HIDDEN: &[&str] =
    &["action", "asset_id", "assignee_id", "case_id", "outcome", "resolved_by", "status", "title"];

/// The snapshot of an entry about an anonymous post, without what could be
/// matched against its author's account or say more than the entry shows. What a
/// new snapshot adds is left out until it is in [`TOLD_OF_HIDDEN`].
fn scrubbed(mut value: Value) -> Value {
    if let Some(object) = value.as_object_mut() {
        object.retain(|key, value| value.is_boolean() || value.is_number() || TOLD_OF_HIDDEN.contains(&key.as_str()));
    }
    value
}

impl Admin {
    /// Hands in who names communities (see [`CommunityNames`]). Call once at
    /// startup; a second call is ignored.
    pub fn set_community_names(&self, names: Arc<dyn CommunityNames>) {
        let _ = self.community_names.set(names);
    }

    /// The names of the communities `rows` are about, by the target's ID.
    async fn names_of_targets(&self, rows: &[AuditRow]) -> AppResult<HashMap<String, String>> {
        let ids: Vec<Uuid> = rows
            .iter()
            .filter(|row| row.target_type == COMMUNITY)
            .filter_map(|row| row.target_id.parse().ok())
            .collect();
        let names = match self.community_names.get() {
            Some(names) if !ids.is_empty() => names.names(&ids).await?,
            _ => return Ok(HashMap::new()),
        };
        Ok(names.into_iter().map(|(id, name)| (id.to_string(), name)).collect())
    }

    /// The account whose history `filter` asks for: named as the person, or as the target.
    pub(crate) async fn audited_person(&self, filter: &AuditFilter) -> AppResult<Option<Uuid>> {
        if filter.target_user_id.is_some() || !["", "user"].contains(&filter.target_type.as_str()) {
            return Ok(filter.target_user_id);
        }
        let Ok(target) = filter.target_id.parse::<Uuid>() else { return Ok(None) };
        Ok(sqlx::query_scalar("SELECT id FROM users WHERE id = $1").bind(target).fetch_optional(&self.core.db).await?)
    }

    /// One page of the audit log, newest first. Where the filter asks for the
    /// history of one account, an entry about an anonymous post would say whose
    /// post it was: the query leaves it out (as in `actions.rs`). Everywhere
    /// else it stands under its day, after what has a time: its place among the
    /// looks and changes of the same staff member would say whom it was about.
    /// The history leaves out the days that are `untold` to `staff` too (`logs.rs`).
    pub(crate) async fn list_audit(
        &self,
        staff: &Staff,
        filter: &AuditFilter,
        untold: &UntoldDays,
        page: &Page,
    ) -> AppResult<Vec<AuditRow>> {
        let mut query: QueryBuilder<Postgres> = QueryBuilder::new(
            "SELECT id, actor_id, action, target_type, target_id, target_user_id, target_hidden, reason, before, after, ip, shown_at, untimed, times, last_at
             FROM admin_audit_log WHERE true",
        );
        if let Some(actor_id) = filter.actor_id {
            query.push(" AND actor_id = ").push_bind(actor_id);
        }
        if let Some(prefix) = filter.action.strip_suffix('.') {
            query.push(" AND action LIKE ").push_bind(format!("{}.%", db::like_literal(prefix)));
        } else if !filter.action.is_empty() {
            query.push(" AND action = ").push_bind(filter.action.clone());
        }
        if !filter.target_type.is_empty() {
            query.push(" AND target_type = ").push_bind(filter.target_type.clone());
        }
        if !filter.target_id.is_empty() {
            query.push(" AND NOT (target_hidden AND target_type = 'user') AND target_id = ");
            query.push_bind(filter.target_id.clone());
        }
        if let Some(user_id) = filter.target_user_id {
            query.push(" AND NOT target_hidden AND target_user_id = ").push_bind(user_id);
        }
        push_told(&mut query, "actor_id", staff, untold);
        if let Some(since) = filter.since {
            push_since(&mut query, since);
        }
        if let Some(until) = filter.until {
            query.push(" AND shown_at < ").push_bind(until);
        }
        push_page(&mut query, "id", page)?;
        Ok(query.build_query_as().fetch_all(&self.core.db).await?)
    }

    /// Audit rows as API messages, with the people involved resolved. An
    /// entry about an anonymous post never names its author (`GetCase` is
    /// the one place that does, `owners.rs`), and one that names a person on a
    /// day that is untold to `staff` comes without them and what would say who
    /// it is (`logs.rs`): left out, the log would lack entries and not say so.
    pub(crate) async fn audit_entries(&self, staff: &Staff, rows: Vec<AuditRow>) -> AppResult<Vec<AuditEntry>> {
        let naming = rows.iter().filter(|row| row.names_person()).map(|row| row.shown_at);
        let untold = self.untold_days(staff, naming).await?;
        let day_withheld: Vec<bool> =
            rows.iter().map(|row| row.names_person() && untold.hide(staff, row.actor_id, row.shown_at)).collect();
        let ids: Vec<Uuid> = rows
            .iter()
            .zip(&day_withheld)
            .flat_map(|(row, day)| [row.actor_id, row.target_user_id.filter(|_| !row.target_hidden && !day)])
            .flatten()
            .collect();
        let people = tokuly_identity::summaries(&self.core, &ids).await?;
        let names = self.names_of_targets(&rows).await?;
        let json = |value: Option<Value>, withheld: bool| {
            value.map(|v| if withheld { scrubbed(v) } else { v }.to_string()).unwrap_or_default()
        };
        Ok(rows
            .into_iter()
            .zip(day_withheld)
            .map(|(row, day_withheld)| (row.target_hidden, day_withheld, row))
            .map(|(withheld, day_withheld, row)| AuditEntry {
                id: row.id.to_string(),
                actor: row.actor_id.and_then(|id| people.get(&id).cloned()).into(),
                action: row.action,
                target_name: names.get(&row.target_id).filter(|_| !day_withheld).cloned().unwrap_or_default(),
                target_id: if day_withheld || (withheld && row.target_type == "user") {
                    String::new()
                } else {
                    row.target_id
                },
                target_type: row.target_type,
                target_user: row
                    .target_user_id
                    .filter(|_| !withheld && !day_withheld)
                    .and_then(|id| people.get(&id).cloned())
                    .into(),
                target_withheld: withheld,
                day_withheld,
                day_only: row.untimed,
                reason: if withheld || day_withheld { String::new() } else { row.reason },
                before_json: json(row.before.filter(|_| !day_withheld), withheld),
                after_json: json(row.after.filter(|_| !day_withheld), withheld),
                ip: row.ip,
                created_at: ts(row.shown_at),
                times: row.times,
                last_at: opt_ts(row.last_at.map(|at| if withheld { crate::logs::day_of(at) } else { at })),
                ..Default::default()
            })
            .collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn targets_fill_the_right_columns() {
        let staff = Staff { id: Uuid::now_v7(), is_admin: true, ip: "203.0.113.9".into(), change: Mark::default() };
        let user = Uuid::now_v7();
        let entry = Audit::by(&staff, "user.suspended").user(user).reason("spam");
        assert_eq!((entry.target_type, entry.target_user_id, entry.actor_id), ("user", Some(user), Some(staff.id)));
        assert_eq!(entry.ip, "203.0.113.9");

        let subject = Uuid::now_v7();
        let entry = Audit::system("content.removed").subject(5, subject, None, false);
        assert_eq!(entry.target_id, format!("5:{subject}"));
        assert!(entry.actor_id.is_none() && entry.target_user_id.is_none());

        let entry = Audit::by(&staff, "flag.updated").flag("new_map");
        assert_eq!((entry.target_type, entry.target_id.as_str()), ("flag", "new_map"));
    }
}
