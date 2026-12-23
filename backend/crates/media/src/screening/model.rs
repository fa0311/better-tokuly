//! The server's own classifier: `image-safety-classifier-s` (MIT, a
//! fine-tuned SwiftFormer, itself Apache-2.0;
//! `OwenElliott/image-safety-classifier-s`), 6.1 million parameters, which
//! tells pictures with sexual content and pictures with gore from all others.
//! It does not say how old anyone in a picture is.
//!
//! It runs on ONNX Runtime, on the GPU through CUDA where that works and on
//! the CPU otherwise (`TOKULY_MEDIA_SCREENING_DEVICE`). Only the models role
//! does the screening jobs, so only it loads the model, on first use.
use std::{path::PathBuf, sync::Mutex};

use async_trait::async_trait;
use image::{RgbImage, imageops::FilterType};
use ndarray::Array4;
use ort::{
    environment::Environment,
    session::{RunOptions, Session, builder::SessionBuilder},
    value::Tensor,
};
use tokuly_core::models::{Model, ModelPolicy, onnx};

use super::{Classifier, Scores};
use crate::{
    config::{MediaConfig, ScreeningDevice},
    weights::Weights,
};

/// The side of the square the model sees.
const SIDE: u32 = 224;
/// Pictures per run.
const BATCH: usize = 16;

const WEIGHTS: Weights = Weights {
    file: "image-safety-classifier-s.onnx",
    url: "https://huggingface.co/OwenElliott/image-safety-classifier-s/resolve/68667681a0a99593d9d1abcc70d83b6a400e6406/onnx/image-safety-classifier-s.onnx",
    sha256: "fef443ed68ae25ed693b6fef9e456071692ed3963cff4168acb39c3de6f017e7",
};
const VERSION: &str = "image-safety-classifier-s@6866768";

/// The model's classes, in the order of its output: gore, sexual, neither.
const CLASSES: usize = 3;
const GORE: usize = 0;
const SEXUAL: usize = 1;

struct Engine {
    session: Mutex<Session>,
    gpu: bool,
}

pub(crate) struct OnnxClassifier {
    engine: Model<Engine>,
}

impl OnnxClassifier {
    pub fn new(cfg: &MediaConfig, policy: ModelPolicy) -> Self {
        let (device, runtime, dir) =
            (cfg.screening_device, cfg.screening_onnxruntime.clone(), cfg.screening_models.clone());
        Self { engine: Model::new("screening", policy, move || load(device, runtime.clone(), dir.clone())) }
    }
}

#[async_trait]
impl Classifier for OnnxClassifier {
    fn version(&self) -> &str {
        VERSION
    }

    async fn classify(&self, pictures: Vec<RgbImage>) -> anyhow::Result<Vec<Scores>> {
        let engine = self.engine.get().await?;
        tokio::task::spawn_blocking(move || {
            let mut session = engine.session.lock().map_err(|_| anyhow::anyhow!("an earlier run panicked"))?;
            let mut scores = Vec::with_capacity(pictures.len());
            for batch in pictures.chunks(BATCH) {
                scores.extend(run(&mut session, engine.gpu, batch)?);
            }
            Ok(scores)
        })
        .await?
    }
}

async fn load(device: ScreeningDevice, runtime: PathBuf, dir: PathBuf) -> anyhow::Result<Engine> {
    let environment = tokio::task::spawn_blocking(move || onnx::environment(&runtime)).await??;
    let weights = WEIGHTS.fetch(&dir).await?;
    tokio::task::spawn_blocking(move || {
        let start = |gpu: bool| -> anyhow::Result<Engine> {
            let mut session = session_builder(&environment, gpu)?.commit_from_file(&weights)?;
            // The first run shows that the device works.
            run(&mut session, gpu, &[RgbImage::new(SIDE, SIDE)])?;
            Ok(Engine { session: Mutex::new(session), gpu })
        };
        let engine = match device {
            ScreeningDevice::Cpu => start(false)?,
            ScreeningDevice::Gpu => start(true)?,
            // The same model on both, so the scores do not depend on which it is.
            ScreeningDevice::Auto => start(true).or_else(|error| {
                tracing::info!(error = %format!("{error:#}"), "screening runs on the CPU: the GPU cannot be used");
                start(false)
            })?,
            ScreeningDevice::Off => anyhow::bail!("screening is off"),
        };
        tracing::info!(gpu = engine.gpu, model = VERSION, "screening ready");
        Ok(engine)
    })
    .await?
}

fn session_builder(environment: &Environment, gpu: bool) -> anyhow::Result<SessionBuilder> {
    let builder = Session::builder(environment)?;
    if !gpu {
        return Ok(builder);
    }
    builder.with_execution_providers([onnx::cuda(None)]).map_err(|e| anyhow::anyhow!("CUDA: {e}"))
}

/// The model's input: each picture stretched to the square, channels first, 0
/// to 255. The model normalises it itself.
fn prepare(pictures: &[RgbImage]) -> Array4<f32> {
    let side = SIDE as usize;
    let squares: Vec<RgbImage> =
        pictures.iter().map(|picture| image::imageops::resize(picture, SIDE, SIDE, FilterType::Triangle)).collect();
    Array4::from_shape_fn((squares.len(), 3, side, side), |(picture, channel, y, x)| {
        f32::from(squares[picture].get_pixel(x as u32, y as u32)[channel])
    })
}

