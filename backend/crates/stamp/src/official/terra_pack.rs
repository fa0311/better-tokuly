//! A friendly food-themed pack for everyday conversations.
use super::art::{PackDesign, StampDesign};
use super::canvas::{Color, Scene, Shape, pt};

const INK: Color = Color::rgb(0x49352f);
const WHITE: Color = Color::rgb(0xfff8e8);
const PINK: Color = Color::rgb(0xf4a4a3);
const RED: Color = Color::rgb(0xdd6453);
const GOLD: Color = Color::rgb(0xe7ad57);
const GREEN: Color = Color::rgb(0x49775a);

fn ellipse(x: f32, y: f32, rx: f32, ry: f32) -> Shape {
    Shape::Ellipse { center: pt(x, y), rx, ry }
}

fn circle(x: f32, y: f32, radius: f32) -> Shape {
    Shape::Circle { center: pt(x, y), radius }
}

fn line(x1: f32, y1: f32, x2: f32, y2: f32, radius: f32) -> Shape {
    Shape::Capsule { from: pt(x1, y1), to: pt(x2, y2), radius }
}

fn polygon(points: &[(f32, f32)], rounding: f32) -> Shape {
    Shape::Polygon { points: points.iter().map(|&(x, y)| pt(x, y)).collect(), rounding }
}

fn outlined(scene: &mut Scene, shape: Shape, fill: Color) {
    scene.paint_outlined(shape, fill, INK, 2.0);
}

/// A small face in a consistent position keeps the food recognisable at picker size.
fn face(scene: &mut Scene, y: f32, happy: bool) {
    if happy {
        for x in [40.0, 60.0] {
            scene.paint(Shape::Arc { center: pt(x, y), radius: 3.0, start: 190.0, end: 350.0, width: 1.7 }, INK);
        }
    } else {
        for x in [40.0, 60.0] {
            scene.paint(circle(x, y, 2.2), INK);
        }
    }
    scene.paint(Shape::Arc { center: pt(50.0, y + 5.0), radius: 5.0, start: 15.0, end: 165.0, width: 1.8 }, INK);
    for x in [33.0, 67.0] {
        scene.paint(ellipse(x, y + 5.0, 4.0, 2.0), PINK);
    }
}

