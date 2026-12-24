//! The lower qualities of a stream on air, for viewers whose connection is
//! too slow for what the encoder sends.
//!
//! When an encoder connects, the job `live.ladder` (media role) is queued. It
//! reads the stream from the media server, makes the qualities of
//! `TOKULY_LIVE_LADDER` that are smaller than the stream's picture
//! ([`rungs`]; nothing is enlarged) with one ffmpeg, and publishes each to the
//! path `ladder/<short_id>/<height>p` of the same media server. Players get
//! them with the source in one playlist ([`crate::hls`]). They are pictures
//! only: the sound is the source's in every quality, so it does not change
//! with the picture.
//!
//! The stream itself, `live/<short_id>`, is not touched: its recording, and
//! with it rewinding, clips and the archive, and WebRTC playback have the
//! quality the encoder sent.
//!
//! # Who makes them
//!
//! One run at a time: it holds the stream's row by `ladder_run`, an ID of its
//! own, and says every [`RENEW_EVERY`] that it is alive (`ladder_seen_at`).
//! That ID is also its credential at the media server's hook: it may read the
//! source and publish the stream's qualities, and it is worthless once the
//! run has let go. A run ends with the encoder's connection; the next
//! connection queues the next one.
//!
//! `TOKULY_LIVE_LADDER_STREAMS` is how many runs a media worker does at once.
//! The job of a further stream waits in the queue, and its viewers have the
//! source alone until it is its turn.
use std::time::Duration;

use tokio::time::Instant;
use tokuly_core::{
    jobs::{self, EnqueueOptions},
    keys::secure_eq,
    prelude::*,
};
use tokuly_media::LiveRung;

use crate::{
    Live,
    config::Quality,
    events::{Ladder, LadderJob},
    streams,
};

/// How often a run says that it is alive, and looks at the stream.
const RENEW_EVERY: Duration = Duration::from_secs(10);
/// A run not heard of for this long is taken for dead.
const LAPSES_SECONDS: i64 = 30;
/// When to look again at a stream that is no larger than the smallest quality.
/// A browser starts small and grows within seconds, while its first viewers
/// wait for the playlist ([`crate::hls`]).
const LOOK_AGAIN: Duration = Duration::from_secs(3);
/// Pause after ffmpeg broke off, doubled each time up to the longest.
const PAUSE: Duration = Duration::from_secs(1);
const LONGEST_PAUSE: Duration = Duration::from_secs(60);
/// A run of ffmpeg this long was a good one: the pauses start over.
const GOOD_RUN: Duration = Duration::from_secs(60);

/// The path one lower quality is published to on the media server.
pub(crate) fn quality_path(short_id: &str, quality: &str) -> String {
    format!("ladder/{short_id}/{quality}")
}

/// The name of a quality, as in its path and in playback addresses.
pub(crate) fn quality_name(quality: Quality) -> String {
    format!("{}p", quality.height)
}

/// The short ID in the path of a lower quality.
fn short_id_of_path(path: &str) -> Option<&str> {
    let (short_id, quality) = path.strip_prefix("ladder/")?.split_once('/')?;
    quality.strip_suffix('p')?.parse::<u32>().ok()?;
    let stream_path = streams::media_path(short_id);
    streams::short_id_of_path(&stream_path).is_some().then_some(short_id)
}

/// The qualities smaller than a picture of `size`, with their own sizes: the
/// same shape, both sides even.
fn rungs(qualities: &[Quality], (width, height): (u32, u32)) -> Vec<(Quality, u32, u32)> {
    let short = width.min(height);
    qualities
        .iter()
        .filter(|quality| quality.height < short)
        .map(|quality| {
            let scale = f64::from(quality.height) / f64::from(short);
            let scaled = |side: u32| ((f64::from(side) * scale / 2.0).round() as u32 * 2).max(2);
            (*quality, scaled(width), scaled(height))
        })
        .collect()
}

/// Why ffmpeg was stopped or stopped.
enum Outcome {
    /// The source ended.
    Ended,
    /// The picture has grown: there is room for more qualities.
    Grown,
    /// The run lost the stream.
    LetGo,
    Broke(AppError),
}

impl Live {
    /// Queues the making of a stream's lower qualities, in the transaction
    /// that notes its encoder.
    pub(crate) async fn queue_ladder(&self, tx: &mut streams::Tx<'_>, stream_id: Uuid) -> AppResult<()> {
        if self.cfg.qualities().is_empty() {
            return Ok(());
        }
        jobs::enqueue(tx, Ladder, &LadderJob { stream_id }, EnqueueOptions::default()).await
    }

