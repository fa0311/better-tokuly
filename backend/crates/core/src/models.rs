//! Models (ML inference) held in memory only while they are used.
//!
//! The server shares its GPU with video encoding and whatever else runs on
//! the machine, so no model keeps the card's memory while nobody uses it. A
//! [`Model`] loads on its first use (one load at a time; callers that arrive
//! meanwhile wait for it and share it), and [`ModelPolicy::idle`] after the
//! last use has ended it is dropped, which gives its memory back. A use that
//! arrives while the model is being released waits for the release and loads
//! it again. `TOKULY_MODEL_KEEP_LOADED` keeps every model from its first use
//! on. A load that failed answers with its error for [`RETRY_AFTER`] before
//! it is tried again, so a full GPU or a missing library is not retried on
//! every request.
//!
//! Each load and release is logged with its time and the GPU memory it took
//! or gave back, and exported: `tokuly.model.loads` (attributes `model` and
//! `outcome`: `loaded`, `out_of_gpu_memory` or `failed`), `tokuly.model.releases`,
//! `tokuly.model.load_duration` (seconds) and `tokuly.model.gpu_memory` (bytes
//! each loaded model holds). A load that fails for lack of GPU memory is
//! logged with what was free on the cards once it had given up.
use std::{
    collections::HashMap,
    future::Future,
    ops::Deref,
    pin::Pin,
    sync::{Arc, LazyLock, Mutex, MutexGuard, PoisonError, Weak},
    time::Duration,
};

use opentelemetry::{
    KeyValue,
    metrics::{Counter, Histogram},
};
use tokio::time::Instant;

/// When models are released (`TOKULY_MODEL_IDLE_SECONDS`, `TOKULY_MODEL_KEEP_LOADED`).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ModelPolicy {
    /// How long a model stays loaded after its last use.
    pub idle: Duration,
    /// Never release a model once loaded.
    pub keep_loaded: bool,
}

/// How long a failed load answers with its error before it is tried again.
pub const RETRY_AFTER: Duration = Duration::from_secs(60);

type LoadFuture<T> = Pin<Box<dyn Future<Output = anyhow::Result<T>> + Send>>;
type Loader<T> = Box<dyn Fn() -> LoadFuture<T> + Send + Sync>;

/// A model loaded on use and released when idle. Cloning shares it.
pub struct Model<T>(Arc<Inner<T>>);

impl<T> Clone for Model<T> {
    fn clone(&self) -> Self {
        Self(self.0.clone())
    }
}

struct Inner<T> {
    name: &'static str,
    policy: ModelPolicy,
    loader: Loader<T>,
    state: Mutex<State<T>>,
    /// Held while the model is loaded or released: one of them at a time.
    turn: tokio::sync::Mutex<()>,
}

struct State<T> {
    model: Option<Arc<T>>,
    /// Leases not yet dropped: the model is not released under them.
    in_use: usize,
    last_used: Instant,
    /// Until when a failed load answers with its error.
    failed: Option<(Instant, String)>,
    /// Counts loads, so that the idle timer of an earlier load stops.
    generation: u64,
}

impl<T> Inner<T> {
    fn state(&self) -> MutexGuard<'_, State<T>> {
        self.state.lock().unwrap_or_else(PoisonError::into_inner)
    }
}

/// The loaded model, for one use. It is not released while a lease is held;
/// the idle time counts from when the last lease is dropped.
pub struct Lease<T> {
    model: Arc<T>,
    inner: Arc<Inner<T>>,
}

impl<T> Deref for Lease<T> {
    type Target = T;

    fn deref(&self) -> &T {
        &self.model
    }
}

impl<T> Drop for Lease<T> {
    fn drop(&mut self) {
        let mut state = self.inner.state();
        state.in_use -= 1;
        state.last_used = Instant::now();
    }
}

