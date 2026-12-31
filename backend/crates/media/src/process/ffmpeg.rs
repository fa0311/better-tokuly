//! Running `ffmpeg` and `ffprobe`: the one wrapper every domain uses.
//!
//! Both are external binaries found on `PATH` (or at the configured paths).
//! Every invocation that reads an upload restricts ffmpeg to the `file`
//! protocol: a crafted container may reference other URLs, and the
//! transcoder must never fetch them.
//!
//! What a video is encoded with is not decided here or by a caller: that
//! is [`super::encode`], and `tools/ci/domain-boundaries.py` fails when
//! another crate starts ffmpeg by itself or names a video encoder.
use std::{
    collections::BTreeMap,
    ffi::OsString,
    path::{Path, PathBuf},
    process::Stdio,
    time::Duration,
};

use serde::Deserialize;
use tokio::{
    io::{AsyncBufReadExt as _, AsyncRead, AsyncReadExt as _, BufReader, Lines},
    process::Command,
    time::Instant,
};
use tokuly_core::prelude::AppResult;

use super::{
    ProcessError, ProcessResult, Progress,
    encode::{EncodeSettings, Encoding},
};

/// Longest a probe of a file or URL may take.
const PROBE_TIMEOUT: Duration = Duration::from_secs(120);

/// How long a run with a [`Stage`] may write nothing new. In a container that is
/// just too small ffmpeg is not killed: the kernel drops the pages of its code
/// and reads them again, and it runs on for hours without getting anywhere.
const STALLED: Duration = Duration::from_secs(600);

/// Bytes of ffmpeg's stderr kept for the log when it fails.
const STDERR_TAIL: usize = 4096;

#[derive(Debug)]
pub struct Ffmpeg {
    ffmpeg: PathBuf,
    ffprobe: PathBuf,
    /// Threads per process; 0 lets ffmpeg decide.
    threads: u32,
    /// Names of the filters this ffmpeg build has; asked once.
    filters: tokio::sync::OnceCell<String>,
    /// Which encoder encodes video, and the queue for the GPU ([`super::encode`]).
    pub(super) encoding: Encoding,
}

/// Progress reporting for one ffmpeg run: the output position, relative to
/// `duration` seconds, is mapped onto `from..to` percent of the asset.
#[derive(Clone, Copy)]
pub struct Stage<'a> {
    pub progress: &'a Progress,
    pub duration: f64,
    pub from: i32,
    pub to: i32,
}

/// An ordered list of ffmpeg arguments, built fluently.
#[derive(Debug, Default, Clone)]
pub struct Args(Vec<OsString>);

impl Args {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn arg(mut self, value: impl Into<OsString>) -> Self {
        self.0.push(value.into());
        self
    }

    pub fn args<I, S>(mut self, values: I) -> Self
    where
        I: IntoIterator<Item = S>,
        S: Into<OsString>,
    {
        self.0.extend(values.into_iter().map(Into::into));
        self
    }

    /// `-i <path>`, reading only local files.
    pub fn input(self, path: &Path) -> Self {
        self.args(["-protocol_whitelist", "file"]).arg("-i").arg(path)
    }

    /// [`Args::input`] that reads at most `seconds` of the file (`-t` on the
    /// input), whatever its header claims: what a purpose's length limit
    /// allows is all that is ever decoded or written.
    pub fn input_up_to(self, path: &Path, seconds: Option<f64>) -> Self {
        match seconds {
            Some(seconds) => self.arg("-t").arg(format!("{seconds:.3}")).input(path),
            None => self.input(path),
        }
    }

    /// `-i <playlist>` for an HLS playlist we wrote ourselves (its segments
    /// are local files; the HLS demuxer needs `crypto` allowed too).
    pub fn input_playlist(self, path: &Path) -> Self {
        self.args(["-protocol_whitelist", "file,crypto,data", "-allowed_extensions", "ALL"]).arg("-i").arg(path)
    }

    pub(crate) fn into_vec(self) -> Vec<OsString> {
        self.0
    }

    /// The arguments as text.
    #[cfg(test)]
    pub fn to_strings(&self) -> Vec<String> {
        self.0.iter().map(|arg| arg.to_string_lossy().into_owned()).collect()
    }

    /// Drops container metadata (titles, GPS position, device names) and chapters.
    pub fn strip_metadata(self) -> Self {
        self.args(["-map_metadata", "-1", "-map_chapters", "-1"])
    }
}

/// What `ffprobe` found in a file.
#[derive(Debug, Clone, PartialEq)]
pub struct Probe {
    /// Seconds; 0 when the container does not say (e.g. browser-recorded WebM).
    pub duration: f64,
    pub video: Option<VideoStream>,
    pub audio: Option<AudioStream>,
    /// An MP4/QuickTime family container (`mov,mp4,m4a,3gp…`), whose edit
    /// lists can trim what plays.
    pub mov: bool,
}

