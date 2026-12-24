//! One clock for all qualities of a stream.
//!
//! A player that changes quality, or takes the sound from the source and the
//! picture from a lower quality, finds the same moment in the other playlist
//! by its dates (`EXT-X-PROGRAM-DATE-TIME`). All playlists of a stream must
//! therefore date the same media time alike (RFC 8216bis, 6.2.4).
//!
//! The media server does not know that its paths belong together. It dates
//! each by a clock of its own: when the first frame of that path arrived, plus
//! the media time since, set anew when that is five seconds behind
//! (`internal/ntpestimator` of MediaMTX). While an encoder lags, a lower
//! quality, which begins later, is dated seconds beside the source. A player
//! then takes the sound to lie elsewhere, waits for a part of it that is long
//! there, and never plays.
//!
//! The timestamps inside the files are the source's in every quality
//! ([`crate::ladder`]). So a segment of a lower quality gets the date the
//! source has at the segment's timestamp.
use std::{sync::Arc, time::Duration};

use axum::http::StatusCode;
use chrono::{DateTime, SecondsFormat, TimeDelta, Utc};
use futures::future::try_join_all;
use moka::future::Cache;
use mp4_atom::{Moof, Moov, ReadUntil};

use crate::Live;

const DATE: &str = "#EXT-X-PROGRAM-DATE-TIME:";
/// How long the source's dates are used: a new segment comes every two seconds.
const SOURCE_READ_FOR: Duration = Duration::from_secs(1);
/// How long what a file says is kept after its last use. The media server
/// dates the last two segments of a playlist only.
const FILES_KEPT_FOR: Duration = Duration::from_secs(60);

/// A moment of a stream: its date, and its timestamp in seconds.
type Moment = (DateTime<Utc>, f64);

/// What was read lately, by path and file. The media server never names two files alike.
pub(crate) struct Dates {
    timescales: Cache<String, u32>,
    begins: Cache<String, f64>,
    sources: Cache<String, Arc<Vec<Moment>>>,
    /// What a segment was dated, by its first file: its date does not change
    /// when the source's clock is set anew.
    given: Cache<String, DateTime<Utc>>,
}

impl Dates {
    pub(crate) fn new() -> Self {
        fn kept<T: Clone + Send + Sync + 'static>() -> Cache<String, T> {
            Cache::builder().max_capacity(20_000).time_to_idle(FILES_KEPT_FOR).build()
        }
        let sources = Cache::builder().max_capacity(10_000).time_to_live(SOURCE_READ_FOR).build();
        Self { timescales: kept(), begins: kept(), sources, given: kept() }
    }
}

/// A date in a media playlist.
struct Dated<'a> {
    line: usize,
    date: DateTime<Utc>,
    /// The first file of the segment it is the date of: its first part, or all of it.
    file: &'a str,
}

fn uri_in(line: &str) -> Option<&str> {
    line.split_once("URI=\"")?.1.split('"').next()
}

/// The dates of a media playlist, oldest first.
fn dated(playlist: &str) -> Vec<Dated<'_>> {
    let mut found = Vec::new();
    let mut date = None;
    for (index, line) in playlist.lines().enumerate() {
        if let Some(text) = line.strip_prefix(DATE) {
            date = DateTime::parse_from_rfc3339(text.trim()).ok().map(|date| (index, date.to_utc()));
            continue;
        }
        let file = if line.starts_with("#EXT-X-PART:") {
            uri_in(line)
        } else {
            Some(line).filter(|line| !line.is_empty() && !line.starts_with('#'))
        };
        if let (Some(file), Some((line, date))) = (file, date) {
            found.push(Dated { line, date, file });
        }
        if file.is_some() {
            date = None;
        }
    }
    found
}

/// The date of the timestamp `begins` by the source's clock: counted from the
/// last moment before it that has a date, or from the first there is.
fn date_at(source: &[Moment], begins: f64) -> Option<DateTime<Utc>> {
    // The same key frame begins a segment in both: rounding must not put it before its own date.
    const SAME_FRAME: f64 = 0.005;
    let (date, at) = source.iter().rfind(|(_, at)| *at <= begins + SAME_FRAME).or(source.first())?;
    Some(*date + TimeDelta::milliseconds(((begins - at) * 1000.0).round() as i64))
}

/// `playlist` with these dates in these lines.
fn with_dates(playlist: &str, dates: &[(usize, DateTime<Utc>)]) -> String {
    let mut text = String::with_capacity(playlist.len());
    for (index, line) in playlist.lines().enumerate() {
        match dates.iter().find(|(line, _)| *line == index) {
            Some((_, date)) => {
                text.push_str(DATE);
                text.push_str(&date.to_rfc3339_opts(SecondsFormat::Millis, true));
            }
            None => text.push_str(line),
        }
        text.push('\n');
    }
    text
}

impl Live {
    async fn file_of(&self, path: &str, file: &str) -> Result<Vec<u8>, StatusCode> {
        let body = self.ask_media_server(path, file, "").await?.bytes().await;
        Ok(body.map_err(|_| StatusCode::BAD_GATEWAY)?.to_vec())
    }

