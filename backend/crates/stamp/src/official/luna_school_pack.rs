//! Original vector stamps for everyday school life.
use super::{
    art::{PackDesign, StampDesign},
    canvas::{Color, Point, Scene, Shape, pt},
};

const INK: Color = Color::rgb(0x34445c);
const PAPER: Color = Color::rgb(0xfffdf5);
const BLUE: Color = Color::rgb(0x72c8e8);
const NAVY: Color = Color::rgb(0x536da8);
const YELLOW: Color = Color::rgb(0xffcf58);
const RED: Color = Color::rgb(0xf27a78);
const GREEN: Color = Color::rgb(0x6fbd91);
const PURPLE: Color = Color::rgb(0xa28bd0);

fn line(scene: &mut Scene, a: Point, b: Point, width: f32, color: Color) {
    scene.paint(Shape::Capsule { from: a, to: b, radius: width / 2.0 }, color);
}

fn outlined(scene: &mut Scene, shape: Shape, fill: Color, width: f32) {
    scene.paint_outlined(shape, fill, INK, width);
}

fn circle(scene: &mut Scene, x: f32, y: f32, r: f32, fill: Color) {
    outlined(scene, Shape::Circle { center: pt(x, y), radius: r }, fill, 2.2);
}

fn book(scene: &mut Scene, x: f32, y: f32, w: f32, h: f32, cover: Color) {
    outlined(
        scene,
        Shape::Polygon {
            points: vec![pt(x, y + 3.0), pt(x + w * 0.48, y), pt(x + w, y + 3.0), pt(x + w, y + h), pt(x, y + h)],
            rounding: 2.0,
        },
        cover,
        2.0,
    );
    line(scene, pt(x + w * 0.5, y + 3.0), pt(x + w * 0.5, y + h - 1.0), 1.8, INK);
    line(scene, pt(x + 4.0, y + h - 6.0), pt(x + w * 0.42, y + h - 6.0), 1.2, PAPER);
}

fn pencil(scene: &mut Scene, a: Point, b: Point, color: Color) {
    let dx = b.x - a.x;
    let dy = b.y - a.y;
    let len = (dx * dx + dy * dy).sqrt();
    let (nx, ny) = (-dy / len * 3.0, dx / len * 3.0);
    outlined(
        scene,
        Shape::Polygon {
            points: vec![
                pt(a.x + nx, a.y + ny),
                pt(b.x + nx, b.y + ny),
                pt(b.x - nx, b.y - ny),
                pt(a.x - nx, a.y - ny),
            ],
            rounding: 1.5,
        },
        color,
        1.5,
    );
    scene.paint(
        Shape::Polygon {
            points: vec![
                pt(b.x + nx, b.y + ny),
                pt(b.x - nx, b.y - ny),
                pt(b.x + dx / len * 5.0, b.y + dy / len * 5.0),
            ],
            rounding: 0.0,
        },
        INK,
    );
}

fn sparkle(scene: &mut Scene, x: f32, y: f32, s: f32, color: Color) {
    scene.paint(
        Shape::Polygon {
            points: vec![
                pt(x, y - s),
                pt(x + s * 0.22, y - s * 0.22),
                pt(x + s, y),
                pt(x + s * 0.22, y + s * 0.22),
                pt(x, y + s),
                pt(x - s * 0.22, y + s * 0.22),
                pt(x - s, y),
                pt(x - s * 0.22, y - s * 0.22),
            ],
            rounding: 1.0,
        },
        color,
    );
}

fn desk_scene() -> (Scene, Color) {
    let mut s = Scene::new();
    book(&mut s, 19.0, 35.0, 62.0, 43.0, BLUE);
    line(&mut s, pt(50.0, 39.0), pt(50.0, 74.0), 2.0, INK);
    for y in [49.0, 57.0, 65.0] {
        line(&mut s, pt(25.0, y), pt(44.0, y), 1.2, NAVY);
    }
    sparkle(&mut s, 20.0, 25.0, 6.0, YELLOW);
    sparkle(&mut s, 81.0, 25.0, 8.0, YELLOW);
    (s, BLUE)
}

fn club_scene() -> (Scene, Color) {
    let mut s = Scene::new();
    circle(&mut s, 50.0, 52.0, 30.0, YELLOW);
    for (a, b) in [(pt(50.0, 23.0), pt(50.0, 81.0)), (pt(22.0, 42.0), pt(78.0, 62.0)), (pt(25.0, 66.0), pt(75.0, 38.0))]
    {
        line(&mut s, a, b, 3.0, INK);
    }
    circle(&mut s, 50.0, 52.0, 5.0, PAPER);
    sparkle(&mut s, 17.0, 30.0, 6.0, RED);
    sparkle(&mut s, 84.0, 73.0, 7.0, BLUE);
    (s, YELLOW)
}

