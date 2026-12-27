//! Rewinding (DVR): the recording of a stream on air, as HLS.
//!
//! The media server records fragmented MP4, a fragment a second
//! ([`crate::recordings`]). A media segment of HLS is a stretch of such a file
//! as it is (RFC 8216, 3.3), so nothing is muxed here: the fragments are looked
//! up, and a playlist names stretches of them.
//!
//! ```text
//! {public_url}{api_path_prefix}/live/dvr/<short_id>/index.m3u8?start=<RFC 3339>&duration=<seconds>[&t=<playback token>]
//! …/live/dvr/<short_id>/<grant>/<file>/init.mp4            what comes before a file's first fragment
//! …/live/dvr/<short_id>/<grant>/<file>/<from>-<to>.m4s     the fragments between two places of a file
//! ```
//!
//! A player starts at a key frame, which may lie seconds before the moment
//! asked for: the playlist begins with it, `EXT-X-START` names the moment, and
//! `EXT-X-PROGRAM-DATE-TIME` says when each piece was.
//!
//! # Who may play what
//!
//! A file also holds what the encoder sent before the stream went on air, and
//! more than the DVR window. So no file is served as such, and every piece is
//! asked about by itself: the stream is on air and has DVR, whom the grant is
//! for may watch right now ([`Live::may_read`]), the piece is made of whole
//! fragments, and none of them is from before the stream went on air or before
//! the grant begins. A grant is what the playlist gives out: a keyed hash of the
//! stream, the viewer, where the playlist begins and when it runs out. It lets
//! someone who began at the edge of the window play on while the window moves.
use std::{
    collections::HashMap,
    fs::File,
    io::{BufReader, Seek, SeekFrom},
    path::PathBuf,
    sync::Arc,
    time::Duration,
};

use axum::{
    Router,
    body::Body,
    extract::{Path, RawQuery, State},
    http::{StatusCode, header},
    response::{IntoResponse, Response},
    routing::get,
};
use chrono::{DateTime, SubsecRound as _, TimeDelta, Utc};
use m3u8_rs::{Map, MediaPlaylist, MediaPlaylistType, MediaSegment, Start};
use moka::future::Cache;
use mp4_atom::{Atom as _, FourCC, Header, Moof, Moov, ReadAtom as _, ReadFrom as _};
use tokio::io::{AsyncReadExt as _, AsyncSeekExt as _};
use tokio_util::io::ReaderStream;
use tokuly_core::{
    ids::Ref,
    keys::{b64url, b64url_decode},
    prelude::*,
};

use crate::{
    Live,
    hls::{PLAYLIST, PLAYLIST_TYPE, answer, or_failed},
    hooks::parse_query,
    recordings,
    streams::{self, StreamRow},
};

/// A start this much before the DVR window is still served (clock skew,
/// a player that asks a moment late).
const SLACK_SECONDS: i64 = 30;
/// A piece ends at the first key frame after this long,
const PIECE: TimeDelta = TimeDelta::seconds(5);
/// or without one after this long.
const LONGEST_PIECE: TimeDelta = TimeDelta::seconds(10);
/// How much longer than its playlist a grant is good for: the time a player may be paused.
const PAUSED_FOR: TimeDelta = TimeDelta::hours(1);
/// How long the fragments of a file are remembered after they were last asked for.
const KNOWN_FOR: Duration = Duration::from_secs(600);
/// Label of the key grants are signed with.
const GRANT_LABEL: &str = "live/dvr";
const INIT: &str = "init.mp4";
/// Set in the flags of a sample that is not a key frame (ISO/IEC 14496-12, 8.8.3.1).
const NOT_SYNC: u32 = 0x0001_0000;

/// A `moof` and its `mdat`.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Fragment {
    /// Where it is in the file.
    at: u64,
    /// When it begins, counted from the start of the file.
    begins: TimeDelta,
    /// Its first key frame; without a picture, where it begins.
    key: Option<TimeDelta>,
}

