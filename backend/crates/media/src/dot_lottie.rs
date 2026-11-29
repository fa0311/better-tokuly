//! What a dotLottie stamp may unpack to. A `.lottie` file is a ZIP archive
//! (a `manifest.json`, the animations' JSON, their images) that every viewer's
//! app unpacks, so a small upload that unpacks to gigabytes (a zip bomb)
//! would exhaust the memory of every tab that shows it. The archive is read
//! with the `zip` crate: its central directory first (entry count, declared
//! sizes), then every entry is unpacked into nothing through a capped reader,
//! since the declared sizes are the uploader's word. The archive must also
//! read the same to every unzipper: local headers that agree with the
//! central directory, no entries hidden from it or overlapping, no
//! duplicate names, and no name that points outside the archive (`../`).
//!
//! Every image in it, a file or a `data:` URL in an animation's assets, is
//! a pixel bomb when a few bytes declare a huge canvas: each viewer decodes
//! it to that size. Their headers are read with the `image` crate's limits
//! (nothing is decoded) and the declared size is checked.
use std::io::{Cursor, Read};

use base64::Engine as _;
use image::{ImageError, ImageReader, Limits};
use serde_json::Value;
use zip::ZipArchive;

/// Most entries an archive may hold (a manifest, a few animations, their images).
const MAX_ENTRIES: usize = 64;
/// Most bytes all entries may unpack to together.
const MAX_UNPACKED_BYTES: u64 = 16 * 1024 * 1024;
/// Most bytes one animation's JSON may unpack to: what a player parses at once.
const MAX_ANIMATION_BYTES: u64 = 8 * 1024 * 1024;
/// Most times larger the unpacked entries may be than the archive. Lottie
/// JSON packs well, but not by more than this; bombs pack by thousands.
const MAX_RATIO: u64 = 50;

/// Longest edge of one embedded image: far more than a stamp is shown at.
const MAX_IMAGE_EDGE: u32 = 4096;
/// Most pixels of one embedded image, and of all of them together (what a
/// viewer holds decoded).
const MAX_IMAGE_PIXELS: u64 = 4096 * 4096;
const MAX_TOTAL_PIXELS: u64 = 2 * MAX_IMAGE_PIXELS;

/// Why an archive is refused.
#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) enum Refused {
    /// Not a ZIP with a `manifest.json`, or not readable as one.
    NotDotLottie,
    /// Unpacks to more than a stamp may (what is too large).
    TooLarge(&'static str),
}

/// Checks a dotLottie archive and everything it unpacks to.
pub(crate) fn check(bytes: &[u8]) -> Result<(), Refused> {
    let mut archive = ZipArchive::new(Cursor::new(bytes)).map_err(|_| Refused::NotDotLottie)?;
    // An app that reads the local headers in order (a streaming unzipper)
    // would otherwise unpack what the checks below never see.
    archive.validate_header_consistency().map_err(|_| Refused::NotDotLottie)?;
    if archive.index_for_name("manifest.json").is_none() {
        return Err(Refused::NotDotLottie);
    }
    if archive.len() > MAX_ENTRIES {
        return Err(Refused::TooLarge("the archive has too many files"));
    }
    let allowed = MAX_UNPACKED_BYTES.min((bytes.len() as u64).saturating_mul(MAX_RATIO));
    // What the central directory declares, to refuse the obvious at once
    // (unknown when entries were written with data descriptors).
    if archive.decompressed_size().is_some_and(|declared| declared > u128::from(allowed)) {
        return Err(Refused::TooLarge("the archive unpacks to too much"));
    }
    // What the entries really unpack to.
    let (mut unpacked, mut pixels) = (0u64, 0u64);
    for index in 0..archive.len() {
        let entry = archive.by_index(index).map_err(|_| Refused::NotDotLottie)?;
        let name = entry.name().map_err(|_| Refused::NotDotLottie)?;
        if entry.enclosed_name().is_none() || name.starts_with('/') || name.contains('\\') {
            return Err(Refused::NotDotLottie);
        }
        let json = name.ends_with(".json");
        let limit = if json { MAX_ANIMATION_BYTES } else { allowed };
        let cap = limit.min(allowed - unpacked);
        let mut content = Vec::new();
        entry.take(cap + 1).read_to_end(&mut content).map_err(|_| Refused::NotDotLottie)?;
        let size = content.len() as u64;
        if size > cap {
            return Err(Refused::TooLarge(if size > limit && limit < allowed {
                "an animation is too large"
            } else {
                "the archive unpacks to too much"
            }));
        }
        unpacked += size;
        pixels += if json { embedded_pixels(&content)? } else { image_pixels(&content)? };
        if pixels > MAX_TOTAL_PIXELS {
            return Err(Refused::TooLarge("the images are too large together"));
        }
    }
    Ok(())
}

