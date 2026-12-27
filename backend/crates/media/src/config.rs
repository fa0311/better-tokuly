//! Media-specific settings.
use std::{path::PathBuf, time::Duration};

use clap::{Args, ValueEnum};

const MB: i64 = 1024 * 1024;

/// S3 refuses multipart parts smaller than this (except the last one).
pub const MIN_PART_BYTES: i64 = 5 * MB;
/// S3 refuses uploads with more parts than this.
pub const MAX_PARTS: i64 = 10_000;

#[derive(Debug, Clone, Args)]
pub struct MediaConfig {
    // ── upload limits (megabytes) ──
    /// Largest profile-style image: avatars, banners, channel and community art, thumbnails, stamps.
    #[arg(long, env = "TOKULY_MEDIA_MAX_AVATAR_MB", default_value_t = 10)]
    pub max_avatar_mb: i64,
    /// Largest photo in chats, notes, stories, places and day memos.
    #[arg(long, env = "TOKULY_MEDIA_MAX_IMAGE_MB", default_value_t = 50)]
    pub max_image_mb: i64,
    /// Largest picture in a comment.
    #[arg(long, env = "TOKULY_MEDIA_MAX_COMMENT_IMAGE_MB", default_value_t = 10)]
    pub max_comment_image_mb: i64,
    /// Largest custom emoji picture the media domain takes. The emoji domain
    /// accepts less (`TOKULY_EMOJI_MAX_IMAGE_KB`); keep this one above it.
    #[arg(long, env = "TOKULY_MEDIA_MAX_EMOJI_MB", default_value_t = 2)]
    pub max_emoji_mb: i64,
    /// Largest short clip: chat and note videos, stories, avatar videos. A minute
    /// of 4K from a phone is about 400 MB.
    #[arg(long, env = "TOKULY_MEDIA_MAX_CLIP_MB", default_value_t = 1024)]
    pub max_clip_mb: i64,
    /// Largest long-form video upload.
    #[arg(long, env = "TOKULY_MEDIA_MAX_VIDEO_MB", default_value_t = 20 * 1024)]
    pub max_video_mb: i64,
    /// Largest short (vertical video) upload.
    #[arg(long, env = "TOKULY_MEDIA_MAX_SHORT_MB", default_value_t = 2048)]
    pub max_short_mb: i64,
    /// Largest voice message.
    #[arg(long, env = "TOKULY_MEDIA_MAX_AUDIO_MB", default_value_t = 25)]
    pub max_audio_mb: i64,
    /// Largest file attachment in chats.
    #[arg(long, env = "TOKULY_MEDIA_MAX_FILE_MB", default_value_t = 100)]
    pub max_file_mb: i64,
    /// Largest encrypted file in secret talks, of any kind: as large as a video of an ordinary chat.
    /// A device has room for it on its disk two or three times while it is sent or opened.
    #[arg(long, env = "TOKULY_MEDIA_MAX_SECRET_FILE_MB", default_value_t = 1024)]
    pub max_secret_file_mb: i64,
    /// Largest location history to import (a Takeout ZIP, a Timeline JSON
    /// or a GPX file; geo reads it once and deletes it).
    #[arg(long, env = "TOKULY_MEDIA_MAX_LOCATION_IMPORT_MB", default_value_t = 512)]
    pub max_location_import_mb: i64,

