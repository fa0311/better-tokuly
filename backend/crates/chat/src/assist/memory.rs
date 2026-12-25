//! What Tokuly Bot remembers about a person: short notes (`chat_bot_memories`) that it takes while it
//! answers them, with their leave (`BotTool::BOT_TOOL_MEMORY`, off until they turn it on), and that
//! they read, write, change and delete in the AI settings.
//!
//! - **A note of the bot is the person's own words**: `remember` takes a part of one message they wrote to it,
//!   word for word, and nothing else. So whatever the model makes of a lookup, of a forwarded message or of
//!   what somebody else wrote, it cannot keep it. Nor a note that mentions an account or names a friend, or one from a
//!   message that is to disappear.
//! - **What somebody else made changes nothing**: a question that is a forward, or shows a picture of somebody else, is
//!   answered with the notes at hand and without the tools, since words on a picture could ask for them.
//! - **It goes with its message**: taken back, or edited so that the words are gone, the message takes the note
//!   along. A note the person wrote or changed belongs to no message.
//! - **It is used for nobody else, and in the person's direct conversation with the bot only**
//!   ([`super::bot`]): everyone in a group reads the answer there.
//! - Switched off, notes are neither used nor written, and stay in the list until they are deleted.
//!
//! The text is sealed at rest ([`tokuly_core::keys::Keys::seal`]). It leaves the server only
//! towards the AI service the person agreed to and in the export of their data; no staff API reads it. Nothing here logs it.
use std::{
    sync::{
        Arc,
        atomic::{AtomicU32, Ordering},
    },
    time::Duration,
};

use futures::future::BoxFuture;
use rig_core::{
    message::ToolName,
    schemars::JsonSchema,
    tool::{DynamicTool, ToolErrorKind, ToolExecutionError, ToolOutput, args_schema, decode_args},
};
use serde::{Deserialize, de::DeserializeOwned};
use sqlx::{Postgres, Transaction};
use tokuly_core::{prelude::*, text};
use tokuly_proto::chat::{self as pb, BotTool};
use tokuly_social::graph;

use crate::{Chat, content, model::MessageRow};

pub(crate) const MEMORY_SEAL: &str = "chat/bot-memory";
/// Notes one person can have. With [`MAX_CHARS`] all of them are at most as long as six of the messages
/// that go along with a question, so a model with a small context still has room for the conversation.
const MOST: usize = 50;
/// Longest note, in characters: one thing about somebody.
const MAX_CHARS: usize = 120;
/// Notes one answer may take: a run that goes astray pushes out no more than these.
const MOST_PER_ANSWER: u32 = 5;
/// Notes one person may write or change by hand per hour.
const CHANGES_PER_HOUR: u32 = 120;

/// Added to the bot's instructions when the asker lets it remember.
const WITH_MEMORY: &str = "\n\nThe asker lets you remember things about them. The <about_asker> tag holds your notes so far, \
numbered, in the asker's own words: use one when it helps with the question, and do not recite them. ";

/// Added to [`WITH_MEMORY`] when it may change its notes ([`Memory::Kept`]).
const KEEPS: &str = "When the asker asks you \
to remember something about themselves, or tells you something lasting about themselves that will help later (what to call them, \
what they like, cannot eat or are learning), keep it with `remember`: one short part of one of their messages, copied exactly. \
Never keep anything about somebody else, anything passing (where they are, how today went), or a password, an address or a phone \
number. When they say that a note is wrong or ask you to forget it, use `forget` with its number. The app shows them what you \
kept: answer as usual. When a note cannot be kept, say so in a few words; they can write it themselves in the AI settings.";

/// Added to [`WITH_MEMORY`] when it may not ([`Memory::Read`]).
const READS: &str = "This question came with something another person made, so you can neither keep nor delete a note now: \
when the asker wants you to, tell them to ask for it in a message of its own.";

/// Added in the asker's direct conversation when they do not.
const WITHOUT_MEMORY: &str = "\n\nYou remember nothing beyond the messages you are shown. When the asker asks you to remember \
something, tell them that they can let you in the AI settings.";

#[derive(sqlx::FromRow)]
struct MemoryRow {
    id: Uuid,
    text_sealed: Vec<u8>,
    created_at: Time,
    /// The message it was taken from and its conversation, while its writer can open it.
    message_id: Option<Uuid>,
    conversation_id: Option<Uuid>,
}

