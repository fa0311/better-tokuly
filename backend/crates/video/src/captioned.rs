//! The streams of a video with its subtitle tracks listed beside them, for
//! players that show only what an HLS playlist names (the phone's, in its own
//! fullscreen and picture-in-picture too).
//!
//! ```text
//! {public_url}{api_path_prefix}/video/captioned/{video_id}/{signature}/master.m3u8
//!                                                                     /captions/{track_id}/index.m3u8
//!                                                                     /captions/{track_id}/{from}-{to}.vtt
//! ```
//!
//! Nothing of this is stored. The upload's master playlist is the media
//! domain's (it grows while the upload is processed, and a remake replaces
//! it), the tracks are the video's (its owner edits them at any time), so each
//! answer is put together from what both are at that moment: an added, edited
//! or removed track counts from the next request on, and a video that had
//! subtitles before this existed needs no pass over it.
//!
//! The signature is a MAC of the video and of the address of its streams, so
//! this address is worth what that one is: it is handed out to whoever gets
//! the streams, and ends when they are withdrawn or get another address. A
//! replaced file answers for as long as it is kept ([`crate::replace`]).
//!
//! A player asks for a track's text piece by piece while it plays, long after
//! it read the playlist, and gives up a video when a piece is missing. So a
//! piece is named by its times and filled from the track as it is then; of a
//! track that is gone it is empty.
use std::sync::Arc;

use axum::{
    Router,
    extract::{Path, State},
    http::{HeaderValue, StatusCode, header},
    response::{IntoResponse, Response},
    routing::get,
};
use m3u8_rs::{AlternativeMedia, AlternativeMediaType, MasterPlaylist, MediaPlaylist, MediaPlaylistType, MediaSegment};
use tokuly_core::{keys, prelude::*, storage::Bucket};
use tokuly_media::assets;
use tokuly_proto::media::VideoInfo;
use url::Url;

use crate::{
    Video,
    subtitles::{self, Cue, Parsed, SubtitleRow},
};

const ROUTE: &str = "/video/captioned";
const SIGNATURE_LABEL: &str = "video/captioned";
/// Bytes of the MAC that are in an address.
const SIGNATURE_BYTES: usize = 18;
/// Name of the group of subtitle tracks in the master playlist.
const GROUP: &str = "subtitles";
/// A piece of a track is at least this long, unless the video ends before.
const PIECE_MS: u64 = 60_000;
/// Bytes of parsed tracks a process keeps.
const KEPT_BYTES: u64 = 32 * 1024 * 1024;

const PLAYLIST_TYPE: &str = "application/vnd.apple.mpegurl";
const VTT_TYPE: &str = "text/vtt; charset=utf-8";

/// The cues of stored files by object key. A key names one content for ever,
/// so an entry is never stale.
pub(crate) type Tracks = moka::future::Cache<String, Arc<Vec<Cue>>>;

pub(crate) fn tracks() -> Tracks {
    moka::future::Cache::builder()
        .max_capacity(KEPT_BYTES)
        .weigher(|key: &String, cues: &Arc<Vec<Cue>>| {
            let bytes = cues.iter().map(|cue| size_of::<Cue>() + cue.text.len()).sum::<usize>() + key.len();
            u32::try_from(bytes).unwrap_or(u32::MAX)
        })
        .build()
}

// ───────────────────────────── addresses ─────────────────────────────

fn signed_text(video_id: Uuid, hls_url: &str) -> String {
    format!("{video_id}\n{hls_url}")
}

/// The address of `playback` with the subtitle tracks of the video listed.
/// Empty for streams that are not in the media bucket.
pub fn address(core: &Core, video_id: Uuid, playback: &VideoInfo) -> String {
    if core.storage.media_key(&playback.hls_url).is_none() {
        return String::new();
    }
    let tag = core.keys.mac(SIGNATURE_LABEL, signed_text(video_id, &playback.hls_url).as_bytes());
    format!(
        "{}{}{ROUTE}/{video_id}/{}/master.m3u8",
        core.cfg.public_url(),
        core.cfg.api_path_prefix(),
        keys::b64url(&tag[..SIGNATURE_BYTES])
    )
}

