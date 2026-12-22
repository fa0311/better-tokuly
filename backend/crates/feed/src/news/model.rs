//! Optional inference for the offline-trained news ranker (`tools/news-recommender`).
//!
//! Off by default. The model and tokenizer come from a directory outside the
//! repository and the image (`TOKULY_NEWS_RANKER_MODEL_DIR`), and run only when
//! `model.onnx` has the SHA-256 the deployment pinned
//! (`TOKULY_NEWS_RANKER_MODEL_SHA256`). ONNX Runtime is loaded at run time
//! (`TOKULY_NEWS_RANKER_ONNXRUNTIME`, as the media cut-out loads it); the GPU
//! when that library has CUDA and the machine can run it, the CPU otherwise.
//! Anything missing or mismatched leaves the deterministic ranking in place.
//!
//! Only the models role reads the artifact and loads the model
//! ([`tokuly_core::model_calls`]); the API sends it the reader's recent clicks
//! and the candidates. The artifact is checked when that role starts; the
//! session is loaded on first use and released when idle
//! ([`tokuly_core::models`]). A list asked for while it loads, or while it
//! ranks another, is ranked without it.
use std::{
    collections::{HashMap, HashSet},
    fs::File,
    io::Read,
    path::{Path, PathBuf},
    sync::{Arc, Mutex},
    time::Duration,
};

use anyhow::{Context as _, ensure};
use async_trait::async_trait;
use ort::{
    session::Session,
    value::{DynTensor, Tensor},
};
use serde::{Deserialize, Serialize};
use sha2::{Digest as _, Sha256};
use tokenizers::{Tokenizer, utils::truncation::TruncationParams};
use tokio::sync::OnceCell;
use tokuly_core::{
    error::{AppError, AppResult},
    model_calls::{Json, ModelService},
    models::{Model, ModelPolicy, onnx},
    time::Time,
};

const FORMAT: &str = "tokuly-news-ranker";
const FORMAT_VERSION: u32 = 1;
const FEATURE_SCHEMA: &str = "outlet-categories-and-age-v1";
/// The most clicks a model may want; it takes the latest ones it was trained for.
pub(crate) const MAX_HISTORY: usize = 50;
const MAX_SEQUENCE_LENGTH: usize = 512;

/// Serving-time metadata in the same order and shape used by the trainer:
/// outlet, then article categories/tags.
#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub(crate) struct ArticleFeatures {
    pub outlet: String,
    pub categories: Vec<String>,
    pub published_at: Time,
}

impl ArticleFeatures {
    fn text(&self, now: Time) -> String {
        let age_hours = (now - self.published_at).num_seconds().max(0) as f64 / 3600.0;
        let age = if age_hours < 6.0 {
            "under 6 hours"
        } else if age_hours < 24.0 {
            "6 to 24 hours"
        } else if age_hours < 72.0 {
            "1 to 3 days"
        } else if age_hours < 168.0 {
            "3 to 7 days"
        } else {
            "7 or more days"
        };
        let age = format!("Age: {age}");
        std::iter::once(self.outlet.as_str())
            .chain(self.categories.iter().map(String::as_str))
            .chain(std::iter::once(age.as_str()))
            .filter(|part| !part.trim().is_empty())
            .collect::<Vec<_>>()
            .join(" [SEP] ")
    }
}

#[derive(Deserialize)]
struct Manifest {
    format: String,
    format_version: u32,
    feature_schema: String,
    max_history: usize,
    max_length: usize,
    model_sha256: String,
    tokenizer_sha256: String,
}

/// Reason of the error when a list is asked for while the model loads.
pub(crate) const LOADING: &str = "NEWS_RANKER_LOADING";

/// What the ranker is asked: how much a reader of `history` (chronological)
/// would like each of `candidates`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct RankRequest {
    pub history: Vec<ArticleFeatures>,
    pub candidates: Vec<ArticleFeatures>,
    pub now: Time,
}

/// The ranker the configuration names; answers a score for each candidate.
pub(crate) struct NewsRanker {
    directory: PathBuf,
    pinned_sha256: String,
    runtime: PathBuf,
    policy: ModelPolicy,
    /// `None` once checked and refused.
    artifact: OnceCell<Option<Arc<Artifact>>>,
}