/// A note, opened.
pub(crate) struct Note {
    id: Uuid,
    text: String,
}

/// What a run may do with the notes about the asker.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Memory {
    /// Nothing: they do not let the bot remember.
    Off,
    /// Use them. The question, or a picture it shows, is somebody else's, who changes no note.
    Read,
    Kept,
}

/// The notes of the asker as a run has them, oldest first, and what it may do to them.
pub(crate) struct Remembering {
    pub notes: Vec<Note>,
    pub tools: Vec<DynamicTool>,
}

/// What `remember` is asked with.
#[derive(Debug, Deserialize, JsonSchema)]
#[schemars(crate = "rig_core::schemars")]
struct Remember {
    /// The asker's own words about themselves: a part of one of their messages, copied exactly, at most 120 characters.
    words: String,
}

/// What `forget` is asked with.
#[derive(Debug, Deserialize, JsonSchema)]
#[schemars(crate = "rig_core::schemars")]
struct Forget {
    /// The number of the note in <about_asker>.
    number: u32,
}

fn off() -> AppError {
    AppError::precondition("BOT_MEMORY_OFF", "you do not let Tokuly Bot remember anything")
}

/// A note as it is kept: one line, not too long, mentioning nobody.
fn checked(text: &str) -> AppResult<String> {
    let text = text::clean(text).split_whitespace().collect::<Vec<_>>().join(" ");
    ensure!(!text.is_empty(), invalid, "BOT_MEMORY_EMPTY", "write something");
    ensure!(text.chars().count() <= MAX_CHARS, invalid, "BOT_MEMORY_TOO_LONG", "at most {MAX_CHARS} characters");
    ensure!(
        content::parse_mentions(&text::fold(&text)).handles.is_empty(),
        invalid,
        "BOT_MEMORY_NAMES_SOMEONE",
        "a note is about the asker only: it cannot mention an account"
    );
    Ok(text)
}

/// The message among `messages` that has `note` in it, word for word (white space, width and case aside).
fn said_in(messages: &[(Uuid, String)], note: &str) -> Option<Uuid> {
    let squeeze = |text: &str| text::fold(text).split_whitespace().collect::<Vec<_>>().join(" ");
    let note = squeeze(note);
    messages.iter().find(|(_, text)| squeeze(text).contains(&note)).map(|(id, _)| *id)
}

/// Whether `text` has one of `names` in it: a whole word of a name, in a script with spaces also as a word of the
/// text. A single letter or kana is no name, a single kanji is.
fn names_one_of(text: &str, names: &[String]) -> bool {
    let text = text::fold(text);
    let words: Vec<&str> = text.split(|c: char| !c.is_alphanumeric()).collect();
    names.iter().map(|name| text::fold(name)).any(|name| {
        name.split(|c: char| !c.is_alphanumeric()).any(|part| {
            if part.is_ascii() {
                part.len() > 1 && words.iter().any(|word| word.trim_matches(|c: char| !c.is_ascii()) == part)
            } else {
                let mut chars = part.chars();
                let kanji = chars.next().is_some_and(|first| ('\u{4E00}'..='\u{9FFF}').contains(&first));
                (kanji || chars.next().is_some()) && text.contains(part)
            }
        })
    })
}

/// The messages of `rows` a note may be taken from: what the asker wrote to the bot themselves, and is there to stay.
pub(crate) fn own_words<'a>(rows: impl IntoIterator<Item = &'a MessageRow>, asker: Uuid) -> Vec<(Uuid, String)> {
    rows.into_iter()
        .filter(|row| row.sender_id == Some(asker) && !row.forwarded && row.expires_at.is_none())
        .map(|row| (row.id, row.text.clone()))
        .collect()
}

/// The notes as the model reads them.
pub(crate) fn about_asker(notes: &[Note]) -> String {
    if notes.is_empty() {
        return String::new();
    }
    let lines: Vec<String> = notes.iter().zip(1..).map(|(note, number)| format!("{number}. {}", note.text)).collect();
    format!("<about_asker>\n{}\n</about_asker>\n\n", lines.join("\n"))
}

/// What the instructions of a run in the asker's direct conversation say of memory.
pub(crate) fn memory_system(memory: Memory) -> String {
    match memory {
        Memory::Off => WITHOUT_MEMORY.to_owned(),
        Memory::Read => format!("{WITH_MEMORY}{READS}"),
        Memory::Kept => format!("{WITH_MEMORY}{KEEPS}"),
    }
}