/// Where the fragments of a file are. A file being recorded grows.
#[derive(Debug, Clone, Default)]
struct Index {
    /// Units a second, by track.
    timescales: Vec<(u32, u32)>,
    picture: Option<u32>,
    fragments: Vec<Fragment>,
    /// Up to where the file was read: the end of the last fragment.
    end: u64,
    /// When the last fragment ends.
    lasts: TimeDelta,
}

fn invalid(error: impl std::fmt::Display) -> std::io::Error {
    std::io::Error::new(std::io::ErrorKind::InvalidData, error.to_string())
}

fn seconds(units: u64, timescale: u32) -> TimeDelta {
    TimeDelta::microseconds((u128::from(units) * 1_000_000 / u128::from(timescale)) as i64)
}

impl Index {
    /// Reads on from where this one ends. What is not wholly written yet is left for the next time.
    fn read_on(mut self, path: &std::path::Path) -> std::io::Result<Self> {
        let file = File::open(path)?;
        let length = file.metadata()?.len();
        let mut file = BufReader::with_capacity(4096, file);
        file.seek(SeekFrom::Start(self.end))?;
        let mut at = self.end;
        let mut read: Option<Moof> = None;
        while at + 8 <= length {
            let header = Header::read_from(&mut file).map_err(invalid)?;
            let body = file.stream_position()?;
            // One without a size goes on to the end of the file, which is still being written.
            let Some(next) = header.size.and_then(|size| body.checked_add(size as u64)).filter(|next| *next <= length)
            else {
                break;
            };
            match header.kind {
                Moov::KIND => self.tracks(&Moov::read_atom(&header, &mut file).map_err(invalid)?),
                Moof::KIND => read = Some(Moof::read_atom(&header, &mut file).map_err(invalid)?),
                _ => {
                    file.seek_relative(next as i64 - body as i64)?;
                    if let Some(moof) = read.take_if(|_| header.kind == FourCC::new(b"mdat")) {
                        self.add(&moof);
                        self.end = next;
                    }
                }
            }
            if self.fragments.is_empty() && read.is_none() {
                self.end = next;
            }
            at = next;
        }
        Ok(self)
    }

    fn tracks(&mut self, moov: &Moov) {
        let tracks = moov.trak.iter().filter(|track| track.mdia.mdhd.timescale > 0);
        self.timescales = tracks.map(|track| (track.tkhd.track_id, track.mdia.mdhd.timescale)).collect();
        let picture = moov.trak.iter().find(|track| track.mdia.hdlr.handler == FourCC::new(b"vide"));
        self.picture = picture.map(|track| track.tkhd.track_id);
    }

    /// Adds the fragment that begins where the last one ended.
    fn add(&mut self, moof: &Moof) {
        let (mut begins, mut ends, mut key) = (None, self.lasts, None);
        for track in &moof.traf {
            let id = track.tfhd.track_id;
            let Some(&(_, timescale)) = self.timescales.iter().find(|(of, _)| *of == id) else { continue };
            let Some(first) = track.tfdt.as_ref().map(|tfdt| tfdt.base_media_decode_time) else { continue };
            let mut at = first;
            for sample in track.trun.iter().flat_map(|run| run.samples.iter()) {
                let flags = sample.flags.or(track.tfhd.default_sample_flags).unwrap_or_default();
                if self.picture == Some(id) && key.is_none() && flags & NOT_SYNC == 0 {
                    key = Some(seconds(at, timescale));
                }
                at += u64::from(sample.duration.or(track.tfhd.default_sample_duration).unwrap_or_default());
            }
            let first = seconds(first, timescale);
            begins = Some(begins.map_or(first, |begins: TimeDelta| begins.min(first)));
            ends = ends.max(seconds(at, timescale));
        }
        let begins = begins.unwrap_or(self.lasts);
        self.fragments.push(Fragment { at: self.end, begins, key: key.or(self.picture.is_none().then_some(begins)) });
        self.lasts = ends;
    }

    /// Where the fragment after `index` begins, in the file and in time.
    fn after(&self, index: usize) -> (u64, TimeDelta) {
        self.fragments.get(index + 1).map_or((self.end, self.lasts), |next| (next.at, next.begins))
    }

