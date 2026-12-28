//! What moderation takes down here, and puts back when a takedown is reversed
//! (`tokuly_core::takedown`).
//!
//! A takedown removes what was decided about, and what cannot stand without it:
//!
//! | taken down | goes | stays |
//! |---|---|---|
//! | an answer | the answer | the question, in the inbox of its recipient, for them only |
//! | a question as it was received | the question, and with it the answer to it | |
//! | a response on the prompt's page | its place on the page, for good | the response, with who asked for it |
//! | a response as it was received | the response, and its place on the page | |
//! | a prompt | the prompt with its page | |
//!
//! The answer that goes with a question, and the page a response was on, are a
//! part of that takedown, told as one of `SUBJECT_TYPE_QUESTION`: this domain and
//! the others remove an answer and put it back in one way, whichever decision
//! was behind it.
//!
//! The rows stay here either way; a takedown marks them, or empties the answer,
//! whose copy is kept. Reversed, exactly that is undone. An answer whose
//! question got another one meanwhile, or was deleted by its recipient, does not
//! come back: core sees that and says so to whoever answers the appeal. An
//! answer whose question is still down waits for it, and comes back with it. A
//! response comes back to its place while its prompt is down, and is shown with it.
//!
//! Down is not gone: while an answer may still be given back, its question
//! counts as answered to everybody but its recipient ([`counts_as_answered!`]).
//! Once the takedown is final it waits like one that never was.
//!
//! Who sent something is in no copy, and no notice from here says more about
//! them than that the question broke the rules.
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
    takedown::{self, Kept, Restored, StandsOn, Within},
};
use tokuly_media::{assets, text_links};
use tokuly_proto::common::SubjectType;
use tokuly_social::graph;

use crate::{
    Ask,
    answers::{SEARCH_KIND, TEXTS, indexed, question_holder, search_doc},
    delivery::INBOX_PATH,
    events::ContentRemoved,
    prompts::{prompt_path, response_holder, response_in_box},
    questions::{
        ANSWERED, FILTERED, QuestionRow, REMOVED_BY_MODERATION, REMOVED_BY_OWNER, in_box, question_columns,
        question_path,
    },
};

const SHOWN: SubjectType = SubjectType::SUBJECT_TYPE_QUESTION;
const RECEIVED: SubjectType = SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION;

pub(crate) const QUESTION_REMOVED_KIND: &str = "ask.question_removed";
pub(crate) const RESPONSE_REMOVED_KIND: &str = "ask.response_removed";
pub(crate) const ANSWER_BACK_KIND: &str = "ask.answer_back";
pub(crate) const RESPONSE_BACK_KIND: &str = "ask.response_back";

const DOMAIN: &str = "ask";

/// A copy goes with the account of everybody it names: the recipient's answer
/// does not go with whoever asked.
const NAMELESS: &[&str] = &["sender_id"];

