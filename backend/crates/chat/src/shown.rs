//! Who somebody is to the others in a conversation: their account, or, in an
//! anonymous group, their persona there. [`Chat::shown`] is the one place that
//! decides it, by the conversation's kind; whatever leaves the domain about a
//! person (answers, events, notifications, cursors) names them through it.
//!
//! - A [`Shown`] never falls back to the account in an anonymous group: who
//!   has no persona there is nobody ([`nobody`]).
//! - The other way round, [`Chat::account_of`] reads the ID a request names.
//!   In an anonymous group an account's ID is as unknown as a made-up one.
//! - A persona is one row per member and group. Its ID, name and look are drawn
//!   at random: nothing about them follows from the account. It is kept when
//!   the member leaves.
//! - What names a persona holds its ID only. How it looks, and who is told, is
//!   [`crate::looks`].
use std::collections::{HashMap, HashSet};

use rand::RngExt as _;
use rand::seq::IndexedRandom as _;
use sqlx::{PgExecutor, Postgres, Transaction};
use tokuly_core::{emoji, outbound::NotificationRequest, prelude::*};
use tokuly_identity::users;
use tokuly_proto::{
    chat::{self as pb, person::Who},
    common::UserSummary,
};
use unicode_normalization::UnicodeNormalization as _;

use crate::{
    Chat,
    access::{self, Access, conversation_not_found},
    model::{ConversationRow, kind},
    notices::name_of,
};

/// Longest name of a persona, in characters.
pub const MAX_NAME_CHARS: usize = 20;
/// Colours a persona can have; the clients hold the palette.
const COLORS: i16 = 12;
/// Names drawn before a number is added to one.
const DRAWS: usize = 8;

const TRAITS: &[&str] = &[
    "ねむたい",
    "のんびり",
    "ごきげんな",
    "はらぺこ",
    "きまぐれな",
    "まじめな",
    "てれやの",
    "ふわふわ",
    "ぽかぽか",
    "きらきら",
    "わくわく",
    "のんきな",
    "すばやい",
    "ものしり",
    "ひかえめな",
    "げんきな",
    "おしゃべりな",
    "しずかな",
    "ゆうかんな",
    "やさしい",
    "あわてんぼうの",
    "くいしんぼうの",
    "はやおきの",
    "よふかしの",
    "うたう",
    "おどる",
    "たびする",
    "ひるねの",
    "まんまる",
    "つやつや",
    "しましまの",
    "ちいさな",
];

const CREATURES: &[(&str, &str)] = &[
    ("ペンギン", "🐧"),
    ("カワウソ", "🦦"),
    ("ハリネズミ", "🦔"),
    ("パンダ", "🐼"),
    ("コアラ", "🐨"),
    ("キツネ", "🦊"),
    ("アライグマ", "🦝"),
    ("ウサギ", "🐰"),
    ("ハムスター", "🐹"),
    ("カエル", "🐸"),
    ("フクロウ", "🦉"),
    ("ヒヨコ", "🐤"),
    ("アヒル", "🦆"),
    ("フラミンゴ", "🦩"),
    ("クジラ", "🐳"),
    ("イルカ", "🐬"),
    ("アザラシ", "🦭"),
    ("タコ", "🐙"),
    ("カニ", "🦀"),
    ("カメ", "🐢"),
    ("カメレオン", "🦎"),
    ("キョウリュウ", "🦕"),
    ("ナマケモノ", "🦥"),
    ("リス", "🐿️"),
    ("シロクマ", "🐻‍❄️"),
    ("ライオン", "🦁"),
    ("トラ", "🐯"),
    ("ヒツジ", "🐑"),
    ("ラマ", "🦙"),
    ("ゾウ", "🐘"),
    ("キリン", "🦒"),
    ("ミツバチ", "🐝"),
];

/// What is refused in an anonymous group: it would show who somebody is (a
/// call, a live photo of where they are), or give an answer that differs with
/// the account behind a persona.
pub(crate) fn not_in_anonymous_group() -> AppError {
    AppError::precondition("NOT_IN_ANONYMOUS_GROUP", "this is not available in an anonymous group")
}

pub(crate) fn ensure_not_anonymous(conv: &ConversationRow) -> AppResult<()> {
    if conv.is_anonymous() { Err(not_in_anonymous_group()) } else { Ok(()) }
}

