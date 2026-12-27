//! Content that is for adults only (`docs/product.md`, "One Tokuly for every
//! age"): whoever posts something may mark it, and so may a moderator. It is
//! shown to its owner and to accounts of 18 and over by their birthdate, to
//! nobody else: not to a younger account, not to one without a birthdate, not
//! to a visitor.
//!
//! A domain keeps the mark on the row of its content: `adults_only`, and
//! `adults_only_by_staff` for a mark its owner cannot take off. It names the
//! table in [`crate::subject::SubjectResolver::marks`], which gives moderation
//! the way to set it ([`mark_by_staff`]) and leaves the content out of every
//! copy another domain shows (search, notifications, the feed, the map:
//! [`crate::subject::Subjects::withheld`]). Its own reads ask here:
//!
//! - in SQL that picks rows with the viewer in `$1`: [`adults_only_shown!`](crate::adults_only_shown);
//! - for one viewer and rows already read: [`may_see`];
//! - for an address somebody opens: [`refused`], once the rest of the
//!   domain's rules would have let them in.
//!
//! What was left out of a list says nothing about it; only the address does.
use std::collections::HashSet;

use futures::future::BoxFuture;
use sqlx::{AssertSqlSafe, PgConnection, PgPool};
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::{
    core::Core,
    error::{AppError, AppResult},
    outbound,
};

/// The reason of the refusal at the address of something for adults.
pub const REASON: &str = "ADULTS_ONLY";

/// Where a domain keeps the mark of one type of subject: a table with the
/// columns `id` and `adults_only`.
#[derive(Debug, Clone, Copy)]
pub struct Marks {
    pub table: &'static str,
    /// The column with the owner, who always sees their own.
    pub owner: &'static str,
    /// A moderator marks it from a case about it; the table then has the
    /// column `adults_only_by_staff` as well. False for what staff change at a
    /// place of its own (emoji).
    pub from_cases: bool,
    /// What the domain keeps in step with the mark of its content (a count of
    /// what is marked): called with the row's ID, its new mark and who changed
    /// it, in the transaction that did, and only when it did change.
    pub follow: Option<Follow>,
}

/// [`Marks::follow`].
pub type Follow = for<'c> fn(&'c mut PgConnection, Uuid, bool, MarkedBy) -> Following<'c>;
pub type Following<'c> = BoxFuture<'c, AppResult<()>>;

/// Who changed a mark.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MarkedBy {
    Owner,
    Staff,
}

/// The row of `id` gets its new mark, and with it what follows from it.
async fn set(conn: &mut PgConnection, marks: Marks, id: Uuid, adults_only: bool, by: MarkedBy) -> AppResult<()> {
    let sql = format!("UPDATE {} SET adults_only = $2 WHERE id = $1", marks.table);
    sqlx::query(AssertSqlSafe(sql)).bind(id).bind(adults_only).execute(&mut *conn).await?;
    match marks.follow {
        Some(follow) => follow(conn, id, adults_only, by).await,
        None => Ok(()),
    }
}

/// Whether `viewer` may see what is for adults only: 18 or over today by their
/// own birthdate (a bot by its owner's).
pub async fn may_see(core: &Core, viewer: Option<Uuid>) -> AppResult<bool> {
    let Some(viewer) = viewer else { return Ok(false) };
    Ok(sqlx::query_scalar("SELECT is_adult($1)").bind(viewer).fetch_one(&core.db).await?)
}

/// Of `people`, those that may be shown something marked as for adults only.
pub async fn who_may_see<'e>(
    db: impl sqlx::Executor<'e, Database = sqlx::Postgres>,
    people: &[Uuid],
) -> AppResult<Vec<Uuid>> {
    if people.is_empty() {
        return Ok(Vec::new());
    }
    Ok(sqlx::query_scalar("SELECT id FROM unnest($1::uuid[]) AS id WHERE is_adult(id)")
        .bind(people)
        .fetch_all(db)
        .await?)
}