    // ── uploads ──
    /// Files up to this size are uploaded with one PUT; larger ones in parts.
    #[arg(long, env = "TOKULY_MEDIA_MULTIPART_THRESHOLD_MB", default_value_t = 16)]
    pub multipart_threshold_mb: i64,
    /// Preferred part size of multipart uploads (grows for very large files
    /// so the part count stays within the store's limit).
    #[arg(long, env = "TOKULY_MEDIA_PART_SIZE_MB", default_value_t = 16)]
    pub part_size_mb: i64,
    /// Hours an unfinished upload is kept before the janitor discards it.
    #[arg(long, env = "TOKULY_MEDIA_UPLOAD_TTL_HOURS", default_value_t = 24)]
    pub upload_ttl_hours: i64,
    /// Hours a finished upload may stay unused (no holder) before the janitor
    /// deletes it. 0 keeps unused uploads forever.
    #[arg(long, env = "TOKULY_MEDIA_UNATTACHED_TTL_HOURS", default_value_t = 48)]
    pub unattached_ttl_hours: i64,
    /// Gigabytes one account may have in uploads that nothing uses yet
    /// (unfinished, processing, or finished but not attached anywhere).
    /// Bounds the storage one account can claim without publishing anything.
    #[arg(long, env = "TOKULY_MEDIA_MAX_UNUSED_GB", default_value_t = 200)]
    pub max_unused_gb: i64,
    /// Gigabytes one account may upload in any 24 hours, used or not. Leaves
    /// room for one long-form video at its largest (`TOKULY_MEDIA_MAX_VIDEO_MB`).
    #[arg(long, env = "TOKULY_MEDIA_DAILY_UPLOAD_GB", default_value_t = 100)]
    pub daily_upload_gb: i64,

