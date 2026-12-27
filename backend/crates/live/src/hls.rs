//! HLS playback of a stream in several qualities.
//!
//! The media server serves one quality per path and knows nothing of the
//! others, so the playlist that lists them, and with it the viewer's session,
//! is made here, and everything below it is passed on:
//!
//! ```text
//! {public_url}{api_path_prefix}/live/hls/<short_id>/index.m3u8[?t=<playback token>][&player=<secret>]
//! …/live/hls/<short_id>/<session>/source/<file>      from the path live/<short_id>
//! …/live/hls/<short_id>/<session>/<height>p/<file>   from the path ladder/<short_id>/<height>p
//! ```
//!
//! The playlist is the media server's own for the source, with a line for
//! each lower quality ([`crate::ladder`]) that is there. All of them name the
//! source's sound, and all are dated by the source's clock
//! ([`crate::hls_dates`]). A quality that does not answer is left out: a
//! stream whose lower qualities nobody makes plays in its own.
//!
//! # Who may play
//!
//! What the media server asks its hook is asked here ([`Live::may_read`]):
//! when the playlist is requested, and again every [`ADMITTED_FOR`] for as
//! long as the session is used, so a viewer who loses access stops within
//! seconds. A session nobody used for [`IDLE_SECONDS`] is over. Sessions are
//! kept in Valkey with the time each was last used, and are how these viewers
//! are counted, from the first file a player fetches on: whoever only reads
//! the playlist, to see which qualities there are, watches nothing. A session
//! names the place it fills ([`crate::place`]), so a person or a player that
//! has several is one viewer.
//!
//! This server reads from the media server with its CDN secret
//! (`hlsCDNSecret`, which is the hook secret): such requests need no session
//! there and are not asked about. A media server that does not know the
//! secret would treat every request as a viewer of its own, so players are
//! then sent to it directly, for the source alone.
use std::time::Duration;

use axum::{
    Router,
    body::Body,
    extract::{Path, RawQuery, State},
    http::{StatusCode, header},
    response::{IntoResponse, Redirect, Response},
    routing::get,
};
use futures::future::join_all;
use m3u8_rs::{MasterPlaylist, Resolution, VariantStream};
use moka::future::Cache;
use tokio::time::Instant;
use tokuly_core::{
    ids::{Ref, random_base62},
    prelude::*,
};

use crate::{
    Live,
    config::Quality,
    hls_dates::Dates,
    hooks::parse_query,
    ladder::{quality_name, quality_path},
    place::Place,
    streams::{self, StreamRow},
};

/// What the source is called in addresses.
const SOURCE: &str = "source";
pub(crate) const PLAYLIST: &str = "index.m3u8";
pub(crate) const PLAYLIST_TYPE: &str = "application/vnd.apple.mpegurl";
/// How long a session that was let in is not asked about again.
const ADMITTED_FOR: Duration = Duration::from_secs(5);
/// A session unused for this long is over.
const IDLE_SECONDS: i64 = 60;
/// A session counts as a viewer for this long after its last use.
const WATCHING_SECONDS: i64 = 20;
/// How long the playlist waits for the lower qualities of a stream whose
/// encoder has just connected: players read it once.
const QUALITIES_WITHIN: Duration = Duration::from_secs(8);
/// An encoder has just connected for this long.
const JUST_CONNECTED_SECONDS: i64 = 20;
/// How long one quality may take to answer; it does at once unless it has just begun.
const QUALITY_ANSWERS_WITHIN: Duration = Duration::from_secs(3);
/// What the sound adds to a quality's bitrate, in bits per second.
const SOUND_BANDWIDTH: u64 = 160_000;

/// What passing playback on needs in each process.
pub(crate) struct Passing {
    http: reqwest::Client,
    /// Sessions let in lately, by stream and session.
    admitted: Cache<(String, String), ()>,
    /// What the playlists of the lower qualities are dated by.
    pub(crate) dates: Dates,
}