fn draw(kind: u8) -> (Scene, Color) {
    let mut scene = Scene::new();
    let color = match kind {
        // Onigiri: rice triangle, nori and sesame.
        0 => {
            outlined(
                &mut scene,
                polygon(&[(50.0, 14.0), (83.0, 72.0), (76.0, 83.0), (24.0, 83.0), (17.0, 72.0)], 4.0),
                WHITE,
            );
            scene.paint(polygon(&[(37.0, 68.0), (63.0, 68.0), (63.0, 84.0), (37.0, 84.0)], 1.0), GREEN);
            for (x, y) in [(37.0, 37.0), (53.0, 30.0), (65.0, 40.0)] {
                scene.paint(ellipse(x, y, 1.0, 2.0), GOLD);
            }
            face(&mut scene, 53.0, false);
            WHITE
        }
        // Toast with a golden crust and butter.
        1 => {
            outlined(
                &mut scene,
                Shape::Union(vec![
                    ellipse(50.0, 31.0, 34.0, 17.0),
                    polygon(&[(20.0, 31.0), (80.0, 31.0), (78.0, 80.0), (22.0, 80.0)], 4.0),
                ]),
                GOLD,
            );
            scene.paint(
                Shape::Union(vec![
                    ellipse(50.0, 32.0, 27.0, 12.0),
                    polygon(&[(26.0, 32.0), (74.0, 32.0), (72.0, 74.0), (28.0, 74.0)], 2.0),
                ]),
                WHITE,
            );
            scene.paint(polygon(&[(45.0, 34.0), (55.0, 34.0), (55.0, 41.0), (45.0, 41.0)], 1.0), Color::rgb(0xffd866));
            face(&mut scene, 55.0, true);
            GOLD
        }
        // Hot coffee mug with steam and a handle.
        2 => {
            outlined(&mut scene, ellipse(77.0, 56.0, 13.0, 17.0), GOLD);
            scene.paint(ellipse(77.0, 56.0, 7.0, 10.0), WHITE);
            outlined(
                &mut scene,
                polygon(&[(19.0, 38.0), (75.0, 38.0), (70.0, 79.0), (25.0, 79.0)], 5.0),
                Color::rgb(0x9bc9c2),
            );
            scene.paint(ellipse(47.0, 38.0, 27.0, 7.0), INK);
            scene.paint(ellipse(47.0, 38.0, 23.0, 4.5), Color::rgb(0x956442));
            for x in [36.0, 49.0, 62.0] {
                scene.paint(line(x, 23.0, x + 3.0, 14.0, 1.5), Color::rgb(0xa5b5b5));
            }
            face(&mut scene, 58.0, true);
            Color::rgb(0x9bc9c2)
        }
        // A strawberry with leafy crown and seeds.
        3 => {
            outlined(
                &mut scene,
                Shape::Union(vec![
                    ellipse(50.0, 48.0, 29.0, 27.0),
                    polygon(&[(22.0, 49.0), (78.0, 49.0), (50.0, 85.0)], 4.0),
                ]),
                RED,
            );
            scene.paint(
                polygon(
                    &[
                        (25.0, 25.0),
                        (42.0, 27.0),
                        (50.0, 16.0),
                        (58.0, 27.0),
                        (75.0, 25.0),
                        (62.0, 36.0),
                        (50.0, 32.0),
                        (38.0, 36.0),
                    ],
                    1.0,
                ),
                GREEN,
            );
            for (x, y) in [(30.0, 44.0), (70.0, 44.0), (34.0, 63.0), (66.0, 63.0), (50.0, 72.0)] {
                scene.paint(ellipse(x, y, 1.1, 2.2), WHITE);
            }
            face(&mut scene, 49.0, false);
            RED
        }
        // Donut: the hole stays visible above the face.
        4 => {
            outlined(&mut scene, ellipse(50.0, 53.0, 34.0, 32.0), GOLD);
            scene.paint(ellipse(50.0, 49.0, 29.0, 25.0), PINK);
            scene.paint(ellipse(50.0, 38.0, 8.0, 6.0), INK);
            scene.paint(ellipse(50.0, 38.0, 5.5, 3.8), GOLD);
            for (x, y) in [(28.0, 43.0), (70.0, 42.0), (34.0, 30.0), (67.0, 31.0), (24.0, 57.0), (76.0, 57.0)] {
                scene.paint(line(x - 2.0, y, x + 2.0, y + 1.0, 1.0), WHITE);
            }
            face(&mut scene, 59.0, true);
            PINK
        }
        // Bowl of noodles and chopsticks.
        5 => {
            outlined(&mut scene, ellipse(50.0, 46.0, 35.0, 12.0), WHITE);
            scene.paint(ellipse(50.0, 46.0, 30.0, 8.0), GOLD);
            for y in [42.0, 47.0, 51.0] {
                scene.paint(line(30.0, y, 69.0, y - 1.0, 1.0), WHITE);
            }
            outlined(
                &mut scene,
                polygon(&[(16.0, 48.0), (84.0, 48.0), (73.0, 78.0), (27.0, 78.0)], 4.0),
                Color::rgb(0x7db2d0),
            );
            scene.paint(line(56.0, 29.0, 82.0, 17.0, 1.4), INK);
            scene.paint(line(59.0, 33.0, 85.0, 22.0, 1.4), INK);
            face(&mut scene, 61.0, false);
            Color::rgb(0x7db2d0)
        }
        // Tea: a round teapot with lid, spout and handle.
        6 => {
            outlined(&mut scene, ellipse(77.0, 56.0, 13.0, 15.0), GREEN);
            scene.paint(ellipse(77.0, 56.0, 7.0, 9.0), WHITE);
            outlined(
                &mut scene,
                polygon(&[(25.0, 47.0), (10.0, 38.0), (16.0, 63.0), (29.0, 66.0)], 2.0),
                Color::rgb(0x98c4a5),
            );
            outlined(&mut scene, ellipse(49.0, 60.0, 29.0, 24.0), Color::rgb(0x98c4a5));
            outlined(&mut scene, ellipse(49.0, 36.0, 18.0, 5.0), GREEN);
            outlined(&mut scene, circle(49.0, 29.0, 4.0), GREEN);
            face(&mut scene, 57.0, true);
            Color::rgb(0x98c4a5)
        }
        // Pudding with caramel, on a plate.
        _ => {
            outlined(&mut scene, ellipse(50.0, 79.0, 36.0, 7.0), WHITE);
            outlined(
                &mut scene,
                polygon(&[(32.0, 35.0), (68.0, 35.0), (76.0, 72.0), (24.0, 72.0)], 5.0),
                Color::rgb(0xffd776),
            );
            scene.paint(ellipse(50.0, 34.0, 20.0, 8.0), Color::rgb(0x9e5a38));
            scene.paint(ellipse(50.0, 34.0, 16.0, 4.5), Color::rgb(0xc77b48));
            face(&mut scene, 55.0, true);
            Color::rgb(0xffd776)
        }
    };
    (scene, color)
}

