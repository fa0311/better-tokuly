//! A polite everyday work pack, drawn from deterministic vector scenes.
//!
//! Register workday_messages_pack from official::art::packs to include it
//! in the official seed set.

use super::{
    art::{PackDesign, StampDesign},
    canvas::{Color, Scene, Shape, pt},
};

const INK: Color = Color::rgb(0x35445a);
const PAPER: Color = Color::rgb(0xfffcf5);
const BLUE: Color = Color::rgb(0x78b9d6);
const NAVY: Color = Color::rgb(0x536c91);
const MINT: Color = Color::rgb(0x86c9ae);
const GOLD: Color = Color::rgb(0xf2bd59);
const CORAL: Color = Color::rgb(0xe88978);
const LILAC: Color = Color::rgb(0xa99bd0);

fn line(scene: &mut Scene, a: (f32, f32), b: (f32, f32), radius: f32, color: Color) {
    scene.paint(Shape::Capsule { from: pt(a.0, a.1), to: pt(b.0, b.1), radius }, color);
}

fn circle(scene: &mut Scene, x: f32, y: f32, radius: f32, color: Color) {
    scene.paint(Shape::Circle { center: pt(x, y), radius }, color);
}

fn ellipse(scene: &mut Scene, x: f32, y: f32, rx: f32, ry: f32, color: Color) {
    scene.paint(Shape::Ellipse { center: pt(x, y), rx, ry }, color);
}

fn polygon(scene: &mut Scene, points: &[(f32, f32)], rounding: f32, color: Color) {
    scene.paint(Shape::Polygon { points: points.iter().map(|&(x, y)| pt(x, y)).collect(), rounding }, color);
}

fn outlined_badge(scene: &mut Scene, center: (f32, f32), radius: f32, fill: Color) {
    scene.paint_outlined(Shape::Circle { center: pt(center.0, center.1), radius }, fill, INK, 2.0);
}