impl<T: Send + Sync + 'static> Model<T> {
    /// A model called `name` in logs and metrics, which `load` loads (on a
    /// blocking thread for its heavy parts) whenever it is needed.
    pub fn new<F, Fut>(name: &'static str, policy: ModelPolicy, load: F) -> Self
    where
        F: Fn() -> Fut + Send + Sync + 'static,
        Fut: Future<Output = anyhow::Result<T>> + Send + 'static,
    {
        metrics::register();
        Self(Arc::new(Inner {
            name,
            policy,
            loader: Box::new(move || Box::pin(load())),
            state: Mutex::new(State { model: None, in_use: 0, last_used: Instant::now(), failed: None, generation: 0 }),
            turn: tokio::sync::Mutex::new(()),
        }))
    }

    /// The model, loaded first if it is not; the error of a load that failed
    /// within [`RETRY_AFTER`].
    pub async fn get(&self) -> anyhow::Result<Lease<T>> {
        if let Some(lease) = self.lease()? {
            return Ok(lease);
        }
        let _turn = self.0.turn.lock().await;
        // Loaded (or failed) by whoever had the turn before.
        if let Some(lease) = self.lease()? {
            return Ok(lease);
        }
        self.load().await
    }

    /// The model if it is loaded now; otherwise `None`, and it starts loading
    /// in the background (unless a load failed within [`RETRY_AFTER`]): for a
    /// caller with something else to do meanwhile.
    pub fn ready(&self) -> Option<Lease<T>> {
        match self.lease() {
            Ok(Some(lease)) => Some(lease),
            Ok(None) => {
                let model = self.clone();
                tokio::spawn(async move { model.get().await.map(drop) });
                None
            }
            Err(_) => None,
        }
    }

    /// Whether the model is in memory now.
    pub fn is_loaded(&self) -> bool {
        self.0.state().model.is_some()
    }

    fn lease(&self) -> anyhow::Result<Option<Lease<T>>> {
        let mut state = self.0.state();
        if let Some(model) = &state.model {
            let model = model.clone();
            state.in_use += 1;
            state.last_used = Instant::now();
            return Ok(Some(Lease { model, inner: self.0.clone() }));
        }
        if let Some((until, error)) = &state.failed
            && Instant::now() < *until
        {
            anyhow::bail!("{error}");
        }
        Ok(None)
    }

    /// Loads the model; the caller holds the turn.
    async fn load(&self) -> anyhow::Result<Lease<T>> {
        let name = self.0.name;
        let before = gpu::memory().await;
        let started = Instant::now();
        let loaded = (self.0.loader)().await;
        let seconds = started.elapsed().as_secs_f64();
        let model = match loaded {
            Ok(model) => model,
            Err(error) => {
                let text = format!("{error:#}");
                if onnx::out_of_gpu_memory(&text) {
                    // Read after the load gave its memory back: what the model would have had.
                    let free = gpu::memory().await.map(|memory| mib(memory.free));
                    metrics::loaded(name, "out_of_gpu_memory", seconds);
                    tracing::warn!(
                        model = name,
                        seconds,
                        gpu_free_mib = free,
                        error = %text,
                        "model could not be loaded: not enough GPU memory"
                    );
                } else {
                    metrics::loaded(name, "failed", seconds);
                    tracing::warn!(model = name, seconds, error = %text, "model could not be loaded");
                }
                self.0.state().failed = Some((Instant::now() + RETRY_AFTER, text));
                return Err(error);
            }
        };
        let held = gpu::taken(before, gpu::memory().await);
        metrics::loaded(name, "loaded", seconds);
        metrics::hold(name, held.unwrap_or(0));
        tracing::info!(model = name, seconds, gpu_mib = held.map(mib), "model loaded");

        let model = Arc::new(model);
        let generation = {
            let mut state = self.0.state();
            state.model = Some(model.clone());
            state.failed = None;
            state.in_use += 1;
            state.last_used = Instant::now();
            state.generation += 1;
            state.generation
        };
        if !self.0.policy.keep_loaded {
            tokio::spawn(release_when_idle(Arc::downgrade(&self.0), generation));
        }
        Ok(Lease { model, inner: self.0.clone() })
    }
}

/// Drops the model of load `generation` once it has been idle for the
/// policy's time, then ends.
async fn release_when_idle<T: Send + Sync + 'static>(inner: Weak<Inner<T>>, generation: u64) {
    loop {
        let deadline = {
            let Some(inner) = inner.upgrade() else { return };
            let state = inner.state();
            if state.generation != generation || state.model.is_none() {
                return;
            }
            // In use: look again later; the lease's end moves `last_used`.
            let from = if state.in_use > 0 { Instant::now() } else { state.last_used };
            from + inner.policy.idle
        };
        tokio::time::sleep_until(deadline).await;

        let Some(inner) = inner.upgrade() else { return };
        // A caller arriving from here on waits for the turn, finds no model and loads a fresh one.
        let _turn = inner.turn.lock().await;
        let model = {
            let mut state = inner.state();
            if state.generation != generation {
                return;
            }
            if state.in_use > 0 || state.last_used.elapsed() < inner.policy.idle {
                continue;
            }
            state.model.take()
        };
        let Some(model) = model else { return };
        let name = inner.name;
        let before = gpu::memory().await;
        // Freeing a session's device memory blocks.
        let _ = tokio::task::spawn_blocking(move || drop(model)).await;
        let freed = gpu::taken(gpu::memory().await, before);
        metrics::released(name);
        metrics::hold(name, 0);
        tracing::info!(model = name, gpu_mib_freed = freed.map(mib), "model released after its idle time");
        return;
    }
}

