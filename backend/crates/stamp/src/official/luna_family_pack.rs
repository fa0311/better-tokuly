//! An original, deterministic vector pack for everyday family plans.
use super::{
    art::{PackDesign, StampDesign},
    canvas::{Color, Point, Scene, Shape, pt},
};

const INK: Color = Color::rgb(0x46515b);
const CREAM: Color = Color::rgb(0xfff4d9);
const CORAL: Color = Color::rgb(0xf28c78);
const YELLOW: Color = Color::rgb(0xffc857);
const BLUE: Color = Color::rgb(0x78b8d8);
const GREEN: Color = Color::rgb(0x87b99a);
const PINK: Color = Color::rgb(0xe99aaa);
const WHITE: Color = Color::rgb(0xffffff);

fn line(scene: &mut Scene, from: Point, to: Point, radius: f32, color: Color) {
    scene.paint(Shape::Capsule { from, to, radius }, color);
}

fn dot(scene: &mut Scene, x: f32, y: f32, radius: f32, color: Color) {
    scene.paint(Shape::Circle { center: pt(x, y), radius }, color);
}

fn outlined(scene: &mut Scene, shape: Shape, fill: Color) {
    scene.paint_outlined(shape, fill, INK, 2.0);
}

fn face(scene: &mut Scene, center: Point, radius: f32) {
    outlined(scene, Shape::Circle { center, radius }, CREAM);
    for x in [center.x - radius * 0.34, center.x + radius * 0.34] {
        dot(scene, x, center.y - radius * 0.04, radius * 0.075, INK);
    }
    scene.paint(
        Shape::Arc {
            center: pt(center.x, center.y + radius * 0.05),
            radius: radius * 0.28,
            start: 20.0,
            end: 160.0,
            width: 1.8,
        },
        INK,
    );
    for x in [center.x - radius * 0.58, center.x + radius * 0.58] {
        scene.paint(
            Shape::Ellipse { center: pt(x, center.y + radius * 0.28), rx: radius * 0.13, ry: radius * 0.07 },
            PINK.alpha(0.72),
        );
    }
}

fn sparkle(scene: &mut Scene, x: f32, y: f32, size: f32, color: Color) {
    scene.paint(
        Shape::Polygon {
            points: vec![
                pt(x, y - size),
                pt(x + size * 0.25, y - size * 0.25),
                pt(x + size, y),
                pt(x + size * 0.25, y + size * 0.25),
                pt(x, y + size),
                pt(x - size * 0.25, y + size * 0.25),
                pt(x - size, y),
                pt(x - size * 0.25, y - size * 0.25),
            ],
            rounding: 0.6,
        },
        color,
    );
}

fn morning() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(&mut s, Shape::Circle { center: pt(50.0, 57.0), radius: 25.0 }, YELLOW);
    face(&mut s, pt(50.0, 57.0), 16.0);
    for (x, y) in [(17.0, 30.0), (80.0, 27.0), (79.0, 75.0)] {
        sparkle(&mut s, x, y, 4.5, CORAL);
    }
    (s, YELLOW)
}

fn home() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(
        &mut s,
        Shape::Polygon {
            points: vec![
                pt(18.0, 48.0),
                pt(50.0, 21.0),
                pt(82.0, 48.0),
                pt(77.0, 53.0),
                pt(72.0, 49.0),
                pt(72.0, 81.0),
                pt(28.0, 81.0),
                pt(28.0, 49.0),
                pt(23.0, 53.0),
            ],
            rounding: 2.0,
        },
        CORAL,
    );
    outlined(&mut s, Shape::Ellipse { center: pt(50.0, 59.0), rx: 15.0, ry: 16.0 }, CREAM);
    dot(&mut s, 45.0, 57.0, 1.4, INK);
    dot(&mut s, 55.0, 57.0, 1.4, INK);
    line(&mut s, pt(46.0, 65.0), pt(54.0, 65.0), 1.0, INK);
    dot(&mut s, 68.0, 30.0, 6.5, PINK);
    (s, CORAL)
}

fn packed() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(&mut s, Shape::Capsule { from: pt(31.0, 43.0), to: pt(69.0, 72.0), radius: 18.0 }, BLUE);
    outlined(&mut s, Shape::Capsule { from: pt(38.0, 39.0), to: pt(62.0, 76.0), radius: 10.0 }, Color::rgb(0x9bcce1));
    outlined(&mut s, Shape::Capsule { from: pt(44.0, 53.0), to: pt(56.0, 69.0), radius: 8.0 }, YELLOW);
    line(&mut s, pt(44.0, 47.0), pt(56.0, 47.0), 1.4, INK);
    line(&mut s, pt(50.0, 40.0), pt(50.0, 47.0), 1.5, INK);
    sparkle(&mut s, 80.0, 28.0, 5.0, CORAL);
    (s, BLUE)
}

fn meeting() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(&mut s, Shape::Circle { center: pt(50.0, 52.0), radius: 29.0 }, Color::rgb(0xd9eff6));
    outlined(&mut s, Shape::Ellipse { center: pt(50.0, 77.0), rx: 22.0, ry: 8.0 }, GREEN);
    outlined(&mut s, Shape::Circle { center: pt(50.0, 48.0), radius: 17.0 }, CORAL);
    s.paint(Shape::Polygon { points: vec![pt(38.0, 58.0), pt(62.0, 58.0), pt(50.0, 78.0)], rounding: 2.0 }, CORAL);
    dot(&mut s, 50.0, 48.0, 6.0, WHITE);
    dot(&mut s, 50.0, 48.0, 2.5, BLUE);
    (s, CORAL)
}