impl Passing {
    pub(crate) fn new() -> anyhow::Result<Self> {
        let http = reqwest::Client::builder()
            // Inside the deployment: never through the proxy the environment may name.
            .no_proxy()
            .redirect(reqwest::redirect::Policy::none())
            .connect_timeout(Duration::from_secs(5))
            // A playlist is held until the part it was asked for is there.
            .read_timeout(Duration::from_secs(20))
            .build()
            .map_err(|e| anyhow::anyhow!("http client of live playback: {e}"))?;
        let admitted = Cache::builder().max_capacity(100_000).time_to_live(ADMITTED_FOR).build();
        Ok(Self { http, admitted, dates: Dates::new() })
    }
}

/// The sessions of a stream by when each was last used.
fn sessions_key(stream: &StreamRow) -> String {
    format!("live:hls:{}", stream.id)
}

/// `<random>.<place>`.
fn new_session(place: &Place) -> String {
    format!("{}.{place}", random_base62(24))
}

fn place_of(session: &str) -> Place {
    session.split_once('.').map(|(_, place)| Place::from(place)).unwrap_or_default()
}

/// Whether `file` is the name of a playlist or segment of the media server.
fn is_file(file: &str) -> bool {
    let plain = file.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-' | b'.'));
    plain && !file.starts_with('.') && [".m3u8", ".mp4", ".m4s", ".ts"].iter().any(|end| file.ends_with(end))
}

/// The part of a player's query that is for the media server: which part of a
/// playlist it waits for.
fn delivery_directives(query: &str) -> String {
    let directives = query.split('&').filter(|pair| {
        pair.starts_with("_HLS_") && pair.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'='))
    });
    directives.collect::<Vec<_>>().join("&")
}

/// The codec of the sound among `codecs` (`avc1.640028,mp4a.40.2`).
fn sound_codec(codecs: &str) -> Option<&str> {
    const PICTURE: [&str; 8] = ["avc1", "avc3", "hvc1", "hev1", "av01", "vp08", "vp09", "dvh1"];
    codecs.split(',').map(str::trim).find(|codec| !codec.is_empty() && !PICTURE.iter().any(|of| codec.starts_with(of)))
}

/// The playlist of all qualities: the source's own, its addresses moved below
/// `session`, and the lower ones, which have the source's sound.
///
/// The best of the lower ones comes first: a player that knows nothing about
/// its connection yet begins with the first it reads, and at about 2 Mbit/s it
/// starts anywhere (Apple's authoring rules ask for the same).
fn all_qualities(mut playlist: MasterPlaylist, lower: Vec<(Quality, VariantStream)>, session: &str) -> MasterPlaylist {
    for sound in &mut playlist.alternatives {
        if let Some(uri) = &mut sound.uri {
            *uri = format!("{session}/{SOURCE}/{uri}");
        }
    }
    let of_source = playlist.variants.iter().find(|variant| !variant.is_i_frame).cloned();
    for variant in &mut playlist.variants {
        variant.uri = format!("{session}/{SOURCE}/{}", variant.uri);
    }
    let Some(source) = of_source else { return playlist };
    let sound = source.codecs.as_deref().and_then(sound_codec);
    if sound.is_some() && source.audio.is_none() {
        // The sound is inside the source's picture stream: a lower quality would be silent.
        return playlist;
    }
    let bandwidth = |quality: &Quality| u64::from(quality.max_kbps) * 1000 + SOUND_BANDWIDTH;
    // The media server says what the source took so far, which a still
    // picture makes little: it stays the best quality all the same.
    let most = lower.iter().map(|(quality, _)| bandwidth(quality)).max().unwrap_or(0);
    for variant in playlist.variants.iter_mut().filter(|variant| !variant.is_i_frame) {
        variant.bandwidth = variant.bandwidth.max(most + 1);
    }
    let lower = lower.into_iter().map(|(quality, variant)| VariantStream {
        uri: format!("{session}/{}/{}", quality_name(quality), variant.uri),
        bandwidth: bandwidth(&quality),
        average_bandwidth: None,
        codecs: variant.codecs.map(|picture| match sound {
            Some(sound) => format!("{picture},{sound}"),
            None => picture,
        }),
        audio: source.audio.clone(),
        ..variant
    });
    let mut variants: Vec<VariantStream> = lower.collect();
    let after_first = variants.len().min(1);
    variants.splice(after_first..after_first, std::mem::take(&mut playlist.variants));
    playlist.variants = variants;
    playlist
}

