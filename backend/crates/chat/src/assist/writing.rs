//! An answer of Tokuly Bot while the AI service writes it.
//!
//! It is one message from its first words on: posted once, with its ID and
//! its place, and growing. While it is written its `answer_state` is WRITING
//! and its text so far stands in `chat_bot_replies.written`, which every read
//! of the message shows ([`crate::model::MSG`]): whoever missed every push
//! sees it whole from a read alone. The members are pushed all of the text so
//! far with its revision ([`pb::AnswerGrew`]), every [`EVERY`] at most, so a
//! push that got lost is made up for by the next and one that comes late is
//! told by its number.
//!
//! It ends once ([`Chat::end_answer`]), whoever is first: the writer when it
//! is whole or the service failed, whoever asked when they stop it, the writer
//! again when it may not answer any more (the gates of [`super::bot`] are
//! asked again every [`LOOK_AGAIN`]), or job `chat.bot_answers` when the
//! writer is gone. The text moves into the message there, and only there are
//! the members notified, with what it says then.
use std::{pin::pin, time::Duration};

use sqlx::{Postgres, Transaction};
use tokio::{
    sync::watch,
    time::{Instant, MissedTickBehavior},
};
use tokuly_core::prelude::*;
use tokuly_proto::chat as pb;

use super::{
    agent::BotRun,
    bot::{Fixed, MAX_ANSWER_CHARS},
    consent::Origin,
    sight::Prompt,
    tools::BotTools,
};
use crate::{
    Chat,
    access::{self, Access, Audience},
    content,
    model::{MSG, MessageRow, answer, msg, request},
    send::{Draft, Recipient, request_message_notifications},
};

/// How often the text is stored and pushed while it grows: often enough to read along with, and a
/// handful of pushes for a usual answer instead of one for every token.
pub(super) const EVERY: Duration = Duration::from_millis(400);
/// How often the writer says it is there, asks whether it may go on, and (before the first words)
/// that the bot is typing: clients take that back after six seconds.
pub(super) const LOOK_AGAIN: Duration = Duration::from_secs(2);
/// An answer whose writer was not there for this long is ended by the job.
const GONE_AFTER_SECONDS: f64 = 15.0;
/// What an answer still gets to end by itself when the process stops: less than the jobs are given.
const CLOSING: Duration = Duration::from_secs(3);

/// A question on its way to the AI service: everything was asked that lets it go there.
pub(crate) struct Asked {
    pub run: BotRun,
    pub system: String,
    pub prompt: Prompt,
    pub tools: BotTools,
    /// Whose words are in `prompt`.
    pub read: Origin,
    /// Messages were left out of it; told to the asker only.
    pub left_out: bool,
}

/// The answer as the members have it.
struct Shown {
    id: Uuid,
    seq: i64,
    text: String,
}

struct Writer<'a> {
    chat: &'a Chat,
    bot: Uuid,
    asker: Uuid,
    question: &'a MessageRow,
    asked: &'a Asked,
    shown: Option<Shown>,
    /// How many lookups the stored provenance has.
    lookups: usize,
    looked: Instant,
    wrote: Instant,
}

/// How the writing came to an end.
enum End {
    /// The run is over.
    Run(AppResult<()>),
    /// Somebody else ended the answer, or the bot may not go on.
    Elsewhere,
}

/// What an answer says of what the model wrote.
pub(super) fn answer_text(said: &str) -> String {
    let cut: String = said.trim_start().chars().take(MAX_ANSWER_CHARS).collect();
    // Never too long: it was just cut to less.
    content::normalize_text(&cut).unwrap_or_default()
}

