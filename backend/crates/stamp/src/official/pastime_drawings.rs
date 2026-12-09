//! Themed conversation stamps made from original shapes on the official 100-unit canvas.
use super::{
    art::{PackDesign, StampDesign},
    canvas::{Color, Scene, Shape, pt},
};

const INK: Color = Color::rgb(0x2f3345);
const CREAM: Color = Color::rgb(0xfff6dc);
const WHITE: Color = Color::rgb(0xfffcf7);
const GOLD: Color = Color::rgb(0xffca61);
const PEACH: Color = Color::rgb(0xffae88);
const PINK: Color = Color::rgb(0xf6869e);
const CORAL: Color = Color::rgb(0xed7669);
const MINT: Color = Color::rgb(0xa0dfc4);
const GREEN: Color = Color::rgb(0x72c397);
const TEAL: Color = Color::rgb(0x55b7b7);
const BLUE: Color = Color::rgb(0x8acbf3);
const LILAC: Color = Color::rgb(0xb9a8ef);
const BROWN: Color = Color::rgb(0xc38d6a);

struct Inked(Scene);

impl Inked {
    fn outline(&mut self, shape: Shape, color: Color) {
        self.0.paint_outlined(shape, color, INK, 1.8);
    }

    fn oval(&mut self, x: f32, y: f32, rx: f32, ry: f32, color: Color) {
        self.outline(Shape::Ellipse { center: pt(x, y), rx, ry }, color);
    }

    fn dot(&mut self, x: f32, y: f32, radius: f32, color: Color) {
        self.0.paint(Shape::Circle { center: pt(x, y), radius }, color);
    }

    fn line(&mut self, from: (f32, f32), to: (f32, f32), radius: f32, color: Color) {
        self.0.paint(Shape::Capsule { from: pt(from.0, from.1), to: pt(to.0, to.1), radius }, color);
    }

    fn arc(&mut self, x: f32, y: f32, radius: f32, angles: (f32, f32), color: Color) {
        self.0.paint(Shape::Arc { center: pt(x, y), radius, start: angles.0, end: angles.1, width: 3.0 }, color);
    }

    fn polygon(&mut self, points: &[(f32, f32)], rounding: f32, color: Color) {
        self.outline(Shape::Polygon { points: points.iter().map(|&(x, y)| pt(x, y)).collect(), rounding }, color);
    }

    fn rect(&mut self, x: f32, y: f32, w: f32, h: f32, color: Color) {
        self.polygon(&[(x, y), (x + w, y), (x + w, y + h), (x, y + h)], 2.5, color);
    }

    fn shine(&mut self, x: f32, y: f32, size: f32, color: Color) {
        self.line((x - size, y), (x + size, y), 1.6, color);
        self.line((x, y - size), (x, y + size), 1.6, color);
    }

    fn heart(&mut self, x: f32, y: f32, r: f32, color: Color) {
        self.outline(
            Shape::Union(vec![
                Shape::Circle { center: pt(x - r * 0.5, y - r * 0.45), radius: r * 0.7 },
                Shape::Circle { center: pt(x + r * 0.5, y - r * 0.45), radius: r * 0.7 },
                Shape::Polygon {
                    points: vec![pt(x - r, y), pt(x, y - r), pt(x + r, y), pt(x, y + r * 1.05)],
                    rounding: 0.0,
                },
            ]),
            color,
        );
    }

    fn check(&mut self, x: f32, y: f32, size: f32, color: Color) {
        self.line((x - size, y), (x - size * 0.3, y + size * 0.65), 2.5, color);
        self.line((x - size * 0.3, y + size * 0.65), (x + size, y - size * 0.75), 2.5, color);
    }

    fn face(&mut self, x: f32, y: f32) {
        self.dot(x - 6., y, 1.8, INK);
        self.dot(x + 6., y, 1.8, INK);
        self.arc(x, y + 2., 3., (25., 155.), INK);
    }

    fn drop(&mut self, x: f32, y: f32, size: f32, color: Color) {
        self.polygon(&[(x, y - size), (x - size * 0.55, y), (x, y + size * 0.55), (x + size * 0.55, y)], 1.6, color);
    }

    fn bubble(&mut self, x: f32, y: f32, w: f32, h: f32, color: Color) {
        self.polygon(
            &[(x, y), (x + w, y), (x + w, y + h), (x + 15., y + h), (x + 5., y + h + 8.), (x + 5., y + h), (x, y + h)],
            3.,
            color,
        );
    }

    fn envelope(&mut self, x: f32, y: f32, w: f32, h: f32, color: Color) {
        self.rect(x, y, w, h, color);
        self.line((x, y + 2.), (x + w / 2., y + h * 0.55), 1.5, INK);
        self.line((x + w / 2., y + h * 0.55), (x + w, y + 2.), 1.5, INK);
    }

    fn box_front(&mut self, x: f32, y: f32, w: f32, h: f32, color: Color) {
        self.rect(x, y, w, h, color);
        self.rect(x - 3., y - 7., w + 6., 8., color);
    }

    fn house(&mut self, x: f32, y: f32, color: Color) {
        self.rect(x + 5., y + 22., 42., 34., CREAM);
        self.polygon(&[(x, y + 24.), (x + 26., y), (x + 52., y + 24.)], 3.5, color);
        self.rect(x + 22., y + 41., 9., 13., BROWN);
        self.rect(x + 9., y + 34., 6., 7., BLUE);
    }

    fn coin(&mut self, x: f32, y: f32, r: f32) {
        self.oval(x, y, r, r, GOLD);
        self.line((x, y - r * 0.45), (x, y + r * 0.45), 1.5, BROWN);
        self.line((x - r * 0.24, y), (x + r * 0.24, y), 1.5, BROWN);
    }
}

struct Motif {
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    draw: fn(&mut Inked),
}

fn icon(
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    draw: fn(&mut Inked),
) -> Motif {
    Motif { key, name, emoji, keywords, draw }
}

fn pack(
    key: &'static str,
    name: &'static str,
    description: &'static str,
    tags: &'static [&'static str],
    color: Color,
    icons: [Motif; 8],
) -> PackDesign {
    let stamps = icons
        .into_iter()
        .map(|Motif { key, name, emoji, keywords, draw }| {
            let mut art = Inked(Scene::new());
            draw(&mut art);
            StampDesign { key, name, emoji, keywords, art: art.0.into(), color }
        })
        .collect();
    PackDesign { key, name, description, tags, stamps }
}

pub(super) fn packs() -> [PackDesign; 16] {
    [
        gardening(),
        aquarium(),
        trails(),
        commute(),
        job_hunt(),
        moving(),
        birthday(),
        wedding(),
        health(),
        preparedness(),
        budgeting(),
        languages(),
        coding(),
        crafts(),
        chores(),
        neighborhood(),
    ]
}

fn gardening() -> PackDesign {
    pack(
        "garden-notes",
        "ときどき園芸便り",
        "芽が出た日も、植え替えの日も。植物の小さな変化を届けよう！",
        &["公式", "園芸", "観葉植物"],
        GREEN,
        [
            icon("sprout", "芽が出たよ！", "🌱", &["sprout", "seedling", "発芽", "芽"], |a| {
                a.oval(50., 74., 29., 9., BROWN);
                a.line((50., 72.), (50., 36.), 2.4, INK);
                a.oval(38., 47., 12., 7., GREEN);
                a.oval(63., 34., 13., 8., MINT);
                a.shine(79., 22., 5., GOLD);
            }),
            icon("watering", "水やりしたよ", "💧", &["watering", "water", "水やり", "じょうろ"], |a| {
                a.arc(33., 53., 14., (85., 275.), INK);
                a.polygon(&[(58., 53.), (77., 36.), (83., 40.), (65., 67.)], 2.5, TEAL);
                a.rect(33., 43., 32., 29., TEAL);
                a.oval(49., 43., 15., 4., MINT);
                a.drop(84., 24., 6., BLUE);
                a.face(48., 58.);
            }),
            icon("repot", "植え替え完了！", "🪴", &["repotting", "pot", "植え替え", "鉢植え"], |a| {
                a.polygon(&[(25., 52.), (67., 52.), (60., 80.), (32., 80.)], 3., PEACH);
                a.rect(23., 44., 46., 9., BROWN);
                a.line((46., 47.), (46., 24.), 2., INK);
                a.oval(36., 31., 10., 6., GREEN);
                a.oval(54., 23., 9., 6., MINT);
                a.check(79., 38., 7., GREEN);
            }),
            icon("bloom", "花が咲いた！", "🌼", &["bloom", "flower", "開花", "花"], |a| {
                a.line((50., 45.), (50., 81.), 3., GREEN);
                a.oval(60., 70., 11., 5., MINT);
                for (x, y) in [(50., 22.), (65., 34.), (59., 51.), (41., 51.), (35., 34.)] {
                    a.oval(x, y, 10., 10., WHITE);
                }
                a.oval(50., 38., 12., 12., GOLD);
                a.face(50., 37.);
            }),
            icon("sunlight", "日当たりよし", "☀️", &["sunlight", "sun", "日当たり", "日光"], |a| {
                a.oval(67., 31., 12., 12., GOLD);
                a.line((67., 12.), (67., 15.), 2., GOLD);
                a.line((86., 31.), (90., 31.), 2., GOLD);
                a.line((81., 17.), (85., 13.), 2., GOLD);
                a.rect(24., 68., 36., 12., PEACH);
                a.oval(40., 53., 19., 13., GREEN);
                a.line((28., 60.), (51., 49.), 1.6, INK);
            }),
            icon("prune", "剪定したよ", "✂️", &["pruning", "shears", "剪定", "枝切り"], |a| {
                a.polygon(&[(42., 57.), (36., 19.), (53., 31.), (53., 55.)], 2., WHITE);
                a.polygon(&[(49., 60.), (61., 27.), (71., 17.), (65., 49.)], 2., BLUE);
                a.oval(37., 68., 12., 11., PINK);
                a.oval(60., 74., 12., 11., PINK);
                a.dot(51., 55., 3., INK);
                a.oval(77., 46., 9., 5., MINT);
            }),
            icon("new-leaf", "新しい葉っぱ！", "🍃", &["leaf", "foliage", "新芽", "葉っぱ"], |a| {
                a.polygon(
                    &[(25., 66.), (28., 41.), (45., 26.), (77., 17.), (75., 47.), (58., 68.), (37., 74.)],
                    5.,
                    MINT,
                );
                a.line((25., 78.), (65., 29.), 2.4, GREEN);
                a.line((47., 50.), (44., 37.), 1.5, GREEN);
                a.line((48., 52.), (62., 50.), 1.5, GREEN);
                a.shine(78., 69., 6., GOLD);
            }),
            icon("harvest", "収穫できた！", "🧺", &["harvest", "basket", "収穫", "家庭菜園"], |a| {
                a.arc(50., 52., 23., (175., 365.), INK);
                a.oval(35., 49., 12., 11., CORAL);
                a.oval(57., 43., 11., 13., GOLD);
                a.oval(67., 52., 9., 8., CORAL);
                a.line((56., 32.), (61., 26.), 2., GREEN);
                a.polygon(&[(22., 54.), (78., 54.), (68., 78.), (32., 78.)], 3., BROWN);
                a.line((31., 64.), (69., 64.), 2., CREAM);
            }),
        ],
    )
}

