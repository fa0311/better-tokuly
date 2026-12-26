//! What Tokuly Bot answers to a note that asks it.
//!
//! The answer is no note of the bot's: it is a part of the note, as its poll
//! is. So exactly the people who see the note see it, whatever becomes of its
//! audience, and it goes with the note: deleted, taken down, erased or left
//! out. It has no likes and no replies of its own, and nothing else is made of
//! it: the search, the hashtags, the activity log and other servers have the
//! note without it.
//!
//! Whether a note asks is decided as it is posted ([`AskedBot`], which the chat
//! domain answers through a bridge), so the note is born with the place of its
//! answer. Of a note that is not answered nothing says so: that would tell
//! everybody about its author's settings. `notes.note.asked` tells the chat
//! domain, whose job reads the question ([`Notes::question_of`]) and hands the
//! answer back ([`Notes::keep_answer`]).
use std::collections::HashMap;

use async_trait::async_trait;
use sqlx::PgConnection;
use tokuly_core::{events, prelude::*};
use tokuly_proto::{
    common::UserSummary,
    media::AssetKind,
    notes::{NoteAnswerFailure, NoteAnswerState, NoteBotAnswer, notes_event::Event as Push},
};

use crate::{
    Notes,
    events::{NOTE_ASKED, NoteAsked},
    model::{NOTE_COLUMNS, NoteRow, note_topic},
    posting::Mentioned,
    visibility::{PUBLIC, Viewer},
};

/// Notes above the question that are looked through for the bot, the nearest first.
const ABOVE: i32 = 10;
/// An answer nobody gave within this time comes no more: longer than the AI service is waited for, with every try.
const GIVEN_UP_AFTER_SECONDS: f64 = 600.0;

/// Says whether a note asks Tokuly Bot.
#[async_trait]
pub trait AskedBot: Send + Sync {
    /// The bot, when it is among `mentioned` and `author` is somebody it answers now. Asked about the author and
    /// the server alone.
    async fn asked_by(&self, author: Uuid, mentioned: &[Uuid]) -> AppResult<Option<Uuid>>;
}

/// Where no bot is connected.
pub(crate) struct NoBot;

#[async_trait]
impl AskedBot for NoBot {
    async fn asked_by(&self, _: Uuid, _: &[Uuid]) -> AppResult<Option<Uuid>> {
        Ok(None)
    }
}

/// A question, for the bot to answer.
#[derive(Debug, Clone)]
pub struct Question {
    pub author_id: Uuid,
    pub text: String,
    /// The uploads of its pictures.
    pub pictures: Vec<Uuid>,
    pub videos: usize,
    /// The notes it answers that everybody who sees it sees too, the start of the conversation first.
    pub above: Vec<Above>,
    /// There are others, which not everybody who sees the question sees.
    pub left_out: bool,
}

/// A note above a question.
#[derive(Debug, Clone)]
pub struct Above {
    pub id: Uuid,
    pub author_id: Uuid,
    pub text: String,
    pub pictured: bool,
    /// What the bot answered to it, and to which version of its words.
    pub answer: Option<(i32, String)>,
}

/// How a question ended.
#[derive(Debug, Clone)]
pub enum Outcome {
    /// `left_out`: notes above it were not read for this.
    Answered {
        text: String,
        left_out: bool,
    },
    Failed(NoteAnswerFailure),
}

/// The answer of a note as it is stored.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct AnswerRow {
    note_id: Uuid,
    pub bot_id: Uuid,
    version: i32,
    state: i16,
    text: String,
    left_out: bool,
    failure: Option<i16>,
}

impl AnswerRow {
    /// `to_author`: with what is told to whoever asked alone.
    pub(crate) fn shown(&self, bot: UserSummary, to_author: bool) -> NoteBotAnswer {
        NoteBotAnswer {
            state: i32::from(self.state).into(),
            bot: bot.into(),
            text: self.text.clone(),
            notes_left_out: to_author && self.left_out,
            failure: self.failure.filter(|_| to_author).map(i32::from).unwrap_or_default().into(),
            ..Default::default()
        }
    }
}

fn stored(state: NoteAnswerState) -> i16 {
    state as i16
}

