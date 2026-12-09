//! 推し活やライブを応援する、決定的なベクターSceneの公式スタンプ。
//!
//! Register `oshikatsu_pack` from `official::art::packs` to seed this pack.

use super::{
    art::{PackDesign, StampDesign},
    canvas::{Color, Scene, Shape, pt},
};

const INK: Color = Color::rgb(0x3d3453);
const WHITE: Color = Color::rgb(0xfffdfb);
const PINK: Color = Color::rgb(0xf278a8);
const ROSE: Color = Color::rgb(0xffc3d8);
const PURPLE: Color = Color::rgb(0x9b83d5);
const BLUE: Color = Color::rgb(0x6eb9e8);
const MINT: Color = Color::rgb(0x72cdb7);
const YELLOW: Color = Color::rgb(0xffd568);
const ORANGE: Color = Color::rgb(0xf29a61);

fn line(scene: &mut Scene, a: (f32, f32), b: (f32, f32), radius: f32, color: Color) {
    scene.paint(Shape::Capsule { from: pt(a.0, a.1), to: pt(b.0, b.1), radius }, color);
}

fn circle(scene: &mut Scene, x: f32, y: f32, radius: f32, color: Color) {
    scene.paint(Shape::Circle { center: pt(x, y), radius }, color);
}

fn polygon(scene: &mut Scene, points: &[(f32, f32)], rounding: f32, color: Color) {
    scene.paint(Shape::Polygon { points: points.iter().map(|&(x, y)| pt(x, y)).collect(), rounding }, color);
}

fn outlined_circle(scene: &mut Scene, x: f32, y: f32, radius: f32, fill: Color) {
    scene.paint_outlined(Shape::Circle { center: pt(x, y), radius }, fill, INK, 2.2);
}

fn outlined_polygon(scene: &mut Scene, points: &[(f32, f32)], rounding: f32, fill: Color) {
    scene.paint_outlined(
        Shape::Polygon { points: points.iter().map(|&(x, y)| pt(x, y)).collect(), rounding },
        fill,
        INK,
        2.0,
    );
}

fn heart(scene: &mut Scene, x: f32, y: f32, size: f32, color: Color) {
    let lobe = size * 0.5;
    let cy = y + size * 0.12;
    scene.paint(
        Shape::Union(vec![
            Shape::Circle { center: pt(x - lobe, cy - lobe), radius: lobe * 1.414 },
            Shape::Circle { center: pt(x + lobe, cy - lobe), radius: lobe * 1.414 },
            Shape::Polygon {
                points: vec![pt(x - size, cy), pt(x, cy - size), pt(x + size, cy), pt(x, cy + size)],
                rounding: 0.0,
            },
        ]),
        color,
    );
}

fn sparkle(scene: &mut Scene, x: f32, y: f32, size: f32, color: Color) {
    let thin = size * 0.25;
    scene.paint(
        Shape::Union(vec![
            Shape::Polygon {
                points: vec![pt(x - size, y), pt(x, y - thin), pt(x + size, y), pt(x, y + thin)],
                rounding: 0.4,
            },
            Shape::Polygon {
                points: vec![pt(x - thin, y), pt(x, y - size), pt(x + thin, y), pt(x, y + size)],
                rounding: 0.4,
            },
        ]),
        color,
    );
}

