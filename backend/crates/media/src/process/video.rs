//! The video recipe: one upload becomes an adaptive HLS stream plus the
//! extras players and feeds need.
//!
//! ```text
//! video/<asset_id>/
//!   hls/master.m3u8                 adaptive playlist (the `hls_url`)
//!   hls/<rung>/index.m3u8 …         H.264 renditions, fMP4 (CMAF) segments
//!   hls/<rung>-av1/index.m3u8 …     optional AV1 rendition of the top rung
//!   hls/audio/index.m3u8 …          AAC audio shared by all renditions
//!   storyboard/storyboard.vtt …     seek-preview track and its sprite sheets
//!   preview.webp                    short muted animated preview
//!   clip.mp4                        progressive MP4 (clips of at most 60 s)
//! img/<asset_id>/…                  poster variants (processed like any image)
//! ```
//!
//! The source is decoded once into all H.264 rungs ([`super::encode`], which
//! owns every video encode of the server). The extras are then cut
//! from those renditions rather than from the source: they are well-formed
//! whatever the upload looked like (seekable, upright, deinterlaced, SDR),
//! and the small ones decode in no time.
use std::path::{Path, PathBuf};

use futures::{StreamExt as _, TryStreamExt as _};
use tokuly_core::storage::Bucket;
use tokuly_proto::media::{Rendition, VideoInfo};

use super::{
    ProcessError, ProcessResult, Progress, blocking,
    encode::{AUDIO_DIR, Source},
    ffmpeg::{Args, Stage, timeout_for},
    hls::{self, Bitrates, MediaPlaylist},
    image,
    ladder::{self, Rung},
    storyboard,
};
use crate::{Media, assets::AssetRow, lifecycle::Processed, recipe, store};

/// Clips up to this length also get a progressive MP4.
const MP4_MAX_SECONDS: f64 = 60.0;
/// Largest source frame accepted (either edge).
const MAX_SOURCE_EDGE: u32 = 8192;
/// Players that take the first rung listed (Apple's) start on the best one
/// of at most this short side and this measured average: what an ordinary
/// phone connection loads faster than it plays.
const START_RUNG: u32 = 1080;
const START_BITRATE: u64 = 5_000_000;
/// Top rung of a video that fits its owner's daily budget only at this size.
const OVER_BUDGET_RUNG: u32 = 1080;
/// The animated preview: a few seconds at a low frame rate.
const PREVIEW_SECONDS: f64 = 3.0;
const PREVIEW_EDGE: u32 = 320;
const PREVIEW_FPS: u32 = 10;
/// Files uploaded to the object store in parallel.
const UPLOAD_CONCURRENCY: usize = 8;

/// Progress milestones (percent) of the recipe's stages.
mod stage {
    pub const FETCHED: i32 = 5;
    pub const TRANSCODED: i32 = 80;
    pub const EXTRAS: i32 = 90;
}

/// A representative frame from early in the video, taken from the top rung.
/// (Seeking in arbitrary uploads is unreliable; our own renditions are not.)
fn poster_args(rendition: &Path, duration: f64, out: &Path) -> Args {
    let at = (duration * 0.1).min(10.0);
    Args::new()
        .input_playlist(rendition)
        .args(["-an", "-vf"])
        // `thumbnail` picks the most typical of the next 24 frames, which
        // avoids black frames and mid-transition blurs.
        .arg(format!("trim=start={at:.3},thumbnail=24,setsar=1"))
        .args(["-frames:v", "1"])
        .strip_metadata()
        .arg(out)
}

fn storyboard_args(rendition: &Path, layout: storyboard::Layout, out_dir: &Path) -> Args {
    Args::new()
        .input_playlist(rendition)
        .args(["-an", "-vf"])
        .arg(layout.filter())
        .args(["-c:v", "libwebp", "-quality", "60", "-start_number", "1"])
        .arg(out_dir.join("sprite_%03d.webp"))
}