impl NewsRanker {
    /// The ranker `cfg` describes, or `None` (off): nothing configured, or no
    /// pinned checksum. Reads no file.
    pub(crate) fn configured(cfg: &crate::config::FeedConfig, policy: ModelPolicy) -> Option<Self> {
        let directory = cfg.news_ranker_model_dir.clone()?;
        let Some(pinned) = cfg.news_ranker_model_sha256.clone().filter(|pin| !pin.trim().is_empty()) else {
            tracing::warn!(model_dir = %directory.display(), "news ranking model not pinned (TOKULY_NEWS_RANKER_MODEL_SHA256); using non-ML ranking");
            return None;
        };
        let runtime = cfg.news_ranker_onnxruntime.clone();
        Some(Self { directory, pinned_sha256: pinned, runtime, policy, artifact: OnceCell::new() })
    }

    /// The artifact, checked the first time; `None` when it does not pass.
    async fn artifact(&self) -> Option<Arc<Artifact>> {
        let checked = self.artifact.get_or_init(|| async {
            let (directory, pinned, runtime, policy) =
                (self.directory.clone(), self.pinned_sha256.clone(), self.runtime.clone(), self.policy);
            // Hashing the weights and reading the tokenizer block.
            let loaded =
                tokio::task::spawn_blocking(move || Artifact::load(&directory, &pinned, &runtime, policy)).await;
            match loaded.map_err(anyhow::Error::from).and_then(|loaded| loaded) {
                Ok(artifact) => {
                    tracing::info!(model_dir = %self.directory.display(), "news ranking model checked; it loads on first use");
                    Some(Arc::new(artifact))
                }
                Err(error) => {
                    tracing::warn!(model_dir = %self.directory.display(), error = %format!("{error:#}"), "news ranking model unavailable; using non-ML ranking");
                    None
                }
            }
        });
        checked.await.clone()
    }
}

#[async_trait]
impl ModelService for NewsRanker {
    const NAME: &'static str = "news-ranker";
    /// A person waits for the list, which has a good order without the model.
    const TIMEOUT: Duration = Duration::from_secs(5);
    /// Nobody waits for another reader's list: theirs is ranked without the model.
    const QUEUE: usize = 0;
    const MAX_REQUEST_BYTES: usize = 1024 * 1024;
    type Request = Json<RankRequest>;
    type Answer = Json<Vec<f32>>;

    async fn warm_up(&self) {
        self.artifact().await;
    }

    async fn answer(&self, Json(request): Json<RankRequest>) -> AppResult<Json<Vec<f32>>> {
        let artifact = self.artifact().await.ok_or_else(|| {
            AppError::unavailable("NEWS_RANKER_UNAVAILABLE", "the news ranking model did not pass its checks")
        })?;
        let session = artifact
            .session
            .ready()
            .ok_or_else(|| AppError::unavailable(LOADING, "the news ranking model is not loaded"))?;
        let scores = tokio::task::spawn_blocking(move || {
            artifact.score(&session, &request.history, &request.candidates, request.now)
        })
        .await?
        .map_err(AppError::internal)?;
        Ok(Json(scores))
    }
}

/// An ONNX text classifier trained by `tools/news-recommender`, checked.
struct Artifact {
    session: Model<RankerSession>,
    tokenizer: Tokenizer,
    pad_id: i64,
    max_history: usize,
}

/// The model in memory, while it is loaded.
struct RankerSession {
    session: Mutex<Session>,
}

