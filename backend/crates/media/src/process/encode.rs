//! Encoding video: the one place that decides what a video is encoded
//! with and how.
//!
//! Every video the server encodes goes through here: the H.264 ladder and
//! the AV1 ladder of an upload ([`super::video`]), the re-encoded cut
//! of a live clip (`tokuly_live::clips`) and the lower qualities of a stream
//! on air (`tokuly_live::ladder`). The encoder, its arguments and
//! what happens when an encode fails are decided in this module only; no
//! other module or crate names a video encoder
//! (`tools/ci/domain-boundaries.py` checks it).
//!
//! # Which encoder
//!
//! Once per process ([`Ffmpeg::video_encoders`], at the media role's start) the
//! hardware encoders this ffmpeg lists are tried in order — NVENC, Quick
//! Sync, VAAPI — with a trial encode of a few frames through the same
//! arguments real encodes use: a listed encoder without a usable device
//! behind it is ruled out. The first that works encodes H.264 from then on;
//! without one, or with `TOKULY_MEDIA_VIDEO_ENCODER=cpu`, libx264 does. AV1
//! is asked the same way and stays on libsvtav1 where the card has no AV1
//! encoder. The choice is logged once and exported as
//! `tokuly.media.video_encoder`.
//!
//! # The queue, and what a failure means
//!
//! A card opens only so many encode sessions at a time, and every rung of a
//! ladder is one. Hardware encodes therefore take their sessions from one
//! semaphore (`TOKULY_MEDIA_GPU_ENCODE_SESSIONS`), first come first served,
//! and one job holds at most its share of them ([`EncodeSettings::jobs`]):
//! a ladder with more rungs than that is encoded in several passes, and a
//! story never waits for the hours a long video holds its sessions.
//!
//! On a server with a working hardware encoder **an encode waits for the GPU;
//! it never moves to the CPU because the GPU is busy**:
//!
//! - no free session: the encode waits its turn (the asset stays
//!   PROCESSING; `tokuly.media.gpu_encode.waiting` and `.wait_duration`
//!   show the queue);
//! - a session that does not open because the card is at its limit or out of
//!   memory (other programs use it too): wait and try again;
//! - an encode that fails in the middle: the trial encode is run again, and
//!   when it still works the encode is tried again on the GPU;
//! - only when that trial fails too has the hardware encoder stopped
//!   working: the process switches to libx264 for good, says so once in the
//!   log (an error) and in the metric. The upload it failed on starts over
//!   with the ladder of a CPU ([`Ffmpeg::encode_ladder`]), which has no rung
//!   the machine lacks the memory and the time for.
//!
//! A stream on air is the exception ([`Ffmpeg::encode_live`]): its viewers
//! cannot wait, so it takes the GPU when sessions are free and the CPU
//! otherwise. All streams together leave one job's share of the sessions
//! alone, so that an upload never waits for a stream to end.
//!
//! The CPU encodes on a server without a usable hardware encoder, when the
//! setting forces it, for a codec the card cannot encode (AV1 on most), and
//! for frames smaller than hardware encoders take (146 × 50; none is longer
//! than they take, see `ladder::MAX_LONG_EDGE`).
use std::{
    path::Path,
    sync::atomic::{AtomicBool, Ordering},
    time::Duration,
};

use tokio::sync::{OnceCell, Semaphore};
use tokuly_core::prelude::AppResult;

use super::{
    ProcessError, ProcessResult,
    ffmpeg::{Args, AudioStream, Ffmpeg, Stage, VideoStream},
    ladder::{MAX_LONG_EDGE, Rung, SEGMENT_SECONDS},
};
use crate::config::VideoEncoder;

const AUDIO_BITRATE_KBPS: u32 = 128;
/// Audio of a live clip's cut: the processed short is encoded from it again.
const CUT_AUDIO_BITRATE_KBPS: u32 = 160;
/// Directory of the audio rendition below `hls/`.
pub(crate) const AUDIO_DIR: &str = "audio";

/// NVENC's constant quality that matches an x264 CRF: measured on six clips
/// at 1080p (`tools/media-quality`), `cq = crf + 4` gives files 7% smaller
/// to 9% larger than libx264 medium's (a screen recording: half as large
/// again), at a VMAF from 0.9 lower to 0.4 higher.
const NVENC_CQ_OFFSET: u32 = 4;
/// Above this short side NVENC works with [`NVENC_LARGE_PRESET`]: at 2160p it
/// is two thirds faster than `p6`, keeps up with the video and looks the same.
const NVENC_LARGE_SHORT_SIDE: u32 = 1440;
const NVENC_LARGE_PRESET: &str = "p4";
/// What AV1's quality scale adds to the CRF of the same H.264 rung.
const AV1_CRF_OFFSET: u32 = 8;
/// Hardware encoders take frames of at least this size (NVENC's H.264 minimum is 145 × 49).
const HARDWARE_MIN_WIDTH: u32 = 146;
const HARDWARE_MIN_HEIGHT: u32 = 50;
/// Target of the encoders that are given a bitrate instead of a quality
/// (Quick Sync, VAAPI), in percent of the rung's ceiling.
const VBR_TARGET_PERCENT: u32 = 70;
/// AV1 needs about this share of H.264's bitrate for the same picture.
const AV1_BITRATE_PERCENT: u32 = 60;

/// Quality of a stream's lower qualities, as an x264 CRF below their ceiling.
const LIVE_CRF: u32 = 23;
/// Threads that decode a stream on air, and that encode one quality of it on
/// the CPU. Few: ffmpeg holds back a picture per decoding thread, and one
/// stream must not take the machine.
const LIVE_DECODE_THREADS: u32 = 3;
const LIVE_ENCODE_THREADS: u32 = 2;
/// The most pictures a second a lower quality of a stream has.
const LIVE_MAX_FRAME_RATE: u32 = 60;
/// The codecs beyond H.264 a stream may have. RTMP names them in the
/// handshake: a media server leaves out what its reader did not name.
const LIVE_CODECS: &str = "hvc1,vp09,av01";
/// How long a stream is read to learn its picture's size, which key frames
/// say: the media server asks a browser for one every two seconds.
const LIVE_SIZE_WITHIN: Duration = Duration::from_secs(3);
/// A stream that sends nothing for this long is given up on.
const LIVE_SILENCE: Duration = Duration::from_secs(15);

/// How long a trial encode may take.
const TRIAL_TIMEOUT: Duration = Duration::from_secs(30);
/// Tries of one encode on the GPU while the encoder itself still works.
const GPU_ATTEMPTS: u32 = 3;
/// Pause before an encode is tried again on the GPU, times the attempt.
const RETRY_PAUSE: Duration = Duration::from_secs(5);
/// How often, and for how long in all, an encode waits for a card that is
/// at its session limit or out of memory before the job is handed back to
/// the queue (which tries it again later).
const BUSY_PAUSE: Duration = Duration::from_secs(15);
const BUSY_TRIES: u32 = 40;

/// What `TOKULY_MEDIA_*` says about encoding.
#[derive(Debug, Clone)]
pub struct EncodeSettings {
    pub encoder: VideoEncoder,
    /// Encode sessions open on the GPU at a time…
    pub gpu_sessions: usize,
    /// …shared evenly by this many jobs running side by side.
    pub jobs: usize,
    /// The render node VAAPI encodes on.
    pub vaapi_device: String,
    /// x264 speed/quality preset.
    pub x264_preset: String,
}

impl EncodeSettings {
    /// The sessions one job may hold.
    fn sessions_per_job(&self) -> usize {
        (self.gpu_sessions / self.jobs.max(1)).max(1)
    }

    /// The sessions the streams on air may hold together: all but one job's share.
    fn live_sessions(&self) -> usize {
        self.gpu_sessions.saturating_sub(self.sessions_per_job())
    }
}

impl Default for EncodeSettings {
    /// The CPU, as tests and tools want it.
    fn default() -> Self {
        Self {
            encoder: VideoEncoder::Cpu,
            gpu_sessions: 8,
            jobs: 1,
            vaapi_device: "/dev/dri/renderD128".to_owned(),
            x264_preset: "medium".to_owned(),
        }
    }
}

/// A hardware encoder family.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Hardware {
    /// NVIDIA. `rich`: the card takes the quality options (B-frames as
    /// references, temporal AQ), which older ones refuse.
    Nvenc { rich: bool },
    /// Intel Quick Sync.
    Qsv,
    /// VAAPI (Intel, AMD) on a render node.
    Vaapi { device: String },
}

impl Hardware {
    /// The name in logs and metrics.
    pub fn label(&self) -> &'static str {
        match self {
            Self::Nvenc { .. } => "nvenc",
            Self::Qsv => "qsv",
            Self::Vaapi { .. } => "vaapi",
        }
    }

    fn encoder_name(&self, codec: Codec) -> &'static str {
        match (self, codec) {
            (Self::Nvenc { .. }, Codec::H264) => "h264_nvenc",
            (Self::Nvenc { .. }, Codec::Av1) => "av1_nvenc",
            (Self::Qsv, Codec::H264) => "h264_qsv",
            (Self::Qsv, Codec::Av1) => "av1_qsv",
            (Self::Vaapi { .. }, Codec::H264) => "h264_vaapi",
            (Self::Vaapi { .. }, Codec::Av1) => "av1_vaapi",
        }
    }

    /// Arguments before the input: the device the filters and encoder use.
    fn device_args(&self) -> Vec<String> {
        match self {
            Self::Vaapi { device } => vec!["-vaapi_device".to_owned(), device.clone()],
            _ => Vec::new(),
        }
    }

    /// The end of a CPU filter chain: the pixel format, and the upload where
    /// the encoder wants frames on the device.
    fn sink(&self) -> &'static str {
        match self {
            Self::Nvenc { .. } => "format=yuv420p",
            Self::Qsv => "format=nv12",
            Self::Vaapi { .. } => "format=nv12,hwupload",
        }
    }

    /// Whether every rung is a frame hardware encoders take.
    fn fits(rungs: &[Rung]) -> bool {
        rungs.iter().all(|rung| {
            rung.width.max(rung.height) <= MAX_LONG_EDGE
                && rung.width >= HARDWARE_MIN_WIDTH
                && rung.height >= HARDWARE_MIN_HEIGHT
        })
    }
}

