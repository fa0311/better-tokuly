//! The move from JetStream to PostgreSQL: jobs queued on the bus by the release
//! before are carried over to the table.
use tokio_util::sync::CancellationToken;

use super::{EnqueueOptions, JobOptions, Jobs, Kind, put};
use crate::error::AppResult;

impl Jobs {
    /// Carries every job of kind `K` that is or arrives on the bus over to the
    /// PostgreSQL queue, until cancelled. Instances of the release before
    /// still put jobs there while an upgrade is rolled out, and dead letters
    /// of theirs are redriven there.
    ///
    /// A job is taken off the bus when it is in the table. Should the process
    /// die in between, it is carried over twice: jobs may run twice.
    ///
    /// For one release: written on 2026-12-23, to be removed in the release
    /// after the one that ships it, together with this module, the call in
    /// [`super::worker`], the kinds' [`Kind::WAS_ON_THE_BUS`], the durable
    /// consumers `job-…` of those kinds, and its line in
    /// `docs/agents/release.md`.
    pub(super) async fn carry_over_from_bus<K: Kind>(self, cancel: CancellationToken) {
        let db = self.db.clone();
        // More tries than a job had on the bus: only the database can fail here.
        let options = JobOptions { max_deliver: 20, ..Default::default() };
        self.read_queue(K::KIND, options, cancel, false, move |payload: K::Payload| {
            let db = db.clone();
            async move { carry_over::<K>(&db, &payload).await }
        })
        .await;
    }
}

async fn carry_over<K: Kind>(db: &sqlx::PgPool, payload: &K::Payload) -> AppResult<()> {
    let mut tx = db.begin().await?;
    put::<K>(&mut tx, std::slice::from_ref(payload), EnqueueOptions::default()).await?;
    tx.commit().await?;
    Ok(())
}
