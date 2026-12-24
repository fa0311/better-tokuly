//! Work that a request starts and that ends whoever leaves.
//!
//! A client that hangs up (the page is left, a query is cancelled) drops its
//! request at whatever `await` it had reached, and nothing after that `await`
//! runs. A database transaction undoes itself then. A lock or a mark kept
//! anywhere else does not: it stays until it expires, and whoever comes next
//! is turned away by nobody. So what takes such a mark takes it, works and
//! gives it back inside [`to_end`]. For the marks in Valkey
//! [`Cache::locked`](crate::cache::Cache::locked) and
//! [`Cache::claimed`](crate::cache::Cache::claimed) do all of it.
use tracing::Instrument as _;

use crate::error::AppResult;

/// Runs `work` to its end, also when the caller stops waiting for it.
pub async fn to_end<T: Send + 'static>(work: impl Future<Output = AppResult<T>> + Send + 'static) -> AppResult<T> {
    tokio::spawn(work.in_current_span()).await?
}
