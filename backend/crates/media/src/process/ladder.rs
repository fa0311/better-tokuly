//! Choosing the HLS rendition ladder for a source video.
//!
//! Rungs are named after their short side (`1080p`, `720p`…), which is the
//! height of a landscape video and the *width* of a portrait one, so a phone
//! clip stays portrait at every quality. Nothing is ever upscaled: the top
//! rung is the source's own size (capped), and the standard rungs below it
//! follow.

/// The ladder's version, kept with every video (`media_assets.ladder_version`;
/// 0 is any from before versions were kept). Raise it when videos should look
/// or cost different from now on: `tokuly reprocess` finds by it what was made
/// before (`crate::remake`).
pub const VERSION: i32 = 1;

/// Length of an HLS segment; every rung has a keyframe at each multiple.
pub const SEGMENT_SECONDS: u32 = 4;

/// Short sides of the standard rungs, tallest first.
const STANDARD_RUNGS: [u32; 7] = [2160, 1440, 1080, 720, 480, 360, 240];

/// No rung is longer than this: hardware encoders and most decoders take
/// H.264 frames of at most this edge, so a wide 4K source gets a top rung
/// that fits instead of one that few devices play.
pub const MAX_LONG_EDGE: u32 = 4096;

/// A standard rung is only added below another when it is at least this
/// much smaller (in percent of the short side); closer ones waste storage.
const MIN_STEP_PERCENT: u32 = 80;

/// An exact frame rate, kept rational so NTSC rates stay precise.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FrameRate {
    pub numerator: u32,
    pub denominator: u32,
}

impl FrameRate {
    const COMMON: [FrameRate; 9] = [
        FrameRate { numerator: 24_000, denominator: 1001 },
        FrameRate { numerator: 24, denominator: 1 },
        FrameRate { numerator: 25, denominator: 1 },
        FrameRate { numerator: 30_000, denominator: 1001 },
        FrameRate { numerator: 30, denominator: 1 },
        FrameRate { numerator: 48, denominator: 1 },
        FrameRate { numerator: 50, denominator: 1 },
        FrameRate { numerator: 60_000, denominator: 1001 },
        FrameRate { numerator: 60, denominator: 1 },
    ];

    /// The constant output frame rate for a source: snapped to a standard
    /// rate when within 1% (phones record "30 fps" as 29.8–30.1), halved
    /// until it is at most 60.
    pub fn for_source(mut source: f64) -> Self {
        if !source.is_finite() || source < 1.0 {
            source = 30.0;
        }
        while source > 60.5 {
            source /= 2.0;
        }
        let nearest = Self::COMMON
            .iter()
            .copied()
            .min_by(|a, b| (a.as_f64() - source).abs().total_cmp(&(b.as_f64() - source).abs()))
            .expect("list is not empty");
        if (nearest.as_f64() - source).abs() <= source * 0.01 {
            nearest
        } else {
            Self { numerator: (source * 1000.0).round() as u32, denominator: 1000 }
        }
    }

    pub fn as_f64(self) -> f64 {
        f64::from(self.numerator) / f64::from(self.denominator)
    }

    /// Half the rate: every other frame, so keyframes still line up.
    pub fn halved(self) -> Self {
        if self.numerator.is_multiple_of(2) {
            Self { numerator: self.numerator / 2, denominator: self.denominator }
        } else {
            Self { numerator: self.numerator, denominator: self.denominator * 2 }
        }
    }

    /// The form ffmpeg takes (`30000/1001`).
    pub fn to_arg(self) -> String {
        format!("{}/{}", self.numerator, self.denominator)
    }

    /// Frames in one HLS segment.
    pub fn frames_per_segment(self) -> u32 {
        (self.as_f64() * f64::from(SEGMENT_SECONDS)).round().max(1.0) as u32
    }
}

/// One video rendition of the ladder.
#[derive(Debug, Clone, PartialEq)]
pub struct Rung {
    /// `1080p`, `720p`… (short side); also the directory name of the rendition.
    pub name: String,
    pub width: u32,
    pub height: u32,
    pub frame_rate: FrameRate,
    /// Ceiling for the encoder's rate control.
    pub max_bitrate_kbps: u32,
    /// x264 constant rate factor: quality target below the ceiling.
    pub crf: u32,
}

fn even(value: f64) -> u32 {
    ((value / 2.0).round() as u32 * 2).max(2)
}

/// What a ladder is encoded for: the settings and the purpose decide it
/// (`recipe::encode_target`).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Target {
    /// Short side of the top rung, at most.
    pub max_short_side: u32,
    /// Quality of the rungs from 720p up, on x264's CRF scale; the smaller
    /// ones, for bad connections, get one step less.
    pub crf: u32,
    /// Bitrate ceiling of a 1080p rung at up to 30 frames a second.
    pub max_kbps_1080p: u32,
}

