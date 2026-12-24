//! How much there is of everything: the numbers staff see on the dashboard.
//!
//! The admin domain shows them and depends on no domain that has content. So
//! each domain says at start what of its own is worth a number
//! ([`ContentTables::register`]), and the counting is done here, one way for
//! all.
use parking_lot::RwLock;
use sqlx::PgPool;

use crate::error::AppResult;

/// Tables larger than this are reported from the planner's row estimate
/// instead of an exact (and slow) `count(*)`.
const EXACT_COUNT_LIMIT: i64 = 1_000_000;

#[derive(Default)]
pub struct ContentTables(RwLock<Vec<(&'static str, &'static str)>>);

/// How many rows there are of one kind of content.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ContentCount {
    /// The name clients know it by.
    pub name: &'static str,
    pub count: i64,
    /// The planner's estimate.
    pub approximate: bool,
}

impl ContentTables {
    /// The content of a domain that is counted: the name clients know it by
    /// (the web has the words for it, `dashboard.content.names`), and the
    /// domain's table.
    pub fn register(&self, tables: &[(&'static str, &'static str)]) {
        self.0.write().extend_from_slice(tables);
    }

    /// Counts what the domains registered, in the order they did.
    pub async fn count(&self, db: &PgPool) -> AppResult<Vec<ContentCount>> {
        let registered = self.0.read().clone();
        let mut counts = Vec::with_capacity(registered.len());
        for (name, table) in registered {
            // -1 before the first ANALYZE.
            let estimate: i64 = sqlx::query_scalar(
                "SELECT greatest(reltuples, 0)::bigint FROM pg_class WHERE oid = ('public.' || $1::text)::regclass",
            )
            .bind(table)
            .fetch_one(db)
            .await?;
            let approximate = estimate > EXACT_COUNT_LIMIT;
            let count = if approximate {
                estimate
            } else {
                // `table` is a domain's constant, never input.
                sqlx::query_scalar(sqlx::AssertSqlSafe(format!("SELECT count(*) FROM public.{table}")))
                    .fetch_one(db)
                    .await?
            };
            counts.push(ContentCount { name, count, approximate });
        }
        Ok(counts)
    }
}
