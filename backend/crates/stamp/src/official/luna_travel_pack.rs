//! A small, original vector set for trips and everyday outings.
//!
//! Each stamp uses a bold, centred silhouette so its meaning remains clear in
//! the 48px picker preview as well as at full size.
use super::art::{PackDesign, StampDesign};
use super::canvas::{Color, Scene, Shape, pt};

const INK: Color = Color::rgb(0x35465c);
const CREAM: Color = Color::rgb(0xfff8e9);
const BLUE: Color = Color::rgb(0x61b8e8);
const DEEP_BLUE: Color = Color::rgb(0x3976b8);
const YELLOW: Color = Color::rgb(0xffc84a);
const CORAL: Color = Color::rgb(0xf27f70);
const GREEN: Color = Color::rgb(0x69b78a);
const PURPLE: Color = Color::rgb(0x9279c8);

fn circle(center: (f32, f32), radius: f32, _color: Color) -> Shape {
    Shape::Circle { center: pt(center.0, center.1), radius }
}

fn capsule(from: (f32, f32), to: (f32, f32), radius: f32) -> Shape {
    Shape::Capsule { from: pt(from.0, from.1), to: pt(to.0, to.1), radius }
}

fn polygon(points: &[(f32, f32)], rounding: f32) -> Shape {
    Shape::Polygon { points: points.iter().map(|&(x, y)| pt(x, y)).collect(), rounding }
}

fn outlined(scene: &mut Scene, shape: Shape, fill: Color, width: f32) {
    scene.paint(Shape::Grow(Box::new(shape.clone()), width), INK);
    scene.paint(shape, fill);
}

fn suitcase() -> Scene {
    let mut scene = Scene::new();
    outlined(&mut scene, Shape::Capsule { from: pt(35.0, 34.0), to: pt(65.0, 34.0), radius: 2.0 }, YELLOW, 2.0);
    outlined(&mut scene, polygon(&[(24.0, 36.0), (76.0, 36.0), (80.0, 77.0), (20.0, 77.0)], 5.0), CORAL, 2.2);
    scene.paint(capsule((37.0, 43.0), (37.0, 69.0), 1.4), CREAM);
    scene.paint(capsule((63.0, 43.0), (63.0, 69.0), 1.4), CREAM);
    scene.paint(capsule((42.0, 26.0), (58.0, 26.0), 2.0), INK);
    scene.paint(circle((29.0, 80.0), 3.0, INK), INK);
    scene.paint(circle((71.0, 80.0), 3.0, INK), INK);
    scene
}

fn outing() -> Scene {
    let mut scene = Scene::new();
    // A sunny path leading toward a simple hill and a destination flag.
    scene.paint(circle((72.0, 27.0), 10.0, YELLOW), YELLOW);
    outlined(&mut scene, polygon(&[(8.0, 63.0), (35.0, 34.0), (59.0, 63.0)], 2.0), GREEN, 1.8);
    outlined(&mut scene, polygon(&[(35.0, 65.0), (61.0, 37.0), (91.0, 65.0)], 2.0), BLUE, 1.8);
    scene.paint(polygon(&[(41.0, 100.0), (58.0, 100.0), (52.0, 65.0), (47.0, 65.0)], 1.0), CREAM);
    scene.paint(capsule((48.0, 68.0), (48.0, 39.0), 1.5), INK);
    scene.paint(polygon(&[(50.0, 40.0), (70.0, 45.0), (50.0, 51.0)], 1.0), CORAL);
    scene
}