/// What the model is told of a refusal: why, and of a failure no details.
fn told(error: &AppError) -> ToolExecutionError {
    if matches!(error.code, connectrpc::ErrorCode::InvalidArgument | connectrpc::ErrorCode::FailedPrecondition) {
        return ToolExecutionError::new(ToolErrorKind::InvalidArgs, error.message.clone());
    }
    tracing::warn!(reason = %error.reason, "the bot could not change its memory");
    ToolExecutionError::new(ToolErrorKind::Other, "this did not work right now")
}

fn tool<A, F>(name: &str, description: &str, run: F) -> AppResult<DynamicTool>
where
    A: DeserializeOwned + JsonSchema + Send + 'static,
    F: Fn(A) -> BoxFuture<'static, AppResult<&'static str>> + Send + Sync + 'static,
{
    let name = ToolName::new(name).map_err(|e| AppError::internal(anyhow::anyhow!("{e}")))?;
    Ok(DynamicTool::new(name, description, args_schema::<A>(), move |arguments| {
        // What the arguments hold is not repeated: they may be the asker's words.
        let asked = decode_args::<A>(&arguments)
            .map(&run)
            .map_err(|_| ToolExecutionError::new(ToolErrorKind::InvalidArgs, "the arguments do not fit"));
        Box::pin(async move { asked?.await.map(ToolOutput::text).map_err(|e| told(&e)) })
    }))
}

/// Holds the leave of `user_id` for the rest of the transaction: it is not taken back, and nobody else
/// writes a note of theirs, meanwhile.
async fn lock_leave(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
    let leave: Option<i16> =
        sqlx::query_scalar("SELECT tool FROM chat_bot_tool_consents WHERE user_id = $1 AND tool = $2 FOR UPDATE")
            .bind(user_id)
            .bind(BotTool::BOT_TOOL_MEMORY as i16)
            .fetch_optional(&mut **tx)
            .await?;
    leave.map(drop).ok_or_else(off)
}

/// The notes of a person, opened, for the export of their data.
pub(crate) async fn exported(core: &Core, user_id: Uuid) -> AppResult<Vec<serde_json::Value>> {
    let rows: Vec<(Vec<u8>, Option<Uuid>, Time, Time)> = sqlx::query_as(
        "SELECT text_sealed, source_message_id, created_at, updated_at FROM chat_bot_memories WHERE user_id = $1 ORDER BY id",
    )
    .bind(user_id)
    .fetch_all(&core.db)
    .await?;
    Ok(rows
        .into_iter()
        .map(|(sealed, message_id, created_at, updated_at)| {
            serde_json::json!({
                "text": open(core, &sealed), "message_id": message_id, "created_at": created_at, "updated_at": updated_at,
            })
        })
        .collect())
}

fn open(core: &Core, sealed: &[u8]) -> Option<String> {
    let opened = core.keys.open(MEMORY_SEAL, sealed).and_then(|text| String::from_utf8(text).ok());
    if opened.is_none() {
        tracing::error!("a note of Tokuly Bot could not be opened (was TOKULY_SECRET changed?)");
    }
    opened
}

impl Chat {
    async fn remembers(&self, user_id: Uuid) -> AppResult<bool> {
        Ok(self.bot_tools_allowed(user_id).await?.contains(&BotTool::BOT_TOOL_MEMORY))
    }