fn preview_args(rendition: &Path, rung: &Rung, duration: f64, out: &Path) -> Args {
    // Skip intros on longer videos; short clips preview from the start.
    let start = if duration > 4.0 * PREVIEW_SECONDS { (duration * 0.2).min(30.0) } else { 0.0 };
    let (width, height) = image::scaled_dimensions(rung.width, rung.height, PREVIEW_EDGE);
    Args::new()
        .input_playlist(rendition)
        .args(["-an", "-vf"])
        // Cut with a filter rather than by seeking the input: exact, and it
        // works on single-segment playlists where seeking yields nothing.
        .arg(format!(
            "trim=start={start:.3}:duration={PREVIEW_SECONDS},setpts=PTS-STARTPTS,fps={PREVIEW_FPS},scale={}:{}:flags=lanczos",
            width.max(2) / 2 * 2,
            height.max(2) / 2 * 2
        ))
        .args(["-c:v", "libwebp_anim", "-quality", "55", "-loop", "0"])
        .strip_metadata()
        .arg(out)
}

/// Remuxes (no re-encode) the top rung and the audio into a fast-start MP4.
fn mp4_args(video: &Path, audio: Option<&Path>, out: &Path) -> Args {
    let mut args = Args::new().input_playlist(video);
    if let Some(audio) = audio {
        args = args.input_playlist(audio);
    }
    args = args.args(["-map", "0:v:0"]);
    if audio.is_some() {
        args = args.args(["-map", "1:a:0"]);
    }
    args.args(["-c", "copy", "-movflags", "+faststart"]).strip_metadata().arg(out)
}

fn content_type_of(path: &Path) -> &'static str {
    match path.extension().and_then(|e| e.to_str()) {
        Some("m3u8") => "application/vnd.apple.mpegurl",
        Some("m4s") => "video/iso.segment",
        Some("mp4") => "video/mp4",
        Some("vtt") => "text/vtt",
        Some("webp") => "image/webp",
        _ => "application/octet-stream",
    }
}

/// Every file below `dir`, as paths relative to it.
fn list_files(dir: &Path) -> std::io::Result<Vec<PathBuf>> {
    fn walk(root: &Path, dir: &Path, out: &mut Vec<PathBuf>) -> std::io::Result<()> {
        for entry in std::fs::read_dir(dir)? {
            let path = entry?.path();
            if path.is_dir() {
                walk(root, &path, out)?;
            } else if let Ok(relative) = path.strip_prefix(root) {
                out.push(relative.to_path_buf());
            }
        }
        Ok(())
    }
    let mut files = Vec::new();
    walk(dir, dir, &mut files)?;
    files.sort();
    Ok(files)
}

/// One finished HLS rendition, measured from the files ffmpeg wrote.
struct Measured {
    /// Directory name below `hls/`.
    dir: String,
    width: u32,
    height: u32,
    frame_rate: f64,
    codec: &'static str,
    codecs: String,
    bitrates: Bitrates,
    short_side: u32,
    /// Length of the rendition's playlist.
    seconds: f64,
}