/// What a rendition is encoded as.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Codec {
    H264,
    Av1,
}

impl Codec {
    /// The name in logs, metrics and `Rendition.codec`.
    pub(crate) fn label(self) -> &'static str {
        match self {
            Self::H264 => "h264",
            Self::Av1 => "av1",
        }
    }

    /// The name of a rung in this codec, which is its directory too.
    pub(crate) fn rendition_name(self, rung: &Rung) -> String {
        match self {
            Self::H264 => rung.name.clone(),
            Self::Av1 => format!("{}-av1", rung.name),
        }
    }
}

/// What encodes one job.
#[derive(Debug, Clone, PartialEq, Eq)]
enum Encoder {
    Software,
    Hardware(Hardware),
}

/// What the trial encodes found, once per process.
#[derive(Debug, Clone, PartialEq, Eq, Default)]
pub struct VideoEncoders {
    /// The hardware that encodes H.264; `None` is libx264.
    pub h264: Option<Hardware>,
    /// Whether that hardware also encodes AV1; otherwise libsvtav1 does.
    pub av1: bool,
}

/// The encoder choice and the GPU queue of one [`Ffmpeg`].
#[derive(Debug)]
pub(super) struct Encoding {
    settings: EncodeSettings,
    detected: OnceCell<VideoEncoders>,
    /// The hardware encoder stopped working: libx264 from then on.
    gave_up: AtomicBool,
    /// Encode sessions on the GPU.
    sessions: Semaphore,
    /// Those of them streams on air may hold.
    live_sessions: Semaphore,
    /// [`RETRY_PAUSE`] and [`BUSY_PAUSE`]; tests do not wait.
    retry_pause: Duration,
    busy_pause: Duration,
}

impl Encoding {
    pub(super) fn new(settings: EncodeSettings) -> Self {
        let sessions = Semaphore::new(settings.gpu_sessions.max(1));
        let live_sessions = Semaphore::new(settings.live_sessions());
        Self {
            settings,
            detected: OnceCell::new(),
            gave_up: AtomicBool::new(false),
            sessions,
            live_sessions,
            retry_pause: RETRY_PAUSE,
            busy_pause: BUSY_PAUSE,
        }
    }
}

/// How a failed hardware encode, or a trial, is to be read.
#[derive(Debug, PartialEq, Eq)]
enum Trial {
    Works,
    /// The card is at its session limit or out of memory: others use it.
    Busy,
    Broken(String),
}

/// Whether ffmpeg's error text says the card had no room rather than that
/// the encoder is broken: NVENC at the driver's session limit ("out of
/// memory (10)" on older drivers, "incompatible client key (21)" on newer
/// ones) and CUDA without memory for the frames.
fn card_is_busy(error: &str) -> bool {
    (error.contains("OpenEncodeSessionEx failed")
        && (error.contains("out of memory (10)") || error.contains("incompatible client key (21)")))
        || error.contains("CUDA_ERROR_OUT_OF_MEMORY")
}

/// The upload as far as the encoder is concerned.
pub(crate) struct Source<'a> {
    pub path: &'a Path,
    pub video: &'a VideoStream,
    pub audio: Option<&'a AudioStream>,
    /// Convert HDR to SDR (the renditions are 8-bit BT.709).
    pub tonemap: bool,
    /// The filters of its look ([`super::look::filters`]); empty without one.
    pub look: &'a str,
    /// Seconds of the file to read at most (`recipe::read_limit_seconds`).
    pub limit: Option<f64>,
}

impl Source<'_> {
    /// Filters every decoded frame passes through before scaling, each
    /// followed by a comma (empty when none apply). Rotation needs no
    /// filter: ffmpeg applies the display matrix on its own.
    pub(super) fn frame_filters(&self) -> String {
        let mut filters = String::new();
        if self.video.interlaced {
            filters.push_str("yadif,");
        }
        if self.tonemap {
            filters.push_str("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,");
        }
        filters.push_str(self.look);
        filters
    }
}

/// Scales one rung on the CPU, on `threads` of them (`None`: one per core);
/// `sink` is the pixel format the encoder takes.
fn rung_filter(rung: &Rung, sink: &str, threads: Option<u32>) -> String {
    let threads = threads.map(|threads| format!(":threads={threads}")).unwrap_or_default();
    let (width, height, rate) = (rung.width, rung.height, rung.frame_rate.to_arg());
    format!("scale={width}:{height}:flags=lanczos{threads},setsar=1,fps={rate},{sink}")
}

/// The threads each scaler of x264's ladder gets (`limit`: the configured
/// threads, 0 for none): one for every 1080p's worth of pixels it reads, and
/// at least two. On one per core, ffmpeg's default, a frame is cut into slices
/// so small that waiting for them all takes longer than scaling, while x264
/// wants the same cores: up to 70% more time for a ladder on 10 cores. With
/// fewer, the scalers of a 2160p or an HDR source hold the encoders up. The
/// pixels are the same with any number.
fn scaler_threads(video: &VideoStream, limit: u32) -> u32 {
    let pixels = f64::from(video.width) * f64::from(video.height);
    let threads = (pixels / (1920.0 * 1080.0)).round().max(2.0) as u32;
    if limit == 0 { threads } else { threads.min(limit) }
}

fn hls_output(args: Args, segment_pattern: &Path, playlist: &Path) -> Args {
    args.args(["-f", "hls", "-hls_time"])
        .arg(SEGMENT_SECONDS.to_string())
        .args([
            "-hls_playlist_type",
            "vod",
            "-hls_segment_type",
            "fmp4",
            "-hls_flags",
            "independent_segments",
            "-hls_segment_filename",
        ])
        .arg(segment_pattern)
        .arg(playlist)
}

/// `-option:v:<index> value` for one output stream; without an index the
/// option holds for the only video stream.
fn stream_option(option: &str, index: Option<usize>, value: impl std::fmt::Display) -> [String; 2] {
    match index {
        Some(index) => [format!("-{option}:v:{index}"), value.to_string()],
        None => [format!("-{option}"), value.to_string()],
    }
}

/// The arguments that choose and tune the video encoder, for every output
/// stream of the command. Keyframes come only where they are forced (segment
/// boundaries), never at scene cuts: renditions must be switchable.
fn codec_args(encoder: &Encoder, codec: Codec, x264_preset: &str, av1_threads: u32, gop: u32) -> Vec<String> {
    let owned = |args: &[&str]| args.iter().map(|arg| (*arg).to_owned()).collect::<Vec<_>>();
    match (encoder, codec) {
        (Encoder::Software, Codec::H264) => {
            owned(&["-c:v", "libx264", "-preset", x264_preset, "-profile:v", "high", "-sc_threshold", "0"])
        }
        (Encoder::Software, Codec::Av1) => {
            let mut params = format!("keyint={gop}:scd=0");
            if av1_threads > 0 {
                params.push_str(&format!(":lp={av1_threads}"));
            }
            let mut args = owned(&["-c:v", "libsvtav1", "-preset", "8", "-svtav1-params"]);
            args.push(params);
            args
        }
        (Encoder::Hardware(hardware @ Hardware::Nvenc { rich, .. }), codec) => {
            // Quality-targeted VBR (`-cq`, no target bitrate) under the
            // rung's ceiling; two-pass lookahead with adaptive quantisation.
            let mut args = owned(&["-c:v", hardware.encoder_name(codec), "-preset", "p6", "-tune", "hq", "-rc", "vbr"]);
            args.extend(owned(&["-b:v", "0", "-spatial-aq", "1", "-rc-lookahead", "20", "-forced-idr", "1"]));
            args.extend(owned(&["-no-scenecut", "1"]));
            if codec == Codec::H264 {
                args.extend(owned(&["-profile:v", "high"]));
            }
            if *rich {
                args.extend(owned(&["-temporal-aq", "1", "-bf", "3", "-b_ref_mode", "middle"]));
            }
            args
        }
        (Encoder::Hardware(hardware @ Hardware::Qsv), codec) => {
            let mut args = owned(&["-c:v", hardware.encoder_name(codec), "-preset", "slow", "-forced_idr", "1"]);
            if codec == Codec::H264 {
                args.extend(owned(&["-profile:v", "high"]));
            }
            args
        }
        (Encoder::Hardware(hardware @ Hardware::Vaapi { .. }), codec) => {
            let mut args = owned(&["-c:v", hardware.encoder_name(codec), "-rc_mode", "VBR"]);
            if codec == Codec::H264 {
                args.extend(owned(&["-profile:v", "high"]));
            }
            args
        }
    }
}

