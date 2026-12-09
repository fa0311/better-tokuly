//! A set of expressive desk objects for study sessions and work chats.
use super::art::{PackDesign, StampDesign};
use super::canvas::{Color, Scene, Shape, pt};

const INK: Color = Color::rgb(0x302a48);
const PAPER: Color = Color::rgb(0xfff7e7);
const MINT: Color = Color::rgb(0x86d9bc);
const LAVENDER: Color = Color::rgb(0xb8adf2);
const PEACH: Color = Color::rgb(0xffa58b);
const GOLD: Color = Color::rgb(0xffce68);
const TEAL: Color = Color::rgb(0x257c6e);
const OUTLINE: f32 = 2.4;

/// Study and work replies, starting with the open book used as the pack cover.
pub(super) fn desk_companions_pack() -> PackDesign {
    PackDesign {
        key: "desk-companions",
        name: "机の上のひとこと",
        description: "勉強を始めるときも、ひと休みするときも。机の上の仲間が、ともだちやチームへのひとことを届けるよ！",
        tags: &["公式", "勉強", "仕事", "文房具", "日常"],
        stamps: vec![
            stamp("study", "勉強するね", "📖", &["勉強", "自習", "集中", "study"], MINT, book),
            stamp("got-it", "了解！", "👍", &["了解", "確認", "オッケー", "ok"], MINT, clipboard),
            stamp("reply-later", "あとで返すね", "⏳", &["あとで", "返信", "待って", "later"], LAVENDER, hourglass),
            stamp("break", "ひと休みしよ", "☕", &["休憩", "ひと息", "お茶", "break"], PEACH, mug),
            stamp("good-work", "おつかれさま", "🏅", &["おつかれ", "お疲れ様", "ねぎらい", "goodjob"], GOLD, medal),
            stamp("done", "できた！", "🎉", &["できた", "完了", "提出", "done"], LAVENDER, laptop),
            stamp("question", "教えて！", "❓", &["質問", "教えて", "わからない", "question"], PEACH, eraser),
            stamp("cheer", "応援してる！", "🚩", &["応援", "がんばれ", "ファイト", "cheer"], PEACH, pennant),
        ],
    }
}

fn stamp(
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    color: Color,
    draw: fn(&mut Scene),
) -> StampDesign {
    let mut scene = Scene::new();
    draw(&mut scene);
    StampDesign { key, name, emoji, keywords, art: scene.into(), color }
}

fn circle(x: f32, y: f32, radius: f32) -> Shape {
    Shape::Circle { center: pt(x, y), radius }
}

fn oval(x: f32, y: f32, rx: f32, ry: f32) -> Shape {
    Shape::Ellipse { center: pt(x, y), rx, ry }
}

fn line((x1, y1): (f32, f32), (x2, y2): (f32, f32), radius: f32) -> Shape {
    Shape::Capsule { from: pt(x1, y1), to: pt(x2, y2), radius }
}

fn polygon(vertices: &[(f32, f32)], rounding: f32) -> Shape {
    Shape::Polygon { points: vertices.iter().map(|&(x, y)| pt(x, y)).collect(), rounding }
}

fn rounded_rect(left: f32, top: f32, right: f32, bottom: f32, radius: f32) -> Shape {
    polygon(&[(left, top), (right, top), (right, bottom), (left, bottom)], radius)
}

fn arc(x: f32, y: f32, radius: f32, start: f32, end: f32, width: f32) -> Shape {
    Shape::Arc { center: pt(x, y), radius, start, end, width }
}

fn outlined(scene: &mut Scene, shape: Shape, fill: Color) -> &mut Scene {
    scene.paint_outlined(shape, fill, INK, OUTLINE)
}

fn sparkle(x: f32, y: f32, size: f32) -> Shape {
    let narrow = size * 0.29;
    Shape::Union(vec![
        polygon(&[(x - size, y), (x, y - narrow), (x + size, y), (x, y + narrow)], 0.6),
        polygon(&[(x - narrow, y), (x, y - size), (x + narrow, y), (x, y + size)], 0.6),
    ])
}

