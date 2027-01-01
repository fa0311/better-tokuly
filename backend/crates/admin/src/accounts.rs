//! Accounts as staff see them.
//!
//! Staff list and search every account, including suspended and deleted ones,
//! which identity's public lookups hide, so this reads `users` itself. It is
//! read-only; every change goes through `tokuly_identity::Identity`.
use std::collections::HashSet;

use chrono::{DateTime, Utc};
use sqlx::{Postgres, QueryBuilder};
use tokuly_core::{db, mail::address_spelling, names, prelude::*};
use tokuly_proto::admin::{AccountState, AdminUser, Suspension};

use crate::{Admin, logs::day_of, staff::Staff};

/// Roles identity accepts.
pub(crate) const ROLES: &[&str] = &["admin", "moderator", "staff"];

/// Longest search query.
const QUERY_MAX_CHARS: usize = 100;

macro_rules! admin_user_select {
    () => {
        "SELECT u.id, u.email::text AS email, u.email_verified_at, u.roles, u.locale, u.banned_at, u.ban_reason,
            u.deletion_scheduled_at, u.deleted_at, u.created_at,
            CASE WHEN u.bot THEN NULL ELSE u.birthdate_shown END AS birthdate,
            sp.id AS suspension_id, sp.reason AS suspension_reason, sp.moderator_id AS suspension_moderator_id,
            sp.created_at AS suspension_started_at, sp.expires_at AS suspension_expires_at, sp.case_id AS suspension_case_id
     FROM users u
     LEFT JOIN user_suspensions sp ON sp.user_id = u.id AND sp.ended_at IS NULL"
    };
}

#[derive(Debug, sqlx::FromRow)]
pub(crate) struct AdminUserRow {
    pub id: Uuid,
    pub email: Option<String>,
    pub email_verified_at: Option<DateTime<Utc>>,
    pub roles: Vec<String>,
    pub locale: String,
    pub banned_at: Option<DateTime<Utc>>,
    pub ban_reason: String,
    pub deletion_scheduled_at: Option<DateTime<Utc>>,
    pub deleted_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    pub birthdate: Option<chrono::NaiveDate>,
    pub suspension_id: Option<Uuid>,
    pub suspension_reason: Option<String>,
    pub suspension_moderator_id: Option<Uuid>,
    pub suspension_started_at: Option<DateTime<Utc>>,
    pub suspension_expires_at: Option<DateTime<Utc>>,
    pub suspension_case_id: Option<Uuid>,
}

impl AdminUserRow {
    /// When the suspension in force began; identity's own column for one from
    /// outside the console.
    fn suspended_at(&self) -> Option<DateTime<Utc>> {
        self.suspension_started_at.or(self.banned_at)
    }

    /// Deleted wins over suspended, which wins over a pending deletion.
    pub fn state(&self) -> AccountState {
        if self.deleted_at.is_some() {
            AccountState::ACCOUNT_STATE_DELETED
        } else if self.banned_at.is_some() {
            AccountState::ACCOUNT_STATE_SUSPENDED
        } else if self.deletion_scheduled_at.is_some() {
            AccountState::ACCOUNT_STATE_DELETION_SCHEDULED
        } else {
            AccountState::ACCOUNT_STATE_ACTIVE
        }
    }
}

/// How a search query is matched.
#[derive(Debug, PartialEq, Eq)]
pub(crate) enum UserQuery {
    /// Newest accounts.
    All,
    Id(Uuid),
    /// Exact address or its beginning.
    Email(String),
    /// Part of a handle or display name.
    Name(String),
}

impl UserQuery {
    pub fn parse(input: &str) -> AppResult<Self> {
        let query = input.trim();
        ensure!(query.chars().count() <= QUERY_MAX_CHARS, invalid, "QUERY_TOO_LONG", "search query is too long");
        if query.is_empty() {
            return Ok(Self::All);
        }
        if let Ok(id) = Uuid::parse_str(query) {
            return Ok(Self::Id(id));
        }
        // `@handle` is a handle; `name@host` is an email address.
        if query.contains('@') && !query.starts_with('@') {
            // The start of an address is enough, so a domain may still be half typed.
            return Ok(Self::Email(address_spelling(query).unwrap_or_else(|| query.to_owned())));
        }
        let name = query.trim_start_matches('@');
        Ok(if name.is_empty() { Self::All } else { Self::Name(name.to_owned()) })
    }
}