    async fn notes_of(&self, user_id: Uuid) -> AppResult<Vec<MemoryRow>> {
        Ok(sqlx::query_as(
            "SELECT n.id, n.text_sealed, n.created_at, x.id AS message_id, x.conversation_id
             FROM chat_bot_memories n
             LEFT JOIN (chat_live_messages x JOIN chat_members m ON m.conversation_id = x.conversation_id)
                    ON x.id = n.source_message_id AND m.user_id = n.user_id AND x.seq > m.history_from_seq
             WHERE n.user_id = $1 ORDER BY n.id DESC",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?)
    }

    fn show_note(&self, row: MemoryRow) -> Option<pb::BotMemory> {
        Some(pb::BotMemory {
            id: row.id.to_string(),
            text: open(&self.core, &row.text_sealed)?,
            created_at: ts(row.created_at),
            conversation_id: row.conversation_id.map(|id| id.to_string()).unwrap_or_default(),
            message_id: row.message_id.map(|id| id.to_string()).unwrap_or_default(),
            ..Default::default()
        })
    }

    /// What answers `asker`'s `question` with memory: `None` when they do not let the bot remember.
    /// `own_words`: the messages a note may be taken from ([`own_words`]), the newest first; `None`: this question
    /// changes no note, so there are no tools.
    pub(crate) async fn remembering(
        &self,
        asker: Uuid,
        question_id: Uuid,
        own_words: Option<Vec<(Uuid, String)>>,
    ) -> AppResult<Option<Remembering>> {
        if !self.remembers(asker).await? {
            return Ok(None);
        }
        let mut notes: Vec<Note> = self
            .notes_of(asker)
            .await?
            .into_iter()
            .filter_map(|row| Some(Note { id: row.id, text: open(&self.core, &row.text_sealed)? }))
            .collect();
        notes.reverse();
        let Some(own_words) = own_words else { return Ok(Some(Remembering { notes, tools: Vec::new() })) };
        let (chat, words, taken) = (self.clone(), Arc::new(own_words), Arc::new(AtomicU32::new(0)));
        let remember = tool("remember", "Keeps a note about the asker.", move |Remember { words: note }| {
            let (chat, words, taken) = (chat.clone(), Arc::clone(&words), Arc::clone(&taken));
            Box::pin(async move {
                if taken.fetch_add(1, Ordering::Relaxed) >= MOST_PER_ANSWER {
                    return Ok("Not kept: that is enough for one answer.");
                }
                chat.remember(asker, question_id, &words, &note).await
            })
        })?;
        let (chat, ids) = (self.clone(), Arc::<[Uuid]>::from(notes.iter().map(|note| note.id).collect::<Vec<_>>()));
        let forget = tool("forget", "Deletes one of the notes about the asker.", move |Forget { number }| {
            let (chat, ids) = (chat.clone(), Arc::clone(&ids));
            Box::pin(async move {
                let id = usize::try_from(number).ok().and_then(|number| ids.get(number.checked_sub(1)?)).copied();
                let id =
                    id.ok_or_else(|| AppError::invalid("BOT_MEMORY_NOT_FOUND", "there is no note of that number"))?;
                chat.forget(asker, question_id, id).await
            })
        })?;
        Ok(Some(Remembering { notes, tools: vec![remember, forget] }))
    }

    /// The bot keeps `note`, which `asker` said in one of `own_words`; what comes of it is told to the model.
    async fn remember(
        &self,
        asker: Uuid,
        question_id: Uuid,
        own_words: &[(Uuid, String)],
        note: &str,
    ) -> AppResult<&'static str> {
        let note = checked(note)?;
        let Some(source) = said_in(own_words, &note) else {
            return Ok(
                "Not kept: copy the words exactly from one message the asker wrote to you, not from one that was \
                       forwarded or disappears.",
            );
        };
        ensure!(
            !names_one_of(&note, &graph::friend_names(&self.core, asker).await?),
            invalid,
            "BOT_MEMORY_NAMES_SOMEONE",
            "this names a friend of the asker: a note is about the asker only"
        );
        let mut tx = self.core.db.begin().await?;
        lock_leave(&mut tx, asker).await?;
        // The lock has an unsending or an edit of it come before, and be seen here, or after, and find the note.
        let there: Option<(Uuid, String)> =
            sqlx::query_as("SELECT id, text FROM chat_live_messages WHERE id = $1 AND deleted_at IS NULL FOR SHARE")
                .bind(source)
                .fetch_optional(&mut *tx)
                .await?;
        if there.is_none_or(|now| said_in(&[now], &note).is_none()) {
            return Ok("Not kept: the asker took these words back.");
        }
        if self.store_note(&mut tx, asker, &note, Some(source)).await?.is_none() {
            return Ok("You have this note already.");
        }
        sqlx::query("UPDATE chat_bot_replies SET remembered = true WHERE message_id = $1")
            .bind(question_id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok("Kept.")
    }

    async fn forget(&self, asker: Uuid, question_id: Uuid, note: Uuid) -> AppResult<&'static str> {
        let mut tx = self.core.db.begin().await?;
        lock_leave(&mut tx, asker).await?;
        let gone = sqlx::query("DELETE FROM chat_bot_memories WHERE id = $1 AND user_id = $2")
            .bind(note)
            .bind(asker)
            .execute(&mut *tx)
            .await?
            .rows_affected();
        sqlx::query("UPDATE chat_bot_replies SET forgot = forgot OR $2 WHERE message_id = $1")
            .bind(question_id)
            .bind(gone > 0)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok("Forgotten.")
    }

    /// Stores a note under the lock of [`lock_leave`]; the oldest ones make room. `None`: it is there already.
    async fn store_note(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        text: &str,
        source: Option<Uuid>,
    ) -> AppResult<Option<MemoryRow>> {
        let there: Vec<(Uuid, Vec<u8>)> =
            sqlx::query_as("SELECT id, text_sealed FROM chat_bot_memories WHERE user_id = $1 ORDER BY id DESC")
                .bind(user_id)
                .fetch_all(&mut **tx)
                .await?;
        let folded = text::fold(text);
        if there.iter().filter_map(|(_, sealed)| open(&self.core, sealed)).any(|known| text::fold(&known) == folded) {
            return Ok(None);
        }
        let too_many: Vec<Uuid> = there.into_iter().skip(MOST - 1).map(|(id, _)| id).collect();
        if !too_many.is_empty() {
            sqlx::query("DELETE FROM chat_bot_memories WHERE id = ANY($1)").bind(&too_many).execute(&mut **tx).await?;
            sqlx::query(
                "INSERT INTO chat_ai_user_settings AS s (user_id, bot_memories_dropped) VALUES ($1, $2)
                 ON CONFLICT (user_id) DO UPDATE SET bot_memories_dropped = s.bot_memories_dropped + $2",
            )
            .bind(user_id)
            .bind(i32::try_from(too_many.len()).unwrap_or(i32::MAX))
            .execute(&mut **tx)
            .await?;
        }
        Ok(Some(
            sqlx::query_as(
                "INSERT INTO chat_bot_memories (user_id, text_sealed, source_message_id) VALUES ($1, $2, $3)
                 RETURNING id, text_sealed, created_at, NULL::uuid AS message_id, NULL::uuid AS conversation_id",
            )
            .bind(user_id)
            .bind(self.core.keys.seal(MEMORY_SEAL, text.as_bytes()))
            .bind(source)
            .fetch_one(&mut **tx)
            .await?,
        ))
    }

    pub(crate) async fn bot_memories(&self, user_id: Uuid) -> AppResult<pb::ListBotMemoriesResponse> {
        let dropped: Option<i32> =
            sqlx::query_scalar("SELECT bot_memories_dropped FROM chat_ai_user_settings WHERE user_id = $1")
                .bind(user_id)
                .fetch_optional(&self.core.db)
                .await?;
        Ok(pb::ListBotMemoriesResponse {
            memories: self.notes_of(user_id).await?.into_iter().filter_map(|row| self.show_note(row)).collect(),
            dropped: dropped.unwrap_or_default(),
            max_notes: MOST as i32,
            ..Default::default()
        })
    }

    async fn limit_note_changes(&self, user_id: Uuid) -> AppResult<()> {
        let key = format!("chat-bot-memory:{user_id}");
        self.core.cache.rate_limit(&key, CHANGES_PER_HOUR, Duration::from_secs(3600)).await
    }

    /// The person writes a note themselves; one with the same words that is there already is answered instead.
    pub(crate) async fn add_note(&self, user_id: Uuid, text: &str) -> AppResult<Option<pb::BotMemory>> {
        let text = checked(text)?;
        ensure!(self.remembers(user_id).await?, precondition, "BOT_MEMORY_OFF", "you do not let Tokuly Bot remember");
        self.limit_note_changes(user_id).await?;
        let mut tx = self.core.db.begin().await?;
        lock_leave(&mut tx, user_id).await?;
        let stored = self.store_note(&mut tx, user_id, &text, None).await?;
        tx.commit().await?;
        if let Some(stored) = stored {
            return Ok(self.show_note(stored));
        }
        let folded = text::fold(&text);
        let notes = self.notes_of(user_id).await?.into_iter().filter_map(|row| self.show_note(row));
        Ok(notes.into_iter().find(|note| text::fold(&note.text) == folded))
    }

    /// The person changes a note, which is then in their words and belongs to no message.
    pub(crate) async fn edit_note(&self, user_id: Uuid, note: Uuid, text: &str) -> AppResult<Option<pb::BotMemory>> {
        let text = checked(text)?;
        self.limit_note_changes(user_id).await?;
        let row: Option<MemoryRow> = sqlx::query_as(
            "UPDATE chat_bot_memories SET text_sealed = $3, source_message_id = NULL, updated_at = now()
             WHERE id = $1 AND user_id = $2
             RETURNING id, text_sealed, created_at, NULL::uuid AS message_id, NULL::uuid AS conversation_id",
        )
        .bind(note)
        .bind(user_id)
        .bind(self.core.keys.seal(MEMORY_SEAL, text.as_bytes()))
        .fetch_optional(&self.core.db)
        .await?;
        let row = row.ok_or_else(|| AppError::not_found("BOT_MEMORY_NOT_FOUND", "this note is gone"))?;
        Ok(self.show_note(row))
    }

    /// Deletes one note of the person, or (`None`) all of them. They see the list then: it no longer says what made room.
    pub(crate) async fn delete_notes(&self, user_id: Uuid, note: Option<Uuid>) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        sqlx::query("DELETE FROM chat_bot_memories WHERE user_id = $1 AND ($2::uuid IS NULL OR id = $2)")
            .bind(user_id)
            .bind(note)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE chat_ai_user_settings SET bot_memories_dropped = 0 WHERE user_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(())
    }
}