    // ── processing ──
    /// Longest edge of the largest rendition of a photo (chats, notes,
    /// stories, moments, places, day memos), in pixels, up to 4096. Avatars,
    /// banners and thumbnails stop at 2048.
    #[arg(long, env = "TOKULY_MEDIA_MAX_PHOTO_EDGE", default_value_t = 3072)]
    pub max_photo_edge: u32,
    /// WebP quality (0 to 100) of pictures larger than thumbnails.
    #[arg(long, env = "TOKULY_MEDIA_PHOTO_QUALITY", default_value_t = 88)]
    pub photo_quality: u8,
    /// Images, animations and voice messages processed in parallel per `tokuly media` process.
    #[arg(long, env = "TOKULY_MEDIA_IMAGE_CONCURRENCY", default_value_t = 4)]
    pub image_concurrency: usize,
    /// Videos transcoded in parallel per `tokuly media` process. They share
    /// the GPU's encode sessions evenly.
    #[arg(long, env = "TOKULY_MEDIA_VIDEO_CONCURRENCY", default_value_t = 2)]
    pub video_concurrency: usize,
    /// How many of the videos transcoded at once, across all processes, may be
    /// long-form ones (uploads to a channel, live archives), which can take
    /// hours. Below the concurrency, a story or a chat video never waits
    /// behind one.
    #[arg(long, env = "TOKULY_MEDIA_LONG_TRANSCODES", default_value_t = 1)]
    pub long_transcodes: i64,
    /// Threads each ffmpeg process may use; 0 lets ffmpeg decide (all cores).
    #[arg(long, env = "TOKULY_MEDIA_FFMPEG_THREADS", default_value_t = 0)]
    pub ffmpeg_threads: u32,
    /// What encodes video: `auto` uses the GPU when a hardware encoder is
    /// listed by ffmpeg and a trial encode proves it usable (NVENC first,
    /// then Quick Sync, then VAAPI) and libx264 otherwise; `cpu` forces
    /// libx264 (and libsvtav1 for AV1).
    #[arg(long, env = "TOKULY_MEDIA_VIDEO_ENCODER", value_enum, default_value_t = VideoEncoder::Auto)]
    pub video_encoder: VideoEncoder,
    /// Encode sessions open on the GPU at a time, each rung of a ladder
    /// being one: further encodes wait their turn. Consumer NVIDIA drivers
    /// refuse more than 8 in all (5 before 2024, 3 before 2023); lower it
    /// when other programs encode on the same card.
    #[arg(long, env = "TOKULY_MEDIA_GPU_ENCODE_SESSIONS", default_value_t = 8)]
    pub gpu_encode_sessions: usize,
    /// The render node VAAPI encodes on (Intel and AMD).
    #[arg(long, env = "TOKULY_MEDIA_VAAPI_DEVICE", default_value = "/dev/dri/renderD128")]
    pub vaapi_device: PathBuf,
    /// Best quality of stories, shorts and the videos of notes, chats and
    /// moments: the short side of the picture, in pixels. Nothing is enlarged.
    #[arg(long, env = "TOKULY_MEDIA_MAX_CLIP_RESOLUTION", default_value_t = 1080)]
    pub max_clip_resolution: u32,
    /// Best quality of long-form videos and live archives, likewise: 2160 is 4K.
    #[arg(long, env = "TOKULY_MEDIA_MAX_VIDEO_RESOLUTION", default_value_t = 2160)]
    pub max_video_resolution: u32,
    /// The same where the CPU encodes, which takes twice the time and memory
    /// of 1080p for 1440p, and four times the time for 2160p.
    #[arg(long, env = "TOKULY_MEDIA_MAX_CPU_VIDEO_RESOLUTION", default_value_t = 1080)]
    pub max_cpu_video_resolution: u32,
    /// Picture quality of videos, on x264's CRF scale (hardware encoders get
    /// the setting that matches): lower is better and larger, by about an
    /// eighth in size a step.
    #[arg(long, env = "TOKULY_MEDIA_VIDEO_CRF", default_value_t = 22)]
    pub video_crf: u32,
    /// Most kilobits a second a 1080p rendition takes, however much moves in
    /// it; the other sizes follow from it (2.8 times as much at 2160p, half at
    /// 720p), and 60 frames a second get 40% more.
    #[arg(long, env = "TOKULY_MEDIA_VIDEO_MAX_KBPS", default_value_t = 10_000)]
    pub video_max_kbps: u32,
    /// x264 speed/quality preset for the HLS ladder, when the CPU encodes.
    #[arg(long, env = "TOKULY_MEDIA_X264_PRESET", default_value = "medium")]
    pub x264_preset: String,
    /// Gives large videos an AV1 ladder beside the H.264 one, for the players
    /// that take it: the same picture in about 60% of the bytes. It is made
    /// once the video plays and when no upload waits, on the card if that
    /// encodes AV1 and by libsvtav1 otherwise.
    #[arg(long, env = "TOKULY_MEDIA_AV1", default_value_t = true, action = clap::ArgAction::Set)]
    pub av1: bool,
    /// The videos `TOKULY_MEDIA_AV1` is about: those whose best rendition has a
    /// short side above this many pixels. 0 is every video.
    #[arg(long, env = "TOKULY_MEDIA_AV1_ABOVE", default_value_t = 1080)]
    pub av1_above: u32,
    /// Longest long-form video (`ASSET_PURPOSE_VIDEO`) accepted, in hours.
    /// The other purposes have fixed limits (`recipe::max_duration_seconds`).
    #[arg(long, env = "TOKULY_MEDIA_MAX_VIDEO_HOURS", default_value_t = 3)]
    pub max_video_hours: i64,
    /// Videos of one account transcoded at the same time, across all
    /// processes. Jobs of an account at the limit wait, and the others' go
    /// first (see `lifecycle::claim_next_transcode`).
    #[arg(long, env = "TOKULY_MEDIA_TRANSCODES_PER_ACCOUNT", default_value_t = 2)]
    pub transcodes_per_account: i64,
    /// Minutes of video one account may have transcoded in any 24 hours, on
    /// top of the daily byte budget. A minute encoded up to 2160p counts as
    /// four (one up to 1440p as almost two), as it costs that much time and
    /// storage; a video that no longer fits at that size is encoded up to
    /// 1080p. 0 switches the budget off.
    #[arg(long, env = "TOKULY_MEDIA_DAILY_TRANSCODE_MINUTES", default_value_t = 720)]
    pub daily_transcode_minutes: i64,
    /// The ffmpeg executable.
    #[arg(long, env = "TOKULY_MEDIA_FFMPEG_PATH", default_value = "ffmpeg")]
    pub ffmpeg_path: PathBuf,
    /// The ffprobe executable.
    #[arg(long, env = "TOKULY_MEDIA_FFPROBE_PATH", default_value = "ffprobe")]
    pub ffprobe_path: PathBuf,
    /// Scratch directory for transcodes; needs room for the largest upload
    /// plus its renditions. Defaults to the system temp directory.
    #[arg(long, env = "TOKULY_MEDIA_WORK_DIR")]
    pub work_dir: Option<PathBuf>,