/// The answer at the address of something for adults, to somebody who may not
/// see it for that reason alone.
pub fn refused() -> AppError {
    AppError::denied(REASON, "this is for adults only")
}

/// SQL condition: the row in table alias `$t`, whose owner is in column
/// `$owner`, may be shown to the viewer in `$1`, as far as its mark goes.
#[macro_export]
macro_rules! adults_only_shown {
    ($t:literal, $owner:literal) => {
        concat!("(NOT ", $t, ".adults_only OR ", $t, ".", $owner, " = $1 OR is_adult($1))")
    };
}

/// [`adults_only_shown!`] for an alias known when it runs.
pub fn shown(table: &str, owner: &str) -> String {
    format!("(NOT {table}.adults_only OR {table}.{owner} = $1 OR is_adult($1))")
}

/// Of `ids`, those whose mark keeps them from `viewer`.
pub async fn withheld(db: &PgPool, marks: Marks, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashSet<Uuid>> {
    let Marks { table, owner, .. } = marks;
    let sql = format!(
        "SELECT t.id FROM {table} t WHERE t.id = ANY($2) AND t.adults_only AND {} IS NOT TRUE",
        shown("t", owner)
    );
    let ids: Vec<Uuid> = sqlx::query_scalar(AssertSqlSafe(sql)).bind(viewer).bind(ids).fetch_all(db).await?;
    Ok(ids.into_iter().collect())
}

/// The owner marks what they posted, or takes their own mark off (`None`: as
/// it is). Refused for a mark that staff put on it. Everything that shows the
/// subject elsewhere is told in the same transaction.
pub async fn mark_by_owner(
    conn: &mut PgConnection,
    marks: Marks,
    subject_type: SubjectType,
    id: Uuid,
    adults_only: Option<bool>,
) -> AppResult<()> {
    let Some(adults_only) = adults_only else { return Ok(()) };
    let sql = format!("SELECT adults_only, adults_only_by_staff FROM {} WHERE id = $1 FOR UPDATE", marks.table);
    let now: Option<(bool, bool)> = sqlx::query_as(AssertSqlSafe(sql)).bind(id).fetch_optional(&mut *conn).await?;
    let Some((marked, by_staff)) = now else { return Ok(()) };
    if marked == adults_only {
        return Ok(());
    }
    crate::ensure!(
        !by_staff,
        denied,
        "ADULTS_ONLY_BY_STAFF",
        "a moderator marked this as for adults only; the mark stays"
    );
    set(conn, marks, id, adults_only, MarkedBy::Owner).await?;
    tell(conn, subject_type, id, adults_only).await
}

/// A moderator marks a subject, or takes back such a mark (then the owner's
/// own is gone as well: they may set it again). False when it is gone.
pub async fn mark_by_staff(
    conn: &mut PgConnection,
    marks: Marks,
    subject_type: SubjectType,
    id: Uuid,
    adults_only: bool,
) -> AppResult<bool> {
    let sql = format!("SELECT adults_only FROM {} WHERE id = $1 FOR UPDATE", marks.table);
    let now: Option<bool> = sqlx::query_scalar(AssertSqlSafe(sql)).bind(id).fetch_optional(&mut *conn).await?;
    let Some(marked) = now else { return Ok(false) };
    let sql = format!("UPDATE {} SET adults_only_by_staff = $2 WHERE id = $1", marks.table);
    sqlx::query(AssertSqlSafe(sql)).bind(id).bind(adults_only).execute(&mut *conn).await?;
    if marked != adults_only {
        set(conn, marks, id, adults_only, MarkedBy::Staff).await?;
    }
    tell(conn, subject_type, id, adults_only).await?;
    Ok(true)
}

/// Tells whoever shows the subject elsewhere that its mark changed.
async fn tell(conn: &mut PgConnection, subject_type: SubjectType, id: Uuid, adults_only: bool) -> AppResult<()> {
    match adults_only {
        true => outbound::subject_restricted(conn, subject_type, id).await,
        false => outbound::subject_unrestricted(conn, subject_type, id).await,
    }
}
