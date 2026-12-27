//! What Tokuly Bot answers to a note that asks it.
//!
//! The answer is no note of the bot's: it is a part of the note, as its poll
//! is. So exactly the people who see the note see it, and it goes with the
//! note: deleted, taken down, erased or left out. It has no likes and no replies of its own, and nothing else is made of
//! it: the search, the hashtags, the activity log and other servers have the
//! note without it.
//!
//! Whether a note asks is decided as it is posted ([`AskedBot`], which the chat
//! domain answers through a bridge), so the note is born with the place of its
//! answer. Of a note that is not answered nothing says so: that would tell
//! everybody about its author's settings. `notes.note.asked` tells the chat
//! domain, whose job reads the question ([`Notes::question_of`]) and hands the
//! answer back ([`Notes::keep_answer`]).
//!
//! **Nobody reads in an answer what they may not see.** The bot reads of the
//! notes above only what everybody who sees the question sees ([`as_wide`]), and
//! an answer may repeat all of it. So when that is no longer so the answer goes
//! and the note asks anew, each asking with a number of its own:
//!
//! - the note comes to reach somebody it did not reach ([`ask_anew`], from
//!   [`crate::audience`], the one place where that changes);
//! - a note it was read from is gone or for fewer ([`sources_left`]). Only the
//!   author's own that are not everybody's are kept track of (`made_from`): of
//!   those everybody could read, everybody could.
//!
//! The second is what lets an audience grow by itself (another follower, a
//! friend, somebody new in a circle, an account unlocked): such an audience is
//! the list as it is now, for the note as for those it was read from, so whoever
//! comes in sees them all.
//!
//! **Who pays for an asking.** Each is a call of the AI service, and counts for
//! the hourly limit of the note's author when it follows from something they did
//! themselves, to the question or to a note of theirs above it. One that follows
//! from what somebody else did (staff, another author) repeats the last one that
//! counted for nothing, [`FREE_ASKINGS`] times at most for each asking they chose;
//! after that it counts, whoever did it. What was charged stands with the
//! question ([`Notes::charge`]), so it is charged once however often it is
//! repeated, taken down and given back. Whether or not another answer comes, the
//! old one goes at once.
use std::collections::HashMap;

use async_trait::async_trait;
use futures::future::BoxFuture;
use sqlx::{PgConnection, PgExecutor};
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

/// How often an asking its author chose is repeated for nothing. A question is read from ten notes above it at most, so
/// that covers each of them going once.
pub const FREE_ASKINGS: i16 = 10;

/// Counts so much for the author's hourly limit; false when that is used up.
pub type Count<'a> = Box<dyn FnOnce(u32) -> BoxFuture<'a, AppResult<bool>> + Send + 'a>;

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
    /// What the bot answered to it, and at which asking.
    pub answer: Option<(i64, String)>,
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
    asking: i64,
    state: i16,
    text: String,
    left_out: bool,
    failure: Option<i16>,
    made_from: Vec<Uuid>,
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
    let asking = sqlx::query_scalar("INSERT INTO note_answers (note_id, bot_id) VALUES ($1, $2) RETURNING asking")
        .bind(note.id)
        .bind(bot)
        .fetch_one(&mut *conn)
        .await?;
    tell_asked(conn, NoteAsked { note_id: note.id, author_id: note.author_id, asking }).await
}

async fn tell_asked(conn: &mut PgConnection, asked: NoteAsked) -> AppResult<()> {
    events::emit(&mut *conn, NOTE_ASKED, Key::of("note", asked.note_id), Some(asked.author_id), &asked).await
}

/// These notes reach somebody they did not when they asked: what was answered goes, and so does what is being
/// answered, and they ask again. One that failed says nothing of anybody and stays. `by`: who did what they ask again
/// for, `None` when nobody who may have asked did. It counts for an author who did it themselves (see the module).
pub(crate) async fn ask_anew(conn: &mut PgConnection, note_ids: &[Uuid], by: Option<Uuid>) -> AppResult<()> {
    let asked: Vec<(Uuid, Uuid, i64)> = sqlx::query_as(
        "WITH held AS (
             SELECT note_id FROM note_answers WHERE note_id = ANY($1) AND state <> $2 ORDER BY note_id FOR UPDATE
         )
         UPDATE note_answers a SET asking = DEFAULT,
                charged = CASE WHEN n.author_id = $4 OR a.free_askings >= $5 THEN 0 ELSE a.charged END,
                free_askings = CASE WHEN n.author_id = $4 THEN 0 ELSE LEAST(a.free_askings + 1, $5) END,
                taken_back = a.taken_back OR a.text <> '',
                state = $3, text = '', made_from = '{}', left_out = false, asked_at = now(), answered_at = NULL
         FROM held JOIN notes n ON n.id = held.note_id
         WHERE a.note_id = held.note_id RETURNING a.note_id, n.author_id, a.asking",
    )
    .bind(note_ids)
    .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_FAILED))
    .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_ASKED))
    .bind(by)
    .bind(FREE_ASKINGS)
    .fetch_all(&mut *conn)
    .await?;
    for (note_id, author_id, asking) in asked {
        tell_asked(conn, NoteAsked { note_id, author_id, asking }).await?;
    }
    Ok(())
}