/// Eight food friends for greetings, meals and taking a break.
pub fn daily_food_pack() -> PackDesign {
    let entries: [(&str, &str, &str, &[&str]); 8] = [
        ("onigiri", "ごはんにしよう", "🍙", &["ごはん", "おにぎり", "ご飯", "meal"]),
        ("toast", "おはよう", "🍞", &["おはよう", "朝", "パン", "morning"]),
        ("coffee", "ひとやすみ", "☕", &["休憩", "コーヒー", "ひとやすみ", "break"]),
        ("strawberry", "ありがとう", "🍓", &["ありがとう", "いちご", "感謝", "thanks"]),
        ("donut", "おつかれさま", "🍩", &["おつかれさま", "ドーナツ", "おやつ", "thanks"]),
        ("noodles", "おなかすいた", "🍜", &["おなかすいた", "ラーメン", "麺", "hungry"]),
        ("tea", "おちゃしよう", "🫖", &["お茶", "おちゃ", "休憩", "tea"]),
        ("pudding", "やったー!", "🍮", &["やったー", "プリン", "うれしい", "yay"]),
    ];
    let stamps = entries
        .into_iter()
        .enumerate()
        .map(|(index, (key, name, emoji, keywords))| {
            let (scene, color) = draw(index as u8);
            StampDesign { key, name, emoji, keywords, scene, raster: None, color }
        })
        .collect();
    PackDesign {
        key: "daily-food-friends-v1",
        name: "たべものフレンズ",
        description: "おにぎりやおやつたちと、毎日のひとことを届けよう!",
        tags: &["公式", "たべもの", "日常", "かわいい"],
        stamps,
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::*;

    #[test]
    fn food_pack_is_valid_and_its_stamps_are_distinct() {
        let pack = daily_food_pack();
        assert!(crate::validate::pack_name(pack.name).is_ok());
        assert!(crate::validate::description(pack.description).is_ok());
        assert_eq!(crate::validate::tags(pack.tags).unwrap().len(), pack.tags.len());
        assert_eq!(pack.stamps.len(), 8);
        let mut keys = HashSet::new();
        let mut pictures = HashSet::new();
        for stamp in pack.stamps {
            assert!(keys.insert(stamp.key));
            let text = crate::validate::stamp_text(stamp.name, stamp.emoji, stamp.keywords).unwrap();
            assert_eq!(text.keywords.len(), stamp.keywords.len());
            let pixels = stamp.scene.render(48);
            assert_eq!(pixels[3], 0);
            assert!(pictures.insert(pixels));
        }
    }
}
