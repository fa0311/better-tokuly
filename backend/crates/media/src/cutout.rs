//! "背景を消す": the subject of a photo, cut out by a segmentation model, for
//! every editor that offers it (a stamp, a profile picture, a photo in a note
//! or a chat).
//!
//! The model is BiRefNet (MIT; `onnx-community/BiRefNet-ONNX`), a
//! salient-object model that finds the subject of everyday photos — a pet, a
//! dish, a thing, a person — on busy backgrounds too, with soft edges for fur
//! and hair. It runs on ONNX Runtime, loaded at run time from
//! `TOKULY_MEDIA_CUTOUT_ONNXRUNTIME`, on the device `TOKULY_MEDIA_CUTOUT_DEVICE`
//! names: the GPU through CUDA (the full model in half precision, under a
//! second a photo), or the CPU with the lighter BiRefNet_lite (tens of
//! seconds and several GB a photo: for a server that has no GPU and can
//! spare them). Where it cannot run, requests answer `CUTOUT_UNAVAILABLE` and
//! the editors fall back to cutting by colour.
//!
//! [`Cutout`] is the model, which only the models role loads
//! ([`tokuly_core::model_calls`]); [`Media::cut_out`](crate::Media::cut_out)
//! asks it from any process.
//!
//! The weights are not in the repository: each model is fetched from its
//! pinned URL on first use, checked against its pinned SHA-256 and kept in
//! `TOKULY_MEDIA_CUTOUT_MODELS`.
use std::{
    io::{Cursor, Write as _},
    path::{Path, PathBuf},
    sync::Mutex,
    time::Duration,
};

use async_trait::async_trait;
use image::{GrayImage, ImageFormat, ImageReader, Limits, RgbImage, imageops::FilterType};
use ndarray::Array4;
use ort::{
    environment::Environment,
    session::{RunOptions, Session, builder::SessionBuilder},
    value::Tensor,
};
use sha2::{Digest as _, Sha256};
use tokuly_core::{
    model_calls::ModelService,
    models::{Model, ModelPolicy, onnx},
    prelude::*,
};

use crate::config::{CutoutDevice, MediaConfig};

/// The side of the square the model sees.
const SIDE: u32 = 1024;
/// The largest picture taken: the editor's working size.
pub const MAX_SIDE: u32 = 1024;

/// ImageNet's mean and spread per channel, which the model was trained on.
const MEAN: [f32; 3] = [0.485, 0.456, 0.406];
const STD: [f32; 3] = [0.229, 0.224, 0.225];

/// A model's weights: where they come from and what they must hash to.
struct Weights {
    file: &'static str,
    url: &'static str,
    sha256: &'static str,
}

/// BiRefNet in half precision, for the GPU.
const GPU_MODEL: Weights = Weights {
    file: "birefnet-fp16.onnx",
    url: "https://huggingface.co/onnx-community/BiRefNet-ONNX/resolve/main/onnx/model_fp16.onnx",
    sha256: "3654c741eb80bd926ada8fed1713b506ccf8d30eb1f6487e87eb9f234f33df09",
};

/// BiRefNet_lite, for the CPU: a third of the work, a little less exact.
const CPU_MODEL: Weights = Weights {
    file: "birefnet-lite.onnx",
    url: "https://huggingface.co/onnx-community/BiRefNet_lite-ONNX/resolve/main/onnx/model.onnx",
    sha256: "5600024376f572a557870a5eb0afb1e5961636bef4e1e22132025467d0f03333",
};

struct Engine {
    session: Mutex<Session>,
    device: CutoutDevice,
}

/// Where and within what the model runs.
#[derive(Clone, Copy)]
struct Target {
    device: CutoutDevice,
    /// The most GPU memory the session's arena takes; `None` sets no limit.
    gpu_memory: Option<usize>,
}

/// The cut-out. The weights are fetched when the models role starts; the model is
/// loaded on first use and released when idle ([`tokuly_core::models`]).
pub struct Cutout {
    device: CutoutDevice,
    models: PathBuf,
    policy: ModelPolicy,
    engine: Model<Engine>,
}

