//! What the members of a conversation ask of Tokuly Bot there: one text per
//! conversation (`chat_bot_instructions`) that every member sees and may
//! change, and that goes along with each question the bot answers there.
//!
//! It is people's text like the messages, and is treated like them:
//!
//! - The model gets it inside `<chat_instructions>` as wishes about how to
//!   answer ([`super::bot`]). Nothing on the server reads it: which tools
//!   a run has is decided from the asker's own switches and from where the
//!   question was asked ([`super::tools`]), before this text is looked at.
//! - It goes to an AI service only with the yes of everyone who wrote it, the
//!   asker aside ([`Chat::ai_message_use_allowed`]). Whoever changes it adds to
//!   what is there, so all since it was last empty count. In a group it can
//!   only be written by somebody who said yes: otherwise it would silently do
//!   nothing when the others ask.
//!
//! A change adds a line to the conversation, so nobody's bot changes its ways
//! unnoticed. The line does not repeat the text.
use std::time::Duration;

use sqlx::PgConnection;
use tokuly_core::{prelude::*, subject::ChatInstructions, time::opt_ts};
use tokuly_proto::chat as pb;

use crate::{
    Chat,
    access::{self, Access, conversation_not_found},
    content,
    model::SystemPayload,
    send::Draft,
};

/// Longest text, in characters.
pub(crate) const MAX_CHARS: usize = 1000;
/// Changes one person may make per hour: each adds a line.
const CHANGES_PER_HOUR: u32 = 30;

#[derive(Debug, Clone, Default, sqlx::FromRow)]
pub(crate) struct Instructions {
    pub text: String,
    /// Everyone who wrote it.
    pub author_ids: Vec<Uuid>,
    /// 0: never written.
    pub revision: i64,
    pub updated_by: Option<Uuid>,
    pub updated_at: Option<Time>,
}

const COLUMNS: &str = "text, author_ids, revision, updated_by, updated_at";

fn not_here() -> AppError {
    AppError::precondition("BOT_NOT_IN_CONVERSATION", "Tokuly Bot is not in this conversation")
}

fn changed() -> AppError {
    AppError::precondition("BOT_INSTRUCTIONS_CHANGED", "somebody changed the instructions meanwhile; read them again")
}