/// Rate control of one output stream: a quality target below a ceiling
/// where the encoder has one (x264's and SVT-AV1's CRF, NVENC's CQ), a target
/// bitrate below it otherwise. `crf` and `max_bitrate_kbps` are H.264's.
fn rate_args(
    encoder: &Encoder,
    codec: Codec,
    index: Option<usize>,
    crf: u32,
    max_bitrate_kbps: u32,
    gop: u32,
) -> Vec<String> {
    let (crf, max_bitrate_kbps) = match codec {
        Codec::H264 => (crf, max_bitrate_kbps),
        Codec::Av1 => (crf + AV1_CRF_OFFSET, max_bitrate_kbps * AV1_BITRATE_PERCENT / 100),
    };
    let mut args = Vec::new();
    match encoder {
        Encoder::Software => {
            args.extend(stream_option("crf", index, crf));
            if codec == Codec::H264 {
                args.extend(stream_option("keyint_min", index, gop));
            }
        }
        Encoder::Hardware(Hardware::Nvenc { .. }) => {
            args.extend(stream_option("cq", index, crf + NVENC_CQ_OFFSET));
        }
        Encoder::Hardware(Hardware::Qsv | Hardware::Vaapi { .. }) => {
            args.extend(stream_option("b", index, format!("{}k", max_bitrate_kbps * VBR_TARGET_PERCENT / 100)));
        }
    }
    args.extend(stream_option("maxrate", index, format!("{max_bitrate_kbps}k")));
    args.extend(stream_option("bufsize", index, format!("{}k", max_bitrate_kbps * 2)));
    args.extend(stream_option("g", index, gop));
    args
}

fn force_key_frames() -> [String; 2] {
    ["-force_key_frames".to_owned(), format!("expr:gte(t,n_forced*{SEGMENT_SECONDS})")]
}

/// The filter graph that scales the decoded source into `[v0]`, `[v1]`…,
/// one per rung: the source's own filters, once → split → one scaler per
/// rung. Frames are always scaled on the CPU, for hardware encoders too: the
/// CUDA scaler does not filter before it shrinks, and its small rungs came out
/// up to 65% larger at a lower VMAF than swscale's.
///
/// One graph for all rungs, never one each: ffmpeg 9.1 runs every graph on a
/// thread of its own, and three or more with an `fps` filter wait for each
/// other for good where the source's frame rate is not exactly the one asked
/// for (a phone's 29.8). One graph scales the rungs one after the other, so how
/// many threads each scaler has decides whether it is as fast
/// ([`scaler_threads`]).
fn ladder_graph(source: &Source<'_>, rungs: &[Rung], sink: &str, scaler_threads: Option<u32>) -> String {
    let mut graph = format!("[0:{}]{}split={}", source.video.index, source.frame_filters(), rungs.len());
    for index in 0..rungs.len() {
        graph.push_str(&format!("[s{index}]"));
    }
    for (index, rung) in rungs.iter().enumerate() {
        graph.push_str(&format!(";[s{index}]{}[v{index}]", rung_filter(rung, sink, scaler_threads)));
    }
    graph
}

/// `-threads N` for encoders and filters, when a limit is configured.
fn thread_args(threads: u32) -> Vec<String> {
    let threads = threads.to_string();
    if threads == "0" {
        return Vec::new();
    }
    ["-threads", &threads, "-filter_threads", &threads].map(str::to_owned).into()
}

/// One ffmpeg invocation that decodes the source once and encodes `rungs`
/// as `codec` into `hls_dir/<name>/`, with the audio when `with_audio`.
#[allow(clippy::too_many_arguments)]
fn ladder_args(
    source: &Source<'_>,
    rungs: &[Rung],
    encoder: &Encoder,
    codec: Codec,
    x264_preset: &str,
    threads: u32,
    with_audio: bool,
    hls_dir: &Path,
) -> Args {
    let hardware = match encoder {
        Encoder::Hardware(hardware) => Some(hardware),
        Encoder::Software => None,
    };
    let sink = hardware.map_or("format=yuv420p", Hardware::sink);
    // A GPU leaves the cores to the scalers, and AV1 has one scaler per command.
    let scalers = (encoder, codec) == (&Encoder::Software, Codec::H264);
    let scaler_threads = scalers.then(|| scaler_threads(source.video, threads));
    let mut args = Args::new()
        .args(hardware.map(Hardware::device_args).unwrap_or_default())
        .input_up_to(source.path, source.limit)
        .arg("-filter_complex")
        .arg(ladder_graph(source, rungs, sink, scaler_threads));
    for index in 0..rungs.len() {
        args = args.arg("-map").arg(format!("[v{index}]"));
    }
    let audio = source.audio.filter(|_| with_audio);
    if let Some(audio) = audio {
        args = args.arg("-map").arg(format!("0:{}", audio.index));
    }

    // SVT-AV1 has one GOP length for the command: it encodes one rung at a time (`passes_of`).
    let gop = rungs.first().map_or(0, |rung| rung.frame_rate.frames_per_segment());
    args = args.args(codec_args(encoder, codec, x264_preset, threads, gop));
    if (encoder, codec) != (&Encoder::Software, Codec::Av1) {
        args = args.args(force_key_frames());
    }
    let mut stream_map = Vec::new();
    for (index, rung) in rungs.iter().enumerate() {
        let gop = rung.frame_rate.frames_per_segment();
        args = args.args(rate_args(encoder, codec, Some(index), rung.crf, rung.max_bitrate_kbps, gop));
        if matches!(hardware, Some(Hardware::Nvenc { .. })) && rung.width.min(rung.height) > NVENC_LARGE_SHORT_SIDE {
            args = args.args(stream_option("preset", Some(index), NVENC_LARGE_PRESET));
        }
        let name = codec.rendition_name(rung);
        stream_map.push(match audio {
            Some(_) => format!("v:{index},agroup:aud,name:{name}"),
            None => format!("v:{index},name:{name}"),
        });
    }
    if audio.is_some() {
        args =
            args.args(["-c:a", "aac", "-b:a"]).arg(format!("{AUDIO_BITRATE_KBPS}k")).args(["-ac", "2", "-ar", "48000"]);
        stream_map.push(format!("a:0,agroup:aud,name:{AUDIO_DIR},default:yes"));
    }
    args = args
        .args(thread_args(threads))
        .strip_metadata()
        .args(["-max_muxing_queue_size", "4096", "-var_stream_map"])
        .arg(stream_map.join(" "));
    hls_output(args, &hls_dir.join("%v").join("seg_%05d.m4s"), &hls_dir.join("%v").join("index.m3u8"))
}

/// A span cut out of a recording or a video, re-encoded as an MP4 that
/// starts on a keyframe. `input` is everything up to the output: where to
/// seek, what to read and for how long. `filters` its frames go through, each
/// followed by a comma, or none. Near-lossless: the result is an
/// upload of its own and goes through the ladder afterwards.
fn cut_args(input: Args, filters: &str, encoder: &Encoder, out: &Path) -> Args {
    let args = match encoder {
        Encoder::Software => {
            let input =
                if filters.is_empty() { input } else { input.arg("-vf").arg(format!("{filters}format=yuv420p")) };
            input.args(["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p"])
        }
        Encoder::Hardware(hardware) => {
            let quality: &[&str] = match hardware {
                Hardware::Nvenc { .. } => &["-cq", "22"],
                Hardware::Qsv => &["-global_quality", "22"],
                Hardware::Vaapi { .. } => &["-rc_mode", "CQP", "-qp", "22"],
            };
            let mut codec = codec_args(encoder, Codec::H264, "", 0, 0);
            if matches!(hardware, Hardware::Vaapi { .. }) {
                // The constant-quality mode replaces the ladder's VBR.
                codec.retain(|arg| arg != "-rc_mode" && arg != "VBR");
            }
            Args::new()
                .args(hardware.device_args())
                .args(input.into_vec())
                .arg("-vf")
                .arg(format!("{filters}{}", hardware.sink()))
                .args(codec)
                .args(quality.iter().copied())
        }
    };
    args.args(["-c:a", "aac", "-b:a"])
        .arg(format!("{CUT_AUDIO_BITRATE_KBPS}k"))
        .args(["-movflags", "+faststart"])
        .arg(out)
}

/// One lower quality of a stream on air.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LiveRung {
    pub width: u32,
    pub height: u32,
    /// The most it may take.
    pub max_bitrate_kbps: u32,
    /// Where it is published (RTMP).
    pub url: String,
}

/// How a stream on air is read from the media server.
fn live_input_args() -> [String; 4] {
    let silence = LIVE_SILENCE.as_micros().to_string();
    ["-rtmp_enhanced_codecs".into(), LIVE_CODECS.into(), "-rw_timeout".into(), silence]
}

/// Follows the stream at `source` and publishes each of `rungs`, pictures
/// only. The timestamps are the source's and so are the key frames
/// (`-copyts`, `-force_key_frames source`): a player that changes the quality
/// goes on at the same picture, beside the source's own sound.
fn live_args(source: &str, rungs: &[LiveRung], encoder: &Encoder) -> Args {
    let hardware = match encoder {
        Encoder::Hardware(hardware) => Some(hardware),
        Encoder::Software => None,
    };
    let sink = hardware.map_or("format=yuv420p", Hardware::sink);
    let mut args = Args::new()
        .args(hardware.map(Hardware::device_args).unwrap_or_default())
        .args(["-copyts", "-fflags", "nobuffer", "-analyzeduration", "1000000"])
        .args(live_input_args())
        .arg("-threads")
        .arg(LIVE_DECODE_THREADS.to_string())
        .arg("-i")
        .arg(source);
    for rung in rungs {
        let LiveRung { width, height, max_bitrate_kbps, url } = rung;
        // An encoder that changes its picture's shape on air (a phone that is
        // turned, a browser that saves bandwidth) keeps its proportions.
        let filter = format!(
            "scale={width}:{height}:force_original_aspect_ratio=decrease:flags=bicubic,\
             pad={width}:{height}:-1:-1,setsar=1,{sink}"
        );
        args = args.args(["-map", "0:v:0", "-an", "-vf"]).arg(filter).args(live_codec_args(encoder, *max_bitrate_kbps));
        // Without end between two key frames of the source.
        args = args.args(["-g", "600", "-force_key_frames", "source", "-fpsmax"]).arg(LIVE_MAX_FRAME_RATE.to_string());
        args = args.args(["-f", "flv"]).arg(url);
    }
    args
}