/// The text of an answer being written goes with the message (in the transaction that takes it away).
pub(crate) async fn forget(tx: &mut Transaction<'_, Postgres>, answer_id: Uuid) -> AppResult<()> {
    sqlx::query("UPDATE chat_bot_replies SET writing = false, written = '' WHERE reply_message_id = $1")
        .bind(answer_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// Those of `messages` that are being written end where they are, their text in the message: they
/// disappeared, and can be reported a little longer.
pub(crate) async fn end_disappeared(tx: &mut Transaction<'_, Postgres>, messages: &[Uuid]) -> AppResult<()> {
    sqlx::query(
        "WITH ended AS (
             UPDATE chat_bot_replies SET writing = false, written = '' WHERE reply_message_id = ANY($1) AND writing
             RETURNING reply_message_id AS id, old.written
         )
         UPDATE chat_messages x SET text = ended.written, answer_state = $2 FROM ended WHERE x.id = ended.id",
    )
    .bind(messages)
    .bind(answer::STOPPED)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

impl Writer<'_> {
    /// Brings the members up to `text`. False when nothing more may be written.
    async fn keep_up(&mut self, text: String) -> AppResult<bool> {
        if self.looked.elapsed() >= LOOK_AGAIN {
            self.looked = Instant::now();
            if !self.chat.may_still_answer(self.bot, self.asker, self.question.id).await? {
                return Ok(false);
            }
            if self.shown.is_none() {
                self.chat.push_bot_typing(self.bot, self.question.conversation_id, true).await;
            }
        }
        match &self.shown {
            None if text.is_empty() => Ok(true),
            None => self.begin(text).await,
            Some(shown) if shown.text == text && self.wrote.elapsed() < LOOK_AGAIN => Ok(true),
            Some(_) => self.write(text).await,
        }
    }

    /// Posts the answer with its first words. Nobody is notified yet.
    async fn begin(&mut self, text: String) -> AppResult<bool> {
        let chat = self.chat;
        if !chat.may_still_answer(self.bot, self.asker, self.question.id).await? {
            return Ok(false);
        }
        self.keep_origin().await?;
        let draft = Draft { being_written: true, ..answer_draft(self.bot, self.question, String::new()) };
        let mut tx = chat.core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, self.question.conversation_id).await?;
        let mut posted = chat.post(&mut tx, &mut conv, draft).await?;
        sqlx::query(
            "UPDATE chat_bot_replies SET reply_message_id = $2, writing = true, written = $3, revision = 1, written_at = now()
             WHERE message_id = $1",
        )
        .bind(self.question.id)
        .bind(posted.row.id)
        .bind(&text)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        // The row was read before its text was there.
        posted.row.text.clone_from(&text);
        posted.row.answer_revision = 1;
        self.shown = Some(Shown { id: posted.row.id, seq: posted.row.seq, text });
        self.wrote = Instant::now();
        chat.announce(&posted).await;
        chat.push_bot_typing(self.bot, self.question.conversation_id, false).await;
        Ok(true)
    }

    /// Stores the text so far and pushes it. False when the answer ended meanwhile.
    async fn write(&mut self, text: String) -> AppResult<bool> {
        if self.asked.tools.lookups() != self.lookups {
            self.keep_origin().await?;
        }
        let revision: Option<i32> = sqlx::query_scalar(
            "UPDATE chat_bot_replies SET revision = revision + (written <> $2)::int, written = $2, written_at = now()
             WHERE message_id = $1 AND writing RETURNING revision",
        )
        .bind(self.question.id)
        .bind(&text)
        .fetch_optional(&self.chat.core.db)
        .await?;
        let (Some(revision), Some(shown)) = (revision, &mut self.shown) else { return Ok(false) };
        self.wrote = Instant::now();
        if shown.text != text {
            shown.text.clone_from(&text);
            let grew = pb::AnswerGrew {
                conversation_id: self.question.conversation_id.to_string(),
                message_id: shown.id.to_string(),
                text,
                revision,
                ..Default::default()
            };
            self.chat.push_answer_grew(self.question.conversation_id, shown.seq, grew).await;
        }
        Ok(true)
    }

    /// Stores what the answer may repeat, before anybody can read it there.
    async fn keep_origin(&mut self) -> AppResult<()> {
        self.lookups = self.asked.tools.lookups();
        // The latest lookups come first (`Chat::ai_message_use_allowed`).
        let mut origin = self.asked.tools.origin();
        origin.add(self.asked.read.clone());
        self.chat.keep_answer_origin(self.question.id, &origin, self.asked.left_out).await
    }

    /// The run is over: what is left of the answer.
    async fn finish(&mut self, answered: AppResult<()>, text: String) -> AppResult<()> {
        let chat = self.chat;
        let refused = answered.as_ref().is_err_and(|e| e.reason == "AI_REFUSED");
        // What a model wrote before it declined is not an answer: none of it stays.
        if refused || text.is_empty() {
            let fixed = if refused { Fixed::Refused } else { Fixed::Unavailable };
            return match &self.shown {
                Some(shown) => {
                    let text = chat.fixed_text(fixed, self.asker).await?;
                    chat.end_answer(shown.id, None, Some(&text), None).await.map(drop)
                }
                None if chat.may_still_answer(self.bot, self.asker, self.question.id).await? => {
                    chat.post_fixed_answer(self.bot, self.asker, self.question, fixed).await
                }
                None => Ok(()),
            };
        }
        if self.shown.is_none() {
            if answered.is_ok() {
                if !chat.may_still_answer(self.bot, self.asker, self.question.id).await? {
                    return Ok(());
                }
                self.keep_origin().await?;
                return chat.post_as_bot(self.bot, self.question, &text).await;
            }
            if !self.begin(text.clone()).await? {
                return Ok(());
            }
        }
        let Some(id) = self.shown.as_ref().map(|shown| shown.id) else { return Ok(()) };
        if self.asked.tools.lookups() != self.lookups {
            self.keep_origin().await?;
        }
        let state = answered.is_err().then_some(answer::INTERRUPTED);
        chat.end_answer(id, state, Some(&text), None).await.map(drop)
    }
}