/// The pixels of the images an animation's assets carry as `data:` URLs
/// (`"assets": [{"p": "data:image/png;base64,…"}]`).
fn embedded_pixels(json: &[u8]) -> Result<u64, Refused> {
    let animation: Value = serde_json::from_slice(json).map_err(|_| Refused::NotDotLottie)?;
    let urls = animation["assets"].as_array().into_iter().flatten().filter_map(|asset| asset["p"].as_str());
    let mut pixels = 0;
    for url in urls.filter(|url| url.starts_with("data:")) {
        let (_, data) = url.split_once(";base64,").ok_or(Refused::NotDotLottie)?;
        let bytes = base64::engine::general_purpose::STANDARD.decode(data).map_err(|_| Refused::NotDotLottie)?;
        pixels += image_pixels(&bytes)?;
    }
    Ok(pixels)
}

/// The pixels an image declares, read from its header within the image
/// crate's limits; 0 for a file the crate does not read as an image.
fn image_pixels(bytes: &[u8]) -> Result<u64, Refused> {
    let Ok(mut reader) = ImageReader::new(Cursor::new(bytes)).with_guessed_format() else { return Ok(0) };
    if reader.format().is_none() {
        return Ok(0);
    }
    let mut limits = Limits::default();
    limits.max_image_width = Some(MAX_IMAGE_EDGE);
    limits.max_image_height = Some(MAX_IMAGE_EDGE);
    reader.limits(limits);
    let decoder = match reader.into_decoder() {
        Ok(decoder) => decoder,
        Err(ImageError::Limits(_)) => return Err(Refused::TooLarge("an image is too large")),
        // A format the image crate knows but this build does not read:
        // limited by its size only.
        Err(ImageError::Unsupported(_)) => return Ok(0),
        Err(_) => return Err(Refused::NotDotLottie),
    };
    let (width, height) = image::ImageDecoder::dimensions(&decoder);
    let pixels = u64::from(width) * u64::from(height);
    if pixels > MAX_IMAGE_PIXELS {
        return Err(Refused::TooLarge("an image is too large"));
    }
    Ok(pixels)
}

#[cfg(test)]
mod tests {
    use std::io::Write as _;

    use zip::{ZipWriter, write::SimpleFileOptions};

    use super::*;

    const WAVE: &[u8] = include_bytes!("../tests/fixtures/lottie/wave.lottie");
    /// 200 MiB of one animation, packed into 200 KB.
    const BOMB: &[u8] = include_bytes!("../tests/fixtures/lottie/bomb.lottie");
    /// A 30 MiB entry whose headers say 1 KiB.
    const LYING: &[u8] = include_bytes!("../tests/fixtures/lottie/lying-sizes.lottie");
    /// A 109 KB PNG of 30,000 × 30,000 pixels (900 megapixels), stored as an
    /// image file and as a `data:` URL in the animation's assets.
    const PIXEL_BOMB: &[u8] = include_bytes!("../tests/fixtures/lottie/pixel-bomb.lottie");
    const PIXEL_BOMB_DATA_URL: &[u8] = include_bytes!("../tests/fixtures/lottie/pixel-bomb-data-url.lottie");

    /// A PNG of that size, black.
    fn png(width: u32, height: u32) -> Vec<u8> {
        let mut out = Cursor::new(Vec::new());
        image::GrayImage::new(width, height).write_to(&mut out, image::ImageFormat::Png).unwrap();
        out.into_inner()
    }

    fn with_data_url(png: &[u8]) -> Vec<u8> {
        let url = format!("data:image/png;base64,{}", base64::engine::general_purpose::STANDARD.encode(png));
        serde_json::json!({ "v": "5.7.4", "layers": [], "assets": [{ "id": "image_0", "e": 1, "p": url }] })
            .to_string()
            .into_bytes()
    }

    /// Bytes that do not pack (xorshift).
    fn noise(len: usize) -> Vec<u8> {
        let mut state = 0x2545_f491_4f6c_dd1du64;
        (0..len)
            .map(|_| {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                state as u8
            })
            .collect()
    }

    fn archive(entries: &[(&str, Vec<u8>)]) -> Vec<u8> {
        archive_with(entries, SimpleFileOptions::default())
    }

    /// Entries stored as they are: no packing ratio in the way of other limits.
    fn stored(entries: &[(&str, Vec<u8>)]) -> Vec<u8> {
        archive_with(entries, SimpleFileOptions::default().compression_method(zip::CompressionMethod::Stored))
    }

    fn archive_with(entries: &[(&str, Vec<u8>)], options: SimpleFileOptions) -> Vec<u8> {
        let mut zip = ZipWriter::new(Cursor::new(Vec::new()));
        for (name, data) in entries {
            zip.start_file(*name, options).unwrap();
            zip.write_all(data).unwrap();
        }
        zip.finish().unwrap().into_inner()
    }