fn homework_scene() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(
        &mut s,
        Shape::Polygon {
            points: vec![pt(24.0, 17.0), pt(69.0, 17.0), pt(80.0, 29.0), pt(80.0, 83.0), pt(24.0, 83.0)],
            rounding: 2.0,
        },
        PAPER,
        2.4,
    );
    line(&mut s, pt(68.0, 18.0), pt(68.0, 30.0), 2.0, INK);
    line(&mut s, pt(68.0, 29.0), pt(79.0, 29.0), 2.0, INK);
    for y in [42.0, 53.0, 64.0] {
        outlined(&mut s, Shape::Circle { center: pt(34.0, y), radius: 3.0 }, GREEN, 1.0);
        line(&mut s, pt(44.0, y), pt(69.0, y), 2.0, NAVY);
    }
    pencil(&mut s, pt(65.0, 80.0), pt(86.0, 59.0), RED);
    (s, PAPER)
}

fn test_scene() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(
        &mut s,
        Shape::Polygon { points: vec![pt(20.0, 23.0), pt(80.0, 23.0), pt(75.0, 78.0), pt(25.0, 78.0)], rounding: 2.0 },
        PAPER,
        2.4,
    );
    for y in [38.0, 51.0, 64.0] {
        line(&mut s, pt(31.0, y), pt(42.0, y), 2.0, NAVY);
        line(&mut s, pt(49.0, y), pt(69.0, y), 2.0, BLUE);
    }
    line(&mut s, pt(29.0, 51.0), pt(33.0, 56.0), 3.0, GREEN);
    line(&mut s, pt(33.0, 56.0), pt(42.0, 45.0), 3.0, GREEN);
    circle(&mut s, 73.0, 26.0, 12.0, RED);
    sparkle(&mut s, 73.0, 26.0, 6.0, PAPER);
    (s, PAPER)
}

fn after_school_scene() -> (Scene, Color) {
    let mut s = Scene::new();
    circle(&mut s, 50.0, 52.0, 25.0, YELLOW);
    for x in [26.0, 74.0] {
        line(&mut s, pt(x, 25.0), pt(x, 79.0), 2.0, INK);
    }
    line(&mut s, pt(26.0, 52.0), pt(74.0, 52.0), 2.0, INK);
    outlined(
        &mut s,
        Shape::Polygon { points: vec![pt(31.0, 28.0), pt(50.0, 28.0), pt(50.0, 51.0), pt(31.0, 51.0)], rounding: 0.0 },
        BLUE,
        1.0,
    );
    outlined(
        &mut s,
        Shape::Polygon { points: vec![pt(50.0, 53.0), pt(71.0, 53.0), pt(69.0, 74.0), pt(50.0, 74.0)], rounding: 0.0 },
        PURPLE,
        1.0,
    );
    sparkle(&mut s, 19.0, 23.0, 6.0, RED);
    sparkle(&mut s, 83.0, 72.0, 7.0, BLUE);
    (s, YELLOW)
}

fn lunch_scene() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(&mut s, Shape::Ellipse { center: pt(50.0, 56.0), rx: 34.0, ry: 23.0 }, BLUE, 2.5);
    outlined(&mut s, Shape::Ellipse { center: pt(50.0, 53.0), rx: 28.0, ry: 17.0 }, PAPER, 1.5);
    outlined(
        &mut s,
        Shape::Polygon { points: vec![pt(35.0, 48.0), pt(50.0, 34.0), pt(65.0, 48.0), pt(50.0, 68.0)], rounding: 3.0 },
        GREEN,
        2.0,
    );
    circle(&mut s, 50.0, 49.0, 4.0, RED);
    line(&mut s, pt(27.0, 23.0), pt(69.0, 23.0), 3.0, INK);
    for x in [34.0, 46.0, 58.0] {
        circle(&mut s, x, 23.0, 3.0, YELLOW);
    }
    (s, BLUE)
}

fn music_scene() -> (Scene, Color) {
    let mut s = Scene::new();
    line(&mut s, pt(57.0, 24.0), pt(57.0, 65.0), 5.0, PURPLE);
    line(&mut s, pt(57.0, 25.0), pt(78.0, 31.0), 5.0, PURPLE);
    line(&mut s, pt(78.0, 31.0), pt(78.0, 68.0), 5.0, PURPLE);
    outlined(&mut s, Shape::Ellipse { center: pt(47.0, 68.0), rx: 12.0, ry: 8.0 }, BLUE, 2.0);
    outlined(&mut s, Shape::Ellipse { center: pt(68.0, 71.0), rx: 12.0, ry: 8.0 }, RED, 2.0);
    sparkle(&mut s, 24.0, 29.0, 8.0, YELLOW);
    sparkle(&mut s, 84.0, 49.0, 6.0, GREEN);
    circle(&mut s, 31.0, 75.0, 3.0, PURPLE);
    (s, PURPLE)
}