/// What `signature` was given out for: the streams of the video, or those it
/// played until a moment ago. `None` when it is none of ours, or they are gone.
async fn streams(core: &Core, video_id: Uuid, signature: &str) -> AppResult<Option<VideoInfo>> {
    let Some(tag) = keys::b64url_decode(signature).filter(|tag| tag.len() == SIGNATURE_BYTES) else { return Ok(None) };
    let files: Option<(Uuid, Option<Uuid>)> =
        sqlx::query_as("SELECT asset_id, retired_asset_id FROM videos WHERE id = $1")
            .bind(video_id)
            .fetch_optional(&core.db)
            .await?;
    let Some((asset_id, retired)) = files else { return Ok(None) };
    let files: Vec<Uuid> = std::iter::once(asset_id).chain(retired).collect();
    let playable = assets::videos(core, &files).await?;
    Ok(playable
        .into_values()
        .find(|info| core.keys.verify_mac(SIGNATURE_LABEL, signed_text(video_id, &info.hls_url).as_bytes(), &tag)))
}

// ───────────────────────────── playlists ─────────────────────────────

/// Text as a quoted attribute of a playlist may hold it.
fn quotable(text: &str) -> String {
    text.chars().filter(|c| !c.is_control()).map(|c| if c == '"' { '”' } else { c }).collect()
}

/// `address` as `own` names it: relative on the same origin, so that a client
/// that reaches this server under another name stays with that name.
fn seen_from(own: &Url, address: &Url) -> String {
    own.make_relative(address).unwrap_or_else(|| address.to_string())
}

/// `master`, which lies at `at`, as it reads from `own` with `tracks` listed.
/// `None` when it is no master playlist.
fn with_tracks(master: &[u8], at: &Url, own: &Url, tracks: &[SubtitleRow]) -> Option<String> {
    let mut playlist: MasterPlaylist = m3u8_rs::parse_master_playlist_res(master).ok()?;
    for uri in playlist
        .variants
        .iter_mut()
        .map(|variant| &mut variant.uri)
        .chain(playlist.alternatives.iter_mut().filter_map(|media| media.uri.as_mut()))
    {
        *uri = seen_from(own, &at.join(uri).ok()?);
    }
    let mut names: Vec<String> = Vec::new();
    for track in tracks {
        // Names in a group are unique; two tracks may be labelled alike, their languages differ.
        let mut name = quotable(&track.label);
        if name.is_empty() || names.contains(&name) {
            name = format!("{name} ({})", track.language).trim_start().to_owned();
        }
        names.push(name.clone());
        playlist.alternatives.push(AlternativeMedia {
            media_type: AlternativeMediaType::Subtitles,
            uri: Some(format!("captions/{}/index.m3u8", track.id)),
            group_id: GROUP.to_owned(),
            language: Some(track.language.clone()),
            name,
            default: track.is_default,
            // The player may take the one in its viewer's language by itself.
            autoselect: true,
            ..Default::default()
        });
    }
    if !tracks.is_empty() {
        for variant in playlist.variants.iter_mut().filter(|variant| !variant.is_i_frame) {
            variant.subtitles = Some(GROUP.to_owned());
        }
    }
    Some(written(|out| playlist.write_to(out)))
}

/// Writing into a `Vec` cannot fail, and what is written is text.
fn written(write: impl FnOnce(&mut Vec<u8>) -> std::io::Result<()>) -> String {
    let mut out = Vec::new();
    let _ = write(&mut out);
    String::from_utf8(out).unwrap_or_default()
}