impl Live {
    /// HLS playback of streams in several qualities, to be mounted at
    /// `/live/hls` of the public API, outside its authentication: a player
    /// presents a playback token, and then the session it was given.
    pub fn playback_routes(&self) -> Router {
        Router::new()
            .route("/{short_id}/index.m3u8", get(playlist))
            .route("/{short_id}/{session}/{quality}/{file}", get(file))
            .with_state(self.clone())
    }

    /// Where the playlist of all qualities of a stream is.
    pub(crate) fn playlist_url(&self, stream: &StreamRow) -> String {
        let cfg = &self.core.cfg;
        format!("{}{}/live/hls/{}/{PLAYLIST}", cfg.public_url(), cfg.api_path_prefix(), stream.short_id)
    }

    /// Asks the media server for a file of one of its paths.
    pub(crate) async fn ask_media_server(
        &self,
        path: &str,
        file: &str,
        query: &str,
    ) -> Result<reqwest::Response, StatusCode> {
        let mut url = format!("{}/{path}/{file}", self.cfg.internal_hls_url());
        if !query.is_empty() {
            url = format!("{url}?{query}");
        }
        let answer = self.hls.http.get(url).bearer_auth(&self.cfg.hook_secret).send().await;
        let answer = answer.map_err(|error| {
            tracing::warn!(path, %error, "the media server did not answer a player's request");
            StatusCode::BAD_GATEWAY
        })?;
        match answer.status().as_u16() {
            200 => Ok(answer),
            404 => Err(StatusCode::NOT_FOUND),
            status => {
                tracing::debug!(path, file, status, "the media server refused a player's request");
                Err(StatusCode::BAD_GATEWAY)
            }
        }
    }

    pub(crate) async fn media_server_playlist(&self, path: &str) -> Result<MasterPlaylist, StatusCode> {
        let body = self.ask_media_server(path, PLAYLIST, "").await?.bytes().await;
        let body = body.map_err(|_| StatusCode::BAD_GATEWAY)?;
        m3u8_rs::parse_master_playlist_res(&body).map_err(|_| StatusCode::BAD_GATEWAY)
    }

    /// The lower qualities of a stream that answer now.
    async fn lower_qualities(&self, short_id: &str, wanted: &[Quality]) -> Vec<(Quality, VariantStream)> {
        let asked = wanted.iter().map(|quality| async move {
            let path = quality_path(short_id, &quality_name(*quality));
            let answer = tokio::time::timeout(QUALITY_ANSWERS_WITHIN, self.media_server_playlist(&path)).await;
            Some((*quality, answer.ok()?.ok()?.variants.into_iter().next()?))
        });
        join_all(asked).await.into_iter().flatten().collect()
    }

