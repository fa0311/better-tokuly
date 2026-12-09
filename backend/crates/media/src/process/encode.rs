//! Encoding video: the one place that decides what a video is encoded
//! with and how.
//!
//! Every video the server encodes goes through here: the H.264 ladder and
//! the AV1 rendition of an upload ([`super::video`]) and the re-encoded cut
//! of a live clip (`tokuly_live::clips`). The encoder, its arguments and
//! what happens when an encode fails are decided in this module only; no
//! other module or crate names a video encoder
//! (`tools/ci/domain-boundaries.py` checks it).
use std::{path::Path, time::Duration};

use tokuly_core::prelude::AppResult;

use super::{
    ProcessError, ProcessResult,
    ffmpeg::{Args, AudioStream, Ffmpeg, Stage, VideoStream},
    ladder::{Rung, SEGMENT_SECONDS},
};

const AUDIO_BITRATE_KBPS: u32 = 128;
/// Audio of a live clip's cut: the processed short is encoded from it again.
const CUT_AUDIO_BITRATE_KBPS: u32 = 160;
/// Directory of the audio rendition below `hls/`.
pub(crate) const AUDIO_DIR: &str = "audio";

/// The upload as far as the encoder is concerned.
pub(crate) struct Source<'a> {
    pub path: &'a Path,
    pub video: &'a VideoStream,
    pub audio: Option<&'a AudioStream>,
    /// Convert HDR to SDR (the renditions are 8-bit BT.709).
    pub tonemap: bool,
    /// Seconds of the file to read at most (`recipe::read_limit_seconds`).
    pub limit: Option<f64>,
}

impl Source<'_> {
    /// Filters every decoded frame passes through before scaling, each
    /// followed by a comma (empty when none apply). Rotation needs no
    /// filter: ffmpeg applies the display matrix on its own.
    fn frame_filters(&self) -> String {
        let mut filters = String::new();
        if self.video.interlaced {
            filters.push_str("yadif,");
        }
        if self.tonemap {
            filters.push_str("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,");
        }
        filters
    }
}