/// `note_ids` are gone or for fewer: the answers read from them go. Whoever calls it holds the notes, which
/// [`Notes::question_of`] waits for. `by`: who did it.
pub(crate) async fn sources_left(conn: &mut PgConnection, note_ids: &[Uuid], by: Option<Uuid>) -> AppResult<()> {
    let from: Vec<Uuid> =
        sqlx::query_scalar("SELECT note_id FROM note_answers WHERE made_from <> '{}' AND made_from && $1")
            .bind(note_ids)
            .fetch_all(&mut *conn)
            .await?;
    match from.is_empty() {
        true => Ok(()),
        false => ask_anew(conn, &from, by).await,
    }
}

/// `note` is back from a takedown with its answer, for the same people as before. What became of the notes that was
/// read from meanwhile was not said to it.
pub(crate) async fn back_with(conn: &mut PgConnection, note: &NoteRow) -> AppResult<()> {
    let made_from: Option<Vec<Uuid>> =
        sqlx::query_scalar("SELECT made_from FROM note_answers WHERE note_id = $1 AND made_from <> '{}'")
            .bind(note.id)
            .fetch_optional(&mut *conn)
            .await?;
    let Some(made_from) = made_from else { return Ok(()) };
    let there = held(conn, &made_from).await?;
    if made_from.iter().all(|id| there.get(id).is_some_and(|source| as_wide(source, note, true))) {
        return Ok(());
    }
    ask_anew(conn, &[note.id], None).await
}

/// Those of `ids` that are there, as they are until the transaction is over.
async fn held(conn: &mut PgConnection, ids: &[Uuid]) -> AppResult<HashMap<Uuid, NoteRow>> {
    let sql = format!("SELECT {NOTE_COLUMNS} FROM notes n WHERE n.id = ANY($1) ORDER BY n.id DESC FOR SHARE");
    let rows: Vec<NoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql)).bind(ids).fetch_all(conn).await?;
    Ok(rows.into_iter().map(|row| (row.id, row)).collect())
}