impl Artifact {
    /// Checks a versioned artifact, rejecting incomplete or mismatched files and
    /// a model other than the pinned one. The session is loaded on first use.
    fn load(directory: &Path, pinned_sha256: &str, runtime: &Path, policy: ModelPolicy) -> anyhow::Result<Self> {
        let manifest_path = directory.join("manifest.json");
        let manifest: Manifest = serde_json::from_reader(
            File::open(&manifest_path).with_context(|| format!("open {}", manifest_path.display()))?,
        )
        .with_context(|| format!("read {}", manifest_path.display()))?;
        ensure!(manifest.format == FORMAT, "unsupported news model format");
        ensure!(manifest.format_version == FORMAT_VERSION, "unsupported news model version");
        ensure!(manifest.feature_schema == FEATURE_SCHEMA, "unsupported news model feature schema");
        ensure!((1..=MAX_HISTORY).contains(&manifest.max_history), "news model history length is out of range");
        ensure!((3..=MAX_SEQUENCE_LENGTH).contains(&manifest.max_length), "news model sequence length is out of range");

        let model_path = directory.join("model.onnx");
        let tokenizer_path = directory.join("tokenizer.json");
        let model_sha256 = sha256_file(&model_path)?;
        ensure!(model_sha256 == manifest.model_sha256, "news model checksum does not match its manifest");
        ensure!(
            model_sha256.eq_ignore_ascii_case(pinned_sha256.trim()),
            "news model is not the pinned one (TOKULY_NEWS_RANKER_MODEL_SHA256)"
        );
        ensure!(
            sha256_file(&tokenizer_path)? == manifest.tokenizer_sha256,
            "news tokenizer checksum does not match its manifest"
        );

        let mut tokenizer =
            Tokenizer::from_file(&tokenizer_path).map_err(|error| anyhow::anyhow!("load news tokenizer: {error}"))?;
        tokenizer
            .with_truncation(Some(TruncationParams { max_length: manifest.max_length, ..Default::default() }))
            .map_err(|error| anyhow::anyhow!("configure news tokenizer: {error}"))?;
        let pad_id = tokenizer.token_to_id("[PAD]").context("news tokenizer has no [PAD] token")? as i64;

        let runtime = runtime.to_path_buf();
        let session = Model::new("news-ranker", policy, move || {
            let (model_path, runtime) = (model_path.clone(), runtime.clone());
            async move { tokio::task::spawn_blocking(move || RankerSession::open(&model_path, &runtime)).await? }
        });
        Ok(Self { session, tokenizer, pad_id, max_history: manifest.max_history })
    }

    /// Scores a bounded set of candidates against the reader's recent history.
    /// The caller runs this on a blocking thread because ONNX inference is CPU work.
    fn score(
        &self,
        session: &RankerSession,
        history: &[ArticleFeatures],
        candidates: &[ArticleFeatures],
        now: Time,
    ) -> anyhow::Result<Vec<f32>> {
        ensure!(!history.is_empty(), "news model needs at least one history item");
        ensure!(!candidates.is_empty(), "news model needs at least one candidate");

        // Do not spend CPU tokenizing requests that cannot run inference now.
        let mut session = session.session.try_lock().map_err(|_| anyhow::anyhow!("news model is busy"))?;
        let history_start = history.len().saturating_sub(self.max_history);
        let history_text =
            history[history_start..].iter().map(|article| article.text(now)).collect::<Vec<_>>().join(" [SEP] ");
        let encodings = candidates
            .iter()
            .map(|candidate| self.tokenizer.encode((history_text.as_str(), candidate.text(now)), true))
            .collect::<Result<Vec<_>, _>>()
            .map_err(|error| anyhow::anyhow!("encode news model inputs: {error}"))?;
        let batch_size = encodings.len();
        let sequence_length = encodings.iter().map(|encoding| encoding.get_ids().len()).max().unwrap_or_default();
        ensure!(sequence_length > 0, "news model produced an empty token sequence");

        let mut input_ids = Vec::with_capacity(batch_size * sequence_length);
        let mut attention_mask = Vec::with_capacity(batch_size * sequence_length);
        let mut token_type_ids = Vec::with_capacity(batch_size * sequence_length);
        for encoding in &encodings {
            input_ids.extend(encoding.get_ids().iter().map(|id| i64::from(*id)));
            attention_mask.extend(encoding.get_attention_mask().iter().map(|mask| i64::from(*mask)));
            token_type_ids.extend(encoding.get_type_ids().iter().map(|id| i64::from(*id)));
            let padding = sequence_length - encoding.get_ids().len();
            input_ids.extend(std::iter::repeat_n(self.pad_id, padding));
            attention_mask.extend(std::iter::repeat_n(0, padding));
            token_type_ids.extend(std::iter::repeat_n(0, padding));
        }

        let mut inputs: HashMap<String, DynTensor> = HashMap::with_capacity(3);
        inputs.insert(
            "input_ids".into(),
            Tensor::<i64>::from_array(([batch_size, sequence_length], input_ids))?.upcast(),
        );
        inputs.insert(
            "attention_mask".into(),
            Tensor::<i64>::from_array(([batch_size, sequence_length], attention_mask))?.upcast(),
        );
        inputs.insert(
            "token_type_ids".into(),
            Tensor::<i64>::from_array(([batch_size, sequence_length], token_type_ids))?.upcast(),
        );
        let outputs = session.run(inputs)?;
        let logits = outputs.get("logits").context("news model returned no logits")?;
        let (shape, values) = logits.try_extract_tensor::<f32>()?;
        ensure!(shape.len() == 2, "news model returned logits with an unexpected rank");
        ensure!(shape[0] == batch_size as i64, "news model returned a different batch size");
        ensure!(shape[1] == 2, "news model must return negative and positive logits");
        // Training validation ranks by the positive-class probability, whose
        // binary-logit ordering is equivalent to positive minus negative.
        let scores: Vec<f32> = values.as_chunks::<2>().0.iter().map(|pair| pair[1] - pair[0]).collect();
        ensure!(
            scores.len() == batch_size && scores.iter().all(|score| score.is_finite()),
            "news model returned invalid logits"
        );
        Ok(scores)
    }
}

