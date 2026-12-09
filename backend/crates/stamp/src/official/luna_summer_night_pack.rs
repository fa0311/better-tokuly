//! Original vector stamps for a warm, starry summer night.
use super::{
    art::{PackDesign, StampDesign},
    canvas::{Color, Scene, Shape, pt},
};

const INK: Color = Color::rgb(0x26304f);
const NAVY: Color = Color::rgb(0x343d72);
const BLUE: Color = Color::rgb(0x7189d9);
const PALE: Color = Color::rgb(0xfff4cf);
const GOLD: Color = Color::rgb(0xffc85a);
const PINK: Color = Color::rgb(0xff7595);
const AQUA: Color = Color::rgb(0x70d8cf);
const RED: Color = Color::rgb(0xf26f68);

fn line(scene: &mut Scene, a: (f32, f32), b: (f32, f32), width: f32, color: Color) {
    scene.paint(Shape::Capsule { from: pt(a.0, a.1), to: pt(b.0, b.1), radius: width / 2.0 }, color);
}

fn circle(scene: &mut Scene, x: f32, y: f32, r: f32, color: Color) {
    scene.paint(Shape::Circle { center: pt(x, y), radius: r }, color);
}

fn star(scene: &mut Scene, x: f32, y: f32, r: f32, color: Color) {
    scene.paint(
        Shape::Polygon {
            points: vec![
                pt(x, y - r),
                pt(x + r * 0.24, y - r * 0.24),
                pt(x + r, y),
                pt(x + r * 0.24, y + r * 0.24),
                pt(x, y + r),
                pt(x - r * 0.24, y + r * 0.24),
                pt(x - r, y),
                pt(x - r * 0.24, y - r * 0.24),
            ],
            rounding: 1.2,
        },
        color,
    );
}

fn fireworks() -> Scene {
    let mut s = Scene::new();
    circle(&mut s, 50.0, 51.0, 13.0, NAVY);
    circle(&mut s, 50.0, 51.0, 8.0, PINK);
    circle(&mut s, 50.0, 51.0, 3.5, GOLD);
    for (x, y, dx, dy) in [
        (50.0, 34.0, 0.0, -13.0),
        (50.0, 68.0, 0.0, 13.0),
        (33.0, 51.0, -13.0, 0.0),
        (67.0, 51.0, 13.0, 0.0),
        (38.0, 39.0, -9.0, -9.0),
        (62.0, 39.0, 9.0, -9.0),
        (38.0, 63.0, -9.0, 9.0),
        (62.0, 63.0, 9.0, 9.0),
    ] {
        line(&mut s, (x, y), (x + dx, y + dy), 3.6, GOLD);
        circle(&mut s, x + dx, y + dy, 2.5, PALE);
    }
    star(&mut s, 22.0, 26.0, 5.0, AQUA);
    star(&mut s, 79.0, 75.0, 5.0, BLUE);
    s
}

fn festival_lantern() -> Scene {
    let mut s = Scene::new();
    line(&mut s, (50.0, 15.0), (50.0, 25.0), 3.0, INK);
    s.paint(
        Shape::Polygon {
            points: vec![
                pt(34.0, 27.0),
                pt(66.0, 27.0),
                pt(72.0, 36.0),
                pt(72.0, 65.0),
                pt(65.0, 74.0),
                pt(35.0, 74.0),
                pt(28.0, 65.0),
                pt(28.0, 36.0),
            ],
            rounding: 5.0,
        },
        RED,
    );
    for y in [37.0, 45.0, 53.0, 61.0] {
        line(&mut s, (30.0, y), (70.0, y), 2.0, Color::rgb(0xffaaa0));
    }
    s.paint(Shape::Ellipse { center: pt(50.0, 50.0), rx: 7.5, ry: 13.0 }, PALE);
    line(&mut s, (40.0, 76.0), (60.0, 76.0), 4.0, INK);
    line(&mut s, (50.0, 77.0), (50.0, 88.0), 2.8, GOLD);
    circle(&mut s, 50.0, 90.0, 3.0, GOLD);
    star(&mut s, 20.0, 40.0, 4.0, GOLD);
    star(&mut s, 81.0, 59.0, 4.0, AQUA);
    s
}