    async fn queue_ladder_later(&self, stream_id: Uuid, pause: Duration) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let options = EnqueueOptions { run_at: Some(now() + pause) };
        jobs::enqueue(&mut tx, Ladder, &LadderJob { stream_id }, options).await?;
        Ok(tx.commit().await?)
    }

    /// Makes the lower qualities of a stream for as long as its encoder is
    /// connected.
    pub async fn make_ladder(&self, job: LadderJob) -> AppResult<()> {
        let stream_id = job.stream_id;
        let qualities = self.cfg.qualities();
        if qualities.is_empty() {
            return Ok(());
        }
        // From the system's random source: it is a credential.
        let run = Uuid::new_v4();
        let mut tx = self.core.db.begin().await?;
        let free: Option<bool> = sqlx::query_scalar(
            "SELECT ladder_run IS NULL OR ladder_seen_at < now() - make_interval(secs => $2)
             FROM live_streams WHERE id = $1 AND status < 3 AND encoder_connected AND NOT suspended FOR UPDATE",
        )
        .bind(stream_id)
        .bind(LAPSES_SECONDS as f64)
        .fetch_optional(&mut *tx)
        .await?;
        match free {
            // Over, or the encoder is gone: its next connection queues a job.
            None => return Ok(()),
            Some(false) => {
                drop(tx);
                return self.queue_ladder_later(stream_id, Duration::from_secs(LAPSES_SECONDS as u64)).await;
            }
            Some(true) => {}
        }
        sqlx::query("UPDATE live_streams SET ladder_run = $2, ladder_seen_at = now() WHERE id = $1")
            .bind(stream_id)
            .bind(run)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;

        let followed = self.follow(stream_id, run, &qualities).await;
        sqlx::query(
            "UPDATE live_streams SET ladder_run = NULL, ladder_seen_at = NULL WHERE id = $1 AND ladder_run = $2",
        )
        .bind(stream_id)
        .bind(run)
        .execute(&self.core.db)
        .await?;
        if let Some(pause) = followed? {
            self.queue_ladder_later(stream_id, pause).await?;
        }
        Ok(())
    }

    /// Says that `run` is alive. `false`: it has no more to do (the encoder
    /// is gone, the stream is over) or another took its place.
    async fn renew_ladder(&self, stream_id: Uuid, run: Uuid) -> AppResult<bool> {
        let renewed = sqlx::query(
            "UPDATE live_streams SET ladder_seen_at = now()
             WHERE id = $1 AND ladder_run = $2 AND status < 3 AND encoder_connected AND NOT suspended",
        )
        .bind(stream_id)
        .bind(run)
        .execute(&self.core.db)
        .await?;
        Ok(renewed.rows_affected() == 1)
    }

    /// Keeps ffmpeg at the stream. Returns when to look again when the stream
    /// has no smaller quality yet, `None` when there is nothing left to do.
    async fn follow(&self, stream_id: Uuid, run: Uuid, qualities: &[Quality]) -> AppResult<Option<Duration>> {
        let Some(stream) = streams::find_by_id(&self.core, stream_id).await? else { return Ok(None) };
        let path = stream.media_path();
        let rtmp = self.cfg.internal_rtmp_url();
        let source = format!("{rtmp}/{path}?token={run}");
        let ffmpeg = self.media.ffmpeg();
        // The largest picture seen: what is made for it fits a smaller one too.
        let mut size = (0, 0);
        let mut pause = PAUSE;
        while self.renew_ladder(stream_id, run).await? {
            let Some(seen) = self.media_path(&path).await?.filter(|path| path.online) else {
                // Away for a moment; when it stays away the reconciler says so.
                tokio::time::sleep(PAUSE).await;
                continue;
            };
            size = larger(size, seen.size.unwrap_or_default());
            let wanted = rungs(qualities, size);
            if wanted.is_empty() {
                return Ok(Some(LOOK_AGAIN));
            }
            let outputs: Vec<LiveRung> = wanted
                .iter()
                .map(|(quality, width, height)| LiveRung {
                    width: *width,
                    height: *height,
                    max_bitrate_kbps: quality.max_kbps,
                    url: format!("{rtmp}/{}?token={run}", quality_path(&stream.short_id, &quality_name(*quality))),
                })
                .collect();
            let began = Instant::now();
            let limit = Duration::from_secs(self.cfg.max_hours.max(1) as u64 * 3600);
            let outcome = tokio::select! {
                encoded = ffmpeg.encode_live(&source, &outputs, limit) => match encoded {
                    Ok(()) => Outcome::Ended,
                    Err(error) => Outcome::Broke(error),
                },
                watched = self.watch_ladder(stream_id, run, &path, size, qualities) => watched?,
            };
            if began.elapsed() >= GOOD_RUN {
                pause = PAUSE;
            }
            match outcome {
                Outcome::LetGo => return Ok(None),
                Outcome::Grown => continue,
                // Reconnected, or gone: the next look says which.
                Outcome::Ended => {}
                // An encoder that leaves can cut ffmpeg off in the middle of a picture.
                Outcome::Broke(_) if matches!(self.media_path(&path).await, Ok(seen) if !seen.as_ref().is_some_and(|path| path.online)) =>
                    {}
                Outcome::Broke(error) => {
                    // Its addresses carry the run's ID.
                    let error = format!("{error:?}").replace(&run.to_string(), "…");
                    tracing::warn!(%stream_id, error, "the lower qualities of a stream broke off: trying again");
                }
            }
            tokio::time::sleep(pause).await;
            pause = (pause * 2).min(LONGEST_PAUSE);
        }
        Ok(None)
    }

    /// Renews the claim while ffmpeg works, until it has to stop.
    async fn watch_ladder(
        &self,
        stream_id: Uuid,
        run: Uuid,
        path: &str,
        size: (u32, u32),
        qualities: &[Quality],
    ) -> AppResult<Outcome> {
        loop {
            tokio::time::sleep(RENEW_EVERY).await;
            if !self.renew_ladder(stream_id, run).await? {
                return Ok(Outcome::LetGo);
            }
            // A media server that does not answer now has not grown the picture either.
            let seen = self.media_path(path).await.ok().flatten().and_then(|path| path.size).unwrap_or_default();
            if rungs(qualities, larger(size, seen)).len() > rungs(qualities, size).len() {
                return Ok(Outcome::Grown);
            }
        }
    }

    /// Whether `presented` is the credential of the run that makes the
    /// stream's lower qualities now.
    pub(crate) async fn makes_ladder(&self, stream_id: Uuid, presented: &str) -> AppResult<bool> {
        if Uuid::parse_str(presented).is_err() {
            return Ok(false);
        }
        let run: Option<Option<Uuid>> = sqlx::query_scalar("SELECT ladder_run FROM live_streams WHERE id = $1")
            .bind(stream_id)
            .fetch_optional(&self.core.db)
            .await?;
        Ok(run.flatten().is_some_and(|run| secure_eq(run.to_string().as_bytes(), presented.as_bytes())))
    }

    /// The path of the stream whose lower quality `path` is.
    pub(crate) fn stream_path_of_quality(path: &str) -> Option<String> {
        short_id_of_path(path).map(streams::media_path)
    }
}