/// Filters of `UserAdminService.SearchUsers`.
#[derive(Debug)]
pub(crate) struct UserFilter {
    pub query: UserQuery,
    pub state: AccountState,
    /// One of [`ROLES`], or empty.
    pub role: String,
    pub verified_only: bool,
}

impl Admin {
    /// One page of accounts matching the filter, newest first.
    pub(crate) async fn search_accounts(
        &self,
        filter: &UserFilter,
        page: &Page,
    ) -> AppResult<(Vec<AdminUserRow>, tokuly_proto::common::PageInfo)> {
        let mut query: QueryBuilder<Postgres> = QueryBuilder::new(admin_user_select!());
        query.push(" WHERE true");
        match &filter.query {
            UserQuery::All => {}
            UserQuery::Id(id) => {
                query.push(" AND u.id = ").push_bind(*id);
            }
            UserQuery::Email(email) => {
                query.push(" AND (u.email = ").push_bind(email.clone()).push("::citext OR u.email::text ILIKE ");
                query.push_bind(db::like_prefix(email)).push(")");
            }
            UserQuery::Name(name) => {
                let pattern = db::like_contains(&names::plain(name));
                query.push(" AND (u.handle::text ILIKE ").push_bind(pattern.clone());
                query.push(" OR normalize(u.display_name, NFKC) ILIKE ").push_bind(pattern).push(")");
            }
        }
        match filter.state {
            AccountState::ACCOUNT_STATE_UNSPECIFIED => {}
            AccountState::ACCOUNT_STATE_ACTIVE => {
                query.push(" AND u.deleted_at IS NULL AND u.banned_at IS NULL AND u.deletion_scheduled_at IS NULL");
            }
            AccountState::ACCOUNT_STATE_SUSPENDED => {
                query.push(" AND u.deleted_at IS NULL AND u.banned_at IS NOT NULL");
            }
            AccountState::ACCOUNT_STATE_DELETION_SCHEDULED => {
                query.push(" AND u.deleted_at IS NULL AND u.banned_at IS NULL AND u.deletion_scheduled_at IS NOT NULL");
            }
            AccountState::ACCOUNT_STATE_DELETED => {
                query.push(" AND u.deleted_at IS NOT NULL");
            }
        }
        if !filter.role.is_empty() {
            query.push(" AND ").push_bind(filter.role.clone()).push(" = ANY(u.roles)");
        }
        if filter.verified_only {
            query.push(" AND u.verified");
        }
        if let Some(after) = page.decode::<Uuid>()? {
            query.push(" AND u.id < ").push_bind(after);
        }
        query.push(" ORDER BY u.id DESC LIMIT ").push_bind(page.fetch());
        let mut rows: Vec<AdminUserRow> = query.build_query_as().fetch_all(&self.core.db).await?;
        let info = page.finish(&mut rows, |r| r.id);
        Ok((rows, info))
    }

    /// One account, including deleted ones, or `USER_NOT_FOUND`.
    pub(crate) async fn account(&self, user_id: Uuid) -> AppResult<AdminUserRow> {
        sqlx::query_as(concat!(admin_user_select!(), " WHERE u.id = $1"))
            .bind(user_id)
            .fetch_optional(&self.core.db)
            .await?
            .or_not_found("USER_NOT_FOUND", "user not found")
    }

    /// Accounts as a list shows them: enough to find one, and nothing that is a
    /// look at the person (`GetUser` is, and goes on record).
    pub(crate) async fn accounts_listed(&self, staff: &Staff, rows: &[AdminUserRow]) -> AppResult<Vec<AdminUser>> {
        let accounts = self.accounts_to_proto(staff, rows).await?;
        Ok(accounts
            .into_iter()
            .map(|account| AdminUser {
                user: account.user,
                roles: account.roles,
                state: account.state,
                suspension: account.suspension,
                created_at: account.created_at,
                deletion_scheduled_at: account.deletion_scheduled_at,
                deleted_at: account.deleted_at,
                ..Default::default()
            })
            .collect())
    }