/// The note asks `bot`: its answer has its place from now on (in the transaction that writes the note's words).
pub(crate) async fn ask(conn: &mut PgConnection, note: &NoteRow, bot: Uuid) -> AppResult<()> {
    sqlx::query("INSERT INTO note_answers (note_id, bot_id, version) VALUES ($1, $2, $3)")
        .bind(note.id)
        .bind(bot)
        .bind(note.edit_count)
        .execute(&mut *conn)
        .await?;
    let asked = NoteAsked { note_id: note.id, author_id: note.author_id, version: note.edit_count };
    events::emit(&mut *conn, NOTE_ASKED, Key::of("note", note.id), Some(note.author_id), &asked).await
}

/// The words that were answered are no longer the note's.
pub(crate) async fn forget(conn: &mut PgConnection, note_id: Uuid) -> AppResult<()> {
    sqlx::query("DELETE FROM note_answers WHERE note_id = $1").bind(note_id).execute(conn).await?;
    Ok(())
}

/// Whether everybody who sees `question` sees `above` too: everyone does, or it is by the same author for the same
/// people. `answered_sees`: whoever the question answers, who sees it besides its audience, sees `above`.
fn as_wide(above: &NoteRow, question: &NoteRow, answered_sees: bool) -> bool {
    // Marked for adults only, a note is seen by fewer.
    if above.adults_only && !question.adults_only {
        return false;
    }
    if above.visibility == PUBLIC && above.is_listed() {
        return true;
    }
    above.author_id == question.author_id
        && above.visibility == question.visibility
        && above.circle_id == question.circle_id
        && question.direct_user_ids.iter().all(|person| above.direct_user_ids.contains(person))
        && !question.is_listed()
        && answered_sees
}

impl Notes {
    /// The bot a note of `author` asks that names `mentioned`.
    pub(crate) async fn asked_bot(&self, author: Uuid, mentioned: &[Mentioned]) -> AppResult<Option<Uuid>> {
        if mentioned.is_empty() {
            return Ok(None);
        }
        let mentioned: Vec<Uuid> = mentioned.iter().map(|person| person.user_id).collect();
        self.bot().asked_by(author, &mentioned).await
    }