pub(crate) fn ensure_anonymous(conv: &ConversationRow) -> AppResult<()> {
    ensure!(conv.is_anonymous(), precondition, "NOT_ANONYMOUS_GROUP", "only an anonymous group has this");
    Ok(())
}

/// Somebody with an account, as a member of a conversation.
pub(crate) fn account(summary: UserSummary) -> pb::Person {
    pb::Person { who: Some(Who::Account(Box::new(summary))), ..Default::default() }
}

fn persona(id: Uuid) -> pb::Person {
    pb::Person { who: Some(Who::PersonaId(id.to_string())), ..Default::default() }
}

/// How people are shown in the conversations they were looked up for.
#[derive(Debug, Clone, Default)]
pub(crate) struct Shown {
    anonymous: HashSet<Uuid>,
    /// The ID and the name of each persona, by its conversation and account.
    personas: HashMap<(Uuid, Uuid), (Uuid, String)>,
    accounts: HashMap<Uuid, UserSummary>,
}

impl Shown {
    /// Who `account` is to the others in the conversation. In an anonymous
    /// group somebody without a persona is nobody.
    pub fn person(&self, conversation_id: Uuid, account_id: Uuid) -> pb::Person {
        if self.anonymous.contains(&conversation_id) {
            self.personas.get(&(conversation_id, account_id)).map(|(id, _)| persona(*id)).unwrap_or_default()
        } else {
            account(users::pick(&self.accounts, account_id))
        }
    }

    /// The ID they go by there; empty for nobody.
    pub fn id(&self, conversation_id: Uuid, account: Uuid) -> String {
        if self.anonymous.contains(&conversation_id) {
            self.personas.get(&(conversation_id, account)).map(|(id, _)| id.to_string()).unwrap_or_default()
        } else {
            account.to_string()
        }
    }

    /// The name they go by there, as a notification says it.
    pub fn name(&self, conversation_id: Uuid, account: Uuid) -> String {
        if self.anonymous.contains(&conversation_id) {
            // An erased account's persona has no name left.
            let name = self.personas.get(&(conversation_id, account)).map(|(_, name)| name.clone()).unwrap_or_default();
            name_of(&UserSummary { deleted: name.is_empty(), display_name: name, ..Default::default() })
        } else {
            name_of(&users::pick(&self.accounts, account))
        }
    }

    /// Whose permissions one copy for several `members` is made by. In an
    /// anonymous group nobody's, as for a copy that goes to anybody: what is
    /// missing from it would tell the others something about who is there.
    pub fn copy_for<'a>(&self, conversation_id: Uuid, members: &'a [Uuid]) -> &'a [Uuid] {
        if members.len() > 1 && self.anonymous.contains(&conversation_id) { &[] } else { members }
    }
}

#[derive(sqlx::FromRow)]
struct PersonaRow {
    conversation_id: Uuid,
    user_id: Option<Uuid>,
    id: Option<Uuid>,
    name: Option<String>,
}

/// The personas of `accounts` in those of `conversations` that are anonymous
/// groups.
async fn personas<'e, E: PgExecutor<'e>>(
    executor: E,
    conversations: &[Uuid],
    accounts: &[Uuid],
) -> AppResult<(HashSet<Uuid>, HashMap<(Uuid, Uuid), (Uuid, String)>)> {
    let rows: Vec<PersonaRow> = sqlx::query_as(
        "SELECT c.id AS conversation_id, p.user_id, p.id, p.name
         FROM chat_conversations c
         LEFT JOIN chat_personas p ON p.conversation_id = c.id AND p.user_id = ANY($2)
         WHERE c.id = ANY($1) AND c.kind = $3",
    )
    .bind(conversations)
    .bind(accounts)
    .bind(kind::ANONYMOUS)
    .fetch_all(executor)
    .await?;
    let anonymous = rows.iter().map(|row| row.conversation_id).collect();
    let personas = rows
        .into_iter()
        .filter_map(|row| Some(((row.conversation_id, row.user_id?), (row.id?, row.name.unwrap_or_default()))))
        .collect();
    Ok((anonymous, personas))
}