    // ── the cut-out ("背景を消す") ──
    /// Where the segmentation model runs: `gpu` through CUDA, `cpu` (slow:
    /// tens of seconds a photo, and 12.5 GB of memory), or `off`. Where it cannot run,
    /// the editors cut by colour instead.
    #[arg(long, env = "TOKULY_MEDIA_CUTOUT_DEVICE", value_enum, default_value_t = CutoutDevice::Gpu)]
    pub cutout_device: CutoutDevice,
    /// The ONNX Runtime library the cut-out loads (its GPU build has the CUDA provider).
    #[arg(long, env = "TOKULY_MEDIA_CUTOUT_ONNXRUNTIME", default_value = "libonnxruntime.so")]
    pub cutout_onnxruntime: PathBuf,
    /// Where the cut-out's model weights are kept once fetched.
    #[arg(long, env = "TOKULY_MEDIA_CUTOUT_MODELS", default_value = "models/cutout")]
    pub cutout_models: PathBuf,
    /// The most GPU memory the cut-out's model takes, in MiB, beside the 250 MB
    /// of the CUDA context: it takes all of it during a cut-out and keeps
    /// 530 MB between two. The model does not run in less than 3488; 0 sets
    /// no limit, and a cut-out then takes up to 4.1 GB.
    #[arg(long, env = "TOKULY_MEDIA_CUTOUT_GPU_MEMORY_MIB", default_value_t = 3584)]
    pub cutout_gpu_memory_mib: u32,

    // ── screening of uploads ──
    /// Where the model that screens pictures and video frames runs: `auto`
    /// (the GPU through CUDA where it can, the CPU otherwise), `gpu`, `cpu`,
    /// or `off`. `off` switches screening off as a whole: uploads are neither
    /// compared with the list of known hashes nor scored.
    #[arg(long, env = "TOKULY_MEDIA_SCREENING_DEVICE", value_enum, default_value_t = ScreeningDevice::Auto)]
    pub screening_device: ScreeningDevice,
    /// The ONNX Runtime library screening loads (its GPU build has the CUDA provider).
    #[arg(long, env = "TOKULY_MEDIA_SCREENING_ONNXRUNTIME", default_value = "libonnxruntime.so")]
    pub screening_onnxruntime: PathBuf,
    /// Where the screening model's weights are kept once fetched.
    #[arg(long, env = "TOKULY_MEDIA_SCREENING_MODELS", default_value = "models/screening")]
    pub screening_models: PathBuf,
    /// From this score on (0 to 1), a sexual picture others may come across opens a moderation case.
    #[arg(long, env = "TOKULY_MEDIA_SCREENING_SEXUAL_REVIEW", default_value_t = 0.8)]
    pub screening_sexual_review: f32,
    /// From this score on, it is also withheld until a moderator decides. Above 1 withholds nothing.
    #[arg(long, env = "TOKULY_MEDIA_SCREENING_SEXUAL_HOLD", default_value_t = 0.9)]
    pub screening_sexual_hold: f32,
    /// From this score on (0 to 1), a violent picture others may come across opens a moderation case.
    #[arg(long, env = "TOKULY_MEDIA_SCREENING_VIOLENCE_REVIEW", default_value_t = 0.6)]
    pub screening_violence_review: f32,
    /// From this score on, it is also withheld until a moderator decides. Above 1 withholds nothing.
    #[arg(long, env = "TOKULY_MEDIA_SCREENING_VIOLENCE_HOLD", default_value_t = 0.9)]
    pub screening_violence_hold: f32,

    /// Lets the link preview fetcher reach loopback addresses on any port.
    /// Exists for integration tests only, so it is not a flag or variable.
    #[arg(skip)]
    pub link_preview_allow_loopback: bool,
}

/// What encodes video.
#[derive(Debug, Clone, Copy, PartialEq, Eq, ValueEnum)]
pub enum VideoEncoder {
    /// A hardware encoder when one is usable, the CPU otherwise.
    Auto,
    /// The CPU, whatever the machine has.
    Cpu,
}