fn scene_for(index: usize) -> (Scene, Color) {
    let mut s = Scene::new();
    match index {
        0 => {
            // A bright penlight with a star-shaped glow.
            outlined_polygon(
                &mut s,
                &[(36.0, 24.0), (64.0, 24.0), (69.0, 35.0), (63.0, 59.0), (37.0, 59.0), (31.0, 35.0)],
                3.0,
                PINK,
            );
            polygon(&mut s, &[(36.0, 26.0), (64.0, 26.0), (67.0, 34.0), (33.0, 34.0)], 2.0, WHITE);
            line(&mut s, (40.0, 62.0), (60.0, 62.0), 3.0, INK);
            line(&mut s, (44.0, 68.0), (56.0, 68.0), 3.0, INK);
            sparkle(&mut s, 50.0, 44.0, 10.0, YELLOW);
            sparkle(&mut s, 23.0, 27.0, 5.0, PURPLE);
            sparkle(&mut s, 78.0, 48.0, 6.0, BLUE);
            (s, PINK)
        }
        1 => {
            // A handheld fan and its heart-shaped message.
            outlined_circle(&mut s, 50.0, 44.0, 29.0, ROSE);
            heart(&mut s, 50.0, 43.0, 15.0, PINK);
            line(&mut s, (50.0, 72.0), (50.0, 91.0), 3.0, INK);
            line(&mut s, (50.0, 72.0), (50.0, 91.0), 1.5, WHITE);
            sparkle(&mut s, 26.0, 30.0, 5.0, WHITE);
            sparkle(&mut s, 73.0, 55.0, 5.0, YELLOW);
            (s, ROSE)
        }
        2 => {
            // Concert ticket with a stage and spotlights.
            outlined_polygon(&mut s, &[(21.0, 28.0), (79.0, 28.0), (79.0, 72.0), (21.0, 72.0)], 5.0, WHITE);
            line(&mut s, (34.0, 31.0), (34.0, 69.0), 1.0, PURPLE);
            outlined_polygon(&mut s, &[(43.0, 56.0), (50.0, 43.0), (57.0, 56.0)], 1.0, PURPLE);
            line(&mut s, (43.0, 58.0), (57.0, 58.0), 1.8, INK);
            circle(&mut s, 50.0, 36.0, 3.0, YELLOW);
            sparkle(&mut s, 65.0, 39.0, 5.0, PINK);
            line(&mut s, (46.0, 63.0), (62.0, 63.0), 1.3, BLUE);
            (s, PURPLE)
        }
        3 => {
            // A pennant flag for cheering someone on.
            line(&mut s, (34.0, 17.0), (34.0, 84.0), 2.5, INK);
            outlined_polygon(&mut s, &[(38.0, 21.0), (79.0, 28.0), (68.0, 52.0), (38.0, 46.0)], 2.0, BLUE);
            heart(&mut s, 57.0, 36.0, 9.0, WHITE);
            outlined_circle(&mut s, 68.0, 68.0, 12.0, YELLOW);
            line(&mut s, (63.0, 68.0), (67.0, 72.0), 1.8, INK);
            line(&mut s, (67.0, 72.0), (74.0, 63.0), 1.8, INK);
            sparkle(&mut s, 23.0, 24.0, 5.0, PINK);
            (s, BLUE)
        }
        4 => {
            // A schedule calendar with an event marked by a heart.
            outlined_polygon(&mut s, &[(23.0, 31.0), (77.0, 31.0), (77.0, 77.0), (23.0, 77.0)], 4.0, WHITE);
            polygon(&mut s, &[(25.0, 33.0), (75.0, 33.0), (75.0, 45.0), (25.0, 45.0)], 2.0, PURPLE);
            line(&mut s, (37.0, 25.0), (37.0, 38.0), 2.0, INK);
            line(&mut s, (63.0, 25.0), (63.0, 38.0), 2.0, INK);
            for (x, y) in [(37.0, 55.0), (50.0, 55.0), (63.0, 55.0), (37.0, 67.0), (63.0, 67.0)] {
                circle(&mut s, x, y, 2.3, BLUE);
            }
            heart(&mut s, 50.0, 66.0, 7.0, PINK);
            (s, PURPLE)
        }
        5 => {
            // A gift bag with fan merchandise peeking out.
            outlined_polygon(&mut s, &[(27.0, 40.0), (73.0, 40.0), (69.0, 79.0), (31.0, 79.0)], 4.0, PINK);
            line(&mut s, (38.0, 43.0), (40.0, 29.0), 2.5, INK);
            line(&mut s, (40.0, 29.0), (60.0, 29.0), 2.5, INK);
            line(&mut s, (60.0, 29.0), (62.0, 43.0), 2.5, INK);
            heart(&mut s, 50.0, 58.0, 10.0, WHITE);
            outlined_circle(&mut s, 73.0, 28.0, 11.0, YELLOW);
            sparkle(&mut s, 73.0, 28.0, 5.0, WHITE);
            (s, PINK)
        }
        6 => {
            // A supportive message card with a small heart seal.
            outlined_polygon(&mut s, &[(22.0, 25.0), (78.0, 25.0), (78.0, 69.0), (22.0, 69.0)], 4.0, WHITE);
            polygon(&mut s, &[(24.0, 28.0), (76.0, 28.0), (50.0, 49.0)], 1.0, ROSE);
            line(&mut s, (24.0, 66.0), (43.0, 51.0), 1.4, PURPLE);
            line(&mut s, (76.0, 66.0), (57.0, 51.0), 1.4, PURPLE);
            outlined_circle(&mut s, 64.0, 68.0, 15.0, YELLOW);
            heart(&mut s, 64.0, 68.0, 9.0, PINK);
            (s, ROSE)
        }
        _ => {
            // A burst of stars to celebrate a successful fan moment.
            outlined_circle(&mut s, 50.0, 52.0, 27.0, PURPLE);
            sparkle(&mut s, 50.0, 52.0, 16.0, YELLOW);
            sparkle(&mut s, 23.0, 27.0, 7.0, PINK);
            sparkle(&mut s, 77.0, 29.0, 8.0, BLUE);
            sparkle(&mut s, 25.0, 76.0, 6.0, MINT);
            sparkle(&mut s, 77.0, 76.0, 6.0, ORANGE);
            circle(&mut s, 50.0, 17.0, 3.0, PINK);
            (s, PURPLE)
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
    let (scene, color) = scene_for(index);
    StampDesign { key, name, emoji, keywords, scene, raster: None, color }
}

/// The original, vector-drawn 推し活 pack.
pub fn oshikatsu_pack() -> PackDesign {
    PackDesign {
        key: "luna-oshikatsu-v1",
        name: "推し活エール!",
        description: "ペンライトやライブのきらめきで、推しへの応援と予定共有を楽しもう!",
        tags: &["公式", "推し活", "応援", "ライブ", "予定", "ファン"],
        stamps: vec![
            stamp("cheer-light", "全力応援!", "🎉", &["cheer", "support", "fan", "lightstick"], 0),
            stamp("love-fan", "だいすき!", "💖", &["love", "oshi", "heart", "fan"], 1),
            stamp("live-ticket", "ライブ楽しみ!", "🎫", &["live", "concert", "ticket", "music"], 2),
            stamp("cheer-flag", "ずっと応援!", "📣", &["cheer", "support", "flag", "応援"], 3),
            stamp("event-calendar", "予定あわせよ!", "🗓️", &["schedule", "calendar", "event", "plan"], 4),
            stamp("fan-merch", "グッズ買えた!", "🎁", &["goods", "merch", "shopping", "gift"], 5),
            stamp("fan-message", "気持ち届け!", "💌", &["message", "letter", "love", "support"], 6),
            stamp("star-moment", "最高の瞬間!", "🌟", &["star", "sparkle", "amazing", "celebrate"], 7),
        ],
    }
}
