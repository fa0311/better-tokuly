//! Live-specific settings.
//!
//! The server flattens every domain's settings into one command line, where
//! both the flag and clap's internal argument ID must be unique, so every
//! argument carries a `live` (or `mediamtx`) prefix in both.
//!
//! The media server (MediaMTX) counts as configured when
//! `TOKULY_MEDIAMTX_API_URL` is set. Without it streams can be created and
//! managed, but nothing can go on air. The public URLs default to the ports
//! of `infra/mediamtx/mediamtx.yml` on localhost.
use std::str::FromStr;

use clap::Args;

/// The lower qualities of a stream unless the operator names others.
const DEFAULT_LADDER: &str = "720:2200,480:1000,240:350";

/// One lower quality of streams on air, written `<height>:<kbps>`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Quality {
    /// The short side of the picture, in pixels.
    pub height: u32,
    /// The most it may take.
    pub max_kbps: u32,
}

impl FromStr for Quality {
    type Err = anyhow::Error;

    fn from_str(text: &str) -> anyhow::Result<Self> {
        let parsed = text.trim().split_once(':').and_then(|(height, kbps)| {
            Some(Self { height: height.trim().parse().ok()?, max_kbps: kbps.trim().parse().ok()? })
        });
        let quality = parsed.ok_or_else(|| anyhow::anyhow!("{text:?} is not <height>:<kbps>"))?;
        anyhow::ensure!(
            (144..=2160).contains(&quality.height) && quality.height % 2 == 0,
            "the height of {text:?} must be an even number between 144 and 2160"
        );
        anyhow::ensure!((100..=50_000).contains(&quality.max_kbps), "{text:?} must have between 100 and 50000 kbps");
        Ok(quality)
    }
}

#[derive(Debug, Clone, Args)]
pub struct LiveConfig {
    /// Control API of the media server as the worker reaches it, e.g.
    /// `http://mediamtx:9997`. Empty: live streaming is not available.
    #[arg(id = "mediamtx_api_url", long = "mediamtx-api-url", env = "TOKULY_MEDIAMTX_API_URL", value_parser = tokuly_core::host::setting, default_value = "")]
    pub mediamtx_api_url: String,

