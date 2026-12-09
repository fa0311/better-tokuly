//! An original vector pack for everyday online-game conversations.
//!
//! The drawings use only the deterministic `Scene` primitives. They avoid
//! game-specific interfaces, logos and character designs.
use super::{
    art::{PackDesign, StampDesign},
    canvas::{Color, Point, Scene, Shape, pt},
};

const INK: Color = Color::rgb(0x28344f);
const WHITE: Color = Color::rgb(0xffffff);
const BLUE: Color = Color::rgb(0x65c9ed);
const DEEP_BLUE: Color = Color::rgb(0x3476ce);
const PURPLE: Color = Color::rgb(0x9a82ed);
const PINK: Color = Color::rgb(0xff829d);
const YELLOW: Color = Color::rgb(0xffd45e);
const GREEN: Color = Color::rgb(0x68d3a1);
const RED: Color = Color::rgb(0xf0757d);

fn capsule(scene: &mut Scene, from: Point, to: Point, radius: f32, color: Color) {
    scene.paint(Shape::Capsule { from, to, radius }, color);
}

fn polygon(points: &[(f32, f32)], rounding: f32) -> Shape {
    Shape::Polygon { points: points.iter().map(|(x, y)| pt(*x, *y)).collect(), rounding }
}

fn disc(scene: &mut Scene, at: Point, radius: f32, fill: Color) {
    scene.paint_outlined(Shape::Circle { center: at, radius }, fill, INK, 1.7);
}

fn controller() -> Scene {
    let mut scene = Scene::new();
    let body = Shape::Union(vec![
        Shape::Ellipse { center: pt(50.0, 55.0), rx: 34.0, ry: 24.0 },
        Shape::Circle { center: pt(22.0, 65.0), radius: 13.0 },
        Shape::Circle { center: pt(78.0, 65.0), radius: 13.0 },
    ]);
    scene.paint_outlined(body, BLUE, INK, 2.2);
    capsule(&mut scene, pt(25.0, 52.0), pt(25.0, 66.0), 2.7, WHITE);
    capsule(&mut scene, pt(18.0, 59.0), pt(32.0, 59.0), 2.7, WHITE);
    disc(&mut scene, pt(70.0, 55.0), 3.7, PINK);
    disc(&mut scene, pt(79.0, 64.0), 3.7, YELLOW);
    disc(&mut scene, pt(61.0, 64.0), 3.7, GREEN);
    disc(&mut scene, pt(70.0, 73.0), 3.7, PURPLE);
    scene
}

fn match_found() -> Scene {
    let mut scene = Scene::new();
    scene.paint(Shape::Circle { center: pt(50.0, 50.0), radius: 31.0 }, YELLOW);
    scene.paint(Shape::Circle { center: pt(50.0, 50.0), radius: 24.0 }, WHITE);
    scene.paint(Shape::Circle { center: pt(50.0, 50.0), radius: 17.0 }, PURPLE);
    scene.paint(Shape::Circle { center: pt(50.0, 50.0), radius: 10.0 }, BLUE);
    scene.paint(Shape::Circle { center: pt(50.0, 50.0), radius: 3.5 }, INK);
    // A pair of matched player tokens orbiting the target.
    for (at, fill) in [(pt(22.0, 24.0), PINK), (pt(78.0, 76.0), GREEN)] {
        scene.paint_outlined(Shape::Circle { center: at, radius: 10.0 }, fill, INK, 1.8);
        scene.paint(Shape::Circle { center: pt(at.x - 2.2, at.y - 2.4), radius: 1.5 }, WHITE);
    }
    scene
}