/// Where a track is cut, in milliseconds: from 0 to `end`, each piece at least
/// [`PIECE_MS`] long and cut only where no cue is on screen. So every cue is in
/// one piece whole: a player shows one that is in two pieces twice.
fn cuts(cues: &[Cue], end: u64) -> Vec<u64> {
    let mut cuts = vec![0];
    let mut last = 0;
    let mut next = 0;
    loop {
        let mut cut = last + PIECE_MS;
        // Cues are sorted by their start: those that start before the cut push it to their end.
        while let Some(cue) = cues.get(next).filter(|cue| cue.start_ms < cut) {
            cut = cut.max(cue.end_ms);
            next += 1;
        }
        if cut >= end {
            break;
        }
        cuts.push(cut);
        last = cut;
    }
    cuts.push(end.max(1));
    cuts
}

/// The playlist of one track over a video of `duration_seconds`.
fn track_playlist(cues: &[Cue], duration_seconds: f64) -> String {
    let end = match (duration_seconds * 1000.0).round() as u64 {
        0 => cues.iter().map(|cue| cue.end_ms).max().unwrap_or_default(),
        end => end,
    };
    let cuts = cuts(cues, end);
    let segments: Vec<MediaSegment> = cuts
        .windows(2)
        .map(|piece| MediaSegment {
            uri: format!("{}-{}.vtt", piece[0], piece[1]),
            duration: (piece[1] - piece[0]) as f32 / 1000.0,
            ..Default::default()
        })
        .collect();
    let longest = cuts.windows(2).map(|piece| piece[1] - piece[0]).max().unwrap_or_default();
    let playlist = MediaPlaylist {
        version: Some(3),
        target_duration: longest.div_ceil(1000),
        playlist_type: Some(MediaPlaylistType::Vod),
        end_list: true,
        segments,
        ..Default::default()
    };
    written(|out| playlist.write_to(out))
}

/// The cues that start in `from..to`, as a WebVTT segment whose times are the video's.
fn piece(cues: &[Cue], from: u64, to: u64) -> String {
    let first = cues.partition_point(|cue| cue.start_ms < from);
    let after = cues.partition_point(|cue| cue.start_ms < to);
    let cues = cues.get(first..after).unwrap_or_default().to_vec();
    let vtt = Parsed { format: 0, cues }.to_vtt();
    vtt.replacen("WEBVTT\n", "WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:0,LOCAL:00:00:00.000\n", 1)
}

/// `{from}-{to}.vtt`.
fn times(name: &str) -> Option<(u64, u64)> {
    let (from, to) = name.strip_suffix(".vtt")?.split_once('-')?;
    Some((from.parse().ok()?, to.parse().ok()?))
}

// ───────────────────────────── the routes ─────────────────────────────

pub(crate) fn routes(video: Video) -> Router {
    Router::new()
        .route(&format!("{ROUTE}/{{video_id}}/{{signature}}/master.m3u8"), get(serve_master))
        .route(&format!("{ROUTE}/{{video_id}}/{{signature}}/captions/{{track_id}}/{{file}}"), get(serve_track))
        .with_state(video)
}

async fn serve_master(State(video): State<Video>, Path((video_id, signature)): Path<(Uuid, String)>) -> Response {
    answer(video.captioned_master(video_id, &signature).await, PLAYLIST_TYPE)
}

async fn serve_track(
    State(video): State<Video>,
    Path((video_id, signature, track_id, file)): Path<(Uuid, String, Uuid, String)>,
) -> Response {
    let content_type = if file.ends_with(".vtt") { VTT_TYPE } else { PLAYLIST_TYPE };
    answer(video.captioned_track(video_id, &signature, track_id, &file).await, content_type)
}