/// ONNX Runtime, which runs the models.
pub mod onnx {
    use std::{
        path::Path,
        sync::{Mutex, PoisonError},
    };

    use ort::{
        environment::Environment,
        ep::{self, ExecutionProviderDispatch, cuda::ConvAlgorithmSearch},
        session::RunOptions,
    };

    /// The process's ONNX Runtime environment, loaded from `runtime` the first
    /// time. ONNX Runtime allows one environment per process, so every model
    /// shares it and it outlives their sessions: a model released and loaded
    /// again needs it again. It holds no GPU memory itself. A process loads
    /// one library; a later call naming another gets the first.
    pub fn environment(runtime: &Path) -> anyhow::Result<Environment> {
        static ENVIRONMENT: Mutex<Option<Environment>> = Mutex::new(None);
        let mut environment = ENVIRONMENT.lock().unwrap_or_else(PoisonError::into_inner);
        if let Some(environment) = environment.as_ref() {
            return Ok(environment.clone());
        }
        let built = ort::init_from(runtime)
            .map_err(|error| anyhow::anyhow!("ONNX Runtime at {}: {error}", runtime.display()))?
            .with_name("tokuly")
            .with_telemetry(false)
            .build()
            .map_err(|error| anyhow::anyhow!("initialize ONNX Runtime: {error}"))?;
        Ok(environment.insert(built).clone())
    }

    /// The CUDA execution provider every model uses, failing where CUDA cannot
    /// run. Its memory arena holds at most `memory_limit` bytes when one is
    /// given; a model's weights and everything a run allocates come out of it.
    ///
    /// The arena grows by doubling, ONNX Runtime's default. Growing it by what
    /// is asked for instead gives every buffer a region of its own that later,
    /// larger buffers cannot reuse, so a model with large activations ends up
    /// holding far more than it ever uses at once: the cut-out then needed
    /// over 5.2 GB where doubling takes 4.1 GB. cuDNN picks its convolution
    /// algorithms by rule rather than by timing each one, so the memory a run
    /// takes is the same every time; the kernels picked and the speed measured
    /// the same.
    pub fn cuda(memory_limit: Option<usize>) -> ExecutionProviderDispatch {
        let mut cuda = ep::CUDA::default().with_conv_algorithm_search(ConvAlgorithmSearch::Heuristic);
        if let Some(limit) = memory_limit {
            cuda = cuda.with_memory_limit(limit);
        }
        cuda.build().error_on_failure()
    }

    /// Options for a run on the GPU after which the session gives the arena's
    /// free regions back to the card, keeping its weights: between runs the
    /// model then holds its weights only, and each run pays a few hundredths
    /// of a second to take the memory again.
    pub fn freeing_gpu_memory_after() -> ort::Result<RunOptions> {
        let mut options = RunOptions::new()?;
        options.set("memory.enable_memory_arena_shrinkage", "gpu:0")?;
        Ok(options)
    }

    /// Whether `error`, an error of ONNX Runtime as text, says the GPU (or the
    /// session's memory limit) had no room: the arena's wording for the card
    /// and for the limit, CUDA's and cuDNN's.
    pub fn out_of_gpu_memory(error: &str) -> bool {
        [
            "Failed to allocate memory for requested buffer",
            "is smaller than requested bytes",
            "out of memory",
            "CUDNN_STATUS_ALLOC_FAILED",
        ]
        .iter()
        .any(|wording| error.contains(wording))
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn a_full_gpu_is_told_from_other_failures() {
            // As ONNX Runtime 1.32 words them.
            assert!(out_of_gpu_memory(
                "Non-zero status code returned while running Resize node. Name:'/decoder/Resize_7' Status Message: \
                 bfc_arena.cc:360 AllocateRawInternal Failed to allocate memory for requested buffer of size 805306368"
            ));
            // The session's own limit.
            assert!(out_of_gpu_memory(
                "bfc_arena.cc:360 AllocateRawInternal Available memory of 1048576 is smaller than requested bytes of 411041792"
            ));
            assert!(out_of_gpu_memory("CUDA failure 2: out of memory ; GPU=0 ; hostname=h ; file=cuda_allocator.cc"));
            assert!(!out_of_gpu_memory("Load model from weights.onnx failed: Protobuf parsing failed."));
            assert!(!out_of_gpu_memory("CUDA: libcudnn.so.9: cannot open shared object file"));
        }
    }
}

