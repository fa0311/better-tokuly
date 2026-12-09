//! An original TV robot with Japanese internet catchphrases.
use super::art::{Art, PackDesign, StampDesign};
use super::canvas::Color;

const MINT: Color = Color::rgb(0x60d6b4);

fn stamp(
    key: &'static str,
    name: &'static str,
    emoji: &'static str,
    keywords: &'static [&'static str],
    raster: &'static [u8],
) -> StampDesign {
    StampDesign { key, name, emoji, keywords, art: Art::Raster(raster), color: MINT }
}

/// Eight captioned reactions from the same original mascot.
pub(super) fn kuchiguse_bot_pack() -> PackDesign {
    PackDesign {
        key: "kuchiguse-bot-reactions",
        name: "口ぐせボットのひとこと",
        description: "レトロな口ぐせボットが、ほめたり、察したり、全力でつっこんだり。ネットでおなじみのひとことで返そう！",
        tags: &["公式", "画像生成", "ロボット", "リアクション", "ネットミーム", "文字入り"],
        stamps: vec![
            stamp(
                "nice-work",
                "やりますねぇ！",
                "👍",
                &["やりますねぇ", "さすが", "ほめる"],
                include_bytes!("assets/kuchiguse-bot/nice-work.webp"),
            ),
            stamp(
                "looks-good",
                "いいゾ〜これ",
                "👌",
                &["いいゾ", "いいね", "賛成"],
                include_bytes!("assets/kuchiguse-bot/looks-good.webp"),
            ),
            stamp(
                "agreed",
                "おっ、そうだな",
                "🙂",
                &["そうだな", "同意", "うなずく"],
                include_bytes!("assets/kuchiguse-bot/agreed.webp"),
            ),
            stamp(
                "i-see",
                "あっ…（察し）",
                "👀",
                &["察し", "察した", "なるほど"],
                include_bytes!("assets/kuchiguse-bot/i-see.webp"),
            ),
            stamp(
                "what",
                "ファッ！？",
                "😲",
                &["ファッ", "驚き", "びっくり"],
                include_bytes!("assets/kuchiguse-bot/what.webp"),
            ),
            stamp(
                "oh-well",
                "しょうがないね",
                "🤷",
                &["しょうがない", "まあいいか", "仕方ない"],
                include_bytes!("assets/kuchiguse-bot/oh-well.webp"),
            ),
            stamp(
                "confused",
                "これもうわかんねぇな",
                "❓",
                &["わかんねぇ", "疑問", "混乱"],
                include_bytes!("assets/kuchiguse-bot/confused.webp"),
            ),
            stamp(
                "thanks",
                "ありがとナス！",
                "🍆",
                &["ありがとナス", "ありがとう", "感謝"],
                include_bytes!("assets/kuchiguse-bot/thanks.webp"),
            ),
        ],
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::*;

    #[test]
    fn captions_validate_and_render_as_distinct_stickers() {
        let pack = kuchiguse_bot_pack();
        assert_eq!(pack.stamps.len(), 8);
        assert_eq!(crate::validate::pack_name(pack.name).unwrap(), pack.name);
        assert_eq!(crate::validate::description(pack.description).unwrap(), pack.description);
        assert_eq!(crate::validate::tags(pack.tags).unwrap(), pack.tags);
        let mut keys = HashSet::new();
        let mut renders = HashSet::new();
        for stamp in pack.stamps {
            assert!(keys.insert(stamp.key));
            assert_eq!(
                crate::validate::stamp_text(stamp.name, stamp.emoji, stamp.keywords).unwrap().keywords,
                stamp.keywords
            );
            let Art::Raster(bytes) = stamp.art else { panic!("{} is a picture", stamp.key) };
            let source = image::load_from_memory(bytes).unwrap().into_rgba8();
            assert_eq!(source.dimensions(), (512, 512), "{}", stamp.key);
            for size in [48, 160, 512] {
                let pixels = stamp.render(size as u32);
                let alpha = |x, y| pixels[((y * size + x) * 4 + 3) as usize];
                for i in 0..size {
                    assert_eq!(
                        [alpha(i, 0), alpha(i, size - 1), alpha(0, i), alpha(size - 1, i)],
                        [0; 4],
                        "{}",
                        stamp.key
                    );
                }
                assert!(pixels.as_chunks::<4>().0.iter().any(|pixel| pixel[3] == 255), "{}", stamp.key);
                if size == 48 {
                    assert!(renders.insert(pixels), "duplicate rendering for {}", stamp.key);
                }
            }
        }
    }
}