impl Media {
    pub(crate) async fn process_video(&self, asset: &AssetRow, progress: &Progress) -> ProcessResult<Processed> {
        let core = &self.core;
        let scratch = self.scratch_dir(asset.id)?;
        let work = scratch.path();
        let path = self.fetch_original(asset, work).await?;
        progress.set(stage::FETCHED).await?;

        let probe = self.ffmpeg.probe(&path).await?;
        let Some(video) = probe.video else {
            return Err(ProcessError::rejected("NOT_A_VIDEO", "the file has no video stream"));
        };
        if video.width.max(video.height) > MAX_SOURCE_EDGE {
            return Err(ProcessError::rejected("VIDEO_TOO_LARGE", format!("{}x{} frames", video.width, video.height)));
        }
        // The header's duration is whatever the file says; the packets tell
        // how long it really plays (read without decoding). The longer wins.
        let limit = recipe::read_limit_seconds(&self.live(), asset.asset_purpose());
        // One second past the limit is enough to tell a recording is too long.
        let measured = self.ffmpeg.measure_duration(&path, probe.mov, limit.map(|s| s + 1.0), timeout_for(0.0)).await?;
        let duration = probe.duration.max(measured);
        if duration <= 0.0 {
            return Err(ProcessError::rejected("CORRUPT_MEDIA", "the video has no measurable duration"));
        }
        self.check_duration(asset, duration)?;
        // The ladder for what encodes it; a video the owner's daily budget has
        // no room for at full size stops at 1080p.
        let ladder_for = |on_gpu: bool, up_to: u32| {
            let target = recipe::encode_target(&self.cfg, asset.asset_purpose(), on_gpu);
            let target = ladder::Target { max_short_side: target.max_short_side.min(up_to), ..target };
            ladder::ladder(video.width, video.height, video.frame_rate, target)
        };
        let full = ladder_for(self.ffmpeg.encodes_on_gpu().await, u32::MAX);
        let up_to = if self.reserve_transcode(asset, duration, ladder::weight(&full)).await? {
            u32::MAX
        } else {
            OVER_BUDGET_RUNG
        };
        let timeout = timeout_for(duration);
        let tonemap = video.hdr && self.ffmpeg.has_filter("zscale").await && self.ffmpeg.has_filter("tonemap").await;
        if video.hdr && !tonemap {
            tracing::warn!(asset_id = %asset.id, "HDR source but this ffmpeg lacks zscale/tonemap: colours will look washed out");
        }
        let source = Source { path: &path, video: &video, audio: probe.audio.as_ref(), tonemap, limit };

        // A retry starts from a clean slate, never mixing two attempts' files.
        crate::lifecycle::remove_renditions(core, asset.id).await?;
        let hls_dir = work.join("hls");
        tokio::fs::create_dir_all(&hls_dir).await?;

        // ── transcode ──
        let h264_end = if self.cfg.av1 { (stage::FETCHED + stage::TRANSCODED) / 2 } else { stage::TRANSCODED };
        let ladder_stage = Stage { progress, duration, from: stage::FETCHED, to: h264_end };
        let rungs = self
            .ffmpeg
            .encode_ladder(&source, |on_gpu| ladder_for(on_gpu, up_to), &hls_dir, Some(ladder_stage), timeout)
            .await?;
        let mut renditions = Vec::with_capacity(rungs.len() + 1);
        for rung in &rungs {
            renditions.push(self.measure_rendition(&hls_dir, &rung.name, "h264").await?);
        }
        // The encoder stops at the read limit; an output that got there came
        // from a longer source than every measurement showed, so it is
        // refused rather than kept cut down.
        let encoded = renditions.iter().map(|r| r.seconds).fold(0.0, f64::max);
        if recipe::reached_read_limit(&self.live(), asset.asset_purpose(), encoded) {
            return Err(ProcessError::rejected("MEDIA_TOO_LONG", format!("{encoded:.0} s encoded")));
        }
        if self.cfg.av1 {
            let name = format!("{}-av1", rungs[0].name);
            let out_dir = hls_dir.join(&name);
            tokio::fs::create_dir_all(&out_dir).await?;
            let av1_stage = Stage { progress, duration, from: h264_end, to: stage::TRANSCODED };
            self.ffmpeg.encode_av1(&source, &rungs[0], &out_dir, av1_stage, timeout).await?;
            renditions.push(self.measure_rendition(&hls_dir, &name, "av1").await?);
        }
        let audio = match source.audio {
            Some(_) => Some(self.measure_audio(&hls_dir).await?),
            None => None,
        };
        progress.set(stage::TRANSCODED).await?;

        // ── master playlist ──
        let (h264, av1): (Vec<&Measured>, Vec<&Measured>) = renditions.iter().partition(|r| r.codec == "h264");
        let ordered = hls::start_order(
            h264,
            |r| r.short_side,
            |r| r.short_side <= START_RUNG && r.bitrates.average <= START_BITRATE,
        )
        .into_iter()
        .chain(av1);
        let variants: Vec<hls::Variant> = ordered
            .map(|r| hls::Variant {
                uri: format!("{}/index.m3u8", r.dir),
                width: r.width,
                height: r.height,
                frame_rate: r.frame_rate,
                codecs: r.codecs.clone(),
                bitrates: r.bitrates,
            })
            .collect();
        tokio::fs::write(hls_dir.join("master.m3u8"), hls::master_playlist(&variants, audio.as_ref())).await?;

        // ── extras ──
        let top = &rungs[0];
        let smallest = rungs.last().expect("a ladder has at least one rung");
        let playlist_of = |rung: &Rung| hls_dir.join(&rung.name).join("index.m3u8");

        let poster_path = work.join("poster.png");
        self.ffmpeg.run(poster_args(&playlist_of(top), duration, &poster_path), None, timeout).await?;
        let poster_bytes = tokio::fs::read(&poster_path).await?;
        let decoded = blocking(move || image::decode(&poster_bytes)).await?;
        let poster =
            self.publish_image(asset.id, decoded, recipe::largest_image_edge(&self.cfg, asset.asset_purpose())).await?;

        let storyboard_dir = work.join("storyboard");
        tokio::fs::create_dir_all(&storyboard_dir).await?;
        let layout = storyboard::Layout::new(duration, smallest.width, smallest.height);
        self.ffmpeg.run(storyboard_args(&playlist_of(smallest), layout, &storyboard_dir), None, timeout).await?;
        let sheets = (list_files(&storyboard_dir)?.len() as u32).min(layout.sheets());
        tokio::fs::write(storyboard_dir.join("storyboard.vtt"), storyboard::vtt(layout, duration, sheets)).await?;

        self.ffmpeg
            .run(preview_args(&playlist_of(smallest), smallest, duration, &work.join("preview.webp")), None, timeout)
            .await?;

        let has_mp4 = duration <= MP4_MAX_SECONDS;
        let audio_playlist = hls_dir.join(AUDIO_DIR).join("index.m3u8");
        if has_mp4 {
            let audio_input = audio.is_some().then_some(audio_playlist.as_path());
            self.ffmpeg.run(mp4_args(&playlist_of(top), audio_input, &work.join("clip.mp4")), None, timeout).await?;
        }
        let loudness_lufs = if audio.is_some() {
            self.measure_loudness(Args::new().input_playlist(&audio_playlist), timeout).await?
        } else {
            0.0
        };
        progress.set(stage::EXTRAS).await?;

        // ── publish ──
        // The master playlist goes last: nothing points at a rendition that
        // is not completely there.
        let prefix = store::video_prefix(asset.id);
        let mut uploads: Vec<(PathBuf, String)> = Vec::new();
        for relative in list_files(&hls_dir)?.into_iter().filter(|file| file != Path::new("master.m3u8")) {
            uploads.push((hls_dir.join(&relative), format!("{prefix}hls/{}", relative.to_string_lossy())));
        }
        for relative in list_files(&storyboard_dir)? {
            uploads
                .push((storyboard_dir.join(&relative), format!("{prefix}storyboard/{}", relative.to_string_lossy())));
        }
        uploads.push((work.join("preview.webp"), format!("{prefix}preview.webp")));
        if has_mp4 {
            uploads.push((work.join("clip.mp4"), format!("{prefix}clip.mp4")));
        }
        self.upload_files(uploads, progress, stage::EXTRAS, 99).await?;
        let master_key = format!("{prefix}hls/master.m3u8");
        core.storage
            .put_file(
                Bucket::Media,
                &master_key,
                &hls_dir.join("master.m3u8"),
                content_type_of(Path::new("master.m3u8")),
                Some(store::PUBLIC_CACHE),
            )
            .await?;

        // ── describe ──
        let url = |key: String| core.storage.media_url(&key);
        let mut described: Vec<Rendition> = renditions
            .iter()
            .map(|r| Rendition {
                name: r.dir.clone(),
                width: r.width as i32,
                height: r.height as i32,
                bitrate_kbps: (r.bitrates.average / 1000) as i32,
                codec: r.codec.to_owned(),
                url: url(format!("{prefix}hls/{}/index.m3u8", r.dir)),
                ..Default::default()
            })
            .collect();
        if let Some(audio) = &audio {
            described.push(Rendition {
                name: AUDIO_DIR.to_owned(),
                bitrate_kbps: (audio.bitrates.average / 1000) as i32,
                codec: "aac".to_owned(),
                url: url(format!("{prefix}hls/{AUDIO_DIR}/index.m3u8")),
                ..Default::default()
            });
        }
        let hls_url = url(master_key);
        let mp4_url = if has_mp4 { url(format!("{prefix}clip.mp4")) } else { String::new() };
        let info = VideoInfo {
            duration_seconds: duration,
            width: top.width as i32,
            height: top.height as i32,
            frame_rate: top.frame_rate.as_f64(),
            hls_url: hls_url.clone(),
            mp4_url: mp4_url.clone(),
            poster: Some(poster.clone()).into(),
            storyboard_url: url(format!("{prefix}storyboard/storyboard.vtt")),
            renditions: described,
            has_audio: audio.is_some(),
            preview_url: url(format!("{prefix}preview.webp")),
            loudness_lufs,
            ..Default::default()
        };
        Ok(Processed {
            // Short clips play anywhere from the MP4; everything else streams.
            url: if has_mp4 { mp4_url } else { hls_url },
            image: Some(poster),
            video: Some(info),
            ..Default::default()
        })
    }