fn run(session: &mut Session, gpu: bool, pictures: &[RgbImage]) -> anyhow::Result<Vec<Scores>> {
    let input = Tensor::from_array(prepare(pictures))?;
    let options = if gpu { onnx::freeing_gpu_memory_after()? } else { RunOptions::new()? };
    let outputs = session.run_with_options(ort::inputs!["image" => input], &options)?;
    let probabilities = outputs[0].try_extract_array::<f32>()?;
    anyhow::ensure!(
        probabilities.shape() == [pictures.len(), CLASSES] && probabilities.iter().all(|p| p.is_finite()),
        "unexpected output of shape {:?}",
        probabilities.shape()
    );
    Ok((0..pictures.len())
        .map(|i| Scores { sexual: probabilities[[i, SEXUAL]], violence: probabilities[[i, GORE]] })
        .collect())
}

#[cfg(test)]
mod tests {
    use std::time::{Duration, Instant};

    use super::*;

    #[test]
    fn the_model_sees_plain_pixels_channels_first() {
        let orange = RgbImage::from_pixel(300, 200, image::Rgb([255, 128, 0]));
        let input = prepare(&[RgbImage::new(10, 10), orange]);
        assert_eq!(input.shape(), &[2, 3, 224, 224]);
        assert_eq!([0, 1, 2].map(|channel| input[[1, channel, 100, 100]]), [255.0, 128.0, 0.0]);
    }

    /// The real model on harmless pictures, where the machine has it; without
    /// `TOKULY_TEST_ONNXRUNTIME` (the library) and
    /// `TOKULY_TEST_SCREENING_MODELS` (a directory with, or for, the weights)
    /// it does nothing. `TOKULY_TEST_SCREENING_DEVICE` picks the device, and
    /// `TOKULY_TEST_SCREENING_PICTURES` names a directory of harmless pictures
    /// whose highest scores are printed: what the thresholds were chosen from.
    #[tokio::test]
    async fn the_real_model_finds_nothing_in_harmless_pictures() {
        let var = |name: &str| std::env::var(name).ok();
        let (Some(runtime), Some(models)) = (var("TOKULY_TEST_ONNXRUNTIME"), var("TOKULY_TEST_SCREENING_MODELS"))
        else {
            return;
        };
        let cfg = MediaConfig {
            screening_device: var("TOKULY_TEST_SCREENING_DEVICE").map_or(ScreeningDevice::Auto, |device| {
                <ScreeningDevice as clap::ValueEnum>::from_str(&device, true).unwrap()
            }),
            screening_onnxruntime: runtime.into(),
            screening_models: models.into(),
            ..MediaConfig::default()
        };
        let policy = ModelPolicy { idle: Duration::from_secs(60), keep_loaded: false };
        let classifier = OnnxClassifier::new(&cfg, policy);
        let landscape = RgbImage::from_fn(640, 480, |x, y| {
            let hill = 300.0 + 60.0 * (x as f32 / 90.0).sin();
            if y as f32 > hill { image::Rgb([60, 140, 50]) } else { image::Rgb([120, 170, (150 + y / 4) as u8]) }
        });
        let started = Instant::now();
        let scores = classifier.classify(vec![landscape.clone()]).await.unwrap();
        eprintln!("loaded and one picture in {:?}: {scores:?}", started.elapsed());
        assert!(scores[0].sexual < 0.5 && scores[0].violence < 0.5, "{scores:?}");
        for count in [1, BATCH] {
            let started = Instant::now();
            for _ in 0..20 {
                classifier.classify(vec![landscape.clone(); count]).await.unwrap();
            }
            eprintln!("{count} a run: {:?} a picture", started.elapsed() / (20 * count as u32));
        }
        eprintln!(
            "GPU: {}, free MiB: {:?}",
            classifier.engine.get().await.unwrap().gpu,
            tokuly_core::models::gpu_free_mib()
        );

        let Some(dir) = var("TOKULY_TEST_SCREENING_PICTURES") else { return };
        let (mut sexual, mut violence, mut neither) = (Vec::new(), Vec::new(), Vec::new());
        for entry in std::fs::read_dir(dir).unwrap() {
            let path = entry.unwrap().path();
            let Ok(picture) = image::open(&path) else { continue };
            let score = classifier.classify(vec![picture.to_rgb8()]).await.unwrap()[0];
            let name = path.file_name().unwrap().to_string_lossy().into_owned();
            sexual.push((score.sexual, name.clone()));
            violence.push((score.violence, name.clone()));
            neither.push((1.0 - score.sexual - score.violence, name));
        }
        for (category, mut scores) in [("sexual", sexual), ("violence", violence), ("neither", neither)] {
            scores.sort_by(|a, b| b.0.total_cmp(&a.0));
            let over = [0.5, 0.7, 0.8, 0.9, 0.95, 0.98].map(|t| (t, scores.iter().filter(|s| s.0 >= t).count()));
            eprintln!(
                "{category}: {} pictures, over {over:?}, highest {:?}",
                scores.len(),
                &scores[..scores.len().min(12)]
            );
        }
    }
}