fn scene_for(which: usize) -> (Scene, Color) {
    let mut s = Scene::new();
    match which {
        0 => {
            // Envelope and a confirmation seal.
            outlined_badge(&mut s, (50.0, 52.0), 35.0, PAPER);
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![pt(25.0, 37.0), pt(75.0, 37.0), pt(75.0, 67.0), pt(25.0, 67.0)],
                    rounding: 4.0,
                },
                BLUE,
                INK,
                2.0,
            );
            line(&mut s, (26.0, 40.0), (50.0, 57.0), 1.8, INK);
            line(&mut s, (50.0, 57.0), (74.0, 40.0), 1.8, INK);
            circle(&mut s, 70.0, 67.0, 10.0, MINT);
            line(&mut s, (65.0, 67.0), (69.0, 71.0), 1.7, INK);
            line(&mut s, (69.0, 71.0), (76.0, 62.0), 1.7, INK);
            (s, BLUE)
        }
        1 => {
            // Clipboard, tick and review lines.
            outlined_badge(&mut s, (49.0, 52.0), 35.0, Color::rgb(0xf4f0e8));
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![pt(31.0, 31.0), pt(67.0, 31.0), pt(70.0, 69.0), pt(29.0, 69.0)],
                    rounding: 5.0,
                },
                PAPER,
                INK,
                2.2,
            );
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![pt(41.0, 27.0), pt(58.0, 27.0), pt(61.0, 36.0), pt(39.0, 36.0)],
                    rounding: 3.0,
                },
                GOLD,
                INK,
                1.5,
            );
            line(&mut s, (37.0, 48.0), (42.0, 53.0), 1.8, MINT);
            line(&mut s, (42.0, 53.0), (50.0, 44.0), 1.8, MINT);
            line(&mut s, (53.0, 49.0), (63.0, 49.0), 1.4, NAVY);
            line(&mut s, (36.0, 61.0), (43.0, 61.0), 1.4, NAVY);
            line(&mut s, (49.0, 61.0), (63.0, 61.0), 1.4, NAVY);
            (s, MINT)
        }
        2 => {
            // Desk calendar with a highlighted meeting day.
            outlined_badge(&mut s, (50.0, 52.0), 35.0, Color::rgb(0xf8eee8));
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![pt(27.0, 35.0), pt(73.0, 35.0), pt(73.0, 68.0), pt(27.0, 68.0)],
                    rounding: 4.0,
                },
                PAPER,
                INK,
                2.1,
            );
            ellipse(&mut s, 50.0, 36.0, 23.0, 8.0, CORAL);
            line(&mut s, (38.0, 28.0), (38.0, 39.0), 2.0, INK);
            line(&mut s, (62.0, 28.0), (62.0, 39.0), 2.0, INK);
            for (x, y) in [(39.0, 49.0), (50.0, 49.0), (61.0, 49.0), (39.0, 60.0), (50.0, 60.0), (61.0, 60.0)] {
                circle(&mut s, x, y, 2.3, NAVY);
            }
            circle(&mut s, 50.0, 49.0, 5.0, GOLD);
            (s, CORAL)
        }
        3 => {
            // Laptop with a speech bubble for joining a call.
            outlined_badge(&mut s, (50.0, 52.0), 35.0, Color::rgb(0xeaf3f4));
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![pt(27.0, 43.0), pt(68.0, 43.0), pt(68.0, 65.0), pt(27.0, 65.0)],
                    rounding: 3.0,
                },
                NAVY,
                INK,
                2.0,
            );
            s.paint(
                Shape::Polygon {
                    points: vec![pt(22.0, 68.0), pt(73.0, 68.0), pt(68.0, 73.0), pt(27.0, 73.0)],
                    rounding: 2.0,
                },
                INK,
            );
            circle(&mut s, 48.0, 54.0, 5.0, PAPER);
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![
                        pt(47.0, 29.0),
                        pt(73.0, 29.0),
                        pt(73.0, 43.0),
                        pt(62.0, 43.0),
                        pt(56.0, 49.0),
                        pt(56.0, 43.0),
                        pt(47.0, 43.0),
                    ],
                    rounding: 3.0,
                },
                PAPER,
                INK,
                1.8,
            );
            for x in [55.0, 61.0, 67.0] {
                circle(&mut s, x, 36.0, 1.5, BLUE);
            }
            (s, NAVY)
        }
        4 => {
            // Clock and a warm takeaway cup for a short break.
            outlined_badge(&mut s, (49.0, 51.0), 35.0, Color::rgb(0xf5f1e6));
            s.paint_outlined(Shape::Circle { center: pt(43.0, 49.0), radius: 21.0 }, PAPER, INK, 2.0);
            for (x, y) in [(43.0, 32.0), (60.0, 49.0), (43.0, 66.0), (26.0, 49.0)] {
                circle(&mut s, x, y, 1.8, NAVY);
            }
            line(&mut s, (43.0, 49.0), (43.0, 37.0), 1.8, CORAL);
            line(&mut s, (43.0, 49.0), (52.0, 54.0), 1.8, CORAL);
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![pt(57.0, 47.0), pt(76.0, 47.0), pt(72.0, 70.0), pt(60.0, 70.0)],
                    rounding: 3.0,
                },
                Color::rgb(0xffe6cc),
                INK,
                1.7,
            );
            ellipse(&mut s, 66.5, 48.0, 10.0, 3.0, PAPER);
            line(&mut s, (66.0, 42.0), (69.0, 36.0), 1.2, MINT);
            (s, GOLD)
        }
        5 => {
            // Parcel and a thank-you seal.
            outlined_badge(&mut s, (50.0, 52.0), 35.0, Color::rgb(0xf7ece7));
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![
                        pt(28.0, 43.0),
                        pt(50.0, 32.0),
                        pt(72.0, 43.0),
                        pt(72.0, 68.0),
                        pt(50.0, 78.0),
                        pt(28.0, 68.0),
                    ],
                    rounding: 2.0,
                },
                Color::rgb(0xe8bd91),
                INK,
                2.0,
            );
            polygon(&mut s, &[(28.0, 43.0), (50.0, 54.0), (72.0, 43.0), (50.0, 32.0)], 1.0, Color::rgb(0xf3d5b8));
            line(&mut s, (50.0, 54.0), (50.0, 77.0), 1.3, INK);
            circle(&mut s, 50.0, 61.0, 5.5, CORAL);
            (s, Color::rgb(0xe8bd91))
        }
        6 => {
            // Document and pencil for "handling this now".
            outlined_badge(&mut s, (49.0, 52.0), 35.0, Color::rgb(0xedf3ed));
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![pt(31.0, 29.0), pt(61.0, 29.0), pt(68.0, 36.0), pt(68.0, 69.0), pt(31.0, 69.0)],
                    rounding: 3.0,
                },
                PAPER,
                INK,
                2.0,
            );
            polygon(&mut s, &[(61.0, 29.0), (61.0, 36.0), (68.0, 36.0)], 1.0, Color::rgb(0xe8edf1));
            for y in [45.0, 53.0, 61.0] {
                line(&mut s, (39.0, y), (59.0, y), 1.1, BLUE);
            }
            s.paint_outlined(
                Shape::Polygon {
                    points: vec![pt(61.0, 55.0), pt(68.0, 60.0), pt(51.0, 76.0), pt(47.0, 70.0)],
                    rounding: 1.5,
                },
                GOLD,
                INK,
                1.3,
            );
            (s, Color::rgb(0x8dbb9c))
        }
        _ => {
            // Shield with a bold completion tick.
            outlined_badge(&mut s, (50.0, 52.0), 35.0, Color::rgb(0xf0edf8));
            polygon(
                &mut s,
                &[
                    (50.0, 27.0),
                    (70.0, 35.0),
                    (68.0, 54.0),
                    (61.0, 65.0),
                    (50.0, 73.0),
                    (39.0, 65.0),
                    (32.0, 54.0),
                    (30.0, 35.0),
                ],
                3.0,
                LILAC,
            );
            line(&mut s, (39.0, 49.0), (47.0, 57.0), 2.8, PAPER);
            line(&mut s, (47.0, 57.0), (62.0, 41.0), 2.8, PAPER);
            circle(&mut s, 75.0, 32.0, 4.0, GOLD);
            (s, LILAC)
        }
    }
}