fn smiling_face(scene: &mut Scene, x: f32, y: f32) {
    for side in [-1.0, 1.0] {
        scene.paint(oval(x + side * 8.0, y, 2.0, 2.7), INK);
        scene.paint(oval(x + side * 11.0, y + 5.0, 3.1, 1.8), PEACH);
    }
    scene.paint(arc(x, y + 2.0, 4.3, 25.0, 155.0, 2.2), INK);
}

fn book(scene: &mut Scene) {
    outlined(scene, polygon(&[(13.0, 36.0), (87.0, 36.0), (87.0, 74.0), (50.0, 85.0), (13.0, 74.0)], 2.0), MINT);
    for side in [-1.0, 1.0] {
        let x = |distance: f32| 50.0 + side * distance;
        let page = polygon(&[(50.0, 39.0), (x(28.0), 29.0), (x(32.0), 33.0), (x(32.0), 68.0), (50.0, 79.0)], 1.0);
        outlined(scene, page, PAPER);
        for y in [48.0, 65.0] {
            scene.paint(line((x(25.0), y - 4.0), (x(15.0), y), 1.2), LAVENDER);
        }
        scene.paint(oval(x(9.0), 56.0, 2.3, 3.1), INK);
        scene.paint(oval(x(15.0), 60.0, 2.8, 1.5), PEACH);
    }
    // The spine passes behind the little smile like a crease on the paper.
    scene.paint(oval(50.0, 61.0, 5.2, 3.7), INK);
    scene.paint(polygon(&[(65.0, 31.0), (73.0, 28.0), (73.0, 48.0), (65.0, 51.0)], 0.8), PEACH);
    outlined(scene, sparkle(43.0, 21.0, 7.0), GOLD);
    scene.paint(sparkle(27.0, 17.0, 3.6), TEAL);
}

fn clipboard(scene: &mut Scene) {
    outlined(scene, rounded_rect(27.0, 22.0, 73.0, 81.0, 5.0), MINT);
    scene.paint(rounded_rect(31.0, 29.0, 69.0, 76.0, 2.0), PAPER);
    outlined(scene, rounded_rect(40.0, 18.0, 60.0, 25.0, 3.0), GOLD);
    scene.paint(oval(50.0, 53.0, 15.0, 14.0), MINT.alpha(0.42));
    scene.paint(line((41.0, 53.0), (47.0, 59.0), 3.2), TEAL);
    scene.paint(line((47.0, 59.0), (60.0, 45.0), 3.2), TEAL);
    scene.paint(line((40.0, 72.0), (60.0, 72.0), 1.3), LAVENDER);
    outlined(scene, sparkle(81.0, 35.0, 7.0), GOLD);
    scene.paint(sparkle(15.0, 65.0, 4.5), TEAL);
}

fn hourglass(scene: &mut Scene) {
    let top = polygon(&[(29.0, 22.0), (71.0, 22.0), (68.0, 37.0), (52.0, 51.0), (48.0, 51.0), (32.0, 37.0)], 2.0);
    let bottom = polygon(&[(48.0, 49.0), (52.0, 49.0), (68.0, 63.0), (71.0, 78.0), (29.0, 78.0), (32.0, 63.0)], 2.0);
    outlined(scene, Shape::Union(vec![top, bottom]), PAPER);
    scene.paint(polygon(&[(34.0, 32.0), (66.0, 32.0), (50.0, 47.0)], 1.1), GOLD);
    scene.paint(line((50.0, 47.0), (50.0, 68.0), 1.2), GOLD);
    scene.paint(polygon(&[(35.0, 77.0), (50.0, 66.0), (65.0, 77.0)], 1.3), GOLD);
    for y in [19.0, 81.0] {
        outlined(scene, line((29.0, y), (71.0, y), 4.5), LAVENDER);
        scene.paint(line((32.0, y - 1.2), (44.0, y - 1.2), 1.1), PAPER);
    }
    for x in [75.0, 84.0, 93.0] {
        scene.paint_outlined(circle(x, 55.0, 1.9), LAVENDER, INK, 1.4);
    }
}