pub(crate) fn unavailable() -> AppError {
    AppError::unavailable("CUTOUT_UNAVAILABLE", "this server does not cut out pictures")
}

fn weights(device: CutoutDevice) -> &'static Weights {
    if device == CutoutDevice::Gpu { &GPU_MODEL } else { &CPU_MODEL }
}

impl Cutout {
    /// The cut-out `cfg` describes, or `None` when its device is `off`.
    pub(crate) fn new(cfg: &MediaConfig, policy: ModelPolicy) -> Option<Self> {
        if cfg.cutout_device == CutoutDevice::Off {
            return None;
        }
        let (device, runtime, models) = (cfg.cutout_device, cfg.cutout_onnxruntime.clone(), cfg.cutout_models.clone());
        let gpu_memory = (cfg.cutout_gpu_memory_mib > 0).then(|| cfg.cutout_gpu_memory_mib as usize * 1024 * 1024);
        let target = Target { device, gpu_memory };
        let weights_dir = models.clone();
        let engine = Model::new("cutout", policy, move || load(target, runtime.clone(), weights_dir.clone()));
        Some(Self { device, models, policy, engine })
    }
}

#[async_trait]
impl ModelService for Cutout {
    const NAME: &'static str = "cutout";
    /// Loading takes several seconds, the CPU tens of seconds a photo. Under
    /// the API's own limit for a request (two minutes), so that the caller
    /// hears `CUTOUT_UNAVAILABLE` and the editor goes on by colour.
    const TIMEOUT: Duration = Duration::from_secs(100);
    /// A few seconds of waiting on a GPU.
    const QUEUE: usize = 8;
    /// `CutOutSubjectRequest` takes less.
    const MAX_REQUEST_BYTES: usize = 4 * 1024 * 1024;
    type Request = Vec<u8>;
    type Answer = Vec<u8>;

    /// Fetches the weights when the process starts rather than on the first
    /// request; with `TOKULY_MODEL_KEEP_LOADED`, loads the model too. A
    /// failure is logged; requests then answer `CUTOUT_UNAVAILABLE` until a
    /// later try succeeds.
    async fn warm_up(&self) {
        if self.policy.keep_loaded {
            if let Ok(engine) = self.engine.get().await {
                tracing::info!(device = ?engine.device, "cut-out ready");
            }
            return;
        }
        match fetch(&self.models, weights(self.device)).await {
            Ok(_) => tracing::info!(device = ?self.device, "cut-out model on disk; it loads on first use"),
            Err(error) => tracing::error!(error = %format!("{error:#}"), "cut-out model could not be fetched"),
        }
    }

    /// The mask of the subject of `picture` (JPEG, PNG or WebP, at most
    /// [`MAX_SIDE`] on a side), as an 8-bit greyscale PNG of the same size.
    /// The first after an idle time waits a few seconds for the model.
    async fn answer(&self, picture: Vec<u8>) -> AppResult<Vec<u8>> {
        // The header first (cheap, and before anything is allocated), then the model, then the
        // pixels, off the async workers.
        check(&picture)?;
        // A failed load (a full GPU among others) is logged by the holder.
        let engine = self.engine.get().await.map_err(|_| unavailable())?;
        tokio::task::spawn_blocking(move || {
            let image = decode(&picture)?;
            let mut session = engine.session.lock().map_err(|_| unavailable())?;
            let mask = run(&mut session, engine.device, &image).map_err(|error| {
                let error = format!("{error:#}");
                // The model gives its working memory back after each run, so a card that filled
                // up since the load fails the run, not the load.
                if onnx::out_of_gpu_memory(&error) {
                    let gpu_free_mib = tokuly_core::models::gpu_free_mib();
                    tracing::error!(%error, gpu_free_mib, "cut-out failed: not enough GPU memory");
                } else {
                    tracing::error!(%error, "cut-out failed");
                }
                unavailable()
            })?;
            encode(&mask)
        })
        .await
        .map_err(|_| unavailable())?
    }
}