fn summer_heat() -> Scene {
    let mut s = Scene::new();
    s.paint_outlined(Shape::Circle { center: pt(50.0, 49.0), radius: 22.0 }, GOLD, INK, 3.0);
    for (x, y) in [(39.0, 44.0), (61.0, 44.0)] {
        s.paint(Shape::Arc { center: pt(x, y + 3.0), radius: 4.0, start: 205.0, end: 335.0, width: 2.8 }, INK);
    }
    s.paint(Shape::Arc { center: pt(50.0, 56.0), radius: 7.0, start: 30.0, end: 150.0, width: 3.0 }, INK);
    for x in [24.0, 76.0] {
        line(&mut s, (x, 30.0), (x - 3.0, 22.0), 3.0, PINK);
        line(&mut s, (x, 68.0), (x + 2.0, 76.0), 3.0, PINK);
    }
    // A little hand fan beside the flushed, overheated sun.
    s.paint(Shape::Polygon { points: vec![pt(67.0, 70.0), pt(88.0, 65.0), pt(83.0, 83.0)], rounding: 2.0 }, AQUA);
    line(&mut s, (83.0, 83.0), (73.0, 91.0), 3.0, INK);
    s
}

fn mosquito() -> Scene {
    let mut s = Scene::new();
    // Wings, body and a long proboscis make the insect read clearly at small size.
    s.paint(Shape::Ellipse { center: pt(43.0, 39.0), rx: 14.0, ry: 7.0 }, Color::rgb(0xc9f2e8));
    s.paint(Shape::Ellipse { center: pt(59.0, 39.0), rx: 14.0, ry: 7.0 }, Color::rgb(0xc9f2e8));
    s.paint_outlined(Shape::Ellipse { center: pt(51.0, 51.0), rx: 8.0, ry: 17.0 }, BLUE, INK, 2.2);
    circle(&mut s, 51.0, 34.0, 7.0, INK);
    circle(&mut s, 53.0, 33.0, 1.7, PALE);
    line(&mut s, (58.0, 47.0), (77.0, 40.0), 2.5, INK);
    for (a, b) in [((47.0, 57.0), (33.0, 70.0)), ((51.0, 61.0), (49.0, 79.0)), ((56.0, 57.0), (70.0, 71.0))] {
        line(&mut s, a, b, 2.8, INK);
    }
    for (a, b) in [((45.0, 47.0), (32.0, 39.0)), ((57.0, 49.0), (70.0, 43.0))] {
        line(&mut s, a, b, 2.4, INK);
    }
    star(&mut s, 24.0, 25.0, 4.0, PINK);
    star(&mut s, 81.0, 72.0, 4.0, GOLD);
    s
}

fn wind_chime() -> Scene {
    let mut s = Scene::new();
    // Glass bell with a paper strip hanging below it.
    s.paint_outlined(Shape::Ellipse { center: pt(50.0, 39.0), rx: 20.0, ry: 22.0 }, AQUA, INK, 3.0);
    s.paint(
        Shape::Polygon { points: vec![pt(31.0, 42.0), pt(69.0, 42.0), pt(66.0, 57.0), pt(34.0, 57.0)], rounding: 4.0 },
        AQUA,
    );
    line(&mut s, (32.0, 57.0), (68.0, 57.0), 3.0, INK);
    line(&mut s, (50.0, 58.0), (50.0, 73.0), 2.6, INK);
    s.paint(
        Shape::Polygon { points: vec![pt(41.0, 72.0), pt(59.0, 72.0), pt(63.0, 91.0), pt(37.0, 91.0)], rounding: 2.0 },
        PINK,
    );
    star(&mut s, 50.0, 81.0, 5.0, PALE);
    line(&mut s, (50.0, 12.0), (50.0, 19.0), 2.5, INK);
    line(&mut s, (15.0, 38.0), (24.0, 35.0), 2.5, BLUE);
    line(&mut s, (76.0, 34.0), (85.0, 37.0), 2.5, BLUE);
    s
}

fn crescent_stars() -> Scene {
    let mut s = Scene::new();
    // The overlapping circles carve out a crescent without a background layer.
    circle(&mut s, 48.0, 50.0, 27.0, GOLD);
    circle(&mut s, 61.0, 41.0, 25.0, NAVY);
    star(&mut s, 76.0, 28.0, 8.0, AQUA);
    star(&mut s, 78.0, 61.0, 6.0, PINK);
    star(&mut s, 39.0, 19.0, 4.0, BLUE);
    circle(&mut s, 25.0, 72.0, 3.0, PINK);
    circle(&mut s, 27.0, 32.0, 2.7, AQUA);
    s
}