/// Who caused a notification, as its recipient may know it: in an anonymous
/// group nobody's account, which the text does not name either. A block or a
/// mute of that account changes nothing then.
pub(crate) fn caused_by(request: NotificationRequest, conv: &ConversationRow, account: Uuid) -> NotificationRequest {
    if conv.is_anonymous() { request.unnamed_actor(account) } else { request.actor(account) }
}

impl Chat {
    /// How the people are shown in the conversations named beside them.
    pub(crate) async fn shown(&self, people: HashSet<(Uuid, Uuid)>) -> AppResult<Shown> {
        if people.is_empty() {
            return Ok(Shown::default());
        }
        let distinct = |ids: HashSet<Uuid>| ids.into_iter().collect::<Vec<_>>();
        let conversations = distinct(people.iter().map(|(conversation, _)| *conversation).collect());
        let accounts = distinct(people.iter().map(|(_, account)| *account).collect());
        let (anonymous, personas) = personas(&self.core.db, &conversations, &accounts).await?;
        let named =
            distinct(people.iter().filter(|(of, _)| !anonymous.contains(of)).map(|(_, account)| *account).collect());
        let accounts = tokuly_identity::summaries(&self.core, &named).await?;
        Ok(Shown { anonymous, personas, accounts })
    }

    /// [`Self::shown`] for people of one conversation.
    pub(crate) async fn shown_in(&self, conversation_id: Uuid, accounts: &[Uuid]) -> AppResult<Shown> {
        self.shown(accounts.iter().map(|account| (conversation_id, *account)).collect()).await
    }

    /// The name one person goes by in a conversation, as a notification says it.
    pub(crate) async fn shown_name(&self, conversation_id: Uuid, account: Uuid) -> AppResult<String> {
        Ok(self.shown_in(conversation_id, &[account]).await?.name(conversation_id, account))
    }

    /// Whom a request means by `id` in a conversation. An unknown persona is
    /// the nil account, which is a member of nothing: whoever asks is refused
    /// as for any stranger, after the checks of what they may do.
    pub(crate) async fn account_of(&self, conv: &ConversationRow, id: Uuid) -> AppResult<Uuid> {
        if !conv.is_anonymous() {
            return Ok(id);
        }
        let account: Option<Uuid> =
            sqlx::query_scalar("SELECT user_id FROM chat_personas WHERE conversation_id = $1 AND id = $2")
                .bind(conv.id)
                .bind(id)
                .fetch_optional(&self.core.db)
                .await?;
        Ok(account.unwrap_or(Uuid::nil()))
    }

    /// The current members of an anonymous group whose name stands behind an
    /// `@` in `text`, each with the name as written there. The longest name
    /// that fits is meant: Japanese puts no space after one.
    pub(crate) async fn mentioned_personas(
        &self,
        conversation_id: Uuid,
        text: &str,
        max: usize,
    ) -> AppResult<Vec<(Uuid, String)>> {
        let starts: Vec<Vec<(String, String)>> = names_after_at(text, max);
        let keys: Vec<&str> = starts.iter().flatten().map(|(key, _)| key.as_str()).collect();
        if keys.is_empty() {
            return Ok(Vec::new());
        }
        let known: HashMap<String, Uuid> = sqlx::query_as::<_, (String, Uuid)>(
            "SELECT p.name_key, p.user_id FROM chat_personas p
             JOIN chat_members m ON m.conversation_id = p.conversation_id AND m.user_id = p.user_id
             WHERE p.conversation_id = $1 AND p.name_key = ANY($2)",
        )
        .bind(conversation_id)
        .bind(&keys)
        .fetch_all(&self.core.db)
        .await?
        .into_iter()
        .collect();
        let mut found: Vec<(Uuid, String)> = Vec::new();
        for candidates in &starts {
            let longest = candidates.iter().rev().find_map(|(key, written)| Some((*known.get(key)?, written)));
            if let Some((account, written)) = longest
                && !found.iter().any(|(_, known)| known == written)
            {
                found.push((account, written.clone()));
            }
        }
        Ok(found)
    }