fn rung_filter(rung: &Rung) -> String {
    format!(
        "scale={}:{}:flags=lanczos,setsar=1,fps={},format=yuv420p",
        rung.width,
        rung.height,
        rung.frame_rate.to_arg()
    )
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

/// One ffmpeg invocation that decodes the source once and encodes every
/// H.264 rung plus the audio into `hls_dir/<name>/`.
fn ladder_args(source: &Source<'_>, rungs: &[Rung], preset: &str, threads: &[String], hls_dir: &Path) -> Args {
    // [0:v] → shared frame filters → split → one scaler per rung.
    let mut graph = format!("[0:{}]{}split={}", source.video.index, source.frame_filters(), rungs.len());
    for index in 0..rungs.len() {
        graph.push_str(&format!("[s{index}]"));
    }
    for (index, rung) in rungs.iter().enumerate() {
        graph.push_str(&format!(";[s{index}]{}[v{index}]", rung_filter(rung)));
    }

    let mut args = Args::new().input_up_to(source.path, source.limit).arg("-filter_complex").arg(graph);
    for index in 0..rungs.len() {
        args = args.arg("-map").arg(format!("[v{index}]"));
    }
    if let Some(audio) = source.audio {
        args = args.arg("-map").arg(format!("0:{}", audio.index));
    }

    // Keyframes at every segment boundary, in every rung, and no others the
    // encoder might add at scene cuts: renditions must be switchable.
    args = args
        .args(["-c:v", "libx264", "-preset", preset, "-profile:v", "high", "-sc_threshold", "0", "-force_key_frames"])
        .arg(format!("expr:gte(t,n_forced*{SEGMENT_SECONDS})"));
    let mut stream_map = Vec::new();
    for (index, rung) in rungs.iter().enumerate() {
        let gop = rung.frame_rate.frames_per_segment().to_string();
        args = args
            .arg(format!("-crf:v:{index}"))
            .arg(rung.crf.to_string())
            .arg(format!("-maxrate:v:{index}"))
            .arg(format!("{}k", rung.max_bitrate_kbps))
            .arg(format!("-bufsize:v:{index}"))
            .arg(format!("{}k", rung.max_bitrate_kbps * 2))
            .arg(format!("-g:v:{index}"))
            .arg(&gop)
            .arg(format!("-keyint_min:v:{index}"))
            .arg(&gop);
        stream_map.push(match source.audio {
            Some(_) => format!("v:{index},agroup:aud,name:{}", rung.name),
            None => format!("v:{index},name:{}", rung.name),
        });
    }
    if source.audio.is_some() {
        args =
            args.args(["-c:a", "aac", "-b:a"]).arg(format!("{AUDIO_BITRATE_KBPS}k")).args(["-ac", "2", "-ar", "48000"]);
        stream_map.push(format!("a:0,agroup:aud,name:{AUDIO_DIR},default:yes"));
    }
    args = args
        .args(threads)
        .strip_metadata()
        .args(["-max_muxing_queue_size", "4096", "-var_stream_map"])
        .arg(stream_map.join(" "));
    hls_output(args, &hls_dir.join("%v").join("seg_%05d.m4s"), &hls_dir.join("%v").join("index.m3u8"))
}

/// The AV1 rendition of one rung (video only; it shares the AAC audio).
fn av1_args(source: &Source<'_>, rung: &Rung, threads: u32, out_dir: &Path) -> Args {
    let gop = rung.frame_rate.frames_per_segment();
    let mut params = format!("keyint={gop}:scd=0");
    if threads > 0 {
        params.push_str(&format!(":lp={threads}"));
    }
    let args = Args::new()
        .input_up_to(source.path, source.limit)
        .arg("-map")
        .arg(format!("0:{}", source.video.index))
        .args(["-an", "-vf"])
        .arg(format!("{}{}", source.frame_filters(), rung_filter(rung)))
        .args(["-c:v", "libsvtav1", "-preset", "8", "-crf", "32", "-g"])
        .arg(gop.to_string())
        .arg("-svtav1-params")
        .arg(params)
        .strip_metadata();
    hls_output(args, &out_dir.join("seg_%05d.m4s"), &out_dir.join("index.m3u8"))
}

/// A span cut out of a recording or a video, re-encoded as an MP4 that
/// starts on a keyframe. `input` is everything up to the output: where to
/// seek, what to read and for how long. Near-lossless: the result is an
/// upload of its own and goes through the ladder afterwards.
fn cut_args(input: Args, out: &Path) -> Args {
    input
        .args(["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a"])
        .arg(format!("{CUT_AUDIO_BITRATE_KBPS}k"))
        .args(["-movflags", "+faststart"])
        .arg(out)
}

impl Ffmpeg {
    /// Encodes every H.264 rung of `source`, and its audio, into
    /// `hls_dir/<name>/`.
    pub(crate) async fn encode_ladder(
        &self,
        source: &Source<'_>,
        rungs: &[Rung],
        x264_preset: &str,
        hls_dir: &Path,
        stage: Stage<'_>,
        timeout: Duration,
    ) -> ProcessResult<()> {
        let args = ladder_args(source, rungs, x264_preset, &self.thread_args(), hls_dir);
        self.run(args, Some(stage), timeout).await.map(drop)
    }

    /// Encodes the AV1 rendition of one rung into `out_dir`.
    pub(crate) async fn encode_av1(
        &self,
        source: &Source<'_>,
        rung: &Rung,
        out_dir: &Path,
        stage: Stage<'_>,
        timeout: Duration,
    ) -> ProcessResult<()> {
        self.run(av1_args(source, rung, self.threads(), out_dir), Some(stage), timeout).await.map(drop)
    }

    /// Re-encodes a cut (see [`cut_args`] for `input`) into the MP4 `out`.
    pub async fn encode_cut(&self, input: Args, out: &Path, timeout: Duration) -> AppResult<()> {
        self.run(cut_args(input, out), None, timeout).await.map(drop).map_err(ProcessError::into_app_error)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::process::ladder::ladder;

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

    fn rendered(args: Args) -> Vec<String> {
        args.to_strings()
    }

    #[test]
    fn ladder_command_encodes_every_rung_with_aligned_keyframes() {
        let video = video(false);
        let audio = AudioStream { index: 1, codec: "aac".into(), channels: 2 };
        let source =
            Source { path: Path::new("/work/source"), video: &video, audio: Some(&audio), tonemap: false, limit: None };
        let rungs = ladder(1280, 720, 30.0, 1080);
        let args = rendered(ladder_args(&source, &rungs, "veryfast", &[], Path::new("/work/hls")));
        let joined = args.join(" ");
        assert!(joined.contains("-protocol_whitelist file -i /work/source"), "{joined}");
        assert!(
            joined.contains(
                "[0:0]split=4[s0][s1][s2][s3];[s0]scale=1280:720:flags=lanczos,setsar=1,fps=30/1,format=yuv420p[v0];"
            ),
            "{joined}"
        );
        assert!(joined.contains("-force_key_frames expr:gte(t,n_forced*4)"));
        assert!(joined.contains("-g:v:0 120 -keyint_min:v:0 120"));
        assert!(joined.contains("-maxrate:v:1 1500k -bufsize:v:1 3000k"));
        assert!(joined.contains("-map_metadata -1"), "container metadata (GPS position) must not be copied");
        assert!(joined.contains("v:0,agroup:aud,name:720p v:1,agroup:aud,name:480p v:2,agroup:aud,name:360p v:3,agroup:aud,name:240p a:0,agroup:aud,name:audio,default:yes"));
        assert!(
            joined.ends_with("-hls_segment_filename /work/hls/%v/seg_%05d.m4s /work/hls/%v/index.m3u8"),
            "{joined}"
        );
    }

    #[test]
    fn a_purpose_limit_caps_what_the_encoders_read() {
        let video = video(false);
        let source =
            Source { path: Path::new("/work/source"), video: &video, audio: None, tonemap: false, limit: Some(61.0) };
        let rungs = ladder(1280, 720, 30.0, 1080);
        let joined = rendered(ladder_args(&source, &rungs, "veryfast", &[], Path::new("/work/hls"))).join(" ");
        assert!(joined.starts_with("-t 61.000 -protocol_whitelist file -i /work/source"), "{joined}");
        let joined = av1_args(&source, &rungs[0], 0, Path::new("/work/hls/av1")).to_strings().join(" ");
        assert!(joined.contains("-t 61.000 -protocol_whitelist file -i /work/source"), "{joined}");
    }

    #[test]
    fn silent_and_special_sources_change_the_command() {
        let interlaced = video(true);
        let source = Source { path: Path::new("/s"), video: &interlaced, audio: None, tonemap: true, limit: None };
        let joined = rendered(ladder_args(
            &source,
            &ladder(1280, 720, 30.0, 1080)[..1],
            "fast",
            &["-threads".into(), "2".into()],
            Path::new("/h"),
        ))
        .join(" ");
        assert!(joined.contains("[0:0]yadif,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,split=1[s0]"));
        assert!(!joined.contains("-c:a") && !joined.contains("agroup"), "no audio stream to encode: {joined}");
        assert!(joined.contains("-threads 2"));
    }

    #[test]
    fn a_cut_is_encoded_as_a_fast_start_mp4() {
        let input = Args::new().args(["-ss", "12.500", "-i", "/recordings/a.mp4", "-t", "30.000"]);
        let joined = cut_args(input, Path::new("/work/clip.mp4")).to_strings().join(" ");
        assert_eq!(
            joined,
            "-ss 12.500 -i /recordings/a.mp4 -t 30.000 -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p \
             -c:a aac -b:a 160k -movflags +faststart /work/clip.mp4"
        );
    }
}
