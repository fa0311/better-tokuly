//! Tokuly Bot asked in a note.
//!
//! The answer is a part of the note, which the notes domain keeps and shows;
//! this module says who is answered, asks the AI service and hands the text
//! over ([`NoteQuestions`], a bridge of the server). Whether a note asks at all
//! is decided as it is posted ([`Chat::asked_in_note`]), by what holds for a
//! mention in a group: the bot works here, its author has it and their AI
//! assistant on, agreed to who receives it, can use the app and is in no block
//! with it. Then `notes.note.asked` queues job `chat.bot_note`, which asks all
//! of that again, since it may have changed.
//!
//! What the AI service receives: the question with its pictures ([`super::sight`]),
//! and the notes above it that everybody who sees the question sees too (the
//! notes domain leaves out the others) and whose authors let AI services use
//! their words ([`super::consent`], the same answer as for messages). They are
//! labelled as in a chat, never by name. An earlier answer of the bot goes with
//! its note, while all it was made from may go too. Everybody who sees the note
//! reads the answer, so nothing is looked up or remembered for it, as in a group.
//!
//! It counts for the hourly limit of the asker's questions, wherever they ask.
//! What an asking counts for, the notes domain knows: it says which repeats one
//! that was charged ([`NoteQuestions::charge`]).
//! Each asking of a note is taken up once (`Chat::take_up`): the notes domain
//! numbers them, and asks anew when the text changes or the note comes to reach
//! others.
use std::{collections::HashMap, pin::pin, sync::Arc, time::Duration};

use async_trait::async_trait;
use futures::future::BoxFuture;
use serde::{Deserialize, Serialize};
use tokio::sync::watch;
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries},
    prelude::*,
    text::excerpt,
};
use tokuly_identity::bots;

use super::{
    bot::{BOT_SYSTEM, CONTEXT_CHARS, Speakers, Taken, asked_with},
    consent::Origin,
    sight::{PICTURE_COUNTS, Showing},
    tools::BotTools,
    writing::answer_text,
};
use crate::Chat;

/// Answers a note as Tokuly Bot.
pub struct BotNote;

impl Kind for BotNote {
    type Payload = BotNoteJob;
    const KIND: JobKind = JobKind::worker("chat.bot_note");
    const RETRIES: Retries = Retries { tries: 3, first: Duration::from_secs(10), longest: Duration::from_secs(600) };

    fn key(job: &BotNoteJob) -> Option<String> {
        Some(format!("{}:{}", job.note_id, job.asking))
    }
}

/// Payload of [`BotNote`], and what `notes.note.asked` says of the note.
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub struct BotNoteJob {
    pub note_id: Uuid,
    /// Which of the note's askings this is.
    pub asking: i64,
}

/// `notes.note.deleted`, as far as it is read here.
#[derive(Debug, Deserialize)]
pub(crate) struct NoteGone {
    pub note_id: Uuid,
}

/// A note that asks the bot, for the bot.
pub struct NoteQuestion {
    pub asker: Uuid,
    pub text: String,
    /// The uploads of its pictures.
    pub pictures: Vec<Uuid>,
    pub videos: usize,
    /// The notes above it that everybody who sees it sees too, the start of the conversation first.
    pub above: Vec<NoteAbove>,
    /// There are others above it, which not everybody who sees it sees.
    pub left_out: bool,
}

pub struct NoteAbove {
    pub id: Uuid,
    pub author_id: Uuid,
    pub text: String,
    pub pictured: bool,
    /// What the bot answered to it, and at which asking.
    pub answer: Option<(i64, String)>,
}

/// Why a note gets no answer, for its author.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NoteUnanswered {
    /// They asked as often as one can within an hour.
    Limited,
    /// The AI service did not answer.
    Unavailable,
    /// The AI service declined.
    Refused,
    /// The bot does not answer them any more.
    NotAllowed,
}

/// How a question in a note ended.
#[derive(Debug, Clone)]
pub enum NoteAnswered {
    /// `left_out`: not every note above it was read for this.
    With {
        text: String,
        left_out: bool,
    },
    Not(NoteUnanswered),
}

/// Counts so much for the asker's hourly limit; false when that is used up.
pub type Count<'a> = Box<dyn FnOnce(u32) -> BoxFuture<'a, AppResult<bool>> + Send + 'a>;