#[derive(Debug, Clone, PartialEq)]
pub struct VideoStream {
    /// Stream index within the file (for `-map 0:<index>`).
    pub index: u32,
    pub codec: String,
    /// Display size: after rotation and with square pixels.
    pub width: u32,
    pub height: u32,
    pub frame_rate: f64,
    /// HDR transfer (PQ or HLG); must be tone-mapped for SDR renditions.
    pub hdr: bool,
    pub interlaced: bool,
    /// Codec profile and level as ffprobe reports them (e.g. "High", 40).
    pub profile: String,
    pub level: i32,
}

#[derive(Debug, Clone, PartialEq)]
pub struct AudioStream {
    pub index: u32,
    pub codec: String,
    pub channels: u32,
}

#[derive(Deserialize)]
struct RawProbe {
    #[serde(default)]
    streams: Vec<RawStream>,
    #[serde(default)]
    format: RawFormat,
}

#[derive(Deserialize, Default)]
struct RawFormat {
    duration: Option<String>,
    #[serde(default)]
    format_name: String,
}

#[derive(Deserialize, Default)]
struct RawStream {
    #[serde(default)]
    index: u32,
    #[serde(default)]
    codec_type: String,
    #[serde(default)]
    codec_name: String,
    #[serde(default)]
    profile: String,
    level: Option<i32>,
    width: Option<u32>,
    height: Option<u32>,
    sample_aspect_ratio: Option<String>,
    avg_frame_rate: Option<String>,
    r_frame_rate: Option<String>,
    duration: Option<String>,
    color_transfer: Option<String>,
    color_primaries: Option<String>,
    color_space: Option<String>,
    field_order: Option<String>,
    channels: Option<u32>,
    #[serde(default)]
    disposition: RawDisposition,
    #[serde(default)]
    tags: RawTags,
    #[serde(default)]
    side_data_list: Vec<RawSideData>,
}

#[derive(Deserialize, Default)]
struct RawDisposition {
    #[serde(default)]
    attached_pic: i32,
}

#[derive(Deserialize, Default)]
struct RawTags {
    rotate: Option<String>,
}

#[derive(Deserialize, Default)]
struct RawSideData {
    rotation: Option<f64>,
}

/// Parses "30000/1001" style rationals.
fn parse_ratio(value: &str) -> Option<f64> {
    let (numerator, denominator) = value.split_once(['/', ':'])?;
    let (numerator, denominator): (f64, f64) = (numerator.parse().ok()?, denominator.parse().ok()?);
    (denominator != 0.0 && numerator.is_finite()).then(|| numerator / denominator)
}

fn positive(value: Option<f64>) -> Option<f64> {
    value.filter(|v| v.is_finite() && *v > 0.0)
}

impl RawStream {
    fn rotation(&self) -> i64 {
        let degrees = self
            .side_data_list
            .iter()
            .find_map(|side| side.rotation)
            .or_else(|| self.tags.rotate.as_deref().and_then(|r| r.parse().ok()))
            .unwrap_or(0.0);
        (degrees.round() as i64).rem_euclid(360)
    }

    /// PQ or HLG in BT.2020. Only fully tagged streams count: the tone-mapping
    /// filters cannot work from guesses, and a mis-tagged SDR file must not
    /// be "tone-mapped" into mud.
    fn is_hdr(&self) -> bool {
        matches!(self.color_transfer.as_deref(), Some("smpte2084" | "arib-std-b67"))
            && self.color_primaries.as_deref() == Some("bt2020")
            && matches!(self.color_space.as_deref(), Some("bt2020nc" | "bt2020c"))
    }

    fn to_video(&self) -> Option<VideoStream> {
        let (mut width, mut height) = (self.width?, self.height?);
        if width == 0 || height == 0 {
            return None;
        }
        // Anamorphic sources: stretch to square pixels.
        if let Some(sar) = positive(self.sample_aspect_ratio.as_deref().and_then(parse_ratio)) {
            width = (f64::from(width) * sar).round().max(1.0) as u32;
        }
        if matches!(self.rotation(), 90 | 270) {
            std::mem::swap(&mut width, &mut height);
        }
        let frame_rate = positive(self.avg_frame_rate.as_deref().and_then(parse_ratio))
            .or_else(|| positive(self.r_frame_rate.as_deref().and_then(parse_ratio)))
            .unwrap_or(30.0);
        Some(VideoStream {
            index: self.index,
            codec: self.codec_name.clone(),
            width,
            height,
            frame_rate,
            hdr: self.is_hdr(),
            interlaced: matches!(self.field_order.as_deref(), Some("tt" | "bb" | "tb" | "bt")),
            profile: self.profile.clone(),
            level: self.level.unwrap_or(0),
        })
    }
}