fn sleepy_night() -> Scene {
    let mut s = Scene::new();
    // A tucked-in pillow and sleeping face, with rising dream bubbles.
    s.paint_outlined(Shape::Ellipse { center: pt(50.0, 59.0), rx: 31.0, ry: 21.0 }, Color::rgb(0xdce8ff), INK, 3.0);
    s.paint_outlined(Shape::Circle { center: pt(50.0, 45.0), radius: 18.0 }, PALE, INK, 2.8);
    for x in [44.0, 56.0] {
        s.paint(Shape::Arc { center: pt(x, 48.0), radius: 4.5, start: 25.0, end: 155.0, width: 2.6 }, INK);
    }
    s.paint(Shape::Arc { center: pt(50.0, 56.0), radius: 5.0, start: 30.0, end: 150.0, width: 2.2 }, PINK);
    star(&mut s, 75.0, 33.0, 7.0, GOLD);
    circle(&mut s, 82.0, 48.0, 3.0, BLUE);
    circle(&mut s, 90.0, 39.0, 2.0, BLUE);
    s
}

fn festival_fan() -> Scene {
    let mut s = Scene::new();
    // Sensu fan: broad folding arc with visible ribs and a tied tassel.
    s.paint_outlined(
        Shape::Polygon {
            points: vec![
                pt(20.0, 38.0),
                pt(50.0, 20.0),
                pt(80.0, 38.0),
                pt(76.0, 62.0),
                pt(50.0, 70.0),
                pt(24.0, 62.0),
            ],
            rounding: 5.0,
        },
        PINK,
        INK,
        3.0,
    );
    for x in [29.0, 39.0, 50.0, 61.0, 71.0] {
        line(&mut s, (50.0, 69.0), (x, 30.0 + (x - 50.0).abs() * 0.25), 2.0, PALE);
    }
    circle(&mut s, 50.0, 70.0, 4.0, GOLD);
    line(&mut s, (50.0, 74.0), (50.0, 87.0), 2.4, INK);
    star(&mut s, 50.0, 90.0, 4.0, GOLD);
    s
}

/// The eight original illustrations in the free official summer-night pack.
pub fn summer_night_pack() -> PackDesign {
    let designs = [
        (
            "fireworks",
            "花火きれい!",
            "🎆",
            &["fireworks", "summer", "night", "festival"][..],
            fireworks as fn() -> Scene,
            PINK,
        ),
        ("lantern", "夏祭りだ!", "🏮", &["festival", "lantern", "summer", "night"][..], festival_lantern, RED),
        ("hot-night", "あつい〜", "🥵", &["hot", "heat", "summer", "weather"][..], summer_heat, GOLD),
        ("mosquito", "蚊がいる!", "🦟", &["mosquito", "bug", "summer", "night"][..], mosquito, BLUE),
        ("wind-chime", "涼しい音♪", "🎐", &["windchime", "breeze", "summer", "cool"][..], wind_chime, AQUA),
        ("starry-sky", "星がきれい", "🌟", &["star", "sky", "night", "summer"][..], crescent_stars, GOLD),
        (
            "sleepy",
            "寝落ちしそう",
            "😴",
            &["sleepy", "sleep", "night", "dream"][..],
            sleepy_night,
            Color::rgb(0xdce8ff),
        ),
        ("festival-fan", "ひと休み", "🪭", &["fan", "festival", "summer", "rest"][..], festival_fan, PINK),
    ];
    PackDesign {
        key: "luna-summer-night-v1",
        name: "夏の夜のひととき",
        description: "花火や風鈴、夏祭り。暑い夜も楽しく過ごせる夏のスタンプだよ!",
        tags: &["公式", "夏", "夜", "花火", "夏祭り", "季節"],
        stamps: designs
            .into_iter()
            .map(|(key, name, emoji, keywords, draw, color)| StampDesign {
                key,
                name,
                emoji,
                keywords,
                scene: draw(),
                raster: None,
                color,
            })
            .collect(),
    }
}