fn bag_scene() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(
        &mut s,
        Shape::Polygon { points: vec![pt(25.0, 36.0), pt(75.0, 36.0), pt(82.0, 80.0), pt(18.0, 80.0)], rounding: 7.0 },
        RED,
        2.5,
    );
    outlined(
        &mut s,
        Shape::Arc { center: pt(50.0, 38.0), radius: 14.0, start: 200.0, end: 340.0, width: 4.0 },
        NAVY,
        1.0,
    );
    outlined(&mut s, Shape::Ellipse { center: pt(50.0, 55.0), rx: 10.0, ry: 8.0 }, YELLOW, 1.8);
    line(&mut s, pt(18.0, 48.0), pt(26.0, 48.0), 3.0, INK);
    line(&mut s, pt(74.0, 48.0), pt(82.0, 48.0), 3.0, INK);
    sparkle(&mut s, 17.0, 23.0, 6.0, BLUE);
    sparkle(&mut s, 83.0, 23.0, 6.0, BLUE);
    (s, RED)
}

/// The official school-life pack with eight distinct transparent vector scenes.
pub fn school_life_pack() -> PackDesign {
    let designs = [
        ("open-notebook", "勉強中", "📖", &["study", "homework", "school"][..], desk_scene as fn() -> (Scene, Color)),
        ("club-practice", "部活いく!", "🏀", &["club", "practice", "sports"][..], club_scene),
        ("homework-done", "宿題やる", "✏️", &["homework", "pencil", "assignment"][..], homework_scene),
        ("test-focus", "テスト集中", "📝", &["test", "exam", "focus"][..], test_scene),
        ("after-school", "放課後!", "🌇", &["afterschool", "sunset", "friends"][..], after_school_scene),
        ("lunch-break", "お昼休み", "🍙", &["lunch", "break", "food"][..], lunch_scene),
        ("music-club", "合奏しよう", "🎵", &["music", "band", "club"][..], music_scene),
        ("school-bag", "いってきます", "🎒", &["schoolbag", "morning", "school"][..], bag_scene),
    ];
    PackDesign {
        key: "luna-school-life-v1",
        name: "放課後スクールデイズ",
        description: "授業も宿題も部活も、学校で使いやすい毎日のスタンプだよ!放課後まで一緒に楽しもう。",
        tags: &["公式", "学校", "勉強", "部活", "放課後"],
        stamps: designs
            .into_iter()
            .map(|(key, name, emoji, keywords, draw)| {
                let (scene, color) = draw();
                StampDesign { key, name, emoji, keywords, scene, raster: None, color }
            })
            .collect(),
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::*;

    #[test]
    fn pack_text_and_art_fit_the_stamp_contract() {
        let pack = school_life_pack();
        assert!(crate::validate::pack_name(pack.name).is_ok());
        assert!(crate::validate::description(pack.description).is_ok());
        assert!(crate::validate::tags(pack.tags).is_ok());
        assert_eq!(pack.stamps.len(), 8);

        let mut renders = HashSet::new();
        for stamp in pack.stamps {
            let validated = crate::validate::stamp_text(stamp.name, stamp.emoji, stamp.keywords).unwrap();
            assert_eq!(validated.keywords.len(), stamp.keywords.len());
            let pixels = stamp.scene.render(48);
            assert_eq!(pixels[3], 0, "{} has a transparent top-left corner", stamp.key);
            let mut bounds = (48usize, 48usize, 0usize, 0usize);
            for (index, pixel) in pixels.chunks_exact(4).enumerate() {
                if pixel[3] > 0 {
                    let (x, y) = (index % 48, index / 48);
                    bounds.0 = bounds.0.min(x);
                    bounds.1 = bounds.1.min(y);
                    bounds.2 = bounds.2.max(x);
                    bounds.3 = bounds.3.max(y);
                }
            }
            assert!(bounds.2 > 0, "{} has visible art", stamp.key);
            assert!(
                bounds.0 > 0 && bounds.1 > 0 && bounds.2 < 47 && bounds.3 < 47,
                "{} remains inside its 48px canvas: {bounds:?}",
                stamp.key
            );
            renders.insert(pixels);
        }
        assert_eq!(renders.len(), 8, "all stamp scenes differ at 48px");
    }
}
