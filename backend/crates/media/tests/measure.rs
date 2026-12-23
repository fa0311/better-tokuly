//! What the encoding settings give: quality, bitrate, size and time of every
//! rendition of a few clips and photos, through the real pipeline. Run by
//! hand (`tools/media-quality/README.md`), never by CI: it takes minutes,
//! needs an ffmpeg with libvmaf and the material `fetch.sh` downloads.
#[path = "media/support/mod.rs"]
mod support;

use std::{path::PathBuf, time::Instant};

use clap::Parser as _;
use support::*;
use tokio::process::Command;
use tokuly_media::{MediaConfig, config::ScreeningDevice, testing::process_step};
use tokuly_proto::media::*;

/// A 3x phone held upright.
const PHONE: (f64, f64) = (1320.0, 2868.0);

/// The server's settings, from `TOKULY_MEDIA_*` like the server's own.
#[derive(clap::Parser)]
struct Settings {
    #[command(flatten)]
    media: MediaConfig,
}

/// Files of `dir`, by name.
fn files(dir: PathBuf) -> Vec<PathBuf> {
    let mut files: Vec<PathBuf> =
        std::fs::read_dir(dir).into_iter().flatten().filter_map(|entry| Some(entry.ok()?.path())).collect();
    files.sort();
    files
}

fn stem(path: &std::path::Path) -> String {
    path.file_stem().unwrap_or_default().to_string_lossy().into_owned()
}

/// VMAF of `shown` against `original`, each through its filter chain: the mean, and the 5th percentile of the frames.
async fn vmaf(
    cfg: &MediaConfig,
    shown: (&std::path::Path, &str),
    original: (&std::path::Path, &str),
    model: &str,
) -> (f64, f64) {
    if std::env::var("MEDIA_QUALITY_SCORES").is_ok_and(|scores| scores == "0") {
        return (f64::NAN, f64::NAN);
    }
    let log = tempfile::NamedTempFile::new().unwrap();
    // Frames are paired by number: the containers' clocks differ.
    let clock = "settb=AVTB,setpts=N/30/TB";
    let graph = format!(
        "[0:v]{},{clock}[d];[1:v]{},{clock}[r];[d][r]libvmaf=model=version={model}:n_threads=8:log_fmt=json:log_path={}",
        shown.1,
        original.1,
        log.path().display()
    );
    let output = Command::new(&cfg.ffmpeg_path)
        .args(["-nostdin", "-v", "error", "-i"])
        .arg(shown.0)
        .arg("-i")
        .arg(original.0)
        .args(["-lavfi", &graph, "-f", "null", "-"])
        .output()
        .await
        .unwrap();
    assert!(output.status.success(), "{}", String::from_utf8_lossy(&output.stderr));
    let report: serde_json::Value = serde_json::from_slice(&std::fs::read(log.path()).unwrap()).unwrap();
    let mut frames: Vec<f64> =
        report["frames"].as_array().unwrap().iter().map(|frame| frame["metrics"]["vmaf"].as_f64().unwrap()).collect();
    frames.sort_by(f64::total_cmp);
    (report["pooled_metrics"]["vmaf"]["mean"].as_f64().unwrap(), frames[frames.len() / 20])
}

