//! Character packs: each one is a generated character saying eight short things, a picture per stamp.

use super::art::{Art, PackDesign, StampDesign};
use super::canvas::Color;

macro_rules! character_pack {
    ($key:literal, $name:literal, $description:literal, $color:expr, [$(($stamp_key:literal, $stamp_name:literal, $emoji:literal, [$($keyword:literal),+])),+ $(,)?]) => {
        PackDesign {
            key: $key,
            name: $name,
            description: $description,
            tags: &["公式", "画像生成", "キャラクター", "日常"],
            stamps: vec![$(StampDesign {
                key: $stamp_key,
                name: $stamp_name,
                emoji: $emoji,
                keywords: &[$($keyword),+],
                art: Art::Raster(include_bytes!(concat!("assets/", $key, "/", $stamp_key, ".webp"))),
                color: $color,
            }),+],
        }
    };
}

pub(super) fn packs() -> [PackDesign; 12] {
    [
        character_pack!(
            "character-sprout-scarf-moods",
            "マフラーの芽キャラのひとこと",
            "淡いミント色の芽キャラが、朝のあいさつから応援まで届けます。",
            Color::rgb(0xa4d9a6),
            [
                ("morning", "おはよう", "🌅", ["morning", "おはよう", "朝"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("understood", "了解です", "👍", ["understood", "了解", "返事"]),
                ("goodwork", "おつかれさま", "☕", ["goodwork", "おつかれさま", "ねぎらい"]),
                ("please", "よろしくね", "🤝", ["please", "よろしくね", "お願い"]),
                ("reply", "あとで返信します", "💌", ["reply", "あとで返信します", "連絡"]),
                ("nice", "いいね！", "✨", ["nice", "いいね", "賛成"]),
                ("hooray", "やったー！", "🎉", ["hooray", "やったー", "喜び"]),
            ]
        ),
        character_pack!(
            "character-sprout-moods",
            "芽キャラのていねいなひとこと",
            "シンプルな淡い緑の芽キャラが、お願いからおかえりまで届けます。",
            Color::rgb(0xa4d9a6),
            [
                ("please", "お願いします", "🙏", ["please", "お願いします", "依頼"]),
                ("okay", "大丈夫です", "🙂", ["okay", "大丈夫", "安心"]),
                ("wait", "少々お待ちください", "⏳", ["wait", "少々お待ちください", "待機"]),
                ("goodnight", "おやすみ", "🌙", ["goodnight", "おやすみ", "睡眠"]),
                ("sorry", "ごめんなさい", "🙇", ["sorry", "ごめんなさい", "謝罪"]),
                ("congratulations", "おめでとう", "🎉", ["congratulations", "おめでとう", "祝福"]),
                ("leaving", "いってきます", "👋", ["leaving", "いってきます", "外出"]),
                ("welcome", "おかえり", "🏠", ["welcome", "おかえり", "帰宅"]),
            ]
        ),
        character_pack!(
            "character-puppy-moods",
            "たれ耳の子犬のひとこと",
            "大きな垂れ耳と黄色い骨が目印の、やさしい子犬キャラです。",
            Color::rgb(0xd5a36d),
            [
                ("hello", "こんにちは", "👋", ["hello", "こんにちは", "あいさつ"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("understood", "了解です", "👍", ["understood", "了解", "返事"]),
                ("goodnight", "おやすみ", "🌙", ["goodnight", "おやすみ", "睡眠"]),
                ("sorry", "ごめんね", "🙇", ["sorry", "ごめんね", "謝罪"]),
                ("hooray", "やったー！", "🎉", ["hooray", "やったー", "喜び"]),
                ("thinking", "考え中", "🤔", ["thinking", "考え中", "検討"]),
                ("love", "だいすき", "💛", ["love", "だいすき", "好き"]),
            ]
        ),
        character_pack!(
            "character-dog-ear-moods",
            "犬耳ボーンのひとこと",
            "茶色の髪、大きな垂れ耳、灰色の瞳、黄色い骨が目印の犬耳キャラです。",
            Color::rgb(0xd5a36d),
            [
                ("hello", "こんにちは", "👋", ["hello", "こんにちは", "あいさつ"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("understood", "了解です", "👍", ["understood", "了解", "返事"]),
                ("goodnight", "おやすみ", "🌙", ["goodnight", "おやすみ", "睡眠"]),
                ("sorry", "ごめんね", "🙇", ["sorry", "ごめんね", "謝罪"]),
                ("hooray", "やったー！", "🎉", ["hooray", "やったー", "喜び"]),
                ("thinking", "考え中", "🤔", ["thinking", "考え中", "検討"]),
                ("love", "だいすき", "💛", ["love", "だいすき", "好き"]),
            ]
        ),
        character_pack!(
            "character-lime-cat-moods",
            "黄緑メガネねこのひとこと",
            "歪んだ眼鏡と太いラフ線が楽しい黄緑ねこのリアクションです。",
            Color::rgb(0x9ee63f),
            [
                ("hey", "やっほー", "👋", ["hey", "やっほー", "あいさつ"]),
                ("yay", "わーい！", "🎉", ["yay", "わーい", "喜び"]),
                ("okay", "りょうかい", "👍", ["okay", "りょうかい", "了解"]),
                ("surprised", "えっ？", "😲", ["surprised", "えっ", "驚き"]),
                ("sorry", "ごめん", "🙇", ["sorry", "ごめん", "謝罪"]),
                ("laughing", "草", "🌿", ["laughing", "草", "笑い"]),
                ("sleepy", "ねむい", "💤", ["sleepy", "ねむい", "睡眠"]),
                ("thanks", "ありがと！", "🙏", ["thanks", "ありがと", "感謝"]),
            ]
        ),
        character_pack!(
            "character-lavender-cat-moods",
            "ラベンダー猫耳のひとこと",
            "猫耳と白いポンポンが目印の、落ち着いたラベンダーキャラです。",
            Color::rgb(0xb7a6d8),
            [
                ("morning", "おはよう", "🌅", ["morning", "おはよう", "朝"]),
                ("thanks", "ありがと", "🙏", ["thanks", "ありがと", "感謝"]),
                ("okay", "了解", "👍", ["okay", "了解", "返事"]),
                ("goodwork", "おつかれ", "☕", ["goodwork", "おつかれ", "ねぎらい"]),
                ("sorry", "ごめんね", "🙇", ["sorry", "ごめんね", "謝罪"]),
                ("sleepy", "ねむい", "💤", ["sleepy", "ねむい", "睡眠"]),
                ("please", "よろしく", "🤝", ["please", "よろしく", "お願い"]),
                ("hooray", "やったー！", "🎉", ["hooray", "やったー", "喜び"]),
            ]
        ),
        character_pack!(
            "character-pink-root-moods",
            "ピンク根菜のひとこと",
            "黄緑の葉っぱがかわいい、手描き風ピンク根菜キャラです。",
            Color::rgb(0xe9899e),
            [
                ("hello", "こんにちは", "👋", ["hello", "こんにちは", "あいさつ"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("okay", "了解！", "👍", ["okay", "了解", "返事"]),
                ("goodnight", "おやすみ", "🌙", ["goodnight", "おやすみ", "睡眠"]),
                ("sorry", "ごめんね", "🙇", ["sorry", "ごめんね", "謝罪"]),
                ("nice", "いいね", "✨", ["nice", "いいね", "賛成"]),
                ("letsgo", "がんばろう", "💪", ["letsgo", "がんばろう", "応援"]),
                ("hooray", "やったー！", "🎉", ["hooray", "やったー", "喜び"]),
            ]
        ),
        character_pack!(
            "character-minimal-face-moods",
            "白黒ミニマル顔",
            "白黒の表情と少ない線で、短い返事をすっきり伝えます。",
            Color::rgb(0x292929),
            [
                ("hello", "こんにちは", "👋", ["hello", "こんにちは", "あいさつ"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("okay", "了解", "👍", ["okay", "了解", "返事"]),
                ("goodnight", "おやすみ", "🌙", ["goodnight", "おやすみ", "睡眠"]),
                ("surprised", "えっ？", "😮", ["surprised", "えっ", "驚き"]),
                ("sorry", "ごめんね", "🙇", ["sorry", "ごめんね", "謝罪"]),
                ("nice", "いいね", "✨", ["nice", "いいね", "賛成"]),
                ("see-you", "またね", "👋", ["see-you", "またね", "別れ"]),
            ]
        ),
        character_pack!(
            "character-golden-big-ear-moods",
            "大耳ゴールデンのひとこと",
            "金髪と青灰色の瞳、大きな耳が印象的なキャラの連絡スタンプです。",
            Color::rgb(0xe0ae62),
            [
                ("morning", "おはよう", "🌅", ["morning", "おはよう", "朝"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("understood", "了解です", "👍", ["understood", "了解", "返事"]),
                ("goodwork", "おつかれさま", "☕", ["goodwork", "おつかれさま", "ねぎらい"]),
                ("sorry", "ごめんなさい", "🙇", ["sorry", "ごめんなさい", "謝罪"]),
                ("concern", "だいじょうぶ？", "❓", ["concern", "だいじょうぶ", "心配"]),
                ("please", "よろしくね", "🤝", ["please", "よろしくね", "お願い"]),
                ("see-you", "またね", "👋", ["see-you", "またね", "別れ"]),
            ]
        ),
        character_pack!(
            "character-teal-hood-moods",
            "青緑フードのひとこと",
            "大きな青緑フードと白紫髪で、ゆるく気持ちを伝えます。",
            Color::rgb(0x54b9ae),
            [
                ("hello", "こんにちは", "👋", ["hello", "こんにちは", "あいさつ"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("okay", "了解！", "👍", ["okay", "了解", "返事"]),
                ("goodwork", "おつかれ", "☕", ["goodwork", "おつかれ", "ねぎらい"]),
                ("sorry", "ごめんね", "🙇", ["sorry", "ごめんね", "謝罪"]),
                ("hooray", "やったー！", "🎉", ["hooray", "やったー", "喜び"]),
                ("wait", "ちょっと待って", "⏳", ["wait", "ちょっと待って", "保留"]),
                ("see-you", "またね", "👋", ["see-you", "またね", "別れ"]),
            ]
        ),
        character_pack!(
            "character-egg-pin-moods",
            "目玉焼きピンの青髪",
            "青髪とピンクの差し色、目玉焼きピンが目印のひとことです。",
            Color::rgb(0x687ba5),
            [
                ("morning", "おはよー", "🌅", ["morning", "おはよー", "朝"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("okay", "了解", "👍", ["okay", "了解", "返事"]),
                ("goodwork", "おつかれ", "☕", ["goodwork", "おつかれ", "ねぎらい"]),
                ("surprised", "えっ？", "😲", ["surprised", "えっ", "驚き"]),
                ("sorry", "ごめん", "🙇", ["sorry", "ごめん", "謝罪"]),
                ("onmyway", "いま行く", "🚶", ["onmyway", "いま行く", "移動中"]),
                ("see-you", "またね", "👋", ["see-you", "またね", "別れ"]),
            ]
        ),
        character_pack!(
            "character-golden-ahoge-moods",
            "金髪アホ毛のひとこと",
            "笑顔のピンと跳ねたアホ毛が印象的な、明るい日常キャラです。",
            Color::rgb(0xe2b64f),
            [
                ("morning", "おはよー", "🌅", ["morning", "おはよー", "朝"]),
                ("thanks", "ありがとう", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("peace", "ピース！", "✌️", ["peace", "ピース", "笑顔"]),
                ("okay", "了解", "👍", ["okay", "了解", "返事"]),
                ("goodwork", "おつかれ", "☕", ["goodwork", "おつかれ", "ねぎらい"]),
                ("sorry", "ごめんね", "🙇", ["sorry", "ごめんね", "謝罪"]),
                ("hooray", "やったー！", "🎉", ["hooray", "やったー", "喜び"]),
                ("see-you", "またね", "👋", ["see-you", "またね", "別れ"]),
            ]
        ),
    ]
}