    /// Whether the stream's encoder connected moments ago.
    async fn just_connected(&self, stream: &StreamRow) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM live_ingest_sessions
             WHERE stream_id = $1 AND ended_at IS NULL AND started_at > now() - make_interval(secs => $2))",
        )
        .bind(stream.id)
        .bind(JUST_CONNECTED_SECONDS as f64)
        .fetch_one(&self.core.db)
        .await?)
    }

    /// A stream that may be played at all.
    async fn playable(&self, short_id: &str) -> AppResult<Option<StreamRow>> {
        if self.cfg.qualities().is_empty() || streams::short_id_of_path(&streams::media_path(short_id)).is_none() {
            return Ok(None);
        }
        let stream = streams::find(&self.core, &Ref::Short(short_id.to_owned())).await?;
        Ok(stream.filter(|stream| !stream.suspended && !stream.is_ended()))
    }

    async fn play(&self, short_id: &str, query: &str) -> AppResult<Response> {
        let Some(stream) = self.playable(short_id).await? else { return Ok(StatusCode::NOT_FOUND.into_response()) };
        let pairs = parse_query(query);
        let param = |name: &str| pairs.iter().find(|(key, _)| key == name).map(|(_, value)| value.as_str());
        let holder = param("t").and_then(|token| self.playback_token_viewer(short_id, token));
        let Ok(viewer) = self.may_read(&stream, holder).await? else {
            return Ok(StatusCode::FORBIDDEN.into_response());
        };
        let mut source = match self.media_server_playlist(&stream.media_path()).await {
            Ok(source) => source,
            Err(StatusCode::NOT_FOUND) => return Ok(StatusCode::NOT_FOUND.into_response()),
            Err(_) => return Ok(self.play_directly(&stream, query)),
        };
        if source.variants.iter().any(|variant| variant.uri.contains("session=")) {
            return Ok(self.play_directly(&stream, query));
        }
        // The media server's playlist names the size the picture had at first; a browser's grows.
        let now_sized = self.media_path(&stream.media_path()).await.ok().flatten().and_then(|path| path.size);
        if let Some(size) = now_sized {
            sized(&mut source, size);
        }
        let size = source.variants.iter().find_map(|variant| variant.resolution);
        let short_side = size.map_or(0, |size| size.width.min(size.height));
        let mut wanted = self.cfg.qualities();
        wanted.retain(|quality| u64::from(quality.height) < short_side);
        let until = Instant::now() + QUALITIES_WITHIN;
        let mut lower = self.lower_qualities(short_id, &wanted).await;
        if lower.len() < wanted.len() && self.just_connected(&stream).await? {
            while lower.len() < wanted.len() && Instant::now() < until {
                tokio::time::sleep(Duration::from_millis(500)).await;
                lower = self.lower_qualities(short_id, &wanted).await;
            }
        }

        let session = new_session(&Place::of(&self.core, viewer, param("player")));
        let mut body = Vec::new();
        all_qualities(source, lower, &session)
            .write_to(&mut body)
            .map_err(|error| AppError::internal(anyhow::anyhow!("playlist: {error}")))?;
        let key = sessions_key(&stream);
        let now = now().timestamp();
        redis::pipe()
            .cmd("ZREMRANGEBYSCORE")
            .arg(&key)
            .arg("-inf")
            .arg(now - IDLE_SECONDS)
            .ignore()
            .cmd("ZADD")
            .arg(&key)
            // It may be used from now on, and nobody watches with it yet.
            .arg(now - WATCHING_SECONDS - 1)
            .arg(&session)
            .ignore()
            .cmd("EXPIRE")
            .arg(&key)
            .arg(600)
            .ignore()
            .query_async::<()>(&mut self.core.cache.conn())
            .await?;
        Ok(answer(PLAYLIST_TYPE, "no-store", Body::from(body)))
    }

    /// Sends a player to the media server, which has the source alone.
    fn play_directly(&self, stream: &StreamRow, query: &str) -> Response {
        tracing::error!(
            "the media server does not take this server's requests for playback: players get the stream's own quality \
             only (its hlsCDNSecret, MTX_HLSCDNSECRET, must be TOKULY_LIVE_HOOK_SECRET, and TOKULY_MEDIAMTX_HLS_URL its address)"
        );
        let mut url = self.direct_hls_url(stream);
        if !query.is_empty() {
            url = format!("{url}?{query}");
        }
        Redirect::temporary(&url).into_response()
    }

    /// Whether `session` may go on; it is used now.
    async fn admit(&self, short_id: &str, session: &str) -> AppResult<bool> {
        let known = (short_id.to_owned(), session.to_owned());
        if self.hls.admitted.contains_key(&known) {
            return Ok(true);
        }
        let Some(stream) = self.playable(short_id).await? else { return Ok(false) };
        let viewer = place_of(session).viewer;
        let key = sessions_key(&stream);
        let mut conn = self.core.cache.conn();
        let used: Option<f64> = redis::cmd("ZSCORE").arg(&key).arg(session).query_async(&mut conn).await?;
        let now = now().timestamp();
        if !used.is_some_and(|used| now - used as i64 <= IDLE_SECONDS) || self.may_read(&stream, viewer).await?.is_err()
        {
            return Ok(false);
        }
        redis::pipe()
            .cmd("ZADD")
            .arg(&key)
            .arg("XX")
            .arg(now)
            .arg(session)
            .ignore()
            .cmd("EXPIRE")
            .arg(&key)
            .arg(600)
            .ignore()
            .query_async::<()>(&mut conn)
            .await?;
        self.hls.admitted.insert(known, ()).await;
        Ok(true)
    }

    /// The places of the sessions this server passes a stream on to.
    pub(crate) async fn passed_on_to(&self, stream: &StreamRow) -> AppResult<Vec<Place>> {
        if self.cfg.qualities().is_empty() {
            return Ok(Vec::new());
        }
        let sessions: Vec<String> = redis::cmd("ZRANGE")
            .arg(sessions_key(stream))
            .arg(now().timestamp() - WATCHING_SECONDS)
            .arg("+inf")
            .arg("BYSCORE")
            .query_async(&mut self.core.cache.conn())
            .await?;
        Ok(sessions.iter().map(|session| place_of(session)).collect())
    }
}