impl RankerSession {
    /// Loads the model on the GPU when the library has CUDA and the machine can
    /// run it, otherwise (or when CUDA fails to start, a full GPU included) on
    /// the CPU.
    fn open(model: &Path, runtime: &Path) -> anyhow::Result<Self> {
        let environment = onnx::environment(runtime)?;
        let (session, device) = open_session(&environment, model)?;
        let input_names: HashSet<&str> = session.inputs().iter().map(|input| input.name()).collect();
        ensure!(input_names.contains("input_ids"), "news model has no input_ids input");
        ensure!(input_names.contains("attention_mask"), "news model has no attention_mask input");
        ensure!(input_names.contains("token_type_ids"), "news model has no token_type_ids input");
        ensure!(input_names.len() == 3, "news model has unsupported inputs: {input_names:?}");
        ensure!(session.outputs().iter().any(|output| output.name() == "logits"), "news model has no logits output");
        tracing::info!(device, "news ranking model ready");
        Ok(Self { session: Mutex::new(session) })
    }
}

fn open_session(environment: &ort::environment::Environment, model: &Path) -> anyhow::Result<(Session, &'static str)> {
    let builder = || -> anyhow::Result<ort::session::builder::SessionBuilder> {
        Session::builder(environment)?
            .with_intra_threads(2)
            .map_err(|error| anyhow::anyhow!("configure ONNX Runtime threads: {error}"))
    };
    let on_gpu = builder()?
        .with_execution_providers([onnx::cuda(None)])
        .map_err(|error| anyhow::anyhow!("{error}"))
        .and_then(|mut builder| builder.commit_from_file(model).map_err(anyhow::Error::from));
    match on_gpu {
        Ok(session) => return Ok((session, "GPU")),
        Err(error) => tracing::info!(error = %error, "CUDA unavailable for the news ranking model; using the CPU"),
    }
    let session = builder()?.commit_from_file(model).with_context(|| format!("load {}", model.display()))?;
    Ok((session, "CPU"))
}

fn sha256_file(path: &Path) -> anyhow::Result<String> {
    let mut file = File::open(path).with_context(|| format!("open {}", path.display()))?;
    let mut hasher = Sha256::new();
    let mut buffer = [0; 64 * 1024];
    loop {
        let read = file.read(&mut buffer).with_context(|| format!("read {}", path.display()))?;
        if read == 0 {
            break;
        }
        hasher.update(&buffer[..read]);
    }
    Ok(hex::encode(hasher.finalize()))
}

