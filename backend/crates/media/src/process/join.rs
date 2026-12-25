//! Several stored videos as one MP4 to keep ([`Media::join_videos`]).
//!
//! Each is first brought to one shape (frame, frame rate, sound), one after
//! the other, so that memory does not grow with their number; the joined copy
//! is then encoded once more, since pieces from different encoders cannot be
//! put behind each other as they are.
use std::path::Path;

use anyhow::Context as _;
use tokuly_core::{prelude::*, storage::Bucket};
use tokuly_proto::media::VideoInfo;

use super::ffmpeg::{self, Args, timeout_for};
use crate::{Media, assets};

/// Frames per second of a joined video.
const FRAME_RATE: u32 = 30;
/// Hertz and channels of its sound; silence where a piece has none.
const SAMPLE_RATE: &str = "48000";

impl Media {
    /// Puts the videos `asset_ids` one after the other, in this order, into
    /// one MP4 stored in the private bucket as `key`, for a domain that hands
    /// it to its owner ([`crate::download_url`]). Each fills a frame of `width`
    /// by `height`, what is over cut off at the edges. One that is not there to
    /// be shown any more is left out. Returns the file's size, `None` when
    /// nothing is left to join.
    ///
    /// Runs ffmpeg twice over the whole length: for a job of the media role.
    pub async fn join_videos(
        &self,
        asset_ids: &[Uuid],
        (width, height): (u32, u32),
        key: &str,
    ) -> AppResult<Option<u64>> {
        let failed = |e: std::io::Error| AppError::internal(anyhow::anyhow!("joining videos: {e}"));
        let work = self.scratch_dir(new_id()).map_err(super::ProcessError::into_app_error)?;
        let mut list = vec!["ffconcat version 1.0".to_owned()];
        for (index, asset_id) in asset_ids.iter().enumerate() {
            let Some(row) = assets::find(&self.core, *asset_id).await? else { continue };
            let Some(info) = row.video().filter(|_| row.is_playable() && !row.is_put_away()) else { continue };
            let piece = work.path().join(format!("{index}.mp4"));
            self.shape(&info, (width, height), &piece).await?;
            list.push(ffmpeg::concat_entry(&piece));
        }
        if list.len() == 1 {
            return Ok(None);
        }
        let pieces = work.path().join("pieces.txt");
        tokio::fs::write(&pieces, list.join("\n") + "\n").await.map_err(failed)?;
        let joined = work.path().join("joined.mp4");
        let input = Args::new().args(["-f", "concat", "-safe", "0", "-i"]).arg(&pieces).strip_metadata();
        let timeout = timeout_for(list.len() as f64);
        self.ffmpeg.encode_cut(input, "", &joined, timeout).await?;
        let size = tokio::fs::metadata(&joined).await.map_err(failed)?.len();
        self.core.storage.put_file(Bucket::Private, key, &joined, "video/mp4", None).await?;
        Ok(Some(size))
    }

    /// One piece, in the shape all of them have.
    async fn shape(&self, info: &VideoInfo, (width, height): (u32, u32), out: &Path) -> AppResult<()> {
        let source =
            self.cut_source(info).context("a playable video without a rendition").map_err(AppError::internal)?;
        let mut input = Args::new().arg("-i").arg(internal_media_url(&self.core, &source.video));
        input = match &source.audio {
            Some(audio) => input.arg("-i").arg(internal_media_url(&self.core, audio)),
            None => input.args(["-f", "lavfi", "-i"]).arg(format!("anullsrc=r={SAMPLE_RATE}:cl=stereo")),
        };
        // Picture and sound both go on for ever and are cut at one moment, or the pieces after it would drift
        // apart. Not `-shortest`: it cuts where ffmpeg's threads have got to, up to half a second late.
        let input = input
            .args(["-map", "0:v:0", "-map", "1:a:0", "-af", "apad", "-ar", SAMPLE_RATE, "-ac", "2", "-t"])
            .arg(format!("{:.6}", whole_frames(info.duration_seconds)));
        let frame = format!(
            "scale={width}:{height}:force_original_aspect_ratio=increase:flags=lanczos,crop={width}:{height},setsar=1,fps={FRAME_RATE},tpad=stop=-1:stop_mode=clone,"
        );
        self.ffmpeg.encode_cut(input, &frame, out, timeout_for(info.duration_seconds)).await
    }
}

/// A piece's length as a whole number of frames, at least one: what the next piece starts after.
fn whole_frames(seconds: f64) -> f64 {
    let rate = f64::from(FRAME_RATE);
    (seconds * rate).round().max(1.) / rate
}

/// The URL of a processed media file as this process reaches it: files in
/// the media bucket are read from the storage service directly instead of
/// through the public edge.
pub fn internal_media_url(core: &Core, public_url: &str) -> String {
    match core.storage.media_key(public_url) {
        Some(key) => {
            format!("{}/{}/{key}", core.cfg.s3_endpoint.trim_end_matches('/'), core.storage.bucket_name(Bucket::Media))
        }
        None => public_url.to_owned(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_piece_is_a_whole_number_of_frames_long() {
        for (seconds, frames) in [(2., 60.), (2.005, 60.), (2.021, 61.), (0.001, 1.)] {
            assert_eq!(whole_frames(seconds), frames / 30., "{seconds}");
        }
    }
}