/// Names the size a stream's picture has now.
fn sized(source: &mut MasterPlaylist, (width, height): (u32, u32)) {
    for variant in source.variants.iter_mut().filter(|variant| variant.resolution.is_some()) {
        variant.resolution = Some(Resolution { width: width.into(), height: height.into() });
    }
}

pub(crate) fn answer(kind: &'static str, cache: &'static str, body: Body) -> Response {
    ([(header::CONTENT_TYPE, kind), (header::CACHE_CONTROL, cache)], body).into_response()
}

pub(crate) fn or_failed(result: AppResult<Response>) -> Response {
    result.unwrap_or_else(|error| {
        tracing::error!(%error, "live playback failed");
        StatusCode::SERVICE_UNAVAILABLE.into_response()
    })
}

async fn playlist(State(live): State<Live>, Path(short_id): Path<String>, RawQuery(query): RawQuery) -> Response {
    or_failed(live.play(&short_id, query.as_deref().unwrap_or_default()).await)
}

async fn file(
    State(live): State<Live>,
    Path((short_id, session, quality, file)): Path<(String, String, String, String)>,
    RawQuery(query): RawQuery,
) -> Response {
    let path = if quality == SOURCE { streams::media_path(&short_id) } else { quality_path(&short_id, &quality) };
    let known = quality == SOURCE || live.cfg.qualities().into_iter().any(|one| quality_name(one) == quality);
    if !known || !is_file(&file) {
        return StatusCode::NOT_FOUND.into_response();
    }
    match live.admit(&short_id, &session).await {
        Ok(true) => {}
        Ok(false) => return StatusCode::FORBIDDEN.into_response(),
        Err(error) => return or_failed(Err(error)),
    }
    let directives = delivery_directives(query.as_deref().unwrap_or_default());
    let found = match live.ask_media_server(&path, &file, &directives).await {
        Ok(found) => found,
        Err(status) => return status.into_response(),
    };
    if quality != SOURCE && file.ends_with(".m3u8") {
        let Ok(playlist) = found.text().await else { return StatusCode::BAD_GATEWAY.into_response() };
        let playlist = live.dated_as_source(&streams::media_path(&short_id), &path, playlist).await;
        return answer(PLAYLIST_TYPE, "no-store", Body::from(playlist));
    }
    let length = found.headers().get(header::CONTENT_LENGTH).cloned();
    let (kind, cache) = match file.rsplit_once('.').map(|(_, end)| end) {
        Some("m3u8") => (PLAYLIST_TYPE, "no-store"),
        Some("ts") => ("video/mp2t", "private, max-age=60"),
        _ => ("video/mp4", "private, max-age=60"),
    };
    let mut response = answer(kind, cache, Body::from_stream(found.bytes_stream()));
    if let Some(length) = length {
        response.headers_mut().insert(header::CONTENT_LENGTH, length);
    }
    response
}

#[cfg(test)]
mod tests {
    use super::*;

    fn read(text: &str) -> MasterPlaylist {
        m3u8_rs::parse_master_playlist_res(text.as_bytes()).unwrap()
    }

    fn written(playlist: &MasterPlaylist) -> String {
        let mut body = Vec::new();
        playlist.write_to(&mut body).unwrap();
        String::from_utf8(body).unwrap()
    }

    // As MediaMTX 1.22 answers.
    const OF_SOURCE: &str = r#"#EXTM3U
#EXT-X-VERSION:9
#EXT-X-INDEPENDENT-SEGMENTS

#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="audio2",DEFAULT=YES,AUTOSELECT=YES,URI="audio2_stream.m3u8"

#EXT-X-STREAM-INF:BANDWIDTH=812000,AVERAGE-BANDWIDTH=700000,CODECS="avc1.640028,mp4a.40.2",RESOLUTION=1920x1080,FRAME-RATE=30.000,AUDIO="audio"
video1_stream.m3u8
"#;
    const OF_QUALITY: &str = r#"#EXTM3U
#EXT-X-VERSION:9
#EXT-X-INDEPENDENT-SEGMENTS

#EXT-X-STREAM-INF:BANDWIDTH=1200000,AVERAGE-BANDWIDTH=900000,CODECS="avc1.4d401f",RESOLUTION=1280x720,FRAME-RATE=30.000
main_stream.m3u8
"#;