    /// When the fragments between two places of the file begin; `None` unless
    /// both are borders of fragments.
    fn begins(&self, from: u64, to: u64) -> Option<TimeDelta> {
        let first = self.fragments.binary_search_by_key(&from, |fragment| fragment.at).ok()?;
        let ends = to == self.end || self.fragments.binary_search_by_key(&to, |fragment| fragment.at).is_ok();
        (ends && to > from).then(|| self.fragments[first].begins)
    }
}

/// A fragment, or several that follow each other, by the clock.
#[derive(Debug, Clone, PartialEq)]
struct Piece {
    /// The file's name, without its ending.
    file: Arc<str>,
    from: u64,
    to: u64,
    begins: Time,
    ends: Time,
    key: Option<Time>,
}

fn fragments_of(file: &Arc<str>, start: Time, index: &Index) -> Vec<Piece> {
    let piece = |(number, fragment): (usize, &Fragment)| {
        let (to, ends) = index.after(number);
        Piece {
            file: file.clone(),
            from: fragment.at,
            to,
            begins: start + fragment.begins,
            ends: start + ends,
            key: fragment.key.map(|key| start + key),
        }
    };
    index.fragments.iter().enumerate().map(piece).collect()
}

/// Those of `fragments` (oldest first) a player needs for `[from, to)`: they
/// begin with a key frame.
fn needed(fragments: &[Piece], from: Time, to: Time) -> &[Piece] {
    let Some(at) = fragments.iter().position(|fragment| fragment.ends > from) else { return &[] };
    let before = fragments[..=at].iter().rev().take_while(|fragment| fragment.file == fragments[at].file);
    let first = before
        .zip(0..)
        .find(|(fragment, _)| fragment.key.is_some_and(|key| key <= from))
        .map(|(_, back)| at - back)
        .or_else(|| (at..fragments.len()).find(|index| fragments[*index].key.is_some()));
    let Some(first) = first else { return &[] };
    let count = fragments[first..].iter().take_while(|fragment| fragment.begins < to).count();
    &fragments[first..first + count]
}

/// Joins fragments to the pieces a player fetches, each with a key frame where there are enough of them.
fn pieces(fragments: &[Piece]) -> Vec<Piece> {
    let mut pieces: Vec<Piece> = Vec::new();
    for fragment in fragments {
        match pieces.last_mut() {
            Some(last)
                if last.file == fragment.file && {
                    let length = last.ends - last.begins;
                    length < PIECE || (fragment.key.is_none() && length < LONGEST_PIECE)
                } =>
            {
                last.to = fragment.to;
                last.ends = fragment.ends;
            }
            _ => pieces.push(fragment.clone()),
        }
    }
    pieces
}

fn as_seconds(length: TimeDelta) -> f64 {
    length.max(TimeDelta::zero()).as_seconds_f64()
}

/// The playlist of `fragments`, whose addresses are below `grant`, played from `from` on.
fn playlist_of(fragments: &[Piece], from: Time, grant: &str) -> MediaPlaylist {
    let pieces = pieces(fragments);
    // Between two files there may be a time without a recording, which takes no time in the player.
    let lead: f64 = fragments.iter().map(|fragment| as_seconds(fragment.ends.min(from) - fragment.begins)).sum();
    let longest = pieces.iter().map(|piece| as_seconds(piece.ends - piece.begins)).fold(1.0, f64::max);
    let mut before: Option<&Piece> = None;
    let mut segments = Vec::with_capacity(pieces.len());
    for piece in &pieces {
        let another = before.is_none_or(|before| before.file != piece.file);
        segments.push(MediaSegment {
            uri: format!("{grant}/{}/{}-{}.m4s", piece.file, piece.from, piece.to),
            duration: as_seconds(piece.ends - piece.begins) as f32,
            // The timestamps of every file begin anew.
            discontinuity: another && before.is_some(),
            map: another.then(|| Map { uri: format!("{grant}/{}/{INIT}", piece.file), ..Default::default() }),
            program_date_time: Some(piece.begins.fixed_offset()),
            ..Default::default()
        });
        before = Some(piece);
    }
    MediaPlaylist {
        version: Some(7),
        target_duration: longest.ceil() as u64,
        playlist_type: Some(MediaPlaylistType::Vod),
        start: (lead > 0.0).then(|| Start { time_offset: lead, precise: Some(true), other_attributes: HashMap::new() }),
        segments,
        end_list: true,
        ..Default::default()
    }
}