fn mib(bytes: u64) -> u64 {
    bytes / (1024 * 1024)
}

/// The GPU memory still free on the machine's cards, in MiB, where NVML can
/// tell: for the log line of a run that found no room. Blocks for a moment.
pub fn gpu_free_mib() -> Option<u64> {
    gpu::free().map(mib)
}

/// GPU memory, read through NVML where the machine has it.
mod gpu {
    use std::sync::LazyLock;

    use nvml_wrapper::{Nvml, enums::device::UsedGpuMemory};

    static NVML: LazyLock<Option<Nvml>> = LazyLock::new(|| Nvml::init().ok());

    /// Memory used on the GPUs: by this process where NVML can tell (not
    /// inside a container, whose process IDs it does not know), and on the
    /// whole of every card.
    #[derive(Debug, Clone, Copy, PartialEq, Eq)]
    pub(super) struct Memory {
        process: Option<u64>,
        cards: u64,
        /// What the cards have left.
        pub(super) free: u64,
    }

    pub(super) async fn memory() -> Option<Memory> {
        tokio::task::spawn_blocking(read).await.ok().flatten()
    }

    /// What the cards have left, in bytes; blocks for a moment.
    pub(super) fn free() -> Option<u64> {
        read().map(|memory| memory.free)
    }

    fn read() -> Option<Memory> {
        let nvml = NVML.as_ref()?;
        let pid = std::process::id();
        let (mut process, mut cards, mut free) = (None, 0, 0);
        for index in 0..nvml.device_count().ok()? {
            let device = nvml.device_by_index(index).ok()?;
            let memory = device.memory_info().ok()?;
            cards += memory.used;
            free += memory.free;
            for running in device.running_compute_processes().unwrap_or_default() {
                if running.pid == pid
                    && let UsedGpuMemory::Used(bytes) = running.used_gpu_memory
                {
                    *process.get_or_insert(0) += bytes;
                }
            }
        }
        Some(Memory { process, cards, free })
    }

    /// How much more `after` holds than `before`: this process's own memory
    /// where both know it (the process may hold none before its first model),
    /// otherwise the cards' (others may have allocated meanwhile).
    pub(super) fn taken(before: Option<Memory>, after: Option<Memory>) -> Option<u64> {
        let (before, after) = (before?, after?);
        Some(match (before.process, after.process) {
            (before, Some(after)) if before.is_some() || after > 0 => after.saturating_sub(before.unwrap_or(0)),
            _ => after.cards.saturating_sub(before.cards),
        })
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn the_process_counts_where_known_the_cards_otherwise() {
            let memory = |process, cards| Some(Memory { process, cards, free: 0 });
            assert_eq!(taken(memory(None, 100), memory(Some(40), 150)), Some(40), "the first model of the process");
            assert_eq!(taken(memory(Some(40), 100), memory(Some(70), 200)), Some(30));
            assert_eq!(taken(memory(None, 100), memory(None, 130)), Some(30), "in a container");
            assert_eq!(taken(memory(None, 100), memory(None, 90)), Some(0), "someone else freed memory");
            assert_eq!(taken(None, memory(None, 90)), None, "no NVML");
        }
    }
}

mod metrics {
    use super::*;