/// Interprets ffprobe's JSON output.
pub fn parse_probe(json: &[u8]) -> Result<Probe, String> {
    let raw: RawProbe = serde_json::from_slice(json).map_err(|e| format!("unreadable ffprobe output: {e}"))?;
    // Cover art is a "video" stream too; it is not what plays.
    let video = raw
        .streams
        .iter()
        .filter(|s| s.codec_type == "video" && s.disposition.attached_pic == 0)
        .find_map(RawStream::to_video);
    let audio = raw.streams.iter().find(|s| s.codec_type == "audio").map(|s| AudioStream {
        index: s.index,
        codec: s.codec_name.clone(),
        channels: s.channels.unwrap_or(0),
    });
    let seconds = |value: &Option<String>| positive(value.as_deref().and_then(|d| d.parse::<f64>().ok()));
    let duration = seconds(&raw.format.duration)
        .or_else(|| {
            raw.streams
                .iter()
                .filter(|s| matches!(s.codec_type.as_str(), "video" | "audio"))
                .filter_map(|s| seconds(&s.duration))
                .reduce(f64::max)
        })
        .unwrap_or(0.0);
    let mov = raw.format.format_name.split(',').any(|name| name == "mov");
    Ok(Probe { duration, video, audio, mov })
}

/// Reads `out_time_us=…` (microseconds of output written) from a line of
/// ffmpeg's `-progress` stream. Good for showing progress only: which of the
/// output's streams it speaks of depends on ffmpeg's version
/// ([`Ffmpeg::measure_duration`]).
fn parse_out_time(line: &str) -> Option<f64> {
    let micros: i64 = line.strip_prefix("out_time_us=")?.trim().parse().ok()?;
    (micros >= 0).then(|| micros as f64 / 1_000_000.0)
}

/// The output positions ffmpeg reports (`-progress`), in seconds.
struct Positions<R> {
    lines: Lines<BufReader<R>>,
    furthest: f64,
    /// When it last got further.
    advanced: Instant,
    /// How long it may take to get further.
    stalled: Option<Duration>,
}

impl<R: AsyncRead + Unpin> Positions<R> {
    fn of(stdout: R, stalled: Option<Duration>) -> Self {
        Self { lines: BufReader::new(stdout).lines(), furthest: 0.0, advanced: Instant::now(), stalled }
    }

    /// The next one; `None` when ffmpeg has ended. Fails when it gets no
    /// further: it goes on reporting while it stands still.
    async fn next(&mut self) -> ProcessResult<Option<f64>> {
        loop {
            let line = match self.stalled {
                None => self.lines.next_line().await?,
                Some(stalled) => {
                    let line = tokio::time::timeout_at(self.advanced + stalled, self.lines.next_line()).await;
                    let furthest = self.furthest;
                    let stood = |_| format!("ffmpeg got no further than {furthest:.1} s of output for {stalled:?}");
                    line.map_err(|elapsed| ProcessError::transient(stood(elapsed)))??
                }
            };
            let Some(line) = line else { return Ok(None) };
            let Some(seconds) = parse_out_time(&line) else { continue };
            if seconds > self.furthest {
                (self.furthest, self.advanced) = (seconds, Instant::now());
            }
            return Ok(Some(seconds));
        }
    }
}

/// Reads to the end and keeps the last of it: an ffmpeg that follows a live
/// stream writes for a day.
async fn read_tail(reader: &mut (impl AsyncRead + Unpin)) -> Vec<u8> {
    let mut kept = Vec::new();
    let mut chunk = [0u8; STDERR_TAIL];
    while let Ok(read) = reader.read(&mut chunk).await
        && read > 0
    {
        kept.extend_from_slice(&chunk[..read]);
        kept.drain(..kept.len().saturating_sub(STDERR_TAIL));
    }
    kept
}

fn tail(mut bytes: Vec<u8>) -> String {
    if bytes.len() > STDERR_TAIL {
        bytes.drain(..bytes.len() - STDERR_TAIL);
    }
    String::from_utf8_lossy(&bytes).trim().to_owned()
}

impl Ffmpeg {
    pub fn new(ffmpeg: PathBuf, ffprobe: PathBuf, threads: u32, encoding: EncodeSettings) -> Self {
        Self { ffmpeg, ffprobe, threads, filters: tokio::sync::OnceCell::new(), encoding: Encoding::new(encoding) }
    }

    /// What ffmpeg prints for arguments that only ask about the build
    /// (`-filters`, `-encoders`); `None` when it cannot be run.
    pub(super) async fn plain_output(&self, args: &[&str]) -> Option<String> {
        let output =
            Command::new(&self.ffmpeg).args(args).stdin(Stdio::null()).kill_on_drop(true).output().await.ok()?;
        Some(String::from_utf8_lossy(&output.stdout).into_owned())
    }

    pub fn threads(&self) -> u32 {
        self.threads
    }

    /// Whether this ffmpeg build includes the filter `name` (optional
    /// libraries such as zimg are not in every build).
    pub async fn has_filter(&self, name: &str) -> bool {
        let listing = self
            .filters
            .get_or_init(|| async { self.plain_output(&["-hide_banner", "-filters"]).await.unwrap_or_default() })
            .await;
        // Lines look like " .S zscale            V->V       Apply resizing…".
        listing.lines().any(|line| line.split_whitespace().nth(1) == Some(name))
    }

