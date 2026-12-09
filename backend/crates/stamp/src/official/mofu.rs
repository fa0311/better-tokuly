//! An image-generated mascot pack kept alongside the deterministic vector art.
use super::art::{Art, PackDesign, StampDesign};
use super::canvas::Color;

const BLUE: Color = Color::rgb(0x71b9e8);

fn stamp(
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    raster: &'static [u8],
) -> StampDesign {
    StampDesign { key, name, emoji, keywords, art: Art::Raster(raster), color: BLUE }
}

/// Eight original raster illustrations generated for the mofu mascot.
pub fn mofu_pack() -> PackDesign {
    PackDesign {
        key: "mofu-reactions",
        name: "もふねこのリアクション",
        description: "空色のもふねこが、毎日の返事をふわっと届けるよ！",
        tags: &["公式", "画像生成", "ねこ", "リアクション"],
        stamps: vec![
            stamp(
                "wave",
                "やっほー！",
                "👋",
                &["やあ", "こんにちは", "hello", "wave"],
                include_bytes!("assets/mofu/wave.webp"),
            ),
            stamp(
                "thumbs-up",
                "いいね！",
                "👍",
                &["いいね", "了解", "ok", "like"],
                include_bytes!("assets/mofu/thumbs-up.webp"),
            ),
            stamp("bow", "ありがとう", "🙏", &["ありがとう", "感謝", "thanks"], include_bytes!("assets/mofu/bow.webp")),
            stamp(
                "surprised",
                "えっ！？",
                "😲",
                &["びっくり", "えっ", "surprise", "wow"],
                include_bytes!("assets/mofu/surprised.webp"),
            ),
            stamp(
                "love",
                "だいすき",
                "💙",
                &["すき", "だいすき", "love", "heart"],
                include_bytes!("assets/mofu/love.webp"),
            ),
            stamp("cry", "かなしい", "😭", &["かなしい", "泣く", "sad", "cry"], include_bytes!("assets/mofu/cry.webp")),
            stamp(
                "sleep",
                "おやすみ",
                "😴",
                &["おやすみ", "ねむい", "sleep", "goodnight"],
                include_bytes!("assets/mofu/sleep.webp"),
            ),
            stamp(
                "sorry",
                "ごめんね",
                "🙇",
                &["ごめん", "ごめんね", "sorry"],
                include_bytes!("assets/mofu/sorry.webp"),
            ),
        ],
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::*;

    #[test]
    fn mofu_pack_has_valid_distinct_transparent_rasters() {
        let pack = mofu_pack();
        assert!(crate::validate::pack_name(pack.name).is_ok());
        assert!(crate::validate::description(pack.description).is_ok());
        assert_eq!(crate::validate::tags(pack.tags).unwrap().len(), pack.tags.len());
        assert_eq!(pack.stamps.len(), 8);
        let mut keys = HashSet::new();
        let mut renders = HashSet::new();
        for stamp in &pack.stamps {
            assert!(keys.insert(stamp.key));
            assert!(matches!(stamp.art, Art::Raster(_)));
            let text = crate::validate::stamp_text(stamp.name, stamp.emoji, stamp.keywords).unwrap();
            assert_eq!(text.keywords.len(), stamp.keywords.len());
            let pixels = stamp.render(48);
            assert_eq!(pixels[3], 0, "{}/{} keeps a transparent corner", pack.key, stamp.key);
            assert!(renders.insert(pixels), "{}/{} is visually duplicated", pack.key, stamp.key);
        }
    }
}