    static LOADS: LazyLock<Counter<u64>> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .u64_counter("tokuly.model.loads")
            .with_description("Model loads (attribute outcome: loaded, failed)")
            .build()
    });
    static RELEASES: LazyLock<Counter<u64>> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .u64_counter("tokuly.model.releases")
            .with_description("Models released after their idle time")
            .build()
    });
    static LOAD_DURATION: LazyLock<Histogram<f64>> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .f64_histogram("tokuly.model.load_duration")
            .with_unit("s")
            .with_description("Time to load a model, its first run included")
            .build()
    });
    /// The GPU memory each model holds, by name; 0 while it is not loaded.
    static HELD: LazyLock<Mutex<HashMap<&'static str, u64>>> = LazyLock::new(Default::default);
    static GAUGE: LazyLock<()> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .u64_observable_gauge("tokuly.model.gpu_memory")
            .with_unit("By")
            .with_description("GPU memory a model holds while it is loaded")
            .with_callback(|observer| {
                for (name, bytes) in HELD.lock().unwrap_or_else(PoisonError::into_inner).iter() {
                    observer.observe(*bytes, &[KeyValue::new("model", *name)]);
                }
            })
            .build();
    });

    pub(super) fn register() {
        LazyLock::force(&GAUGE);
    }

    pub(super) fn loaded(name: &'static str, outcome: &'static str, seconds: f64) {
        let attributes = [KeyValue::new("model", name), KeyValue::new("outcome", outcome)];
        LOADS.add(1, &attributes);
        LOAD_DURATION.record(seconds, &attributes);
    }

    pub(super) fn released(name: &'static str) {
        RELEASES.add(1, &[KeyValue::new("model", name)]);
    }

    pub(super) fn hold(name: &'static str, bytes: u64) {
        HELD.lock().unwrap_or_else(PoisonError::into_inner).insert(name, bytes);
    }
}

#[cfg(test)]
mod tests {
    use std::sync::atomic::{AtomicUsize, Ordering};

    use super::*;

    const IDLE: Duration = Duration::from_secs(300);

    /// Counts loads and how many models are alive at once.
    #[derive(Default)]
    struct Counts {
        loads: AtomicUsize,
        alive: AtomicUsize,
        most_alive: AtomicUsize,
    }

    struct Fake {
        load: usize,
        counts: Arc<Counts>,
        /// How long dropping it blocks (a session freeing device memory).
        drop_takes: Duration,
    }

    impl Drop for Fake {
        fn drop(&mut self) {
            std::thread::sleep(self.drop_takes);
            self.counts.alive.fetch_sub(1, Ordering::SeqCst);
        }
    }

    fn model(policy: ModelPolicy, load_takes: Duration, drop_takes: Duration) -> (Model<Fake>, Arc<Counts>) {
        let counts = Arc::new(Counts::default());
        let model = Model::new("test", policy, {
            let counts = counts.clone();
            move || {
                let counts = counts.clone();
                async move {
                    tokio::time::sleep(load_takes).await;
                    let load = counts.loads.fetch_add(1, Ordering::SeqCst) + 1;
                    let alive = counts.alive.fetch_add(1, Ordering::SeqCst) + 1;
                    counts.most_alive.fetch_max(alive, Ordering::SeqCst);
                    Ok(Fake { load, counts, drop_takes })
                }
            }
        });
        (model, counts)
    }

    const RELEASING: ModelPolicy = ModelPolicy { idle: IDLE, keep_loaded: false };

    /// Lets the idle timer and the blocking drop run (time is paused in these tests).
    async fn settle() {
        for _ in 0..20 {
            tokio::time::sleep(Duration::from_millis(1)).await;
        }
    }

    #[tokio::test(start_paused = true)]
    async fn the_first_use_loads_once_while_the_others_wait() {
        let (model, counts) = model(RELEASING, Duration::from_secs(3), Duration::ZERO);
        assert!(!model.is_loaded(), "nothing is loaded before it is used");
        let leases = futures::future::join_all((0..8).map(|_| model.get())).await;
        assert!(leases.iter().all(|lease| lease.as_ref().unwrap().load == 1), "every caller got the one load");
        assert_eq!(counts.loads.load(Ordering::SeqCst), 1);
        drop(leases);
        let again = model.get().await.unwrap();
        assert_eq!((again.load, counts.loads.load(Ordering::SeqCst)), (1, 1), "a later use reuses it");
    }

    #[tokio::test(start_paused = true)]
    async fn an_idle_model_is_released_and_the_next_use_loads_it_again() {
        let (model, counts) = model(RELEASING, Duration::from_secs(3), Duration::ZERO);
        drop(model.get().await.unwrap());
        tokio::time::sleep(IDLE - Duration::from_secs(1)).await;
        assert!(model.is_loaded(), "kept within the idle time");
        // A use within the idle time starts it again.
        drop(model.get().await.unwrap());
        tokio::time::sleep(IDLE - Duration::from_secs(1)).await;
        assert!(model.is_loaded());
        tokio::time::sleep(Duration::from_secs(2)).await;
        settle().await;
        assert!(!model.is_loaded(), "released after the idle time");
        assert_eq!(counts.alive.load(Ordering::SeqCst), 0, "and dropped");
        assert_eq!(model.get().await.unwrap().load, 2, "loaded again on the next use");
    }

