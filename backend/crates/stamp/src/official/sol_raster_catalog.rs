//! Themed packs cut from original raster sticker sheets.
use super::art::{Art, PackDesign, StampDesign};
use super::canvas::Color;

macro_rules! raster_pack {
    ($key:literal, $name:literal, $description:literal, $color:literal, [$($tag:literal),+], [
        $(($stamp_key:literal, $stamp_name:literal, $emoji:literal, [$($keyword:literal),+])),+ $(,)?
    ]) => {
        PackDesign {
            key: $key,
            name: $name,
            description: $description,
            tags: &["公式", "画像生成", $($tag),+],
            stamps: vec![$(StampDesign {
                key: $stamp_key,
                name: $stamp_name,
                emoji: $emoji,
                keywords: &[$($keyword),+],
                art: Art::Raster(include_bytes!(concat!("../../assets/sol_raster/", $key, "/", $stamp_key, ".png"))),
                color: Color::rgb($color),
            }),+],
        }
    };
}

pub(super) fn packs() -> [PackDesign; 16] {
    [
        raster_pack!(
            "morning-routine",
            "朝のしたくとごあいさつ",
            "朝のあいさつと日々の身支度に使えるスタンプ。",
            0xf2ad32,
            ["朝", "日常", "あいさつ"],
            [
                ("good-morning", "おはよう", "🌅", ["morning", "おはよう", "日の出"]),
                ("still-sleepy", "まだ眠い", "🥱", ["sleepy", "眠い", "寝起き"]),
                ("overslept", "寝坊した！", "⏰", ["overslept", "寝坊", "目覚まし"]),
                ("breakfast", "朝ごはん", "🍞", ["breakfast", "朝ごはん", "トースト"]),
                ("getting-ready", "支度中", "🪞", ["ready", "身支度", "準備中"]),
                ("off-i-go", "いってきます", "👋", ["leaving", "いってきます", "外出"]),
                ("on-my-way", "向かってるよ", "🚲", ["commute", "移動中", "向かってる"]),
                ("have-a-good-day", "よい一日を", "☀️", ["day", "よい一日を", "晴れ"]),
            ]
        ),
        raster_pack!(
            "polite-replies",
            "ふわっと丁寧なお返事",
            "きちんと気持ちを伝えたいときの、やわらかい返信。",
            0x8bbb99,
            ["敬語", "返信", "連絡"],
            [
                ("acknowledged", "承知しました", "🫡", ["acknowledged", "承知", "了解"]),
                ("many-thanks", "ありがとうございます", "🙏", ["thanks", "ありがとう", "感謝"]),
                ("excuse-me", "失礼します", "🚪", ["excuse", "失礼", "お先に"]),
                ("please-hold", "少々お待ちください", "⏳", ["waiting", "お待ちください", "少々"]),
                ("checking", "確認いたします", "🔎", ["checking", "確認中", "調査"]),
                ("i-will-contact", "ご連絡します", "✉️", ["contact", "ご連絡", "返信"]),
                ("i-apologize", "申し訳ありません", "🙇", ["sorry", "申し訳ありません", "お詫び"]),
                ("much-appreciated", "よろしくお願いいたします", "🤝", ["please", "よろしく", "お願い"]),
            ]
        ),
        raster_pack!(
            "exam-prep",
            "コツコツ資格勉強",
            "勉強の進捗から試験当日、結果報告まで。",
            0xbd7e39,
            ["勉強", "資格", "試験"],
            [
                ("study-time", "勉強はじめる", "📖", ["study", "勉強", "自習"]),
                ("memorizing", "暗記中", "🧠", ["memorize", "暗記", "単語帳"]),
                ("past-papers", "過去問やってる", "📝", ["practice", "過去問", "問題集"]),
                ("focus", "集中タイム", "🎯", ["focus", "集中", "タイマー"]),
                ("help", "ここがわからない", "❓", ["question", "質問", "わからない"]),
                ("test-day", "試験いってくる", "✏️", ["exam", "試験当日", "受験"]),
                ("passed", "合格した！", "🎉", ["passed", "合格", "おめでとう"]),
                ("lets-try-again", "また挑戦する", "💪", ["retry", "再挑戦", "次こそ"]),
            ]
        ),
        raster_pack!(
            "kitchen-counter",
            "キッチンからひとこと",
            "ごはんを作るときと、おいしさを分かち合うときに。",
            0xe47856,
            ["料理", "台所", "ごはん"],
            [
                ("chopping", "下ごしらえ中", "🥕", ["prep", "下ごしらえ", "切る"]),
                ("cooking", "ごはん作ってる", "🍳", ["cooking", "料理中", "ごはん"]),
                ("tasting", "味見してみる", "🥄", ["taste", "味見", "ひとくち"]),
                ("meal-ready", "できあがり！", "🍽️", ["ready", "できあがり", "完成"]),
                ("come-eat", "ごはんだよ", "🔔", ["dinner", "ごはんだよ", "食卓"]),
                ("delicious", "おいしい！", "😋", ["delicious", "おいしい", "うまい"]),
                ("burnt", "焦がしちゃった", "💨", ["burnt", "焦げた", "失敗"]),
                ("share-leftovers", "おすそわけ", "🍱", ["share", "おすそわけ", "作り置き"]),
            ]
        ),
        raster_pack!(
            "coffee-break",
            "喫茶店でひと休み",
            "コーヒーのお誘いから短い休憩まで。",
            0xba7448,
            ["喫茶店", "カフェ", "休憩"],
            [
                ("coffee", "コーヒーどう？", "☕", ["coffee", "コーヒー", "お誘い"]),
                ("tea", "紅茶にしよう", "🫖", ["tea", "紅茶", "ティータイム"]),
                ("cake", "甘いもの食べたい", "🍰", ["cake", "甘いもの", "ケーキ"]),
                ("short-break", "ちょっと休憩", "⏸️", ["break", "休憩", "ひと休み"]),
                ("at-the-cafe", "カフェにいるよ", "📍", ["cafe", "カフェ", "喫茶店"]),
                ("made-a-seat", "席とれたよ", "🪑", ["seat", "席", "確保"]),
                ("takeout", "テイクアウトで", "🥤", ["takeout", "テイクアウト", "持ち帰り"]),
                ("recharged", "ひと息ついた", "🌿", ["recharged", "ひと息", "リフレッシュ"]),
            ]
        ),
        raster_pack!(
            "rainy-weather",
            "雨の日のしずく便",
            "傘をさす日も、雨が上がった瞬間も。",
            0x55a66a,
            ["雨", "天気", "雨具"],
            [
                ("rain-start", "雨が降ってきた", "🌧️", ["rain", "雨", "降り出した"]),
                ("bring-umbrella", "傘わすれずに", "☂️", ["umbrella", "傘", "雨具"]),
                ("puddles", "水たまりだ！", "💦", ["puddle", "水たまり", "長靴"]),
                ("soaked", "びしょ濡れ", "😵‍💫", ["soaked", "びしょ濡れ", "ずぶ濡れ"]),
                ("downpour", "すごい土砂降り", "⛈️", ["downpour", "土砂降り", "大雨"]),
                ("stay-in", "今日はおうちで", "🏠", ["stayhome", "おうち", "雨の日"]),
                ("rain-stopped", "雨やんだね", "🌤️", ["clearing", "雨上がり", "止んだ"]),
                ("rainbow", "虹が出た！", "🌈", ["rainbow", "虹", "レインボー"]),
            ]
        ),
        raster_pack!(
            "winter-warmth",
            "冬ごもりのぬくもり",
            "寒い季節のごあいさつと、あったかいお誘い。",
            0xb45836,
            ["冬", "防寒", "ぬくもり"],
            [
                ("cold", "さむいね", "🥶", ["cold", "寒い", "冷え"]),
                ("snow", "雪が降ってる", "❄️", ["snow", "雪", "雪の日"]),
                ("bundle-up", "あったかくしてね", "🧣", ["warm", "あったかくして", "マフラー"]),
                ("hotpot", "お鍋にしよう", "🍲", ["hotpot", "鍋", "鍋料理"]),
                ("kotatsu", "こたつから出られない", "🏠", ["kotatsu", "こたつ", "冬ごもり"]),
                ("hot-water-bottle", "ぬくぬくだよ", "♨️", ["cozy", "ぬくぬく", "湯たんぽ"]),
                ("keep-safe", "足元気をつけて", "🥾", ["ice", "足元", "凍結"]),
                ("snowman", "雪だるま作った", "⛄", ["snowman", "雪だるま", "雪遊び"]),
            ]
        ),
        raster_pack!(
            "spring-outing",
            "春風さんぽ",
            "お花見やピクニックなど、春の外出のやりとりに。",
            0xe68ca6,
            ["春", "おでかけ", "花見"],
            [
                ("cherry-blossom", "桜が咲いたよ", "🌸", ["sakura", "桜", "開花"]),
                ("hanami", "お花見いこう", "🍡", ["hanami", "花見", "三色団子"]),
                ("picnic", "ピクニックしよう", "🧺", ["picnic", "ピクニック", "お弁当"]),
                ("walk", "さんぽに行こう", "👟", ["walk", "散歩", "さんぽ"]),
                ("pollen", "花粉つらい", "🤧", ["pollen", "花粉", "くしゃみ"]),
                ("tulips", "春みつけた", "🌷", ["spring", "春", "チューリップ"]),
                ("bike", "自転車でいこう", "🚲", ["cycling", "自転車", "サイクリング"]),
                ("spring-breeze", "風が気持ちいい", "🍃", ["breeze", "春風", "気持ちいい"]),
            ]
        ),
        raster_pack!(
            "sports-cheering",
            "スタンドから全力エール",
            "応援のひと声から試合後のねぎらいまで。",
            0xed9632,
            ["スポーツ", "応援", "試合"],
            [
                ("go-team", "いけー！", "📣", ["cheer", "応援", "いけー"]),
                ("you-got-this", "がんばれ！", "🔥", ["support", "がんばれ", "ファイト"]),
                ("nice-play", "ナイスプレー！", "👏", ["clap", "ナイスプレー", "拍手"]),
                ("one-more", "あと一本！", "☝️", ["onemore", "あと一本", "もう一点"]),
                ("half-time", "ハーフタイム", "⏱️", ["halftime", "休憩", "ハーフタイム"]),
                ("close-game", "接戦だ…！", "😬", ["closegame", "接戦", "ドキドキ"]),
                ("won", "勝ったー！", "🏆", ["victory", "勝利", "勝った"]),
                ("good-game", "おつかれさま！", "🤜", ["goodgame", "おつかれさま", "健闘"]),
            ]
        ),
        raster_pack!(
            "live-music",
            "ライブの余韻",
            "ライブの前後や、音楽を楽しむ気持ちに。",
            0x8153bc,
            ["音楽", "ライブ", "余韻"],
            [
                ("listening", "ただいま音楽中", "🎧", ["listening", "音楽", "聴いてる"]),
                ("ready-to-rock", "ライブいってくる", "🎟️", ["live", "ライブ", "チケット"]),
                ("sing-along", "一緒に歌おう", "🎤", ["sing", "歌おう", "合唱"]),
                ("hands-up", "盛り上がってこ！", "🙌", ["party", "盛り上がる", "ライブ"]),
                ("great-song", "この曲好き！", "🎵", ["song", "この曲好き", "お気に入り"]),
                ("encore", "アンコール！", "👏", ["encore", "アンコール", "もう一曲"]),
                ("ears-ringing", "まだ耳がジーン", "🔊", ["loud", "爆音", "耳鳴り"]),
                ("afterglow", "余韻にひたってる", "🌙", ["afterglow", "余韻", "最高だった"]),
            ]
        ),
        raster_pack!(
            "books-and-making",
            "本と創作の時間",
            "読書やものづくりに夢中な人の進捗と感想に。",
            0xc87849,
            ["読書", "創作", "制作"],
            [
                ("reading", "読書中", "📚", ["reading", "読書中", "本"]),
                ("book-recommendation", "この本おすすめ", "📕", ["recommend", "おすすめ本", "読書"]),
                ("one-more-page", "あと一ページ", "🔖", ["page", "あと一ページ", "しおり"]),
                ("new-idea", "ひらめいた！", "💡", ["idea", "ひらめき", "発想"]),
                ("creating", "せっせと制作中", "🎨", ["creating", "制作中", "創作"]),
                ("writers-block", "筆が止まった", "🌀", ["blocked", "筆が止まった", "スランプ"]),
                ("finished-draft", "ひとまず完成！", "✅", ["finished", "完成", "できた"]),
                ("save-for-later", "続きはまた今度", "📘", ["later", "続き", "また今度"]),
            ]
        ),
        raster_pack!(
            "shopping-parcels",
            "買い物とお届け便",
            "おつかい、買い出し、荷物の受け渡しに。",
            0xa77956,
            ["買い物", "荷物", "配達"],
            [
                ("going-shopping", "買い物いってくる", "🛒", ["shopping", "買い物", "買い出し"]),
                ("need-anything", "何かいる？", "🛍️", ["errand", "何かいる", "おつかい"]),
                ("got-it", "買えたよ", "✔️", ["bought", "買えた", "購入"]),
                ("sold-out", "売り切れてた", "🥲", ["soldout", "売り切れ", "在庫なし"]),
                ("packing", "荷造り中", "📦", ["packing", "梱包", "荷造り"]),
                ("shipped", "発送したよ", "🚚", ["shipped", "発送", "送りました"]),
                ("delivery", "荷物が来たよ", "🚪", ["delivered", "届いた", "荷物"]),
                ("received", "受け取りました", "🙌", ["received", "受け取り", "到着"]),
            ]
        ),
        raster_pack!(
            "family-care",
            "家族と子育てメモ",
            "送迎や寝かしつけを家族同士で伝えるときに。",
            0x69a449,
            ["家族", "子育て", "送迎"],
            [
                ("drop-off", "送り届けたよ", "🎒", ["dropoff", "送迎", "送り"]),
                ("pickup", "お迎えいくね", "🚗", ["pickup", "お迎え", "迎え"]),
                ("snack-time", "おやつだよ", "🍎", ["snack", "おやつ", "間食"]),
                ("bath-time", "おふろ入ろう", "🛁", ["bath", "おふろ", "入浴"]),
                ("bed-time", "寝かしつけ中", "🛏️", ["bedtime", "寝かしつけ", "就寝"]),
                ("asleep", "やっと寝た…", "🤫", ["asleep", "やっと寝た", "静かに"]),
                ("growing-up", "すくすく成長中", "🌱", ["growth", "成長", "すくすく"]),
                ("can-you-take-over", "交代お願い！", "🤝", ["takeover", "交代", "お願い"]),
            ]
        ),
        raster_pack!(
            "remote-meeting",
            "リモート会議の合図",
            "マイクや画面共有の連絡から、離席・復帰まで。",
            0xe78565,
            ["会議", "在宅", "リモート"],
            [
                ("joining", "会議に入ります", "💻", ["join", "入室", "会議"]),
                ("muted", "ミュート中です", "🔇", ["mute", "ミュート", "消音"]),
                ("youre-muted", "声が聞こえません", "👂", ["audio", "聞こえない", "音声"]),
                ("screen-share", "画面共有します", "🖥️", ["screenshare", "画面共有", "共有"]),
                ("camera-off", "カメラ切ります", "📷", ["camera", "カメラオフ", "映像"]),
                ("away-for-a-bit", "少し離席します", "🚶", ["away", "離席", "少し待って"]),
                ("back-now", "戻りました", "👋", ["back", "戻りました", "復帰"]),
                ("meeting-done", "会議おつかれさま", "🎧", ["meeting", "会議終了", "おつかれさま"]),
            ]
        ),
        raster_pack!(
            "weekend-reset",
            "休日のセルフケア",
            "休日を自分のペースで過ごすときに。",
            0xbb8355,
            ["休日", "セルフケア", "リラックス"],
            [
                ("sleep-in", "今日はゆっくり寝る", "😴", ["sleep", "朝寝坊", "ゆっくり寝る"]),
                ("hydrate", "水分とろう", "💧", ["hydrate", "水分補給", "水"]),
                ("stretch", "ちょっとストレッチ", "🧘", ["stretch", "ストレッチ", "体操"]),
                ("soak", "湯船でのんびり", "🫧", ["bath", "湯船", "のんびり"]),
                ("offline", "今日はオフライン", "📵", ["offline", "オフライン", "デジタルデトックス"]),
                ("deep-breath", "ひと呼吸おこう", "🍃", ["breathe", "深呼吸", "ひと呼吸"]),
                ("me-time", "自分を甘やかす日", "🍨", ["treat", "ごほうび", "自分を甘やかす"]),
                ("early-bed", "今日は早めに寝る", "🌙", ["earlybed", "早寝", "おやすみ"]),
            ]
        ),
        raster_pack!(
            "chat-reactions",
            "ネットでつかえる一言リアクション",
            "共感、拍手、保留などの気持ちをひと目で。",
            0xa985ec,
            ["ネット", "リアクション", "共感"],
            [
                ("same", "それな！", "🤝", ["same", "それな", "共感"]),
                ("lmao", "めっちゃ笑った", "😂", ["laugh", "笑った", "爆笑"]),
                ("wow", "まじか！", "😲", ["wow", "まじか", "驚き"]),
                ("respect", "拍手しかない", "👏", ["applause", "拍手", "尊敬"]),
                ("interesting", "なるほどね", "💡", ["interesting", "なるほど", "理解"]),
                ("pause", "ちょっと待って", "✋", ["pause", "ちょっと待って", "待った"]),
                ("lurking", "見守ってる", "👀", ["watching", "見守る", "様子見"]),
                ("bookmark", "保存した！", "🔖", ["save", "保存", "ブックマーク"]),
            ]
        ),
    ]
}