/// The bot's answer to `question` as a message. Mentions the model writes notify nobody.
pub(crate) fn answer_draft(bot: Uuid, question: &MessageRow, text: String) -> Draft {
    Draft {
        client_id: Some(format!("bot-reply:{}", question.id)),
        // No link preview: the server would fetch whatever address the answer holds, and an
        // answer can be steered by text the asker did not write (a plan's title). A URL built
        // from the asker's plans would reach its host without anyone opening it.
        link_url: None,
        text,
        reply_to: Some((question.id, question.sender_id)),
        ..Draft::from_user(msg::TEXT, bot)
    }
}

impl Chat {
    /// Has the AI service answer `question` and shows the answer as it is written (see the module).
    pub(crate) async fn write_answer(
        &self,
        bot: Uuid,
        asker: Uuid,
        question: &MessageRow,
        asked: &Asked,
    ) -> AppResult<()> {
        let now = Instant::now();
        let mut writer =
            Writer { chat: self, bot, asker, question, asked, shown: None, lookups: 0, looked: now, wrote: now };
        let (said, heard) = watch::channel(String::new());
        self.push_bot_typing(bot, question.conversation_id, true).await;
        let end = {
            let mut run = pin!(asked.run.answer(&asked.system, &asked.prompt, &asked.tools, &said));
            let mut closing = pin!(async {
                self.core.shutdown.cancelled().await;
                tokio::time::sleep(CLOSING).await;
            });
            let mut tick = tokio::time::interval(EVERY);
            tick.set_missed_tick_behavior(MissedTickBehavior::Delay);
            loop {
                tokio::select! {
                    answered = &mut run => break End::Run(answered),
                    () = &mut closing => break End::Run(Err(super::ai_unavailable())),
                    _ = tick.tick() => {
                        let text = answer_text(&heard.borrow());
                        match writer.keep_up(text).await {
                            Ok(true) => {}
                            Ok(false) => break End::Elsewhere,
                            // The next one brings all of it again.
                            Err(e) => tracing::warn!(question = %question.id, error = %e, "storing a part of the bot's answer failed"),
                        }
                    }
                }
            }
        };
        let ended = match end {
            End::Run(answered) => {
                let text = answer_text(&heard.borrow());
                writer.finish(answered, text).await
            }
            // Does nothing where it was ended already.
            End::Elsewhere => match &writer.shown {
                Some(shown) => self.end_answer(shown.id, Some(answer::STOPPED), None, None).await.map(drop),
                None => Ok(()),
            },
        };
        if writer.shown.is_none() {
            self.push_bot_typing(bot, question.conversation_id, false).await;
        }
        ended
    }

    pub(crate) async fn push_bot_typing(&self, bot: Uuid, conversation_id: Uuid, typing: bool) {
        let event = pb::TypingChanged {
            conversation_id: conversation_id.to_string(),
            user_id: bot.to_string(),
            typing,
            ..Default::default()
        };
        self.push_members(conversation_id, Audience::Accepted, event).await;
    }

