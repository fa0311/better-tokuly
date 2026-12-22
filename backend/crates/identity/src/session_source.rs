//! What core asks about sessions and accounts on every request it has no
//! record for ([`tokuly_core::session_state`]), and the two proofs of a
//! change that such a record must follow.
//!
//! A function that changes what a record says on a transaction returns
//! [`AccountChanged`] or [`RevokedSessions`]; whoever commits hands it to
//! [`Identity::account_changed`] or [`Identity::sessions_revoked`]. The
//! compiler warns about one that is dropped.
use async_trait::async_trait;
use chrono::NaiveDate;
use tokuly_core::{
    prelude::*,
    session_state::{AccountRecord, SessionRecord, SessionSource},
};

use crate::Identity;

/// The roles, the birthdate, the time zone or the confirmed address of an
/// account changed. Once that is committed, call [`Identity::account_changed`].
#[derive(Debug, PartialEq, Eq)]
#[must_use = "after the commit, hand it to `Identity::account_changed`: until then requests go by the old state"]
pub struct AccountChanged(Uuid);

impl AccountChanged {
    pub(crate) fn of(user_id: Uuid) -> Self {
        Self(user_id)
    }
}

/// Sessions that were revoked. Once that is committed, call
/// [`Identity::sessions_revoked`].
#[derive(Debug, PartialEq, Eq)]
#[must_use = "after the commit, hand it to `Identity::sessions_revoked`: until then their access tokens go on working"]
pub struct RevokedSessions(Vec<Uuid>);

impl RevokedSessions {
    pub(crate) fn of(session_ids: Vec<Uuid>) -> Self {
        Self(session_ids)
    }

    pub fn count(&self) -> usize {
        self.0.len()
    }
}

impl Identity {
    /// The next request of the account, on any of its sessions and in every
    /// process, goes by what is stored now. Call it after the commit.
    pub async fn account_changed(&self, changed: AccountChanged) {
        self.core.tokens.forget_accounts(&[changed.0]).await;
    }

    /// The access tokens of sessions that were just revoked are refused from
    /// their next request on, in every process, and so are those of the web
    /// sessions linked to them (the database revoked those with them:
    /// `sessions_revoke_linked`). Call it after the commit, never while a
    /// transaction is open (it reads through the pool).
    pub async fn sessions_revoked(&self, revoked: RevokedSessions) -> AppResult<()> {
        let RevokedSessions(ids) = revoked;
        if ids.is_empty() {
            return Ok(());
        }
        self.core.tokens.forget_sessions(&ids).await;
        // A linked session revoked longer ago than an access token lives
        // has no token left to refuse.
        let linked: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM sessions
             WHERE linked_to = ANY($1) AND (revoked_at IS NULL OR revoked_at > now() - make_interval(secs => $2))",
        )
        .bind(&ids)
        .bind(tokuly_core::auth::ACCESS_TOKEN_TTL.as_secs_f64())
        .fetch_all(&self.core.db)
        .await?;
        self.core.tokens.forget_sessions(&linked).await;
        Ok(())
    }
}

/// [`SessionSource`] by this domain's tables.
pub(crate) struct Source(pub(crate) Identity);

#[async_trait]
impl SessionSource for Source {
    async fn session(&self, session_id: Uuid) -> AppResult<Option<SessionRecord>> {
        let row: Option<(Uuid, bool)> =
            sqlx::query_as("SELECT user_id, revoked_at IS NOT NULL FROM sessions WHERE id = $1")
                .bind(session_id)
                .fetch_optional(&self.0.core.db)
                .await?;
        Ok(row.map(|(user_id, revoked)| SessionRecord { user_id, revoked }))
    }