/// What a playlist lets its player fetch.
#[derive(Debug, Clone, PartialEq)]
struct Grant {
    viewer: Option<Uuid>,
    /// Nothing before this.
    from: Time,
}

fn grant_text(short_id: &str, claims: &str) -> String {
    format!("{short_id}.{claims}")
}

/// The files read lately.
pub(crate) struct Recorded(Cache<PathBuf, Arc<Index>>);

impl Recorded {
    pub(crate) fn new() -> Self {
        Self(Cache::builder().max_capacity(5_000).time_to_idle(KNOWN_FOR).build())
    }

    /// The fragments of a file, up to the place `to` or as far as it is written now.
    async fn index(&self, path: &std::path::Path, to: Option<u64>) -> Result<Arc<Index>, StatusCode> {
        let read = |known: Index| {
            let path = path.to_owned();
            async move {
                let read = tokio::task::spawn_blocking(move || known.read_on(&path)).await;
                read.map_err(std::io::Error::other).flatten().map(Arc::new)
            }
        };
        let failed = |error: &std::io::Error| {
            if error.kind() == std::io::ErrorKind::NotFound {
                return StatusCode::NOT_FOUND;
            }
            tracing::warn!(path = %path.display(), %error, "a recording was not read");
            StatusCode::SERVICE_UNAVAILABLE
        };
        // Players that rewind at once read a file they all need once.
        let known = self.0.try_get_with_by_ref(path, read(Index::default())).await.map_err(|error| failed(&error))?;
        let length = tokio::fs::metadata(path).await.map_err(|error| failed(&error))?.len();
        if length <= known.end || to.is_some_and(|to| to <= known.end) {
            return Ok(known);
        }
        let grown = read(known.as_ref().clone()).await.map_err(|error| failed(&error))?;
        self.0.insert(path.to_owned(), grown.clone()).await;
        Ok(grown)
    }
}

impl Live {
    /// Rewinding, to be mounted at `/live/dvr` of the public API, outside its
    /// authentication: a player presents a playback token, and then the grant
    /// it was given.
    pub fn dvr_routes(&self) -> Router {
        Router::new()
            .route("/{short_id}/index.m3u8", get(playlist))
            .route("/{short_id}/{grant}/{file}/{piece}", get(piece))
            .with_state(self.clone())
    }

    /// Where the recording of a stream on air is.
    pub(crate) fn dvr_url(&self, stream: &StreamRow) -> String {
        let cfg = &self.core.cfg;
        format!("{}{}/live/dvr/{}/{PLAYLIST}", cfg.public_url(), cfg.api_path_prefix(), stream.short_id)
    }

    fn grant(&self, short_id: &str, grant: &Grant, expires: Time) -> String {
        let viewer = grant.viewer.map_or_else(|| "-".to_owned(), |viewer| viewer.simple().to_string());
        let claims = format!("{}.{}.{viewer}", expires.timestamp(), grant.from.timestamp_micros());
        let mac = self.core.keys.mac(GRANT_LABEL, grant_text(short_id, &claims).as_bytes());
        format!("{claims}.{}", b64url(&mac[..16]))
    }

    /// What `text` lets its holder fetch of `short_id` right now.
    fn read_grant(&self, short_id: &str, text: &str) -> Option<Grant> {
        let (claims, tag) = text.rsplit_once('.')?;
        let tag = b64url_decode(tag).filter(|tag| tag.len() == 16)?;
        if !self.core.keys.verify_mac(GRANT_LABEL, grant_text(short_id, claims).as_bytes(), &tag) {
            return None;
        }
        let mut parts = claims.split('.');
        let expires: i64 = parts.next()?.parse().ok()?;
        let from = DateTime::from_timestamp_micros(parts.next()?.parse().ok()?)?;
        let viewer = match parts.next()? {
            "-" => None,
            viewer => Some(Uuid::parse_str(viewer).ok()?),
        };
        (expires > now().timestamp()).then_some(Grant { viewer, from })
    }