fn sunny() -> Scene {
    let mut scene = Scene::new();
    scene.paint(circle((50.0, 49.0), 20.0, YELLOW), YELLOW);
    for (a, b) in [
        ((50.0, 13.0), (50.0, 21.0)),
        ((50.0, 77.0), (50.0, 87.0)),
        ((14.0, 49.0), (23.0, 49.0)),
        ((77.0, 49.0), (86.0, 49.0)),
        ((25.0, 24.0), (31.0, 30.0)),
        ((69.0, 68.0), (76.0, 75.0)),
        ((75.0, 24.0), (68.0, 31.0)),
        ((31.0, 68.0), (24.0, 75.0)),
    ] {
        scene.paint(capsule(a, b, 2.0), CORAL);
    }
    scene.paint(circle((43.0, 47.0), 2.0, INK), INK);
    scene.paint(circle((57.0, 47.0), 2.0, INK), INK);
    scene.paint(Shape::Arc { center: pt(50.0, 49.0), radius: 9.0, start: 35.0, end: 145.0, width: 2.4 }, INK);
    scene
}

fn rainy() -> Scene {
    let mut scene = Scene::new();
    let cloud = Shape::Union(vec![
        circle((34.0, 39.0), 13.0, BLUE),
        circle((50.0, 31.0), 17.0, BLUE),
        circle((68.0, 40.0), 12.0, BLUE),
        Shape::Capsule { from: pt(29.0, 47.0), to: pt(72.0, 47.0), radius: 7.0 },
    ]);
    outlined(&mut scene, cloud, CREAM, 2.0);
    for x in [34.0, 50.0, 66.0] {
        scene.paint(Shape::Arc { center: pt(x, 66.0), radius: 6.0, start: 30.0, end: 150.0, width: 3.5 }, DEEP_BLUE);
        scene.paint(capsule((x - 5.2, 65.5), (x + 5.2, 65.5), 1.2), DEEP_BLUE);
    }
    scene.paint(capsule((35.0, 77.0), (31.0, 85.0), 2.0), BLUE);
    scene.paint(capsule((65.0, 77.0), (61.0, 85.0), 2.0), BLUE);
    scene
}

fn meeting() -> Scene {
    let mut scene = Scene::new();
    // Map pin and clock are separate bold symbols with a shared baseline.
    outlined(&mut scene, circle((38.0, 39.0), 20.0, CORAL), CORAL, 2.2);
    scene.paint(circle((38.0, 39.0), 6.0, CREAM), CREAM);
    scene.paint(polygon(&[(23.0, 52.0), (53.0, 52.0), (38.0, 78.0)], 1.0), CORAL);
    outlined(&mut scene, circle((66.0, 66.0), 19.0, CREAM), YELLOW, 2.4);
    scene.paint(capsule((66.0, 66.0), (66.0, 54.0), 1.8), INK);
    scene.paint(capsule((66.0, 66.0), (75.0, 70.0), 1.8), INK);
    scene.paint(circle((66.0, 66.0), 2.5, CORAL), CORAL);
    scene
}

fn photo() -> Scene {
    let mut scene = Scene::new();
    outlined(
        &mut scene,
        polygon(
            &[
                (20.0, 35.0),
                (37.0, 35.0),
                (43.0, 27.0),
                (62.0, 27.0),
                (68.0, 35.0),
                (80.0, 35.0),
                (80.0, 76.0),
                (20.0, 76.0),
            ],
            5.0,
        ),
        PURPLE,
        2.2,
    );
    outlined(&mut scene, circle((50.0, 55.0), 15.0, CREAM), CREAM, 2.0);
    scene.paint(circle((50.0, 55.0), 8.0, BLUE), BLUE);
    scene.paint(circle((72.0, 43.0), 3.0, YELLOW), YELLOW);
    scene.paint(capsule((32.0, 84.0), (68.0, 84.0), 2.0), INK);
    scene
}

