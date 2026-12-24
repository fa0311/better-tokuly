//! PostgreSQL pool and migrations.
use std::time::Duration;

use sqlx::{PgExecutor, PgPool, postgres::PgPoolOptions};

use crate::events::Written;

/// The pool of a process. `written` hears of each connection that comes
/// back, and with it of the end of a transaction.
pub(crate) async fn connect(url: &str, max_connections: u32, written: Written) -> anyhow::Result<PgPool> {
    PgPoolOptions::new()
        .max_connections(max_connections)
        .min_connections(1)
        .acquire_timeout(Duration::from_secs(10))
        .idle_timeout(Duration::from_secs(300))
        .after_release(move |_, _| {
            written.returned();
            Box::pin(async { Ok(true) })
        })
        .connect(url)
        .await
        .map_err(|e| anyhow::anyhow!("cannot connect to PostgreSQL: {e}"))
}

/// The schema of the job queue ([`crate::jobs`]), which its library migrates
/// itself: to the version of the library in this binary, or not at all when
/// the database is there already. Before ours, which queue jobs.
pub async fn migrate_jobs(pool: &PgPool) -> anyhow::Result<()> {
    graphile_worker::WorkerUtils::new(pool.clone(), "graphile_worker")
        .migrate()
        .await
        .map_err(|e| anyhow::anyhow!("the schema of the job queue was not migrated: {e}"))
}

/// Applies pending migrations: those of the job queue, then ours from `migrator` (embedded by the server binary). Safe to run from several processes at once
/// (sqlx takes an advisory lock).
pub async fn migrate(pool: &PgPool, migrator: &sqlx::migrate::Migrator) -> anyhow::Result<()> {
    migrate_jobs(pool).await?;
    migrator.run(pool).await.map_err(|e| anyhow::anyhow!("database migration failed: {e}"))?;
    check_enqueue_jobs(pool).await
}

/// Refuses to go on when `enqueue_jobs`, which writes to the tables of the job
/// queue's library, was written for another schema than the library has now.
/// It stands for all we do with those tables: the statements of
/// [`crate::jobs`] are compared with the library when its comment is moved on.
/// Both are of the database: a process of the release before, started after an
/// upgrade, finds the two of the upgrade.
pub async fn check_enqueue_jobs(db: impl PgExecutor<'_>) -> anyhow::Result<()> {
    let (library, function): (Option<i32>, Option<i32>) = sqlx::query_as(
        "SELECT (SELECT max(id) FROM graphile_worker.migrations),
                (SELECT substring(obj_description(oid, 'pg_proc') FROM 'migration ([0-9]+)')::int
                 FROM pg_proc WHERE oid = to_regproc('enqueue_jobs'))",
    )
    .fetch_one(db)
    .await?;
    anyhow::ensure!(
        library.is_some() && library == function,
        "the job queue's library is at migration {library:?}, but enqueue_jobs writes to its tables as of {function:?}: \
         compare the function with the library's add_jobs, and the SQL in core/src/jobs with its tables, and replace \
         the function in a migration of its own"
    );
    Ok(())
}

/// Cheap liveness check for readiness probes.
pub async fn ping(pool: &PgPool) -> bool {
    sqlx::query_scalar::<_, i32>("SELECT 1").fetch_one(pool).await.is_ok()
}

/// `text` matched literally inside a `LIKE` / `ILIKE` pattern: the
/// wildcards `%` and `_` and the escape character `\` (PostgreSQL's default
/// `ESCAPE`) are escaped.
pub fn like_literal(text: &str) -> String {
    let mut escaped = String::with_capacity(text.len());
    for c in text.chars() {
        if matches!(c, '\\' | '%' | '_') {
            escaped.push('\\');
        }
        escaped.push(c);
    }
    escaped
}

/// A `LIKE` pattern matching values that contain `text`.
pub fn like_contains(text: &str) -> String {
    format!("%{}%", like_literal(text))
}

/// A `LIKE` pattern matching values that start with `text`.
pub fn like_prefix(text: &str) -> String {
    format!("{}%", like_literal(text))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn like_wildcards_and_the_escape_are_literal() {
        assert_eq!(like_literal("50%"), "50\\%");
        assert_eq!(like_literal("a_b"), "a\\_b");
        assert_eq!(like_literal("C:\\"), "C:\\\\");
        assert_eq!(like_literal("\\%_"), "\\\\\\%\\_");
        assert_eq!(like_literal("夜に駆ける"), "夜に駆ける");
        assert_eq!(like_contains("100%_達成\\"), "%100\\%\\_達成\\\\%");
        assert_eq!(like_prefix("a_"), "a\\_%");
        assert_eq!(like_contains(""), "%%");
    }
}