/// The notes taken from `message_id` go with it (in the transaction that takes it away).
pub(crate) async fn forget_message(tx: &mut Transaction<'_, Postgres>, message_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM chat_bot_memories WHERE source_message_id = $1")
        .bind(message_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// `message_id` says `text` now: the notes taken from it whose words are gone go (in the transaction that edits it).
pub(crate) async fn message_edited(
    core: &Core,
    tx: &mut Transaction<'_, Postgres>,
    message_id: Uuid,
    text: &str,
) -> AppResult<()> {
    let notes: Vec<(Uuid, Vec<u8>)> =
        sqlx::query_as("SELECT id, text_sealed FROM chat_bot_memories WHERE source_message_id = $1")
            .bind(message_id)
            .fetch_all(&mut **tx)
            .await?;
    let says = [(message_id, text.to_owned())];
    let gone: Vec<Uuid> = notes
        .into_iter()
        .filter(|(_, sealed)| open(core, sealed).is_none_or(|note| said_in(&says, &note).is_none()))
        .map(|(id, _)| id)
        .collect();
    if !gone.is_empty() {
        sqlx::query("DELETE FROM chat_bot_memories WHERE id = ANY($1)").bind(&gone).execute(&mut **tx).await?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_note_is_one_short_line_that_mentions_nobody() {
        let reason = |text: &str| checked(text).map_err(|e| e.reason.to_string());
        assert_eq!(reason(" ナッツは\n 食べられない ").unwrap(), "ナッツは 食べられない");
        assert_eq!(reason("mail me at a@example.com").unwrap(), "mail me at a@example.com");
        assert_eq!(reason(" \n").unwrap_err(), "BOT_MEMORY_EMPTY");
        assert_eq!(reason(&"あ".repeat(MAX_CHARS + 1)).unwrap_err(), "BOT_MEMORY_TOO_LONG");
        for mention in ["@hanako は渋谷", "親友は＠ｈａｎａｋｏ"] {
            assert_eq!(reason(mention).unwrap_err(), "BOT_MEMORY_NAMES_SOMEONE", "{mention}");
        }
    }

    #[test]
    fn only_what_was_said_word_for_word_is_found() {
        let (newer, older) = (Uuid::now_v7(), Uuid::now_v7());
        let said = [(newer, "ＡＩさん、\nはる って呼んで".to_owned()), (older, "わたしベジタリアンなんだ".to_owned())];
        assert_eq!(said_in(&said, "はる って呼んで"), Some(newer));
        assert_eq!(said_in(&said, "わたしべじたりあん"), Some(older));
        assert_eq!(said_in(&said, "ベジタリアンです"), None);
        assert_eq!(said_in(&said, "はる ベジタリアン"), None);
    }

    #[test]
    fn a_friend_is_found_by_any_part_of_a_name() {
        let names = ["山田 はなこ🎸", "Ren", "葵", "ゆ"].map(str::to_owned);
        for text in ["ハナコは渋谷にいる", "山田さんと仲いい", "renと同じ部活", "I like REN.", "葵が好き"]
        {
            assert!(names_one_of(text, &names), "{text}");
        }
        for text in ["ゆっくり話して", "I have two children", "猫が好き", ""] {
            assert!(!names_one_of(text, &names), "{text}");
        }
    }
}