/// Where the cut-out runs.
#[derive(Debug, Clone, Copy, PartialEq, Eq, ValueEnum)]
pub enum CutoutDevice {
    /// The GPU, through CUDA: about a second a photo. Without one, the
    /// cut-out is unavailable and the editors fall back to their own tools.
    Gpu,
    /// The CPU, for a server without a GPU that can spare it: the lighter
    /// model, still tens of seconds a photo and 12.5 GB of memory.
    Cpu,
    Off,
}

/// Where the screening model runs.
#[derive(Debug, Clone, Copy, PartialEq, Eq, ValueEnum)]
pub enum ScreeningDevice {
    /// The GPU where CUDA runs, the CPU otherwise.
    Auto,
    Gpu,
    Cpu,
    /// Uploads are not screened.
    Off,
}

impl Default for MediaConfig {
    fn default() -> Self {
        Self {
            max_avatar_mb: 10,
            max_image_mb: 50,
            max_comment_image_mb: 10,
            max_emoji_mb: 2,
            max_clip_mb: 1024,
            max_video_mb: 20 * 1024,
            max_short_mb: 2048,
            max_audio_mb: 25,
            max_file_mb: 100,
            max_secret_file_mb: 1024,
            max_location_import_mb: 512,
            multipart_threshold_mb: 16,
            part_size_mb: 16,
            upload_ttl_hours: 24,
            unattached_ttl_hours: 48,
            max_unused_gb: 200,
            daily_upload_gb: 100,
            image_concurrency: 4,
            max_photo_edge: 3072,
            photo_quality: 88,
            video_concurrency: 2,
            long_transcodes: 1,
            ffmpeg_threads: 0,
            // Not the command line's `auto`: tests and tools encode the same on every machine.
            video_encoder: VideoEncoder::Cpu,
            gpu_encode_sessions: 8,
            vaapi_device: PathBuf::from("/dev/dri/renderD128"),
            max_clip_resolution: 1080,
            max_video_resolution: 2160,
            max_cpu_video_resolution: 1080,
            video_crf: 22,
            video_max_kbps: 10_000,
            x264_preset: "medium".to_owned(),
            av1: true,
            av1_above: 1080,
            max_video_hours: 3,
            transcodes_per_account: 2,
            daily_transcode_minutes: 720,
            ffmpeg_path: PathBuf::from("ffmpeg"),
            ffprobe_path: PathBuf::from("ffprobe"),
            work_dir: None,
            // Not the command line's `gpu`: tests and tools never load the model.
            cutout_device: CutoutDevice::Off,
            cutout_onnxruntime: PathBuf::from("libonnxruntime.so"),
            cutout_models: PathBuf::from("models/cutout"),
            cutout_gpu_memory_mib: 3584,
            // Not the command line's `auto`: tests that screen say so and bring their classifier.
            screening_device: ScreeningDevice::Off,
            screening_onnxruntime: PathBuf::from("libonnxruntime.so"),
            screening_models: PathBuf::from("models/screening"),
            screening_sexual_review: 0.8,
            screening_sexual_hold: 0.9,
            screening_violence_review: 0.6,
            screening_violence_hold: 0.9,
            link_preview_allow_loopback: false,
        }
    }
}