/// Puts the ids at `positions` (ascending) in the order of their `scores`,
/// best first, leaving every other position as it was. Equal scores keep their
/// order.
pub(crate) fn reorder_by_scores<T: Copy>(order: &mut [T], positions: &[usize], scores: &[f32]) {
    let mut ranked: Vec<(T, f32, usize)> =
        positions.iter().zip(scores).map(|(&position, &score)| (order[position], score, position)).collect();
    ranked.sort_by(|left, right| right.1.total_cmp(&left.1).then_with(|| left.2.cmp(&right.2)));
    for (&slot, (item, _, _)) in positions.iter().zip(ranked) {
        order[slot] = item;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const POLICY: ModelPolicy = ModelPolicy { idle: Duration::from_secs(300), keep_loaded: false };

    #[test]
    fn the_model_reorders_only_its_slots_best_first() {
        let mut order = ['a', 'b', 'r', 'c', 'd'];
        // `r` (a random pick) and `d` are not the model's to move.
        reorder_by_scores(&mut order, &[0, 1, 3], &[0.1, 0.9, 0.5]);
        assert_eq!(order, ['b', 'c', 'r', 'a', 'd']);
        let mut tied = ['a', 'b', 'c'];
        reorder_by_scores(&mut tied, &[0, 1, 2], &[1.0, 1.0, 1.0]);
        assert_eq!(tied, ['a', 'b', 'c'], "ties keep the feed's order");
    }

    fn artifact(directory: &Path, model: &[u8]) {
        std::fs::write(directory.join("model.onnx"), model).unwrap();
        std::fs::write(directory.join("tokenizer.json"), b"{}").unwrap();
        let sha = |bytes: &[u8]| hex::encode(Sha256::digest(bytes));
        let manifest = serde_json::json!({
            "format": FORMAT,
            "format_version": FORMAT_VERSION,
            "feature_schema": FEATURE_SCHEMA,
            "max_history": 20,
            "max_length": 256,
            "model_sha256": sha(model),
            "tokenizer_sha256": sha(b"{}"),
        });
        std::fs::write(directory.join("manifest.json"), manifest.to_string()).unwrap();
    }

    #[test]
    fn only_the_pinned_model_loads() {
        let directory = std::env::temp_dir().join(format!("tokuly-news-ranker-{}", uuid::Uuid::now_v7()));
        std::fs::create_dir_all(&directory).unwrap();
        artifact(&directory, b"not really a model");
        let runtime = Path::new("libonnxruntime.so");
        let error = Artifact::load(&directory, &"0".repeat(64), runtime, POLICY).err().expect("another pin is refused");
        assert!(error.to_string().contains("not the pinned one"), "{error}");
        // The right pin gets past the checks to the files themselves (here: not a tokenizer).
        let pinned = hex::encode(Sha256::digest(b"not really a model"));
        let error = Artifact::load(&directory, &pinned, runtime, POLICY).err().expect("not a real artifact");
        assert!(!error.to_string().contains("pinned"), "{error}");
        std::fs::remove_dir_all(&directory).unwrap();
    }

    #[test]
    fn nothing_runs_unless_configured_and_pinned() {
        let mut cfg = crate::config::FeedConfig::default();
        assert!(NewsRanker::configured(&cfg, POLICY).is_none(), "off by default");
        cfg.news_ranker_model_dir = Some(std::env::temp_dir());
        assert!(NewsRanker::configured(&cfg, POLICY).is_none(), "a directory without a pin stays off");
    }

    /// Real inference with a trained artifact on the library
    /// `TOKULY_TEST_ONNXRUNTIME` names (its GPU build runs on the GPU):
    /// `TOKULY_NEWS_RANKER_TEST_DIR` and `TOKULY_NEWS_RANKER_TEST_SHA256`, e.g.
    /// `$TOKULY_DEV_HOME/ml/news-ranker/<run>`.
    #[tokio::test]
    #[ignore = "needs a trained artifact outside the repository"]
    async fn a_trained_artifact_scores_candidates() {
        let directory = std::path::PathBuf::from(std::env::var("TOKULY_NEWS_RANKER_TEST_DIR").unwrap());
        let pinned = std::env::var("TOKULY_NEWS_RANKER_TEST_SHA256").unwrap();
        let runtime = std::path::PathBuf::from(std::env::var("TOKULY_TEST_ONNXRUNTIME").unwrap());
        let ranker = Artifact::load(&directory, &pinned, &runtime, POLICY).expect("the artifact loads");
        let session = ranker.session.get().await.expect("the session loads");
        let now = tokuly_core::time::now();
        let article = |outlet: &str, tag: &str, hours: i64| ArticleFeatures {
            outlet: outlet.into(),
            categories: vec![tag.into()],
            published_at: now - chrono::Duration::hours(hours),
        };
        let history = [article("BBC", "sport", 30), article("BBC", "football", 10)];
        let candidates =
            [article("BBC", "football", 2), article("Guardian", "politics", 2), article("BBC", "sport", 50)];
        let started = std::time::Instant::now();
        let scores = ranker.score(&session, &history, &candidates, now).expect("scores");
        eprintln!("scores {scores:?} in {:?}", started.elapsed());
        assert_eq!(scores.len(), 3);
        assert!(scores.iter().all(|score| score.is_finite()));
    }
}