    /// Changes who the caller is in an anonymous group; `None` keeps a part.
    pub(crate) async fn update_persona(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        name: Option<&str>,
        look: Option<&str>,
        color: Option<i32>,
    ) -> AppResult<Access> {
        let access = self.access(user_id, conversation_id).await?;
        ensure_anonymous(&access.conv)?;
        let name = name.map(validate_name).transpose()?;
        if let Some(look) = look {
            ensure!(emoji::is_emoji(look), invalid, "EMOJI_INVALID", "a persona looks like exactly one emoji");
        }
        self.core
            .cache
            .rate_limit(&format!("chat-persona:{user_id}"), 30, std::time::Duration::from_secs(3600))
            .await?;
        let changed = sqlx::query(
            "UPDATE chat_personas SET name = COALESCE($3, name), name_key = COALESCE($4, name_key),
                    emoji = COALESCE($5, emoji), color = COALESCE($6, color), version = version + 1
             WHERE conversation_id = $1 AND user_id = $2",
        )
        .bind(conversation_id)
        .bind(user_id)
        .bind(&name)
        .bind(name.as_deref().map(key_of))
        .bind(look)
        .bind(color.and_then(|color| i16::try_from(color).ok()))
        .execute(&self.core.db)
        .await;
        match changed {
            Err(sqlx::Error::Database(e)) if e.is_unique_violation() => {
                return Err(AppError::already_exists("PERSONA_NAME_TAKEN", "somebody here has or had this name"));
            }
            changed => ensure_one(changed?.rows_affected())?,
        }
        self.push_persona_changed(conversation_id, user_id).await;
        self.push_conversation_to(conversation_id, user_id).await;
        self.access(user_id, conversation_id).await
    }
}

fn ensure_one(rows: u64) -> AppResult<()> {
    if rows == 1 { Ok(()) } else { Err(conversation_not_found()) }
}

/// The name somebody goes by in a conversation, read through an open
/// transaction (which must not wait for a second connection).
pub(crate) async fn name_in_tx(
    tx: &mut Transaction<'_, Postgres>,
    conv: &ConversationRow,
    account: Uuid,
) -> AppResult<String> {
    if !conv.is_anonymous() {
        return Ok(name_of(&access::summary_in_tx(tx, account).await?));
    }
    let (anonymous, personas) = personas(&mut **tx, &[conv.id], &[account]).await?;
    Ok(Shown { anonymous, personas, ..Default::default() }.name(conv.id, account))
}

/// Makes `account` a persona in the anonymous group `conversation_id`, whose
/// row is locked, unless they were one before. The name is drawn until it is
/// free there; a group that used most of them up gets numbers.
pub(crate) async fn ensure_persona_tx(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    account: Uuid,
) -> AppResult<()> {
    for draw in 0.. {
        let (name, look, color) = drawn(draw >= DRAWS);
        // Either unique index: they have one already, or the name is somebody's.
        let settled: bool = sqlx::query_scalar(
            "WITH made AS (
                 INSERT INTO chat_personas (conversation_id, user_id, name, name_key, emoji, color)
                 VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING RETURNING 1)
             SELECT EXISTS (SELECT 1 FROM made)
                 OR EXISTS (SELECT 1 FROM chat_personas WHERE conversation_id = $1 AND user_id = $2)",
        )
        .bind(conversation_id)
        .bind(account)
        .bind(&name)
        .bind(key_of(&name))
        .bind(look)
        .bind(color)
        .fetch_one(&mut **tx)
        .await?;
        if settled {
            return Ok(());
        }
    }
    unreachable!("the draws go on until one is free")
}

/// Takes what an erased account chose off its personas.
pub(crate) async fn erase_personas(core: &Core, account: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE chat_personas SET name = '', name_key = id::text, emoji = '', version = version + 1 WHERE user_id = $1",
    )
    .bind(account)
    .execute(&core.db)
    .await?;
    Ok(())
}

/// A name, its emoji and a colour, all at random.
fn drawn(numbered: bool) -> (String, &'static str, i16) {
    let mut rng = rand::rng();
    let (creature, look) = CREATURES.choose(&mut rng).copied().unwrap_or(("ペンギン", "🐧"));
    let mut name = format!("{}{creature}", TRAITS.choose(&mut rng).copied().unwrap_or_default());
    if numbered {
        name.push_str(&rng.random_range(2..10_000).to_string());
    }
    (name, look, rng.random_range(0..COLORS))
}

/// How names are compared: what looks alike is the same name.
fn key_of(name: &str) -> String {
    name.nfkc().collect::<String>().to_lowercase()
}

