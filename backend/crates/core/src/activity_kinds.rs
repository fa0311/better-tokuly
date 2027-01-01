//! The kinds of the activity log, each declared with the words it is shown by.
//!
//! [`ActivityEntry::new`](crate::outbound::ActivityEntry::new) takes an
//! [`ActivityKind`] and nothing else, so a domain that records something new
//! declares it here, and a declaration without its words does not compile.
//!
//! In the database and in events a kind is its dotted name: rows and events
//! also hold kinds that are not recorded any more, or not known here yet. What
//! they are called is [`label`], which never answers with the name itself.
use crate::outbound::Localized;

/// A kind or a family of kinds, and what it is called in Japanese and English.
type Words = (&'static str, &'static str, &'static str);

macro_rules! kinds {
    ($(
        $family:literal $family_ja:literal $family_en:literal {
            $($(#[$doc:meta])* $name:ident = $kind:literal $ja:literal $en:literal,)*
        }
    )*) => {
        /// Something a user did, as their log names it.
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum ActivityKind { $($($(#[$doc])* $name,)*)* }

        impl ActivityKind {
            pub const ALL: &[Self] = &[$($(Self::$name,)*)*];

            /// The dotted name it is stored and sent by.
            pub const fn as_str(self) -> &'static str {
                match self { $($(Self::$name => $kind,)*)* }
            }
        }

        const WORDS: &[Words] = &[$(($family, $family_ja, $family_en), $(($kind, $ja, $en),)*)*];
    };
}

// The families without a kind name what the log may still hold of earlier versions.
kinds! {
    "account" "アカウント" "Account" {
        AccountJoined = "account.joined" "Tokulyに参加" "Joined Tokuly",
    }
    "social" "ともだち" "Friends" {
        /// Recorded for each of the two people.
        Bumped = "social.bumped" "バンプ" "Bumps",
        /// Recorded for each of the two people.
        FriendAdded = "social.friend_added" "ともだち追加" "New friends",
    }
    "geo" "マップ" "Map" {
        NewRegion = "geo.new_region" "新しい地域" "New regions",
        CheckedIn = "geo.visit" "訪れた場所" "Visits",
        TripEnded = "geo.trip" "おでかけ" "Trips",
    }
    "geo.region" "地域" "Regions" {}
    "geo.new_place" "新しい場所" "New places" {}
    "geo.place" "場所" "Places" {}
    "geo.gathering" "集合" "Gatherings" {}
    "place" "場所" "Places" {}
    "note" "ノート" "Notes" {
        NotePosted = "note.posted" "ノート" "Notes",
        NoteReplied = "note.replied" "ノート" "Notes",
    }
    "story" "記憶" "Stories" {
        StoryPosted = "story.posted" "記憶" "Stories",
    }
    "moment" "いまの瞬間" "Moments" {}
    "vlog" "2秒Vlog" "2-second vlogs" {}
    "drop" "ドロップ" "Drops" {}
    "video" "動画" "Videos" {
        VideoPublished = "video.published" "動画" "Videos",
    }
    "short" "ショート" "Shorts" {
        ShortPublished = "short.published" "ショート" "Shorts",
    }
    "live" "ライブ配信" "Live streams" {
        LiveStarted = "live.started" "ライブ配信" "Live streams",
    }
    "party" "ウォッチパーティー" "Watch parties" {}
    "clip" "クリップ" "Clips" {}
    "playlist" "再生リスト" "Playlists" {}
    "channel" "チャンネル" "Channels" {}
    "stamp" "スタンプ" "Stamps" {
        StampPackPublished = "stamp.pack.published" "スタンプパック公開" "Stamp packs published",
    }
    "emoji" "絵文字" "Emoji" {
        EmojiAdded = "emoji.added" "追加された絵文字" "Emoji added",
    }
    "community" "コミュニティ" "Communities" {
        CommunityCreated = "community.created" "つくったコミュニティ" "Communities created",
        CommunityJoined = "community.joined" "参加したコミュニティ" "Communities joined",
        CommunityEventAttended = "community.event_attended" "参加したイベント" "Events attended",
    }
    "plans" "予定" "Plans" {
        PlanCreated = "plans.created" "つくった予定" "Plans made",
        PlanAttended = "plans.attended" "あそんだ予定" "Plans attended",
    }
    "ask" "質問箱" "Question box" {
        QuestionAnswered = "ask.answered" "質問への回答" "Answers",
    }
    "spaces" "ルーム" "Rooms" {
        RoomStarted = "spaces.started" "ルーム" "Rooms",
    }
    "school" "スクール" "School" {
        Studied = "school.studied" "勉強" "Study",
    }
    "quest" "クエスト" "Quests" {
        BadgeEarned = "quest.badge" "バッジ" "Badges",
        LevelReached = "quest.level_up" "レベルアップ" "Level-ups",
    }
    "chat" "チャット" "Chat" {}
    "wallet" "コイン" "Coins" {}
}

/// Whether `kind` is `prefix` or below it: whole segments, so `social` holds
/// `social.bumped`, and `soc` holds nothing.
pub fn matches(kind: &str, prefix: &str) -> bool {
    kind == prefix || (kind.len() > prefix.len() && kind.starts_with(prefix) && kind.as_bytes()[prefix.len()] == b'.')
}

/// What a kind or a family is called: by its own words, else those of the
/// closest family it belongs to, else as something else that happened.
pub fn label(kind: &str) -> Localized {
    WORDS
        .iter()
        .filter(|(prefix, _, _)| matches(kind, prefix))
        .max_by_key(|(prefix, _, _)| prefix.len())
        .map_or_else(|| Localized::new("そのほか", "Other"), |(_, ja, en)| Localized::new(*ja, *en))
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use super::*;

    /// The words stand in the declaration, so what is left to check is that
    /// they are words: not empty, and not the name of the kind once more.
    #[test]
    fn every_kind_is_called_by_words_of_its_own() {
        for kind in ActivityKind::ALL.iter().map(|kind| kind.as_str()) {
            assert!(WORDS.iter().any(|(named, _, _)| *named == kind), "{kind} has its own words");
            let label = label(kind);
            for words in [&label.ja, &label.en] {
                assert!(!words.trim().is_empty() && !words.contains(['.', '_']), "{kind} is called {words:?}");
            }
            assert!(!label.ja.is_ascii(), "{kind} is called {:?} in Japanese", label.ja);
        }
    }

    #[test]
    fn no_name_is_declared_twice_and_every_kind_stands_in_its_family() {
        let mut seen = HashSet::new();
        for (name, _, _) in WORDS {
            assert!(seen.insert(name), "{name} is declared twice");
        }
        for kind in ActivityKind::ALL.iter().map(|kind| kind.as_str()) {
            let family = kind.split('.').next().unwrap();
            assert!(seen.contains(&family), "{kind} has a family");
        }
    }

    #[test]
    fn a_label_falls_back_from_the_kind_to_its_family_and_never_to_the_name() {
        assert_eq!(label("social.bumped").ja, "バンプ");
        assert_eq!(label("social.poked").en, "Friends");
        assert_eq!(label("stamp.pack.published").en, "Stamp packs published");
        assert_eq!(label("stamp.sent").ja, "スタンプ");
        assert_eq!((label("mystery.thing").ja.as_str(), label("mystery.thing").en.as_str()), ("そのほか", "Other"));
    }

    #[test]
    fn prefixes_match_whole_segments_only() {
        assert!(matches("social.bumped", "social"));
        assert!(matches("social.bumped", "social.bumped"));
        assert!(matches("stamp.pack.published", "stamp.pack"));
        assert!(!matches("social.bumped", "soc"));
        assert!(!matches("social", "social.bumped"));
        assert!(!matches("socialite.joined", "social"));
    }
}