    /// Reads back one rendition ffmpeg wrote: its real codec level, size and
    /// measured bitrates (the encoder only promised a ceiling).
    async fn measure_rendition(&self, hls_dir: &Path, name: &str, codec: &'static str) -> ProcessResult<Measured> {
        let dir = hls_dir.join(name);
        let playlist_path = dir.join("index.m3u8");
        let probe = self.ffmpeg.probe_output(&playlist_path).await?;
        let Some(video) = probe.video else {
            return Err(ProcessError::transient(format!("rendition {name} has no video")));
        };
        let playlist = MediaPlaylist::parse(&tokio::fs::read_to_string(&playlist_path).await?);
        let bitrates = playlist.bitrates(|uri| std::fs::metadata(dir.join(uri)).map(|m| m.len()).unwrap_or(0));
        let codecs = if codec == "av1" {
            hls::av1_codec_string(video.level)
        } else {
            hls::h264_codec_string(&video.profile, video.level)
        };
        Ok(Measured {
            dir: name.to_owned(),
            width: video.width,
            height: video.height,
            frame_rate: video.frame_rate,
            codec,
            codecs,
            bitrates,
            short_side: video.width.min(video.height),
            seconds: playlist.duration(),
        })
    }

    async fn measure_audio(&self, hls_dir: &Path) -> ProcessResult<hls::Audio> {
        let dir = hls_dir.join(AUDIO_DIR);
        let playlist = MediaPlaylist::parse(&tokio::fs::read_to_string(dir.join("index.m3u8")).await?);
        let bitrates = playlist.bitrates(|uri| std::fs::metadata(dir.join(uri)).map(|m| m.len()).unwrap_or(0));
        Ok(hls::Audio { uri: format!("{AUDIO_DIR}/index.m3u8"), codecs: hls::AAC_LC.to_owned(), channels: 2, bitrates })
    }