fn aquarium() -> PackDesign {
    pack(
        "aquarium-encounters",
        "水族館で会えたよ",
        "水の中の出会いを、いきもののシルエットでおすそわけ。",
        &["公式", "水族館", "海"],
        BLUE,
        [
            icon(
                "dolphin",
                "イルカがジャンプ！",
                "🐬",
                &["dolphin", "jump", "イルカ", "ジャンプ"],
                |a| {
                    a.polygon(&[(39., 42.), (46., 23.), (59., 40.)], 2., TEAL);
                    a.polygon(&[(26., 54.), (14., 45.), (17., 60.), (10., 68.), (34., 66.)], 2., TEAL);
                    a.oval(52., 49., 26., 13., BLUE);
                    a.oval(75., 52., 9., 4., BLUE);
                    a.dot(68., 46., 2.4, INK);
                    a.arc(54., 78., 17., (202., 338.), TEAL);
                },
            ),
            icon(
                "jellyfish",
                "クラゲふわふわ",
                "🪼",
                &["jellyfish", "floating", "クラゲ", "ふわふわ"],
                |a| {
                    for (x, color) in [(33., LILAC), (45., PINK), (56., LILAC), (67., PINK)] {
                        a.line((x, 50.), (x, 71.), 2.6, color);
                        a.arc(x + 4., 73., 4., (0., 180.), color);
                    }
                    a.oval(50., 42., 28., 20., LILAC);
                    a.oval(50., 52., 27., 5., PINK);
                    a.face(50., 39.);
                    a.shine(82., 25., 5., BLUE);
                },
            ),
            icon("octopus", "タコ見つけた！", "🐙", &["octopus", "aquarium", "タコ", "水族館"], |a| {
                for (x, y) in [(19., 64.), (30., 73.), (43., 79.), (57., 79.), (70., 73.), (81., 64.)] {
                    a.line((50., 57.), (x, y), 5., INK);
                    a.line((50., 57.), (x, y), 3.3, CORAL);
                    a.dot(x, y, 1.5, CREAM);
                }
                a.oval(50., 43., 23., 24., CORAL);
                a.face(50., 43.);
            }),
            icon("ray", "エイがすいすい", "🌊", &["stingray", "gliding", "エイ", "泳ぐ"], |a| {
                a.arc(60., 72., 14., (69., 178.), INK);
                a.polygon(
                    &[(13., 52.), (39., 28.), (50., 24.), (61., 28.), (87., 52.), (64., 67.), (50., 70.), (36., 67.)],
                    3.,
                    TEAL,
                );
                a.face(50., 49.);
                a.dot(26., 45., 2., WHITE);
                a.dot(74., 45., 2., WHITE);
            }),
            icon("shark", "サメが来た！", "🦈", &["shark", "swimming", "サメ", "鮫"], |a| {
                a.polygon(&[(39., 42.), (45., 19.), (60., 43.)], 2., BLUE);
                a.polygon(&[(25., 49.), (12., 33.), (14., 51.), (11., 68.), (27., 58.)], 2., BLUE);
                a.oval(55., 53., 29., 15., BLUE);
                a.arc(67., 52., 10., (6., 90.), INK);
                a.dot(69., 47., 2.1, INK);
                a.line((48., 51.), (46., 56.), 1.5, INK);
                a.line((43., 50.), (41., 55.), 1.5, INK);
            }),
            icon("crab", "カニが横歩き", "🦀", &["crab", "sideways", "カニ", "横歩き"], |a| {
                for x in [27., 37., 63., 73.] {
                    a.line((50., 56.), (x, 73.), 3., CORAL);
                }
                a.line((31., 54.), (23., 42.), 4., CORAL);
                a.line((69., 54.), (77., 42.), 4., CORAL);
                a.arc(21., 34., 9., (0., 250.), CORAL);
                a.arc(79., 34., 9., (290., 540.), CORAL);
                a.oval(50., 55., 22., 14., CORAL);
                a.face(50., 52.);
            }),
            icon("puffer", "フグがぷくー", "🐡", &["pufferfish", "puffer", "フグ", "ふくらむ"], |a| {
                a.polygon(&[(27., 49.), (13., 41.), (13., 64.), (28., 56.)], 2.5, PEACH);
                a.oval(54., 51., 26., 24., GOLD);
                a.dot(45., 38., 2.5, BROWN);
                a.dot(37., 49., 2.5, BROWN);
                a.dot(48., 61., 2.5, BROWN);
                a.dot(65., 46., 2., INK);
                a.oval(74., 55., 4., 3., WHITE);
            }),
            icon("shell", "貝がきらり", "🐚", &["seashell", "shell", "貝殻", "貝"], |a| {
                a.polygon(
                    &[(25., 61.), (17., 44.), (29., 27.), (50., 22.), (71., 27.), (83., 44.), (75., 61.), (50., 76.)],
                    4.,
                    PEACH,
                );
                for x in [28., 40., 60., 72.] {
                    a.line((x, 41.), (50., 70.), 1.8, CORAL);
                }
                a.oval(50., 67., 9., 8., WHITE);
                a.shine(78., 22., 5., GOLD);
            }),
        ],
    )
}

fn trails() -> PackDesign {
    pack(
        "trail-and-camp",
        "山とキャンプの連絡帳",
        "登山口からテントの中まで、山の仲間にひとこと届けよう。",
        &["公式", "登山", "キャンプ"],
        TEAL,
        [
            icon("trailhead", "登山口に着いた！", "🥾", &["trailhead", "hike", "登山口", "登山"], |a| {
                a.line((48., 27.), (48., 81.), 4., INK);
                a.polygon(&[(23., 30.), (69., 30.), (80., 41.), (69., 52.), (23., 52.)], 3., MINT);
                a.line((36., 41.), (64., 41.), 2., INK);
                a.polygon(&[(13., 81.), (25., 67.), (37., 81.)], 2., GREEN);
            }),
            icon("summit", "山頂に着いた！", "⛰️", &["summit", "mountain", "山頂", "登頂"], |a| {
                a.polygon(&[(12., 76.), (48., 31.), (86., 76.)], 3., TEAL);
                a.polygon(&[(36., 47.), (48., 31.), (62., 47.), (53., 45.), (47., 52.), (43., 46.)], 1., CREAM);
                a.line((48., 31.), (48., 15.), 1.7, INK);
                a.polygon(&[(50., 16.), (68., 20.), (50., 25.)], 1., CORAL);
            }),
            icon("camp", "テント張れた！", "⛺", &["tent", "campsite", "テント", "設営"], |a| {
                a.polygon(&[(13., 76.), (42., 29.), (57., 29.), (83., 76.)], 3., PEACH);
                a.polygon(&[(25., 76.), (52., 36.), (77., 76.)], 2., GOLD);
                a.polygon(&[(39., 75.), (52., 52.), (63., 75.)], 2., INK);
                a.line((18., 79.), (81., 79.), 1.8, TEAL);
                a.shine(78., 29., 5., GOLD);
            }),
            icon("fire", "焚き火しよう", "🔥", &["campfire", "bonfire", "焚き火", "火"], |a| {
                a.line((27., 78.), (70., 67.), 4., BROWN);
                a.line((28., 67.), (73., 78.), 4., BROWN);
                a.polygon(
                    &[(26., 58.), (31., 42.), (44., 48.), (53., 19.), (72., 46.), (74., 60.), (64., 70.), (38., 70.)],
                    4.,
                    CORAL,
                );
                a.polygon(&[(39., 60.), (52., 43.), (63., 59.), (54., 67.)], 2., GOLD);
                a.dot(72., 25., 2.5, GOLD);
                a.dot(31., 28., 2., CORAL);
            }),
            icon("boots", "出発の準備よし", "🥾", &["boots", "gear", "登山靴", "出発"], |a| {
                a.polygon(
                    &[(20., 37.), (47., 37.), (50., 59.), (74., 62.), (81., 74.), (79., 81.), (20., 81.)],
                    3.,
                    BROWN,
                );
                a.line((21., 74.), (78., 74.), 2.5, CREAM);
                a.line((35., 47.), (49., 47.), 1.7, WHITE);
                a.line((35., 55.), (50., 55.), 1.7, WHITE);
                a.check(67., 33., 9., GREEN);
            }),
            icon("map", "道を確認中", "🧭", &["compass", "route", "方角", "道順"], |a| {
                a.oval(50., 51., 31., 31., CREAM);
                a.oval(50., 51., 24., 24., BLUE);
                a.polygon(&[(62., 36.), (54., 55.), (39., 66.), (46., 48.)], 1., CORAL);
                a.dot(50., 51., 2., WHITE);
                a.line((50., 22.), (50., 30.), 1.5, INK);
                a.line((71., 51.), (77., 51.), 1.5, INK);
                a.shine(82., 22., 4., GOLD);
            }),
            icon("break", "山小屋で休憩", "🛖", &["cabin", "hut", "山小屋", "休憩"], |a| {
                a.house(23., 25., CORAL);
                a.polygon(&[(9., 61.), (18., 39.), (26., 61.)], 2., GREEN);
                a.line((18., 63.), (18., 76.), 2., INK);
                a.arc(68., 18., 8., (128., 220.), TEAL);
                a.dot(79., 15., 2., BLUE);
            }),
            icon(
                "headlamp",
                "足元に気をつけて",
                "🔦",
                &["headlamp", "light", "ヘッドライト", "足元"],
                |a| {
                    a.polygon(&[(58., 43.), (87., 31.), (87., 68.), (58., 57.)], 2., CREAM);
                    a.arc(40., 51., 25., (130., 275.), TEAL);
                    a.rect(24., 43., 34., 16., TEAL);
                    a.oval(55., 51., 6., 10., GOLD);
                    a.shine(79., 51., 5., GOLD);
                },
            ),
        ],
    )
}

