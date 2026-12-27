//! The video recipe: one upload becomes an adaptive HLS stream plus the
//! extras players and feeds need.
//!
//! ```text
//! video/<asset_id>/
//!   hls/master.m3u8                 adaptive playlist (the `hls_url`)
//!   hls/<rung>/index.m3u8 …         H.264 renditions, fMP4 (CMAF) segments
//!   hls/<remake>/<rung>/…           renditions made later ([`crate::remake`])
//!   hls/<remake>/<rung>-av1/…       the AV1 ladder of a large video, likewise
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
//!
//! A short video somebody waits for ([`recipe::plays_early`]) is made in two
//! steps, so that it can be watched after the first:
//!
//! | step | makes |
//! |---|---|
//! | [`Media::process_video`] | one rung ([`FIRST_RUNG`]), the audio, the poster (from the source, at the size of the top rung), the storyboard (screening looks at its frames), a master playlist with that rung |
//! | [`Media::process_video_rest`] | the other rungs, AV1, the preview, the MP4, the loudness; then the master playlist with everything |
//!
//! The second step reads the first one's renditions back and writes no object
//! of theirs again but the master playlist, last. Whoever plays the video
//! meanwhile finds every file they were told of.
use std::{
    path::{Path, PathBuf},
    sync::atomic::{AtomicBool, Ordering},
    time::Duration,
};

use futures::{StreamExt as _, TryStreamExt as _};
use tokuly_core::storage::Bucket;
use tokuly_proto::media::{AssetKind, Rendition, VideoInfo};

use super::{
    ProcessError, ProcessResult, Progress, blocking,
    encode::{AUDIO_DIR, Codec, Source},
    ffmpeg::{Args, AudioStream, Stage, VideoStream, timeout_for},
    hls::{self, Bitrates, MediaPlaylist},
    image,
    ladder::{self, Rung},
    look, storyboard,
};
use crate::{Media, assets::AssetRow, lifecycle::Processed, recipe, screening::placement, store};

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
/// Short side of the rung a short video is first shown with (the next smaller
/// one when it has no such rung): sharp enough on a phone. Of a minute in 1080p
/// it takes the GPU no longer than 480p (decoding is what takes time), the CPU
/// 26 s instead of 17 s, and the whole ladder 95 s.
const FIRST_RUNG: u32 = 720;
/// The animated preview: a few seconds at a low frame rate.
const PREVIEW_SECONDS: f64 = 3.0;
const PREVIEW_EDGE: u32 = 320;
const PREVIEW_FPS: u32 = 10;
/// Object names of the extras below `video/<asset_id>/`.
const PREVIEW: &str = "preview.webp";
const CLIP: &str = "clip.mp4";
/// Files uploaded to the object store in parallel.
const UPLOAD_CONCURRENCY: usize = 8;

/// Progress milestones (percent) of the recipe's stages.
mod stage {
    pub const FETCHED: i32 = 5;
    pub const TRANSCODED: i32 = 80;
    pub const EXTRAS: i32 = 90;
}

/// The filters that skip to where the poster is taken, a tenth into the video. A picture that ends
/// before that (a recording whose sound goes on without it) is held on its last frame until there:
/// with no frame left, ffmpeg writes no file and calls it a success.
fn poster_position(duration: f64) -> String {
    let at = (duration * 0.1).min(10.0);
    format!("tpad=stop_mode=clone:stop_duration={at:.3},trim=start={at:.3}")
}

/// A representative frame from early in the video, taken from the top rung.
/// (Seeking in arbitrary uploads is unreliable; our own renditions are not.)
fn poster_args(rendition: &Path, duration: f64, out: &Path) -> Args {
    Args::new()
        .input_playlist(rendition)
        .args(["-an", "-vf"])
        // `thumbnail` picks the most typical of the next 24 frames, which
        // avoids black frames and mid-transition blurs.
        .arg(format!("{},thumbnail=24,setsar=1", poster_position(duration)))
        .args(["-frames:v", "1"])
        .strip_metadata()
        .arg(out)
}