/// The picture with the longer short side.
fn larger(a: (u32, u32), b: (u32, u32)) -> (u32, u32) {
    if b.0.min(b.1) > a.0.min(a.1) { b } else { a }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sizes(size: (u32, u32)) -> Vec<(u32, u32)> {
        let qualities: Vec<Quality> = ["720:2200", "480:1000", "240:350"].map(|text| text.parse().unwrap()).into();
        rungs(&qualities, size).into_iter().map(|(_, width, height)| (width, height)).collect()
    }

    #[test]
    fn only_what_is_smaller_than_the_source_is_made_in_its_shape() {
        assert_eq!(sizes((1920, 1080)), [(1280, 720), (854, 480), (426, 240)]);
        assert_eq!(sizes((1080, 1920)), [(720, 1280), (480, 854), (240, 426)], "a phone held upright");
        assert_eq!(sizes((1280, 720)), [(854, 480), (426, 240)], "the source's own height is not made again");
        assert_eq!(sizes((640, 360)), [(426, 240)]);
        assert_eq!(sizes((320, 180)), []);
        assert_eq!(sizes((0, 0)), [], "a stream whose size is not known yet");
    }

    #[test]
    fn the_paths_of_qualities_are_told_from_streams() {
        let quality = quality_name("480:1000".parse().unwrap());
        let path = quality_path("abcDEF12345", &quality);
        assert_eq!(path, "ladder/abcDEF12345/480p");
        assert_eq!(Live::stream_path_of_quality(&path).as_deref(), Some("live/abcDEF12345"));
        for other in ["live/abcDEF12345", "ladder/abcDEF12345", "ladder/abcDEF12345/x", "ladder/short/480p"] {
            assert_eq!(Live::stream_path_of_quality(other), None, "{other}");
        }
    }
}