impl Chat {
    /// The instructions of a conversation, for [`Chat::answer_as_bot`]: who asks was checked there.
    pub(crate) async fn bot_instructions_in(&self, conversation_id: Uuid) -> AppResult<Instructions> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLUMNS} FROM chat_bot_instructions WHERE conversation_id = $1"
        )))
        .bind(conversation_id)
        .fetch_optional(&self.core.db)
        .await?
        .unwrap_or_default())
    }

    /// The conversation, when `user_id` is a member who may see and change the bot's instructions there.
    async fn bot_instructions_access(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<Access> {
        let access = self.access(user_id, conversation_id).await?;
        access::ensure_not_secret(&access.conv)?;
        self.ensure_accepted(&access)?;
        let there = match self.bot_if_there().await? {
            Some(bot) => access::find_member(&self.core, conversation_id, bot).await?.is_some(),
            None => false,
        };
        if there { Ok(access) } else { Err(not_here()) }
    }

    pub(crate) async fn bot_instructions(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<Instructions> {
        self.bot_instructions_access(user_id, conversation_id).await?;
        self.bot_instructions_in(conversation_id).await
    }

    /// Writes the instructions anew over the text of `revision`; an empty text takes them away.
    pub(crate) async fn set_bot_instructions(
        &self,
        user_id: Uuid,
        conversation_id: Uuid,
        text: &str,
        revision: i64,
    ) -> AppResult<Instructions> {
        let access = self.bot_instructions_access(user_id, conversation_id).await?;
        self.ensure_writable(&access).await?;
        let text = content::normalize_text(text)?;
        ensure!(
            text.chars().count() <= MAX_CHARS,
            invalid,
            "BOT_INSTRUCTIONS_TOO_LONG",
            "at most {MAX_CHARS} characters"
        );
        ensure!(
            text.is_empty() || !access.conv.is_group() || self.ai_message_use_answer(user_id).await? == Some(true),
            precondition,
            "BOT_INSTRUCTIONS_NEED_CONSENT",
            "in a group, what you write for the bot needs your yes to AI services reading it"
        );
        self.core
            .cache
            .rate_limit(&format!("chat-bot-instructions:{user_id}"), CHANGES_PER_HOUR, Duration::from_secs(3600))
            .await?;
        let bot = self.bot_id().await?;
        let mut tx = self.core.db.begin().await?;
        // The lock every change of the conversation takes: two people writing at once are put in order.
        let mut conv = access::lock_conversation(&mut tx, conversation_id).await?;
        access::member_in_tx(&mut tx, conversation_id, user_id).await?.ok_or_else(conversation_not_found)?;
        if access::member_in_tx(&mut tx, conversation_id, bot).await?.is_none() {
            return Err(not_here());
        }
        let now: Instructions = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {COLUMNS} FROM chat_bot_instructions WHERE conversation_id = $1"
        )))
        .bind(conversation_id)
        .fetch_optional(&mut *tx)
        .await?
        .unwrap_or_default();
        if now.text == text {
            return Ok(now);
        }
        if now.revision != revision {
            return Err(changed());
        }
        let mut authors = if text.is_empty() { Vec::new() } else { now.author_ids };
        if !text.is_empty() && !authors.contains(&user_id) {
            authors.push(user_id);
        }
        let saved: Instructions = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO chat_bot_instructions (conversation_id, text, author_ids, revision, updated_by)
             VALUES ($1, $2, $3, 1, $4)
             ON CONFLICT (conversation_id) DO UPDATE SET text = EXCLUDED.text, author_ids = EXCLUDED.author_ids,
                revision = chat_bot_instructions.revision + 1, updated_by = EXCLUDED.updated_by, updated_at = now()
             RETURNING {COLUMNS}"
        )))
        .bind(conversation_id)
        .bind(&text)
        .bind(&authors)
        .bind(user_id)
        .fetch_one(&mut *tx)
        .await?;
        let line = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_BOT_INSTRUCTIONS_CHANGED, Some(user_id));
        let posted = self.post(&mut tx, &mut conv, Draft::system(line)).await?;
        tx.commit().await?;
        self.push_conversation_shared(conversation_id).await;
        self.announce(&posted).await;
        Ok(saved)
    }

    pub(crate) async fn show_instructions(&self, instructions: Instructions) -> AppResult<pb::BotInstructions> {
        let by: Vec<Uuid> = instructions.updated_by.into_iter().collect();
        let mut people = tokuly_identity::summaries(&self.core, &by).await?;
        Ok(pb::BotInstructions {
            text: instructions.text,
            revision: instructions.revision,
            updated_by: instructions.updated_by.and_then(|id| people.remove(&id)).filter(|user| !user.deleted).into(),
            updated_at: opt_ts(instructions.updated_at),
            ..Default::default()
        })
    }
}

/// The instructions of the chat a message is in, for a report about the message. They are not
/// reported by themselves: whoever reports what the bot said, or any message there, sends them
/// along, and learns nothing about them.
pub(crate) async fn with_report(conn: &mut PgConnection, message_id: Uuid) -> AppResult<Option<ChatInstructions>> {
    let found: Option<(String, Vec<Uuid>, Option<Uuid>, Time)> = sqlx::query_as(
        "SELECT i.text, i.author_ids, i.updated_by, i.updated_at
         FROM chat_messages x JOIN chat_bot_instructions i ON i.conversation_id = x.conversation_id
         WHERE x.id = $1 AND i.text <> ''",
    )
    .bind(message_id)
    .fetch_optional(conn)
    .await?;
    Ok(found.map(|(text, author_ids, changed_by, changed_at)| ChatInstructions {
        text,
        author_ids,
        changed_by,
        changed_at,
    }))
}

/// An erased account's words go: the texts it had a part in are emptied, since nobody can tell its part from the
/// others'. The revision goes on, so that nobody saves over the empty text without having seen it.
pub(crate) async fn forget_author(core: &Core, user_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE chat_bot_instructions
         SET text = '', author_ids = '{}', revision = revision + 1, updated_at = now(),
             updated_by = NULLIF(updated_by, $1)
         WHERE author_ids @> ARRAY[$1]",
    )
    .bind(user_id)
    .execute(&core.db)
    .await?;
    sqlx::query("UPDATE chat_bot_instructions SET updated_by = NULL WHERE updated_by = $1")
        .bind(user_id)
        .execute(&core.db)
        .await?;
    Ok(())
}