/// The encoder of one lower quality of a stream: nothing that looks ahead or
/// holds pictures back.
fn live_codec_args(encoder: &Encoder, max_bitrate_kbps: u32) -> Vec<String> {
    let owned = |args: &[&str]| args.iter().map(|arg| (*arg).to_owned()).collect::<Vec<_>>();
    let mut args = match encoder {
        Encoder::Software => {
            let mut args = owned(&["-c:v", "libx264", "-preset", "veryfast", "-tune", "zerolatency"]);
            args.extend(["-crf".to_owned(), LIVE_CRF.to_string()]);
            args.extend(["-threads".to_owned(), LIVE_ENCODE_THREADS.to_string()]);
            args
        }
        Encoder::Hardware(hardware) => {
            let mut args = owned(&["-c:v", hardware.encoder_name(Codec::H264), "-bf", "0"]);
            let target = format!("{}k", max_bitrate_kbps * VBR_TARGET_PERCENT / 100);
            match hardware {
                Hardware::Nvenc { .. } => {
                    args.extend(owned(&["-preset", "p4", "-tune", "ll", "-zerolatency", "1", "-delay", "0"]));
                    args.extend(owned(&["-forced-idr", "1", "-rc", "vbr", "-b:v", "0"]));
                    args.extend(["-cq".to_owned(), (LIVE_CRF + NVENC_CQ_OFFSET).to_string()]);
                }
                Hardware::Qsv => {
                    args.extend(owned(&["-preset", "veryfast", "-forced_idr", "1", "-async_depth", "1", "-b:v"]));
                    args.push(target);
                }
                Hardware::Vaapi { .. } => {
                    args.extend(owned(&["-rc_mode", "VBR", "-async_depth", "1", "-b:v"]));
                    args.push(target);
                }
            }
            args
        }
    };
    args.extend(["-maxrate".to_owned(), format!("{max_bitrate_kbps}k")]);
    args.extend(["-bufsize".to_owned(), format!("{max_bitrate_kbps}k")]);
    args
}

/// A few frames of a test picture through the arguments real encodes use.
fn trial_args(hardware: &Hardware, codec: Codec) -> Args {
    let encoder = Encoder::Hardware(hardware.clone());
    let filter = format!("scale=256:144:flags=lanczos,setsar=1,fps=30/1,{}", hardware.sink());
    Args::new()
        .args(hardware.device_args())
        .args(["-f", "lavfi", "-i", "testsrc2=size=320x180:rate=30", "-frames:v", "8", "-vf"])
        .arg(filter)
        .args(codec_args(&encoder, codec, "", 0, 30))
        .args(rate_args(&encoder, codec, None, 23, 500, 30))
        .args(["-f", "null", "-"])
}

/// Empties a directory an attempt wrote into, so that the next attempt
/// never mixes its files with the last one's.
async fn empty_dir(dir: &Path) -> ProcessResult<()> {
    match tokio::fs::remove_dir_all(dir).await {
        Ok(()) => {}
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
        Err(error) => return Err(error.into()),
    }
    tokio::fs::create_dir_all(dir).await?;
    Ok(())
}

/// A stage's share for pass `index` of `passes`.
fn pass_stage<'a>(stage: Option<Stage<'a>>, index: usize, passes: usize) -> Option<Stage<'a>> {
    let stage = stage?;
    let span = (stage.to - stage.from) as f64 / passes.max(1) as f64;
    Some(Stage {
        from: stage.from + (span * index as f64) as i32,
        to: stage.from + (span * (index + 1) as f64) as i32,
        ..stage
    })
}

impl Ffmpeg {
    /// What encodes video in this process: found by trial encodes on the
    /// first call (the media role makes it at its start) and logged then.
    pub async fn video_encoders(&self) -> &VideoEncoders {
        self.encoding.detected.get_or_init(|| self.detect()).await
    }

    /// Whether the GPU encodes H.264 now: found at the start, and still working.
    pub(crate) async fn encodes_on_gpu(&self) -> bool {
        self.video_encoders().await.h264.is_some() && !self.encoding.gave_up.load(Ordering::Relaxed)
    }

    async fn detect(&self) -> VideoEncoders {
        let settings = &self.encoding.settings;
        let mut found = VideoEncoders::default();
        if settings.encoder == VideoEncoder::Cpu {
            tracing::info!(h264 = "libx264", av1 = "libsvtav1", "video encoder: the CPU, as configured");
            metrics::chosen(&found);
            return found;
        }
        let listed = self.encoder_listing().await;
        let has = |name: &str| listed.lines().any(|line| line.split_whitespace().nth(1) == Some(name));
        // The fullest NVENC first: older cards refuse the quality options.
        let candidates = [
            Hardware::Nvenc { rich: true },
            Hardware::Nvenc { rich: false },
            Hardware::Qsv,
            Hardware::Vaapi { device: settings.vaapi_device.clone() },
        ];

        let mut ruled_out = Vec::new();
        for hardware in candidates {
            if !has(hardware.encoder_name(Codec::H264)) {
                continue;
            }
            match self.trial(&hardware, Codec::H264).await {
                Trial::Works => {
                    found.h264 = Some(hardware);
                    break;
                }
                // Someone else fills the card right now: the encoder is there.
                Trial::Busy => {
                    found.h264 = Some(hardware);
                    break;
                }
                Trial::Broken(error) => ruled_out.push(format!("{} ({error})", hardware.encoder_name(Codec::H264))),
            }
        }
        if let Some(hardware) = &found.h264 {
            found.av1 =
                has(hardware.encoder_name(Codec::Av1)) && self.trial(hardware, Codec::Av1).await == Trial::Works;
        }
        let h264 = found.h264.as_ref().map_or("libx264", |hardware| hardware.encoder_name(Codec::H264));
        let av1 = match &found.h264 {
            Some(hardware) if found.av1 => hardware.encoder_name(Codec::Av1),
            _ => "libsvtav1",
        };
        tracing::info!(
            h264,
            av1,
            gpu_sessions = settings.gpu_sessions,
            ruled_out = ruled_out.join("; "),
            "video encoder chosen"
        );
        metrics::chosen(&found);
        found
    }

    async fn encoder_listing(&self) -> String {
        self.plain_output(&["-hide_banner", "-encoders"]).await.unwrap_or_default()
    }

    /// One trial encode. A card without room is not a broken encoder.
    async fn trial(&self, hardware: &Hardware, codec: Codec) -> Trial {
        match self.run(trial_args(hardware, codec), None, TRIAL_TIMEOUT).await {
            Ok(_) => Trial::Works,
            Err(error) => {
                let text = format!("{error:?}");
                if card_is_busy(&text) { Trial::Busy } else { Trial::Broken(last_line(&text)) }
            }
        }
    }

    /// The encoder for a job of `codec`, given whether its frames fit
    /// hardware encoders.
    async fn encoder_for(&self, codec: Codec, fits: bool) -> Encoder {
        let found = self.video_encoders().await;
        let usable = fits && !self.encoding.gave_up.load(Ordering::Relaxed) && (codec == Codec::H264 || found.av1);
        match &found.h264 {
            Some(hardware) if usable => Encoder::Hardware(hardware.clone()),
            _ => Encoder::Software,
        }
    }

    /// The hardware encoder stopped working: libx264 from now on. Said once.
    fn give_up_hardware(&self, hardware: &Hardware, error: &str) {
        if !self.encoding.gave_up.swap(true, Ordering::Relaxed) {
            tracing::error!(
                encoder = hardware.label(),
                error,
                "the hardware video encoder stopped working (its trial encode fails): encoding on the CPU with libx264 until the server is restarted"
            );
            metrics::chosen(&VideoEncoders::default());
        }
    }

    /// Runs the passes of one encode with the encoder the job gets, under
    /// the rule in the module documentation. `passes(encoder, sessions)`
    /// builds the commands; `output` is emptied before every attempt but the
    /// first; `sessions` is how many encodes the job would open at once.
    /// Returns the encoder that made the output.
    #[allow(clippy::too_many_arguments)]
    async fn encode(
        &self,
        codec: Codec,
        fits: bool,
        sessions: usize,
        output: Option<&Path>,
        stage: Option<Stage<'_>>,
        timeout: Duration,
        passes: impl Fn(&Encoder, usize) -> Vec<Args>,
    ) -> ProcessResult<Encoder> {
        let hardware = match self.encoder_for(codec, fits).await {
            Encoder::Hardware(hardware) => hardware,
            Encoder::Software => {
                self.run_passes(passes(&Encoder::Software, usize::MAX), stage, timeout).await?;
                return Ok(Encoder::Software);
            }
        };
        let sessions = sessions.clamp(1, self.encoding.settings.sessions_per_job());
        let slot = self.gpu_sessions(sessions).await;

        let encoder = Encoder::Hardware(hardware.clone());
        let (mut attempts, mut busy) = (0, 0);
        loop {
            if self.encoding.gave_up.load(Ordering::Relaxed) {
                break;
            }
            if attempts + busy > 0
                && let Some(output) = output
            {
                empty_dir(output).await?;
            }
            let error = match self.run_passes(passes(&encoder, sessions), stage, timeout).await {
                Ok(()) => {
                    metrics::encoded(hardware.label(), if attempts + busy > 0 { "retried" } else { "ok" });
                    return Ok(encoder);
                }
                Err(ProcessError::Transient(error)) => error,
                // The asset was deleted, or the upload is at fault: not the encoder's doing.
                Err(other) => return Err(other),
            };
            let text = format!("{error:?}");
            let verdict = if card_is_busy(&text) { Trial::Busy } else { self.trial(&hardware, codec).await };
            match verdict {
                Trial::Broken(trial_error) => {
                    self.give_up_hardware(&hardware, &trial_error);
                    break;
                }
                Trial::Busy => {
                    busy += 1;
                    if busy >= BUSY_TRIES {
                        metrics::encoded(hardware.label(), "failed");
                        return Err(ProcessError::Transient(error));
                    }
                    tracing::warn!(
                        encoder = hardware.label(),
                        busy,
                        "the GPU has no room for this encode (session limit or memory): waiting"
                    );
                    tokio::time::sleep(self.encoding.busy_pause).await;
                }
                Trial::Works => {
                    attempts += 1;
                    if attempts >= GPU_ATTEMPTS {
                        // The encoder works and this encode keeps failing on
                        // it: the job goes back to the queue with its error.
                        metrics::encoded(hardware.label(), "failed");
                        return Err(ProcessError::Transient(error));
                    }
                    tracing::warn!(
                        encoder = hardware.label(),
                        attempts,
                        error = last_line(&text),
                        "a GPU encode failed and the encoder still works: trying it again on the GPU"
                    );
                    tokio::time::sleep(self.encoding.retry_pause * attempts).await;
                }
            }
        }
        // The hardware encoder is gone for good.
        drop(slot);
        if let Some(output) = output {
            empty_dir(output).await?;
        }
        self.run_passes(passes(&Encoder::Software, usize::MAX), stage, timeout).await?;
        Ok(Encoder::Software)
    }