/// The row of `$table` with the ID `$id` is there to take back what it held: it
/// was not deleted by its recipient or taken back by its sender (`$removed_at`),
/// and where it is down itself, that can still be undone and it was there before.
macro_rules! still_there {
    ($table:literal, $subject_type:literal, $id:literal, $removed_at:literal) => {
        concat!(
            $removed_at,
            " IS NULL
             OR EXISTS (SELECT 1 FROM content_takedowns k JOIN content_takedown_rows r ON r.action_id = k.action_id
                        WHERE k.subject_type = ",
            $subject_type,
            " AND k.subject_id = ",
            $id,
            " AND r.table_name = '",
            $table,
            "' AND r.data ->> 'removed_at' IS NULL)"
        )
    };
}

/// A response is read on its prompt, by whoever asked for it as by everybody else.
const ON_ITS_PROMPT: Option<StandsOn> = Some(StandsOn {
    subject_type: SHOWN,
    column: "prompt_id",
    there: concat!(
        "EXISTS (SELECT 1 FROM ask_prompts p WHERE p.id = t.prompt_id AND (",
        still_there!("ask_prompts", 18, "p.id", "p.removed_at"),
        "))"
    ),
});

const fn marked(table: &'static str, subject_type: SubjectType) -> Kept {
    Kept { marked: true, without: NAMELESS, ..Kept::content(DOMAIN, table, subject_type) }
}

const KEPT: &[Kept] = &[
    Kept { holders: &["ask:question:"], ..marked("ask_questions", RECEIVED) },
    Kept { holders: &["ask:response:"], stands_on: ON_ITS_PROMPT, ..marked("ask_prompt_responses", RECEIVED) },
    Kept {
        holders: &["ask:answer:"],
        within: Some(Within {
            version: "answered_at",
            takes_back: still_there!("ask_questions", 35, "t.id", "t.removed_at"),
        }),
        ..marked("ask_questions", SHOWN)
    },
    Kept {
        within: Some(Within {
            version: "published_at",
            takes_back: still_there!("ask_prompt_responses", 35, "t.id", "t.removed_at"),
        }),
        stands_on: ON_ITS_PROMPT,
        ..marked("ask_prompt_responses", SHOWN)
    },
    marked("ask_prompts", SHOWN),
];

pub(crate) fn register(core: &Core) {
    core.takedowns.register(KEPT);
    core.takedowns.register_part(RECEIVED, SHOWN, "owner_id");
}

/// SQL condition: no takedown of the row `$alias` can be reversed any more. Its
/// marks and its emptied answer are undone on the row, so the purge waits.
macro_rules! takedowns_are_over {
    ($alias:literal) => {
        concat!(
            "NOT EXISTS (SELECT 1 FROM content_takedowns k
                         WHERE k.subject_type IN (18, 35) AND k.subject_id = ",
            $alias,
            ".id AND k.restored_at IS NULL)"
        )
    };
}
pub(crate) use takedowns_are_over;

/// SQL condition: an answer to the question `$alias` is down and may still be
/// given back. Down is not gone: what holds for an answered question holds for
/// this one ([`counts_as_answered!`]).
macro_rules! answer_is_down {
    ($alias:literal) => {
        concat!(
            "EXISTS (SELECT 1 FROM content_takedowns k JOIN content_takedown_rows kr ON kr.action_id = k.action_id
                     WHERE k.subject_type = 18 AND k.subject_id = ",
            $alias,
            ".id AND kr.table_name = 'ask_questions')"
        )
    };
}
pub(crate) use answer_is_down;

/// SQL condition: the question `$alias` has an answer, in place or down. Until
/// a takedown is final, whoever asked cannot take the question back, a block
/// does not withdraw it, and it does not leave their list with its age. Its
/// recipient has it waiting again, and may answer, archive or delete it.
macro_rules! counts_as_answered {
    ($alias:literal) => {
        concat!(
            "(",
            $alias,
            ".removed_at IS NULL AND (",
            $alias,
            ".folder = 2 OR ",
            $crate::takedowns::answer_is_down!($alias),
            "))"
        )
    };
}
pub(crate) use counts_as_answered;

const _: () = assert!(SHOWN as i32 == 18 && RECEIVED as i32 == 35);

/// The mark of a removal, as a row had it before it was taken down.
#[derive(serde::Deserialize)]
struct Before {
    removed_at: Option<Time>,
    removed_by: Option<i16>,
}

#[derive(sqlx::FromRow)]
struct TakenQuestion {
    #[sqlx(flatten)]
    row: QuestionRow,
    in_box: bool,
}

#[derive(sqlx::FromRow)]
struct TakenResponse {
    owner_id: Uuid,
    prompt_id: Uuid,
    /// Its recipient had it in front of them.
    seen: bool,
}

/// Tells who got a question that it is gone, and that it was not them.
fn question_removed(owner: Uuid, answered: bool) -> NotificationRequest {
    let body = if answered {
        Localized::new(
            "ルールに違反していたのは質問のほうで、あなたの回答ではないよ。質問がなくなったから回答もいっしょに見えなくなったけど、安心してね。",
            "It was the question that broke the rules, not your answer. Your answer is hidden too, because its question is gone.",
        )
    } else {
        Localized::new(
            "届いていた質問がルールに違反していたから、運営が削除したよ。あなたは何も悪くないから、安心してね。",
            "A question you got broke the rules, so we removed it. You did nothing wrong.",
        )
    };
    let title = Localized::new("質問箱の質問が削除されたよ", "A question in your box was removed");
    NotificationRequest::new(owner, QUESTION_REMOVED_KIND, title, body, INBOX_PATH)
}

/// The same for a response to a prompt.
fn response_removed(owner: Uuid, prompt_id: Uuid) -> NotificationRequest {
    NotificationRequest::new(
        owner,
        RESPONSE_REMOVED_KIND,
        Localized::new("お題への回答が削除されたよ", "A response to your prompt was removed"),
        Localized::new(
            "届いていた回答がルールに違反していたから、運営が削除したよ。あなたのお題は何も悪くないから、安心してね。",
            "A response you got broke the rules, so we removed it. There is nothing wrong with your prompt.",
        ),
        prompt_path(prompt_id),
    )
}

/// Tells whose answer went with its question that both are there again: they
/// were told when it went, and an appeal of theirs may have said it would.
fn answer_back(owner: Uuid, question_id: Uuid) -> NotificationRequest {
    NotificationRequest::new(
        owner,
        ANSWER_BACK_KIND,
        Localized::new("あなたの回答がもどったよ！", "Your answer is back!"),
        Localized::new(
            "削除されていた質問がもとに戻ったから、あなたの回答もまた見えるようになったよ。",
            "The question that was removed is back, so your answer can be seen again too.",
        ),
        question_path(question_id),
    )
    .subject(SHOWN, question_id)
}

/// The same for a response that was on the page of their prompt.
fn response_back(owner: Uuid, prompt_id: Uuid, response_id: Uuid) -> NotificationRequest {
    NotificationRequest::new(
        owner,
        RESPONSE_BACK_KIND,
        Localized::new("お題への回答がもどったよ！", "A response to your prompt is back!"),
        Localized::new(
            "削除されていた回答がもとに戻ったから、お題のページにもまたのってるよ。",
            "The response that was removed is back, and on your prompt's page again.",
        ),
        prompt_path(prompt_id),
    )
    .subject(SHOWN, response_id)
}

impl Ask {
    /// `admin.content.removed`, of what was decided about or of what goes with
    /// it. `at`: when that was decided. An ID we do not know, or one that was
    /// taken down before, is done.
    pub(crate) async fn on_content_removed(&self, removed: ContentRemoved, at: Time) -> AppResult<()> {
        let (kind, id) = (removed.subject_type, removed.subject_id);
        if kind != SHOWN as i32 && kind != RECEIVED as i32 {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        // Reversed before this came through.
        if takedown::was_restored_after(&mut *tx, kind, id, at).await? {
            return Ok(());
        }
        if kind == RECEIVED as i32 {
            if !self.remove_question_received(&mut tx, id, at).await? {
                self.remove_response_received(&mut tx, id).await?;
            }
        } else if !self.remove_answer(&mut tx, id, at).await? {
            self.take_prompt_down(&mut tx, id).await?;
            self.remove_from_page(&mut tx, id).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// A question, for everyone, its sender included. False if there is none.
    async fn remove_question_received(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        id: Uuid,
        at: Time,
    ) -> AppResult<bool> {
        let question: Option<TakenQuestion> = sqlx::query_as(concat!(
            "SELECT ",
            question_columns!(),
            ", (",
            in_box!(),
            ") AS in_box FROM ask_questions q WHERE q.id = $2 AND q.removed_by IS DISTINCT FROM $3 FOR UPDATE"
        ))
        .bind(None::<Uuid>)
        .bind(id)
        .bind(REMOVED_BY_MODERATION)
        .fetch_optional(&mut **tx)
        .await?;
        let Some(TakenQuestion { row, in_box }) = question else { return Ok(false) };
        // Written since it was decided, so no copy has it: it goes for good. The others may hear of it after the takedown.
        if row.answered_at.is_some_and(|answered_at| answered_at > at) {
            self.empty_answer(tx, &row).await?;
            self.answer_is_gone(tx, &row, None).await?;
        }
        sqlx::query("UPDATE ask_questions SET removed_at = COALESCE(removed_at, now()), removed_by = $2 WHERE id = $1")
            .bind(id)
            .bind(REMOVED_BY_MODERATION)
            .execute(&mut **tx)
            .await?;
        assets::detach_holder(tx, &question_holder(id)).await?;
        // Not about one they deleted, or that the word filter kept from them.
        if in_box && row.folder != FILTERED {
            outbound::notify(&mut **tx, &question_removed(row.owner_id, row.folder == ANSWERED)).await?;
        }
        Ok(true)
    }

    /// A response to a prompt, for everyone.
    async fn remove_response_received(&self, tx: &mut Transaction<'_, Postgres>, id: Uuid) -> AppResult<()> {
        let response: Option<TakenResponse> = sqlx::query_as(concat!(
            "UPDATE ask_prompt_responses u SET removed_at = COALESCE(u.removed_at, now()), removed_by = $2
             FROM (SELECT r.id, (NOT r.held AND ",
            response_in_box!(),
            " AND EXISTS (SELECT 1 FROM ask_prompts p WHERE p.id = r.prompt_id AND p.removed_at IS NULL)) AS seen
                   FROM ask_prompt_responses r
                   WHERE r.id = $1 AND r.removed_by IS DISTINCT FROM $2 FOR UPDATE OF r) before
             WHERE u.id = before.id RETURNING u.owner_id, u.prompt_id, before.seen"
        ))
        .bind(id)
        .bind(REMOVED_BY_MODERATION)
        .fetch_optional(&mut **tx)
        .await?;
        let Some(response) = response else { return Ok(()) };
        assets::detach_holder(tx, &response_holder(id)).await?;
        if response.seen {
            outbound::notify(&mut **tx, &response_removed(response.owner_id, response.prompt_id)).await?;
        }
        Ok(())
    }

    /// The answer to a question that is there or was taken down itself: the
    /// question waits for an answer again. False if there is no such question.
    /// An answer that is newer than the decision (`at`) is another one.
    async fn remove_answer(&self, tx: &mut Transaction<'_, Postgres>, id: Uuid, at: Time) -> AppResult<bool> {
        let question: Option<QuestionRow> =
            sqlx::query_as(concat!("SELECT ", question_columns!(), " FROM ask_questions q WHERE q.id = $2 FOR UPDATE"))
                .bind(None::<Uuid>)
                .bind(id)
                .fetch_optional(&mut **tx)
                .await?;
        let Some(question) = question else { return Ok(false) };
        if question.answered_at.is_some_and(|answered_at| answered_at <= at) {
            self.empty_answer(tx, &question).await?;
        }
        Ok(true)
    }

    async fn empty_answer(&self, tx: &mut Transaction<'_, Postgres>, answered: &QuestionRow) -> AppResult<()> {
        // What people gave the answer went with it.
        sqlx::query(
            "UPDATE ask_questions
             SET folder = 1, answer_text = '', answer_image = NULL, answer_image_asset_id = NULL, answer_stamp_id = NULL,
                 answer_audience = 0, answered_at = NULL, answer_edited_at = NULL, like_count = 0, comment_count = 0
             WHERE id = $1",
        )
        .bind(answered.id)
        .execute(&mut **tx)
        .await?;
        text_links::edited(tx, &TEXTS, answered.id, "").await?;
        self.withdraw_answer(tx, answered).await
    }

    /// A prompt, for everyone. The pictures in its responses are shown nowhere.
    async fn take_prompt_down(&self, tx: &mut Transaction<'_, Postgres>, id: Uuid) -> AppResult<()> {
        let removed = sqlx::query(
            "UPDATE ask_prompts SET removed_at = COALESCE(removed_at, now()), removed_by = $2
             WHERE id = $1 AND removed_by IS DISTINCT FROM $2",
        )
        .bind(id)
        .bind(REMOVED_BY_MODERATION)
        .execute(&mut **tx)
        .await?;
        if removed.rows_affected() > 0 {
            let pictures = pictures_below(tx, id).await?;
            assets::withdraw(tx, &pictures).await?;
        }
        Ok(())
    }

    /// A response off the page of its prompt. Only where it was on it, or was
    /// taken off since that was decided.
    async fn remove_from_page(&self, tx: &mut Transaction<'_, Postgres>, id: Uuid) -> AppResult<()> {
        let decided = takedown::is_subject_kept(&mut **tx, SHOWN as i32, id).await?;
        sqlx::query(
            "UPDATE ask_prompt_responses SET published_at = NULL, kept_off_page = true
             WHERE id = $1 AND (published_at IS NOT NULL OR $2)",
        )
        .bind(id)
        .bind(decided)
        .execute(&mut **tx)
        .await?;
        Ok(())
    }

    /// `admin.content.restored`: undoes what the takedown did here, once.
    pub(crate) async fn on_content_restored(&self, restored: Restored) -> AppResult<()> {
        let id = restored.subject_id;
        if restored.subject_type == RECEIVED as i32 {
            let blocked = self.blocked_since(id).await?;
            let mut tx = self.core.db.begin().await?;
            let Some(before) = takedown::claim_marked(&mut tx, restored.action_id, DOMAIN).await? else {
                return Ok(());
            };
            for table in ["ask_questions", "ask_prompt_responses"] {
                unmark(&mut tx, table, id, &before, blocked).await?;
            }
            tx.commit().await?;
            return Ok(());
        }
        if restored.subject_type != SHOWN as i32 {
            return Ok(());
        }
        // Whether the question's picture may be shown with the answer again is asked before the transaction.
        let picture = self.admit_picture_again(restored.action_id, id).await?;
        let mut tx = self.core.db.begin().await?;
        let Some(before) = takedown::claim_marked(&mut tx, restored.action_id, DOMAIN).await? else {
            return Ok(());
        };
        if before.get("answered_at").is_some() {
            let owner = self.put_answer_back(&mut tx, id, &before, picture).await?;
            if let Some(owner) = owner.filter(|_| restored.part) {
                outbound::notify(&mut *tx, &answer_back(owner, id)).await?;
            }
        } else if before.get("prompt_id").is_some() {
            let shown: Option<(Uuid, Uuid, bool)> = sqlx::query_as(concat!(
                "UPDATE ask_prompt_responses r SET published_at = k.published_at, kept_off_page = false
                 FROM jsonb_populate_record(NULL::ask_prompt_responses, $2) k WHERE r.id = $1
                 RETURNING r.owner_id, r.prompt_id, (NOT r.held AND r.published_at IS NOT NULL AND ",
                response_in_box!(),
                " AND EXISTS (SELECT 1 FROM ask_prompts p WHERE p.id = r.prompt_id AND p.removed_at IS NULL)) AS shown"
            ))
            .bind(id)
            .bind(&before)
            .fetch_optional(&mut *tx)
            .await?;
            if let Some((owner, prompt_id, true)) = shown.filter(|_| restored.part) {
                outbound::notify(&mut *tx, &response_back(owner, prompt_id, id)).await?;
            }
        } else {
            unmark(&mut tx, "ask_prompts", id, &before, false).await?;
            let pictures = pictures_below(&mut tx, id).await?;
            assets::show_again(&mut tx, &pictures).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// `admin.content.expunged`: the answer that was down is gone for good, so
    /// the question waits like any other. A block since then withdraws it now.
    pub(crate) async fn on_content_gone(&self, gone: Restored) -> AppResult<()> {
        if gone.subject_type != SHOWN as i32 || !self.blocked_since(gone.subject_id).await? {
            return Ok(());
        }
        sqlx::query(concat!(
            "UPDATE ask_questions q SET removed_at = now(), removed_by = $2
             WHERE q.id = $1 AND q.signed AND q.removed_at IS NULL AND NOT ",
            counts_as_answered!("q")
        ))
        .bind(gone.subject_id)
        .bind(REMOVED_BY_OWNER)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// Whether something waiting that was sent under a name is from somebody in
    /// a block with who got it: a block withdraws that (`cleanup.rs`), and may
    /// have come while it was away.
    async fn blocked_since(&self, id: Uuid) -> AppResult<bool> {
        let named: Option<(Uuid, Uuid)> = sqlx::query_as(concat!(
            "SELECT q.owner_id, q.sender_id FROM ask_questions q
             WHERE q.id = $1 AND q.signed AND q.sender_id IS NOT NULL AND q.answered_at IS NULL AND NOT ",
            answer_is_down!("q"),
            " UNION ALL
             SELECT owner_id, sender_id FROM ask_prompt_responses WHERE id = $1 AND signed AND sender_id IS NOT NULL"
        ))
        .bind(id)
        .fetch_optional(&self.core.db)
        .await?;
        match named {
            Some((owner, sender)) => graph::is_blocked_either(&self.core, owner, sender).await,
            None => Ok(false),
        }
    }

    /// Who the question's picture is shown to with the answer that comes back;
    /// `None` when media does not let it go further than its recipient.
    async fn admit_picture_again(&self, action_id: Uuid, id: Uuid) -> AppResult<Option<assets::Shown>> {
        let kept: Option<(i16, bool)> = {
            let mut conn = self.core.db.acquire().await?;
            let rows = takedown::kept_rows(&mut conn, action_id, "ask_questions").await?;
            rows.first().and_then(|row| {
                let audience = i16::try_from(row["answer_audience"].as_i64()?).ok()?;
                Some((audience, row["signed"].as_bool()?))
            })
        };
        let Some((audience, signed)) = kept else { return Ok(None) };
        match self.admit_question_image(id, signed, audience).await {
            Ok(shown) => Ok(Some(shown)),
            Err(error) if error.reason == "ASSET_BEING_CHECKED" => Ok(None),
            Err(error) => Err(error),
        }
    }

    /// Returns whose it is when people see it again.
    async fn put_answer_back(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        id: Uuid,
        before: &serde_json::Value,
        picture: Option<assets::Shown>,
    ) -> AppResult<Option<Uuid>> {
        let text: Option<String> = sqlx::query_scalar(
            "UPDATE ask_questions q
             SET folder = 2, answer_text = k.answer_text, answer_image = k.answer_image,
                 answer_image_asset_id = k.answer_image_asset_id, answer_stamp_id = k.answer_stamp_id,
                 answer_audience = k.answer_audience, answered_at = k.answered_at,
                 answer_edited_at = k.answer_edited_at, like_count = k.like_count, comment_count = k.comment_count
             FROM jsonb_populate_record(NULL::ask_questions, $2) k
             WHERE q.id = $1 AND q.folder <> 2 RETURNING q.answer_text",
        )
        .bind(id)
        .bind(before)
        .fetch_optional(&mut **tx)
        .await?;
        let Some(text) = text else { return Ok(None) };
        text_links::edited(tx, &TEXTS, id, &text).await?;
        if let Some(shown) = picture {
            assets::set_shown(tx, &question_holder(id), shown).await?;
        }
        let shown: Option<QuestionRow> = sqlx::query_as(concat!(
            "SELECT ",
            question_columns!(),
            " FROM ask_questions q WHERE q.id = $2 AND ",
            indexed!(),
            " AND EXISTS (SELECT 1 FROM users o WHERE o.id = q.owner_id AND o.banned_at IS NULL AND o.deleted_at IS NULL)"
        ))
        .bind(None::<Uuid>)
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?;
        match shown {
            Some(answer) => outbound::index(&mut **tx, search_doc(&answer)).await?,
            None => outbound::unindex(&mut **tx, SEARCH_KIND, id).await?,
        }
        Ok(sqlx::query_scalar(concat!("SELECT q.owner_id FROM ask_questions q WHERE q.id = $1 AND ", in_box!()))
            .bind(id)
            .fetch_optional(&mut **tx)
            .await?)
    }
}

/// Gives the row its removal from before the takedown back, which is none as a
/// rule. `blocked`: it is withdrawn instead.
async fn unmark(
    tx: &mut Transaction<'_, Postgres>,
    table: &'static str,
    id: Uuid,
    before: &serde_json::Value,
    blocked: bool,
) -> AppResult<()> {
    let before: Before = serde_json::from_value(before.clone())?;
    let (at, by) = match (before.removed_at, before.removed_by) {
        (None, _) if blocked => (Some(now()), Some(REMOVED_BY_OWNER)),
        (at, by) => (at, by),
    };
    let sql = format!("UPDATE {table} SET removed_at = $2, removed_by = $3 WHERE id = $1 AND removed_by = $4");
    sqlx::query(sqlx::AssertSqlSafe(sql))
        .bind(id)
        .bind(at)
        .bind(by)
        .bind(REMOVED_BY_MODERATION)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// The holders of the pictures in the responses to a prompt.
async fn pictures_below(tx: &mut Transaction<'_, Postgres>, prompt_id: Uuid) -> AppResult<Vec<String>> {
    let pictured: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM ask_prompt_responses WHERE prompt_id = $1 AND image_asset_id IS NOT NULL ORDER BY id",
    )
    .bind(prompt_id)
    .fetch_all(&mut **tx)
    .await?;
    Ok(pictured.into_iter().map(response_holder).collect())
}