/// [`poster_args`] for a video that has no rendition of the poster's size yet:
/// the frame goes through what the encoder's frames go through. Filtered to the
/// position as well, not sought.
fn source_poster_args(source: &Source<'_>, rung: &Rung, duration: f64, out: &Path) -> Args {
    Args::new()
        .input_up_to(source.path, source.limit)
        .arg("-map")
        .arg(format!("0:{}", source.video.index))
        .arg("-vf")
        .arg(format!(
            "{},{}thumbnail=24,scale={}:{}:flags=lanczos,setsar=1",
            poster_position(duration),
            source.frame_filters(),
            rung.width,
            rung.height
        ))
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

/// [`storyboard_args`] for a video without renditions.
fn source_storyboard_args(source: &Source<'_>, layout: storyboard::Layout, out_dir: &Path) -> Args {
    Args::new()
        .input_up_to(source.path, source.limit)
        .arg("-map")
        .arg(format!("0:{}", source.video.index))
        .arg("-vf")
        .arg(format!("{}{}", source.frame_filters(), layout.filter()))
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

fn cache_control_of(path: &Path) -> &'static str {
    if path.file_name().is_some_and(|name| name == store::MASTER_PLAYLIST) {
        store::PLAYLIST_CACHE
    } else {
        store::PUBLIC_CACHE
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
    /// `Rendition.name`.
    name: String,
    /// Directory below `hls/`.
    dir: String,
    width: u32,
    height: u32,
    frame_rate: f64,
    codec: Codec,
    codecs: String,
    bitrates: Bitrates,
    short_side: u32,
    /// Length of the rendition's playlist.
    seconds: f64,
}

/// An upload, fetched and probed.
struct Upload {
    path: PathBuf,
    video: VideoStream,
    audio: Option<AudioStream>,
    /// Convert HDR to SDR.
    tonemap: bool,
    /// The filters of its look (see [`look`]).
    look: String,
    /// Whether the container is QuickTime/MP4.
    mov: bool,
    /// What the header says it lasts.
    declared_seconds: f64,
}

impl Upload {
    fn source(&self, limit: Option<f64>) -> Source<'_> {
        Source {
            path: &self.path,
            video: &self.video,
            audio: self.audio.as_ref(),
            tonemap: self.tonemap,
            look: &self.look,
            limit,
        }
    }
}

/// The finished renditions of a video below `hls/`, and how its master
/// playlist lists them.
struct Stream {
    renditions: Vec<Measured>,
    audio: Option<hls::Audio>,
}

impl Stream {
    /// The variants of one codec, as the master playlist lists them. Every
    /// codec has every rung: most players choose a codec when they start and
    /// keep to it, so one with only large rungs would leave them no way down.
    fn variants(&self, codec: Codec) -> Vec<hls::Variant> {
        hls::start_order(
            self.renditions.iter().filter(|r| r.codec == codec).collect(),
            |r| r.short_side,
            |r| r.short_side <= START_RUNG && r.bitrates.average <= START_BITRATE,
        )
        .into_iter()
        .map(|r| hls::Variant {
            uri: format!("{}/index.m3u8", r.dir),
            width: r.width,
            height: r.height,
            frame_rate: r.frame_rate,
            codecs: r.codecs.clone(),
            bitrates: r.bitrates,
        })
        .collect()
    }

    /// H.264, which everything plays, comes first.
    fn master_playlist(&self) -> String {
        let variants = [self.variants(Codec::H264), self.variants(Codec::Av1)].concat();
        hls::master_playlist(&variants, self.audio.as_ref())
    }

    /// The renditions as `VideoInfo.renditions`; `url` gives the address of
    /// a file below `hls/`.
    fn describe(&self, url: impl Fn(&str) -> String) -> Vec<Rendition> {
        let audio = self.audio.as_ref().map(|audio| Rendition {
            name: AUDIO_DIR.to_owned(),
            bitrate_kbps: (audio.bitrates.average / 1000) as i32,
            codec: "aac".to_owned(),
            url: url(&audio.uri),
            ..Default::default()
        });
        self.renditions
            .iter()
            .map(|r| Rendition {
                name: r.name.clone(),
                width: r.width as i32,
                height: r.height as i32,
                bitrate_kbps: (r.bitrates.average / 1000) as i32,
                codec: r.codec.label().to_owned(),
                url: url(&format!("{}/index.m3u8", r.dir)),
                ..Default::default()
            })
            .chain(audio)
            .collect()
    }
}

/// What a finished video has besides what it is shown with.
struct Extras {
    has_mp4: bool,
    loudness_lufs: f64,
}

fn playlist_of(hls_dir: &Path, rung: &Rung) -> PathBuf {
    hls_dir.join(&rung.name).join("index.m3u8")
}

/// The rung of `ladder` (tallest first) a short video is first shown with.
fn first_rung(ladder: &[Rung]) -> &Rung {
    ladder
        .iter()
        .find(|rung| rung.width.min(rung.height) <= FIRST_RUNG)
        .or(ladder.last())
        .expect("a ladder has at least one rung")
}

impl Media {
    /// Everything of a video, or the first of its two steps.
    pub(crate) async fn process_video(&self, asset: &AssetRow, progress: &Progress) -> ProcessResult<Processed> {
        let core = &self.core;
        let scratch = self.scratch_dir(asset.id)?;
        let work = scratch.path();
        let upload = self.fetch_video(asset, work).await?;
        progress.set(stage::FETCHED).await?;

        // The header's duration is whatever the file says; the packets tell
        // how long it really plays (read without decoding). The longer wins.
        let limit = recipe::read_limit_seconds(&self.live(), asset.asset_purpose());
        // One second past the limit is enough to tell a recording is too long.
        let measured =
            self.ffmpeg.measure_duration(&upload.path, upload.mov, limit.map(|s| s + 1.0), timeout_for(0.0)).await?;
        let duration = upload.declared_seconds.max(measured);
        if duration <= 0.0 {
            return Err(ProcessError::rejected("CORRUPT_MEDIA", "the video has no measurable duration"));
        }
        self.check_duration(asset, duration)?;
        let full = self.ladder_of(asset, &upload.video, self.ffmpeg.encodes_on_gpu().await, u32::MAX);
        // A video the owner's daily budget has no room for at full size stops at 1080p.
        let up_to = if self.reserve_transcode(asset, duration, ladder::weight(&full)).await? {
            u32::MAX
        } else {
            OVER_BUDGET_RUNG
        };
        let ladder_for = |on_gpu| self.ladder_of(asset, &upload.video, on_gpu, up_to);
        let timeout = timeout_for(duration);
        let source = upload.source(limit);
        let early = recipe::plays_early(asset.asset_purpose());

        // A retry starts from a clean slate, never mixing two attempts' files.
        // Nobody has been shown them: the asset is PROCESSING still.
        progress.still_wanted().await?;
        crate::lifecycle::remove_renditions(core, asset.id).await?;
        let hls_dir = work.join("hls");
        tokio::fs::create_dir_all(&hls_dir).await?;

        // ── transcode ──
        let ladder_stage = Some(Stage { progress, duration, from: stage::FETCHED, to: stage::TRANSCODED });
        let poster_path = work.join("poster.png");
        let (rungs, top) = if early {
            let encoded = self.ffmpeg.encode_ladder(
                &source,
                Codec::H264,
                |on_gpu| vec![first_rung(&ladder_for(on_gpu)).clone()],
                &hls_dir,
                ladder_stage,
                timeout,
            );
            let top = ladder_for(self.ffmpeg.encodes_on_gpu().await).swap_remove(0);
            let poster = self.ffmpeg.run(source_poster_args(&source, &top, duration, &poster_path), None, timeout);
            let (rungs, _) = tokio::try_join!(encoded, poster)?;
            (rungs, top)
        } else {
            let rungs =
                self.ffmpeg.encode_ladder(&source, Codec::H264, ladder_for, &hls_dir, ladder_stage, timeout).await?;
            let top = rungs[0].clone();
            self.ffmpeg.run(poster_args(&playlist_of(&hls_dir, &top), duration, &poster_path), None, timeout).await?;
            (rungs, top)
        };
        let renditions = self.measure_ladder(&hls_dir, "", &rungs, Codec::H264).await?;
        // The encoder stops at the read limit; an output that got there came
        // from a longer source than every measurement showed, so it is
        // refused rather than kept cut down.
        let encoded = renditions.iter().map(|r| r.seconds).fold(0.0, f64::max);
        if recipe::reached_read_limit(&self.live(), asset.asset_purpose(), encoded) {
            return Err(ProcessError::rejected("MEDIA_TOO_LONG", format!("{encoded:.0} s encoded")));
        }
        let audio = match source.audio {
            Some(_) => Some(self.measure_audio(&hls_dir, "").await?),
            None => None,
        };
        let stream = Stream { renditions, audio };
        progress.set(stage::TRANSCODED).await?;

        // ── extras ──
        let smallest = rungs.last().expect("a ladder has at least one rung");
        let poster_bytes = tokio::fs::read(&poster_path).await?;
        let decoded = blocking(move || image::decode(&poster_bytes)).await?;
        let largest_edge = recipe::largest_image_edge(&self.cfg, asset.asset_purpose());
        let storyboard_dir = work.join("storyboard");
        let sprites_from = playlist_of(&hls_dir, smallest);
        let (poster, ()) = tokio::try_join!(
            self.publish_image(asset.id, decoded, largest_edge),
            self.make_storyboard(&sprites_from, smallest, duration, &storyboard_dir, timeout),
        )?;

        let extras = if early {
            None
        } else {
            Some(self.make_extras(work, &hls_dir, &stream, &top, smallest, duration, timeout).await?)
        };
        progress.set(stage::EXTRAS).await?;

        // ── publish ──
        let prefix = store::video_prefix(asset.id, &asset.place);
        let mut uploads: Vec<(PathBuf, String)> = Vec::new();
        for relative in list_files(&hls_dir)? {
            uploads.push((hls_dir.join(&relative), format!("{prefix}hls/{}", relative.to_string_lossy())));
        }
        for relative in list_files(&storyboard_dir)? {
            uploads
                .push((storyboard_dir.join(&relative), format!("{prefix}storyboard/{}", relative.to_string_lossy())));
        }
        self.publish_video(asset, work, uploads, &stream.master_playlist(), extras.as_ref(), progress).await?;

        // ── describe ──
        let url = |path: &str| core.storage.media_url(&format!("{prefix}{path}"));
        let info = VideoInfo {
            duration_seconds: duration,
            width: top.width as i32,
            height: top.height as i32,
            frame_rate: top.frame_rate.as_f64(),
            hls_url: url(&format!("hls/{}", store::MASTER_PLAYLIST)),
            poster: Some(poster.clone()).into(),
            storyboard_url: url("storyboard/storyboard.vtt"),
            has_audio: stream.audio.is_some(),
            ..Default::default()
        };
        Ok(Processed { image: Some(poster), ..self.describe_video(asset, info, &stream, extras.as_ref()) })
    }

    /// The second step of a short video: everything the first left out.
    pub(crate) async fn process_video_rest(&self, asset: &AssetRow, progress: &Progress) -> ProcessResult<Processed> {
        let info = asset.video().ok_or_else(|| ProcessError::transient("a PLAYABLE asset without its video"))?;
        let duration = info.duration_seconds;
        let first = info
            .renditions
            .iter()
            .find(|rendition| rendition.codec == "h264")
            .ok_or_else(|| ProcessError::transient("a PLAYABLE video without a rendition"))?;
        let scratch = self.scratch_dir(asset.id)?;
        let work = scratch.path();
        let upload = self.fetch_video(asset, work).await?;
        let hls_dir = work.join("hls");
        self.fetch_renditions(asset, &[&first.name, AUDIO_DIR], &hls_dir).await?;
        progress.set(stage::FETCHED).await?;

        // What was checked and booked in the first step stands: the top rung is
        // the one it announced.
        let up_to = info.width.min(info.height).max(2) as u32;
        let ladder_for = |on_gpu| self.ladder_of(asset, &upload.video, on_gpu, up_to);
        let missing =
            |on_gpu| -> Vec<Rung> { ladder_for(on_gpu).into_iter().filter(|rung| rung.name != first.name).collect() };
        let timeout = timeout_for(duration);
        let limit = recipe::read_limit_seconds(&self.live(), asset.asset_purpose());
        let source = Source { audio: None, ..upload.source(limit) };

        let on_gpu = self.ffmpeg.encodes_on_gpu().await;
        let mut added = Vec::new();
        if !missing(on_gpu).is_empty() {
            // Into a directory of its own: a failed encode empties it.
            let new_dir = work.join("new");
            tokio::fs::create_dir_all(&new_dir).await?;
            let ladder_stage = Some(Stage { progress, duration, from: stage::FETCHED, to: stage::TRANSCODED });
            added = self.ffmpeg.encode_ladder(&source, Codec::H264, missing, &new_dir, ladder_stage, timeout).await?;
            for rung in &added {
                tokio::fs::rename(new_dir.join(&rung.name), hls_dir.join(&rung.name)).await?;
            }
        }
        // Tallest first, as a ladder is.
        let rungs: Vec<Rung> = ladder_for(on_gpu)
            .into_iter()
            .filter(|rung| rung.name == first.name || added.iter().any(|new| new.name == rung.name))
            .collect();
        let (Some(top), Some(smallest)) = (rungs.first(), rungs.last()) else {
            return Err(ProcessError::transient("the ladder no longer has the first rendition"));
        };
        let renditions = self.measure_ladder(&hls_dir, "", &rungs, Codec::H264).await?;
        let audio = if info.has_audio { Some(self.measure_audio(&hls_dir, "").await?) } else { None };
        let stream = Stream { renditions, audio };
        progress.set(stage::TRANSCODED).await?;
        let extras = self.make_extras(work, &hls_dir, &stream, top, smallest, duration, timeout).await?;
        progress.set(stage::EXTRAS).await?;

        let prefix = store::video_prefix(asset.id, &asset.place);
        let mut uploads: Vec<(PathBuf, String)> = Vec::new();
        for rung in &added {
            for relative in list_files(&hls_dir.join(&rung.name))? {
                let relative = Path::new(&rung.name).join(relative);
                uploads.push((hls_dir.join(&relative), format!("{prefix}hls/{}", relative.to_string_lossy())));
            }
        }
        self.publish_video(asset, work, uploads, &stream.master_playlist(), Some(&extras), progress).await?;
        let info = VideoInfo { width: top.width as i32, height: top.height as i32, ..info };
        Ok(self.describe_video(asset, info, &stream, Some(&extras)))
    }

    /// Whether a video whose best rendition has this short side gets an AV1
    /// ladder beside the H.264 one.
    fn wants_av1(&self, short_side: u32) -> bool {
        self.cfg.av1 && short_side > self.cfg.av1_above
    }

    /// Makes the renditions of a READY video again ([`crate::remake`]): all of
    /// them when they are of an older ladder, and the AV1 ladder a large one
    /// has beside them. What there is goes on being served meanwhile. The new
    /// renditions go to `dir`, a directory below `hls/` that nobody was told
    /// of; then the master playlist, whose address never changes, names them.
    /// The poster and the storyboard stay as they are: screening saw them.
    pub(crate) async fn remake_video(
        &self,
        asset: &AssetRow,
        dir: &str,
        progress: &Progress,
    ) -> ProcessResult<Processed> {
        let core = &self.core;
        let info = asset.video().ok_or_else(|| ProcessError::transient("a READY video without its description"))?;
        let duration = info.duration_seconds;
        let scratch = self.scratch_dir(asset.id)?;
        let work = scratch.path();
        let upload = self.fetch_video(asset, work).await?;
        progress.set(stage::FETCHED).await?;
        // It was measured and accepted when it was uploaded, whatever the limits are now.
        let source = upload.source(None);
        let timeout = timeout_for(duration);
        let hls_dir = work.join("hls");
        let new_dir = hls_dir.join(dir);
        tokio::fs::create_dir_all(&new_dir).await?;
        let halfway = (stage::FETCHED + stage::TRANSCODED) / 2;

        let of_old_ladder = asset.ladder_version < ladder::VERSION;
        let (rungs, audio) = if of_old_ladder {
            let ladder_stage = Some(Stage { progress, duration, from: stage::FETCHED, to: halfway });
            let ladder_for = |on_gpu| self.ladder_of(asset, &upload.video, on_gpu, u32::MAX);
            let encoded = self.ffmpeg.encode_ladder(&source, Codec::H264, ladder_for, &new_dir, ladder_stage, timeout);
            let rungs = encoded.await?;
            let audio = if source.audio.is_some() { Some(self.measure_audio(&hls_dir, dir).await?) } else { None };
            (rungs, audio)
        } else {
            let up_to = info.width.min(info.height).max(2) as u32;
            let has = |rung: &Rung| info.renditions.iter().any(|r| r.codec == "h264" && r.name == rung.name);
            let rungs = self.ladder_of(asset, &upload.video, true, up_to).into_iter().filter(has).collect();
            let audio = match info.renditions.iter().find(|r| r.codec == "aac") {
                Some(audio) => {
                    let place =
                        self.dir_of(asset, audio).ok_or_else(|| ProcessError::transient("a sound elsewhere"))?;
                    self.fetch_renditions(asset, &[&place], &hls_dir).await?;
                    let above = place.strip_suffix(AUDIO_DIR).unwrap_or_default().trim_end_matches('/');
                    Some(self.measure_audio(&hls_dir, above).await?)
                }
                None => None,
            };
            (rungs, audio)
        };
        let (Some(top), Some(smallest)) = (rungs.first(), rungs.last()) else {
            return Err(ProcessError::transient("no rung of the ladder is among the renditions"));
        };
        let mut renditions = Vec::new();
        if of_old_ladder {
            renditions.extend(self.measure_ladder(&hls_dir, dir, &rungs, Codec::H264).await?);
        }
        if self.wants_av1(top.width.min(top.height)) {
            // Into a directory of its own: a failed encode empties it.
            let av1_dir = work.join("av1");
            tokio::fs::create_dir_all(&av1_dir).await?;
            let silent = Source { audio: None, ..upload.source(None) };
            let from = if of_old_ladder { halfway } else { stage::FETCHED };
            let av1_stage = Some(Stage { progress, duration, from, to: stage::TRANSCODED });
            let same = |_| rungs.clone();
            self.ffmpeg.encode_ladder(&silent, Codec::Av1, same, &av1_dir, av1_stage, timeout).await?;
            for rung in &rungs {
                let name = Codec::Av1.rendition_name(rung);
                tokio::fs::rename(av1_dir.join(&name), new_dir.join(&name)).await?;
            }
            renditions.extend(self.measure_ladder(&hls_dir, dir, &rungs, Codec::Av1).await?);
        }
        progress.set(stage::TRANSCODED).await?;

        let prefix = store::video_prefix(asset.id, &asset.place);
        let mut uploads = Vec::new();
        for relative in list_files(&new_dir)? {
            uploads.push((new_dir.join(&relative), format!("{prefix}hls/{dir}/{}", relative.to_string_lossy())));
        }
        let stream = Stream { renditions, audio };
        if of_old_ladder {
            let extras = self.make_extras(work, &new_dir, &stream, top, smallest, duration, timeout).await?;
            self.publish_video(asset, work, uploads, &stream.master_playlist(), Some(&extras), progress).await?;
            let info = VideoInfo {
                width: top.width as i32,
                height: top.height as i32,
                frame_rate: top.frame_rate.as_f64(),
                ..info
            };
            return Ok(Processed { av1_pending: false, ..self.describe_video(asset, info, &stream, Some(&extras)) });
        }
        let key = format!("{prefix}hls/{}", store::MASTER_PLAYLIST);
        let master = core.storage.get(Bucket::Media, &key).await?;
        let master = std::str::from_utf8(&master)
            .ok()
            .and_then(|master| hls::with_variants(master, &stream.variants(Codec::Av1), stream.audio.as_ref()))
            .ok_or_else(|| ProcessError::transient("the master playlist cannot be read"))?;
        self.publish_video(asset, work, uploads, &master, None, progress).await?;
        let added = stream.describe(|file| core.storage.media_url(&format!("{prefix}hls/{file}")));
        let mut info = info;
        info.renditions.retain(|r| r.codec != Codec::Av1.label());
        let sound = info.renditions.iter().position(|r| r.codec == "aac").unwrap_or(info.renditions.len());
        info.renditions.splice(sound..sound, added.into_iter().filter(|r| r.codec == Codec::Av1.label()));
        let url = if info.mp4_url.is_empty() { info.hls_url.clone() } else { info.mp4_url.clone() };
        Ok(Processed { url, video: Some(info), ..Default::default() })
    }

    /// The directory of a rendition below `hls/`.
    pub(crate) fn dir_of(&self, asset: &AssetRow, rendition: &Rendition) -> Option<String> {
        let key = self.core.storage.media_key(&rendition.url)?;
        let below = key.strip_prefix(&store::video_prefix(asset.id, &asset.place))?.strip_prefix("hls/")?;
        Some(below.rsplit_once('/')?.0.to_owned())
    }

    /// The upload and what is in it.
    async fn fetch_video(&self, asset: &AssetRow, work: &Path) -> ProcessResult<Upload> {
        let path = self.fetch_original(asset, work).await?;
        self.examine(asset, path, work).await
    }

    async fn examine(&self, asset: &AssetRow, path: PathBuf, work: &Path) -> ProcessResult<Upload> {
        let probe = self.ffmpeg.probe(&path).await?;
        let Some(video) = probe.video else {
            return Err(ProcessError::rejected("NOT_A_VIDEO", "the file has no video stream"));
        };
        if video.width.max(video.height) > MAX_SOURCE_EDGE {
            return Err(ProcessError::rejected("VIDEO_TOO_LARGE", format!("{}x{} frames", video.width, video.height)));
        }
        let tonemap = video.hdr && self.ffmpeg.has_filter("zscale").await && self.ffmpeg.has_filter("tonemap").await;
        if video.hdr && !tonemap {
            tracing::warn!(asset_id = %asset.id, "HDR source but this ffmpeg lacks zscale/tonemap: colours will look washed out");
        }
        let look = match look::load(&self.core.db, asset.id).await? {
            Some(look) => look::filters(look, &video, work).await?,
            None => String::new(),
        };
        Ok(Upload { path, video, audio: probe.audio, tonemap, look, mov: probe.mov, declared_seconds: probe.duration })
    }

    /// At most `most` frames spread over a video, as pictures in `work` no
    /// larger than `edge`, for screening: of a file that is kept as it is.
    /// Rejected when there is none to have.
    pub(crate) async fn sample_frames(
        &self,
        path: &Path,
        work: &Path,
        most: u32,
        edge: u32,
    ) -> ProcessResult<Vec<PathBuf>> {
        let probe = self.ffmpeg.probe(path).await?;
        let video = probe.video.ok_or_else(|| ProcessError::rejected("NOT_A_VIDEO", "the file has no video stream"))?;
        if video.width.max(video.height) > MAX_SOURCE_EDGE {
            return Err(ProcessError::rejected("VIDEO_TOO_LARGE", format!("{}x{} frames", video.width, video.height)));
        }
        // What breaks off half-way is as long as it says.
        let measured = self.ffmpeg.measure_duration(path, probe.mov, None, timeout_for(0.0)).await.unwrap_or_default();
        let duration = probe.duration.max(measured).max(0.1);
        let frames = work.join("frames");
        tokio::fs::create_dir_all(&frames).await?;
        // One a second, or as far apart as spreads them over all of it.
        let interval = (duration / f64::from(most)).max(1.0);
        let args = Args::new()
            .input(path)
            .arg("-map")
            .arg(format!("0:{}", video.index))
            .arg("-vf")
            .arg(format!("fps=1/{interval:.3}:round=up,scale={edge}:{edge}:force_original_aspect_ratio=decrease"))
            .arg("-frames:v")
            .arg(most.to_string())
            .strip_metadata()
            .arg(frames.join("%04d.jpg"));
        match self.ffmpeg.run(args, None, timeout_for(duration)).await {
            // What was decoded until it broke is looked at.
            Ok(()) | Err(ProcessError::Transient(_)) => {}
            Err(error) => return Err(error),
        }
        let files = list_files(&frames)?;
        if files.is_empty() {
            return Err(ProcessError::rejected("CORRUPT_MEDIA", "no frame can be read"));
        }
        Ok(files.into_iter().map(|file| frames.join(file)).collect())
    }

    /// The poster and the storyboard of a video that is not transcoded here
    /// (`crate::remote`), which is all that is kept of it and what screening looks
    /// at. `NOT_A_VIDEO` for one that is only sound.
    pub(crate) async fn look_into_video(
        &self,
        asset: &AssetRow,
        path: &Path,
        work: &Path,
        progress: &Progress,
    ) -> ProcessResult<Processed> {
        let file = self.examine(asset, path.to_owned(), work).await?;
        let limit = recipe::read_limit_seconds(&self.live(), asset.asset_purpose());
        let measured =
            self.ffmpeg.measure_duration(&file.path, file.mov, limit.map(|s| s + 1.0), timeout_for(0.0)).await?;
        let duration = file.declared_seconds.max(measured);
        if duration <= 0.0 {
            return Err(ProcessError::rejected("CORRUPT_MEDIA", "the video has no measurable duration"));
        }
        self.check_duration(asset, duration)?;
        let (source, timeout) = (file.source(limit), timeout_for(duration));
        let target = ladder::Target { max_short_side: FIRST_RUNG, crf: 0, max_kbps_1080p: 0 };
        let size = ladder::ladder(file.video.width, file.video.height, file.video.frame_rate, target).swap_remove(0);

        let poster_path = work.join("poster.png");
        let storyboard_dir = work.join("storyboard");
        tokio::fs::create_dir_all(&storyboard_dir).await?;
        let layout = storyboard::Layout::new(duration, size.width, size.height);
        self.ffmpeg.run(source_poster_args(&source, &size, duration, &poster_path), None, timeout).await?;
        self.ffmpeg.run(source_storyboard_args(&source, layout, &storyboard_dir), None, timeout).await?;
        let sheets = list_files(&storyboard_dir)?;
        if sheets.is_empty() {
            return Err(ProcessError::rejected("CORRUPT_MEDIA", "no frame can be read"));
        }

        let poster_bytes = tokio::fs::read(&poster_path).await?;
        let decoded = blocking(move || image::decode(&poster_bytes)).await?;
        let poster = self.publish_image(asset.id, decoded, FIRST_RUNG).await?;
        let prefix = store::video_prefix(asset.id, &asset.place);
        let uploads = sheets
            .into_iter()
            .map(|sheet| (storyboard_dir.join(&sheet), format!("{prefix}storyboard/{}", sheet.to_string_lossy())))
            .collect();
        self.upload_files(uploads, progress, stage::TRANSCODED, 99).await?;
        let info = VideoInfo {
            duration_seconds: duration,
            width: size.width as i32,
            height: size.height as i32,
            frame_rate: size.frame_rate.as_f64(),
            poster: Some(poster.clone()).into(),
            has_audio: file.audio.is_some(),
            ..Default::default()
        };
        Ok(Processed {
            kind: Some(AssetKind::ASSET_KIND_VIDEO),
            image: Some(poster),
            video: Some(info),
            ..Default::default()
        })
    }

    /// The ladder of a video for what encodes it, up to a short side of `up_to`.
    fn ladder_of(&self, asset: &AssetRow, video: &VideoStream, on_gpu: bool, up_to: u32) -> Vec<Rung> {
        let target = recipe::encode_target(&self.cfg, asset.asset_purpose(), on_gpu);
        let target = ladder::Target { max_short_side: target.max_short_side.min(up_to), ..target };
        ladder::ladder(video.width, video.height, video.frame_rate, target)
    }

    /// Brings renditions that were stored before back into `hls_dir`.
    async fn fetch_renditions(&self, asset: &AssetRow, dirs: &[&str], hls_dir: &Path) -> ProcessResult<()> {
        let storage = &self.core.storage;
        for dir in dirs {
            let prefix = format!("{}hls/{dir}/", store::video_prefix(asset.id, &asset.place));
            let dir = hls_dir.join(dir);
            tokio::fs::create_dir_all(&dir).await?;
            // Wherever they are, or on the way to: one that is copied is in its new place before it leaves the old one.
            let held = placement::held_key(&prefix);
            let shown = storage.list_prefix(Bucket::Media, &prefix).await?.into_iter().map(|key| (Bucket::Media, key));
            let shown: Vec<_> = shown.collect();
            let put_away = storage.list_prefix(Bucket::Private, &held).await?;
            let keys = shown.into_iter().chain(put_away.into_iter().map(|key| (Bucket::Private, key)));
            futures::stream::iter(keys)
                .map(|(bucket, key)| {
                    let name = key.strip_prefix(&held).or_else(|| key.strip_prefix(&prefix)).unwrap_or(&key);
                    let path = dir.join(name);
                    async move { storage.download(bucket, &key, &path).await }
                })
                .buffer_unordered(UPLOAD_CONCURRENCY)
                .try_collect::<Vec<u64>>()
                .await?;
        }
        Ok(())
    }

    /// The sprite sheets and their index, into `out_dir`.
    async fn make_storyboard(
        &self,
        rendition: &Path,
        rung: &Rung,
        duration: f64,
        out_dir: &Path,
        timeout: Duration,
    ) -> ProcessResult<()> {
        tokio::fs::create_dir_all(out_dir).await?;
        let layout = storyboard::Layout::new(duration, rung.width, rung.height);
        self.ffmpeg.run(storyboard_args(rendition, layout, out_dir), None, timeout).await?;
        let sheets = (list_files(out_dir)?.len() as u32).min(layout.sheets());
        tokio::fs::write(out_dir.join("storyboard.vtt"), storyboard::vtt(layout, duration, sheets)).await?;
        Ok(())
    }

    /// The preview and the MP4 of the renditions in `hls_dir`, into `work`, and the loudness.
    #[allow(clippy::too_many_arguments)]
    async fn make_extras(
        &self,
        work: &Path,
        hls_dir: &Path,
        stream: &Stream,
        top: &Rung,
        smallest: &Rung,
        duration: f64,
        timeout: Duration,
    ) -> ProcessResult<Extras> {
        self.ffmpeg
            .run(preview_args(&playlist_of(hls_dir, smallest), smallest, duration, &work.join(PREVIEW)), None, timeout)
            .await?;
        let has_mp4 = duration <= MP4_MAX_SECONDS;
        let audio_playlist = hls_dir.join(AUDIO_DIR).join("index.m3u8");
        if has_mp4 {
            let audio_input = stream.audio.is_some().then_some(audio_playlist.as_path());
            self.ffmpeg.run(mp4_args(&playlist_of(hls_dir, top), audio_input, &work.join(CLIP)), None, timeout).await?;
        }
        let loudness_lufs = if stream.audio.is_some() {
            self.measure_loudness(Args::new().input_playlist(&audio_playlist), timeout).await?
        } else {
            0.0
        };
        Ok(Extras { has_mp4, loudness_lufs })
    }

    /// Stores `uploads` and the extras, and then the master playlist: nothing
    /// points at a rendition that is not completely there.
    async fn publish_video(
        &self,
        asset: &AssetRow,
        work: &Path,
        mut uploads: Vec<(PathBuf, String)>,
        master_playlist: &str,
        extras: Option<&Extras>,
        progress: &Progress,
    ) -> ProcessResult<()> {
        let prefix = store::video_prefix(asset.id, &asset.place);
        if let Some(extras) = extras {
            uploads.push((work.join(PREVIEW), format!("{prefix}{PREVIEW}")));
            if extras.has_mp4 {
                uploads.push((work.join(CLIP), format!("{prefix}{CLIP}")));
            }
        }
        // Withheld, deleted or finished by another worker meanwhile: nothing more is written.
        progress.still_wanted().await?;
        self.upload_files(uploads, progress, stage::EXTRAS, 99).await?;
        progress.still_wanted().await?;
        let master = work.join("hls").join(store::MASTER_PLAYLIST);
        tokio::fs::write(&master, master_playlist).await?;
        let key = format!("{prefix}hls/{}", store::MASTER_PLAYLIST);
        self.core
            .storage
            .put_file(Bucket::Media, &key, &master, content_type_of(&master), Some(cache_control_of(&master)))
            .await?;
        Ok(())
    }

    /// `info` with the renditions and extras there are. Without extras it is
    /// the result of a first step.
    fn describe_video(&self, asset: &AssetRow, info: VideoInfo, stream: &Stream, extras: Option<&Extras>) -> Processed {
        let prefix = store::video_prefix(asset.id, &asset.place);
        let url = |path: &str| self.core.storage.media_url(&format!("{prefix}{path}"));
        let mut info = VideoInfo { renditions: stream.describe(|file| url(&format!("hls/{file}"))), ..info };
        if let Some(extras) = extras {
            info.preview_url = url(PREVIEW);
            info.mp4_url = if extras.has_mp4 { url(CLIP) } else { String::new() };
            info.loudness_lufs = extras.loudness_lufs;
        }
        Processed {
            // Short clips play anywhere from the MP4; everything else streams.
            url: if info.mp4_url.is_empty() { info.hls_url.clone() } else { info.mp4_url.clone() },
            rest_pending: extras.is_none(),
            av1_pending: extras.is_some() && self.wants_av1(info.width.min(info.height).max(0) as u32),
            video: Some(info),
            ..Default::default()
        }
    }

    /// Reads back one rendition ffmpeg wrote: its real codec level, size and
    /// measured bitrates (the encoder only promised a ceiling).
    async fn measure_rendition(
        &self,
        hls_dir: &Path,
        below: &str,
        name: String,
        codec: Codec,
    ) -> ProcessResult<Measured> {
        let place = Path::new(below).join(&name);
        let dir = hls_dir.join(&place);
        let playlist_path = dir.join("index.m3u8");
        let probe = self.ffmpeg.probe_output(&playlist_path).await?;
        let Some(video) = probe.video else {
            return Err(ProcessError::transient(format!("rendition {name} has no video")));
        };
        let playlist = MediaPlaylist::parse(&tokio::fs::read_to_string(&playlist_path).await?);
        let bitrates = playlist.bitrates(|uri| std::fs::metadata(dir.join(uri)).map(|m| m.len()).unwrap_or(0));
        let codecs = match codec {
            Codec::Av1 => hls::av1_codec_string(video.level),
            Codec::H264 => hls::h264_codec_string(&video.profile, video.level),
        };
        Ok(Measured {
            name,
            dir: place.to_string_lossy().into_owned(),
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

    /// The renditions of `rungs` in `codec`, which are in the directory `below` of `hls_dir`.
    async fn measure_ladder(
        &self,
        hls_dir: &Path,
        below: &str,
        rungs: &[Rung],
        codec: Codec,
    ) -> ProcessResult<Vec<Measured>> {
        let mut measured = Vec::with_capacity(rungs.len());
        for rung in rungs {
            measured.push(self.measure_rendition(hls_dir, below, codec.rendition_name(rung), codec).await?);
        }
        Ok(measured)
    }

    async fn measure_audio(&self, hls_dir: &Path, below: &str) -> ProcessResult<hls::Audio> {
        let place = Path::new(below).join(AUDIO_DIR);
        let dir = hls_dir.join(&place);
        let playlist = MediaPlaylist::parse(&tokio::fs::read_to_string(dir.join("index.m3u8")).await?);
        let bitrates = playlist.bitrates(|uri| std::fs::metadata(dir.join(uri)).map(|m| m.len()).unwrap_or(0));
        let uri = format!("{}/index.m3u8", place.to_string_lossy());
        Ok(hls::Audio { uri, codecs: hls::AAC_LC.to_owned(), channels: 2, bitrates })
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
        // Told to stop, it sends nothing more but waits for what it has sent: the store may finish a request that is
        // dropped, after whoever stops the job has cleared up what it wrote.
        let stopped = AtomicBool::new(false);
        let mut uploads = futures::stream::iter(files)
            .map(async |(path, key)| {
                if stopped.load(Ordering::Relaxed) {
                    return Ok(());
                }
                storage
                    .put_file(Bucket::Media, &key, &path, content_type_of(&path), Some(cache_control_of(&path)))
                    .await
            })
            .buffer_unordered(UPLOAD_CONCURRENCY);
        let mut done = 0usize;
        let mut result = Ok(());
        while let Some(sent) = uploads.next().await {
            if result.is_err() {
                continue;
            }
            done += 1;
            result = match sent {
                Ok(()) => progress.within(from, to, done as f64 / total as f64).await,
                Err(error) => Err(error.into()),
            };
            stopped.store(result.is_err(), Ordering::Relaxed);
        }
        result
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_master_playlist_is_asked_about_before_every_use() {
        assert_eq!(cache_control_of(Path::new("hls/master.m3u8")), store::PLAYLIST_CACHE);
        for file in ["hls/720p/index.m3u8", "hls/720p/seg_00001.m4s", "clip.mp4", "preview.webp"] {
            assert_eq!(cache_control_of(Path::new(file)), store::PUBLIC_CACHE);
        }
    }

    #[test]
    fn a_short_video_starts_with_the_rung_a_phone_shows() {
        let target = ladder::Target { max_short_side: 1080, crf: 21, max_kbps_1080p: 8000 };
        let first = |width, height| first_rung(&ladder::ladder(width, height, 30.0, target)).name.clone();
        assert_eq!(first(1080, 1920), "720p");
        assert_eq!(first(1280, 720), "720p");
        assert_eq!(first(640, 360), "360p", "nothing is scaled up");
    }

    #[test]
    fn files_get_their_streaming_content_types() {
        assert_eq!(content_type_of(Path::new("hls/720p/index.m3u8")), "application/vnd.apple.mpegurl");
        assert_eq!(content_type_of(Path::new("seg_00001.m4s")), "video/iso.segment");
        assert_eq!(content_type_of(Path::new("init_0.mp4")), "video/mp4");
        assert_eq!(content_type_of(Path::new("storyboard.vtt")), "text/vtt");
        assert_eq!(content_type_of(Path::new("sprite_001.webp")), "image/webp");
    }
}
