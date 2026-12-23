//! A worker process that a test can kill.
use tokuly_core::{Core, config::Config, jobs::JobKind};

/// A process with a core and jobs of its own, on a runtime of its own.
/// Ending it is what `kill -9` does: nothing it runs goes any further, its
/// connections break, and nothing is handed back.
pub struct Process {
    runtime: Option<tokio::runtime::Runtime>,
}

impl Process {
    /// Takes jobs of the kinds that `declare` returns, as it declared them.
    pub async fn start(cfg: Config, declare: impl FnOnce(&Core) -> Vec<JobKind> + Send + 'static) -> Self {
        let runtime = tokio::runtime::Builder::new_multi_thread()
            .worker_threads(2)
            .enable_all()
            .build()
            .expect("testkit: a runtime for another process");
        let started = runtime.spawn(async move {
            let core = Core::connect(cfg).await.expect("testkit: another process connects");
            for kind in declare(&core) {
                core.jobs.start_kind(kind, &core.shutdown);
            }
            // It ends with the runtime, not with this block.
            std::mem::forget(core);
        });
        started.await.expect("testkit: another process starts");
        Self { runtime: Some(runtime) }
    }

    /// Drops it.
    pub fn kill(self) {}
}

impl Drop for Process {
    fn drop(&mut self) {
        if let Some(runtime) = self.runtime.take() {
            runtime.shutdown_background();
        }
    }
}
