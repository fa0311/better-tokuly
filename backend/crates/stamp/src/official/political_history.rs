//! Illustrated political history portraits and classroom archive motifs.

use super::art::{Art, PackDesign, StampDesign};
use super::canvas::Color;

const WORLD_INK: Color = Color::rgb(0x253a50);
const JAPAN_INK: Color = Color::rgb(0x242c45);
const COURT_INK: Color = Color::rgb(0x59404f);
const ARCHIVE_INK: Color = Color::rgb(0x5e5549);
const REVOLUTION_INK: Color = Color::rgb(0x4e5358);

pub(super) fn packs() -> [PackDesign; 6] {
    [
        world_politicians(),
        japanese_politics(),
        imperial_dynasties(),
        power_and_governance(),
        dictatorships(),
        revolutions(),
    ]
}

fn stamp(
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    raster: &'static [u8],
    color: Color,
) -> StampDesign {
    StampDesign { key, name, emoji, keywords, art: Art::Raster(raster), color }
}

fn world_politicians() -> PackDesign {
    PackDesign {
        key: "political-history-world",
        name: "世界史の政治家",
        description: "世界史の政治家を題材にしたモチーフと、会議や話し合いで使える8つのひとこと。",
        tags: &["公式", "画像生成", "世界史", "政治史", "会議"],
        stamps: vec![
            stamp(
                "lincoln",
                "会議",
                "📋",
                &["lincoln", "meeting", "リンカーン", "会議", "19世紀"],
                include_bytes!("assets/political-history/world-politicians/lincoln.png"),
                WORLD_INK,
            ),
            stamp(
                "churchill",
                "議論",
                "💬",
                &["churchill", "discussion", "チャーチル", "議論", "20世紀"],
                include_bytes!("assets/political-history/world-politicians/churchill.png"),
                WORLD_INK,
            ),
            stamp(
                "gandhi",
                "対話",
                "🗨️",
                &["gandhi", "dialogue", "ガンディー", "ガンジー", "対話", "20世紀"],
                include_bytes!("assets/political-history/world-politicians/gandhi.png"),
                WORLD_INK,
            ),
            stamp(
                "mandela",
                "合意",
                "🤝",
                &["mandela", "agreement", "マンデラ", "合意", "20世紀"],
                include_bytes!("assets/political-history/world-politicians/mandela.png"),
                WORLD_INK,
            ),
            stamp(
                "eleanor-roosevelt",
                "提案",
                "💡",
                &["eleanor", "roosevelt", "proposal", "エレノア・ルーズベルト", "提案", "20世紀"],
                include_bytes!("assets/political-history/world-politicians/eleanor-roosevelt.png"),
                WORLD_INK,
            ),
            stamp(
                "nkrumah",
                "方針",
                "🧭",
                &["nkrumah", "direction", "エンクルマ", "方針", "20世紀"],
                include_bytes!("assets/political-history/world-politicians/nkrumah.png"),
                WORLD_INK,
            ),
            stamp(
                "havel",
                "検討中",
                "🤔",
                &["havel", "review", "ハヴェル", "ハベル", "検討中", "20世紀"],
                include_bytes!("assets/political-history/world-politicians/havel.png"),
                WORLD_INK,
            ),
            stamp(
                "ataturk",
                "決定",
                "✅",
                &["ataturk", "decision", "アタテュルク", "決定", "20世紀"],
                include_bytes!("assets/political-history/world-politicians/ataturk.png"),
                WORLD_INK,
            ),
        ],
    }
}