    /// Secret the media server presents with every question to
    /// `/hooks/live/auth` (in the `Authorization` header). Required when
    /// the media server is configured.
    #[arg(
        id = "live_hook_secret",
        long = "live-hook-secret",
        env = "TOKULY_LIVE_HOOK_SECRET",
        default_value = "",
        hide_env_values = true
    )]
    pub hook_secret: String,

    /// Password the worker presents to the media server's control API
    /// (which has the hook confirm it). Not the hook secret: one must not
    /// open the other. Required when the media server is configured.
    #[arg(
        id = "mediamtx_api_secret",
        long = "mediamtx-api-secret",
        env = "TOKULY_MEDIAMTX_API_SECRET",
        default_value = "",
        hide_env_values = true
    )]
    pub mediamtx_api_secret: String,

    /// Where encoders publish over RTMP, as they reach it.
    #[arg(
        id = "live_rtmp_url",
        long = "live-rtmp-url",
        env = "TOKULY_LIVE_RTMP_URL",
        value_parser = tokuly_core::host::setting,
        default_value = "rtmp://localhost:1935"
    )]
    pub rtmp_url: String,

    /// Where encoders publish over SRT.
    #[arg(
        id = "live_srt_url",
        long = "live-srt-url",
        env = "TOKULY_LIVE_SRT_URL",
        value_parser = tokuly_core::host::setting,
        default_value = "srt://localhost:8890"
    )]
    pub srt_url: String,

    /// Where browsers publish over WebRTC (WHIP).
    #[arg(
        id = "live_whip_url",
        long = "live-whip-url",
        env = "TOKULY_LIVE_WHIP_URL",
        value_parser = tokuly_core::host::setting,
        default_value = "http://localhost:8889"
    )]
    pub whip_url: String,

    /// Where players read over WebRTC (WHEP).
    #[arg(
        id = "live_whep_url",
        long = "live-whep-url",
        env = "TOKULY_LIVE_WHEP_URL",
        value_parser = tokuly_core::host::setting,
        default_value = "http://localhost:8889"
    )]
    pub whep_url: String,

    /// Where players read Low-Latency HLS.
    #[arg(
        id = "live_hls_url",
        long = "live-hls-url",
        env = "TOKULY_LIVE_HLS_URL",
        value_parser = tokuly_core::host::setting,
        default_value = "http://localhost:8888"
    )]
    pub hls_url: String,

    /// The media server's playback server (rewinding a stream on air).
    #[arg(
        id = "live_playback_url",
        long = "live-playback-url",
        env = "TOKULY_LIVE_PLAYBACK_URL",
        value_parser = tokuly_core::host::setting,
        default_value = "http://localhost:9996"
    )]
    pub playback_url: String,

    /// Where this server reaches the media server's RTMP and HLS itself, to
    /// make and pass on lower qualities, e.g. `rtmp://mediamtx:1935` and
    /// `http://mediamtx:8888`. Empty: where encoders and players do.
    #[arg(id = "mediamtx_rtmp_url", long = "mediamtx-rtmp-url", env = "TOKULY_MEDIAMTX_RTMP_URL", value_parser = tokuly_core::host::setting, default_value = "")]
    pub mediamtx_rtmp_url: String,

    /// See `mediamtx_rtmp_url`.
    #[arg(id = "mediamtx_hls_url", long = "mediamtx-hls-url", env = "TOKULY_MEDIAMTX_HLS_URL", value_parser = tokuly_core::host::setting, default_value = "")]
    pub mediamtx_hls_url: String,

    /// Lower qualities a stream on air is offered in beside its own, for
    /// viewers whose connection is too slow for it: `<height>:<kbps>`, comma
    /// separated. The height is the short side of the picture; a stream gets
    /// those smaller than itself. Empty: none, players read the media server
    /// directly.
    #[arg(
        id = "live_ladder",
        long = "live-ladder",
        env = "TOKULY_LIVE_LADDER",
        value_delimiter = ',',
        default_value = DEFAULT_LADDER
    )]
    pub ladder: Vec<String>,

    /// Streams each media worker makes lower qualities of at the same time;
    /// further ones have only their own quality until one ends. One costs
    /// about a CPU core, or an encode session of the GPU per quality
    /// (docs/operate/hardware.md). 0: none, as with an empty `ladder`.
    #[arg(
        id = "live_ladder_streams",
        long = "live-ladder-streams",
        env = "TOKULY_LIVE_LADDER_STREAMS",
        default_value_t = 2
    )]
    pub ladder_streams: usize,

    /// Directory the media server records into, as this process sees it.
    /// The media server's `recordPath` must be `<this>/%path/%s-%f`.
    #[arg(
        id = "live_recordings_dir",
        long = "live-recordings-dir",
        env = "TOKULY_LIVE_RECORDINGS_DIR",
        default_value = "/recordings"
    )]
    pub recordings_dir: String,

    /// Seconds between two looks at the media server (who is on air, who watches).
    #[arg(
        id = "live_reconcile_interval_seconds",
        long = "live-reconcile-interval-seconds",
        env = "TOKULY_LIVE_RECONCILE_INTERVAL_SECONDS",
        default_value_t = 3
    )]
    pub reconcile_interval_seconds: u64,

    /// Seconds an encoder may stay away before its stream ends.
    #[arg(
        id = "live_reconnect_grace_seconds",
        long = "live-reconnect-grace-seconds",
        env = "TOKULY_LIVE_RECONNECT_GRACE_SECONDS",
        default_value_t = 60
    )]
    pub reconnect_grace_seconds: i64,

    /// Longest a stream may stay on air, in hours.
    #[arg(id = "live_max_hours", long = "live-max-hours", env = "TOKULY_LIVE_MAX_HOURS", default_value_t = 24)]
    pub max_hours: i64,

    /// How far back viewers may rewind a stream with DVR, in seconds.
    #[arg(
        id = "live_dvr_window_seconds",
        long = "live-dvr-window-seconds",
        env = "TOKULY_LIVE_DVR_WINDOW_SECONDS",
        default_value_t = 3600
    )]
    pub dvr_window_seconds: i64,

    /// Hours after which a recording nobody claimed is deleted.
    #[arg(
        id = "live_recordings_max_age_hours",
        long = "live-recordings-max-age-hours",
        env = "TOKULY_LIVE_RECORDINGS_MAX_AGE_HOURS",
        default_value_t = 48
    )]
    pub recordings_max_age_hours: i64,

    /// Days a deleted stream and its chat are kept before they are erased,
    /// counted from the deletion: what was said can still be reported.
    #[arg(
        id = "live_deleted_retention_days",
        long = "live-deleted-retention-days",
        env = "TOKULY_LIVE_DELETED_RETENTION_DAYS",
        default_value_t = 30
    )]
    pub deleted_retention_days: i32,

    /// Streams a channel may have that are not over yet.
    #[arg(
        id = "live_max_open_streams",
        long = "live-max-open-streams",
        env = "TOKULY_LIVE_MAX_OPEN_STREAMS",
        default_value_t = 20
    )]
    pub max_open_streams: i64,

    /// Raids a channel takes in an hour at most; more are refused
    /// (`RAID_LIMIT_REACHED`), whoever sends them.
    #[arg(
        id = "live_raids_received_per_hour",
        long = "live-raids-received-per-hour",
        env = "TOKULY_LIVE_RAIDS_RECEIVED_PER_HOUR",
        default_value_t = 3
    )]
    pub raids_received_per_hour: i32,

    /// How often players report that they are watching, in seconds.
    #[arg(
        id = "live_report_interval_seconds",
        long = "live-report-interval-seconds",
        env = "TOKULY_LIVE_REPORT_INTERVAL_SECONDS",
        default_value_t = 15
    )]
    pub report_interval_seconds: u32,

    /// Recipients per `live.announce` job.
    #[arg(
        id = "live_announce_batch_size",
        long = "live-announce-batch-size",
        env = "TOKULY_LIVE_ANNOUNCE_BATCH_SIZE",
        default_value_t = 100
    )]
    pub announce_batch_size: i64,
}