    /// The answers to `note_ids`, by note.
    pub(crate) async fn answers_to(&self, note_ids: &[Uuid]) -> AppResult<HashMap<Uuid, AnswerRow>> {
        if note_ids.is_empty() {
            return Ok(HashMap::new());
        }
        let rows: Vec<AnswerRow> = sqlx::query_as(
            "SELECT note_id, bot_id, version, state, text, left_out, failure FROM note_answers WHERE note_id = ANY($1)",
        )
        .bind(note_ids)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows.into_iter().map(|row| (row.note_id, row)).collect())
    }

    /// What the bot said under a note, for a report of it.
    pub(crate) async fn answer_words(&self, note_id: Uuid) -> AppResult<String> {
        let answer = self.answers_to(&[note_id]).await?.remove(&note_id).filter(|answer| !answer.text.is_empty());
        Ok(answer.map(|answer| format!("\n🤖 Tokuly Bot: {}", answer.text)).unwrap_or_default())
    }

    /// The question a note asks with the words it has at `version`, while it waits for its answer; `None` once it
    /// is gone, says something else or was answered.
    pub async fn question_of(&self, note_id: Uuid, version: i32) -> AppResult<Option<Question>> {
        let core = &self.core;
        let sql = format!(
            "SELECT {NOTE_COLUMNS} FROM notes n JOIN note_answers a ON a.note_id = n.id
             WHERE n.id = $1 AND a.version = $2 AND a.state = $3"
        );
        let asked: Option<NoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql))
            .bind(note_id)
            .bind(version)
            .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_ASKED))
            .fetch_optional(&core.db)
            .await?;
        let Some(note) = asked else { return Ok(None) };
        let above = match note.reply_to_id {
            Some(parent) => {
                let author = Viewer::load(core, Some(note.author_id)).await?;
                self.above(&author, parent, ABOVE).await?
            }
            None => Vec::new(),
        };
        let answered = match note.reply_to_author_id.filter(|person| *person != note.author_id) {
            Some(person) if !above.is_empty() => {
                let person = Viewer::load(core, Some(person)).await?;
                let ids: Vec<Uuid> = above.iter().map(|note| note.id).collect();
                Some(self.visible_notes(&person, &ids).await?)
            }
            _ => None,
        };
        let there = above.len();
        // Locked a moment ago, which this domain's copy does not say yet.
        let locked =
            Viewer::anonymous().newly_locked(core, above.iter().map(|note| (note.author_id, note.listed))).await?;
        let above: Vec<NoteRow> = above
            .into_iter()
            .filter(|one| !(one.listed && locked.contains(&one.author_id)))
            .filter(|one| as_wide(one, &note, answered.as_ref().is_none_or(|seen| seen.contains_key(&one.id))))
            .collect();
        let mut answers = self.answers_to(&above.iter().map(|note| note.id).collect::<Vec<_>>()).await?;
        let (pictures, videos) = shown_in(&note);
        Ok(Some(Question {
            author_id: note.author_id,
            text: note.text,
            pictures,
            videos,
            left_out: above.len() < there,
            above: above
                .into_iter()
                .map(|note| Above {
                    id: note.id,
                    author_id: note.author_id,
                    pictured: !shown_in(&note).0.is_empty(),
                    answer: answers
                        .remove(&note.id)
                        .filter(|answer| !answer.text.is_empty())
                        .map(|answer| (answer.version, answer.text)),
                    text: note.text,
                })
                .collect(),
        }))
    }

    /// Keeps how the question a note asked at `version` ended, once, and has whoever is looking at it read it
    /// again. False when it does not wait for that any more.
    pub async fn keep_answer(&self, note_id: Uuid, version: i32, outcome: Outcome) -> AppResult<bool> {
        let (state, text, left_out, failure) = match outcome {
            Outcome::Answered { text, left_out } => (NoteAnswerState::NOTE_ANSWER_STATE_ANSWERED, text, left_out, None),
            Outcome::Failed(why) => (NoteAnswerState::NOTE_ANSWER_STATE_FAILED, String::new(), false, Some(why as i16)),
        };
        let kept = sqlx::query(
            "UPDATE note_answers SET state = $3, text = $4, left_out = $5, failure = $6, answered_at = now()
             WHERE note_id = $1 AND version = $2 AND state = $7",
        )
        .bind(note_id)
        .bind(version)
        .bind(stored(state))
        .bind(text)
        .bind(left_out)
        .bind(failure)
        .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_ASKED))
        .execute(&self.core.db)
        .await?
        .rows_affected()
            == 1;
        if kept {
            self.answer_changed(note_id).await;
        }
        Ok(kept)
    }

    async fn answer_changed(&self, note_id: Uuid) {
        self.push_topic(&note_topic(note_id), Push::BotAnswerChangedId(note_id.to_string())).await;
    }

    /// Ends the questions nobody answered in time (whoever was at it is gone), so that no note goes on saying that
    /// its answer is on its way. Returns how many.
    pub async fn close_answers(&self) -> AppResult<usize> {
        let closed: Vec<Uuid> = sqlx::query_scalar(
            "UPDATE note_answers SET state = $1, failure = $2, answered_at = now()
             WHERE state = $3 AND asked_at < now() - make_interval(secs => $4) RETURNING note_id",
        )
        .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_FAILED))
        .bind(NoteAnswerFailure::NOTE_ANSWER_FAILURE_UNAVAILABLE as i16)
        .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_ASKED))
        .bind(GIVEN_UP_AFTER_SECONDS)
        .fetch_all(&self.core.db)
        .await?;
        for note_id in &closed {
            self.answer_changed(*note_id).await;
        }
        Ok(closed.len())
    }
}

/// The pictures of a note, and how many videos it has.
fn shown_in(note: &NoteRow) -> (Vec<Uuid>, usize) {
    let attachments = note.attachments();
    let is_video = |kind: &buffa::EnumValue<AssetKind>| kind.as_known() == Some(AssetKind::ASSET_KIND_VIDEO);
    let videos = attachments.iter().filter(|one| is_video(&one.kind)).count();
    let pictures = attachments
        .iter()
        .filter(|one| !is_video(&one.kind))
        .filter_map(|one| Uuid::parse_str(&one.asset_id).ok())
        .collect();
    (pictures, videos)
}