    /// Accounts as API messages, with summaries and suspending moderators
    /// resolved. Of a suspension that began on a day that is untold to `staff`
    /// (`logs.rs`) only that day is told, and the day it ends.
    pub(crate) async fn accounts_to_proto(&self, staff: &Staff, rows: &[AdminUserRow]) -> AppResult<Vec<AdminUser>> {
        let untold = self.untold_days(staff, rows.iter().filter_map(AdminUserRow::suspended_at)).await?;
        let withheld = |row: &AdminUserRow| {
            row.suspended_at().is_some_and(|at| untold.hide(staff, row.suspension_moderator_id, at))
        };
        let ids: Vec<Uuid> = rows
            .iter()
            .flat_map(|r| [Some(r.id), r.suspension_moderator_id.filter(|_| !withheld(r))])
            .flatten()
            .collect();
        let people = tokuly_identity::summaries(&self.core, &ids).await?;
        let accounts: Vec<Uuid> = rows.iter().map(|r| r.id).collect();
        let signed_in = tokuly_identity::activity::signed_in(&self.core, &accounts).await?;
        let hidden = self.hidden_suspension_cases(rows).await?;
        Ok(rows
            .iter()
            .map(|row| {
                let state = row.state();
                let signed_in = signed_in.get(&row.id).copied().unwrap_or_default();
                // A suspension imposed for an anonymous post does not say which
                // post: that would name its author. It reads like a direct one.
                let secret = row.suspension_case_id.is_some_and(|case_id| hidden.contains(&case_id));
                // An account locked outside the console has no suspension row;
                // identity's own columns still say when and why.
                let suspension = (state == AccountState::ACCOUNT_STATE_SUSPENDED).then(|| {
                    if withheld(row) {
                        return Suspension {
                            day_withheld: true,
                            started_at: opt_ts(row.suspended_at().map(day_of)),
                            expires_at: opt_ts(row.suspension_expires_at.map(day_of)),
                            permanent: row.suspension_expires_at.is_none(),
                            ..Default::default()
                        };
                    }
                    Suspension {
                        id: row.suspension_id.map(|id| id.to_string()).unwrap_or_default(),
                        reason: row.suspension_reason.clone().unwrap_or_else(|| row.ban_reason.clone()),
                        moderator: row.suspension_moderator_id.and_then(|id| people.get(&id).cloned()).into(),
                        started_at: opt_ts(row.suspended_at()),
                        expires_at: opt_ts(row.suspension_expires_at),
                        permanent: row.suspension_expires_at.is_none(),
                        case_id: row
                            .suspension_case_id
                            .filter(|_| !secret)
                            .map(|id| id.to_string())
                            .unwrap_or_default(),
                        ..Default::default()
                    }
                });
                AdminUser {
                    user: people.get(&row.id).cloned().into(),
                    email: row.email.clone().unwrap_or_default(),
                    email_verified: row.email_verified_at.is_some(),
                    roles: row.roles.clone(),
                    state: state.into(),
                    suspension: suspension.into(),
                    created_at: ts(row.created_at),
                    deletion_scheduled_at: opt_ts(row.deletion_scheduled_at),
                    deleted_at: opt_ts(row.deleted_at),
                    last_active_at: opt_ts(signed_in.last_active_at),
                    active_session_count: signed_in.sessions as i32,
                    locale: row.locale.clone(),
                    birthdate: row.birthdate.map(|d| d.to_string()).unwrap_or_default(),
                    ..Default::default()
                }
            })
            .collect())
    }

    /// Whether the suspension of `user_id` began on a day that is untold to
    /// `staff`: they see that it is suspended, and not why or by whom.
    pub(crate) async fn is_suspension_untold(&self, staff: &Staff, user_id: Uuid) -> AppResult<bool> {
        let row = self.account(user_id).await?;
        let Some(at) = row.suspended_at() else { return Ok(false) };
        Ok(self.untold_days(staff, [at]).await?.hide(staff, row.suspension_moderator_id, at))
    }

    /// The current staff view of one account.
    pub(crate) async fn admin_user(&self, staff: &Staff, user_id: Uuid) -> AppResult<AdminUser> {
        let row = self.account(user_id).await?;
        Ok(self.accounts_to_proto(staff, std::slice::from_ref(&row)).await?.remove(0))
    }