fn commute() -> PackDesign {
    pack(
        "rail-commute",
        "電車で向かってるよ",
        "乗り換え、遅延、改札前。電車で移動中の連絡に。",
        &["公式", "電車", "通勤"],
        BLUE,
        [
            icon("boarded", "電車に乗ったよ", "🚃", &["train", "boarding", "電車", "乗車"], |a| {
                a.line((33., 69.), (23., 82.), 2., INK);
                a.line((67., 69.), (77., 82.), 2., INK);
                a.rect(23., 20., 54., 49., BLUE);
                a.rect(30., 28., 37., 15., WHITE);
                a.dot(34., 56., 3., GOLD);
                a.dot(65., 56., 3., GOLD);
                a.line((31., 78.), (69., 78.), 2., INK);
            }),
            icon("transfer", "乗り換え中", "🔁", &["transfer", "platform", "乗り換え", "乗換"], |a| {
                a.arc(50., 50., 27., (185., 336.), TEAL);
                a.polygon(&[(68., 28.), (79., 39.), (84., 25.)], 2., TEAL);
                a.arc(50., 50., 27., (5., 155.), CORAL);
                a.polygon(&[(31., 70.), (21., 61.), (16., 73.)], 2., CORAL);
                a.dot(50., 50., 5., GOLD);
            }),
            icon("delayed", "電車が遅れてる", "⏰", &["delay", "railway", "遅延", "電車"], |a| {
                a.oval(41., 51., 27., 27., CREAM);
                a.line((41., 35.), (41., 51.), 2.3, INK);
                a.line((41., 51.), (52., 58.), 2.3, INK);
                a.polygon(&[(78., 40.), (91., 66.), (65., 66.)], 2., GOLD);
                a.line((78., 48.), (78., 56.), 1.8, INK);
                a.dot(78., 61., 1.7, INK);
            }),
            icon("missed", "一本逃した…", "🚉", &["missed", "departure", "乗り遅れ", "発車"], |a| {
                a.rect(46., 26., 38., 40., TEAL);
                a.rect(53., 32., 23., 11., MINT);
                a.dot(55., 56., 2.5, GOLD);
                a.dot(75., 56., 2.5, GOLD);
                a.line((17., 40.), (34., 40.), 2., INK);
                a.line((10., 50.), (32., 50.), 2., INK);
                a.line((18., 60.), (35., 60.), 2., INK);
                a.line((52., 73.), (79., 73.), 2., TEAL);
            }),
            icon(
                "ticket-gate",
                "改札前にいるよ",
                "🎫",
                &["gate", "ticket", "改札", "待ち合わせ"],
                |a| {
                    a.rect(19., 38., 24., 39., TEAL);
                    a.rect(57., 38., 24., 39., TEAL);
                    a.rect(16., 28., 30., 15., BLUE);
                    a.rect(54., 28., 30., 15., BLUE);
                    a.line((28., 35.), (36., 35.), 2., WHITE);
                    a.check(68., 35., 5., MINT);
                    a.line((44., 57.), (57., 57.), 2.3, INK);
                },
            ),
            icon("lining-up", "ホームに並んでる", "🚏", &["queue", "station", "ホーム", "整列"], |a| {
                a.line((18., 75.), (82., 75.), 3.5, GOLD);
                a.oval(28., 35., 8., 8., PEACH);
                a.oval(50., 29., 8., 8., PEACH);
                a.oval(72., 35., 8., 8., PEACH);
                a.rect(22., 49., 12., 15., TEAL);
                a.rect(44., 43., 12., 21., BLUE);
                a.rect(66., 49., 12., 15., LILAC);
            }),
            icon("packed", "車内ぎゅうぎゅう", "🚇", &["crowd", "packed", "満員", "混雑"], |a| {
                a.rect(17., 26., 66., 49., TEAL);
                a.rect(26., 34., 48., 32., BLUE);
                a.oval(35., 50., 6., 8., PEACH);
                a.oval(50., 46., 6., 8., CREAM);
                a.oval(64., 50., 6., 8., PEACH);
                a.dot(35., 48., 1.5, INK);
                a.dot(50., 44., 1.5, INK);
                a.dot(64., 48., 1.5, INK);
            }),
            icon(
                "last-train",
                "終電に間に合った！",
                "🌙",
                &["last-train", "rail", "終電", "帰宅"],
                |a| {
                    a.rect(19., 40., 62., 31., LILAC);
                    a.rect(26., 46., 14., 11., CREAM);
                    a.rect(45., 46., 14., 11., CREAM);
                    a.dot(72., 60., 3., GOLD);
                    a.line((23., 76.), (76., 76.), 2., INK);
                    a.arc(64., 23., 12., (19., 184.), GOLD);
                    a.check(82., 24., 5., GREEN);
                },
            ),
        ],
    )
}

fn job_hunt() -> PackDesign {
    pack(
        "job-hunt-notes",
        "就活いってきます",
        "応募前の準備から合格の報告まで、就活中のひとこと。",
        &["公式", "就活", "面接"],
        TEAL,
        [
            icon("resume", "履歴書できた！", "📄", &["resume", "application", "履歴書", "応募"], |a| {
                a.rect(27., 19., 43., 61., WHITE);
                a.oval(40., 36., 7., 7., PEACH);
                a.line((52., 32.), (62., 32.), 1.6, TEAL);
                a.line((52., 40.), (62., 40.), 1.6, TEAL);
                a.line((35., 53.), (59., 53.), 1.6, INK);
                a.line((35., 62.), (53., 62.), 1.6, INK);
                a.check(73., 67., 10., GREEN);
            }),
            icon("applied", "応募したよ", "📨", &["applied", "application", "応募", "送信"], |a| {
                a.envelope(20., 39., 60., 35., BLUE);
                a.line((55., 40.), (70., 20.), 2.6, INK);
                a.line((62., 20.), (70., 20.), 2.6, INK);
                a.line((70., 20.), (70., 28.), 2.6, INK);
                a.shine(32., 27., 5., GOLD);
            }),
            icon("interview", "面接いってくる", "💼", &["interview", "briefcase", "面接", "就活"], |a| {
                a.arc(50., 38., 11., (175., 365.), INK);
                a.rect(20., 38., 60., 34., BROWN);
                a.rect(20., 38., 60., 14., PEACH);
                a.rect(46., 47., 8., 10., GOLD);
                a.line((79., 25.), (84., 20.), 2., TEAL);
                a.line((72., 20.), (73., 14.), 2., TEAL);
            }),
            icon(
                "practice",
                "面接の練習中",
                "🗣️",
                &["practice", "mock-interview", "面接練習", "模擬面接"],
                |a| {
                    a.bubble(20., 24., 46., 24., MINT);
                    a.bubble(46., 49., 35., 20., LILAC);
                    a.dot(32., 36., 2., INK);
                    a.dot(42., 36., 2., INK);
                    a.dot(52., 36., 2., INK);
                    a.line((55., 59.), (71., 59.), 1.7, INK);
                },
            ),
            icon("waiting", "結果待ちです", "⏳", &["waiting", "hourglass", "結果待ち", "選考"], |a| {
                a.polygon(
                    &[
                        (30., 25.),
                        (70., 25.),
                        (62., 41.),
                        (53., 50.),
                        (62., 59.),
                        (70., 75.),
                        (30., 75.),
                        (38., 59.),
                        (47., 50.),
                        (38., 41.),
                    ],
                    2.,
                    WHITE,
                );
                a.polygon(&[(37., 72.), (50., 57.), (63., 72.)], 1., GOLD);
                a.rect(26., 20., 48., 6., TEAL);
                a.rect(26., 75., 48., 6., TEAL);
                a.dot(50., 48., 2., GOLD);
            }),
            icon("offer", "内定もらえた！", "🎉", &["offer", "job", "内定", "採用"], |a| {
                a.envelope(23., 47., 54., 30., CREAM);
                a.rect(34., 22., 32., 28., WHITE);
                a.check(49., 34., 8., GREEN);
                a.shine(24., 23., 5., GOLD);
                a.shine(78., 32., 6., CORAL);
            }),
            icon("next-round", "次の選考へ！", "➡️", &["shortlist", "next-round", "選考", "通過"], |a| {
                a.rect(20., 61., 16., 16., BLUE);
                a.rect(38., 50., 16., 27., TEAL);
                a.rect(56., 37., 16., 40., GREEN);
                a.line((30., 49.), (70., 21.), 2.7, INK);
                a.line((61., 21.), (70., 21.), 2.7, INK);
                a.line((70., 21.), (70., 31.), 2.7, INK);
            }),
            icon(
                "recharge",
                "切り替えていこう",
                "🌿",
                &["retry", "reset", "切り替え", "再挑戦"],
                |a| {
                    a.oval(49., 55., 24., 24., MINT);
                    a.arc(49., 55., 14., (58., 323.), INK);
                    a.polygon(&[(57., 42.), (63., 48.), (64., 38.)], 1., INK);
                    a.shine(24., 29., 6., GOLD);
                    a.shine(77., 30., 5., TEAL);
                },
            ),
        ],
    )
}