/// Builds the original eight-stamp polite workday pack.
pub fn workday_messages_pack() -> PackDesign {
    let entries: [(&str, &str, &str, &[&str]); 8] = [
        ("reply", "返信します", "💌", &["reply", "message", "later", "work"]),
        ("confirmed", "確認しました", "✅", &["confirm", "checked", "done", "work"]),
        ("meeting", "会議よろしくお願いします", "🗓️", &["meeting", "schedule", "calendar", "office"]),
        ("joining", "参加します", "💻", &["meeting", "join", "online", "work"]),
        ("break", "少し休憩します", "☕", &["break", "coffee", "rest", "office"]),
        ("thanks", "ありがとうございます", "🎁", &["thanks", "thankyou", "gift", "work"]),
        ("working", "ただいま対応中です", "📝", &["working", "progress", "task", "office"]),
        ("complete", "対応完了しました", "🛡️", &["complete", "finished", "done", "confirm"]),
    ];
    let stamps = entries
        .into_iter()
        .enumerate()
        .map(|(index, (key, name, emoji, keywords))| {
            let (scene, color) = scene_for(index);
            StampDesign { key, name, emoji, keywords, scene, raster: None, color }
        })
        .collect();

    PackDesign {
        key: "luna-workday-messages-v1",
        name: "お仕事の丁寧連絡",
        description: "返信や確認、会議、休憩など、仕事の毎日に使いやすい丁寧なメッセージスタンプです。",
        tags: &["公式", "仕事", "連絡", "丁寧", "社会人"],
        stamps,
    }
}
