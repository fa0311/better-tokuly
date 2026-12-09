//! Generated visual assets and deterministic fallback scenes for a small-animal pack.
//!
//! The generated PNG masters are embedded in each stamp and use the same
//! raster normalization pipeline as the other official image pack. The Scene
//! drawings remain as deterministic previews and a source for visual tests.

use super::{
    art::{PackDesign, StampDesign},
    canvas::{Color, Scene, Shape, pt},
};

/// Generated transparent PNG masters, in the same order as the fallback scenes.
pub const GENERATED_ASSETS: &[(&str, &[u8])] = &[
    ("hello-cat", include_bytes!("../../assets/luna_visual/hello-cat.png")),
    ("sleepy-fox", include_bytes!("../../assets/luna_visual/sleepy-fox.png")),
    ("thumbs-up-bear", include_bytes!("../../assets/luna_visual/thumbs-up-bear.png")),
    ("welcome-penguin", include_bytes!("../../assets/luna_visual/welcome-penguin.png")),
    ("thanks-rabbit", include_bytes!("../../assets/luna_visual/thanks-rabbit.png")),
    ("happy-turtle", include_bytes!("../../assets/luna_visual/happy-turtle.png")),
    ("warm-piglet", include_bytes!("../../assets/luna_visual/warm-piglet.png")),
    ("surprised-chick", include_bytes!("../../assets/luna_visual/surprised-chick.png")),
];

const INK: Color = Color::rgb(0x51463f);
const CREAM: Color = Color::rgb(0xfff8ed);
const PINK: Color = Color::rgb(0xf4a6a2);
const BROWN: Color = Color::rgb(0xa96e4d);
const ORANGE: Color = Color::rgb(0xed9a52);
const BLUE: Color = Color::rgb(0x8bc7da);
const GREEN: Color = Color::rgb(0x8ab783);
const YELLOW: Color = Color::rgb(0xf4cf65);

fn dot(s: &mut Scene, x: f32, y: f32, r: f32, color: Color) {
    s.paint(Shape::Circle { center: pt(x, y), radius: r }, color);
}

fn ellipse(s: &mut Scene, x: f32, y: f32, rx: f32, ry: f32, color: Color) {
    s.paint(Shape::Ellipse { center: pt(x, y), rx, ry }, color);
}

fn line(s: &mut Scene, a: (f32, f32), b: (f32, f32), r: f32, color: Color) {
    s.paint(Shape::Capsule { from: pt(a.0, a.1), to: pt(b.0, b.1), radius: r }, color);
}

fn face(s: &mut Scene, y: f32, eye_gap: f32) {
    dot(s, 50.0 - eye_gap, y, 2.0, INK);
    dot(s, 50.0 + eye_gap, y, 2.0, INK);
    ellipse(s, 38.0, y + 7.0, 4.0, 2.0, PINK);
    ellipse(s, 62.0, y + 7.0, 4.0, 2.0, PINK);
    line(s, (47.0, y + 7.0), (50.0, y + 9.0), 1.0, INK);
    line(s, (50.0, y + 9.0), (53.0, y + 7.0), 1.0, INK);
}