fn moving() -> PackDesign {
    pack(
        "moving-day",
        "引っ越しと新生活",
        "荷造りから新居の片づけまで、引っ越しの進み具合を伝えよう。",
        &["公式", "引っ越し", "新生活"],
        BROWN,
        [
            icon("packing", "荷造り中です", "📦", &["packing", "box", "荷造り", "段ボール"], |a| {
                a.rect(24., 43., 52., 35., BROWN);
                a.polygon(&[(24., 43.), (18., 28.), (43., 28.), (50., 43.)], 2., PEACH);
                a.polygon(&[(50., 43.), (59., 28.), (82., 28.), (76., 43.)], 2., PEACH);
                a.line((50., 45.), (50., 76.), 1.5, INK);
                a.line((33., 65.), (43., 65.), 1.8, CREAM);
            }),
            icon("keys", "新居の鍵もらった！", "🔑", &["keys", "newhome", "鍵", "新居"], |a| {
                a.line((36., 44.), (75., 69.), 5., GOLD);
                a.line((66., 63.), (63., 72.), 4., GOLD);
                a.line((74., 68.), (70., 76.), 4., GOLD);
                a.oval(29., 36., 13., 13., GOLD);
                a.oval(29., 36., 5., 5., CREAM);
                a.shine(73., 29., 7., TEAL);
            }),
            icon("truck", "引っ越し便が来た", "🚚", &["truck", "movers", "引っ越し便", "運搬"], |a| {
                a.rect(16., 30., 48., 39., TEAL);
                a.polygon(&[(64., 43.), (77., 43.), (86., 53.), (86., 68.), (64., 68.)], 3., BLUE);
                a.rect(68., 48., 8., 6., WHITE);
                a.oval(31., 72., 7., 7., INK);
                a.oval(73., 72., 7., 7., INK);
                a.dot(31., 72., 2., CREAM);
                a.dot(73., 72., 2., CREAM);
            }),
            icon("arrival", "新居に着いた！", "🏠", &["arrival", "newhome", "新居", "引っ越し"], |a| {
                a.house(22., 23., TEAL);
                a.shine(80., 30., 5., GOLD);
                a.shine(15., 29., 4., GOLD);
            }),
            icon("unpacking", "開梱してるよ", "🧰", &["unpacking", "boxes", "開梱", "荷ほどき"], |a| {
                a.rect(23., 49., 54., 30., PEACH);
                a.rect(38., 29., 24., 25., WHITE);
                a.polygon(&[(23., 49.), (11., 37.), (37., 37.), (50., 49.)], 2., BROWN);
                a.polygon(&[(50., 49.), (64., 37.), (89., 37.), (77., 49.)], 2., BROWN);
                a.line((37., 63.), (64., 63.), 1.8, CREAM);
            }),
            icon(
                "address",
                "住所が変わったよ",
                "📮",
                &["address", "relocation", "住所変更", "新住所"],
                |a| {
                    a.envelope(20., 47., 59., 29., CREAM);
                    a.polygon(
                        &[(50., 50.), (37., 34.), (38., 25.), (45., 18.), (55., 18.), (62., 25.), (63., 34.)],
                        2.,
                        CORAL,
                    );
                    a.oval(50., 30., 4., 4., WHITE);
                },
            ),
            icon(
                "assembly",
                "家具を組み立て中",
                "🪑",
                &["furniture", "assembly", "家具", "組み立て"],
                |a| {
                    a.line((30., 65.), (26., 81.), 3., BROWN);
                    a.line((68., 65.), (72., 81.), 3., BROWN);
                    a.rect(27., 23., 43., 31., PEACH);
                    a.rect(23., 53., 51., 10., BROWN);
                    a.line((79., 34.), (87., 44.), 2.5, INK);
                    a.line((82., 31.), (88., 29.), 2., GOLD);
                    a.line((88., 36.), (92., 34.), 2., GOLD);
                },
            ),
            icon(
                "settled",
                "やっと片づいた！",
                "🏡",
                &["settled", "moved-in", "片づいた", "新生活"],
                |a| {
                    a.box_front(22., 54., 31., 20., BROWN);
                    a.box_front(53., 43., 24., 31., PEACH);
                    a.oval(40., 33., 12., 12., MINT);
                    a.check(40., 32., 6., INK);
                    a.shine(76., 22., 5., GOLD);
                },
            ),
        ],
    )
}

fn birthday() -> PackDesign {
    pack(
        "birthday-wishes",
        "きょうは誕生日！",
        "ケーキ、ろうそく、サプライズ。誕生日の主役におめでとうを届けよう！",
        &["公式", "誕生日", "お祝い"],
        PINK,
        [
            icon(
                "cake",
                "お誕生日おめでとう！",
                "🎂",
                &["birthday", "cake", "誕生日", "ケーキ"],
                |a| {
                    a.rect(20., 56., 60., 20., PEACH);
                    a.rect(27., 45., 46., 9., PINK);
                    a.line((50., 33.), (50., 45.), 2.5, TEAL);
                    a.drop(50., 25., 6., GOLD);
                    a.line((22., 65.), (78., 65.), 2., CREAM);
                    a.shine(76., 29., 5., GOLD);
                },
            ),
            icon(
                "present",
                "プレゼントどうぞ！",
                "🎁",
                &["gift", "present", "プレゼント", "誕生日"],
                |a| {
                    a.box_front(25., 44., 50., 33., PINK);
                    a.oval(42., 32., 8., 6., LILAC);
                    a.oval(58., 32., 8., 6., LILAC);
                    a.line((50., 39.), (50., 76.), 2.5, CREAM);
                    a.shine(80., 25., 5., GOLD);
                },
            ),
            icon(
                "party",
                "パーティーしよう！",
                "🥳",
                &["party", "birthday", "誕生会", "パーティー"],
                |a| {
                    a.polygon(&[(27., 77.), (46., 31.), (66., 77.)], 2., LILAC);
                    a.oval(46., 27., 5., 5., GOLD);
                    a.line((38., 52.), (55., 54.), 2., PINK);
                    a.line((33., 63.), (60., 66.), 2., PINK);
                    a.heart(76., 38., 6., CORAL);
                    a.dot(21., 46., 3., TEAL);
                    a.dot(72., 65., 2.4, GOLD);
                },
            ),
            icon("balloons", "風船でお祝い", "🎈", &["balloon", "party", "風船", "お祝い"], |a| {
                a.line((31., 48.), (50., 81.), 1.6, INK);
                a.line((66., 47.), (50., 81.), 1.6, INK);
                a.line((49., 48.), (50., 81.), 1.6, INK);
                a.oval(31., 39., 12., 17., CORAL);
                a.oval(66., 37., 13., 18., BLUE);
                a.oval(49., 32., 13., 17., GOLD);
                a.line((46., 79.), (54., 79.), 2., PINK);
            }),
            icon(
                "candles",
                "ろうそく消して！",
                "🕯️",
                &["candle", "wish", "ろうそく", "願い事"],
                |a| {
                    a.rect(31., 52., 7., 26., PINK);
                    a.rect(46., 43., 8., 35., LILAC);
                    a.rect(62., 54., 7., 24., TEAL);
                    a.drop(34., 41., 6., GOLD);
                    a.drop(50., 29., 8., GOLD);
                    a.drop(66., 43., 6., GOLD);
                    a.line((24., 80.), (76., 80.), 1.8, INK);
                },
            ),
            icon(
                "surprise",
                "サプライズ成功！",
                "🎊",
                &["surprise", "confetti", "サプライズ", "紙吹雪"],
                |a| {
                    a.polygon(&[(21., 79.), (39., 37.), (66., 62.)], 3., CORAL);
                    a.line((33., 54.), (53., 66.), 2., CREAM);
                    a.line((27., 67.), (43., 73.), 2., CREAM);
                    a.oval(55., 34., 4., 4., GOLD);
                    a.rect(69., 26., 5., 5., TEAL);
                    a.line((59., 47.), (67., 40.), 2., PINK);
                    a.shine(80., 48., 6., GOLD);
                    a.dot(80., 23., 3., LILAC);
                },
            ),
            icon(
                "photo",
                "記念写真撮ろう！",
                "📸",
                &["photo", "memory", "記念写真", "集合写真"],
                |a| {
                    a.rect(21., 35., 58., 36., LILAC);
                    a.rect(33., 28., 16., 7., PINK);
                    a.oval(49., 53., 12., 12., BLUE);
                    a.dot(49., 53., 5., TEAL);
                    a.dot(68., 40., 2.5, CREAM);
                    a.shine(76., 24., 6., GOLD);
                },
            ),
            icon("toast", "主役に乾杯！", "🥂", &["toast", "birthday", "乾杯", "主役"], |a| {
                a.polygon(&[(25., 24.), (46., 32.), (44., 47.), (35., 52.), (25., 45.)], 2., GOLD);
                a.line((35., 52.), (31., 72.), 2., INK);
                a.line((23., 73.), (37., 75.), 2., INK);
                a.polygon(&[(53., 31.), (75., 24.), (75., 45.), (66., 53.), (56., 47.)], 2., PEACH);
                a.line((66., 53.), (70., 72.), 2., INK);
                a.line((64., 75.), (78., 72.), 2., INK);
                a.shine(50., 20., 5., PINK);
            }),
        ],
    )
}

fn wedding() -> PackDesign {
    pack(
        "wedding-sendoffs",
        "ふたりの門出に",
        "結婚のお祝い、招待の返事、新しい旅立ちに添えるひとこと。",
        &["公式", "結婚", "門出"],
        PEACH,
        [
            icon(
                "rings",
                "ご結婚おめでとう！",
                "💍",
                &["wedding", "rings", "結婚", "結婚指輪"],
                |a| {
                    a.oval(40., 55., 18., 18., GOLD);
                    a.oval(40., 55., 11., 11., CREAM);
                    a.oval(61., 58., 18., 18., PEACH);
                    a.oval(61., 58., 11., 11., CREAM);
                    a.polygon(&[(27., 30.), (33., 23.), (46., 23.), (52., 30.), (40., 40.)], 1., BLUE);
                    a.shine(75., 27., 6., GOLD);
                },
            ),
            icon("bouquet", "末永くお幸せに", "💐", &["bouquet", "happiness", "花束", "末永く"], |a| {
                a.line((36., 43.), (50., 78.), 2., GREEN);
                a.line((63., 43.), (50., 78.), 2., GREEN);
                a.oval(33., 38., 10., 10., PINK);
                a.oval(63., 37., 11., 11., LILAC);
                a.oval(48., 29., 11., 11., PEACH);
                a.polygon(&[(27., 47.), (74., 47.), (53., 77.), (47., 77.)], 2., CREAM);
                a.line((40., 64.), (59., 64.), 2., CORAL);
                a.dot(49., 29., 3., GOLD);
            }),
            icon(
                "invitation",
                "招待状ありがとう",
                "💌",
                &["invitation", "rsvp", "招待状", "結婚式"],
                |a| {
                    a.envelope(18., 41., 64., 33., CREAM);
                    a.heart(50., 49., 11., PINK);
                    a.shine(72., 25., 6., GOLD);
                    a.dot(32., 25., 3., PEACH);
                },
            ),
            icon(
                "attending",
                "喜んで出席します",
                "✅",
                &["attending", "rsvp", "出席", "招待返信"],
                |a| {
                    a.rect(27., 22., 45., 55., WHITE);
                    a.line((36., 35.), (61., 35.), 1.7, BROWN);
                    a.line((36., 44.), (53., 44.), 1.7, BROWN);
                    a.oval(67., 63., 15., 15., MINT);
                    a.check(67., 63., 7., INK);
                },
            ),
            icon("ceremony", "すてきな式でした", "🔔", &["ceremony", "bell", "式", "挙式"], |a| {
                a.oval(39., 61., 5., 6., BROWN);
                a.oval(61., 67., 5., 6., BROWN);
                a.polygon(
                    &[(18., 54.), (24., 42.), (26., 28.), (35., 24.), (44., 28.), (48., 44.), (54., 54.)],
                    3.,
                    GOLD,
                );
                a.polygon(
                    &[(44., 60.), (50., 46.), (53., 34.), (63., 29.), (72., 34.), (75., 48.), (82., 60.)],
                    3.,
                    PEACH,
                );
                a.shine(76., 24., 5., TEAL);
            }),
            icon(
                "new-chapter",
                "ふたりの新しい門出に",
                "🕊️",
                &["sendoff", "dove", "門出", "旅立ち"],
                |a| {
                    a.polygon(
                        &[
                            (18., 49.),
                            (35., 55.),
                            (46., 37.),
                            (43., 24.),
                            (59., 33.),
                            (58., 46.),
                            (66., 42.),
                            (77., 42.),
                            (81., 49.),
                            (73., 53.),
                            (65., 66.),
                            (46., 72.),
                            (33., 68.),
                        ],
                        2.,
                        WHITE,
                    );
                    a.polygon(&[(80., 48.), (89., 52.), (80., 55.)], 1., GOLD);
                    a.dot(75., 48., 1.8, INK);
                    a.line((73., 67.), (83., 60.), 1.5, GREEN);
                    a.oval(83., 62., 4., 2.5, MINT);
                },
            ),
            icon(
                "anniversary",
                "結婚記念日おめでとう",
                "💝",
                &["anniversary", "wedding", "結婚記念日", "記念日"],
                |a| {
                    a.rect(22., 26., 56., 48., CREAM);
                    a.rect(22., 26., 56., 12., PEACH);
                    a.line((33., 19.), (33., 30.), 2.2, INK);
                    a.line((67., 19.), (67., 30.), 2.2, INK);
                    a.heart(50., 55., 12., CORAL);
                },
            ),
            icon(
                "keepsake",
                "思い出を大切に",
                "🖼️",
                &["keepsake", "wedding-photo", "思い出", "記念写真"],
                |a| {
                    a.rect(25., 19., 50., 62., BROWN);
                    a.rect(32., 26., 36., 42., CREAM);
                    a.oval(43., 45., 6., 6., PEACH);
                    a.oval(57., 45., 6., 6., PEACH);
                    a.polygon(&[(37., 62.), (40., 54.), (46., 54.), (48., 62.)], 1., TEAL);
                    a.polygon(&[(51., 62.), (54., 54.), (60., 54.), (63., 62.)], 1., PINK);
                    a.heart(50., 31., 3., CORAL);
                },
            ),
        ],
    )
}