impl Default for LiveConfig {
    fn default() -> Self {
        Self {
            mediamtx_api_url: String::new(),
            hook_secret: String::new(),
            mediamtx_api_secret: String::new(),
            rtmp_url: "rtmp://localhost:1935".to_owned(),
            srt_url: "srt://localhost:8890".to_owned(),
            whip_url: "http://localhost:8889".to_owned(),
            whep_url: "http://localhost:8889".to_owned(),
            hls_url: "http://localhost:8888".to_owned(),
            playback_url: "http://localhost:9996".to_owned(),
            mediamtx_rtmp_url: String::new(),
            mediamtx_hls_url: String::new(),
            ladder: DEFAULT_LADDER.split(',').map(str::to_owned).collect(),
            ladder_streams: 2,
            recordings_dir: "/recordings".to_owned(),
            reconcile_interval_seconds: 3,
            reconnect_grace_seconds: 60,
            max_hours: 24,
            dvr_window_seconds: 3600,
            recordings_max_age_hours: 48,
            deleted_retention_days: 30,
            max_open_streams: 20,
            raids_received_per_hour: 3,
            report_interval_seconds: 15,
            announce_batch_size: 100,
        }
    }
}

impl LiveConfig {
    /// Whether a media server is configured at all.
    pub fn media_server_configured(&self) -> bool {
        !self.mediamtx_api_url.trim().is_empty()
    }

    /// The lower qualities of streams, the best first; none when they are off.
    pub fn qualities(&self) -> Vec<Quality> {
        if !self.media_server_configured() || self.ladder_streams == 0 {
            return Vec::new();
        }
        self.named_qualities().unwrap_or_default()
    }

    fn named_qualities(&self) -> anyhow::Result<Vec<Quality>> {
        let named = self.ladder.iter().filter(|text| !text.trim().is_empty());
        let mut qualities = named.map(|text| text.parse()).collect::<anyhow::Result<Vec<Quality>>>()?;
        qualities.sort_by_key(|quality| std::cmp::Reverse(quality.height));
        Ok(qualities)
    }

    /// The media server's RTMP as this server reaches it.
    pub(crate) fn internal_rtmp_url(&self) -> &str {
        let own = self.mediamtx_rtmp_url.trim();
        (if own.is_empty() { self.rtmp_url.as_str() } else { own }).trim_end_matches('/')
    }