fn answer(body: AppResult<Option<String>>, content_type: &'static str) -> Response {
    match body {
        // Asked for again before every use: the next answer may be another one.
        Ok(Some(body)) => (
            [
                (header::CONTENT_TYPE, HeaderValue::from_static(content_type)),
                (header::CACHE_CONTROL, HeaderValue::from_static("private, no-cache")),
                (header::X_CONTENT_TYPE_OPTIONS, HeaderValue::from_static("nosniff")),
            ],
            body,
        )
            .into_response(),
        Ok(None) => (StatusCode::NOT_FOUND, [(header::CACHE_CONTROL, "no-store")]).into_response(),
        Err(error) => {
            tracing::error!(%error, "a playlist with subtitles could not be served");
            (StatusCode::BAD_GATEWAY, [(header::CACHE_CONTROL, "no-store")]).into_response()
        }
    }
}

impl Video {
    /// The plain HTTP routes of this domain: streams with their subtitle
    /// tracks ([`crate::captioned`]).
    pub fn http_routes(&self) -> Router {
        routes(self.clone())
    }

    async fn captioned_master(&self, video_id: Uuid, signature: &str) -> AppResult<Option<String>> {
        let core = &self.core;
        let Some(info) = streams(core, video_id, signature).await? else { return Ok(None) };
        let Some(key) = core.storage.media_key(&info.hls_url) else { return Ok(None) };
        let master = core.storage.get(Bucket::Media, key).await?;
        let tracks = subtitles::rows(core, video_id).await?;
        let parsed = |url: &str| Url::parse(url).map_err(|e| AppError::internal(anyhow::anyhow!("{url}: {e}")));
        let (at, own) = (parsed(&info.hls_url)?, parsed(&address(core, video_id, &info))?);
        Ok(with_tracks(&master, &at, &own, &tracks))
    }

    async fn captioned_track(
        &self,
        video_id: Uuid,
        signature: &str,
        track_id: Uuid,
        file: &str,
    ) -> AppResult<Option<String>> {
        let core = &self.core;
        let times = times(file);
        if times.is_none() && file != "index.m3u8" {
            return Ok(None);
        }
        let Some(info) = streams(core, video_id, signature).await? else { return Ok(None) };
        let track = subtitles::rows(core, video_id).await?.into_iter().find(|track| track.id == track_id);
        let cues = match track {
            Some(track) => self.cues(&track.object_key).await?,
            None => Arc::default(),
        };
        Ok(Some(match times {
            Some((from, to)) => piece(&cues, from, to),
            None => track_playlist(&cues, info.duration_seconds),
        }))
    }