fn health() -> PackDesign {
    pack(
        "care-checkins",
        "おだいじに便り",
        "通院の連絡やお見舞いに。気にかけているよ、をそっと伝えよう。",
        &["公式", "通院", "お見舞い"],
        MINT,
        [
            icon(
                "appointment",
                "通院してくるね",
                "🏥",
                &["appointment", "hospital", "通院", "病院"],
                |a| {
                    a.rect(22., 35., 56., 42., BLUE);
                    a.rect(31., 21., 38., 17., MINT);
                    a.heart(50., 29., 6., CORAL);
                    a.rect(44., 57., 12., 17., WHITE);
                    a.rect(29., 47., 7., 7., WHITE);
                    a.rect(64., 47., 7., 7., WHITE);
                },
            ),
            icon("check-in", "受付できたよ", "📝", &["checkin", "reception", "受付", "来院"], |a| {
                a.rect(27., 24., 46., 55., LILAC);
                a.rect(34., 32., 32., 39., WHITE);
                a.rect(40., 20., 20., 9., TEAL);
                a.line((41., 44.), (58., 44.), 1.6, INK);
                a.line((41., 52.), (54., 52.), 1.6, INK);
                a.check(56., 62., 5., GREEN);
            }),
            icon(
                "take-care",
                "どうぞお大事に",
                "💚",
                &["takecare", "care", "お大事に", "いたわり"],
                |a| {
                    a.heart(50., 46., 24., MINT);
                    a.arc(50., 42., 32., (35., 145.), TEAL);
                    a.shine(20., 25., 6., GOLD);
                    a.shine(80., 24., 5., GOLD);
                    a.face(50., 44.);
                },
            ),
            icon(
                "no-rush",
                "返信は元気になってから",
                "🫶",
                &["no-rush", "recovery", "返信不要", "お見舞い"],
                |a| {
                    a.bubble(20., 23., 60., 38., MINT);
                    a.heart(50., 42., 11., CORAL);
                    a.line((38., 74.), (62., 74.), 2., TEAL);
                },
            ),
            icon("rest", "ゆっくり休んでね", "🛏️", &["rest", "bed", "安静", "休養"], |a| {
                a.line((19., 45.), (19., 77.), 3., INK);
                a.line((81., 60.), (81., 77.), 3., INK);
                a.rect(21., 57., 58., 12., TEAL);
                a.oval(32., 52., 9., 7., CREAM);
                a.rect(44., 48., 33., 10., BLUE);
                a.arc(62., 27., 11., (30., 201.), LILAC);
            }),
            icon(
                "feeling-improved",
                "少し元気になったよ",
                "🌤️",
                &["recover", "better", "回復", "元気"],
                |a| {
                    a.oval(59., 38., 17., 17., GOLD);
                    a.arc(59., 38., 25., (205., 305.), GOLD);
                    a.oval(39., 55., 19., 13., BLUE);
                    a.oval(62., 59., 15., 9., MINT);
                    a.face(39., 55.);
                    a.shine(80., 64., 5., TEAL);
                },
            ),
            icon(
                "can-help",
                "手伝えることある？",
                "🤝",
                &["help", "support", "手伝い", "気遣い"],
                |a| {
                    a.polygon(&[(16., 47.), (28., 37.), (47., 55.), (45., 64.), (36., 69.)], 3., PEACH);
                    a.polygon(
                        &[
                            (84., 47.),
                            (72., 36.),
                            (52., 49.),
                            (42., 49.),
                            (36., 55.),
                            (44., 61.),
                            (51., 58.),
                            (65., 68.),
                        ],
                        3.,
                        GOLD,
                    );
                    a.heart(51., 30., 8., PINK);
                },
            ),
            icon("visit", "お見舞いに行くね", "🌷", &["visit", "flowers", "お見舞い", "面会"], |a| {
                a.line((52., 45.), (52., 74.), 2.5, GREEN);
                a.oval(64., 61., 10., 6., MINT);
                a.polygon(
                    &[
                        (36., 34.),
                        (44., 42.),
                        (52., 32.),
                        (61., 42.),
                        (68., 34.),
                        (67., 49.),
                        (59., 55.),
                        (45., 55.),
                        (37., 49.),
                    ],
                    3.,
                    PINK,
                );
                a.line((44., 76.), (61., 76.), 2., TEAL);
                a.shine(76., 26., 5., GOLD);
            }),
        ],
    )
}

fn preparedness() -> PackDesign {
    pack(
        "emergency-prep",
        "備えと安否の連絡",
        "ふだんの防災チェックや、いざという時の状況共有に。",
        &["公式", "防災", "安否確認"],
        GOLD,
        [
            icon("safe", "無事です", "🛡️", &["safe", "status", "無事", "安否"], |a| {
                a.polygon(
                    &[(25., 26.), (50., 19.), (75., 26.), (72., 57.), (62., 72.), (50., 80.), (38., 72.), (28., 57.)],
                    4.,
                    TEAL,
                );
                a.check(50., 47., 12., WHITE);
                a.shine(81., 24., 5., GOLD);
            }),
            icon("supplies", "備蓄を確認した", "📋", &["supplies", "stockpile", "備蓄", "備え"], |a| {
                a.box_front(23., 43., 54., 35., GOLD);
                a.rect(38., 24., 24., 23., WHITE);
                a.line((44., 31.), (57., 31.), 1.5, INK);
                a.line((44., 37.), (52., 37.), 1.5, INK);
                a.check(49., 62., 8., INK);
            }),
            icon("shelter", "避難先に着いた", "🏫", &["shelter", "evacuation", "避難所", "避難"], |a| {
                a.house(20., 25., TEAL);
                a.polygon(&[(74., 29.), (85., 40.), (74., 51.), (63., 40.)], 2., CORAL);
                a.dot(74., 40., 2., CREAM);
            }),
            icon(
                "where-are-you",
                "今いる場所を教えて",
                "📍",
                &["location", "checkin", "現在地", "安否確認"],
                |a| {
                    a.polygon(
                        &[
                            (20., 32.),
                            (37., 26.),
                            (61., 33.),
                            (80., 26.),
                            (80., 67.),
                            (63., 74.),
                            (39., 67.),
                            (20., 73.),
                        ],
                        3.,
                        CREAM,
                    );
                    a.line((38., 32.), (39., 63.), 1.6, TEAL);
                    a.line((62., 37.), (63., 68.), 1.6, TEAL);
                    a.polygon(
                        &[(54., 57.), (44., 44.), (44., 35.), (50., 30.), (58., 30.), (64., 35.), (64., 44.)],
                        3.,
                        CORAL,
                    );
                    a.oval(54., 39., 4., 4., WHITE);
                },
            ),
            icon(
                "flashlight",
                "懐中電灯を確認",
                "🔦",
                &["flashlight", "blackout", "懐中電灯", "停電"],
                |a| {
                    a.polygon(&[(53., 40.), (86., 25.), (86., 72.), (53., 56.)], 2., CREAM);
                    a.polygon(
                        &[
                            (18., 42.),
                            (40., 42.),
                            (54., 35.),
                            (58., 36.),
                            (58., 61.),
                            (53., 62.),
                            (40., 55.),
                            (18., 55.),
                        ],
                        3.,
                        TEAL,
                    );
                    a.line((29., 48.), (35., 48.), 1.8, CREAM);
                    a.shine(78., 48., 6., GOLD);
                },
            ),
            icon(
                "water",
                "非常用の水を準備",
                "💧",
                &["water", "storage", "非常用水", "飲料水"],
                |a| {
                    a.rect(28., 29., 19., 51., BLUE);
                    a.rect(32., 20., 11., 8., TEAL);
                    a.rect(53., 35., 19., 45., TEAL);
                    a.rect(57., 26., 11., 8., BLUE);
                    a.drop(38., 53., 6., CREAM);
                    a.drop(63., 56., 6., CREAM);
                },
            ),
            icon(
                "bag",
                "非常持ち出し袋よし",
                "🎒",
                &["emergency-kit", "go-bag", "非常持ち出し袋", "防災バッグ"],
                |a| {
                    a.arc(49., 29., 10., (169., 371.), INK);
                    a.polygon(&[(26., 48.), (30., 32.), (68., 32.), (73., 48.), (73., 76.), (26., 76.)], 4., GOLD);
                    a.rect(33., 53., 32., 18., PEACH);
                    a.check(49., 61., 6., INK);
                    a.line((25., 48.), (21., 67.), 3., TEAL);
                    a.line((73., 48.), (77., 67.), 3., TEAL);
                },
            ),
            icon(
                "meeting-spot",
                "集合場所を確認しよう",
                "🚩",
                &["meeting-point", "landmark", "集合場所", "待ち合わせ"],
                |a| {
                    a.line((48., 19.), (48., 74.), 2.4, INK);
                    a.polygon(&[(49., 21.), (76., 23.), (77., 38.), (49., 41.)], 2., CORAL);
                    a.oval(48., 75., 21., 5., TEAL);
                    a.dot(26., 45., 4., GOLD);
                    a.dot(21., 55., 3., GOLD);
                    a.dot(20., 66., 2.4, GOLD);
                },
            ),
        ],
    )
}