    fn spawn_error(binary: &Path, error: std::io::Error) -> ProcessError {
        ProcessError::transient(format!("cannot run {} (is ffmpeg installed and on PATH?): {error}", binary.display()))
    }

    /// Inspects a media file. A file ffprobe cannot read is a rejected upload.
    pub async fn probe(&self, path: &Path) -> ProcessResult<Probe> {
        let output = Command::new(&self.ffprobe)
            .args([
                "-v",
                "error",
                "-protocol_whitelist",
                "file",
                "-print_format",
                "json",
                "-show_format",
                "-show_streams",
            ])
            .arg(path)
            .stdin(Stdio::null())
            .kill_on_drop(true)
            .output()
            .await
            .map_err(|e| Self::spawn_error(&self.ffprobe, e))?;
        if !output.status.success() {
            return Err(ProcessError::rejected("CORRUPT_MEDIA", tail(output.stderr)));
        }
        parse_probe(&output.stdout).map_err(|detail| ProcessError::rejected("CORRUPT_MEDIA", detail))
    }

    /// Like [`Self::probe`] for files we produced ourselves (HLS playlists):
    /// a failure there is our problem, not the upload's.
    pub async fn probe_output(&self, path: &Path) -> ProcessResult<Probe> {
        let output = Command::new(&self.ffprobe)
            .args(["-v", "error", "-protocol_whitelist", "file,crypto,data", "-allowed_extensions", "ALL"])
            .args(["-print_format", "json", "-show_format", "-show_streams"])
            .arg(path)
            .stdin(Stdio::null())
            .kill_on_drop(true)
            .output()
            .await
            .map_err(|e| Self::spawn_error(&self.ffprobe, e))?;
        if !output.status.success() {
            return Err(ProcessError::transient(format!(
                "ffprobe failed on {}: {}",
                path.display(),
                tail(output.stderr)
            )));
        }
        parse_probe(&output.stdout).map_err(ProcessError::transient)
    }

    fn command(&self, args: Args) -> Command {
        let mut command = Command::new(&self.ffmpeg);
        command
            .args(["-hide_banner", "-nostdin", "-y", "-loglevel", "error", "-nostats"])
            .args(args.0)
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            // A job that is dropped (cancelled, timed out) takes its ffmpeg with it.
            .kill_on_drop(true);
        command
    }

    /// Runs ffmpeg to completion. With a [`Stage`], progress is reported as
    /// the output advances, and the run stops early if the asset is deleted.
    ///
    /// It is given up when it takes longer than `timeout`, or with a stage when
    /// it gets no further for ten minutes ([`STALLED`]).
    ///
    /// A non-zero exit is reported as transient: it is as likely to be a full
    /// disk or a killed process as a bad input, and inputs were probed first.
    pub async fn run(&self, args: Args, stage: Option<Stage<'_>>, timeout: Duration) -> ProcessResult<()> {
        let args = if stage.is_some() { Args::new().args(["-progress", "pipe:1"]).args(args.0) } else { args };
        let mut child = self.command(args).spawn().map_err(|e| Self::spawn_error(&self.ffmpeg, e))?;
        let stdout = child.stdout.take().expect("stdout is piped");
        let mut stderr = child.stderr.take().expect("stderr is piped");
        // Drain stderr concurrently so a talkative ffmpeg never blocks on a full pipe.
        let stderr_task = tokio::spawn(async move { read_tail(&mut stderr).await });

        let run = async {
            let mut positions = Positions::of(stdout, stage.is_some().then_some(STALLED));
            while let Some(seconds) = positions.next().await? {
                if let Some(stage) = &stage {
                    let fraction = if stage.duration > 0.0 { seconds / stage.duration } else { 0.0 };
                    stage.progress.within(stage.from, stage.to, fraction).await?;
                }
            }
            let status = child.wait().await?;
            Ok::<_, ProcessError>(status)
        };
        let outcome = tokio::time::timeout(timeout, run).await;
        let status = match outcome {
            Ok(Ok(done)) => done,
            // Dropping `child` on these paths kills the process.
            Ok(Err(error)) => return Err(error),
            Err(_) => return Err(ProcessError::transient(format!("ffmpeg did not finish within {timeout:?}"))),
        };
        if !status.success() {
            let stderr = stderr_task.await.unwrap_or_default();
            return Err(ProcessError::transient(format!("ffmpeg exited with {status}: {}", tail(stderr))));
        }
        Ok(())
    }