    /// The stream `short_id`, when it went on air and whom it is read for, if
    /// it can be rewound and `holder` may watch it right now.
    async fn rewindable(
        &self,
        short_id: &str,
        holder: Option<Uuid>,
    ) -> AppResult<Result<(StreamRow, Time, Option<Uuid>), StatusCode>> {
        if streams::short_id_of_path(&streams::media_path(short_id)).is_none() {
            return Ok(Err(StatusCode::NOT_FOUND));
        }
        let stream = streams::find(&self.core, &Ref::Short(short_id.to_owned())).await?;
        let Some(stream) = stream.filter(|stream| !stream.suspended && !stream.is_ended()) else {
            return Ok(Err(StatusCode::NOT_FOUND));
        };
        let Ok(viewer) = self.may_read(&stream, holder).await? else { return Ok(Err(StatusCode::FORBIDDEN)) };
        // Only the broadcast can be rewound, not the preview before it, which is recorded too.
        let on_air = stream.started_at.filter(|_| stream.is_live() && stream.dvr_enabled);
        Ok(on_air.map(|started_at| (stream, started_at, viewer)).ok_or(StatusCode::FORBIDDEN))
    }

    async fn rewind(&self, short_id: &str, query: &str) -> AppResult<Response> {
        let pairs = parse_query(query);
        let param = |name: &str| pairs.iter().find(|(key, _)| key == name).map(|(_, value)| value.as_str());
        let holder = param("t").and_then(|token| self.playback_token_viewer(short_id, token));
        let (stream, started_at, viewer) = match self.rewindable(short_id, holder).await? {
            Ok(found) => found,
            Err(status) => return Ok(status.into_response()),
        };
        let start = param("start").map(DateTime::parse_from_rfc3339).transpose();
        let duration = param("duration").map(str::parse::<f64>).transpose();
        let window = self.cfg.dvr_window_seconds + SLACK_SECONDS;
        let (Ok(Some(from)), Ok(duration)) = (start, duration) else {
            return Ok(StatusCode::BAD_REQUEST.into_response());
        };
        let from = from.with_timezone(&Utc);
        // Clients name times in milliseconds, so the first moment they can ask for is
        // `started_at` without its microseconds.
        if from < started_at.trunc_subsecs(3).max(now() - TimeDelta::seconds(window)) {
            return Ok(StatusCode::FORBIDDEN.into_response());
        }
        let longest = window as f64;
        let duration = duration.filter(|seconds| *seconds > 0.0).unwrap_or(longest).min(longest);
        let to = from + TimeDelta::milliseconds((duration * 1000.0) as i64);

        let files = recordings::segments(&self.cfg, &stream.short_id).await;
        if files.is_empty() {
            tracing::warn!(
                stream_id = %stream.id,
                "nothing is recorded of a stream on air: this process reads TOKULY_LIVE_RECORDINGS_DIR, where the media server writes"
            );
        }
        let mut fragments = Vec::new();
        for (index, file) in files.iter().enumerate() {
            let over = files.get(index + 1).is_some_and(|next| next.start <= from);
            let Some(name) = file.path.file_stem().and_then(|name| name.to_str()) else { continue };
            if over || file.start >= to {
                continue;
            }
            match self.recorded.index(&file.path, None).await {
                Ok(index) => fragments.extend(fragments_of(&name.into(), file.start, &index)),
                // Deleted meanwhile, or nothing in it yet.
                Err(_) => continue,
            }
        }
        fragments.retain(|fragment| fragment.begins >= started_at);
        let needed = needed(&fragments, from, to);
        let Some(first) = needed.first() else { return Ok(StatusCode::NOT_FOUND.into_response()) };
        let grant = Grant { viewer, from: first.begins };
        let expires = now() + TimeDelta::milliseconds((duration * 1000.0) as i64) + PAUSED_FOR;
        let mut body = Vec::new();
        playlist_of(needed, from, &self.grant(short_id, &grant, expires))
            .write_to(&mut body)
            .map_err(|error| AppError::internal(anyhow::anyhow!("playlist: {error}")))?;
        Ok(answer(PLAYLIST_TYPE, "no-store", Body::from(body)))
    }