/// Loads the model on `device`: the runtime, the weights, the session and a
/// first run. On the GPU, a GPU without room fails it: the CPU's model is a
/// different one, tens of seconds a photo, and is only used where the device
/// setting says `cpu`.
async fn load(target: Target, runtime: PathBuf, models: PathBuf) -> anyhow::Result<Engine> {
    let device = target.device;
    // The runtime and the device first: without them, the weights are not worth fetching.
    let environment = tokio::task::spawn_blocking(move || -> anyhow::Result<_> {
        let environment = onnx::environment(&runtime)?;
        session_builder(&environment, target)?;
        Ok(environment)
    })
    .await??;
    let weights = fetch(&models, weights(device)).await?;
    tokio::task::spawn_blocking(move || {
        let mut session = session_builder(&environment, target)?.commit_from_file(&weights)?;
        // The first run sets the device up (CUDA picks its kernels) and shows that the card has
        // room for a cut-out: pay it here, not on a request.
        run(&mut session, device, &RgbImage::new(SIDE, SIDE))?;
        tracing::info!(device = ?device, "cut-out ready");
        Ok(Engine { session: Mutex::new(session), device })
    })
    .await?
}

/// Refuses what is not a JPEG, PNG or WebP picture, or declares more than [`MAX_SIDE`] pixels on
/// a side, from its header alone: no pixel is decoded, so a small file that declares a huge
/// picture costs nothing.
pub(crate) fn check(bytes: &[u8]) -> AppResult<()> {
    let reader = ImageReader::new(Cursor::new(bytes)).with_guessed_format().map_err(|_| not_a_picture())?;
    if !matches!(reader.format(), Some(ImageFormat::Jpeg | ImageFormat::Png | ImageFormat::WebP)) {
        return Err(not_a_picture());
    }
    let (width, height) = reader.into_dimensions().map_err(|_| unreadable())?;
    ensure!(
        width <= MAX_SIDE && height <= MAX_SIDE,
        invalid,
        "IMAGE_TOO_LARGE",
        "the picture may be at most {MAX_SIDE} pixels on a side"
    );
    Ok(())
}

/// The picture as RGB, after [`check`]; the decoder is held to the same size, and to what such a
/// picture needs in memory, whatever the header said.
fn decode(bytes: &[u8]) -> AppResult<RgbImage> {
    check(bytes)?;
    let mut reader = ImageReader::new(Cursor::new(bytes)).with_guessed_format().map_err(|_| unreadable())?;
    let mut limits = Limits::default();
    limits.max_image_width = Some(MAX_SIDE);
    limits.max_image_height = Some(MAX_SIDE);
    // RGBA at the largest side, twice over for the decoder's own buffers.
    limits.max_alloc = Some(2 * 4 * u64::from(MAX_SIDE) * u64::from(MAX_SIDE));
    reader.limits(limits);
    let image = reader.decode().map_err(|_| unreadable())?;
    Ok(image.to_rgb8())
}

fn not_a_picture() -> AppError {
    AppError::invalid("IMAGE_INVALID", "send a JPEG, PNG or WebP picture")
}

fn unreadable() -> AppError {
    AppError::invalid("IMAGE_INVALID", "the picture cannot be read")
}

/// The model's input: the picture stretched to the square, normalised, channels first.
fn prepare(image: &RgbImage) -> Array4<f32> {
    let square = image::imageops::resize(image, SIDE, SIDE, FilterType::Triangle);
    let side = SIDE as usize;
    Array4::from_shape_fn((1, 3, side, side), |(_, channel, y, x)| {
        let value = f32::from(square.get_pixel(x as u32, y as u32)[channel]) / 255.0;
        (value - MEAN[channel]) / STD[channel]
    })
}