    /// Runs ffmpeg and hands its stdout to `sink` chunk by chunk (raw PCM
    /// for waveforms). Fails like [`Self::run`].
    pub async fn capture(&self, args: Args, timeout: Duration, mut sink: impl FnMut(&[u8])) -> ProcessResult<()> {
        let mut child = self.command(args).spawn().map_err(|e| Self::spawn_error(&self.ffmpeg, e))?;
        let mut stdout = child.stdout.take().expect("stdout is piped");
        let mut stderr = child.stderr.take().expect("stderr is piped");
        let stderr_task = tokio::spawn(async move { read_tail(&mut stderr).await });
        let run = async {
            let mut buffer = vec![0u8; 64 * 1024];
            loop {
                let read = stdout.read(&mut buffer).await?;
                if read == 0 {
                    break;
                }
                sink(&buffer[..read]);
            }
            child.wait().await
        };
        let status = match tokio::time::timeout(timeout, run).await {
            Ok(status) => status?,
            Err(_) => return Err(ProcessError::transient(format!("ffmpeg did not finish within {timeout:?}"))),
        };
        if !status.success() {
            let stderr = stderr_task.await.unwrap_or_default();
            return Err(ProcessError::transient(format!("ffmpeg exited with {status}: {}", tail(stderr))));
        }
        Ok(())
    }

    /// How long a file really plays: from the start of its first packet to
    /// the end of its last, picture or sound. Every packet is read, nothing is
    /// decoded. Neither the header nor the edit list is believed alone: an MP4
    /// edit list can trim playback (hiding packets) or repeat a span thousands
    /// of times (a 2 s file that plays for hours), so MP4/QuickTime files
    /// (`mov`) are measured both with it, as the encoders will read them, and
    /// without it, and the longer counts. Reading stops at `up_to` seconds when
    /// given: past a purpose's limit the exact length no longer matters.
    ///
    /// The packets' own timestamps, not the position ffmpeg reports: that is
    /// the end of the shortest stream in ffmpeg 7 and 8, of the longest from 9
    /// on, and where the last packet starts in 6.
    pub async fn measure_duration(
        &self,
        path: &Path,
        mov: bool,
        up_to: Option<f64>,
        timeout: Duration,
    ) -> ProcessResult<f64> {
        let played = self.read_packets(path, &[], Packets::together, up_to, timeout).await?;
        if !mov {
            return Ok(played);
        }
        // Without its edit list each stream starts where its encoder did: only its own length says something.
        let ignoring = ["-ignore_editlist", "1"];
        Ok(played.max(self.read_packets(path, &ignoring, Packets::longest, up_to, timeout).await?))
    }

    /// One reading of all packets, with `options` for the demuxer; `seconds` says what of them is the length.
    async fn read_packets(
        &self,
        path: &Path,
        options: &[&str],
        seconds: impl Fn(&Packets) -> f64,
        up_to: Option<f64>,
        timeout: Duration,
    ) -> ProcessResult<f64> {
        let fields = "packet=codec_type,stream_index,pts_time,dts_time,duration_time,flags";
        let mut child = Command::new(&self.ffprobe)
            .args(["-v", "error", "-protocol_whitelist", "file"])
            .args(options)
            .args(["-show_entries", fields, "-of", "compact=p=0"])
            .arg(path)
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .kill_on_drop(true)
            .spawn()
            .map_err(|e| Self::spawn_error(&self.ffprobe, e))?;
        let stdout = child.stdout.take().expect("stdout is piped");
        let run = async {
            let mut packets = Packets::default();
            let mut lines = BufReader::new(stdout).lines();
            while let Some(line) = lines.next_line().await? {
                packets.add(&line);
                if up_to.is_some_and(|up_to| seconds(&packets) >= up_to) {
                    // Dropping `child` ends it.
                    return Ok((None, seconds(&packets)));
                }
            }
            child.wait().await.map(|status| (Some(status), seconds(&packets)))
        };
        match tokio::time::timeout(timeout, run).await {
            Ok(Ok((status, seconds))) if status.is_none_or(|status| status.success()) => Ok(seconds),
            Ok(Ok(_)) => Err(ProcessError::rejected("CORRUPT_MEDIA", "the media stream cannot be read to its end")),
            Ok(Err(error)) => Err(error.into()),
            Err(_) => Err(ProcessError::transient(format!("ffprobe did not finish within {timeout:?}"))),
        }
    }
}

/// The first start and the last end of the packets seen so far, for each stream of picture or sound, in the
/// file's own time (which need not start at 0).
#[derive(Debug, Default)]
struct Packets(BTreeMap<u32, (f64, f64)>);

impl Packets {
    /// Takes in one line of `ffprobe -show_entries packet=… -of compact=p=0`:
    /// `codec_type=audio|stream_index=1|pts_time=2.995374|dts_time=…|duration_time=0.023220|flags=K__`.
    fn add(&mut self, line: &str) {
        let field = |name: &str| line.split('|').find_map(|field| field.strip_prefix(name)?.strip_prefix('='));
        let seconds = |name| field(name).and_then(|value| value.parse::<f64>().ok()).filter(|v| v.is_finite());
        // `D`: decoded for the packets after it and never shown.
        if !matches!(field("codec_type"), Some("video" | "audio")) || field("flags").is_some_and(|f| f.contains('D')) {
            return;
        }
        let Some(stream) = field("stream_index").and_then(|index| index.parse().ok()) else { return };
        let Some(from) = seconds("pts_time").or_else(|| seconds("dts_time")) else { return };
        let to = from + seconds("duration_time").unwrap_or(0.0).max(0.0);
        let (start, end) = self.0.entry(stream).or_insert((from, to));
        (*start, *end) = (start.min(from), end.max(to));
    }