    async fn recorded_piece(&self, short_id: &str, grant: &str, file: &str, piece: &str) -> AppResult<Response> {
        let Some(grant) = self.read_grant(short_id, grant) else { return Ok(StatusCode::FORBIDDEN.into_response()) };
        let (stream, started_at, _) = match self.rewindable(short_id, grant.viewer).await? {
            Ok(found) => found,
            Err(status) => return Ok(status.into_response()),
        };
        let name = format!("{file}.mp4");
        // A name that says a time is one of the media server's, and stays in the stream's folder.
        let Some(start) = recordings::segment_start(&name) else { return Ok(StatusCode::NOT_FOUND.into_response()) };
        let path = recordings::dir_of(&self.cfg, &stream.short_id).join(name);
        let range = if piece == INIT {
            None
        } else {
            let places = piece.strip_suffix(".m4s").and_then(|places| places.split_once('-'));
            let range = places.and_then(|(from, to)| Some((from.parse::<u64>().ok()?, to.parse::<u64>().ok()?)));
            let Some(range) = range else { return Ok(StatusCode::NOT_FOUND.into_response()) };
            Some(range)
        };
        let index = match self.recorded.index(&path, range.map_or(Some(0), |(_, to)| Some(to))).await {
            Ok(index) => index,
            Err(status) => return Ok(status.into_response()),
        };
        let (from, to) = match range {
            // The tracks: there is no picture and no sound in it.
            None => (0, index.fragments.first().map_or(index.end, |first| first.at)),
            Some((from, to)) => {
                let Some(begins) = index.begins(from, to) else { return Ok(StatusCode::NOT_FOUND.into_response()) };
                if start + begins < started_at.max(grant.from) {
                    return Ok(StatusCode::FORBIDDEN.into_response());
                }
                (from, to)
            }
        };
        let opened = async {
            let mut file = tokio::fs::File::open(&path).await?;
            file.seek(SeekFrom::Start(from)).await?;
            std::io::Result::Ok(file)
        };
        let Ok(file) = opened.await else { return Ok(StatusCode::NOT_FOUND.into_response()) };
        let length = to - from;
        let body = Body::from_stream(ReaderStream::with_capacity(file.take(length), 64 * 1024));
        let mut response = answer("video/mp4", "private, max-age=60", body);
        response.headers_mut().insert(header::CONTENT_LENGTH, length.into());
        Ok(response)
    }
}

async fn playlist(State(live): State<Live>, Path(short_id): Path<String>, RawQuery(query): RawQuery) -> Response {
    or_failed(live.rewind(&short_id, query.as_deref().unwrap_or_default()).await)
}