fn character(index: usize) -> (Scene, Color) {
    let mut s = Scene::new();
    match index {
        0 => {
            s.paint(Shape::Ellipse { center: pt(50.0, 59.0), rx: 31.0, ry: 27.0 }, CREAM);
            s.paint(
                Shape::Polygon { points: vec![pt(23.0, 43.0), pt(26.0, 16.0), pt(45.0, 35.0)], rounding: 3.0 },
                CREAM,
            );
            s.paint(
                Shape::Polygon { points: vec![pt(55.0, 35.0), pt(74.0, 16.0), pt(77.0, 43.0)], rounding: 3.0 },
                CREAM,
            );
            ellipse(&mut s, 74.0, 58.0, 7.0, 12.0, CREAM);
            face(&mut s, 54.0, 8.0);
            ellipse(&mut s, 79.0, 47.0, 8.0, 11.0, CREAM);
            (s, CREAM)
        }
        1 => {
            ellipse(&mut s, 50.0, 67.0, 25.0, 17.0, ORANGE);
            s.paint(Shape::Ellipse { center: pt(50.0, 47.0), rx: 27.0, ry: 23.0 }, ORANGE);
            s.paint(
                Shape::Polygon { points: vec![pt(25.0, 39.0), pt(27.0, 16.0), pt(45.0, 31.0)], rounding: 2.0 },
                ORANGE,
            );
            s.paint(
                Shape::Polygon { points: vec![pt(55.0, 31.0), pt(73.0, 16.0), pt(75.0, 39.0)], rounding: 2.0 },
                ORANGE,
            );
            ellipse(&mut s, 50.0, 54.0, 17.0, 11.0, CREAM);
            line(&mut s, (38.0, 46.0), (44.0, 44.0), 1.8, INK);
            line(&mut s, (56.0, 44.0), (62.0, 46.0), 1.8, INK);
            dot(&mut s, 50.0, 54.0, 2.0, INK);
            (s, ORANGE)
        }
        2 => {
            ellipse(&mut s, 50.0, 65.0, 25.0, 19.0, BROWN);
            dot(&mut s, 29.0, 34.0, 13.0, BROWN);
            dot(&mut s, 71.0, 34.0, 13.0, BROWN);
            dot(&mut s, 29.0, 34.0, 6.5, PINK);
            dot(&mut s, 71.0, 34.0, 6.5, PINK);
            dot(&mut s, 50.0, 48.0, 27.0, BROWN);
            ellipse(&mut s, 50.0, 55.0, 14.0, 11.0, CREAM);
            face(&mut s, 48.0, 8.0);
            ellipse(&mut s, 79.0, 55.0, 7.0, 13.0, BROWN);
            line(&mut s, (76.0, 53.0), (83.0, 50.0), 1.3, INK);
            (s, BROWN)
        }
        3 => {
            ellipse(&mut s, 50.0, 66.0, 24.0, 18.0, CREAM);
            ellipse(&mut s, 50.0, 47.0, 23.0, 25.0, BLUE);
            ellipse(&mut s, 50.0, 62.0, 12.0, 17.0, CREAM);
            dot(&mut s, 32.0, 26.0, 12.0, BLUE);
            dot(&mut s, 68.0, 26.0, 12.0, BLUE);
            dot(&mut s, 43.0, 44.0, 1.8, INK);
            dot(&mut s, 57.0, 44.0, 1.8, INK);
            s.paint(
                Shape::Polygon { points: vec![pt(48.0, 49.0), pt(55.0, 49.0), pt(51.5, 54.0)], rounding: 1.0 },
                YELLOW,
            );
            ellipse(&mut s, 34.0, 54.0, 8.0, 3.0, BLUE);
            ellipse(&mut s, 66.0, 54.0, 8.0, 3.0, BLUE);
            (s, BLUE)
        }
        4 => {
            ellipse(&mut s, 50.0, 65.0, 24.0, 17.0, CREAM);
            ellipse(&mut s, 50.0, 46.0, 22.0, 23.0, CREAM);
            ellipse(&mut s, 33.0, 27.0, 7.0, 18.0, CREAM);
            ellipse(&mut s, 67.0, 27.0, 7.0, 18.0, CREAM);
            ellipse(&mut s, 33.0, 28.0, 3.0, 11.0, PINK);
            ellipse(&mut s, 67.0, 28.0, 3.0, 11.0, PINK);
            face(&mut s, 47.0, 7.0);
            line(&mut s, (25.0, 37.0), (17.0, 34.0), 1.2, INK);
            line(&mut s, (75.0, 37.0), (83.0, 34.0), 1.2, INK);
            (s, CREAM)
        }
        5 => {
            ellipse(&mut s, 50.0, 65.0, 29.0, 17.0, GREEN);
            ellipse(&mut s, 50.0, 47.0, 22.0, 20.0, GREEN);
            ellipse(&mut s, 50.0, 48.0, 14.0, 11.0, Color::rgb(0xc6d39a));
            dot(&mut s, 43.0, 43.0, 1.6, INK);
            dot(&mut s, 57.0, 43.0, 1.6, INK);
            line(&mut s, (47.0, 50.0), (50.0, 52.0), 0.9, INK);
            line(&mut s, (50.0, 52.0), (53.0, 50.0), 0.9, INK);
            for x in [35.0, 65.0, 45.0, 55.0] {
                ellipse(&mut s, x, 70.0, 4.0, 2.0, GREEN);
            }
            dot(&mut s, 80.0, 38.0, 5.0, YELLOW);
            (s, GREEN)
        }
        6 => {
            ellipse(&mut s, 50.0, 65.0, 24.0, 18.0, PINK);
            dot(&mut s, 34.0, 31.0, 10.0, PINK);
            dot(&mut s, 66.0, 31.0, 10.0, PINK);
            dot(&mut s, 34.0, 31.0, 5.0, Color::rgb(0xe88e8e));
            dot(&mut s, 66.0, 31.0, 5.0, Color::rgb(0xe88e8e));
            dot(&mut s, 50.0, 48.0, 25.0, PINK);
            dot(&mut s, 43.0, 47.0, 2.0, INK);
            dot(&mut s, 57.0, 47.0, 2.0, INK);
            ellipse(&mut s, 50.0, 55.0, 9.0, 6.0, Color::rgb(0xf6c2ad));
            dot(&mut s, 50.0, 54.0, 2.0, INK);
            (s, PINK)
        }
        _ => {
            ellipse(&mut s, 50.0, 61.0, 22.0, 22.0, YELLOW);
            dot(&mut s, 35.0, 36.0, 10.0, YELLOW);
            dot(&mut s, 65.0, 36.0, 10.0, YELLOW);
            ellipse(&mut s, 43.0, 57.0, 2.0, 4.0, INK);
            ellipse(&mut s, 57.0, 57.0, 2.0, 4.0, INK);
            dot(&mut s, 50.0, 65.0, 3.0, INK);
            ellipse(&mut s, 50.0, 83.0, 16.0, 5.0, BLUE);
            (s, YELLOW)
        }
    }
}