fn meal() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(&mut s, Shape::Capsule { from: pt(22.0, 38.0), to: pt(78.0, 74.0), radius: 17.0 }, WHITE);
    line(&mut s, pt(50.0, 39.0), pt(50.0, 73.0), 1.2, INK);
    dot(&mut s, 37.0, 51.0, 7.0, GREEN);
    dot(&mut s, 37.0, 65.0, 5.0, YELLOW);
    outlined(
        &mut s,
        Shape::Polygon { points: vec![pt(58.0, 44.0), pt(75.0, 61.0), pt(58.0, 68.0)], rounding: 2.0 },
        CORAL,
    );
    line(&mut s, pt(26.0, 30.0), pt(26.0, 72.0), 1.5, INK);
    line(&mut s, pt(21.0, 30.0), pt(21.0, 43.0), 1.2, INK);
    line(&mut s, pt(31.0, 30.0), pt(31.0, 43.0), 1.2, INK);
    (s, GREEN)
}

fn calendar() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(&mut s, Shape::Capsule { from: pt(25.0, 32.0), to: pt(75.0, 76.0), radius: 8.0 }, WHITE);
    outlined(&mut s, Shape::Capsule { from: pt(25.0, 32.0), to: pt(75.0, 46.0), radius: 8.0 }, PINK);
    line(&mut s, pt(38.0, 26.0), pt(38.0, 38.0), 2.0, INK);
    line(&mut s, pt(62.0, 26.0), pt(62.0, 38.0), 2.0, INK);
    for (x, y) in [(39.0, 55.0), (51.0, 55.0), (63.0, 55.0), (39.0, 67.0), (63.0, 67.0)] {
        dot(&mut s, x, y, 2.3, BLUE);
    }
    line(&mut s, pt(48.0, 67.0), pt(51.0, 70.0), 1.7, GREEN);
    line(&mut s, pt(51.0, 70.0), pt(57.0, 62.0), 1.7, GREEN);
    (s, PINK)
}

fn thanks() -> (Scene, Color) {
    let mut s = Scene::new();
    outlined(&mut s, Shape::Capsule { from: pt(29.0, 45.0), to: pt(71.0, 76.0), radius: 13.0 }, YELLOW);
    line(&mut s, pt(50.0, 34.0), pt(50.0, 76.0), 2.3, CORAL);
    line(&mut s, pt(30.0, 53.0), pt(70.0, 53.0), 2.3, CORAL);
    outlined(&mut s, Shape::Ellipse { center: pt(42.0, 39.0), rx: 10.0, ry: 6.0 }, PINK);
    outlined(&mut s, Shape::Ellipse { center: pt(58.0, 39.0), rx: 10.0, ry: 6.0 }, PINK);
    dot(&mut s, 50.0, 39.0, 4.2, PINK);
    sparkle(&mut s, 79.0, 30.0, 4.5, GREEN);
    (s, YELLOW)
}

fn night() -> (Scene, Color) {
    let mut s = Scene::new();
    // A crescent built from a large moon with a transparent-looking cutout in the sky colour.
    let sky = Color::rgb(0x60769b);
    outlined(&mut s, Shape::Circle { center: pt(48.0, 52.0), radius: 25.0 }, YELLOW);
    s.paint(Shape::Circle { center: pt(54.0, 48.0), radius: 16.0 }, sky);
    for (x, y) in [(24.0, 28.0), (77.0, 30.0), (77.0, 69.0), (34.0, 77.0)] {
        sparkle(&mut s, x, y, 3.5, WHITE);
    }
    outlined(&mut s, Shape::Ellipse { center: pt(54.0, 72.0), rx: 17.0, ry: 9.0 }, BLUE);
    face(&mut s, pt(54.0, 70.0), 9.0);
    (s, YELLOW)
}

fn stamp(
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    draw: fn() -> (Scene, Color),
) -> StampDesign {
    let (scene, color) = draw();
    StampDesign { key, name, emoji, keywords, scene, raster: None, color }
}

/// Builds the eight-stamp family, friends and outings pack.
pub fn family_days_pack() -> PackDesign {
    PackDesign {
        key: "luna-family-days-v1",
        name: "おでかけ日和",
        description: "家族や友達との連絡に。おはようから待ち合わせ、食事や予定合わせまで、毎日使えるやさしいスタンプです。",
        tags: &["公式", "家族", "友達", "旅行", "日常", "予定"],
        stamps: vec![
            stamp("good-morning", "おはよう!", "☀️", &["goodmorning", "morning", "sunrise"], morning),
            stamp("at-home", "おうちだよ", "🏠", &["home", "family", "welcome"], home),
            stamp("ready-to-go", "準備できたよ", "🎒", &["ready", "travel", "outing"], packed),
            stamp("meet-here", "ここで会おう", "📍", &["meet", "meeting", "location"], meeting),
            stamp("lets-eat", "ごはんにしよう", "🍱", &["meal", "food", "lunch"], meal),
            stamp("date-check", "この日どう?", "📅", &["schedule", "date", "calendar"], calendar),
            stamp("thank-you", "ありがとう!", "🎁", &["thanks", "thankyou", "gift"], thanks),
            stamp("good-night", "おやすみ", "🌙", &["goodnight", "night", "moon"], night),
        ],
    }
}