fn japanese_politics() -> PackDesign {
    PackDesign {
        key: "political-history-japan",
        name: "日本史の政と人物",
        description: "飛鳥から昭和まで。日本史の人物イラストと、相談や確認に使えるひとこと。",
        tags: &["公式", "画像生成", "日本史", "政治史", "相談"],
        stamps: vec![
            stamp(
                "shotoku",
                "相談",
                "💬",
                &["shotoku", "consult", "聖徳太子", "厩戸王", "相談", "飛鳥時代"],
                include_bytes!("assets/political-history/japanese-politics/shotoku.png"),
                JAPAN_INK,
            ),
            stamp(
                "hojo-masako",
                "確認",
                "🔍",
                &["hojo", "masako", "check", "北条政子", "確認", "鎌倉時代"],
                include_bytes!("assets/political-history/japanese-politics/hojo-masako.png"),
                JAPAN_INK,
            ),
            stamp(
                "tokugawa-ieyasu",
                "取り決め",
                "📜",
                &["tokugawa", "ieyasu", "arrangement", "徳川家康", "取り決め", "江戸時代"],
                include_bytes!("assets/political-history/japanese-politics/tokugawa-ieyasu.png"),
                JAPAN_INK,
            ),
            stamp(
                "sakamoto-ryoma",
                "調整",
                "🤝",
                &["sakamoto", "ryoma", "coordinate", "坂本龍馬", "調整", "幕末"],
                include_bytes!("assets/political-history/japanese-politics/sakamoto-ryoma.png"),
                JAPAN_INK,
            ),
            stamp(
                "ito-hirobumi",
                "議事録",
                "📝",
                &["ito", "hirobumi", "minutes", "伊藤博文", "議事録", "明治時代"],
                include_bytes!("assets/political-history/japanese-politics/ito-hirobumi.png"),
                JAPAN_INK,
            ),
            stamp(
                "okuma-shigenobu",
                "資料",
                "📄",
                &["okuma", "shigenobu", "document", "大隈重信", "資料", "明治時代"],
                include_bytes!("assets/political-history/japanese-politics/okuma-shigenobu.png"),
                JAPAN_INK,
            ),
            stamp(
                "inukai-tsuyoshi",
                "意見",
                "💭",
                &["inukai", "tsuyoshi", "opinion", "犬養毅", "意見", "昭和時代"],
                include_bytes!("assets/political-history/japanese-politics/inukai-tsuyoshi.png"),
                JAPAN_INK,
            ),
            stamp(
                "ichikawa-fusae",
                "持ち帰り",
                "📁",
                &["ichikawa", "fusae", "followup", "市川房枝", "持ち帰り", "昭和時代"],
                include_bytes!("assets/political-history/japanese-politics/ichikawa-fusae.png"),
                JAPAN_INK,
            ),
        ],
    }
}

fn imperial_dynasties() -> PackDesign {
    PackDesign {
        key: "political-history-dynasties",
        name: "皇帝・天皇・王朝史",
        description: "古代から近代まで、各地の王朝と宮廷をたどる肖像イラスト。歴史の話や学習メモに。",
        tags: &["公式", "画像生成", "世界史", "王朝", "天皇", "学習"],
        stamps: vec![
            stamp(
                "empress-suiko",
                "宮廷",
                "🏛️",
                &["suiko", "court", "推古天皇", "宮廷", "飛鳥時代"],
                include_bytes!("assets/political-history/imperial-dynasties/empress-suiko.png"),
                COURT_INK,
            ),
            stamp(
                "emperor-kanmu",
                "都",
                "📍",
                &["kanmu", "capital", "桓武天皇", "都", "平安京"],
                include_bytes!("assets/political-history/imperial-dynasties/emperor-kanmu.png"),
                COURT_INK,
            ),
            stamp(
                "emperor-meiji",
                "時代",
                "⌛",
                &["meiji", "era", "明治天皇", "時代", "明治時代"],
                include_bytes!("assets/political-history/imperial-dynasties/emperor-meiji.png"),
                COURT_INK,
            ),
            stamp(
                "qin-shi-huang",
                "年代",
                "🗓️",
                &["qin", "shihuang", "period", "秦の始皇帝", "始皇帝", "年代", "秦"],
                include_bytes!("assets/political-history/imperial-dynasties/qin-shi-huang.png"),
                COURT_INK,
            ),
            stamp(
                "wu-zetian",
                "王朝",
                "📜",
                &["wu", "zetian", "dynasty", "武則天", "則天武后", "王朝", "唐", "武周"],
                include_bytes!("assets/political-history/imperial-dynasties/wu-zetian.png"),
                COURT_INK,
            ),
            stamp(
                "ashoka",
                "史跡",
                "🗺️",
                &["ashoka", "heritage", "アショーカ王", "史跡", "マウリヤ朝"],
                include_bytes!("assets/political-history/imperial-dynasties/ashoka.png"),
                COURT_INK,
            ),
            stamp(
                "akbar",
                "文化",
                "🎨",
                &["akbar", "culture", "アクバル", "文化", "ムガル帝国"],
                include_bytes!("assets/political-history/imperial-dynasties/akbar.png"),
                COURT_INK,
            ),
            stamp(
                "mansa-musa",
                "年表",
                "📆",
                &["mansa", "musa", "timeline", "マンサ・ムーサ", "年表", "マリ帝国"],
                include_bytes!("assets/political-history/imperial-dynasties/mansa-musa.png"),
                COURT_INK,
            ),
        ],
    }
}