fn budgeting() -> PackDesign {
    pack(
        "budget-little-wins",
        "家計の小さな達成",
        "家計簿をつけた日や、ちょっと節約できた日のひとこと。",
        &["公式", "家計", "節約"],
        GOLD,
        [
            icon("budget", "今月の予算を決めた", "🗓️", &["budget", "monthly", "予算", "家計"], |a| {
                a.rect(21., 27., 58., 48., CREAM);
                a.rect(21., 27., 58., 12., TEAL);
                a.line((33., 22.), (33., 32.), 2., INK);
                a.line((65., 22.), (65., 32.), 2., INK);
                a.coin(50., 57., 12.);
            }),
            icon("no-spend", "今日は出費ゼロ", "👛", &["no-spend", "saving", "出費ゼロ", "節約"], |a| {
                a.rect(24., 33., 50., 40., PINK);
                a.rect(54., 45., 24., 15., PEACH);
                a.dot(66., 52., 2., INK);
                a.oval(31., 29., 11., 11., MINT);
                a.arc(31., 29., 5., (0., 180.), INK);
                a.arc(31., 29., 5., (180., 360.), INK);
            }),
            icon("tracked", "家計簿つけたよ", "📒", &["ledger", "tracking", "家計簿", "記録"], |a| {
                a.rect(25., 24., 48., 53., TEAL);
                a.rect(33., 30., 31., 40., CREAM);
                a.line((40., 40.), (56., 40.), 1.5, INK);
                a.line((40., 49.), (56., 49.), 1.5, INK);
                a.line((40., 58.), (50., 58.), 1.5, INK);
                a.check(69., 63., 9., GREEN);
            }),
            icon("saved", "貯金できた！", "🐖", &["savings", "piggybank", "貯金", "積立"], |a| {
                a.oval(49., 57., 29., 17., PINK);
                a.oval(73., 58., 10., 8., PINK);
                a.polygon(&[(59., 43.), (63., 32.), (69., 44.)], 2., PINK);
                a.line((34., 70.), (34., 78.), 3., PINK);
                a.line((62., 70.), (62., 78.), 3., PINK);
                a.dot(65., 51., 2., INK);
                a.line((41., 43.), (54., 43.), 1.7, INK);
                a.coin(47., 25., 8.);
            }),
            icon("split", "割り勘しよう", "🧾", &["split", "bill", "割り勘", "精算"], |a| {
                a.polygon(
                    &[
                        (29., 21.),
                        (70., 21.),
                        (70., 76.),
                        (63., 71.),
                        (56., 76.),
                        (49., 71.),
                        (42., 76.),
                        (35., 71.),
                        (29., 76.),
                    ],
                    2.,
                    WHITE,
                );
                a.line((37., 34.), (60., 34.), 1.5, INK);
                a.line((37., 43.), (53., 43.), 1.5, INK);
                a.coin(28., 63., 9.);
                a.coin(71., 63., 9.);
            }),
            icon(
                "coupon",
                "クーポン使えた！",
                "🎟️",
                &["coupon", "discount", "クーポン", "割引"],
                |a| {
                    a.polygon(
                        &[
                            (20., 35.),
                            (80., 35.),
                            (80., 44.),
                            (74., 49.),
                            (74., 53.),
                            (80., 59.),
                            (80., 66.),
                            (20., 66.),
                            (20., 59.),
                            (26., 53.),
                            (26., 49.),
                            (20., 44.),
                        ],
                        3.,
                        GOLD,
                    );
                    a.oval(43., 43., 3., 3., WHITE);
                    a.oval(57., 57., 3., 3., WHITE);
                    a.line((42., 58.), (58., 42.), 1.8, INK);
                },
            ),
            icon("payday", "給料日きた！", "💴", &["payday", "salary", "給料日", "給料"], |a| {
                a.rect(21., 40., 58., 31., GREEN);
                a.rect(16., 32., 58., 31., MINT);
                a.oval(45., 48., 9., 10., CREAM);
                a.line((27., 43.), (32., 43.), 1.5, INK);
                a.line((57., 53.), (64., 53.), 1.5, INK);
                a.shine(76., 24., 6., GOLD);
                a.shine(86., 38., 4., GOLD);
            }),
            icon("goal", "貯金の目標達成！", "🎯", &["goal", "savings", "目標達成", "貯金"], |a| {
                a.oval(44., 54., 26., 26., CORAL);
                a.oval(44., 54., 18., 18., CREAM);
                a.oval(44., 54., 8., 8., GOLD);
                a.line((45., 54.), (77., 30.), 2.5, TEAL);
                a.polygon(&[(71., 30.), (83., 22.), (81., 34.)], 2., TEAL);
                a.shine(26., 23., 5., GOLD);
            }),
        ],
    )
}

fn languages() -> PackDesign {
    pack(
        "language-exchange",
        "ことばをつなごう",
        "聞き返す時や訳を頼む時に。ことばのやりとりを楽しもう。",
        &["公式", "語学", "翻訳"],
        LILAC,
        [
            icon(
                "translate",
                "これ、訳せる？",
                "🌐",
                &["translate", "translation", "翻訳", "訳して"],
                |a| {
                    a.oval(50., 51., 26., 26., BLUE);
                    a.oval(50., 51., 11., 26., MINT);
                    a.line((25., 51.), (75., 51.), 1.5, INK);
                    a.line((30., 40.), (70., 40.), 1.5, INK);
                    a.line((30., 62.), (70., 62.), 1.5, INK);
                    a.shine(79., 25., 6., GOLD);
                },
            ),
            icon(
                "repeat",
                "もう一度お願いします",
                "🔁",
                &["repeat", "again", "もう一度", "聞き返し"],
                |a| {
                    a.bubble(21., 29., 58., 34., LILAC);
                    a.arc(50., 46., 10., (50., 318.), INK);
                    a.polygon(&[(54., 37.), (60., 40.), (62., 33.)], 1., INK);
                    a.dot(30., 76., 3., BLUE);
                    a.dot(42., 77., 2., BLUE);
                },
            ),
            icon("slower", "ゆっくり話して", "🐢", &["slow", "slower", "ゆっくり", "会話"], |a| {
                a.oval(45., 53., 22., 16., GREEN);
                a.oval(69., 48., 10., 9., MINT);
                a.oval(31., 65., 5., 4., MINT);
                a.oval(57., 65., 5., 4., MINT);
                a.polygon(&[(23., 52.), (15., 57.), (23., 59.)], 1., GREEN);
                a.dot(72., 46., 1.6, INK);
                a.arc(44., 53., 12., (183., 352.), TEAL);
            }),
            icon("meaning", "どういう意味？", "❔", &["meaning", "phrase", "意味", "単語"], |a| {
                a.bubble(22., 26., 55., 41., CREAM);
                a.arc(50., 43., 8., (190., 455.), INK);
                a.line((49., 50.), (49., 53.), 1.5, INK);
                a.dot(49., 59., 2., INK);
                a.shine(82., 23., 5., LILAC);
            }),
            icon(
                "pronunciation",
                "発音を聞かせて",
                "🎧",
                &["pronunciation", "listening", "発音", "聞く"],
                |a| {
                    a.arc(50., 50., 26., (173., 363.), INK);
                    a.rect(21., 49., 10., 20., LILAC);
                    a.rect(69., 49., 10., 20., LILAC);
                    a.line((42., 53.), (42., 62.), 1.6, TEAL);
                    a.line((50., 49.), (50., 66.), 1.6, TEAL);
                    a.line((58., 53.), (58., 62.), 1.6, TEAL);
                },
            ),
            icon(
                "practice",
                "会話の練習しよう",
                "💬",
                &["conversation", "practice", "会話練習", "語学"],
                |a| {
                    a.bubble(18., 23., 42., 28., LILAC);
                    a.bubble(44., 49., 38., 25., BLUE);
                    a.dot(28., 37., 2., INK);
                    a.dot(39., 37., 2., INK);
                    a.dot(50., 37., 2., INK);
                    a.line((54., 62.), (71., 62.), 1.8, INK);
                },
            ),
            icon("word", "新しい単語おぼえた", "💡", &["vocabulary", "word", "単語", "語彙"], |a| {
                a.rect(20., 35., 43., 37., WHITE);
                a.line((27., 45.), (51., 45.), 1.6, LILAC);
                a.line((27., 56.), (44., 56.), 1.6, LILAC);
                a.oval(68., 36., 12., 12., GOLD);
                a.rect(64., 48., 8., 8., TEAL);
                a.shine(84., 21., 5., GOLD);
            }),
            icon(
                "understood",
                "なるほど、通じた！",
                "👌",
                &["understood", "comprehension", "通じた", "わかった"],
                |a| {
                    a.bubble(22., 24., 55., 39., MINT);
                    a.check(47., 43., 13., INK);
                    a.shine(78., 66., 6., GOLD);
                    a.dot(67., 74., 2.3, PEACH);
                },
            ),
        ],
    )
}