fn victory() -> Scene {
    let mut scene = Scene::new();
    let cup = Shape::Union(vec![
        polygon(&[(34.0, 20.0), (66.0, 20.0), (63.0, 48.0), (56.0, 57.0), (44.0, 57.0), (37.0, 48.0)], 2.0),
        Shape::Arc { center: pt(34.0, 34.0), radius: 12.0, start: 60.0, end: 270.0, width: 5.0 },
        Shape::Arc { center: pt(66.0, 34.0), radius: 12.0, start: 270.0, end: 480.0, width: 5.0 },
    ]);
    scene.paint_outlined(cup, YELLOW, INK, 2.0);
    capsule(&mut scene, pt(50.0, 57.0), pt(50.0, 69.0), 3.5, INK);
    scene.paint_outlined(Shape::Ellipse { center: pt(50.0, 73.0), rx: 19.0, ry: 5.0 }, YELLOW, INK, 1.8);
    // Crown glint.
    scene.paint(polygon(&[(46.0, 28.0), (50.0, 36.0), (54.0, 28.0), (53.0, 41.0), (47.0, 41.0)], 0.8), WHITE);
    for (at, size) in [(pt(21.0, 24.0), 5.0), (pt(80.0, 27.0), 4.0), (pt(77.0, 56.0), 3.0)] {
        scene.paint(
            Shape::Union(vec![
                Shape::Capsule { from: pt(at.x - size, at.y), to: pt(at.x + size, at.y), radius: 1.2 },
                Shape::Capsule { from: pt(at.x, at.y - size), to: pt(at.x, at.y + size), radius: 1.2 },
            ]),
            PINK,
        );
    }
    scene
}

fn try_again() -> Scene {
    let mut scene = Scene::new();
    // A soft, original game-piece creature, slumped beside a fallen flag.
    scene.paint_outlined(Shape::Ellipse { center: pt(43.0, 60.0), rx: 25.0, ry: 22.0 }, PURPLE, INK, 2.0);
    scene.paint(Shape::Ellipse { center: pt(43.0, 69.0), rx: 13.0, ry: 7.0 }, Color::rgb(0xc8baff));
    capsule(&mut scene, pt(34.0, 54.0), pt(40.0, 56.0), 1.8, INK);
    capsule(&mut scene, pt(46.0, 56.0), pt(52.0, 54.0), 1.8, INK);
    scene.paint(Shape::Arc { center: pt(43.0, 65.0), radius: 5.0, start: 205.0, end: 335.0, width: 1.8 }, INK);
    capsule(&mut scene, pt(76.0, 34.0), pt(76.0, 79.0), 2.0, INK);
    scene.paint_outlined(polygon(&[(76.0, 34.0), (91.0, 39.0), (76.0, 45.0)], 1.0), RED, INK, 1.0);
    // Retry loop.
    scene.paint(Shape::Arc { center: pt(28.0, 28.0), radius: 11.0, start: 210.0, end: 525.0, width: 3.4 }, BLUE);
    scene.paint(polygon(&[(17.0, 20.0), (26.0, 19.0), (21.0, 27.0)], 1.0), BLUE);
    scene
}

fn connection_lost() -> Scene {
    let mut scene = Scene::new();
    // Router with two independently readable antennae and a broken signal.
    scene.paint_outlined(Shape::Ellipse { center: pt(50.0, 67.0), rx: 28.0, ry: 13.0 }, BLUE, INK, 2.0);
    for x in [40.0, 50.0, 60.0] {
        scene.paint(Shape::Circle { center: pt(x, 68.0), radius: 2.0 }, WHITE);
    }
    capsule(&mut scene, pt(39.0, 55.0), pt(33.0, 43.0), 1.8, INK);
    capsule(&mut scene, pt(61.0, 55.0), pt(67.0, 43.0), 1.8, INK);
    scene.paint(Shape::Arc { center: pt(28.0, 39.0), radius: 14.0, start: 300.0, end: 420.0, width: 2.8 }, GREEN);
    scene.paint(Shape::Arc { center: pt(72.0, 39.0), radius: 14.0, start: 120.0, end: 240.0, width: 2.8 }, GREEN);
    // Broken middle wave and a warning bolt.
    capsule(&mut scene, pt(39.0, 27.0), pt(46.0, 32.0), 2.2, RED);
    capsule(&mut scene, pt(54.0, 32.0), pt(61.0, 27.0), 2.2, RED);
    scene.paint_outlined(
        polygon(&[(53.0, 38.0), (43.0, 55.0), (51.0, 54.0), (47.0, 65.0), (61.0, 47.0), (53.0, 48.0)], 0.8),
        YELLOW,
        INK,
        1.0,
    );
    scene
}

