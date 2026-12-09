//! Eight generated small animals for everyday conversations.

use super::{
    art::{Art, PackDesign, StampDesign},
    canvas::Color,
};

/// The pictures, by stamp key, in the pack's order.
pub const GENERATED_ASSETS: &[(&str, &[u8])] = &[
    ("hello-cat", include_bytes!("assets/small-animals/hello-cat.webp")),
    ("sleepy-fox", include_bytes!("assets/small-animals/sleepy-fox.webp")),
    ("thumbs-up-bear", include_bytes!("assets/small-animals/thumbs-up-bear.webp")),
    ("welcome-penguin", include_bytes!("assets/small-animals/welcome-penguin.webp")),
    ("thanks-rabbit", include_bytes!("assets/small-animals/thanks-rabbit.webp")),
    ("happy-turtle", include_bytes!("assets/small-animals/happy-turtle.webp")),
    ("warm-piglet", include_bytes!("assets/small-animals/warm-piglet.webp")),
    ("surprised-chick", include_bytes!("assets/small-animals/surprised-chick.webp")),
];

/// Each animal's main colour, in the pack's order.
const COLORS: [Color; 8] = [
    Color::rgb(0xfff8ed),
    Color::rgb(0xed9a52),
    Color::rgb(0xa96e4d),
    Color::rgb(0x8bc7da),
    Color::rgb(0xfff8ed),
    Color::rgb(0x8ab783),
    Color::rgb(0xf4a6a2),
    Color::rgb(0xf4cf65),
];

fn stamp(
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    index: usize,
) -> StampDesign {
    StampDesign { key, name, emoji, keywords, art: Art::Raster(GENERATED_ASSETS[index].1), color: COLORS[index] }
}

/// Builds an eight-stamp original small-animal pack for everyday conversations.
pub fn small_animals_pack() -> PackDesign {
    PackDesign {
        key: "small-animals",
        name: "ちいさな動物たち",
        description: "あいさつやお礼、応援に使える、個性豊かな小さな動物たちのスタンプです。",
        tags: &["公式", "画像生成", "動物", "日常", "あいさつ", "かわいい"],
        stamps: vec![
            stamp("hello-cat", "よろしくにゃ！", "🐱", &["hello", "greeting", "cat", "ねこ", "猫", "あいさつ"], 0),
            stamp("sleepy-fox", "おやすみなさい", "🦊", &["sleep", "goodnight", "fox", "きつね", "おやすみ"], 1),
            stamp("thumbs-up-bear", "いいね！", "🐻", &["great", "approve", "bear", "くま", "いいね"], 2),
            stamp("welcome-penguin", "いらっしゃい！", "🐧", &["welcome", "hello", "penguin", "ペンギン", "歓迎"], 3),
            stamp("thanks-rabbit", "ありがとう", "🐰", &["thanks", "gratitude", "rabbit", "うさぎ", "ありがとう"], 4),
            stamp("happy-turtle", "ゆっくりいこう", "🐢", &["slow", "relax", "turtle", "かめ", "ゆっくり"], 5),
            stamp("warm-piglet", "ほっとひと息", "🐷", &["comfort", "relax", "piglet", "ぶた", "ひとやすみ"], 6),
            stamp("surprised-chick", "えっ！？", "🐥", &["surprise", "shock", "chick", "ひよこ", "びっくり"], 7),
        ],
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pack_metadata_is_valid_and_asset_keys_are_unique() {
        let pack = small_animals_pack();
        assert_eq!(pack.key, "small-animals");
        assert_eq!(pack.stamps.len(), 8);
        assert!(pack.name.chars().count() <= 40);
        assert!(pack.description.chars().count() <= 500);
        assert!(pack.tags.len() <= 10);
        assert_eq!(GENERATED_ASSETS.len(), pack.stamps.len());
        for (stamp, (asset_key, _)) in pack.stamps.iter().zip(GENERATED_ASSETS) {
            assert_eq!(stamp.key, *asset_key);
            assert!(!stamp.name.is_empty() && stamp.name.chars().count() <= 40);
            assert!((1..=10).contains(&stamp.keywords.len()));
            assert!(stamp.keywords.iter().all(|word| word.chars().count() <= 24 && !word.contains(' ')));
        }
    }

    #[test]
    fn generated_pictures_are_512px_rgba_with_transparency() {
        for (_, bytes) in GENERATED_ASSETS {
            let image = image::load_from_memory(bytes).expect("valid embedded picture").into_rgba8();
            assert_eq!((image.width(), image.height()), (512, 512));
            assert!(image.pixels().any(|pixel| pixel.0[3] == 0), "image has transparent background");
            assert!(image.pixels().any(|pixel| pixel.0[3] > 0), "image has visible artwork");
        }
    }
}
