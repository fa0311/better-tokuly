//! Looks of staff in tests that run without the admin domain, whose audit log keeps them otherwise.
use async_trait::async_trait;
use parking_lot::Mutex;
use tokuly_core::{
    AppResult,
    staff_looks::{Look, LookLog, Looker},
};

#[derive(Default)]
pub(crate) struct Kept(pub Mutex<Vec<(Looker, Look)>>);

#[async_trait]
impl LookLog for Kept {
    /// Every call, the repeated ones too: folding them is the audit log's.
    async fn record(&self, by: &Looker, looks: &[Look]) -> AppResult<()> {
        self.0.lock().extend(looks.iter().map(|look| (by.clone(), look.clone())));
        Ok(())
    }
}