    /// The timestamp a file of a media playlist begins with, in seconds.
    async fn begins(&self, path: &str, playlist: &str, file: &str) -> Result<f64, StatusCode> {
        let unreadable = |error| {
            tracing::debug!(path, file, %error, "a file of the media server was not read");
            StatusCode::BAD_GATEWAY
        };
        let read = async {
            let map = playlist.lines().find_map(|line| uri_in(line.strip_prefix("#EXT-X-MAP:")?));
            let map = map.ok_or(StatusCode::BAD_GATEWAY)?;
            let timescale = self.hls.dates.timescales.try_get_with(format!("{path}/{map}"), async {
                let moov = Moov::read_until(&mut self.file_of(path, map).await?.as_slice()).map_err(unreadable)?;
                let track = moov.trak.first().filter(|track| track.mdia.mdhd.timescale > 0);
                Ok(track.ok_or(StatusCode::BAD_GATEWAY)?.mdia.mdhd.timescale)
            });
            let timescale = timescale.await.map_err(|status: Arc<StatusCode>| *status)?;
            let moof = Moof::read_until(&mut self.file_of(path, file).await?.as_slice()).map_err(unreadable)?;
            let begins = moof.traf.first().and_then(|track| track.tfdt.as_ref());
            Ok(begins.ok_or(StatusCode::BAD_GATEWAY)?.base_media_decode_time as f64 / f64::from(timescale))
        };
        let begins = self.hls.dates.begins.try_get_with(format!("{path}/{file}"), read).await;
        begins.map_err(|status: Arc<StatusCode>| *status)
    }

    /// The moments of the source that have a date now, oldest first.
    async fn source_moments(&self, path: &str) -> Result<Arc<Vec<Moment>>, StatusCode> {
        let read = async {
            let picture = self.media_server_playlist(path).await?.variants.into_iter().find(|one| !one.is_i_frame);
            let playlist = self.file_of(path, &picture.ok_or(StatusCode::BAD_GATEWAY)?.uri).await?;
            let playlist = String::from_utf8_lossy(&playlist);
            let moments = dated(&playlist).into_iter().map(async |segment| {
                Ok::<_, StatusCode>((segment.date, self.begins(path, &playlist, segment.file).await?))
            });
            Ok(Arc::new(try_join_all(moments).await?))
        };
        let moments = self.hls.dates.sources.try_get_with(path.to_owned(), read).await;
        moments.map_err(|status: Arc<StatusCode>| *status)
    }

    /// A media playlist of the quality at `path`, dated by the clock of the
    /// stream at `source`.
    pub(crate) async fn dated_as_source(&self, source: &str, path: &str, playlist: String) -> String {
        let dates = dated(&playlist).into_iter().map(async |segment| {
            let read = async {
                let (moments, begins) =
                    tokio::try_join!(self.source_moments(source), self.begins(path, &playlist, segment.file))?;
                date_at(&moments, begins).ok_or(StatusCode::NOT_FOUND)
            };
            let given = self.hls.dates.given.try_get_with(format!("{path}/{}", segment.file), read).await;
            given.map(|date| (segment.line, date))
        });
        match try_join_all(dates).await {
            Ok(dates) => with_dates(&playlist, &dates),
            // The source has just gone, and this quality goes with it.
            Err(status) => {
                tracing::debug!(path, %status, "a lower quality is dated by its own clock");
                playlist
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    // As MediaMTX 1.21 answers.
    const PLAYLIST: &str = r#"#EXTM3U
#EXT-X-MEDIA-SEQUENCE:5
#EXT-X-MAP:URI="a_init.mp4"
#EXT-X-GAP
#EXTINF:2.00000,
gap.mp4
#EXT-X-PROGRAM-DATE-TIME:2026-12-25T07:10:05.138+09:00
#EXTINF:2.00000,
a_seg6.mp4
#EXT-X-PROGRAM-DATE-TIME:2026-12-25T07:10:07.138+09:00
#EXT-X-PART:DURATION=0.20000,URI="a_part10.mp4",INDEPENDENT=YES
#EXT-X-PART:DURATION=0.20000,URI="a_part11.mp4"
#EXTINF:0.40000,
a_seg7.mp4
#EXT-X-PRELOAD-HINT:TYPE=PART,URI="a_part12.mp4"
"#;

    fn at(text: &str) -> DateTime<Utc> {
        text.parse().unwrap()
    }

    #[test]
    fn each_date_is_of_the_first_file_after_it() {
        let found = dated(PLAYLIST);
        let found: Vec<_> = found.iter().map(|one| (one.line, one.date, one.file)).collect();
        assert_eq!(
            found,
            [(6, at("2026-12-24T22:10:05.138Z"), "a_seg6.mp4"), (9, at("2026-12-24T22:10:07.138Z"), "a_part10.mp4")]
        );
    }

    #[test]
    fn a_segment_has_the_date_the_source_has_at_its_timestamp() {
        // The source's clock was set anew between the two.
        let source = [(at("2026-12-24T22:10:00Z"), 8.0), (at("2026-12-24T22:10:07Z"), 10.0)];
        for (begins, date) in [
            (8.0, "2026-12-24T22:10:00Z"),
            (9.5, "2026-12-24T22:10:01.500Z"),
            (9.999, "2026-12-24T22:10:06.999Z"),
            (12.0, "2026-12-24T22:10:09Z"),
            (4.0, "2026-12-24T22:09:56Z"),
        ] {
            assert_eq!(date_at(&source, begins), Some(at(date)), "{begins}");
        }
        assert_eq!(date_at(&[], 1.0), None);
    }

    #[test]
    fn only_the_dates_change() {
        let dates = [(9, at("2026-12-24T22:10:03.750Z"))];
        let text = with_dates(PLAYLIST, &dates);
        let expected = PLAYLIST.replace("2026-12-25T07:10:07.138+09:00", "2026-12-24T22:10:03.750Z");
        assert_eq!(text, expected);
    }
}