fn loading() -> Scene {
    let mut scene = Scene::new();
    // Floating progress ring with a distinct highlighted segment.
    scene.paint(Shape::Circle { center: pt(50.0, 48.0), radius: 28.0 }, Color::rgb(0xe6eafa));
    scene.paint(Shape::Arc { center: pt(50.0, 48.0), radius: 28.0, start: 210.0, end: 485.0, width: 8.0 }, DEEP_BLUE);
    scene.paint_outlined(Shape::Circle { center: pt(50.0, 48.0), radius: 16.0 }, WHITE, INK, 1.4);
    scene.paint(Shape::Circle { center: pt(44.0, 46.0), radius: 1.8 }, INK);
    scene.paint(Shape::Circle { center: pt(56.0, 46.0), radius: 1.8 }, INK);
    scene.paint(Shape::Arc { center: pt(50.0, 51.0), radius: 4.5, start: 25.0, end: 155.0, width: 1.7 }, INK);
    // Motion ticks give the spinner a unique silhouette at small sizes.
    capsule(&mut scene, pt(50.0, 10.0), pt(50.0, 15.0), 1.7, PINK);
    capsule(&mut scene, pt(84.0, 29.0), pt(88.0, 26.0), 1.7, YELLOW);
    capsule(&mut scene, pt(15.0, 28.0), pt(19.0, 31.0), 1.7, GREEN);
    scene
}

fn logged_in() -> Scene {
    let mut scene = Scene::new();
    // Open doorway and a friendly avatar stepping through it.
    scene.paint_outlined(polygon(&[(24.0, 17.0), (59.0, 22.0), (59.0, 78.0), (24.0, 83.0)], 2.0), DEEP_BLUE, INK, 2.0);
    scene.paint(polygon(&[(32.0, 26.0), (52.0, 29.0), (52.0, 71.0), (32.0, 74.0)], 1.0), Color::rgb(0xc9efff));
    scene.paint(Shape::Circle { center: pt(46.0, 47.0), radius: 7.0 }, YELLOW);
    scene.paint_outlined(Shape::Ellipse { center: pt(46.0, 68.0), rx: 11.0, ry: 9.0 }, PINK, INK, 1.4);
    // Green check badge.
    scene.paint_outlined(Shape::Circle { center: pt(73.0, 30.0), radius: 15.0 }, GREEN, INK, 1.8);
    capsule(&mut scene, pt(65.0, 30.0), pt(71.0, 36.0), 2.3, WHITE);
    capsule(&mut scene, pt(71.0, 36.0), pt(82.0, 23.0), 2.3, WHITE);
    scene
}

fn good_game() -> Scene {
    let mut scene = Scene::new();
    // Two friendly hands meet; the central sparkle signals a good match.
    scene.paint_outlined(
        polygon(
            &[
                (13.0, 45.0),
                (24.0, 37.0),
                (42.0, 48.0),
                (50.0, 57.0),
                (45.0, 63.0),
                (35.0, 55.0),
                (27.0, 68.0),
                (20.0, 64.0),
                (15.0, 57.0),
            ],
            2.0,
        ),
        PINK,
        INK,
        1.6,
    );
    scene.paint_outlined(
        polygon(
            &[
                (87.0, 45.0),
                (76.0, 37.0),
                (58.0, 48.0),
                (50.0, 57.0),
                (55.0, 63.0),
                (65.0, 55.0),
                (73.0, 68.0),
                (80.0, 64.0),
                (85.0, 57.0),
            ],
            2.0,
        ),
        BLUE,
        INK,
        1.6,
    );
    scene.paint(
        Shape::Union(vec![
            polygon(
                &[
                    (50.0, 23.0),
                    (54.0, 34.0),
                    (65.0, 38.0),
                    (54.0, 42.0),
                    (50.0, 53.0),
                    (46.0, 42.0),
                    (35.0, 38.0),
                    (46.0, 34.0),
                ],
                1.0,
            ),
            Shape::Circle { center: pt(50.0, 38.0), radius: 4.0 },
        ]),
        YELLOW,
    );
    scene.paint(Shape::Circle { center: pt(25.0, 23.0), radius: 3.0 }, GREEN);
    scene.paint(Shape::Circle { center: pt(76.0, 76.0), radius: 3.0 }, PURPLE);
    scene
}