    /// Ends an answer that is being written, in `state` (`None`: whole), with `text` or as it stands.
    /// Only the first to end it does; `None` for the others, and when the message is gone. The members
    /// are notified as of a message that arrives now, without `known_to`, who ended it.
    pub(crate) async fn end_answer(
        &self,
        answer_id: Uuid,
        state: Option<i16>,
        text: Option<&str>,
        known_to: Option<Uuid>,
    ) -> AppResult<Option<MessageRow>> {
        let core = &self.core;
        let Some(before) = access::find_message(core, answer_id).await? else { return Ok(None) };
        let (Some(bot), Some(conv)) =
            (before.sender_id, access::find_conversation(core, before.conversation_id).await?)
        else {
            return Ok(None);
        };
        let context = self.notify_context(&conv, bot, false).await?;

        let mut tx = core.db.begin().await?;
        let conv = access::lock_conversation(&mut tx, conv.id).await?;
        // Its row orders this and the writer's last words (`Writer::write`).
        let written: Option<String> = sqlx::query_scalar(
            "SELECT written FROM chat_bot_replies WHERE reply_message_id = $1 AND writing FOR UPDATE",
        )
        .bind(answer_id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(written) = written else { return Ok(None) };
        forget(&mut tx, answer_id).await?;
        let row: Option<MessageRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE chat_messages x SET text = $2, answer_state = $3 WHERE x.id = $1 AND x.deleted_at IS NULL RETURNING {MSG}"
        )))
        .bind(answer_id)
        .bind(text.unwrap_or(&written))
        .bind(state)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(row) = row else {
            tx.commit().await?;
            return Ok(None);
        };
        if !row.is_expired() {
            let recipients: Vec<Recipient> = sqlx::query_as(
                "SELECT user_id, request_state, muted, muted_until FROM chat_members
                 WHERE conversation_id = $1 AND user_id <> $2 AND user_id IS DISTINCT FROM $3
                   AND request_state <> $4 AND history_from_seq < $5
                 ORDER BY user_id",
            )
            .bind(row.conversation_id)
            .bind(bot)
            .bind(known_to)
            .bind(request::DECLINED)
            .bind(row.seq)
            .fetch_all(&mut *tx)
            .await?;
            request_message_notifications(core, &mut tx, &context, &conv, &row, bot, &recipients, &[], false).await?;
        }
        tx.commit().await?;
        self.push_message_updated(&row, pb::MessageUpdateReason::MESSAGE_UPDATE_REASON_ANSWERED).await;
        Ok(Some(row))
    }

    /// Whoever asked ends the answer. One that ended before stays as it is.
    pub(crate) async fn stop_bot_answer(&self, user_id: Uuid, answer_id: Uuid) -> AppResult<(Access, MessageRow)> {
        let (access, row) = self.message_access(user_id, answer_id).await?;
        let asker: Option<Uuid> = sqlx::query_scalar(
            "SELECT x.sender_id FROM chat_bot_replies r JOIN chat_live_messages x ON x.id = r.message_id
             WHERE r.reply_message_id = $1",
        )
        .bind(answer_id)
        .fetch_optional(&self.core.db)
        .await?
        .flatten();
        ensure!(asker == Some(user_id), denied, "NOT_ALLOWED", "only whoever asked can stop an answer of the bot");
        if self.end_answer(answer_id, Some(answer::STOPPED), None, Some(user_id)).await?.is_some() {
            return self.message_access(user_id, answer_id).await;
        }
        // It ended between the two reads, or long before.
        if row.is_being_written() { self.message_access(user_id, answer_id).await } else { Ok((access, row)) }
    }

    /// Job `chat.bot_answers`: ends the answers whose writer is gone (its process was killed). Nobody
    /// asks the AI service again: the message was claimed. Returns how many.
    pub async fn end_abandoned_answers(&self) -> AppResult<usize> {
        let abandoned: Vec<Uuid> = sqlx::query_scalar(
            "SELECT reply_message_id FROM chat_bot_replies
             WHERE writing AND reply_message_id IS NOT NULL AND written_at < now() - make_interval(secs => $1)",
        )
        .bind(GONE_AFTER_SECONDS)
        .fetch_all(&self.core.db)
        .await?;
        let mut ended = 0;
        for answer_id in abandoned {
            match self.end_answer(answer_id, Some(answer::INTERRUPTED), None, None).await {
                Ok(row) => ended += usize::from(row.is_some()),
                Err(e) => tracing::warn!(%answer_id, error = %e, "ending an abandoned answer of the bot failed"),
            }
        }
        Ok(ended)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_answer_is_trimmed_and_never_longer_than_a_message() {
        assert_eq!(answer_text("\n\n やっほー\r\n"), "やっほー");
        assert_eq!(answer_text(" \n"), "");
        assert_eq!(answer_text(&"あ".repeat(MAX_ANSWER_CHARS + 5)).chars().count(), MAX_ANSWER_CHARS);
    }
}