    async fn run_passes(&self, passes: Vec<Args>, stage: Option<Stage<'_>>, timeout: Duration) -> ProcessResult<()> {
        let count = passes.len();
        for (index, args) in passes.into_iter().enumerate() {
            self.run(args, pass_stage(stage, index, count), timeout).await?;
        }
        Ok(())
    }

    /// Waits for `sessions` encode sessions on the GPU, in the order asked.
    async fn gpu_sessions(&self, sessions: usize) -> tokio::sync::SemaphorePermit<'_> {
        let waiting = metrics::Waiting::start();
        let permit =
            self.encoding.sessions.acquire_many(sessions as u32).await.expect("the session semaphore is never closed");
        waiting.done();
        permit
    }

    /// Encodes every rung of `source` as `codec`, and its audio, into
    /// `hls_dir/<name>/` (an empty directory of this encode's own), and
    /// returns the rungs it made. `rungs(on_gpu)` is the ladder for what
    /// encodes it, which is only known for certain here: a hardware encoder
    /// that dies halfway leaves the CPU to start over with its own ladder.
    pub(crate) async fn encode_ladder(
        &self,
        source: &Source<'_>,
        codec: Codec,
        rungs: impl Fn(bool) -> Vec<Rung>,
        hls_dir: &Path,
        stage: Option<Stage<'_>>,
        timeout: Duration,
    ) -> ProcessResult<Vec<Rung>> {
        let (on_gpu, on_cpu) = (rungs(true), rungs(false));
        let threads = self.threads();
        let preset = &self.encoding.settings.x264_preset;
        let encoder = self
            .encode(codec, Hardware::fits(&on_gpu), on_gpu.len(), Some(hls_dir), stage, timeout, |encoder, sessions| {
                let software = *encoder == Encoder::Software;
                let rungs = if software { &on_cpu } else { &on_gpu };
                // One pass per as many rungs as sessions are held; the audio with the first.
                // SVT-AV1 takes gigabytes for a large picture and all cores for each: one at a time.
                let at_once = if software && codec == Codec::Av1 { 1 } else { sessions.max(1) };
                rungs
                    .chunks(at_once)
                    .enumerate()
                    .map(|(index, chunk)| {
                        ladder_args(source, chunk, encoder, codec, preset, threads, index == 0, hls_dir)
                    })
                    .collect()
            })
            .await?;
        Ok(if encoder == Encoder::Software { on_cpu } else { on_gpu })
    }

    /// Re-encodes a cut (see [`cut_args`] for `input` and `filters`) into the MP4 `out`.
    pub async fn encode_cut(&self, input: Args, filters: &str, out: &Path, timeout: Duration) -> AppResult<()> {
        // A cut's frame size is its source's, which nobody has measured
        // here: a recording or a rendition of ours, within what hardware takes.
        self.encode(Codec::H264, true, 1, None, None, timeout, |encoder, _| {
            vec![cut_args(input.clone(), filters, encoder, out)]
        })
        .await
        .map_err(ProcessError::into_app_error)?;
        Ok(())
    }
}

impl Ffmpeg {
    /// The size of the picture of the stream at `source` now, whatever its
    /// codec; `None` when no key frame came to tell it. It is a decoded
    /// picture's: the head of an AV1 stream over RTMP is the media server's
    /// invention and names a size of its own.
    pub async fn live_size(&self, source: &str) -> AppResult<Option<(u32, u32)>> {
        let input = live_input_args();
        let within = format!("%+{}", LIVE_SIZE_WITHIN.as_secs());
        let mut args = vec!["-analyzeduration", "1", "-select_streams", "v:0", "-skip_frame", "nokey"];
        args.extend(["-read_intervals", &within, "-show_entries", "frame=width,height", "-of", "csv=p=0"]);
        args.extend(input.iter().map(String::as_str));
        let out = self.ffprobe_text(&args, source).await.map_err(ProcessError::into_app_error)?;
        Ok(last_size_in(&out))
    }

    /// Makes the lower qualities of the stream at `source` until it ends
    /// (`Ok`) or something breaks: the caller, who knows whether the stream is
    /// still on air, starts it again. Dropping the future ends it.
    pub async fn encode_live(&self, source: &str, rungs: &[LiveRung], limit: Duration) -> AppResult<()> {
        let fits = rungs.iter().all(|rung| rung.width >= HARDWARE_MIN_WIDTH && rung.height >= HARDWARE_MIN_HEIGHT);
        let sessions = rungs.len() as u32;
        let encoder = self.encoder_for(Codec::H264, fits).await;
        let slots = match &encoder {
            // The streams' own limit first: what is left of the card is no use without it.
            Encoder::Hardware(_) => self
                .encoding
                .live_sessions
                .try_acquire_many(sessions)
                .and_then(|live| Ok((live, self.encoding.sessions.try_acquire_many(sessions)?)))
                .ok(),
            Encoder::Software => None,
        };
        let encoder = if slots.is_some() { encoder } else { Encoder::Software };
        let label = if let Encoder::Hardware(hardware) = &encoder { hardware.label() } else { "cpu" };
        tracing::info!(encoder = label, qualities = rungs.len(), "making the lower qualities of a stream");
        let failed = match self.run(live_args(source, rungs, &encoder), None, limit).await {
            Ok(_) => return Ok(()),
            Err(error) => error,
        };
        let Encoder::Hardware(hardware) = &encoder else { return Err(failed.into_app_error()) };
        // Whose fault it was: a card that is full or broken is not asked again for this run.
        let verdict =
            if card_is_busy(&format!("{failed:?}")) { Trial::Busy } else { self.trial(hardware, Codec::H264).await };
        match verdict {
            Trial::Works => return Err(failed.into_app_error()),
            Trial::Busy => {
                tracing::warn!(encoder = label, "the GPU has no room for a stream: the CPU makes its qualities")
            }
            Trial::Broken(error) => self.give_up_hardware(hardware, &error),
        }
        drop(slots);
        self.run(live_args(source, rungs, &Encoder::Software), None, limit).await.map_err(ProcessError::into_app_error)
    }
}

/// The newest of the pictures ffprobe lists as `width,height`.
fn last_size_in(lines: &str) -> Option<(u32, u32)> {
    let (width, height) = lines.lines().last()?.trim().split_once(',')?;
    let size = (width.parse().ok()?, height.parse().ok()?);
    (size.0 > 0 && size.1 > 0).then_some(size)
}

/// The last line of an error text: what ffmpeg said last.
fn last_line(text: &str) -> String {
    text.lines().rev().find(|line| !line.trim().is_empty()).unwrap_or("").trim().chars().take(300).collect()
}

/// `tokuly.media.video_encoder`, `tokuly.media.video_encodes` and the GPU queue.
mod metrics {
    use std::{
        collections::HashMap,
        sync::{
            LazyLock, Mutex, PoisonError,
            atomic::{AtomicU64, Ordering},
        },
        time::Instant,
    };

    use opentelemetry::{
        KeyValue,
        metrics::{Counter, Histogram},
    };

    use super::{Codec, VideoEncoders};

    /// The encoder in use per codec.
    static CHOSEN: LazyLock<Mutex<HashMap<&'static str, &'static str>>> = LazyLock::new(Default::default);
    /// Encodes waiting for a GPU session.
    static WAITING: AtomicU64 = AtomicU64::new(0);