fn arrived() -> Scene {
    let mut scene = Scene::new();
    // A train front with bright windows and two grounded wheels.
    outlined(
        &mut scene,
        polygon(&[(26.0, 19.0), (74.0, 19.0), (81.0, 65.0), (74.0, 75.0), (26.0, 75.0), (19.0, 65.0)], 6.0),
        DEEP_BLUE,
        2.4,
    );
    outlined(&mut scene, polygon(&[(34.0, 29.0), (66.0, 29.0), (70.0, 48.0), (30.0, 48.0)], 3.0), CREAM, 1.6);
    scene.paint(capsule((25.0, 57.0), (75.0, 57.0), 1.7), YELLOW);
    scene.paint(circle((33.0, 70.0), 4.0, INK), INK);
    scene.paint(circle((67.0, 70.0), 4.0, INK), INK);
    scene.paint(capsule((38.0, 86.0), (62.0, 86.0), 2.0), GREEN);
    scene
}

fn home() -> Scene {
    let mut scene = Scene::new();
    outlined(
        &mut scene,
        polygon(
            &[(17.0, 48.0), (50.0, 20.0), (83.0, 48.0), (76.0, 55.0), (76.0, 83.0), (24.0, 83.0), (24.0, 55.0)],
            3.0,
        ),
        CORAL,
        2.2,
    );
    outlined(&mut scene, polygon(&[(43.0, 58.0), (57.0, 58.0), (57.0, 83.0), (43.0, 83.0)], 2.0), YELLOW, 1.7);
    scene.paint(circle((53.0, 70.0), 1.5, INK), INK);
    scene.paint(Shape::Arc { center: pt(50.0, 51.0), radius: 30.0, start: 210.0, end: 330.0, width: 2.5 }, GREEN);
    scene.paint(circle((25.0, 34.0), 4.0, GREEN), GREEN);
    scene.paint(circle((75.0, 34.0), 4.0, GREEN), GREEN);
    scene
}

/// The original Tokuly travel and outing pack, in Japanese UI copy.
pub fn travel_days_pack() -> PackDesign {
    let stamps = vec![
        StampDesign {
            key: "trip-ready",
            name: "出発しよう",
            emoji: "🧳",
            keywords: &["trip", "travel", "start", "出発"],
            scene: suitcase(),
            raster: None,
            color: CORAL,
        },
        StampDesign {
            key: "outing-time",
            name: "おでかけ日和",
            emoji: "🚩",
            keywords: &["outing", "walk", "adventure", "おでかけ"],
            scene: outing(),
            raster: None,
            color: GREEN,
        },
        StampDesign {
            key: "weather-sunny",
            name: "晴れてるよ",
            emoji: "☀️",
            keywords: &["sunny", "weather", "fine", "晴れ"],
            scene: sunny(),
            raster: None,
            color: YELLOW,
        },
        StampDesign {
            key: "weather-rain",
            name: "雨ふりそう",
            emoji: "☔",
            keywords: &["rain", "weather", "umbrella", "雨"],
            scene: rainy(),
            raster: None,
            color: BLUE,
        },
        StampDesign {
            key: "meet-here",
            name: "ここで待ってる",
            emoji: "📍",
            keywords: &["meet", "meeting", "location", "wait"],
            scene: meeting(),
            raster: None,
            color: CORAL,
        },
        StampDesign {
            key: "take-photo",
            name: "写真撮ろう",
            emoji: "📷",
            keywords: &["photo", "camera", "memory", "picture"],
            scene: photo(),
            raster: None,
            color: PURPLE,
        },
        StampDesign {
            key: "arrived-there",
            name: "着いたよ",
            emoji: "🚃",
            keywords: &["arrived", "arrival", "train", "here"],
            scene: arrived(),
            raster: None,
            color: DEEP_BLUE,
        },
        StampDesign {
            key: "back-home",
            name: "ただいま",
            emoji: "🏠",
            keywords: &["home", "return", "back", "family"],
            scene: home(),
            raster: None,
            color: CORAL,
        },
    ];

    PackDesign {
        key: "luna-travel-days-v1",
        name: "旅とおでかけ",
        description: "出発から帰宅まで、旅行や待ち合わせに使えるスタンプです。",
        tags: &["travel", "outing", "daily", "weather", "photo"],
        stamps,
    }
}