/// The eight-stamp gaming conversation pack, ready for registration in `art::packs()`.
pub fn game_pack() -> PackDesign {
    let stamps = vec![
        StampDesign {
            key: "luna-game-party",
            name: "一緒に遊ぼ!",
            emoji: "🎮",
            keywords: &["gaming", "party", "play", "online"],
            scene: controller(),
            raster: None,
            color: BLUE,
        },
        StampDesign {
            key: "luna-game-match",
            name: "マッチした!",
            emoji: "🎯",
            keywords: &["match", "queue", "team", "ready"],
            scene: match_found(),
            raster: None,
            color: PURPLE,
        },
        StampDesign {
            key: "luna-game-win",
            name: "勝ったー!",
            emoji: "🏆",
            keywords: &["win", "victory", "champion", "rank"],
            scene: victory(),
            raster: None,
            color: YELLOW,
        },
        StampDesign {
            key: "luna-game-retry",
            name: "次いこ!",
            emoji: "🔁",
            keywords: &["retry", "again", "defeat", "next"],
            scene: try_again(),
            raster: None,
            color: PURPLE,
        },
        StampDesign {
            key: "luna-game-lag",
            name: "回線よわよわ",
            emoji: "📶",
            keywords: &["connection", "network", "lag", "offline"],
            scene: connection_lost(),
            raster: None,
            color: BLUE,
        },
        StampDesign {
            key: "luna-game-loading",
            name: "まだかな…",
            emoji: "⏳",
            keywords: &["loading", "wait", "waiting", "spinner"],
            scene: loading(),
            raster: None,
            color: DEEP_BLUE,
        },
        StampDesign {
            key: "luna-game-login",
            name: "ログイン完了!",
            emoji: "✅",
            keywords: &["login", "logged", "online", "success"],
            scene: logged_in(),
            raster: None,
            color: GREEN,
        },
        StampDesign {
            key: "luna-game-gg",
            name: "ナイスゲーム!",
            emoji: "🤝",
            keywords: &["gg", "goodgame", "match", "friends"],
            scene: good_game(),
            raster: None,
            color: PINK,
        },
    ];
    PackDesign {
        key: "luna-game-online-v1",
        name: "オンラインゲーム日和",
        description: "マッチングから勝利も回線トラブルも!オンラインゲームの会話に使えるスタンプ。",
        tags: &["ゲーム", "オンライン", "マッチング", "公式"],
        stamps,
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::*;

    #[test]
    fn pack_metadata_and_stamp_text_fit_the_contract() {
        let pack = game_pack();
        assert_eq!(pack.key, "luna-game-online-v1");
        assert!(crate::validate::pack_name(pack.name).is_ok());
        assert!(crate::validate::description(pack.description).is_ok());
        assert!(crate::validate::tags(pack.tags).is_ok());
        assert_eq!(pack.stamps.len(), 8);

        let mut stamp_keys = HashSet::new();
        for stamp in &pack.stamps {
            assert!(stamp_keys.insert(stamp.key), "stamp key {} is unique", stamp.key);
            let text = crate::validate::stamp_text(stamp.name, stamp.emoji, stamp.keywords).unwrap();
            assert_eq!(text.keywords.len(), stamp.keywords.len(), "{} keywords are normalized", stamp.key);
        }
    }

    #[test]
    fn all_scenes_are_distinct_transparent_and_legible_at_48px() {
        let pack = game_pack();
        let mut renders = HashSet::new();
        for stamp in &pack.stamps {
            let pixels = stamp.scene.render(48);
            assert_eq!(pixels[3], 0, "{} has a transparent top-left corner", stamp.key);
            assert_eq!(pixels[47 * 48 * 4 + 47 * 4 + 3], 0, "{} has a transparent bottom-right corner", stamp.key);

            let mut bounds = (48usize, 48usize, 0usize, 0usize);
            for (index, pixel) in pixels.chunks_exact(4).enumerate() {
                if pixel[3] != 0 {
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
                "{} stays inside its 48px canvas: {bounds:?}",
                stamp.key
            );
            renders.insert(pixels);
        }
        assert_eq!(renders.len(), pack.stamps.len(), "all eight scenes differ at 48px");
    }
}