    /// The media server's HLS as this server reaches it.
    pub(crate) fn internal_hls_url(&self) -> &str {
        let own = self.mediamtx_hls_url.trim();
        (if own.is_empty() { self.hls_url.as_str() } else { own }).trim_end_matches('/')
    }

    pub fn validate(&self) -> anyhow::Result<()> {
        if self.media_server_configured() {
            anyhow::ensure!(
                self.hook_secret.len() >= 16,
                "TOKULY_LIVE_HOOK_SECRET must be set (at least 16 characters) when TOKULY_MEDIAMTX_API_URL is"
            );
            anyhow::ensure!(
                self.mediamtx_api_secret.len() >= 16,
                "TOKULY_MEDIAMTX_API_SECRET must be set (at least 16 characters) when TOKULY_MEDIAMTX_API_URL is"
            );
            anyhow::ensure!(
                self.mediamtx_api_secret != self.hook_secret,
                "TOKULY_MEDIAMTX_API_SECRET and TOKULY_LIVE_HOOK_SECRET must be two different secrets"
            );
        }
        for (name, url, schemes) in [
            ("TOKULY_LIVE_RTMP_URL", &self.rtmp_url, &["rtmp://", "rtmps://"][..]),
            ("TOKULY_LIVE_SRT_URL", &self.srt_url, &["srt://"][..]),
            ("TOKULY_LIVE_WHIP_URL", &self.whip_url, &["http://", "https://"][..]),
            ("TOKULY_LIVE_WHEP_URL", &self.whep_url, &["http://", "https://"][..]),
            ("TOKULY_LIVE_HLS_URL", &self.hls_url, &["http://", "https://"][..]),
            ("TOKULY_LIVE_PLAYBACK_URL", &self.playback_url, &["http://", "https://"][..]),
            ("TOKULY_MEDIAMTX_RTMP_URL", &self.internal_rtmp_url().to_owned(), &["rtmp://", "rtmps://"][..]),
            ("TOKULY_MEDIAMTX_HLS_URL", &self.internal_hls_url().to_owned(), &["http://", "https://"][..]),
        ] {
            anyhow::ensure!(
                schemes.iter().any(|scheme| url.starts_with(scheme)),
                "{name} must start with {}",
                schemes.join(" or ")
            );
        }
        let qualities = self.named_qualities().map_err(|error| anyhow::anyhow!("TOKULY_LIVE_LADDER: {error}"))?;
        anyhow::ensure!(
            qualities.windows(2).all(|pair| pair[0].height > pair[1].height && pair[0].max_kbps > pair[1].max_kbps),
            "TOKULY_LIVE_LADDER must name each height once, and the larger one with more kbps"
        );
        anyhow::ensure!(qualities.len() <= 6, "TOKULY_LIVE_LADDER can name at most 6 qualities");
        anyhow::ensure!(
            self.reconcile_interval_seconds >= 1,
            "TOKULY_LIVE_RECONCILE_INTERVAL_SECONDS must be at least 1"
        );
        anyhow::ensure!(self.reconnect_grace_seconds >= 0, "TOKULY_LIVE_RECONNECT_GRACE_SECONDS cannot be negative");
        anyhow::ensure!(self.max_hours >= 1, "TOKULY_LIVE_MAX_HOURS must be at least 1");
        anyhow::ensure!(self.dvr_window_seconds >= 60, "TOKULY_LIVE_DVR_WINDOW_SECONDS must be at least 60");
        anyhow::ensure!(self.recordings_max_age_hours >= 1, "TOKULY_LIVE_RECORDINGS_MAX_AGE_HOURS must be at least 1");
        anyhow::ensure!(self.deleted_retention_days >= 1, "TOKULY_LIVE_DELETED_RETENTION_DAYS must be at least 1");
        anyhow::ensure!(self.max_open_streams >= 1, "TOKULY_LIVE_MAX_OPEN_STREAMS must be at least 1");
        anyhow::ensure!(self.raids_received_per_hour >= 1, "TOKULY_LIVE_RAIDS_RECEIVED_PER_HOUR must be at least 1");
        anyhow::ensure!(self.report_interval_seconds >= 5, "TOKULY_LIVE_REPORT_INTERVAL_SECONDS must be at least 5");
        anyhow::ensure!(self.announce_batch_size >= 1, "TOKULY_LIVE_ANNOUNCE_BATCH_SIZE must be at least 1");
        Ok(())
    }
}