fn mug(scene: &mut Scene) {
    outlined(scene, oval(46.0, 80.0, 33.0, 6.0), LAVENDER);
    outlined(scene, arc(70.0, 58.0, 12.0, -104.0, 107.0, 6.0), PEACH);
    outlined(
        scene,
        polygon(&[(23.0, 46.0), (69.0, 46.0), (65.0, 68.0), (58.0, 76.0), (35.0, 76.0), (27.0, 68.0)], 4.0),
        PEACH,
    );
    outlined(scene, oval(46.0, 44.0, 25.0, 7.0), PAPER);
    scene.paint(oval(46.0, 45.0, 20.0, 3.5), Color::rgb(0x986253));
    smiling_face(scene, 46.0, 61.0);
    for (x, y) in [(40.0, 27.0), (54.0, 22.0)] {
        scene.paint(arc(x, y, 4.1, 110.0, 263.0, 3.0), TEAL);
        scene.paint(arc(x - 1.2, y - 8.1, 4.1, -70.0, 83.0, 3.0), TEAL);
    }
}

fn medal(scene: &mut Scene) {
    for side in [-1.0, 1.0] {
        let x = |distance: f32| 50.0 + side * distance;
        outlined(scene, polygon(&[(x(4.0), 62.0), (x(24.0), 59.0), (x(30.0), 83.0), (x(8.0), 88.0)], 0.7), PEACH);
        scene.paint(line((x(14.0), 78.0), (x(16.0), 83.0), 1.6), PAPER);
    }
    let rosette = Shape::Union(
        (0..12)
            .map(|petal| {
                let angle = std::f32::consts::TAU * petal as f32 / 12.0;
                circle(50.0 + 22.0 * angle.cos(), 46.0 + 22.0 * angle.sin(), 8.2)
            })
            .chain([circle(50.0, 46.0, 24.0)])
            .collect(),
    );
    outlined(scene, rosette, GOLD);
    scene.paint_outlined(circle(50.0, 46.0, 20.5), PAPER, INK, 1.6);
    smiling_face(scene, 50.0, 46.0);
    scene.paint(sparkle(14.0, 25.0, 5.5), TEAL);
    scene.paint(sparkle(85.0, 18.0, 4.5), TEAL);
}

fn laptop(scene: &mut Scene) {
    outlined(scene, rounded_rect(21.0, 33.0, 79.0, 67.0, 4.3), LAVENDER);
    scene.paint(rounded_rect(25.0, 36.0, 75.0, 65.0, 1.5), INK);
    scene.paint(rounded_rect(28.0, 39.0, 72.0, 62.0, 0.8), PAPER);
    let plane = polygon(&[(32.0, 48.0), (51.0, 42.0), (43.0, 59.0)], 0.7);
    outlined(scene, plane, MINT);
    scene.paint(line((38.0, 53.0), (49.0, 44.0), 1.0), TEAL);
    scene.paint(sparkle(62.0, 49.0, 6.1), TEAL);
    outlined(
        scene,
        polygon(&[(19.0, 68.0), (81.0, 68.0), (88.0, 77.0), (85.0, 81.0), (15.0, 81.0), (12.0, 77.0)], 2.0),
        LAVENDER,
    );
    scene.paint(line((41.0, 74.0), (59.0, 74.0), 1.7), INK);
    for (x1, y1, x2, y2, color) in
        [(30.0, 23.0, 24.0, 17.0, TEAL), (47.0, 21.0, 48.0, 11.0, PEACH), (64.0, 24.0, 71.0, 17.0, TEAL)]
    {
        scene.paint(line((x1, y1), (x2, y2), 2.3), color);
    }
    scene.paint(sparkle(83.0, 27.0, 5.9), GOLD);
}