impl MediaConfig {
    pub fn validate(&self) -> anyhow::Result<()> {
        anyhow::ensure!(
            self.part_size_mb * MB >= MIN_PART_BYTES,
            "TOKULY_MEDIA_PART_SIZE_MB must be at least 5 (the object store rejects smaller parts)"
        );
        anyhow::ensure!(self.multipart_threshold_mb >= 1, "TOKULY_MEDIA_MULTIPART_THRESHOLD_MB must be at least 1");
        anyhow::ensure!(self.upload_ttl_hours >= 1, "TOKULY_MEDIA_UPLOAD_TTL_HOURS must be at least 1");
        anyhow::ensure!(self.gpu_encode_sessions >= 1, "TOKULY_MEDIA_GPU_ENCODE_SESSIONS must be at least 1");
        for (name, side) in [
            ("MAX_CLIP_RESOLUTION", self.max_clip_resolution),
            ("MAX_VIDEO_RESOLUTION", self.max_video_resolution),
            ("MAX_CPU_VIDEO_RESOLUTION", self.max_cpu_video_resolution),
        ] {
            anyhow::ensure!((240..=2160).contains(&side), "TOKULY_MEDIA_{name} must be between 240 and 2160");
        }
        anyhow::ensure!((10..=40).contains(&self.video_crf), "TOKULY_MEDIA_VIDEO_CRF must be between 10 and 40");
        anyhow::ensure!(
            (500..=100_000).contains(&self.video_max_kbps),
            "TOKULY_MEDIA_VIDEO_MAX_KBPS must be between 500 and 100000"
        );
        anyhow::ensure!(
            (512..=crate::process::image::LARGEST_EDGE).contains(&self.max_photo_edge),
            "TOKULY_MEDIA_MAX_PHOTO_EDGE must be between 512 and 4096"
        );
        anyhow::ensure!(
            (1..=100).contains(&self.photo_quality),
            "TOKULY_MEDIA_PHOTO_QUALITY must be between 1 and 100"
        );
        anyhow::ensure!(self.long_transcodes >= 1, "TOKULY_MEDIA_LONG_TRANSCODES must be at least 1");
        anyhow::ensure!(self.max_video_hours >= 1, "TOKULY_MEDIA_MAX_VIDEO_HOURS must be at least 1");
        anyhow::ensure!(self.transcodes_per_account >= 1, "TOKULY_MEDIA_TRANSCODES_PER_ACCOUNT must be at least 1");
        anyhow::ensure!(
            self.daily_transcode_minutes >= 0,
            "TOKULY_MEDIA_DAILY_TRANSCODE_MINUTES cannot be negative (0 disables the budget)"
        );
        anyhow::ensure!(
            self.unattached_ttl_hours >= 0,
            "TOKULY_MEDIA_UNATTACHED_TTL_HOURS cannot be negative (0 disables collection)"
        );
        for (review, hold, category) in [
            (self.screening_sexual_review, self.screening_sexual_hold, "SEXUAL"),
            (self.screening_violence_review, self.screening_violence_hold, "VIOLENCE"),
        ] {
            // Nothing found scores near 0: a threshold of 0 would make every upload a case.
            anyhow::ensure!(
                review > 0.0 && review <= hold,
                "TOKULY_MEDIA_SCREENING_{category}_REVIEW must be above 0 and not above TOKULY_MEDIA_SCREENING_{category}_HOLD"
            );
        }
        Ok(())
    }

    /// Whether uploads are screened.
    pub fn screening_on(&self) -> bool {
        self.screening_device != ScreeningDevice::Off
    }

    /// What the encoding module needs of these settings.
    pub fn encode_settings(&self) -> crate::process::encode::EncodeSettings {
        crate::process::encode::EncodeSettings {
            encoder: self.video_encoder,
            gpu_sessions: self.gpu_encode_sessions,
            jobs: self.video_concurrency,
            vaapi_device: self.vaapi_device.to_string_lossy().into_owned(),
            x264_preset: self.x264_preset.clone(),
        }
    }

    pub fn multipart_threshold_bytes(&self) -> i64 {
        self.multipart_threshold_mb * MB
    }

    /// Bytes one account may have in uploads nothing uses yet.
    pub fn max_unused_bytes(&self) -> i64 {
        self.max_unused_gb.max(0).saturating_mul(1024 * MB)
    }

    /// Bytes one account may upload in any 24 hours.
    pub fn daily_upload_bytes(&self) -> i64 {
        self.daily_upload_gb.max(0).saturating_mul(1024 * MB)
    }

    pub fn upload_ttl(&self) -> Duration {
        Duration::from_secs(self.upload_ttl_hours.max(1) as u64 * 3600)
    }

    /// How long a READY asset may go without a holder; `None` when unused
    /// uploads are never collected.
    pub fn unattached_ttl(&self) -> Option<Duration> {
        (self.unattached_ttl_hours > 0).then(|| Duration::from_secs(self.unattached_ttl_hours as u64 * 3600))
    }