/// Bitrate ceiling for H.264 at a given frame size, from the one at 1080p:
/// it scales sub-linearly with the pixel count (2.8 times as much at 2160p,
/// half at 720p, a tenth at 240p), and 40% more for high frame rates.
fn max_bitrate_kbps(at_1080p: u32, width: u32, height: u32, frame_rate: FrameRate) -> u32 {
    let relative_pixels = f64::from(width) * f64::from(height) / (1920.0 * 1080.0);
    let base = f64::from(at_1080p) * relative_pixels.powf(0.75);
    let boost = if frame_rate.as_f64() > 40.0 { 1.4 } else { 1.0 };
    ((base * boost / 50.0).round() * 50.0).max(250.0) as u32
}

/// The rungs for a source of `width`×`height` (display size), tallest first.
pub fn ladder(width: u32, height: u32, source_rate: f64, target: Target) -> Vec<Rung> {
    let (short, long) = (width.min(height).max(2), width.max(height).max(2));
    let portrait = height > width;
    let frame_rate = FrameRate::for_source(source_rate);

    // The short side of the source shrunk to the longest edge allowed (rounded down to even, so
    // that rounding never takes the long side past it).
    let fitting = if long > MAX_LONG_EDGE { (short * MAX_LONG_EDGE / long / 2 * 2).max(2) } else { short };
    let top = fitting.min(target.max_short_side);
    let mut short_sides = vec![top];
    for standard in STANDARD_RUNGS {
        let previous = *short_sides.last().expect("starts non-empty");
        if standard < top && standard * 100 <= previous * MIN_STEP_PERCENT {
            short_sides.push(standard);
        }
    }

    short_sides
        .into_iter()
        .map(|side| {
            let side = even(f64::from(side));
            let other = even(f64::from(long) * f64::from(side) / f64::from(short));
            let (width, height) = if portrait { (side, other) } else { (other, side) };
            // Small renditions exist for bad connections: 60 fps is wasted on them.
            let frame_rate = if side < 720 && frame_rate.as_f64() > 30.5 { frame_rate.halved() } else { frame_rate };
            Rung {
                name: format!("{side}p"),
                width,
                height,
                frame_rate,
                max_bitrate_kbps: max_bitrate_kbps(target.max_kbps_1080p, width, height, frame_rate),
                crf: if side >= 720 { target.crf } else { target.crf + 1 },
            }
        })
        .collect()
}