async fn piece(
    State(live): State<Live>,
    Path((short_id, grant, file, piece)): Path<(String, String, String, String)>,
) -> Response {
    or_failed(live.recorded_piece(&short_id, &grant, &file, &piece).await)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn at(seconds: f64) -> Time {
        DateTime::from_timestamp(1_800_000_000, 0).unwrap() + TimeDelta::milliseconds((seconds * 1000.0) as i64)
    }

    /// Fragments of a second from `start` on, with a key frame a little after the start of those `keys` names.
    fn file(name: &str, start: f64, count: usize, keys: impl Fn(usize) -> bool) -> Vec<Piece> {
        let fragments = (0..count).map(|index| Fragment {
            at: 1000 + index as u64 * 100,
            begins: TimeDelta::seconds(index as i64),
            key: keys(index).then(|| TimeDelta::milliseconds(index as i64 * 1000 + 33)),
        });
        let index = Index {
            fragments: fragments.collect(),
            end: 1000 + count as u64 * 100,
            lasts: TimeDelta::seconds(count as i64),
            ..Default::default()
        };
        fragments_of(&name.into(), at(start), &index)
    }

    fn written(playlist: &MediaPlaylist) -> String {
        let mut text = Vec::new();
        playlist.write_to(&mut text).unwrap();
        String::from_utf8(text).unwrap()
    }

    #[test]
    fn a_player_begins_at_the_key_frame_before_the_moment() {
        let fragments = file("a", 0.0, 20, |index| index % 4 == 0);
        let begins = |from: f64, to: f64| {
            let needed = needed(&fragments, at(from), at(to));
            (needed[0].begins, needed.last().unwrap().ends)
        };
        assert_eq!(begins(6.5, 9.0), (at(4.0), at(9.0)));
        // The key frame of this fragment is after the moment, so the one before it is needed.
        assert_eq!(begins(8.01, 8.5), (at(4.0), at(9.0)));
        assert_eq!(begins(8.04, 9.5), (at(8.0), at(10.0)));
        // What went before was cut off: from the first key frame there is.
        let cut = &fragments[5..];
        assert_eq!(needed(cut, at(6.5), at(12.0))[0].begins, at(8.0));
        assert!(needed(&fragments, at(20.0), at(30.0)).is_empty());
        assert!(needed(&file("b", 0.0, 5, |_| false), at(0.0), at(5.0)).is_empty());
    }

    #[test]
    fn a_time_without_a_recording_takes_none_in_the_player() {
        let mut fragments = file("a", 0.0, 6, |index| index % 2 == 0);
        fragments.extend(file("b", 60.0, 6, |index| index % 2 == 0));
        // Asked for in the gap: what comes after it, from its start.
        let after = needed(&fragments, at(30.0), at(65.0));
        assert_eq!(after[0].begins, at(60.0));
        assert!(playlist_of(after, at(30.0), "g").start.is_none());

        let both = needed(&fragments, at(3.5), at(63.0));
        let playlist = playlist_of(both, at(3.5), "g");
        assert_eq!(playlist.start.as_ref().unwrap().time_offset, 1.5);
        let text = written(&playlist);
        assert_eq!(text.matches("#EXT-X-MAP:").count(), 2, "{text}");
        assert_eq!(text.matches("#EXT-X-DISCONTINUITY\n").count(), 1, "{text}");
        assert!(text.contains(r#"URI="g/a/init.mp4""#) && text.contains(r#"URI="g/b/init.mp4""#), "{text}");
        assert!(text.contains("g/a/1200-1600.m4s") && text.contains("g/b/1000-1300.m4s"), "{text}");
        assert!(text.contains("#EXT-X-START:TIME-OFFSET=1.5,PRECISE=YES"), "{text}");
        assert!(text.ends_with("#EXT-X-ENDLIST\n"), "{text}");
    }

    #[test]
    fn pieces_end_before_a_key_frame_and_never_grow_long() {
        let lengths = |fragments: &[Piece]| -> Vec<i64> {
            let pieces = pieces(fragments);
            assert!(pieces.windows(2).all(|pair| pair[0].to == pair[1].from));
            pieces.iter().map(|piece| (piece.ends - piece.begins).num_seconds()).collect()
        };
        assert_eq!(lengths(&file("a", 0.0, 17, |index| index % 4 == 0)), [8, 8, 1]);
        assert_eq!(lengths(&file("a", 0.0, 25, |index| index == 0)), [10, 10, 5]);
        let playlist = playlist_of(&file("a", 0.0, 17, |index| index % 4 == 0), at(0.0), "g");
        assert_eq!(playlist.target_duration, 8);
    }

    #[test]
    fn only_whole_fragments_are_named() {
        let index = Index {
            fragments: [1000, 1100, 1200]
                .map(|at| Fragment { at, begins: TimeDelta::milliseconds(at as i64), key: None })
                .into(),
            end: 1300,
            ..Default::default()
        };
        assert_eq!(index.begins(1100, 1300), Some(TimeDelta::milliseconds(1100)));
        assert_eq!(index.begins(1000, 1100), Some(TimeDelta::milliseconds(1000)));
        for (from, to) in [(0, 1100), (1050, 1200), (1100, 1250), (1100, 1100), (1200, 1000), (1100, 1400)] {
            assert_eq!(index.begins(from, to), None, "{from}-{to}");
        }
    }
}