fn is_name_char(c: char) -> bool {
    !(c.is_whitespace() || c.is_control() || c == '@' || c == '＠' || is_invisible(c))
}

/// Characters that show nothing: two names that differ in them read the same.
fn is_invisible(c: char) -> bool {
    matches!(c, '\u{ad}' | '\u{34f}' | '\u{61c}' | '\u{115f}' | '\u{1160}' | '\u{17b4}' | '\u{17b5}' | '\u{180b}'..='\u{180f}'
        | '\u{200b}'..='\u{200f}' | '\u{202a}'..='\u{202e}' | '\u{2060}'..='\u{206f}' | '\u{3164}' | '\u{feff}' | '\u{ffa0}')
}

fn validate_name(input: &str) -> AppResult<String> {
    let name = input.trim();
    // `@all` is everyone.
    let good =
        (1..=MAX_NAME_CHARS).contains(&name.chars().count()) && name.chars().all(is_name_char) && key_of(name) != "all";
    ensure!(
        good,
        invalid,
        "PERSONA_NAME_INVALID",
        "a persona's name is 1-{MAX_NAME_CHARS} characters without spaces or @"
    );
    Ok(name.to_owned())
}

/// For each `@` of a text that can start a mention, at most `max` of them,
/// every beginning of what follows that could be a name, shortest first: the
/// name's key and the words as written.
fn names_after_at(text: &str, max: usize) -> Vec<Vec<(String, String)>> {
    let mut starts = Vec::new();
    for (index, at) in text.char_indices().filter(|(_, c)| *c == '@') {
        if starts.len() >= max {
            break;
        }
        // An address (`mail@example.com`) mentions nobody.
        let in_address = text[..index].chars().next_back().is_some_and(|c| c.is_ascii_alphanumeric());
        if in_address {
            continue;
        }
        let rest = &text[index + at.len_utf8()..];
        let candidates: Vec<(String, String)> = rest
            .char_indices()
            .take(MAX_NAME_CHARS)
            .take_while(|(_, c)| is_name_char(*c))
            .map(|(offset, c)| &rest[..offset + c.len_utf8()])
            .map(|written| (key_of(written), written.to_owned()))
            .collect();
        if !candidates.is_empty() {
            starts.push(candidates);
        }
    }
    starts
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn drawn_names_are_names_and_their_looks_emoji() {
        for name in
            TRAITS.iter().flat_map(|of| CREATURES.iter().map(move |(creature, _)| format!("{of}{creature}9999")))
        {
            assert_eq!(validate_name(&name).unwrap(), name);
        }
        assert!(CREATURES.iter().all(|(_, look)| emoji::is_emoji(look)));
    }

    #[test]
    fn names_that_read_the_same_are_the_same() {
        assert_eq!(key_of("ＡＢＣ"), key_of("abc"));
        for bad in ["", "  ", "a b", "a@b", "ＡＬＬ", "all", "a\u{200b}b", "ぺ\nん", &"あ".repeat(21)] {
            assert_eq!(validate_name(bad).unwrap_err().reason, "PERSONA_NAME_INVALID", "{bad:?}");
        }
        assert_eq!(validate_name(" しろくま ").unwrap(), "しろくま");
    }

    #[test]
    fn a_name_may_run_into_the_next_word() {
        let found = names_after_at("mail@example.com @ねこさん、やあ", 50);
        assert_eq!(found.len(), 1);
        assert!(found[0].iter().any(|(_, written)| written == "ねこ"));
        assert!(names_after_at("@ @", 50).is_empty());
    }

    #[test]
    fn nobody_in_an_anonymous_group_falls_back_to_the_account() {
        let (group, account) = (new_id(), new_id());
        let account_there = UserSummary { id: account.to_string(), handle: "taro".into(), ..Default::default() };
        let shown = Shown {
            anonymous: HashSet::from([group]),
            accounts: HashMap::from([(account, account_there)]),
            ..Default::default()
        };
        assert!(shown.id(group, account).is_empty());
        assert_eq!(shown.person(group, account), pb::Person::default());
        assert_eq!(shown.name(group, account), "退会したユーザー");
        let elsewhere = shown.person(new_id(), account);
        assert!(matches!(elsewhere.who, Some(Who::Account(there)) if there.handle == "taro"));
    }
}