/// Runs the model: how likely each pixel is the subject, back at the picture's size. On the GPU
/// the run's working memory (3 GB) goes back to the card when it ends.
fn run(session: &mut Session, device: CutoutDevice, image: &RgbImage) -> anyhow::Result<GrayImage> {
    let input = Tensor::from_array(prepare(image))?;
    let inputs = ort::inputs!["input_image" => input];
    let options = if device == CutoutDevice::Gpu { onnx::freeing_gpu_memory_after()? } else { RunOptions::new()? };
    let outputs = session.run_with_options(inputs, &options)?;
    let logits = outputs["output_image"].try_extract_array::<f32>()?;
    let side = SIDE as usize;
    anyhow::ensure!(logits.len() == side * side, "unexpected output of {} values", logits.len());
    let alpha: Vec<u8> = logits.iter().map(|&logit| (255.0 / (1.0 + (-logit).exp())).round() as u8).collect();
    let square = GrayImage::from_raw(SIDE, SIDE, alpha).ok_or_else(|| anyhow::anyhow!("mask buffer"))?;
    Ok(image::imageops::resize(&square, image.width(), image.height(), FilterType::Triangle))
}

fn encode(mask: &GrayImage) -> AppResult<Vec<u8>> {
    let mut png = std::io::Cursor::new(Vec::new());
    mask.write_to(&mut png, ImageFormat::Png).map_err(|e| AppError::internal(anyhow::anyhow!("mask PNG: {e}")))?;
    Ok(png.into_inner())
}

/// A session builder for `target`; on the GPU, failing when CUDA cannot be used.
///
/// On the GPU the session does not plan one block for all of a run's buffers from the run
/// before (ONNX Runtime's memory pattern): that block has to be found whole, which after the
/// first run takes more of the card than the first run did, and fails under a memory limit the
/// first run fits in. Without it every run allocates as the first one does.
fn session_builder(environment: &Environment, target: Target) -> anyhow::Result<SessionBuilder> {
    let builder = Session::builder(environment)?;
    if target.device != CutoutDevice::Gpu {
        return Ok(builder);
    }
    builder
        .with_memory_pattern(false)
        .map_err(|e| anyhow::anyhow!("configure ONNX Runtime: {e}"))?
        .with_execution_providers([onnx::cuda(target.gpu_memory)])
        .map_err(|e| anyhow::anyhow!("CUDA: {e}"))
}

/// The weights on disk, fetched and checked the first time.
async fn fetch(dir: &Path, weights: &Weights) -> anyhow::Result<PathBuf> {
    let path = dir.join(weights.file);
    if tokio::fs::try_exists(&path).await? {
        return Ok(path);
    }
    tokio::fs::create_dir_all(dir).await?;
    if let Some(kept) = adopt_former(dir, &path, weights.file).await {
        return Ok(kept);
    }
    tracing::info!(url = weights.url, "fetching the cut-out model");
    let partial = dir.join(format!("{}.part", weights.file));
    let mut response = reqwest::get(weights.url).await?.error_for_status()?;
    // A volume Docker created before the image had this directory is root's: chown it to our uid.
    let mut file = std::fs::File::create(&partial)
        .map_err(|e| anyhow::anyhow!("{} must be writable by this user: {e}", dir.display()))?;
    let mut hash = Sha256::new();
    while let Some(chunk) = response.chunk().await? {
        hash.update(&chunk);
        file.write_all(&chunk)?;
    }
    file.sync_all()?;
    let digest = hex::encode(hash.finalize());
    if digest != weights.sha256 {
        let _ = tokio::fs::remove_file(&partial).await;
        anyhow::bail!("{} hashed to {digest}, not the pinned {}", weights.url, weights.sha256);
    }
    tokio::fs::rename(&partial, &path).await?;
    Ok(path)
}