    #[test]
    fn a_dot_lottie_animation_passes() {
        assert_eq!(check(WAVE), Ok(()));
        let images = archive(&[
            ("manifest.json", b"{}".to_vec()),
            ("animations/a.json", format!(r#"{{"v":"5.7.4","nm":"{}","layers":[]}}"#, "x".repeat(5000)).into_bytes()),
            // Image data barely packs.
            ("images/a.png", noise(100_000)),
        ]);
        assert_eq!(check(&images), Ok(()));
    }

    #[test]
    fn what_is_not_a_dot_lottie_is_refused() {
        assert_eq!(check(b"PK\x03\x04....manifest.json...."), Err(Refused::NotDotLottie));
        assert_eq!(check(b"manifest.json"), Err(Refused::NotDotLottie));
        assert_eq!(check(&archive(&[("other.json", b"{}".to_vec())])), Err(Refused::NotDotLottie));
        // Names that leave the archive.
        for name in ["../a.json", "/etc/a.json", "images\\..\\..\\a.png"] {
            let outside = archive(&[("manifest.json", b"{}".to_vec()), (name, b"{}".to_vec())]);
            assert_eq!(check(&outside), Err(Refused::NotDotLottie), "{name}");
        }
        // Two entries of one name: unzippers disagree on which one counts.
        let mut twice = archive(&[("manifest.json", b"{}".to_vec()), ("manifesX.json", b"{}".to_vec())]);
        for at in 0..twice.len() - 8 {
            if &twice[at..at + 8] == b"manifesX" {
                twice[at + 7] = b't';
            }
        }
        assert_eq!(check(&twice), Err(Refused::NotDotLottie));
    }

    #[test]
    fn zip_bombs_are_refused() {
        assert_eq!(check(BOMB), Err(Refused::TooLarge("the archive unpacks to too much")));
        // Its headers lie, the data does not: the read finds it.
        assert_ne!(check(LYING), Ok(()));
    }

    #[test]
    fn pixel_bombs_are_refused() {
        assert_eq!(check(PIXEL_BOMB), Err(Refused::TooLarge("an image is too large")));
        assert_eq!(check(PIXEL_BOMB_DATA_URL), Err(Refused::TooLarge("an image is too large")));
        // An image of a stamp's size passes, as a file and as a data: URL.
        let manifest = ("manifest.json", b"{}".to_vec());
        let small = archive(&[manifest.clone(), ("images/a.png", png(256, 256))]);
        assert_eq!(check(&small), Ok(()));
        let inline = archive(&[manifest.clone(), ("animations/a.json", with_data_url(&png(256, 256)))]);
        assert_eq!(check(&inline), Ok(()));
        // Each of these is allowed alone, not three at once.
        let edge = MAX_IMAGE_EDGE;
        let three = stored(&[
            manifest,
            ("images/a.png", png(edge, edge)),
            ("images/b.png", png(edge, edge)),
            ("animations/a.json", with_data_url(&png(edge, edge))),
        ]);
        assert_eq!(check(&three), Err(Refused::TooLarge("the images are too large together")));
        // A broken image or data: URL is not a dotLottie.
        let broken = archive(&[("manifest.json", b"{}".to_vec()), ("images/a.png", png(8, 8)[..40].to_vec())]);
        assert_eq!(check(&broken), Err(Refused::NotDotLottie));
        let not_json = archive(&[("manifest.json", b"{".to_vec())]);
        assert_eq!(check(&not_json), Err(Refused::NotDotLottie));
    }

    #[test]
    fn every_limit_is_its_own() {
        let many: Vec<(String, Vec<u8>)> = (0..=MAX_ENTRIES).map(|n| (format!("images/{n}.png"), vec![1])).collect();
        let mut entries: Vec<(&str, Vec<u8>)> = vec![("manifest.json", b"{}".to_vec())];
        entries.extend(many.iter().map(|(name, data)| (name.as_str(), data.clone())));
        assert_eq!(check(&archive(&entries)), Err(Refused::TooLarge("the archive has too many files")));

        // Packs 1000 to 1: under the size limits, over the ratio.
        let packed_well = archive(&[("manifest.json", b"{}".to_vec()), ("images/a.png", vec![0; 4 * 1024 * 1024])]);
        assert!(packed_well.len() < 64 * 1024);
        assert_eq!(check(&packed_well), Err(Refused::TooLarge("the archive unpacks to too much")));

        // Random bytes do not pack: a 10 MiB animation stays as large.
        let big = archive(&[("manifest.json", b"{}".to_vec()), ("animations/a.json", noise(10 * 1024 * 1024))]);
        assert_eq!(check(&big), Err(Refused::TooLarge("an animation is too large")));
    }
}
