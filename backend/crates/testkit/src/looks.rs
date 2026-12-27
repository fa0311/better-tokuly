//! Looks and changes of staff in tests that run without the admin domain, whose audit log keeps them otherwise.
use async_trait::async_trait;
use parking_lot::Mutex;
use sqlx::PgConnection;
use tokuly_core::{
    AppResult,
    staff_changes::{Change, ChangeLog},
    staff_looks::{Look, LookLog, Looker},
};

#[derive(Default)]
pub(crate) struct Kept {
    pub looks: Mutex<Vec<(Looker, Look)>>,
    pub changes: Mutex<Vec<(Looker, Change)>>,
}

#[async_trait]
impl LookLog for Kept {
    /// Every call, the repeated ones too: folding them is the audit log's.
    async fn record(&self, by: &Looker, looks: &[Look]) -> AppResult<()> {
        self.looks.lock().extend(looks.iter().map(|look| (by.clone(), look.clone())));
        Ok(())
    }
}

#[async_trait]
impl ChangeLog for Kept {
    /// Also of a transaction that is rolled back afterwards.
    async fn record(&self, _tx: &mut PgConnection, by: &Looker, change: Change) -> AppResult<()> {
        self.changes.lock().push((by.clone(), change));
        Ok(())
    }
}