fn stamp(
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    index: usize,
) -> StampDesign {
    let (scene, color) = character(index);
    StampDesign { key, name, emoji, keywords, scene, raster: Some(GENERATED_ASSETS[index].1), color }
}

/// Builds an eight-stamp original small-animal pack for everyday conversations.
pub fn small_animals_pack() -> PackDesign {
    PackDesign {
        key: "luna-small-animals-v1",
        name: "ちいさな動物たち",
        description: "あいさつやお礼、応援に使える、個性豊かな小さな動物たちのスタンプです。",
        tags: &["公式", "動物", "日常", "あいさつ", "かわいい"],
        stamps: vec![
            stamp("hello-cat", "よろしくにゃ!", "🐱", &["hello", "greeting", "cat", "ねこ", "猫", "あいさつ"], 0),
            stamp("sleepy-fox", "おやすみなさい", "🦊", &["sleep", "goodnight", "fox", "きつね", "おやすみ"], 1),
            stamp("thumbs-up-bear", "いいね!", "🐻", &["great", "approve", "bear", "くま", "いいね"], 2),
            stamp("welcome-penguin", "いらっしゃい!", "🐧", &["welcome", "hello", "penguin", "ペンギン", "歓迎"], 3),
            stamp("thanks-rabbit", "ありがとう", "🐰", &["thanks", "gratitude", "rabbit", "うさぎ", "ありがとう"], 4),
            stamp("happy-turtle", "ゆっくりいこう", "🐢", &["slow", "relax", "turtle", "かめ", "ゆっくり"], 5),
            stamp("warm-piglet", "ほっとひと息", "🐷", &["comfort", "relax", "piglet", "ぶた", "ひとやすみ"], 6),
            stamp("surprised-chick", "えっ!?", "🐥", &["surprise", "shock", "chick", "ひよこ", "びっくり"], 7),
        ],
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pack_metadata_is_valid_and_asset_keys_are_unique() {
        let pack = small_animals_pack();
        assert_eq!(pack.key, "luna-small-animals-v1");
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
    fn generated_pngs_are_512px_rgba_with_transparency() {
        for (_, bytes) in GENERATED_ASSETS {
            let image = image::load_from_memory(bytes).expect("valid embedded PNG").into_rgba8();
            assert_eq!((image.width(), image.height()), (512, 512));
            assert!(image.pixels().any(|pixel| pixel.0[3] == 0), "image has transparent background");
            assert!(image.pixels().any(|pixel| pixel.0[3] > 0), "image has visible artwork");
        }
    }

    #[test]
    fn fallback_scenes_are_distinct_and_transparent_at_picker_size() {
        let pack = small_animals_pack();
        let renders: Vec<_> = pack.stamps.iter().map(|stamp| stamp.scene.render(48)).collect();
        for (i, image) in renders.iter().enumerate() {
            assert!(image.chunks_exact(4).any(|px| px[3] == 0), "scene {i} has transparent background");
            assert!(image.chunks_exact(4).any(|px| px[3] > 0), "scene {i} has visible art");
            assert!(renders[..i].iter().all(|other| other != image), "scene {i} duplicates an earlier sticker");
        }
    }
}