/// The answers to `note_ids`, by note.
async fn answers_in(db: impl PgExecutor<'_>, note_ids: &[Uuid]) -> AppResult<HashMap<Uuid, AnswerRow>> {
    if note_ids.is_empty() {
        return Ok(HashMap::new());
    }
    let rows: Vec<AnswerRow> = sqlx::query_as(
        "SELECT note_id, bot_id, asking, state, text, left_out, failure, made_from FROM note_answers
         WHERE note_id = ANY($1)",
    )
    .bind(note_ids)
    .fetch_all(db)
    .await?;
    Ok(rows.into_iter().map(|row| (row.note_id, row)).collect())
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
        answers_in(&self.core.db, note_ids).await
    }

    /// What the bot said under a note, for a report of it.
    pub(crate) async fn answer_words(&self, note_id: Uuid) -> AppResult<String> {
        let answer = self.answers_to(&[note_id]).await?.remove(&note_id).filter(|answer| !answer.text.is_empty());
        Ok(answer.map(|answer| format!("\n🤖 Tokuly Bot: {}", answer.text)).unwrap_or_default())
    }

    /// The question a note asks at `asking`, while it waits for its answer; `None` once it is gone, asks anew or was
    /// answered. Keeps which of the author's notes it is read from (`made_from`), while they are held: if one of them
    /// goes or is for fewer from then on, the note asks anew.
    pub async fn question_of(&self, note_id: Uuid, asking: i64) -> AppResult<Option<Question>> {
        let core = &self.core;
        let sql = format!(
            "SELECT {NOTE_COLUMNS} FROM notes n JOIN note_answers a ON a.note_id = n.id
             WHERE n.id = $1 AND a.asking = $2 AND a.state = $3"
        );
        let asked: Option<NoteRow> = sqlx::query_as(sqlx::AssertSqlSafe(sql))
            .bind(note_id)
            .bind(asking)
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
        let reaches_all =
            |one: &NoteRow| as_wide(one, &note, answered.as_ref().is_none_or(|seen| seen.contains_key(&one.id)));
        let mut above: Vec<NoteRow> = above
            .into_iter()
            .filter(|one| !(one.listed && locked.contains(&one.author_id)) && reaches_all(one))
            .collect();
        let ids: Vec<Uuid> = above.iter().map(|note| note.id).collect();

        // What may still be for fewer is held and looked at again, with what the answers above were read from.
        let own = |note: &NoteRow| !note.is_listed();
        let mut sources: Vec<Uuid> = above.iter().filter(|note| own(note)).map(|note| note.id).collect();
        sources.extend(self.answers_to(&ids).await?.into_values().flat_map(|answer| answer.made_from));
        sources.sort_unstable();
        sources.dedup();
        let mut tx = core.db.begin().await?;
        let there_now = held(&mut tx, &sources).await?;
        above.retain(|note| !own(note) || there_now.get(&note.id).is_some_and(&reaches_all));
        // One that lost what it was read from meanwhile was asked anew, and has no text.
        let mut answers = answers_in(&mut *tx, &ids).await?;
        answers.retain(|_, answer| {
            !answer.text.is_empty() && answer.made_from.iter().all(|source| there_now.contains_key(source))
        });
        let mut made_from: Vec<Uuid> = above.iter().filter(|note| own(note)).map(|note| note.id).collect();
        made_from.extend(above.iter().filter_map(|note| answers.get(&note.id)).flat_map(|answer| &answer.made_from));
        made_from.sort_unstable();
        made_from.dedup();
        // Read again while its answer is made, it may find less (the thread broke): what was read before stays.
        let waits = sqlx::query(
            "UPDATE note_answers a SET made_from = ARRAY(SELECT DISTINCT id FROM unnest(a.made_from || $3) id)
             WHERE note_id = $1 AND asking = $2 AND state = $4",
        )
        .bind(note.id)
        .bind(asking)
        .bind(&made_from)
        .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_ASKED))
        .execute(&mut *tx)
        .await?
        .rows_affected()
            == 1;
        tx.commit().await?;
        if !waits {
            return Ok(None);
        }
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
                    answer: answers.remove(&note.id).map(|answer| (answer.asking, answer.text)),
                    text: note.text,
                })
                .collect(),
        }))
    }

    /// Has the author of a question charged `total` for `asking`, with `count` for what they were not charged yet: for
    /// one that repeats an asking for nothing, that is nothing. False when their limit is used up; `None` when the note
    /// does not wait for this asking any more. The question is held meanwhile, so two askings at once are not both
    /// charged, nor neither.
    pub async fn charge(&self, note_id: Uuid, asking: i64, total: u32, count: Count<'_>) -> AppResult<Option<bool>> {
        let mut tx = self.core.db.begin().await?;
        let charged: Option<i32> = sqlx::query_scalar(
            "SELECT charged FROM note_answers WHERE note_id = $1 AND asking = $2 AND state = $3 FOR UPDATE",
        )
        .bind(note_id)
        .bind(asking)
        .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_ASKED))
        .fetch_optional(&mut *tx)
        .await?;
        let Some(charged) = charged else { return Ok(None) };
        let more = total.saturating_sub(charged.unsigned_abs());
        if more == 0 {
            return Ok(Some(true));
        }
        if !count(more).await? {
            return Ok(Some(false));
        }
        sqlx::query("UPDATE note_answers SET charged = charged + $2 WHERE note_id = $1")
            .bind(note_id)
            .bind(i32::try_from(more).unwrap_or(i32::MAX))
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(Some(true))
    }

    /// Keeps how `asking` of a note ended, once, and has whoever is looking at it read it again. False when it does
    /// not wait for that any more: it asked anew, was answered, or is gone.
    pub async fn keep_answer(&self, note_id: Uuid, asking: i64, outcome: Outcome) -> AppResult<bool> {
        let (state, text, left_out, failure) = match outcome {
            Outcome::Answered { text, left_out } => (NoteAnswerState::NOTE_ANSWER_STATE_ANSWERED, text, left_out, None),
            Outcome::Failed(why) => (NoteAnswerState::NOTE_ANSWER_STATE_FAILED, String::new(), false, Some(why as i16)),
        };
        let kept = sqlx::query(
            "UPDATE note_answers SET state = $3, text = $4, left_out = $5, answered_at = now(),
                    failure = CASE WHEN $6 = $8 AND taken_back THEN $9 ELSE $6 END
             WHERE note_id = $1 AND asking = $2 AND state = $7",
        )
        .bind(note_id)
        .bind(asking)
        .bind(stored(state))
        .bind(text)
        .bind(left_out)
        .bind(failure)
        .bind(stored(NoteAnswerState::NOTE_ANSWER_STATE_ASKED))
        .bind(NoteAnswerFailure::NOTE_ANSWER_FAILURE_LIMITED as i16)
        .bind(NoteAnswerFailure::NOTE_ANSWER_FAILURE_LIMITED_ANEW as i16)
        .execute(&self.core.db)
        .await?
        .rows_affected()
            == 1;
        if kept {
            self.answer_changed(note_id).await;
        }
        Ok(kept)
    }

    /// Has whoever is looking at the note read it again.
    pub(crate) async fn answer_changed(&self, note_id: Uuid) {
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