/// The notes domain, for the bot.
#[async_trait]
pub trait NoteQuestions: Send + Sync {
    /// The question of a note while it waits for its answer.
    async fn question(&self, note_id: Uuid, asking: i64) -> AppResult<Option<NoteQuestion>>;
    /// Has the asker charged `total` for this asking, with `count` for what is still to be charged of it. False when
    /// that says that their limit is used up, `None` when the note does not wait for this asking any more.
    async fn charge(&self, note_id: Uuid, asking: i64, total: u32, count: Count<'_>) -> AppResult<Option<bool>>;
    /// Keeps the answer. One that is waited for no more is dropped.
    async fn answered(&self, note_id: Uuid, asking: i64, answer: NoteAnswered) -> AppResult<()>;
}

/// Added to [`BOT_SYSTEM`] under a note: one text for everybody, as in a group.
const BOT_NOTE_SYSTEM: &str = "\n\nThis time you are not in a chat: the question is a note, a short post, and you answer right \
under it. Everyone who can see the note reads your answer, so write it for all of them. Inside the <conversation> tags are the \
notes above it that it replies to, as far as you may read them; \"member1:\", \"member2:\"... are the other people who wrote \
there. \"[picture]\" stands for a picture you are not shown: when the question is about that one, tell the asker to put it into \
a note of their own and ask again. Here you look up nothing for anybody and remember nothing. When asked about somebody's plans, \
timetable or whereabouts beyond what the notes say, or to remember something, tell the asker to ask you in your own conversation \
with them. Write plain text, without markup.";

impl Chat {
    /// Lets Tokuly Bot answer in notes. Without it none is answered.
    pub fn set_note_questions(&self, notes: Arc<dyn NoteQuestions>) {
        let _ = self.bot_notes.set(notes);
    }

    /// The bot, when a note of `author` that mentions `mentioned` asks it and it answers them (see the module).
    pub async fn asked_in_note(&self, author: Uuid, mentioned: &[Uuid]) -> AppResult<Option<Uuid>> {
        let Some(bot) = self.bot_if_there().await?.filter(|bot| mentioned.contains(bot)) else { return Ok(None) };
        // Bots are never answered: two of them would talk forever.
        if bots::is_bot(&self.core, author).await? {
            return Ok(None);
        }
        Ok(self.run_for(bot, author).await?.map(|_| bot))
    }

    /// `notes.note.asked`: queues the answer.
    pub(crate) async fn on_note_asked(&self, asked: BotNoteJob) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        jobs::enqueue(&mut tx, BotNote, &asked, EnqueueOptions::default()).await?;
        Ok(tx.commit().await?)
    }

    /// `notes.note.deleted`: that it was taken up, and whose words its answer was made from, go with it.
    pub(crate) async fn on_note_deleted(&self, note_id: Uuid) -> AppResult<()> {
        sqlx::query("DELETE FROM chat_bot_replies WHERE note_id = $1").bind(note_id).execute(&self.core.db).await?;
        Ok(())
    }

    /// Job `chat.bot_note`: answers the question of a note. Errors only for what a retry can fix before the
    /// question is taken up.
    pub async fn answer_note(&self, job: BotNoteJob) -> AppResult<()> {
        let Some(notes) = self.bot_notes.get() else { return Ok(()) };
        let BotNoteJob { note_id, asking } = job;
        let Some(mut question) = notes.question(note_id, asking).await? else { return Ok(()) };
        if !question.pictures.is_empty() {
            self.wait_until_screened(&question.pictures).await?;
            // What was read before the wait is old by now.
            match notes.question(note_id, asking).await? {
                Some(now) => question = now,
                None => return Ok(()),
            }
        }
        let taken = Taken::Note { id: note_id, asking };
        if !self.take_up(taken).await? {
            return Ok(());
        }
        let answer = match self.answer_to_note(notes.as_ref(), job, &question).await {
            Ok(answer) => answer,
            Err(e) => {
                tracing::warn!(%note_id, error = %e, "Tokuly Bot could not answer a note");
                NoteAnswered::Not(NoteUnanswered::Unavailable)
            }
        };
        notes.answered(note_id, asking, answer).await
    }