fn coding() -> PackDesign {
    pack(
        "developer-desk",
        "コードの進捗メモ",
        "書いた、直した、デプロイした。開発仲間への短い報告に。",
        &["公式", "プログラミング", "開発"],
        TEAL,
        [
            icon("coding", "実装中です", "💻", &["coding", "implementation", "実装", "コード"], |a| {
                a.rect(24., 25., 52., 39., INK);
                a.polygon(&[(24., 64.), (76., 64.), (85., 75.), (15., 75.)], 3., TEAL);
                a.line((42., 37.), (34., 44.), 2., MINT);
                a.line((34., 44.), (42., 51.), 2., MINT);
                a.line((58., 37.), (66., 44.), 2., MINT);
                a.line((66., 44.), (58., 51.), 2., MINT);
                a.line((53., 37.), (47., 51.), 1.6, GOLD);
            }),
            icon("bug", "バグ見つけた", "🐛", &["bug", "debug", "バグ", "不具合"], |a| {
                a.line((23., 43.), (37., 48.), 2., INK);
                a.line((20., 59.), (37., 57.), 2., INK);
                a.line((64., 48.), (78., 43.), 2., INK);
                a.line((64., 57.), (81., 59.), 2., INK);
                a.oval(50., 54., 18., 20., GREEN);
                a.oval(50., 35., 11., 9., TEAL);
                a.line((43., 29.), (39., 21.), 1.7, INK);
                a.line((57., 29.), (61., 21.), 1.7, INK);
                a.line((50., 43.), (50., 69.), 1.7, INK);
            }),
            icon("tests", "テスト通った！", "✅", &["tests", "pass", "テスト", "成功"], |a| {
                a.rect(26., 21., 47., 57., BLUE);
                a.rect(33., 28., 34., 38., INK);
                a.check(50., 46., 11., MINT);
                a.dot(49., 72., 2., CREAM);
                a.shine(79., 25., 5., GOLD);
            }),
            icon(
                "review",
                "レビューお願いします",
                "🔍",
                &["review", "pull-request", "レビュー", "差分"],
                |a| {
                    a.rect(22., 20., 44., 56., WHITE);
                    a.line((31., 32.), (54., 32.), 1.6, TEAL);
                    a.line((31., 43.), (49., 43.), 1.6, GREEN);
                    a.line((31., 54.), (44., 54.), 1.6, CORAL);
                    a.line((66., 63.), (80., 78.), 4., INK);
                    a.oval(60., 56., 12., 12., BLUE);
                    a.oval(60., 56., 7., 7., CREAM);
                },
            ),
            icon("merge", "マージしたよ", "🔀", &["merge", "git", "マージ", "ブランチ"], |a| {
                a.line((35., 26.), (35., 75.), 2.8, INK);
                a.line((69., 27.), (69., 48.), 2.8, INK);
                a.line((69., 48.), (35., 62.), 2.8, INK);
                a.oval(35., 26., 7., 7., TEAL);
                a.oval(69., 27., 7., 7., LILAC);
                a.oval(35., 75., 7., 7., MINT);
            }),
            icon("deploy", "デプロイ完了！", "🚀", &["deploy", "release", "デプロイ", "公開"], |a| {
                a.polygon(&[(43., 55.), (33., 62.), (33., 75.), (47., 69.)], 2., CORAL);
                a.polygon(&[(58., 55.), (68., 62.), (68., 75.), (55., 68.)], 2., CORAL);
                a.polygon(&[(41., 62.), (41., 39.), (50., 21.), (59., 39.), (59., 62.)], 3., WHITE);
                a.oval(50., 46., 5., 5., BLUE);
                a.drop(50., 74., 9., GOLD);
                a.shine(77., 35., 5., TEAL);
            }),
            icon("down", "サーバー確認中", "🖥️", &["server", "outage", "障害", "サーバー"], |a| {
                a.rect(22., 26., 53., 16., LILAC);
                a.rect(22., 45., 53., 16., LILAC);
                a.rect(22., 64., 53., 12., LILAC);
                a.dot(32., 34., 2.3, GREEN);
                a.dot(32., 53., 2.3, GREEN);
                a.dot(32., 70., 2.3, CORAL);
                a.oval(75., 49., 10., 10., CREAM);
                a.line((81., 57.), (88., 65.), 2.8, INK);
            }),
            icon("fixed", "修正できた！", "🔧", &["fix", "patch", "修正", "パッチ"], |a| {
                a.polygon(
                    &[
                        (25., 71.),
                        (53., 42.),
                        (52., 31.),
                        (63., 21.),
                        (70., 21.),
                        (64., 32.),
                        (69., 38.),
                        (80., 32.),
                        (80., 42.),
                        (69., 51.),
                        (61., 49.),
                        (33., 77.),
                    ],
                    2.,
                    BLUE,
                );
                a.dot(33., 69., 2.4, WHITE);
                a.shine(26., 31., 6., GOLD);
                a.check(72., 70., 7., GREEN);
            }),
        ],
    )
}

fn crafts() -> PackDesign {
    pack(
        "handmade-workbench",
        "手しごと工房",
        "縫う、編む、塗る。手を動かして作る楽しさをひとことに。",
        &["公式", "手芸", "diy"],
        LILAC,
        [
            icon("sewing", "ちくちく縫ってる", "🪡", &["sewing", "stitch", "縫い物", "裁縫"], |a| {
                a.rect(25., 43., 46., 31., PINK);
                a.line((33., 59.), (38., 59.), 1.5, WHITE);
                a.line((43., 59.), (48., 59.), 1.5, WHITE);
                a.line((53., 59.), (58., 59.), 1.5, WHITE);
                a.line((56., 58.), (75., 24.), 2., INK);
                a.oval(75., 24., 3., 4., BLUE);
                a.arc(46., 36., 12., (190., 350.), CORAL);
            }),
            icon("knitting", "編み物してるよ", "🧶", &["knitting", "yarn", "編み物", "毛糸"], |a| {
                a.line((35., 54.), (66., 21.), 2., INK);
                a.line((55., 54.), (35., 22.), 2., INK);
                a.dot(67., 21., 3., GOLD);
                a.dot(35., 22., 3., GOLD);
                a.oval(48., 57., 23., 19., LILAC);
                a.arc(46., 56., 15., (20., 148.), WHITE);
                a.arc(48., 49., 15., (22., 143.), WHITE);
                a.arc(67., 71., 8., (35., 185.), LILAC);
            }),
            icon("measuring", "寸法を測ってる", "📏", &["measure", "ruler", "寸法", "採寸"], |a| {
                a.polygon(&[(20., 64.), (65., 19.), (79., 33.), (34., 78.)], 2., GOLD);
                a.line((32., 63.), (38., 69.), 1.6, INK);
                a.line((41., 54.), (45., 58.), 1.6, INK);
                a.line((50., 45.), (56., 51.), 1.6, INK);
                a.line((59., 36.), (63., 40.), 1.6, INK);
                a.line((68., 27.), (74., 33.), 1.6, INK);
            }),
            icon("paint", "色を塗ってるよ", "🖌️", &["painting", "brush", "色塗り", "塗装"], |a| {
                a.oval(40., 60., 25., 15., LILAC);
                a.polygon(&[(37., 62.), (68., 24.), (75., 28.), (51., 70.)], 2., BROWN);
                a.polygon(&[(37., 62.), (29., 66.), (24., 76.), (37., 75.), (51., 70.)], 2., PINK);
                a.dot(30., 56., 3., BLUE);
                a.dot(45., 57., 2.5, GOLD);
                a.shine(79., 53., 5., TEAL);
            }),
            icon("woodwork", "木工作業中", "🪚", &["woodwork", "saw", "木工", "のこぎり"], |a| {
                a.rect(19., 65., 62., 12., BROWN);
                a.polygon(
                    &[
                        (18., 33.),
                        (57., 33.),
                        (60., 46.),
                        (53., 54.),
                        (47., 49.),
                        (41., 54.),
                        (35., 49.),
                        (29., 54.),
                        (23., 49.),
                        (18., 51.),
                    ],
                    2.,
                    BLUE,
                );
                a.polygon(&[(57., 31.), (76., 27.), (83., 36.), (74., 52.), (58., 46.)], 3., PEACH);
                a.oval(72., 37., 4., 4., CREAM);
            }),
            icon("glue", "接着剤が乾くの待ち", "🧴", &["glue", "drying", "接着剤", "乾燥"], |a| {
                a.polygon(
                    &[(23., 52.), (28., 40.), (31., 26.), (38., 26.), (42., 40.), (47., 53.), (47., 77.), (23., 77.)],
                    3.,
                    WHITE,
                );
                a.rect(26., 50., 18., 12., LILAC);
                a.oval(69., 52., 15., 15., CREAM);
                a.line((69., 42.), (69., 52.), 1.8, INK);
                a.line((69., 52.), (77., 54.), 1.8, INK);
            }),
            icon("mending", "ほつれ直したよ", "🩹", &["mending", "patch", "ほつれ", "お直し"], |a| {
                a.rect(23., 28., 54., 45., BLUE);
                a.polygon(&[(33., 38.), (66., 33.), (71., 62.), (39., 66.)], 2., LILAC);
                a.line((40., 46.), (44., 45.), 1.5, WHITE);
                a.line((50., 44.), (54., 43.), 1.5, WHITE);
                a.line((60., 42.), (64., 41.), 1.5, WHITE);
                a.check(76., 69., 7., GREEN);
            }),
            icon("finished", "手作りできた！", "🧵", &["handmade", "finished", "手作り", "完成"], |a| {
                a.rect(26., 44., 45., 26., LILAC);
                a.oval(49., 69., 23., 6., PINK);
                a.oval(49., 43., 23., 6., PINK);
                a.line((30., 50.), (66., 50.), 1.6, WHITE);
                a.line((30., 57.), (66., 57.), 1.6, WHITE);
                a.line((30., 64.), (66., 64.), 1.6, WHITE);
                a.heart(52., 26., 8., CORAL);
                a.shine(76., 26., 5., GOLD);
            }),
        ],
    )
}