fn power_and_governance() -> PackDesign {
    PackDesign {
        key: "political-history-governance",
        name: "権力と統治の歴史",
        description: "権力の集中や分立、検閲や表現の自由。政治制度と史料の読み方を考える8つの図案。",
        tags: &["公式", "画像生成", "政治史", "史料", "統治", "学習"],
        stamps: vec![
            stamp(
                "censorship",
                "検閲",
                "📰",
                &["censorship", "newspaper", "検閲", "新聞", "報道"],
                include_bytes!("assets/political-history/power-governance/censorship.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "concentration-of-power",
                "権力集中",
                "🗃️",
                &["centralization", "power", "権力集中", "権威主義", "統治"],
                include_bytes!("assets/political-history/power-governance/concentration-of-power.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "compare-sources",
                "史料比較",
                "📑",
                &["sources", "comparison", "史料比較", "一次史料", "資料"],
                include_bytes!("assets/political-history/power-governance/compare-sources.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "separation-of-powers",
                "権力分立",
                "⚖️",
                &["separation", "powers", "権力分立", "三権分立", "統治"],
                include_bytes!("assets/political-history/power-governance/separation-of-powers.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "rule-of-law",
                "法の支配",
                "📖",
                &["law", "ruleoflaw", "法の支配", "法律", "判例"],
                include_bytes!("assets/political-history/power-governance/rule-of-law.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "legislature",
                "議会",
                "🏛️",
                &["legislature", "parliament", "議会", "立法", "審議"],
                include_bytes!("assets/political-history/power-governance/legislature.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "public-records",
                "公文書",
                "🗄️",
                &["records", "archives", "公文書", "記録", "史料"],
                include_bytes!("assets/political-history/power-governance/public-records.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "freedom-of-expression",
                "表現の自由",
                "🗣️",
                &["speech", "expression", "表現の自由", "言論", "報道"],
                include_bytes!("assets/political-history/power-governance/freedom-of-expression.png"),
                ARCHIVE_INK,
            ),
        ],
    }
}

fn dictatorships() -> PackDesign {
    PackDesign {
        key: "political-history-dictatorships",
        name: "独裁体制を史料で読む",
        description: "20世紀の独裁体制を、各地の事例から学ぶ8枚。体制が成立した背景と社会への影響を考える歴史学習に。",
        tags: &["公式", "画像生成", "政治史", "世界史", "独裁", "史料", "学習"],
        stamps: vec![
            stamp(
                "stalin-archive",
                "歴史を学ぶ",
                "📚",
                &["stalin", "history", "dictatorship", "スターリン", "歴史", "ソ連", "20世紀"],
                include_bytes!("assets/political-history/dictatorships/stalin-archive.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "mussolini-archive",
                "史料を見る",
                "🗂️",
                &["mussolini", "archive", "dictatorship", "ムッソリーニ", "史料", "イタリア", "20世紀"],
                include_bytes!("assets/political-history/dictatorships/mussolini-archive.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "franco-archive",
                "経緯を追う",
                "🕰️",
                &["franco", "chronology", "dictatorship", "フランコ", "経緯", "スペイン", "20世紀"],
                include_bytes!("assets/political-history/dictatorships/franco-archive.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "pinochet-archive",
                "検証する",
                "🔎",
                &["pinochet", "evidence", "dictatorship", "ピノチェト", "検証", "チリ", "20世紀"],
                include_bytes!("assets/political-history/dictatorships/pinochet-archive.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "hitler-archive",
                "史実を確認",
                "📋",
                &["hitler", "history", "dictatorship", "ヒトラー", "ドイツ", "ホロコースト", "20世紀"],
                include_bytes!("assets/political-history/dictatorships/hitler-archive.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "mao-archive",
                "背景を調べる",
                "🔍",
                &["mao", "history", "dictatorship", "毛沢東", "中国", "文化大革命", "20世紀"],
                include_bytes!("assets/political-history/dictatorships/mao-archive.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "amin-archive",
                "記録を読む",
                "📖",
                &["amin", "records", "dictatorship", "イディ・アミン", "アミン", "ウガンダ", "20世紀"],
                include_bytes!("assets/political-history/dictatorships/amin-archive.png"),
                ARCHIVE_INK,
            ),
            stamp(
                "pol-pot-archive",
                "資料を読む",
                "📑",
                &["polpot", "documents", "dictatorship", "ポル・ポト", "カンボジア", "クメール・ルージュ", "20世紀"],
                include_bytes!("assets/political-history/dictatorships/pol-pot-archive.png"),
                ARCHIVE_INK,
            ),
        ],
    }
}

fn revolutions() -> PackDesign {
    PackDesign {
        key: "political-history-revolutions",
        name: "世界の革命史",
        description: "8つの革命を、宣言・新聞・地図などのモチーフで。地域や時代ごとの背景、制度や社会の変化をたどろう。",
        tags: &["公式", "画像生成", "世界史", "革命", "政治史", "史料", "学習"],
        stamps: vec![
            stamp(
                "american-revolution",
                "独立宣言",
                "✒️",
                &["american", "revolution", "declaration", "アメリカ独立革命", "独立宣言", "18世紀"],
                include_bytes!("assets/political-history/revolutions/american-revolution.png"),
                REVOLUTION_INK,
            ),
            stamp(
                "french-revolution",
                "人権宣言",
                "📜",
                &["french", "revolution", "rights", "フランス革命", "人権宣言", "1789年"],
                include_bytes!("assets/political-history/revolutions/french-revolution.png"),
                REVOLUTION_INK,
            ),
            stamp(
                "haitian-revolution",
                "奴隷制廃止",
                "🗺️",
                &["haitian", "revolution", "abolition", "ハイチ革命", "奴隷制廃止", "18世紀", "19世紀"],
                include_bytes!("assets/political-history/revolutions/haitian-revolution.png"),
                REVOLUTION_INK,
            ),
            stamp(
                "mexican-revolution",
                "憲法と土地",
                "📖",
                &["mexican", "revolution", "constitution", "メキシコ革命", "憲法", "土地改革", "20世紀"],
                include_bytes!("assets/political-history/revolutions/mexican-revolution.png"),
                REVOLUTION_INK,
            ),
            stamp(
                "xinhai-revolution",
                "帝政の終わり",
                "📰",
                &["xinhai", "revolution", "republic", "辛亥革命", "清朝", "帝政", "1911年"],
                include_bytes!("assets/political-history/revolutions/xinhai-revolution.png"),
                REVOLUTION_INK,
            ),
            stamp(
                "russian-revolution",
                "二つの革命",
                "🗓️",
                &["russian", "revolution", "timeline", "ロシア革命", "二月革命", "十月革命", "1917年"],
                include_bytes!("assets/political-history/revolutions/russian-revolution.png"),
                REVOLUTION_INK,
            ),
            stamp(
                "carnation-revolution",
                "移行の記録",
                "📻",
                &["carnation", "revolution", "portugal", "カーネーション革命", "ポルトガル", "移行", "1974年"],
                include_bytes!("assets/political-history/revolutions/carnation-revolution.png"),
                REVOLUTION_INK,
            ),
            stamp(
                "iranian-revolution",
                "体制の変化",
                "📼",
                &["iranian", "revolution", "regime", "イラン革命", "イスラーム革命", "体制の変化", "1979年"],
                include_bytes!("assets/political-history/revolutions/iranian-revolution.png"),
                REVOLUTION_INK,
            ),
        ],
    }
}