    /// The cases behind these accounts' suspensions that are about an
    /// anonymous post.
    async fn hidden_suspension_cases(&self, rows: &[AdminUserRow]) -> AppResult<HashSet<Uuid>> {
        let case_ids: Vec<Uuid> = rows.iter().filter_map(|row| row.suspension_case_id).collect();
        if case_ids.is_empty() {
            return Ok(HashSet::new());
        }
        let hidden: Vec<Uuid> =
            sqlx::query_scalar("SELECT id FROM moderation_cases WHERE id = ANY($1) AND owner_hidden")
                .bind(&case_ids)
                .fetch_all(&self.core.db)
                .await?;
        Ok(hidden.into_iter().collect())
    }
}

/// Validates and normalizes a role list: known roles only, sorted, no duplicates.
pub(crate) fn normalize_roles(roles: &[String]) -> AppResult<Vec<String>> {
    let mut normalized = Vec::with_capacity(roles.len());
    for role in roles {
        let role = role.trim();
        ensure!(ROLES.contains(&role), invalid, "ROLE_INVALID", "unknown role {role:?}");
        if !normalized.iter().any(|r| r == role) {
            normalized.push(role.to_owned());
        }
    }
    normalized.sort();
    Ok(normalized)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn queries_are_classified() {
        let id = Uuid::now_v7();
        assert_eq!(UserQuery::parse("  ").unwrap(), UserQuery::All);
        assert_eq!(UserQuery::parse(&id.to_string()).unwrap(), UserQuery::Id(id));
        assert_eq!(UserQuery::parse("alice@example.com").unwrap(), UserQuery::Email("alice@example.com".into()));
        for (typed, searched) in [
            ("mei@とくりー.ゆき.com", "mei@xn--y8j6b9ett.xn--w8j2f.com"),
            ("mei@とくりー", "mei@xn--y8j6b9ett"),
            // The start of `mei@1und1.example`, not an IP address.
            ("mei@1", "mei@1"),
        ] {
            assert_eq!(UserQuery::parse(typed).unwrap(), UserQuery::Email(searched.into()));
        }
        assert_eq!(UserQuery::parse("alice@").unwrap(), UserQuery::Email("alice@".into()));
        assert_eq!(UserQuery::parse("@alice").unwrap(), UserQuery::Name("alice".into()));
        assert_eq!(UserQuery::parse("ありす").unwrap(), UserQuery::Name("ありす".into()));
        assert_eq!(UserQuery::parse("@").unwrap(), UserQuery::All);
        assert_eq!(UserQuery::parse(&"x".repeat(QUERY_MAX_CHARS + 1)).unwrap_err().reason, "QUERY_TOO_LONG");
    }

    #[test]
    fn roles_are_validated_sorted_and_deduplicated() {
        let roles = normalize_roles(&["moderator".into(), " admin ".into(), "moderator".into()]).unwrap();
        assert_eq!(roles, vec!["admin".to_owned(), "moderator".to_owned()]);
        assert!(normalize_roles(&[]).unwrap().is_empty());
        assert_eq!(normalize_roles(&["root".into()]).unwrap_err().reason, "ROLE_INVALID");
    }

    fn row() -> AdminUserRow {
        AdminUserRow {
            id: Uuid::now_v7(),
            email: None,
            email_verified_at: None,
            roles: vec![],
            locale: "ja".into(),
            banned_at: None,
            ban_reason: String::new(),
            deletion_scheduled_at: None,
            deleted_at: None,
            created_at: Utc::now(),
            birthdate: None,
            suspension_id: None,
            suspension_reason: None,
            suspension_moderator_id: None,
            suspension_started_at: None,
            suspension_expires_at: None,
            suspension_case_id: None,
        }
    }

    #[test]
    fn account_state_has_a_precedence() {
        let now = Some(Utc::now());
        assert_eq!(row().state(), AccountState::ACCOUNT_STATE_ACTIVE);
        assert_eq!(
            AdminUserRow { deletion_scheduled_at: now, ..row() }.state(),
            AccountState::ACCOUNT_STATE_DELETION_SCHEDULED
        );
        assert_eq!(
            AdminUserRow { banned_at: now, deletion_scheduled_at: now, ..row() }.state(),
            AccountState::ACCOUNT_STATE_SUSPENDED
        );
        assert_eq!(
            AdminUserRow { banned_at: now, deleted_at: now, ..row() }.state(),
            AccountState::ACCOUNT_STATE_DELETED
        );
    }
}