    /// How long all streams play together, a late start of one included.
    fn together(&self) -> f64 {
        let whole = self.0.values().copied().reduce(|a, b| (a.0.min(b.0), a.1.max(b.1)));
        whole.map_or(0.0, |(start, end)| end - start)
    }

    /// How long the longest stream is by itself.
    fn longest(&self) -> f64 {
        self.0.values().map(|(start, end)| end - start).fold(0.0, f64::max)
    }
}

/// Where in a video a frame is taken ([`Ffmpeg::grab_frame`]).
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum FramePosition {
    /// Seconds from the start.
    At(f64),
    /// Seconds before the end.
    BeforeEnd(f64),
}

/// For the other domains, which speak [`AppResult`]: these calls work on
/// files and URLs of our own, so every failure is an internal error.
impl Ffmpeg {
    /// Runs ffmpeg to completion on arguments that encode no video (stream
    /// copies, concatenations); encodes go through [`super::encode`].
    pub async fn run_plain(&self, args: Args, timeout: Duration) -> AppResult<()> {
        self.run(args, None, timeout).await.map_err(ProcessError::into_app_error)
    }

    pub(super) async fn ffprobe_text(&self, args: &[&str], input: &str) -> ProcessResult<String> {
        let run = Command::new(&self.ffprobe)
            .args(["-v", "error"])
            .args(args)
            .arg(input)
            .stdin(Stdio::null())
            .kill_on_drop(true)
            .output();
        let output = match tokio::time::timeout(PROBE_TIMEOUT, run).await {
            Ok(output) => output.map_err(|e| Self::spawn_error(&self.ffprobe, e))?,
            Err(_) => return Err(ProcessError::transient(format!("ffprobe did not finish within {PROBE_TIMEOUT:?}"))),
        };
        if !output.status.success() {
            return Err(ProcessError::transient(format!("ffprobe failed on {input}: {}", tail(output.stderr))));
        }
        Ok(String::from_utf8_lossy(&output.stdout).into_owned())
    }

    /// Length of a media file or URL in seconds, as its container says.
    pub async fn duration_of(&self, input: &str) -> AppResult<f64> {
        let args = ["-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1"];
        let out = self.ffprobe_text(&args, input).await.map_err(ProcessError::into_app_error)?;
        out.trim()
            .parse::<f64>()
            .map_err(|_| ProcessError::transient(format!("ffprobe gave no duration for {input}")).into_app_error())
    }

    /// The first video keyframe at or right after `at` (within `window`
    /// seconds), if the input has one there.
    pub async fn keyframe_at(&self, input: &str, at: f64, window: f64) -> AppResult<Option<f64>> {
        let interval = format!("{:.3}%+{:.3}", (at - 0.05).max(0.0), window + 0.05);
        let args = [
            "-select_streams",
            "v:0",
            "-skip_frame",
            "nokey",
            "-show_entries",
            "frame=pts_time",
            "-of",
            "csv=p=0",
            "-read_intervals",
            &interval,
        ];
        let out = self.ffprobe_text(&args, input).await.map_err(ProcessError::into_app_error)?;
        Ok(keyframe_in(&out, at, window))
    }

    /// Writes one frame of the upload `source` to `out` as a PNG, at most
    /// `max_width` wide. The error is a short description for the log.
    pub async fn grab_frame(
        &self,
        source: &Path,
        position: FramePosition,
        max_width: u32,
        out: &Path,
        timeout: Duration,
    ) -> Result<(), String> {
        let _ = tokio::fs::remove_file(out).await;
        let args = match position {
            FramePosition::At(seconds) => Args::new().arg("-ss").arg(format!("{seconds:.3}")),
            FramePosition::BeforeEnd(seconds) => Args::new().arg("-sseof").arg(format!("-{seconds:.3}")),
        };
        let args = args
            .input(source)
            .args(["-frames:v", "1", "-vf"])
            .arg(format!("scale='min({max_width},iw)':-2"))
            .args(["-f", "image2", "-c:v", "png"])
            .arg(out);
        match self.run(args, None, timeout).await {
            Ok(_) => {}
            Err(ProcessError::Transient(error)) => {
                return Err(format!("{error:?}").chars().take(300).collect());
            }
            Err(_) => return Err("ffmpeg was cancelled".to_owned()),
        }
        match tokio::fs::metadata(out).await {
            Ok(meta) if meta.len() > 0 => Ok(()),
            _ => Err("ffmpeg wrote no frame".to_owned()),
        }
    }
}