    /// The cues of a stored track.
    async fn cues(&self, object_key: &str) -> AppResult<Arc<Vec<Cue>>> {
        let read = async {
            let file = self.core.storage.get(Bucket::Media, object_key).await?;
            Ok::<_, AppError>(Arc::new(subtitles::parse(&file)?.cues))
        };
        self.tracks
            .try_get_with_by_ref(object_key, read)
            .await
            .map_err(|error| AppError::internal(anyhow::anyhow!("subtitles {object_key}: {error}")))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn cue(start_ms: u64, end_ms: u64) -> Cue {
        Cue { start_ms, end_ms, settings: None, text: format!("{start_ms}") }
    }

    fn track(language: &str, label: &str, is_default: bool) -> SubtitleRow {
        SubtitleRow {
            id: Uuid::now_v7(),
            video_id: Uuid::nil(),
            language: language.into(),
            label: label.into(),
            object_key: String::new(),
            is_default,
            original_format: 1,
            cue_count: 1,
            created_at: now(),
        }
    }

    #[test]
    fn a_track_is_cut_where_nothing_is_on_screen() {
        assert_eq!(cuts(&[], 30_000), [0, 30_000]);
        assert_eq!(cuts(&[], 150_000), [0, 60_000, 120_000, 150_000]);
        // One runs over the minute, and the next starts before that one ends.
        let cues = [cue(1_000, 2_000), cue(59_000, 61_000), cue(60_500, 63_000), cue(63_000, 64_000)];
        assert_eq!(cuts(&cues, 200_000), [0, 63_000, 123_000, 183_000, 200_000]);
        // One that is there all the time keeps the track in one piece.
        assert_eq!(cuts(&[cue(0, 500_000), cue(70_000, 71_000)], 400_000), [0, 400_000]);
        // Every cue is in exactly one piece.
        let cues: Vec<Cue> = (0..500).map(|n| cue(n * 1_700, n * 1_700 + 2_500)).collect();
        for cues in [&cues[..], &cues[..100]] {
            let cuts = cuts(cues, 900_000);
            let pieces: String = cuts.windows(2).map(|p| piece(cues, p[0], p[1])).collect();
            assert_eq!(pieces.matches(" --> ").count(), cues.len());
        }
    }

    #[test]
    fn a_track_playlist_covers_the_video() {
        let text = track_playlist(&[cue(59_000, 61_250)], 100.5);
        assert_eq!(
            text,
            "#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:62\n#EXT-X-PLAYLIST-TYPE:VOD\n\
             #EXTINF:61.25,\n0-61250.vtt\n#EXTINF:39.25,\n61250-100500.vtt\n#EXT-X-ENDLIST\n"
        );
        assert_eq!(
            piece(&[cue(59_000, 61_250)], 0, 61_250),
            "WEBVTT\nX-TIMESTAMP-MAP=MPEGTS:0,LOCAL:00:00:00.000\n\n00:59.000 --> 01:01.250\n59000\n"
        );
        assert!(piece(&[], 0, 1).starts_with("WEBVTT\nX-TIMESTAMP-MAP="));
        assert_eq!(times("0-61250.vtt"), Some((0, 61_250)));
        assert!(["index.m3u8", "0.vtt", "a-b.vtt", "0-1"].iter().all(|name| times(name).is_none()));
    }

    #[test]
    fn a_master_playlist_lists_the_tracks_and_finds_its_streams() {
        let master = b"#EXTM3U\n#EXT-X-VERSION:7\n\
            #EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID=\"audio\",NAME=\"Audio\",URI=\"audio/index.m3u8\"\n\
            #EXT-X-STREAM-INF:BANDWIDTH=1,AUDIO=\"audio\"\n720p/index.m3u8\n";
        let own = Url::parse("https://t.example/api/video/captioned/v/s/master.m3u8").unwrap();
        let at = Url::parse("https://t.example/media/video/a/hls/master.m3u8").unwrap();
        let tracks = [track("ja", "字幕 \"A\"\n", true), track("en", "字幕 ”A”", false)];
        let text = with_tracks(master, &at, &own, &tracks).unwrap();
        let read = m3u8_rs::parse_master_playlist_res(text.as_bytes()).unwrap();
        assert_eq!(read.variants[0].subtitles.as_deref(), Some(GROUP));
        assert_eq!(own.join(&read.variants[0].uri).unwrap().path(), "/media/video/a/hls/720p/index.m3u8");
        assert!(!read.variants[0].uri.contains("t.example"), "{text}");
        let sound = read.alternatives[0].uri.as_deref().unwrap();
        assert_eq!(own.join(sound).unwrap().path(), "/media/video/a/hls/audio/index.m3u8");
        let listed: Vec<_> =
            read.alternatives[1..].iter().map(|t| (t.name.as_str(), t.default, t.autoselect)).collect();
        assert_eq!(listed, [("字幕 ”A”", true, true), ("字幕 ”A” (en)", false, true)]);

        // Media on an origin of its own is named in full; without tracks no group is.
        let at = Url::parse("https://cdn.example/video/a/hls/master.m3u8").unwrap();
        let text = with_tracks(master, &at, &own, &[]).unwrap();
        assert!(text.contains("\nhttps://cdn.example/video/a/hls/720p/index.m3u8\n") && !text.contains("SUBTITLES"));
        assert!(with_tracks(b"nothing", &at, &own, &[]).is_none());
    }
}