impl LiveConfig {
    /// The settings the staff console (「サーバー設定」) may change, by
    /// `tokuly.toml` key. Everything else is set in tokuly.toml or the
    /// environment only: addresses, credentials, egress guards, paths,
    /// money and privacy floors never belong here (backend/README.md,
    /// "Declaring a setting").
    pub const CONSOLE_EDITABLE: &'static [&'static str] = &[
        "ladder",
        "ladder_streams",
        "reconcile_interval_seconds",
        "reconnect_grace_seconds",
        "max_hours",
        "dvr_window_seconds",
        "recordings_max_age_hours",
        "deleted_retention_days",
        "max_open_streams",
        "raids_received_per_hour",
        "report_interval_seconds",
        "announce_batch_size",
    ];

    /// Settings whose empty value means something (no lower qualities) and
    /// must not fall back to the default.
    pub const EMPTY_IS_A_VALUE: &'static [&'static str] = &["ladder"];
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_valid_and_leave_the_media_server_unconfigured() {
        let cfg = LiveConfig::default();
        cfg.validate().unwrap();
        assert!(!cfg.media_server_configured());
    }

    #[test]
    fn a_media_server_needs_a_real_hook_secret() {
        let mut cfg = LiveConfig { mediamtx_api_url: "http://mediamtx:9997".into(), ..Default::default() };
        assert!(cfg.validate().is_err());
        cfg.hook_secret = "0123456789abcdef".into();
        assert!(cfg.validate().is_err(), "the control API needs its own secret");
        cfg.mediamtx_api_secret = "0123456789abcdef".into();
        assert!(cfg.validate().is_err(), "and not the same one");
        cfg.mediamtx_api_secret = "fedcba9876543210".into();
        cfg.validate().unwrap();
        cfg.hls_url = "localhost:8888".into();
        assert!(cfg.validate().is_err());
    }

    #[test]
    fn the_lower_qualities_are_read_best_first_and_can_be_off() {
        let on = LiveConfig { mediamtx_api_url: "http://mediamtx:9997".into(), ..Default::default() };
        let named = |cfg: &LiveConfig| cfg.qualities().iter().map(|q| (q.height, q.max_kbps)).collect::<Vec<_>>();
        assert_eq!(named(&on), [(720, 2200), (480, 1000), (240, 350)]);
        assert_eq!(named(&LiveConfig { ladder_streams: 0, ..on.clone() }), []);
        assert_eq!(named(&LiveConfig { ladder: vec![String::new()], ..on.clone() }), []);
        assert_eq!(named(&LiveConfig::default()), [], "nothing to make without a media server");
        let of = |ladder: &str| LiveConfig {
            ladder: ladder.split(',').map(str::to_owned).collect(),
            mediamtx_api_url: on.mediamtx_api_url.clone(),
            hook_secret: "0123456789abcdef".into(),
            mediamtx_api_secret: "fedcba9876543210".into(),
            ..Default::default()
        };
        let turned = of(" 360:700 ,1080:4000");
        turned.validate().unwrap();
        assert_eq!(named(&turned), [(1080, 4000), (360, 700)]);
        for wrong in ["720", "720p:2200", "721:2200", "720:20", "100:200", "720:2200,720:1000", "720:1000,480:1000"] {
            assert!(of(wrong).validate().is_err(), "{wrong}");
        }
    }

    #[test]
    fn the_media_server_is_reached_where_the_clients_do_unless_told() {
        let mut cfg = LiveConfig::default();
        assert_eq!(
            (cfg.internal_rtmp_url(), cfg.internal_hls_url()),
            ("rtmp://localhost:1935", "http://localhost:8888")
        );
        cfg.mediamtx_rtmp_url = "rtmp://mediamtx:1935/".into();
        cfg.mediamtx_hls_url = "http://mediamtx:8888/".into();
        assert_eq!((cfg.internal_rtmp_url(), cfg.internal_hls_url()), ("rtmp://mediamtx:1935", "http://mediamtx:8888"));
        cfg.mediamtx_hls_url = "mediamtx:8888".into();
        assert!(cfg.validate().is_err());
    }
}