/// Picks the keyframe out of ffprobe's `pts_time` lines.
fn keyframe_in(lines: &str, at: f64, window: f64) -> Option<f64> {
    lines
        .lines()
        .filter_map(|line| line.trim().trim_end_matches(',').parse::<f64>().ok())
        .find(|time| *time >= at - 0.05 && *time <= at + window)
}

/// One `file` line of a concat list (single quotes escaped the way the
/// concat demuxer wants them).
pub fn concat_entry(path: &Path) -> String {
    format!("file '{}'", path.to_string_lossy().replace('\'', "'\\''"))
}

/// Generous wall-clock limit for work on `duration` seconds of media: a
/// stuck ffmpeg must not hold a worker slot forever.
pub fn timeout_for(duration: f64) -> Duration {
    Duration::from_secs_f64((duration * 30.0).clamp(600.0, 48.0 * 3600.0))
}

#[cfg(test)]
mod tests {
    use tokio::io::AsyncWriteExt as _;

    use super::*;

    #[tokio::test]
    async fn an_ffmpeg_that_reports_but_gets_no_further_is_given_up() {
        let (mut ffmpeg, stdout) = tokio::io::duplex(1024);
        let writes = tokio::spawn(async move {
            for position in ["N/A", "0", "500000", "1000000"] {
                ffmpeg
                    .write_all(format!("frame=1\nout_time_us={position}\nprogress=continue\n").as_bytes())
                    .await
                    .unwrap();
                tokio::time::sleep(Duration::from_millis(300)).await;
            }
            while ffmpeg.write_all(b"out_time_us=1000000\nprogress=continue\n").await.is_ok() {
                tokio::time::sleep(Duration::from_millis(20)).await;
            }
        });
        let mut positions = Positions::of(stdout, Some(Duration::from_millis(1000)));
        let mut furthest = 0.0;
        let error = loop {
            match positions.next().await {
                Ok(position) => furthest = position.expect("it has not ended"),
                Err(error) => break error,
            }
        };
        assert_eq!(furthest, 1.0);
        assert!(matches!(&error, ProcessError::Transient(why) if why.to_string().contains("no further than 1.0 s")));
        drop(positions);
        writes.await.unwrap();
    }