fn chores() -> PackDesign {
    pack(
        "clean-and-laundry",
        "洗濯とお掃除日和",
        "干したよ、畳んだよ、ピカピカになったよ。家事の進み具合をひとことに。",
        &["公式", "掃除", "洗濯"],
        BLUE,
        [
            icon("washing", "洗濯まわしてるよ", "🫧", &["laundry", "washing", "洗濯", "洗濯機"], |a| {
                a.rect(23., 22., 54., 58., BLUE);
                a.rect(23., 22., 54., 12., TEAL);
                a.dot(66., 28., 2.4, WHITE);
                a.oval(50., 55., 17., 17., CREAM);
                a.oval(50., 55., 12., 12., TEAL);
                a.arc(50., 55., 6., (10., 164.), WHITE);
            }),
            icon(
                "hanging",
                "洗濯もの干した！",
                "👕",
                &["hanging", "clothesline", "洗濯干し", "物干し"],
                |a| {
                    a.line((16., 24.), (84., 24.), 2., INK);
                    a.rect(34., 21., 5., 10., PEACH);
                    a.rect(61., 21., 5., 10., PEACH);
                    a.polygon(
                        &[
                            (24., 43.),
                            (34., 33.),
                            (44., 33.),
                            (50., 38.),
                            (56., 33.),
                            (66., 33.),
                            (76., 43.),
                            (70., 53.),
                            (62., 51.),
                            (62., 76.),
                            (38., 76.),
                            (38., 51.),
                            (30., 53.),
                        ],
                        2.,
                        BLUE,
                    );
                    a.face(50., 58.);
                },
            ),
            icon(
                "folding",
                "洗濯もの畳んだ！",
                "🧺",
                &["folding", "towels", "洗濯もの", "畳む"],
                |a| {
                    a.rect(27., 59., 49., 13., LILAC);
                    a.rect(24., 44., 45., 13., TEAL);
                    a.rect(32., 29., 38., 13., PEACH);
                    a.line((34., 36.), (55., 36.), 1.6, CREAM);
                    a.line((28., 51.), (47., 51.), 1.6, WHITE);
                    a.line((38., 65.), (62., 65.), 1.6, WHITE);
                    a.shine(79., 22., 5., GOLD);
                },
            ),
            icon("sweep", "床を掃いたよ", "🧹", &["sweep", "broom", "ほうき", "掃き掃除"], |a| {
                a.line((42., 56.), (62., 20.), 3.4, BROWN);
                a.polygon(&[(31., 50.), (47., 57.), (50., 81.), (18., 70.)], 3., GOLD);
                a.line((29., 64.), (26., 70.), 1.7, BROWN);
                a.line((39., 66.), (38., 75.), 1.7, BROWN);
                a.dot(66., 72., 2., TEAL);
                a.dot(76., 70., 2.7, TEAL);
                a.shine(78., 51., 5., GOLD);
            }),
            icon("wipe", "拭いてピカピカ", "🧽", &["wipe", "sponge", "拭き掃除", "スポンジ"], |a| {
                a.polygon(&[(23., 53.), (63., 41.), (78., 54.), (39., 69.)], 3., TEAL);
                a.polygon(&[(23., 46.), (63., 34.), (78., 47.), (39., 62.)], 3., GOLD);
                a.dot(41., 48., 2., BROWN);
                a.dot(53., 45., 2., BROWN);
                a.shine(78., 25., 6., BLUE);
                a.shine(22., 25., 4., TEAL);
            }),
            icon("trash", "ゴミ出ししたよ", "🗑️", &["trash", "bins", "ゴミ出し", "ごみ"], |a| {
                a.polygon(&[(28., 38.), (72., 38.), (67., 77.), (33., 77.)], 2., TEAL);
                a.rect(25., 30., 50., 8., BLUE);
                a.rect(43., 22., 14., 8., TEAL);
                a.line((43., 47.), (44., 68.), 1.7, CREAM);
                a.line((57., 47.), (56., 68.), 1.7, CREAM);
                a.check(79., 68., 7., GREEN);
            }),
            icon("vacuum", "掃除機かけたよ", "🌀", &["vacuum", "floor", "掃除機", "床"], |a| {
                a.arc(51., 45., 20., (195., 369.), INK);
                a.line((31., 42.), (24., 69.), 2.5, INK);
                a.rect(16., 70., 25., 6., BLUE);
                a.polygon(&[(49., 52.), (65., 47.), (77., 51.), (81., 67.), (52., 67.)], 3., CORAL);
                a.oval(73., 67., 8., 8., BLUE);
                a.dot(73., 67., 2.5, CREAM);
                a.shine(31., 22., 5., GOLD);
            }),
            icon(
                "all-clean",
                "お部屋すっきり！",
                "✨",
                &["clean", "tidy", "掃除完了", "片づけ"],
                |a| {
                    a.rect(26., 29., 48., 41., MINT);
                    a.line((50., 30.), (50., 68.), 1.7, INK);
                    a.line((28., 49.), (72., 49.), 1.7, INK);
                    a.shine(40., 39., 5., GOLD);
                    a.shine(60., 59., 5., WHITE);
                    a.shine(85., 24., 5., GOLD);
                    a.dot(19., 77., 2.8, TEAL);
                },
            ),
        ],
    )
}

fn neighborhood() -> PackDesign {
    pack(
        "neighborhood-notes",
        "ご近所のひとこと",
        "回覧板や町内会、地域のお手伝い。顔なじみへの連絡に。",
        &["公式", "ご近所", "地域"],
        TEAL,
        [
            icon(
                "circular",
                "回覧板まわします",
                "📋",
                &["circular", "notice", "回覧板", "町内会"],
                |a| {
                    a.rect(24., 24., 44., 53., BROWN);
                    a.rect(31., 30., 30., 38., CREAM);
                    a.rect(37., 21., 18., 8., TEAL);
                    a.line((38., 41.), (54., 41.), 1.6, INK);
                    a.line((38., 50.), (50., 50.), 1.6, INK);
                    a.line((65., 60.), (81., 60.), 2.6, GREEN);
                    a.polygon(&[(77., 53.), (86., 60.), (77., 67.)], 1., GREEN);
                },
            ),
            icon(
                "hello",
                "ご近所さん、こんにちは",
                "👋",
                &["neighbor", "greeting", "ご近所", "あいさつ"],
                |a| {
                    a.house(15., 33., TEAL);
                    a.bubble(62., 20., 20., 18., CREAM);
                    a.shine(72., 29., 4., GOLD);
                },
            ),
            icon(
                "cleanup",
                "地域清掃に参加します",
                "🧤",
                &["volunteer", "cleanup", "地域清掃", "ボランティア"],
                |a| {
                    a.polygon(
                        &[
                            (24., 49.),
                            (30., 44.),
                            (37., 53.),
                            (37., 26.),
                            (44., 22.),
                            (49., 38.),
                            (52., 24.),
                            (58., 27.),
                            (60., 42.),
                            (64., 32.),
                            (71., 35.),
                            (72., 56.),
                            (65., 75.),
                            (42., 76.),
                        ],
                        3.,
                        PINK,
                    );
                    a.shine(79., 27., 6., GOLD);
                    a.dot(18., 65., 2.4, TEAL);
                },
            ),
            icon(
                "meeting",
                "町内会で会いましょう",
                "🏘️",
                &["association", "meeting", "町内会", "自治会"],
                |a| {
                    a.polygon(&[(15., 46.), (32., 31.), (49., 46.)], 2., PEACH);
                    a.rect(20., 47., 24., 24., CREAM);
                    a.polygon(&[(49., 45.), (67., 28.), (85., 45.)], 2., TEAL);
                    a.rect(54., 46., 26., 25., MINT);
                    a.rect(28., 57., 7., 13., BROWN);
                    a.rect(63., 55., 8., 15., BROWN);
                    a.line((44., 74.), (55., 74.), 2., TEAL);
                },
            ),
            icon(
                "event",
                "地域の催しに行こう",
                "🏮",
                &["event", "community", "地域イベント", "催し"],
                |a| {
                    a.line((15., 24.), (85., 24.), 2., INK);
                    a.line((33., 24.), (33., 37.), 1.5, INK);
                    a.line((67., 24.), (67., 37.), 1.5, INK);
                    a.oval(33., 52., 13., 15., CORAL);
                    a.oval(67., 52., 13., 15., GOLD);
                    a.line((33., 68.), (33., 77.), 2., CORAL);
                    a.line((67., 68.), (67., 77.), 2., BROWN);
                    a.shine(50., 74., 4., TEAL);
                },
            ),
            icon(
                "swap",
                "おゆずりします",
                "🤲",
                &["giveaway", "sharing", "おゆずり", "譲ります"],
                |a| {
                    a.box_front(34., 40., 34., 22., PEACH);
                    a.polygon(&[(16., 64.), (32., 59.), (50., 65.), (50., 75.), (37., 75.)], 3., MINT);
                    a.polygon(&[(84., 64.), (67., 59.), (50., 65.), (50., 75.), (64., 75.)], 3., BLUE);
                    a.heart(51., 25., 7., PINK);
                },
            ),
            icon("watch", "見守り当番です", "🚩", &["patrol", "watch", "見守り", "当番"], |a| {
                a.line((34., 24.), (34., 78.), 2.5, INK);
                a.polygon(&[(35., 25.), (70., 25.), (63., 33.), (70., 42.), (35., 42.)], 2., GOLD);
                a.oval(65., 65., 15., 11., MINT);
                a.oval(65., 65., 5., 5., TEAL);
            }),
            icon(
                "thanks-neighbors",
                "地域のみんなに感謝！",
                "💛",
                &["community", "gratitude", "地域", "ありがとう"],
                |a| {
                    a.heart(50., 39., 18., GOLD);
                    a.oval(28., 57., 7., 7., PEACH);
                    a.oval(72., 57., 7., 7., PEACH);
                    a.oval(50., 65., 8., 8., PEACH);
                    a.polygon(&[(18., 79.), (22., 68.), (34., 68.), (38., 79.)], 2., TEAL);
                    a.polygon(&[(62., 79.), (66., 68.), (78., 68.), (82., 79.)], 2., BLUE);
                    a.polygon(&[(39., 83.), (43., 75.), (57., 75.), (61., 83.)], 2., LILAC);
                    a.shine(76., 24., 5., CORAL);
                },
            ),
        ],
    )
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    #[test]
    fn stamps_are_distinct_bilingual_vectors_with_clear_edges() {
        const SIZE: u32 = 64;
        let mut renders = HashSet::new();
        for pack in super::packs() {
            for stamp in pack.stamps {
                let id = format!("{}/{}", pack.key, stamp.key);
                assert!(matches!(stamp.art, crate::official::art::Art::Vector(_)), "{id} uses raster art");
                assert!(!stamp.name.is_ascii(), "{id} has a Japanese name");
                assert!(!stamp.emoji.is_empty(), "{id} has an emoji");
                assert!(
                    stamp.keywords.iter().any(|word| word.is_ascii())
                        && stamp.keywords.iter().any(|word| !word.is_ascii()),
                    "{id} has English and Japanese search terms"
                );

                let rgba = stamp.render(SIZE);
                let alpha = |x, y| rgba[((y * SIZE + x) * 4 + 3) as usize];
                for i in 0..SIZE {
                    assert_eq!(alpha(i, 0), 0, "{id}: top edge");
                    assert_eq!(alpha(i, SIZE - 1), 0, "{id}: bottom edge");
                    assert_eq!(alpha(0, i), 0, "{id}: left edge");
                    assert_eq!(alpha(SIZE - 1, i), 0, "{id}: right edge");
                }
                assert!(renders.insert(rgba), "{id} has unique artwork");
            }
        }
    }
}