    fn lower() -> Vec<(Quality, VariantStream)> {
        ["720:2200", "240:350"].map(|text| (text.parse().unwrap(), read(OF_QUALITY).variants.remove(0))).into()
    }

    #[test]
    fn every_quality_is_listed_with_the_sound_of_the_source() {
        let playlist = all_qualities(read(OF_SOURCE), lower(), "s.-");
        let listed: Vec<(&str, u64)> = playlist.variants.iter().map(|v| (v.uri.as_str(), v.bandwidth)).collect();
        assert_eq!(
            listed,
            [
                ("s.-/720p/main_stream.m3u8", 2_360_000),
                // Better than what is made from it, however little it took so far.
                ("s.-/source/video1_stream.m3u8", 2_360_001),
                ("s.-/240p/main_stream.m3u8", 510_000),
            ]
        );
        assert!(playlist.variants.iter().all(|variant| variant.audio.as_deref() == Some("audio")));
        assert_eq!(playlist.variants[0].codecs.as_deref(), Some("avc1.4d401f,mp4a.40.2"));
        let text = written(&playlist);
        assert!(text.contains(r#"URI="s.-/source/audio2_stream.m3u8""#), "{text}");
        assert!(text.contains("#EXT-X-INDEPENDENT-SEGMENTS") && text.contains("RESOLUTION=1280x720"), "{text}");
    }

    #[test]
    fn a_picture_that_has_grown_is_named_by_its_size_now() {
        let mut source = read(&OF_SOURCE.replace("1920x1080", "320x180"));
        sized(&mut source, (1280, 720));
        assert!(written(&source).contains("RESOLUTION=1280x720"));
        let mut sound = read(&OF_SOURCE.replace("RESOLUTION=1920x1080,", ""));
        sized(&mut sound, (1280, 720));
        assert!(!written(&sound).contains("RESOLUTION"), "a stream without a picture has no size");
    }

    #[test]
    fn a_source_alone_stays_as_it_is() {
        let playlist = all_qualities(read(OF_SOURCE), Vec::new(), "s.-");
        assert_eq!(playlist.variants.len(), 1);
        assert!(playlist.variants[0].bandwidth == 812_000 && playlist.variants[0].uri.starts_with("s.-/source/"));
        // Sound muxed into the picture cannot be shared.
        let muxed = read(&OF_SOURCE.replace(r#",AUDIO="audio""#, ""));
        assert_eq!(all_qualities(muxed, lower(), "s.-").variants.len(), 1);
        // A silent stream has lower qualities too.
        let silent = all_qualities(read(OF_QUALITY), lower(), "s.-");
        assert_eq!((silent.variants.len(), silent.variants[0].codecs.as_deref()), (3, Some("avc1.4d401f")));
    }

    #[test]
    fn only_files_of_the_media_server_are_asked_for() {
        for file in ["video1_stream.m3u8", "0b1_audio2_init.mp4", "a_part12.mp4", "x-1.ts"] {
            assert!(is_file(file), "{file}");
        }
        for file in ["", ".m3u8", "..", "a/b.mp4", "a%2fb.mp4", "x.mp4?y", "x.html", "x"] {
            assert!(!is_file(file), "{file}");
        }
        assert_eq!(delivery_directives("t=1.x&_HLS_msn=12&_HLS_part=3&session=9"), "_HLS_msn=12&_HLS_part=3");
        assert_eq!(delivery_directives("_HLS_msn=1%26x"), "");
    }

    #[test]
    fn a_session_names_its_place() {
        let place = Place { viewer: Some(Uuid::now_v7()), player: Some("ab12".into()) };
        assert_eq!(place_of(&new_session(&place)), place);
        let unknown = Place::default();
        assert_eq!(place_of(&new_session(&unknown)), unknown);
        assert_ne!(new_session(&unknown), new_session(&unknown));
    }
}