#[tokio::test(flavor = "multi_thread")]
#[ignore = "a measurement, run by hand: tools/media-quality/README.md"]
async fn measure() {
    let dir = PathBuf::from(std::env::var("MEDIA_QUALITY_DIR").expect("MEDIA_QUALITY_DIR: what fetch.sh filled"));
    // Without a classifier to wait for.
    let cfg = MediaConfig { screening_device: ScreeningDevice::Off, ..Settings::parse_from(["measure"]).media };
    let h = start_with(cfg.clone()).await;
    let encoder = h.media.ffmpeg().video_encoders().await.h264.as_ref().map_or("libx264", |hardware| hardware.label());
    let work = tempfile::tempdir().unwrap();

    println!("clip\tkind\tencoder\trung\tkbit/s\tVMAF\tVMAF p5\tMB/min\tshown s\tjob s");
    for clip in files(dir.join("clips")) {
        // Signed in anew for every file: the whole takes longer than a session's token lasts.
        let user = h.app.user(&stem(&clip)).await;
        // A clip as a phone shows it, a long video as a 4K screen does.
        for (kind, purpose, screen, model) in [
            ("clip", AssetPurpose::ASSET_PURPOSE_STORY, 1080, "vmaf_v0.6.1"),
            ("long", AssetPurpose::ASSET_PURPOSE_VIDEO, 2160, "vmaf_4k_v0.6.1"),
        ] {
            let asset = h.upload(&user, purpose, "clip.mp4", "video/mp4", read(&clip).await).await;
            let started = Instant::now();
            process_step(&h.media, asset_id(&asset)).await.unwrap();
            let shown = started.elapsed().as_secs_f64();
            h.media.process_now(asset_id(&asset)).await.unwrap();
            let seconds = started.elapsed().as_secs_f64();
            let asset = h.get_asset(&user, &asset.id).await.unwrap();
            let info = asset.video.as_option().unwrap_or_else(|| panic!("{}: {asset:?}", clip.display()));
            let rungs: Vec<&Rendition> = info.renditions.iter().filter(|r| r.height > 0).collect();
            // The screen every rung is enlarged to, whatever the largest one is.
            let scale = f64::from(screen) / f64::from(info.width.min(info.height));
            let even = |edge: i32| (f64::from(edge) * scale / 2.0).round() as i32 * 2;
            let size = format!("scale={}:{}:flags", even(info.width), even(info.height));
            for rung in &rungs {
                // fMP4: the initialization segment and the segments, one after the other, are a file.
                let playlist = String::from_utf8(h.media_object(&rung.url).await.unwrap()).unwrap();
                let base = rung.url.rsplit_once('/').unwrap().0;
                let init = playlist.split_once("#EXT-X-MAP:URI=\"").unwrap().1.split_once('"').unwrap().0;
                let mut bytes = Vec::new();
                for name in std::iter::once(init).chain(playlist.lines().filter(|line| line.ends_with(".m4s"))) {
                    bytes.extend(h.media_object(&format!("{base}/{name}")).await.unwrap());
                }
                let path = work.path().join("rung.mp4");
                std::fs::write(&path, bytes).unwrap();
                // Small rungs have every other frame of a 60 fps source.
                let rate = if info.frame_rate > 30.5 && rung.width.min(rung.height) < 720 {
                    info.frame_rate / 2.0
                } else {
                    info.frame_rate
                };
                let (mean, low) = vmaf(
                    &cfg,
                    (&path, &format!("{size}=bicubic")),
                    (&clip, &format!("fps={rate:.5},{size}=lanczos,format=yuv420p")),
                    model,
                )
                .await;
                let megabytes = f64::from(rung.bitrate_kbps) * 60.0 / 8.0 / 1000.0;
                println!(
                    "{}\t{kind}\t{encoder}\t{}\t{}\t{mean:.1}\t{low:.1}\t{megabytes:.0}\t{shown:.1}\t{seconds:.1}",
                    stem(&clip),
                    rung.name,
                    rung.bitrate_kbps
                );
            }
        }
    }

    println!("\nphoto\tsize\tKB\tVMAF full screen\tVMAF at 2x zoom");
    for photo in files(dir.join("photos")) {
        let user = h.app.user(&stem(&photo)).await;
        let bytes = read(&photo).await;
        let asset =
            h.upload_and_process(&user, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, "photo.jpg", "image/jpeg", bytes).await;
        let image = asset.image.as_option().unwrap_or_else(|| panic!("{}: {asset:?}", photo.display()));
        for variant in &image.variants {
            let bytes = h.media_object(&variant.url).await.unwrap();
            let path = work.path().join("variant.webp");
            std::fs::write(&path, &bytes).unwrap();
            let mut scores = Vec::new();
            for zoom in [1.0, 2.0] {
                let (width, height) = (f64::from(image.width), f64::from(image.height));
                let scale = (PHONE.0 / width).min(PHONE.1 / height) * zoom;
                let even = |edge: f64| (edge * scale / 2.0) as i64 * 2;
                let (width, height) = (even(width), even(height));
                let screen = format!(
                    "scale={width}:{height}:flags=lanczos,crop={}:{},format=yuv420p",
                    width.min(PHONE.0 as i64),
                    height.min(PHONE.1 as i64)
                );
                scores.push(vmaf(&cfg, (&path, &screen), (&photo, &screen), "vmaf_v0.6.1").await.0);
            }
            println!("{}\t{}\t{}\t{:.1}\t{:.1}", stem(&photo), variant.size, bytes.len() / 1024, scores[0], scores[1]);
        }
    }
}