    static GAUGES: LazyLock<()> = LazyLock::new(|| {
        let meter = opentelemetry::global::meter("tokuly");
        meter
            .u64_observable_gauge("tokuly.media.video_encoder")
            .with_description(
                "The video encoder in use, by codec (attribute encoder: nvenc, qsv, vaapi or cpu); always 1",
            )
            .with_callback(|observer| {
                for (codec, encoder) in CHOSEN.lock().unwrap_or_else(PoisonError::into_inner).iter() {
                    observer.observe(1, &[KeyValue::new("codec", *codec), KeyValue::new("encoder", *encoder)]);
                }
            })
            .build();
        meter
            .u64_observable_gauge("tokuly.media.gpu_encode.waiting")
            .with_description("Video encodes waiting for an encode session on the GPU")
            .with_callback(|observer| observer.observe(WAITING.load(Ordering::Relaxed), &[]))
            .build();
    });
    static WAIT_DURATION: LazyLock<Histogram<f64>> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .f64_histogram("tokuly.media.gpu_encode.wait_duration")
            .with_unit("s")
            .with_description("Time a video encode waited for an encode session on the GPU")
            .build()
    });
    static ENCODES: LazyLock<Counter<u64>> = LazyLock::new(|| {
        opentelemetry::global::meter("tokuly")
            .u64_counter("tokuly.media.video_encodes")
            .with_description("Hardware video encodes (attributes encoder; outcome: ok, retried, failed)")
            .build()
    });

    pub(super) fn chosen(found: &VideoEncoders) {
        LazyLock::force(&GAUGES);
        let h264 = found.h264.as_ref().map_or("cpu", |hardware| hardware.label());
        let av1 = if found.av1 { h264 } else { "cpu" };
        let mut chosen = CHOSEN.lock().unwrap_or_else(PoisonError::into_inner);
        chosen.insert(Codec::H264.label(), h264);
        chosen.insert(Codec::Av1.label(), av1);
    }

    pub(super) fn encoded(encoder: &'static str, outcome: &'static str) {
        ENCODES.add(1, &[KeyValue::new("encoder", encoder), KeyValue::new("outcome", outcome)]);
    }

    /// One encode in the queue for the GPU, from asking to getting its sessions.
    pub(super) struct Waiting(Instant);

    impl Waiting {
        pub(super) fn start() -> Self {
            WAITING.fetch_add(1, Ordering::Relaxed);
            Self(Instant::now())
        }

        pub(super) fn done(self) {
            WAIT_DURATION.record(self.0.elapsed().as_secs_f64(), &[]);
        }
    }

    impl Drop for Waiting {
        /// Also when the encode is dropped while it waits (its asset was deleted).
        fn drop(&mut self) {
            WAITING.fetch_sub(1, Ordering::Relaxed);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::process::ladder::{Target, ladder};

    fn video(interlaced: bool) -> VideoStream {
        VideoStream {
            index: 0,
            codec: "h264".into(),
            width: 1280,
            height: 720,
            frame_rate: 30.0,
            hdr: false,
            interlaced,
            profile: "High".into(),
            level: 31,
        }
    }

    fn up_to(max_short_side: u32) -> Target {
        Target { max_short_side, crf: 22, max_kbps_1080p: 5000 }
    }

    fn nvenc() -> Encoder {
        Encoder::Hardware(Hardware::Nvenc { rich: true })
    }

    fn joined(args: Args) -> String {
        args.to_strings().join(" ")
    }

    #[test]
    fn a_stream_keeps_its_clock_and_its_key_frames_in_every_quality() {
        let rung = |height: u32, max_bitrate_kbps: u32| LiveRung {
            width: height * 16 / 9,
            height,
            max_bitrate_kbps,
            url: format!("rtmp://media/ladder/x/{height}p"),
        };
        let rungs = [rung(720, 2200), rung(360, 700)];
        let cpu = joined(live_args("rtmp://media/live/x", &rungs, &Encoder::Software));
        assert!(cpu.starts_with("-copyts "), "{cpu}");
        assert!(cpu.contains("-rtmp_enhanced_codecs hvc1,vp09,av01 "), "a browser may send any of them: {cpu}");
        assert_eq!(cpu.matches("-force_key_frames source").count(), 2, "{cpu}");
        assert_eq!(cpu.matches(" -an ").count(), 2, "the sound is the source's: {cpu}");
        assert!(cpu.contains("-crf 23 -threads 2 -maxrate 2200k -bufsize 2200k"), "{cpu}");
        assert!(cpu.contains("-maxrate 700k") && cpu.ends_with("-f flv rtmp://media/ladder/x/360p"), "{cpu}");
        let gpu = joined(live_args("rtmp://media/live/x", &rungs, &nvenc()));
        assert!(gpu.contains("-c:v h264_nvenc -bf 0") && gpu.contains("-forced-idr 1 -rc vbr -b:v 0 -cq 27"), "{gpu}");
    }

    #[test]
    fn a_picture_has_a_size_once_a_key_frame_told_it() {
        assert_eq!(last_size_in("320,180\n1280,720\n"), Some((1280, 720)), "it grew");
        assert_eq!([last_size_in(""), last_size_in("0,0\n"), last_size_in("N/A,N/A\n")], [None; 3]);
    }

    #[test]
    fn streams_leave_one_job_its_share_of_the_gpu() {
        let share = |gpu_sessions, jobs| EncodeSettings { gpu_sessions, jobs, ..Default::default() }.live_sessions();
        assert_eq!((share(8, 2), share(12, 3), share(1, 2), share(8, 1)), (4, 8, 0, 0));
    }

    #[test]
    fn ladder_command_encodes_every_rung_with_aligned_keyframes() {
        let video = video(false);
        let audio = AudioStream { index: 1, codec: "aac".into(), channels: 2 };
        let source = Source {
            path: Path::new("/work/source"),
            video: &video,
            audio: Some(&audio),
            tonemap: false,
            look: "",
            limit: None,
        };
        let rungs = ladder(1280, 720, 30.0, up_to(1080));
        let joined = joined(ladder_args(
            &source,
            &rungs,
            &Encoder::Software,
            Codec::H264,
            "veryfast",
            0,
            true,
            Path::new("/work/hls"),
        ));
        assert!(joined.contains("-protocol_whitelist file -i /work/source"), "{joined}");
        assert!(
            joined.contains(
                "-filter_complex [0:0]split=4[s0][s1][s2][s3];[s0]scale=1280:720:flags=lanczos:threads=2,setsar=1,fps=30/1,format=yuv420p[v0];[s1]scale=854:480:flags=lanczos:threads=2,setsar=1,fps=30/1,format=yuv420p[v1];[s2]"
            ),
            "{joined}"
        );
        assert!(joined.contains("-c:v libx264 -preset veryfast -profile:v high -sc_threshold 0"), "{joined}");
        assert!(joined.contains("-force_key_frames expr:gte(t,n_forced*4)"));
        assert!(
            joined.contains("-crf:v:0 22 -keyint_min:v:0 120 -maxrate:v:0 2700k -bufsize:v:0 5400k -g:v:0 120"),
            "{joined}"
        );
        assert!(joined.contains("-maxrate:v:1 1500k -bufsize:v:1 3000k"));
        assert!(joined.contains("-map_metadata -1"), "container metadata (GPS position) must not be copied");
        assert!(joined.contains("v:0,agroup:aud,name:720p v:1,agroup:aud,name:480p v:2,agroup:aud,name:360p v:3,agroup:aud,name:240p a:0,agroup:aud,name:audio,default:yes"));
        assert!(
            joined.ends_with("-hls_segment_filename /work/hls/%v/seg_%05d.m4s /work/hls/%v/index.m3u8"),
            "{joined}"
        );
    }

    #[test]
    fn a_scaler_has_the_threads_its_source_is_worth() {
        let threads = |width, height, limit| scaler_threads(&VideoStream { width, height, ..video(false) }, limit);
        assert_eq!([threads(1280, 720, 0), threads(1080, 1920, 0), threads(2560, 1440, 0)], [2; 3]);
        assert_eq!((threads(3840, 2160, 0), threads(7680, 4320, 0)), (4, 16));
        assert_eq!((threads(3840, 2160, 2), threads(1280, 720, 1)), (2, 1), "the setting is a limit");
    }

    #[test]
    fn a_purpose_limit_caps_what_the_encoders_read() {
        let video = video(false);
        let source = Source {
            path: Path::new("/work/source"),
            video: &video,
            audio: None,
            tonemap: false,
            look: "",
            limit: Some(61.0),
        };
        let rungs = ladder(1280, 720, 30.0, up_to(1080));
        for encoder in [Encoder::Software, nvenc()] {
            let ladder = joined(ladder_args(
                &source,
                &rungs,
                &encoder,
                Codec::H264,
                "veryfast",
                0,
                true,
                Path::new("/work/hls"),
            ));
            assert!(ladder.starts_with("-t 61.000 -protocol_whitelist file -i /work/source"), "{ladder}");
            let av1 = joined(ladder_args(&source, &rungs, &encoder, Codec::Av1, "", 0, true, Path::new("/work/hls")));
            assert!(av1.starts_with("-t 61.000 -protocol_whitelist file -i /work/source"), "{av1}");
        }
    }

    #[test]
    fn silent_and_special_sources_change_the_command() {
        let interlaced = video(true);
        let source =
            Source { path: Path::new("/s"), video: &interlaced, audio: None, tonemap: true, look: "", limit: None };
        let rungs = &ladder(1280, 720, 30.0, up_to(1080))[..1];
        let software =
            joined(ladder_args(&source, rungs, &Encoder::Software, Codec::H264, "fast", 2, true, Path::new("/h")));
        let filters = "[0:0]yadif,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,";
        assert!(software.contains(&format!("{filters}split=1[s0]")), "{software}");
        assert!(!software.contains("-c:a") && !software.contains("agroup"), "no audio stream to encode: {software}");
        assert!(software.contains("-threads 2"));
        // A hardware encoder gets the same frames from the same filters.
        let hardware = joined(ladder_args(&source, rungs, &nvenc(), Codec::H264, "fast", 2, true, Path::new("/h")));
        assert!(hardware.contains(&format!("{filters}split=1[s0];[s0]scale=1280:720:flags=lanczos")), "{hardware}");
    }

    #[test]
    fn nvenc_encodes_the_same_frames_and_keeps_the_ladder_switchable() {
        let video = video(false);
        let audio = AudioStream { index: 1, codec: "aac".into(), channels: 2 };
        let source = Source {
            path: Path::new("/work/source"),
            video: &video,
            audio: Some(&audio),
            tonemap: false,
            look: "",
            limit: None,
        };
        let rungs = ladder(1280, 720, 30.0, up_to(1080));
        let joined =
            joined(ladder_args(&source, &rungs, &nvenc(), Codec::H264, "veryfast", 0, true, Path::new("/work/hls")));
        assert!(
            joined.contains(
                "-filter_complex [0:0]split=4[s0][s1][s2][s3];[s0]scale=1280:720:flags=lanczos,setsar=1,fps=30/1,format=yuv420p[v0];[s1]scale=854:480:flags=lanczos,setsar=1,fps=30/1,format=yuv420p[v1];[s2]"
            ),
            "scaled on the CPU, in one graph: {joined}"
        );
        assert!(
            joined.contains("-c:v h264_nvenc -preset p6 -tune hq -rc vbr -b:v 0 -spatial-aq 1 -rc-lookahead 20 -forced-idr 1 -no-scenecut 1 -profile:v high -temporal-aq 1 -bf 3 -b_ref_mode middle -force_key_frames expr:gte(t,n_forced*4)"),
            "{joined}"
        );
        assert!(joined.contains("-cq:v:0 26 -maxrate:v:0 2700k -bufsize:v:0 5400k -g:v:0 120"), "{joined}");
        assert!(!joined.contains("libx264") && !joined.contains("-crf"), "{joined}");

        // The largest rung alone gets the faster preset.
        let rungs = ladder(3840, 2160, 30.0, up_to(2160));
        let large =
            super::tests::joined(ladder_args(&source, &rungs, &nvenc(), Codec::H264, "", 0, true, Path::new("/h")));
        assert!(large.contains("-preset p6 ") && large.contains("-preset:v:0 p4"), "{large}");
        assert!(!large.contains("-preset:v:1"), "{large}");

        // An older card: no B-frame references.
        let plain = Encoder::Hardware(Hardware::Nvenc { rich: false });
        let joined = super::tests::joined(ladder_args(
            &source,
            &rungs,
            &plain,
            Codec::H264,
            "veryfast",
            0,
            true,
            Path::new("/h"),
        ));
        assert!(joined.contains("-c:v h264_nvenc") && !joined.contains("b_ref_mode"), "{joined}");
    }

    #[test]
    fn a_ladder_with_more_rungs_than_sessions_is_encoded_in_passes() {
        let video = video(false);
        let audio = AudioStream { index: 1, codec: "aac".into(), channels: 2 };
        let source = Source {
            path: Path::new("/work/source"),
            video: &video,
            audio: Some(&audio),
            tonemap: false,
            look: "",
            limit: None,
        };
        let rungs = ladder(1280, 720, 30.0, up_to(1080));
        let passes: Vec<String> = rungs
            .chunks(3)
            .enumerate()
            .map(|(index, chunk)| {
                joined(ladder_args(&source, chunk, &nvenc(), Codec::H264, "", 0, index == 0, Path::new("/h")))
            })
            .collect();
        assert_eq!(passes.len(), 2);
        assert!(passes[0].contains("v:0,agroup:aud,name:720p v:1,agroup:aud,name:480p v:2,agroup:aud,name:360p a:0,agroup:aud,name:audio,default:yes"), "{}", passes[0]);
        // The second pass has the last rung and no audio of its own (the
        // master playlist, which we write, ties every rung to the one audio).
        assert!(
            passes[1].contains("[0:0]split=1[s0];[s0]scale=426:240:flags=lanczos,setsar=1,fps=30/1,format=yuv420p[v0]")
                && !passes[1].contains("-c:a"),
            "{}",
            passes[1]
        );
        assert!(passes[1].ends_with("-var_stream_map v:0,name:240p -f hls -hls_time 4 -hls_playlist_type vod -hls_segment_type fmp4 -hls_flags independent_segments -hls_segment_filename /h/%v/seg_%05d.m4s /h/%v/index.m3u8"), "{}", passes[1]);
    }

    #[test]
    fn av1_has_the_rungs_of_h264_in_fewer_bits() {
        let video = video(false);
        let source =
            Source { path: Path::new("/s"), video: &video, audio: None, tonemap: false, look: "", limit: None };
        let rungs = ladder(3840, 2160, 30.0, up_to(2160));
        let av1 = |rungs: &[Rung], encoder: &Encoder, threads| {
            joined(ladder_args(&source, rungs, encoder, Codec::Av1, "", threads, true, Path::new("/h")))
        };
        let hardware = av1(&rungs, &nvenc(), 0);
        assert!(hardware.contains("-c:v av1_nvenc -preset p6") && !hardware.contains("-profile:v"), "{hardware}");
        // 14 150 kbit/s for H.264 at this size.
        assert!(hardware.contains("-cq:v:0 34 -maxrate:v:0 8490k -bufsize:v:0 16980k -g:v:0 120"), "{hardware}");
        assert!(hardware.contains("v:0,name:2160p-av1 v:1,name:1440p-av1"), "{hardware}");
        assert!(hardware.contains("-force_key_frames expr:gte(t,n_forced*4)"), "{hardware}");
        let software = av1(&rungs[..1], &Encoder::Software, 2);
        assert!(software.contains("-c:v libsvtav1 -preset 8 -svtav1-params keyint=120:scd=0:lp=2"), "{software}");
        assert!(software.contains("-crf:v:0 30 -maxrate:v:0 8490k"), "{software}");
        assert!(!software.contains("force_key_frames"), "its GOP is closed and fixed: {software}");
    }

    #[test]
    fn intel_and_amd_encoders_get_a_bitrate_below_the_ceiling() {
        let video = video(false);
        let source =
            Source { path: Path::new("/s"), video: &video, audio: None, tonemap: false, look: "", limit: None };
        let rungs = &ladder(1280, 720, 30.0, up_to(1080))[..1];
        let vaapi = Encoder::Hardware(Hardware::Vaapi { device: "/dev/dri/renderD129".into() });
        let joined =
            super::tests::joined(ladder_args(&source, rungs, &vaapi, Codec::H264, "", 0, true, Path::new("/h")));
        assert!(joined.starts_with("-vaapi_device /dev/dri/renderD129 -protocol_whitelist file -i /s"), "{joined}");
        assert!(joined.contains("fps=30/1,format=nv12,hwupload[v0]"), "{joined}");
        assert!(joined.contains("-c:v h264_vaapi -rc_mode VBR -profile:v high"), "{joined}");
        assert!(joined.contains("-b:v:0 1890k -maxrate:v:0 2700k -bufsize:v:0 5400k -g:v:0 120"), "{joined}");
        let qsv = super::tests::joined(ladder_args(
            &source,
            rungs,
            &Encoder::Hardware(Hardware::Qsv),
            Codec::H264,
            "",
            0,
            true,
            Path::new("/h"),
        ));
        assert!(
            qsv.contains("fps=30/1,format=nv12[v0]") && qsv.contains("-c:v h264_qsv -preset slow -forced_idr 1"),
            "{qsv}"
        );
    }

    #[test]
    fn frames_outside_what_hardware_takes_stay_on_the_cpu() {
        assert!(Hardware::fits(&ladder(3840, 2160, 30.0, up_to(2160))));
        assert!(Hardware::fits(&ladder(2160, 3840, 30.0, up_to(2160))));
        assert!(Hardware::fits(&ladder(5120, 2160, 30.0, up_to(2160))), "shrunk to what it takes");
        assert!(!Hardware::fits(&ladder(100, 200, 30.0, up_to(1080))), "narrower than NVENC's minimum");
        assert!(Hardware::fits(&ladder(320, 240, 30.0, up_to(1080))));
    }

    #[test]
    fn a_full_card_is_told_from_a_broken_encoder() {
        assert!(card_is_busy("[h264_nvenc @ 0x1] OpenEncodeSessionEx failed: out of memory (10): (no details)"));
        assert!(card_is_busy(
            "[h264_nvenc @ 0x1] OpenEncodeSessionEx failed: incompatible client key (21): (no details)\nNo capable devices found"
        ));
        assert!(card_is_busy("[hwupload_cuda @ 0x1] cu->cuMemAlloc failed -> CUDA_ERROR_OUT_OF_MEMORY: out of memory"));
        assert!(!card_is_busy("[h264_nvenc @ 0x1] OpenEncodeSessionEx failed: unsupported device (2)"));
        assert!(!card_is_busy("Cannot load libnvidia-encode.so.1"));
        assert_eq!(last_line("a\nb: the end\n\n"), "b: the end");
    }

    #[test]
    fn a_cut_is_encoded_as_a_fast_start_mp4() {
        let input = || Args::new().args(["-ss", "12.500", "-i", "/recordings/a.mp4", "-t", "30.000"]);
        assert_eq!(
            joined(cut_args(input(), "", &Encoder::Software, Path::new("/work/clip.mp4"))),
            "-ss 12.500 -i /recordings/a.mp4 -t 30.000 -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p \
             -c:a aac -b:a 160k -movflags +faststart /work/clip.mp4"
        );
        let framed = |encoder: &Encoder| joined(cut_args(input(), "fps=30,", encoder, Path::new("/c.mp4")));
        assert!(framed(&Encoder::Software).contains("-vf fps=30,format=yuv420p -c:v libx264"));
        assert!(framed(&nvenc()).contains("-vf fps=30,format=yuv420p -c:v h264_nvenc"));
        let hardware = joined(cut_args(input(), "", &nvenc(), Path::new("/work/clip.mp4")));
        assert!(
            hardware.starts_with("-ss 12.500 -i /recordings/a.mp4 -t 30.000 -vf format=yuv420p -c:v h264_nvenc"),
            "{hardware}"
        );
        assert!(hardware.ends_with("-cq 22 -c:a aac -b:a 160k -movflags +faststart /work/clip.mp4"), "{hardware}");
        let vaapi = Encoder::Hardware(Hardware::Vaapi { device: "/dev/dri/renderD128".into() });
        let vaapi = joined(cut_args(input(), "", &vaapi, Path::new("/c.mp4")));
        assert!(vaapi.starts_with("-vaapi_device /dev/dri/renderD128 -ss 12.500"), "{vaapi}");
        assert!(vaapi.contains("-c:v h264_vaapi -profile:v high -rc_mode CQP -qp 22"), "{vaapi}");
    }

    #[test]
    fn the_trial_uses_the_arguments_of_real_encodes() {
        let trial = joined(trial_args(&Hardware::Nvenc { rich: true }, Codec::H264));
        assert!(trial.contains("scale=256:144:flags=lanczos") && trial.contains("-b_ref_mode middle"), "{trial}");
        assert!(trial.ends_with("-cq 27 -maxrate 500k -bufsize 1000k -g 30 -f null -"), "{trial}");
        let av1 = joined(trial_args(&Hardware::Qsv, Codec::Av1));
        assert!(av1.contains("-c:v av1_qsv") && !av1.contains("-profile:v"), "{av1}");
    }

    #[test]
    fn jobs_side_by_side_share_the_sessions() {
        let share = |gpu_sessions, jobs| EncodeSettings { gpu_sessions, jobs, ..Default::default() }.sessions_per_job();
        assert_eq!((share(8, 1), share(8, 2), share(8, 3)), (8, 4, 2));
        assert_eq!((share(1, 2), share(3, 0)), (1, 3), "always one, and never a division by zero");
    }

    #[test]
    fn passes_share_a_stage() {
        assert!(pass_stage(None, 0, 2).is_none());
    }

    /// A stand-in for ffmpeg: a shell script that plays a hardware encoder.
    /// `body` decides, from the arguments in `"$*"`, how a run ends.
    #[cfg(unix)]
    fn fake_ffmpeg(dir: &Path, body: &str, encoder: VideoEncoder) -> Ffmpeg {
        use std::os::unix::fs::PermissionsExt as _;
        let path = dir.join("ffmpeg");
        let script = format!(
            "#!/bin/sh\ncase \"$*\" in\n  *-encoders*) echo ' V....D h264_nvenc           NVIDIA NVENC H.264 encoder (codec h264)'; exit 0;;\n  *-filters*) exit 0;;\nesac\necho \"$*\" >> {log}\n{body}\n",
            log = dir.join("runs.log").display()
        );
        std::fs::write(&path, script).unwrap();
        std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o755)).unwrap();
        // A process another test starts at this moment has the script open, as it was written, until it
        // runs its own program, and until then the script cannot be run ("text file busy").
        let busy = |ran: std::io::Result<_>| ran.is_err_and(|e| e.kind() == std::io::ErrorKind::ExecutableFileBusy);
        while busy(std::process::Command::new(&path).arg("-filters").output()) {
            std::thread::sleep(Duration::from_millis(5));
        }
        let settings = EncodeSettings { encoder, gpu_sessions: 1, ..Default::default() };
        let mut ffmpeg = Ffmpeg::new(path, "ffprobe".into(), 0, settings);
        ffmpeg.encoding.retry_pause = Duration::ZERO;
        ffmpeg.encoding.busy_pause = Duration::ZERO;
        ffmpeg
    }

    #[cfg(unix)]
    fn runs(dir: &Path) -> Vec<String> {
        std::fs::read_to_string(dir.join("runs.log")).unwrap_or_default().lines().map(str::to_owned).collect()
    }

    #[cfg(unix)]
    fn cut() -> Args {
        Args::new().args(["-i", "/in.mp4"])
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn a_failed_gpu_encode_is_tried_again_on_the_gpu_while_the_encoder_works() {
        let dir = tempfile::tempdir().unwrap();
        // The trial (lavfi) always works; the real encode fails once.
        let marker = dir.path().join("failed-once");
        let body = format!(
            "case \"$*\" in *lavfi*) exit 0;; esac\nif [ ! -e {m} ]; then touch {m}; echo 'Error while filtering' >&2; exit 1; fi\nexit 0",
            m = marker.display()
        );
        let ffmpeg = fake_ffmpeg(dir.path(), &body, VideoEncoder::Auto);
        assert_eq!(ffmpeg.video_encoders().await.h264.as_ref().map(Hardware::label), Some("nvenc"));
        ffmpeg.encode_cut(cut(), "", Path::new("/out.mp4"), Duration::from_secs(5)).await.unwrap();
        let encodes: Vec<String> = runs(dir.path()).into_iter().filter(|run| run.contains("/in.mp4")).collect();
        assert_eq!(encodes.len(), 2, "{encodes:?}");
        assert!(encodes.iter().all(|run| run.contains("h264_nvenc")), "never the CPU: {encodes:?}");
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn a_full_card_is_waited_for_and_a_dead_encoder_moves_the_process_to_the_cpu() {
        // At the session limit: the encode waits and goes to the GPU again.
        let dir = tempfile::tempdir().unwrap();
        let marker = dir.path().join("full-once");
        let body = format!(
            "case \"$*\" in *lavfi*) exit 0;; esac\nif [ ! -e {m} ]; then touch {m}; echo 'OpenEncodeSessionEx failed: out of memory (10)' >&2; exit 1; fi\nexit 0",
            m = marker.display()
        );
        let ffmpeg = fake_ffmpeg(dir.path(), &body, VideoEncoder::Auto);
        ffmpeg.encode_cut(cut(), "", Path::new("/out.mp4"), Duration::from_secs(5)).await.unwrap();
        let all = runs(dir.path());
        assert_eq!(
            all.iter().filter(|run| run.contains("/in.mp4") && run.contains("h264_nvenc")).count(),
            2,
            "{all:?}"
        );
        assert!(!all.iter().any(|run| run.contains("libx264")), "{all:?}");
        // No trial was needed to read that error (one at the start, per NVENC variant tried).
        assert_eq!(all.iter().filter(|run| run.contains("lavfi")).count(), 1, "{all:?}");

        // The encoder dies after the start: the trial fails too, libx264 takes over for good.
        let dir = tempfile::tempdir().unwrap();
        let alive = dir.path().join("alive");
        std::fs::write(&alive, "").unwrap();
        let body = format!(
            "case \"$*\" in *libx264*) exit 0;; esac\nif [ -e {a} ]; then case \"$*\" in *lavfi*) exit 0;; esac; rm {a}; fi\necho 'Cannot load libnvidia-encode.so.1' >&2; exit 1",
            a = alive.display()
        );
        let ffmpeg = fake_ffmpeg(dir.path(), &body, VideoEncoder::Auto);
        ffmpeg.encode_cut(cut(), "", Path::new("/out.mp4"), Duration::from_secs(5)).await.unwrap();
        ffmpeg.encode_cut(cut(), "", Path::new("/out2.mp4"), Duration::from_secs(5)).await.unwrap();
        let encodes: Vec<String> = runs(dir.path()).into_iter().filter(|run| run.contains("/in.mp4")).collect();
        assert_eq!(encodes.len(), 3, "{encodes:?}");
        assert!(encodes[0].contains("h264_nvenc") && encodes[1].contains("libx264") && encodes[2].contains("libx264"));
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn a_ladder_the_gpu_dies_on_starts_over_with_the_cpus_own() {
        let dir = tempfile::tempdir().unwrap();
        let alive = dir.path().join("alive");
        std::fs::write(&alive, "").unwrap();
        let body = format!(
            "case \"$*\" in *libx264*) exit 0;; esac\nif [ -e {a} ]; then case \"$*\" in *lavfi*) exit 0;; esac; rm {a}; fi\necho 'Cannot load libnvidia-encode.so.1' >&2; exit 1",
            a = alive.display()
        );
        let ffmpeg = fake_ffmpeg(dir.path(), &body, VideoEncoder::Auto);
        let video = video(false);
        let source =
            Source { path: Path::new("/in.mp4"), video: &video, audio: None, tonemap: false, look: "", limit: None };
        let rungs = |on_gpu| ladder(3840, 2160, 30.0, up_to(if on_gpu { 2160 } else { 1080 }));
        let hls = dir.path().join("hls");
        let made = ffmpeg.encode_ladder(&source, Codec::H264, rungs, &hls, None, Duration::from_secs(5)).await.unwrap();
        assert_eq!(made, rungs(false), "what is measured and published is what the CPU made");
        let encodes: Vec<String> = runs(dir.path()).into_iter().filter(|run| run.contains("/in.mp4")).collect();
        assert!(encodes[0].contains("h264_nvenc") && encodes[0].contains("name:2160p"), "{encodes:?}");
        assert!(encodes[1].contains("libx264") && !encodes[1].contains("2160p"), "{encodes:?}");
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn the_cpu_setting_never_asks_for_hardware() {
        let dir = tempfile::tempdir().unwrap();
        let forced = fake_ffmpeg(dir.path(), "exit 0", VideoEncoder::Cpu);
        assert_eq!(forced.video_encoders().await, &VideoEncoders::default());
        forced.encode_cut(cut(), "", Path::new("/out.mp4"), Duration::from_secs(5)).await.unwrap();
        let all = runs(dir.path());
        assert!(all.len() == 1 && all[0].contains("libx264"), "no trial, one software encode: {all:?}");
    }
}