    const PORTRAIT_PHONE_CLIP: &str = r#"{
        "streams": [
            {"index": 0, "codec_name": "mjpeg", "codec_type": "video", "width": 600, "height": 600, "disposition": {"attached_pic": 1}},
            {"index": 1, "codec_name": "hevc", "profile": "Main 10", "codec_type": "video", "width": 1920, "height": 1080, "level": 120,
             "sample_aspect_ratio": "1:1", "r_frame_rate": "30/1", "avg_frame_rate": "30000/1001", "color_transfer": "arib-std-b67",
             "color_primaries": "bt2020", "color_space": "bt2020nc",
             "field_order": "progressive", "duration": "12.5", "disposition": {"attached_pic": 0},
             "side_data_list": [{"side_data_type": "Display Matrix", "rotation": -90}]},
            {"index": 2, "codec_name": "aac", "codec_type": "audio", "channels": 2, "avg_frame_rate": "0/0"}
        ],
        "format": {"duration": "12.533000"}
    }"#;

    #[tokio::test]
    async fn only_the_end_of_what_ffmpeg_says_is_kept() {
        let said = format!("{}the reason", "x".repeat(3 * STDERR_TAIL));
        let kept = read_tail(&mut said.as_bytes()).await;
        assert_eq!(kept.len(), STDERR_TAIL);
        assert!(kept.ends_with(b"the reason"));
    }

    #[test]
    fn probe_reports_display_geometry() {
        let probe = parse_probe(PORTRAIT_PHONE_CLIP.as_bytes()).unwrap();
        let video = probe.video.unwrap();
        assert_eq!((video.width, video.height), (1080, 1920), "rotated 90°: portrait on screen");
        assert!((video.frame_rate - 29.97).abs() < 0.01);
        assert!(video.hdr && !video.interlaced);
        assert_eq!((video.index, video.codec.as_str()), (1, "hevc"), "the cover art stream is skipped");
        assert_eq!(probe.audio.unwrap(), AudioStream { index: 2, codec: "aac".into(), channels: 2 });
        assert!((probe.duration - 12.533).abs() < 1e-9);
    }

    #[test]
    fn probe_handles_odd_files() {
        let anamorphic = br#"{"streams":[{"codec_type":"video","codec_name":"mpeg2video","width":720,"height":576,
            "sample_aspect_ratio":"16:15","avg_frame_rate":"0/0","r_frame_rate":"25/1","field_order":"tt","tags":{"rotate":"180"}}],"format":{}}"#;
        let probe = parse_probe(anamorphic).unwrap();
        let video = probe.video.unwrap();
        assert_eq!((video.width, video.height), (768, 576));
        assert_eq!(video.frame_rate, 25.0);
        assert!(video.interlaced);
        assert_eq!(probe.duration, 0.0, "no duration recorded");
        assert!(probe.audio.is_none());

        let audio_only = br#"{"streams":[{"codec_type":"audio","codec_name":"opus","channels":1,"duration":"3.2"}],"format":{"duration":"N/A"}}"#;
        let probe = parse_probe(audio_only).unwrap();
        assert!(probe.video.is_none());
        assert_eq!(probe.duration, 3.2);

        // A transfer tag alone is not enough to treat a stream as HDR.
        let half_tagged =
            br#"{"streams":[{"codec_type":"video","width":64,"height":64,"color_transfer":"smpte2084"}]}"#;
        assert!(!parse_probe(half_tagged).unwrap().video.unwrap().hdr);

        assert!(parse_probe(b"not json").is_err());
        assert_eq!(parse_probe(b"{}").unwrap(), Probe { duration: 0.0, video: None, audio: None, mov: false });
    }

    #[test]
    fn progress_lines_are_parsed() {
        assert_eq!(parse_out_time("out_time_us=8933333"), Some(8.933333));
        assert_eq!(parse_out_time("out_time_us=N/A"), None);
        assert_eq!(parse_out_time("out_time_us=-9223372036854775807"), None);
        assert_eq!(parse_out_time("frame=270"), None);
        assert_eq!(parse_ratio("30000/1001").map(|f| (f * 100.0).round()), Some(2997.0));
        assert_eq!(parse_ratio("0/0"), None);
    }

    #[test]
    fn concat_entries_quote_paths() {
        assert_eq!(concat_entry(Path::new("/recordings/live/abc/1-2.mp4")), "file '/recordings/live/abc/1-2.mp4'");
        assert_eq!(concat_entry(Path::new("/tmp/it's.mp4")), "file '/tmp/it'\\''s.mp4'");
    }

    #[test]
    fn the_keyframe_near_a_cut_is_found() {
        assert_eq!(keyframe_in("3.900000,\n4.000000,\n8.000000\n", 4.0, 0.1), Some(4.0));
        assert_eq!(keyframe_in("2.000000\n6.000000\n", 4.0, 0.1), None);
        assert_eq!(keyframe_in("", 4.0, 0.1), None);
    }

    #[tokio::test]
    async fn a_missing_program_is_an_error_not_a_panic() {
        let ffmpeg = Ffmpeg::new(
            "/nonexistent/ffmpeg-for-test".into(),
            "/nonexistent/ffprobe-for-test".into(),
            0,
            EncodeSettings::default(),
        );
        let error = ffmpeg.run_plain(Args::new(), Duration::from_secs(5)).await.unwrap_err();
        assert_eq!(error.reason, "INTERNAL");
        assert_eq!(ffmpeg.duration_of("/nonexistent").await.unwrap_err().reason, "INTERNAL");
    }

    #[test]
    fn packets_tell_how_long_a_file_plays() {
        let read = |lines: &[&str]| {
            let mut packets = Packets::default();
            lines.iter().for_each(|line| packets.add(line));
            [packets.together(), packets.longest()].map(|seconds| (seconds * 1000.0).round() / 1000.0)
        };
        let picture =
            "codec_type=video|stream_index=0|pts_time=0.000000|dts_time=-0.133333|duration_time=0.066667|flags=K__";
        // The longer stream counts, whichever it is and whatever comes last; one that starts late adds its delay.
        let sound = |from: &str| format!("codec_type=audio|stream_index=1|pts_time={from}|duration_time=0.023000");
        let (first, last) = (sound("0.500000"), sound("2.995000"));
        assert_eq!(read(&[picture, &first, &last]), [3.018, 2.518]);
        assert_eq!(read(&[&last, &first, picture]), [3.018, 2.518]);
        // Side data makes a line longer; what is not shown and what is neither picture nor sound counts for nothing.
        let primed = "codec_type=audio|stream_index=1|pts_time=-0.023220|duration_time=0.023220|flags=KD_|side_data|skip_samples=1024";
        let text = "codec_type=subtitle|stream_index=2|pts_time=90.000000|duration_time=2.000000|flags=K__";
        assert_eq!(read(&[primed, picture, text]), [0.067, 0.067]);
        // A file's time need not start at 0; AVI has no presentation times, WebM not every duration.
        let late = "codec_type=video|stream_index=0|pts_time=N/A|dts_time=100.500000|duration_time=N/A|flags=K__";
        let later = "codec_type=video|stream_index=0|pts_time=104.000000|dts_time=104.000000|duration_time=N/A";
        assert_eq!(read(&[late, later]), [3.5, 3.5]);
        assert_eq!(read(&["", "codec_type=video|stream_index=0|pts_time=N/A|dts_time=N/A"]), [0.0, 0.0]);
    }

    #[test]
    fn timeouts_scale_with_duration() {
        assert_eq!(timeout_for(5.0), Duration::from_secs(600));
        assert_eq!(timeout_for(3600.0), Duration::from_secs(108_000));
        assert_eq!(timeout_for(1e9), Duration::from_secs(48 * 3600));
    }
}