    /// Seconds of video one account may have transcoded in any 24 hours;
    /// `None` when there is no such budget.
    pub fn daily_transcode_seconds(&self) -> Option<f64> {
        (self.daily_transcode_minutes > 0).then_some(self.daily_transcode_minutes as f64 * 60.0)
    }

    /// Part size and part count for a multipart upload of `size_bytes`.
    pub fn part_layout(&self, size_bytes: i64) -> (i64, i32) {
        let preferred = (self.part_size_mb * MB).max(MIN_PART_BYTES);
        // Very large files need bigger parts to stay under the part limit.
        let needed = div_ceil(size_bytes, MAX_PARTS);
        let part_size = preferred.max(div_ceil(needed, MB) * MB);
        (part_size, div_ceil(size_bytes, part_size) as i32)
    }
}

/// `a / b` rounded up, for positive numbers.
fn div_ceil(a: i64, b: i64) -> i64 {
    (a + b - 1) / b
}

pub const fn megabytes(mb: i64) -> i64 {
    mb * MB
}

impl MediaConfig {
    /// The settings the staff console (「サーバー設定」) may change, by
    /// `tokuly.toml` key. Everything else is set in tokuly.toml or the
    /// environment only: addresses, credentials, egress guards, paths,
    /// money and privacy floors never belong here (backend/README.md,
    /// "Declaring a setting").
    pub const CONSOLE_EDITABLE: &'static [&'static str] = &[
        "max_avatar_mb",
        "max_image_mb",
        "max_comment_image_mb",
        "max_emoji_mb",
        "max_clip_mb",
        "max_video_mb",
        "max_short_mb",
        "max_audio_mb",
        "max_file_mb",
        "max_secret_file_mb",
        "max_location_import_mb",
        "multipart_threshold_mb",
        "part_size_mb",
        "upload_ttl_hours",
        "unattached_ttl_hours",
        "max_unused_gb",
        "daily_upload_gb",
        "image_concurrency",
        "video_concurrency",
        "ffmpeg_threads",
        "long_transcodes",
        "max_photo_edge",
        "photo_quality",
        "max_clip_resolution",
        "max_video_resolution",
        "max_cpu_video_resolution",
        "video_crf",
        "video_max_kbps",
        "x264_preset",
        "av1",
        "av1_above",
        "max_video_hours",
        "transcodes_per_account",
        "daily_transcode_minutes",
        "screening_sexual_review",
        "screening_sexual_hold",
        "screening_violence_review",
        "screening_violence_hold",
    ];
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn part_layout_covers_the_file_within_store_limits() {
        let cfg = MediaConfig::default();
        assert_eq!(cfg.part_layout(megabytes(40)), (megabytes(16), 3));
        assert_eq!(cfg.part_layout(megabytes(16) + 1), (megabytes(16), 2));
        // 400 GB would need 25 600 parts of 16 MB: the part size grows instead.
        let (part_size, parts) = cfg.part_layout(megabytes(400 * 1024));
        assert!(i64::from(parts) <= MAX_PARTS && part_size * i64::from(parts) >= megabytes(400 * 1024));
        assert_eq!(part_size % MB, 0);
    }

    #[test]
    fn defaults_match_the_command_line_defaults() {
        #[derive(clap::Parser)]
        struct Cli {
            #[command(flatten)]
            media: MediaConfig,
        }
        // Whatever the shell sets (`tools/dev/infra.sh env`) is not a default.
        let command =
            <Cli as clap::CommandFactory>::command().mut_args(|arg| arg.env(clap::builder::Resettable::Reset));
        let parsed =
            <Cli as clap::FromArgMatches>::from_arg_matches(&command.get_matches_from(["test"])).unwrap().media;
        // The differences: a server cuts out, screens and encodes with what the machine has unless
        // told otherwise; tests never load a model and encode the same on every machine.
        let expected = MediaConfig {
            cutout_device: CutoutDevice::Gpu,
            screening_device: ScreeningDevice::Auto,
            video_encoder: VideoEncoder::Auto,
            ..MediaConfig::default()
        };
        assert_eq!(format!("{parsed:?}"), format!("{expected:?}"));
        parsed.validate().unwrap();
    }
}