/// Weights kept where the stamp cut-out kept them (`models/stamp`, beside `models/cutout` in the
/// same volume): moved here, or used where they are when they cannot be moved, rather than
/// fetched again.
async fn adopt_former(dir: &Path, path: &Path, file: &str) -> Option<PathBuf> {
    if dir.file_name()? != "cutout" {
        return None;
    }
    let former = dir.parent()?.join("stamp").join(file);
    if !tokio::fs::try_exists(&former).await.unwrap_or(false) {
        return None;
    }
    match tokio::fs::rename(&former, path).await {
        Ok(()) => {
            tracing::info!(from = %former.display(), to = %path.display(), "cut-out model moved");
            Some(path.to_owned())
        }
        Err(error) => {
            tracing::warn!(from = %former.display(), %error, "cut-out model used where it is");
            Some(former)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn png(width: u32, height: u32) -> Vec<u8> {
        let mut bytes = std::io::Cursor::new(Vec::new());
        RgbImage::new(width, height).write_to(&mut bytes, ImageFormat::Png).unwrap();
        bytes.into_inner()
    }

    fn reason(result: AppResult<RgbImage>) -> String {
        result.err().map(|error| error.reason.into_owned()).unwrap_or_default()
    }

    #[test]
    fn only_pictures_up_to_the_editors_size_are_taken() {
        assert_eq!(decode(&png(640, 480)).unwrap().dimensions(), (640, 480));
        assert_eq!(reason(decode(b"GIF89a not this")), "IMAGE_INVALID");
        assert_eq!(reason(decode(&png(1025, 10))), "IMAGE_TOO_LARGE");
    }

    /// A PNG whose header declares `width` × `height` and holds no pixels: under a hundred bytes.
    fn declared_png(width: u32, height: u32) -> Vec<u8> {
        fn chunk(out: &mut Vec<u8>, kind: &[u8; 4], data: &[u8]) {
            out.extend_from_slice(&(data.len() as u32).to_be_bytes());
            let start = out.len();
            out.extend_from_slice(kind);
            out.extend_from_slice(data);
            let crc = crc32(&out[start..]);
            out.extend_from_slice(&crc.to_be_bytes());
        }
        fn crc32(bytes: &[u8]) -> u32 {
            let mut crc = !0u32;
            for byte in bytes {
                crc ^= u32::from(*byte);
                for _ in 0..8 {
                    crc = if crc & 1 == 1 { (crc >> 1) ^ 0xEDB8_8320 } else { crc >> 1 };
                }
            }
            !crc
        }
        let mut out = b"\x89PNG\r\n\x1a\n".to_vec();
        let mut header = Vec::new();
        header.extend_from_slice(&width.to_be_bytes());
        header.extend_from_slice(&height.to_be_bytes());
        header.extend_from_slice(&[8, 2, 0, 0, 0]); // 8-bit RGB, no interlace
        chunk(&mut out, b"IHDR", &header);
        // An empty zlib stream: the reader wants image data before it says the size.
        chunk(&mut out, b"IDAT", &[0x78, 0x9c, 0x03, 0x00, 0x00, 0x00, 0x00, 0x01]);
        chunk(&mut out, b"IEND", &[]);
        out
    }

    #[tokio::test]
    async fn weights_kept_for_the_stamp_cut_out_are_moved_not_fetched_again() {
        let root = std::env::temp_dir().join(format!("tokuly-cutout-{}", std::process::id()));
        let (old, new) = (root.join("stamp"), root.join("cutout"));
        std::fs::create_dir_all(&old).unwrap();
        std::fs::write(old.join("w.onnx"), b"weights").unwrap();
        let weights = Weights { file: "w.onnx", url: "http://127.0.0.1:9/never", sha256: "" };
        let path = fetch(&new, &weights).await.unwrap();
        assert_eq!(path, new.join("w.onnx"));
        assert_eq!(std::fs::read(&path).unwrap(), b"weights");
        assert!(!old.join("w.onnx").exists());
        std::fs::remove_dir_all(&root).unwrap();
    }

    #[test]
    fn a_huge_picture_is_refused_from_its_header_before_anything_is_decoded() {
        let bomb = declared_png(20_000, 20_000);
        assert!(bomb.len() < 100);
        assert_eq!(check(&bomb).err().map(|error| error.reason.into_owned()), Some("IMAGE_TOO_LARGE".to_owned()));
        assert_eq!(reason(decode(&bomb)), "IMAGE_TOO_LARGE");
        // Within the size, the same header passes the check (its missing pixels fail the decode).
        assert!(check(&declared_png(640, 480)).is_ok());
        assert_eq!(reason(decode(&declared_png(640, 480))), "IMAGE_INVALID");
    }

    #[test]
    fn the_model_sees_a_normalised_square() {
        let white = RgbImage::from_pixel(300, 200, image::Rgb([255, 255, 255]));
        let input = prepare(&white);
        assert_eq!(input.shape(), &[1, 3, SIDE as usize, SIDE as usize]);
        // White, in ImageNet's terms: (1 - mean) / std on every channel.
        for channel in 0..3 {
            let expected = (1.0 - MEAN[channel]) / STD[channel];
            assert!((input[[0, channel, 512, 512]] - expected).abs() < 1e-5);
        }
    }

    /// The real model, where the machine has it: `TOKULY_TEST_ONNXRUNTIME`
    /// (the library), `TOKULY_TEST_CUTOUT_MODELS` (a directory with, or for,
    /// the weights) and `TOKULY_TEST_CUTOUT_PHOTO` (a photo with one subject
    /// in the middle). `cargo test -p tokuly-media cutout -- --ignored`.
    #[tokio::test]
    #[ignore = "needs ONNX Runtime and the model's weights"]
    async fn a_photo_comes_back_with_its_subject_kept_and_its_background_gone() {
        let var = |name: &str| std::env::var(name).unwrap_or_else(|_| panic!("set {name}"));
        let cfg = MediaConfig {
            cutout_device: std::env::var("TOKULY_TEST_CUTOUT_DEVICE").map_or(CutoutDevice::Gpu, |device| {
                <CutoutDevice as clap::ValueEnum>::from_str(&device, true).unwrap()
            }),
            cutout_onnxruntime: var("TOKULY_TEST_ONNXRUNTIME").into(),
            cutout_models: var("TOKULY_TEST_CUTOUT_MODELS").into(),
            ..MediaConfig::default()
        };
        let mut photo = image::open(var("TOKULY_TEST_CUTOUT_PHOTO")).unwrap();
        photo = photo.resize(MAX_SIDE, MAX_SIDE, FilterType::Triangle);
        let mut jpeg = std::io::Cursor::new(Vec::new());
        photo.to_rgb8().write_to(&mut jpeg, ImageFormat::Jpeg).unwrap();

        let idle = std::time::Duration::from_secs(10);
        let cutout = Cutout::new(&cfg, ModelPolicy { idle, keep_loaded: false }).unwrap();
        let engine = cutout.engine.clone();
        let jpeg = jpeg.into_inner();
        cutout.warm_up().await;
        assert!(!engine.is_loaded(), "the start fetches the weights, loads nothing");
        let started = std::time::Instant::now();
        drop(engine.get().await.unwrap());
        eprintln!("loaded in {:?}", started.elapsed());
        let started = std::time::Instant::now();
        let mask = cutout.answer(jpeg.clone()).await.unwrap();
        let device = engine.get().await.unwrap().device;
        eprintln!("cut out on {device:?} in {:?} once loaded", started.elapsed());
        let mask_png = mask.clone();
        let mask = image::load_from_memory(&mask).unwrap().to_luma8();

        assert_eq!(mask.dimensions(), photo.to_rgb8().dimensions());
        let (width, height) = mask.dimensions();
        assert!(mask.get_pixel(width / 2, height / 2)[0] > 200, "the subject in the middle stays");
        assert!(mask.get_pixel(2, 2)[0] < 50, "a corner of the background goes");

        tokio::time::sleep(idle + std::time::Duration::from_secs(2)).await;
        assert!(!engine.is_loaded(), "released after the idle time");
        assert_eq!(cutout.answer(jpeg).await.unwrap(), mask_png, "loaded again, the same mask");
    }
}