fn eraser(scene: &mut Scene) {
    let body = polygon(&[(20.0, 49.0), (56.0, 38.0), (79.0, 48.0), (85.0, 69.0), (49.0, 82.0), (24.0, 72.0)], 2.2);
    outlined(scene, body, PEACH);
    let sleeve = polygon(&[(33.0, 45.0), (52.0, 39.0), (75.0, 51.0), (80.0, 71.0), (51.0, 81.0), (44.0, 61.0)], 1.4);
    outlined(scene, sleeve, LAVENDER);
    scene.paint(line((44.0, 61.0), (75.0, 51.0), 1.5), INK);
    scene.paint(line((23.0, 51.0), (44.0, 61.0), 1.5), INK);
    scene.paint(line((54.0, 68.0), (70.0, 62.0), 1.3), PAPER);
    scene.paint(line((55.0, 72.0), (64.0, 69.0), 1.3), PAPER);
    // A large question mark stays legible without loading any fonts.
    let question = Shape::Union(vec![
        arc(68.0, 18.0, 7.0, 195.0, 472.0, 4.2),
        line((65.4, 24.5), (65.4, 26.5), 2.1),
        circle(65.4, 34.0, 2.1),
    ]);
    scene.paint_outlined(question, GOLD, INK, 1.4);
    scene.paint(sparkle(28.0, 27.0, 4.2), TEAL);
}

fn pennant(scene: &mut Scene) {
    outlined(scene, line((28.0, 22.0), (19.0, 84.0), 2.8), GOLD);
    outlined(scene, polygon(&[(26.0, 27.0), (83.0, 48.0), (20.0, 68.0)], 1.7), PEACH);
    scene.paint(line((30.0, 33.0), (26.0, 60.0), 1.5), PAPER);
    outlined(scene, sparkle(45.0, 47.0, 9.0), GOLD);
    // A small knot at the bottom balances the flag above the handle.
    outlined(scene, oval(20.0, 83.0, 5.0, 4.0), GOLD);
    scene.paint(line((81.0, 34.0), (87.0, 28.0), 2.0), TEAL);
    scene.paint(line((88.0, 48.0), (94.0, 47.0), 2.0), TEAL);
    scene.paint(line((81.0, 62.0), (87.0, 68.0), 2.0), TEAL);
    scene.paint(sparkle(49.0, 78.0, 5.0), TEAL);
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::*;

    #[test]
    fn desk_companions_have_valid_distinct_metadata() {
        let pack = desk_companions_pack();
        assert_eq!(pack.stamps.len(), 8);
        assert!(crate::validate::pack_name(pack.name).is_ok());
        assert!(crate::validate::description(pack.description).is_ok());
        assert_eq!(crate::validate::tags(pack.tags).unwrap(), pack.tags);
        let mut keys = HashSet::new();
        let mut names = HashSet::new();
        for stamp in pack.stamps {
            assert!(keys.insert(stamp.key), "duplicate stamp key {}", stamp.key);
            assert!(names.insert(stamp.name), "duplicate stamp name {}", stamp.name);
            let text = crate::validate::stamp_text(stamp.name, stamp.emoji, stamp.keywords).unwrap();
            assert_eq!(text.keywords, stamp.keywords);
        }
    }

    #[test]
    fn desk_companions_render_as_distinct_unclipped_picker_icons() {
        let size = 48;
        let mut renders = HashSet::new();
        for stamp in desk_companions_pack().stamps {
            let pixels = stamp.render(size as u32);
            let alpha = |x, y| pixels[(y * size + x) * 4 + 3];
            for i in 0..size {
                assert_eq!([alpha(i, 0), alpha(i, size - 1), alpha(0, i), alpha(size - 1, i)], [0; 4], "{}", stamp.key);
            }
            assert!(
                pixels.as_chunks::<4>().0.iter().filter(|pixel| pixel[3] == 255).count() > size * size / 8,
                "{}",
                stamp.key
            );
            assert!(renders.insert(pixels), "{} duplicates another stamp", stamp.key);
        }
    }
}