    async fn account(&self, user_id: Uuid) -> AppResult<Option<AccountRecord>> {
        #[derive(sqlx::FromRow)]
        struct Row {
            roles: Vec<String>,
            birthdate: Option<NaiveDate>,
            time_zone: String,
            confirmed: bool,
            has_owner: bool,
        }
        let row: Option<Row> = sqlx::query_as(
            "SELECT roles, birthdate, time_zone, email_verified_at IS NOT NULL AS confirmed,
                    bot_owner_id IS NOT NULL AS has_owner
             FROM users WHERE id = $1 AND deleted_at IS NULL",
        )
        .bind(user_id)
        .fetch_optional(&self.0.core.db)
        .await?;
        Ok(row.map(|row| AccountRecord {
            roles: row.roles,
            young_until: self.0.too_young_until(row.birthdate, &row.time_zone),
            unverified: !row.has_owner && self.0.held_for_email(row.confirmed),
        }))
    }

    async fn cut_off(&self) -> AppResult<Option<Time>> {
        Ok(sqlx::query_scalar("SELECT made_before FROM session_cut_off").fetch_optional(&self.0.core.db).await?)
    }
}

#[cfg(test)]
mod tests {
    use std::path::{Path, PathBuf};

    fn sources(dir: &Path, found: &mut Vec<PathBuf>) {
        for entry in std::fs::read_dir(dir).unwrap().map(|entry| entry.unwrap().path()) {
            if entry.is_dir() {
                sources(&entry, found);
            } else if entry.extension().is_some_and(|extension| extension == "rs") {
                found.push(entry);
            }
        }
    }

    fn begins_a_function(line: &str) -> bool {
        let line = line.trim_start();
        !line.starts_with("//") && line.split('(').next().is_some_and(|head| head.split(' ').any(|word| word == "fn"))
    }

    /// The statement of a line on: up to the end of its string.
    fn statement(lines: &[&str]) -> String {
        let text = lines.join("\n");
        let start = text.find("UPDATE ").unwrap();
        text[start..].split('"').next().unwrap().to_owned()
    }

    /// Whether requests go by what `sql` changes.
    fn changes_a_record(sql: &str) -> bool {
        // What is set, not what the statement looks for.
        let set = sql.split(" WHERE ").next().unwrap();
        let sets = |column: &str| set.split([' ', ',', '\n']).any(|word| word == column);
        (sql.starts_with("UPDATE users")
            && ["roles", "birthdate", "time_zone", "email_verified_at"].into_iter().any(sets))
            || (sql.starts_with("UPDATE sessions") && sets("revoked_at"))
    }

    /// Every function that changes what a record says has one of the two
    /// proofs of it in hand (which the compiler then sees through).
    #[test]
    fn whoever_changes_what_a_session_may_do_says_so() {
        let crates = Path::new(env!("CARGO_MANIFEST_DIR")).parent().unwrap();
        let mut files = Vec::new();
        for domain in std::fs::read_dir(crates).unwrap().map(|entry| entry.unwrap().path()) {
            // The test kit makes accounts before it signs them in.
            if !domain.ends_with("testkit") && domain.join("src").is_dir() {
                sources(&domain.join("src"), &mut files);
            }
        }
        let (mut changes, mut silent) = (0, Vec::new());
        for file in files {
            let text = std::fs::read_to_string(&file).unwrap();
            let lines: Vec<&str> = text.lines().take_while(|line| !line.starts_with("#[cfg(test)]")).collect();
            for (at, line) in lines.iter().enumerate() {
                let writes = line.contains("UPDATE users") || line.contains("UPDATE sessions");
                if !writes || line.trim_start().starts_with("//") || !changes_a_record(&statement(&lines[at..])) {
                    continue;
                }
                changes += 1;
                let from = lines[..at].iter().rposition(|line| begins_a_function(line)).unwrap_or(0);
                let to = lines[at..].iter().position(|line| begins_a_function(line)).map_or(lines.len(), |n| at + n);
                let function = lines[from..to].join("\n");
                if !["AccountChanged", "RevokedSessions"].into_iter().any(|proof| function.contains(proof)) {
                    silent.push(format!("{}:{}", file.display(), at + 1));
                }
            }
        }
        assert!(changes >= 12, "only {changes} statements found: does the guard still read them?");
        assert!(silent.is_empty(), "nobody is told of these changes: {silent:#?}");
    }
}