/// What a ladder costs next to one that stops at 1080p, by the frame size of
/// its top rung: 4 at 2160p, which is what it takes in time and storage.
/// Never below 1.
pub fn weight(rungs: &[Rung]) -> f64 {
    let top = rungs.iter().map(|rung| f64::from(rung.width) * f64::from(rung.height)).fold(0.0, f64::max);
    (top / (1920.0 * 1080.0)).max(1.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn up_to(max_short_side: u32) -> Target {
        Target { max_short_side, crf: 22, max_kbps_1080p: 10_000 }
    }

    fn summary(rungs: &[Rung]) -> Vec<(String, u32, u32)> {
        rungs.iter().map(|r| (r.name.clone(), r.width, r.height)).collect()
    }

    fn names(rungs: &[Rung]) -> Vec<&str> {
        rungs.iter().map(|r| r.name.as_str()).collect()
    }

    #[test]
    fn full_hd_gets_the_whole_ladder() {
        let rungs = ladder(1920, 1080, 30.0, up_to(1080));
        assert_eq!(
            summary(&rungs),
            vec![
                ("1080p".to_owned(), 1920, 1080),
                ("720p".to_owned(), 1280, 720),
                ("480p".to_owned(), 854, 480),
                ("360p".to_owned(), 640, 360),
                ("240p".to_owned(), 426, 240),
            ]
        );
        assert_eq!(rungs.iter().map(|r| r.max_bitrate_kbps).collect::<Vec<_>>(), vec![10_000, 5450, 2950, 1900, 1050]);
    }

    #[test]
    fn portrait_stays_portrait() {
        let rungs = ladder(1080, 1920, 30.0, up_to(1080));
        assert_eq!(summary(&rungs)[..2], [("1080p".to_owned(), 1080, 1920), ("720p".to_owned(), 720, 1280)]);
        assert!(rungs.iter().all(|r| r.height > r.width));
    }

    #[test]
    fn nothing_is_upscaled() {
        assert_eq!(
            names(&ladder(3840, 2160, 30.0, up_to(1080))),
            ["1080p", "720p", "480p", "360p", "240p"],
            "4K is capped at the top rung"
        );
        assert_eq!(
            names(&ladder(3840, 2160, 30.0, up_to(2160))),
            ["2160p", "1440p", "1080p", "720p", "480p", "360p", "240p"],
            "where the purpose takes it, 4K stays 4K"
        );
        assert_eq!(
            summary(&ladder(640, 360, 30.0, up_to(1080))),
            vec![("360p".to_owned(), 640, 360), ("240p".to_owned(), 426, 240)]
        );
        assert_eq!(summary(&ladder(320, 240, 30.0, up_to(1080))), vec![("240p".to_owned(), 320, 240)]);
        assert_eq!(summary(&ladder(200, 100, 30.0, up_to(1080))), vec![("100p".to_owned(), 200, 100)]);
        // 800p source: 720p is too close to be worth a rung of its own.
        assert_eq!(names(&ladder(1280, 800, 30.0, up_to(1080))), ["800p", "480p", "360p", "240p"]);
        assert_eq!(names(&ladder(1600, 900, 30.0, up_to(1080))), ["900p", "720p", "480p", "360p", "240p"]);
    }

    #[test]
    fn purposes_can_cap_the_ladder() {
        assert_eq!(names(&ladder(1920, 1080, 30.0, up_to(720))), ["720p", "480p", "360p", "240p"]);
        assert_eq!(names(&ladder(1080, 1920, 30.0, up_to(480))), ["480p", "360p", "240p"]);
    }

    #[test]
    fn odd_sizes_become_even() {
        let rungs = ladder(853, 479, 30.0, up_to(1080));
        assert!(rungs.iter().all(|r| r.width % 2 == 0 && r.height % 2 == 0), "{rungs:?}");
        assert_eq!((rungs[0].width, rungs[0].height), (854, 480));
    }

    #[test]
    fn frame_rates_snap_to_standards() {
        assert_eq!(FrameRate::for_source(29.97).to_arg(), "30000/1001");
        assert_eq!(FrameRate::for_source(30.02).to_arg(), "30/1");
        assert_eq!(FrameRate::for_source(59.94).to_arg(), "60000/1001");
        assert_eq!(FrameRate::for_source(120.0).to_arg(), "60/1");
        assert_eq!(FrameRate::for_source(15.0).to_arg(), "15000/1000");
        assert_eq!(FrameRate::for_source(0.0).to_arg(), "30/1");
        assert_eq!(FrameRate::for_source(f64::NAN).to_arg(), "30/1");
        assert_eq!(FrameRate::for_source(60.0).halved().to_arg(), "30/1");
        assert_eq!(FrameRate::for_source(59.94).halved().to_arg(), "30000/1001");
        assert_eq!(FrameRate::for_source(29.97).frames_per_segment(), 120);
    }

    #[test]
    fn high_frame_rates_are_kept_only_on_large_rungs() {
        let rungs = ladder(1920, 1080, 60.0, up_to(1080));
        let rates: Vec<f64> = rungs.iter().map(|r| r.frame_rate.as_f64()).collect();
        assert_eq!(rates, vec![60.0, 60.0, 30.0, 30.0, 30.0]);
        assert_eq!(rungs[0].max_bitrate_kbps, 14_000);
    }

    #[test]
    fn no_rung_is_longer_than_players_take() {
        let wide = ladder(5120, 2160, 30.0, up_to(2160));
        assert_eq!(summary(&wide)[..2], [("1728p".to_owned(), 4096, 1728), ("1080p".to_owned(), 2560, 1080)]);
        for (width, height) in [(7680, 3214), (3214, 7680), (4099, 2161), (8192, 100)] {
            let rungs = ladder(width, height, 30.0, up_to(2160));
            assert!(rungs.iter().all(|r| r.width.max(r.height) <= MAX_LONG_EDGE), "{rungs:?}");
        }
        assert_eq!(names(&ladder(4096, 2160, 30.0, up_to(2160)))[0], "2160p", "DCI 4K fits");
    }

    #[test]
    fn a_ladder_weighs_what_its_top_rung_does() {
        let weight = |width, height, top| super::weight(&ladder(width, height, 30.0, up_to(top)));
        assert_eq!((weight(3840, 2160, 2160), weight(2160, 3840, 2160)), (4.0, 4.0));
        assert_eq!((weight(3840, 2160, 1080), weight(1920, 1080, 2160), weight(320, 240, 2160)), (1.0, 1.0, 1.0));
    }

    #[test]
    fn the_settings_move_quality_and_ceiling() {
        let small = Target { max_short_side: 1080, crf: 25, max_kbps_1080p: 5000 };
        let rungs = super::ladder(1920, 1080, 30.0, small);
        assert_eq!(rungs.iter().map(|r| r.crf).collect::<Vec<_>>(), vec![25, 25, 26, 26, 26]);
        assert_eq!(rungs.iter().map(|r| r.max_bitrate_kbps).collect::<Vec<_>>(), vec![5000, 2700, 1500, 950, 500]);
    }
}