    async fn answer_to_note(
        &self,
        notes: &dyn NoteQuestions,
        job: BotNoteJob,
        question: &NoteQuestion,
    ) -> AppResult<NoteAnswered> {
        use NoteUnanswered::{Limited, NotAllowed, Refused, Unavailable};
        let asker = question.asker;
        let bot = self.bot_id().await?;
        // Nothing leaves for a recipient the asker was not asked about, whatever held when they posted it.
        let Some(run) = self.run_for(bot, asker).await? else { return Ok(NoteAnswered::Not(NotAllowed)) };
        let charge = async |total: u32| {
            let count: Count<'_> = Box::new(move |hits| Box::pin(self.within_limits(asker, None, hits)));
            notes.charge(job.note_id, job.asking, total, count).await
        };
        match charge(1).await? {
            Some(true) => {}
            Some(false) => return Ok(NoteAnswered::Not(Limited)),
            None => return Ok(NoteAnswered::Not(Unavailable)),
        }

        let made_from = self.origins_of_answers(&question.above).await?;
        let words_of = |note: &NoteAbove| Origin::from(vec![note.author_id]);
        let origins: Vec<Origin> = question.above.iter().map(words_of).chain(made_from.values().cloned()).collect();
        let allowed = self.ai_message_use_allowed(asker, &origins).await?;
        let above = allowed.sort(question.above.iter().collect(), |note| Some(words_of(note)));
        // The bot's own answers go with the notes they are under.
        let answers = above.kept.iter().filter(|note| note.answer.is_some()).copied().collect();
        let answers = allowed.sort(answers, |note| made_from.get(&note.id).cloned());

        let mut read = Origin::from(vec![asker]);
        let mut speakers = Speakers::new(asker, bot, false);
        let mut lines = Vec::new();
        for note in &above.kept {
            read.add(words_of(note));
            let mark = if note.pictured { "[picture] " } else { "" };
            lines.push(format!(
                "{}: {mark}{}",
                speakers.name(Some(note.author_id)),
                excerpt(&note.text, CONTEXT_CHARS)
            ));
            if let Some((_, answer)) = note.answer.as_ref().filter(|_| answers.kept.iter().any(|one| one.id == note.id))
            {
                read.add(made_from.get(&note.id).cloned().unwrap_or_default());
                lines.push(format!("{}: {}", speakers.name(Some(bot)), excerpt(answer, CONTEXT_CHARS)));
            }
        }
        let before = format!("<conversation>\n{}\n</conversation>\n\n", lines.join("\n"));
        let showing = Showing {
            by: Some(asker),
            pictures: question.pictures.clone(),
            videos: question.videos,
            question: true,
            words: None,
        };
        let looks = run.looks_at_pictures().await;
        let attached = self.attached(vec![showing], false, looks, &mut speakers).await;
        let prompt = asked_with(&before, attached, &question.text);
        let pictures = u32::try_from(prompt.pictures.len()).unwrap_or(u32::MAX);
        if pictures > 0 {
            match charge(pictures.saturating_mul(PICTURE_COUNTS).saturating_add(1)).await? {
                Some(true) => {}
                Some(false) => return Ok(NoteAnswered::Not(Limited)),
                None => return Ok(NoteAnswered::Not(Unavailable)),
            }
        }

        let (said, heard) = watch::channel(String::new());
        let system = format!("{BOT_SYSTEM}{BOT_NOTE_SYSTEM}");
        let tools = BotTools::default();
        let ended = {
            let run = pin!(run.answer(&system, &prompt, &tools, &said));
            tokio::select! {
                ended = run => ended,
                () = self.core.shutdown.cancelled() => Err(super::ai_unavailable()),
            }
        };
        if let Err(e) = ended {
            // What was written until then is no answer: a note says all of it or none.
            return Ok(NoteAnswered::Not(if e.reason == "AI_REFUSED" { Refused } else { Unavailable }));
        }
        let text = answer_text(&heard.borrow());
        if text.is_empty() {
            return Ok(NoteAnswered::Not(Unavailable));
        }
        // That took a while: the note may be gone, and the asker may have switched the bot off.
        if self.run_for(bot, asker).await?.is_none() {
            return Ok(NoteAnswered::Not(NotAllowed));
        }
        if notes.question(job.note_id, job.asking).await?.is_none() {
            return Ok(NoteAnswered::Not(Unavailable));
        }
        let left_out = question.left_out || above.left_out || answers.left_out;
        // Before a later question can read it.
        self.keep_note_origin(job, &read, left_out).await?;
        Ok(NoteAnswered::With { text, left_out })
    }

    /// Stores whose words the answer to a note may repeat.
    async fn keep_note_origin(&self, job: BotNoteJob, origin: &Origin, left_out: bool) -> AppResult<()> {
        sqlx::query(
            "UPDATE chat_bot_replies SET source_user_ids = $3, looked_up = '[]', left_out = $4
             WHERE note_id = $1 AND note_asking = $2",
        )
        .bind(job.note_id)
        .bind(job.asking)
        .bind(&origin.people)
        .bind(left_out)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// What the bot's answers under `notes` were made from, by note. One of which that is not known is missing, and
    /// goes nowhere.
    async fn origins_of_answers(&self, notes: &[NoteAbove]) -> AppResult<HashMap<Uuid, Origin>> {
        let (ids, askings): (Vec<Uuid>, Vec<i64>) =
            notes.iter().filter_map(|note| Some((note.id, note.answer.as_ref()?.0))).unzip();
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        let known: Vec<(Uuid, Vec<Uuid>)> = sqlx::query_as(
            "SELECT note_id, source_user_ids FROM chat_bot_replies
             WHERE (note_id, note_asking) IN (SELECT * FROM unnest($1::uuid[], $2::bigint[])) AND source_user_ids IS NOT NULL",
        )
        .bind(&ids)
        .bind(&askings)
        .fetch_all(&self.core.db)
        .await?;
        Ok(known.into_iter().map(|(id, people)| (id, people.into())).collect())
    }
}