    #[tokio::test(start_paused = true)]
    async fn a_model_in_use_is_not_released() {
        let (model, counts) = model(RELEASING, Duration::ZERO, Duration::ZERO);
        let lease = model.get().await.unwrap();
        tokio::time::sleep(IDLE * 3).await;
        settle().await;
        assert!(model.is_loaded(), "a long use keeps it");
        drop(lease);
        tokio::time::sleep(IDLE - Duration::from_secs(1)).await;
        settle().await;
        assert!(model.is_loaded(), "the idle time counts from the end of the use");
        tokio::time::sleep(Duration::from_secs(2)).await;
        settle().await;
        assert!(!model.is_loaded());
        assert_eq!(counts.loads.load(Ordering::SeqCst), 1);
    }

    #[tokio::test(start_paused = true)]
    async fn a_use_during_the_release_waits_for_it_and_gets_a_fresh_load() {
        // Dropping takes a while, as a session freeing GPU memory does.
        let (model, counts) = model(RELEASING, Duration::from_secs(1), Duration::from_millis(200));
        drop(model.get().await.unwrap());
        tokio::time::sleep(IDLE).await;
        // The idle timer has taken the model out and is dropping it on a blocking thread.
        tokio::time::sleep(Duration::from_millis(1)).await;
        assert!(!model.is_loaded(), "the release has started");
        let lease = model.get().await.unwrap();
        assert_eq!(lease.load, 2, "a fresh load, not the released model");
        assert_eq!(counts.most_alive.load(Ordering::SeqCst), 1, "never two copies in memory");
        assert!(model.is_loaded());
    }

    #[tokio::test(start_paused = true)]
    async fn uses_racing_the_idle_timer_never_lose_their_model() {
        let (model, counts) = model(RELEASING, Duration::ZERO, Duration::from_millis(5));
        for round in 0..50u64 {
            drop(model.get().await.unwrap());
            // Land the next use just before, at, and just after the idle time.
            tokio::time::sleep(IDLE - Duration::from_millis(2) + Duration::from_millis(round % 5)).await;
            let lease = model.get().await.unwrap();
            assert!(counts.alive.load(Ordering::SeqCst) >= 1, "the lease's model is alive");
            assert!(lease.load >= 1);
        }
        assert_eq!(counts.most_alive.load(Ordering::SeqCst), 1, "never two copies in memory");
    }

    #[tokio::test(start_paused = true)]
    async fn ready_answers_at_once_and_loads_meanwhile() {
        let (model, counts) = model(RELEASING, Duration::from_secs(3), Duration::ZERO);
        assert!(model.ready().is_none(), "not loaded yet");
        assert!(model.ready().is_none(), "still loading");
        tokio::time::sleep(Duration::from_secs(4)).await;
        assert_eq!(model.ready().map(|lease| lease.load), Some(1), "loaded meanwhile");
        assert_eq!(counts.loads.load(Ordering::SeqCst), 1, "once");
    }

    #[tokio::test(start_paused = true)]
    async fn keep_loaded_never_releases() {
        let (model, _) = model(ModelPolicy { idle: IDLE, keep_loaded: true }, Duration::ZERO, Duration::ZERO);
        drop(model.get().await.unwrap());
        tokio::time::sleep(IDLE * 10).await;
        settle().await;
        assert!(model.is_loaded());
    }

    #[tokio::test(start_paused = true)]
    async fn a_failed_load_answers_its_error_until_it_is_tried_again() {
        let attempts = Arc::new(AtomicUsize::new(0));
        let model = Model::new("failing", RELEASING, {
            let attempts = attempts.clone();
            move || {
                let attempt = attempts.fetch_add(1, Ordering::SeqCst) + 1;
                async move {
                    anyhow::ensure!(attempt > 1, "out of GPU memory");
                    Ok(attempt)
                }
            }
        });
        let error = model.get().await.err().unwrap();
        assert!(error.to_string().contains("out of GPU memory"), "{error}");
        let error = model.get().await.err().unwrap();
        assert!(error.to_string().contains("out of GPU memory"), "the same error, not a new try: {error}");
        assert_eq!(attempts.load(Ordering::SeqCst), 1);
        tokio::time::sleep(RETRY_AFTER).await;
        assert_eq!(*model.get().await.unwrap(), 2, "tried again after a while");
    }
}