    /// Uploads `(local path, object key)` pairs to the media bucket, a few
    /// at a time, reporting progress across `from..to` percent.
    pub(crate) async fn upload_files(
        &self,
        files: Vec<(PathBuf, String)>,
        progress: &Progress,
        from: i32,
        to: i32,
    ) -> ProcessResult<()> {
        let total = files.len().max(1);
        let storage = &self.core.storage;
        let mut uploads = futures::stream::iter(files)
            .map(|(path, key)| async move {
                storage.put_file(Bucket::Media, &key, &path, content_type_of(&path), Some(store::PUBLIC_CACHE)).await
            })
            .buffer_unordered(UPLOAD_CONCURRENCY);
        let mut done = 0usize;
        while uploads.try_next().await?.is_some() {
            done += 1;
            progress.within(from, to, done as f64 / total as f64).await?;
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn files_get_their_streaming_content_types() {
        assert_eq!(content_type_of(Path::new("hls/720p/index.m3u8")), "application/vnd.apple.mpegurl");
        assert_eq!(content_type_of(Path::new("seg_00001.m4s")), "video/iso.segment");
        assert_eq!(content_type_of(Path::new("init_0.mp4")), "video/mp4");
        assert_eq!(content_type_of(Path::new("storyboard.vtt")), "text/vtt");
        assert_eq!(content_type_of(Path::new("sprite_001.webp")), "image/webp");
    }
}
