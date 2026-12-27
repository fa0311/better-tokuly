//! What happens to this domain's data when something elsewhere changes: an
//! account is deleted or banned, one user blocks another, moderation takes
//! content down, an upload is deleted. Plus the periodic purge.
//!
//! Every function here is the handler of an event that can arrive twice, so
//! each is safe to repeat.
//!
//! # What a sender's account does to what they sent
//!
//! Decided once, here, for every way an account can change:
//!
//! - **Suspended** (and reinstated): anonymous questions, responses and
//!   flames that were delivered stay exactly as they are, for their
//!   recipient and wherever an answer made them public. Only what carries
//!   the sender's name is hidden while the suspension lasts (the lists do
//!   that themselves, see `senders::signed_by_suspended`; the stored counts
//!   are told, see [`note_standing`]), and what was not
//!   delivered yet never is (`delivery.rs`). A single item that has to go
//!   is taken down by moderation, like any other.
//! - **Deleted**: everything they sent stays with its recipient, text and
//!   picture, without the name: a signed item becomes an anonymous one.
//!   Blocks made of them stay, pointing at nobody, and flames keep the
//!   hints they were sold with.
//! - **Blocked by the recipient**: anonymous items stay; signed ones that
//!   are still waiting are withdrawn ([`Ask::on_user_blocked`]).
//!
//! The rule behind all three: if an anonymous item appeared, disappeared or
//! changed when something happened to an account, whoever noticed both
//! would know who sent it.
use sqlx::{Postgres, Transaction};
use tokuly_core::{jobs::Turns, outbound, prelude::*};
use tokuly_media::assets;
use tokuly_proto::common::SubjectType;
use tokuly_social::events::BlockChanged;

use crate::{
    Ask,
    answers::{SEARCH_KIND, answer_holder, question_holder, search_doc},
    events::ContentRemoved,
    moderated,
    prompts::response_holder,
    questions::{QuestionRow, REMOVED_BY_MODERATION, REMOVED_BY_OWNER, in_box, question_columns},
    subjects::SUBJECT_TYPES,
    unnamed_uploads,
};

/// Days a finished round is kept (its questions steer the next rounds).
const ROUND_RETENTION_DAYS: i32 = 30;

/// SQL condition for "this answer has a search document": a public answer
/// in the box.
macro_rules! indexed {
    () => {
        concat!("q.folder = 2 AND q.answer_audience = 1 AND ", in_box!())
    };
}

/// Marks what `user_id` sent under their name with whether they are suspended,
/// which takes it out of the stored counts or back in. The account is read, not
/// the event, and one at a time: told late or in the wrong order, the last one
/// still leaves the state there is.
async fn note_standing(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
        .bind(format!("ask:standing:{user_id}"))
        .execute(&mut **tx)
        .await?;
    for sql in [
        "UPDATE ask_questions i SET sender_suspended = u.banned_at IS NOT NULL FROM users u
         WHERE u.id = $1 AND i.sender_id = u.id AND i.signed AND i.sender_suspended <> (u.banned_at IS NOT NULL)",
        "UPDATE ask_prompt_responses i SET sender_suspended = u.banned_at IS NOT NULL FROM users u
         WHERE u.id = $1 AND i.sender_id = u.id AND i.signed AND i.sender_suspended <> (u.banned_at IS NOT NULL)",
    ] {
        sqlx::query(sql).bind(user_id).execute(&mut **tx).await?;
    }
    Ok(())
}

impl Ask {
    /// `identity.user.deleted`: the user's box, answers, prompts, rounds and
    /// received flames go. What they sent to others stays where it is, as
    /// it is, with nothing left that points back to them.
    pub(crate) async fn on_user_deleted(&self, user_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        unnamed_uploads::erase(&mut tx, user_id).await?;

        // Their box, with its answers.
        let received: Vec<(Uuid, bool, bool, bool)> = sqlx::query_as(concat!(
            "SELECT q.id, (",
            indexed!(),
            "), q.image_asset_id IS NOT NULL, q.answer_image_asset_id IS NOT NULL FROM ask_questions q WHERE q.owner_id = $1"
        ))
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        for (question_id, indexed, has_image, has_answer_image) in received {
            if indexed {
                outbound::unindex(&mut *tx, SEARCH_KIND, question_id).await?;
            }
            if has_image {
                assets::detach_holder(&mut tx, &question_holder(question_id)).await?;
            }
            if has_answer_image {
                assets::detach_holder(&mut tx, &answer_holder(question_id)).await?;
            }
        }
        sqlx::query("DELETE FROM ask_questions WHERE owner_id = $1").bind(user_id).execute(&mut *tx).await?;

        // Questions they sent stay, text and picture, without the name. (A
        // picture that went with the account would mark the question as
        // sent by whoever just left; the media domain keeps an upload for
        // as long as something holds it.)
        sqlx::query("UPDATE ask_questions SET sender_id = NULL, signed = false WHERE sender_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;

        // Blocks they made go; blocks made of them stay, pointing at nobody
        // (a block that vanished would tell its owner that the sender left).
        sqlx::query("DELETE FROM ask_sender_blocks WHERE owner_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("UPDATE ask_sender_blocks SET sender_id = NULL WHERE sender_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;

        // Their prompts go with every response; responses they sent stay,
        // like their questions.
        let pictured: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM ask_prompt_responses WHERE owner_id = $1 AND image_asset_id IS NOT NULL",
        )
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        for response_id in pictured {
            assets::detach_holder(&mut tx, &response_holder(response_id)).await?;
        }
        sqlx::query("DELETE FROM ask_prompts WHERE owner_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("UPDATE ask_prompt_responses SET sender_id = NULL, signed = false WHERE sender_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;

        // Flames they received go; compliments they gave stay with whoever got them.
        sqlx::query("DELETE FROM ask_flames WHERE receiver_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("UPDATE ask_flames SET sender_id = NULL WHERE sender_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;

        // Only now that no item has them: a look of staff at one was waited for above.
        moderated::erase(&mut tx, user_id).await?;

        sqlx::query("DELETE FROM ask_rounds WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM ask_poll_exposure WHERE user_id = $1 OR friend_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("DELETE FROM ask_settings WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        // Staff records keep their rows without the name.
        sqlx::query("UPDATE ask_poll_questions SET created_by = NULL WHERE created_by = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(())
    }

    /// `identity.user.banned` / `identity.user.unbanned`: keeps the numbers
    /// everyone is shown and the search index in step with what the Q&A pages show, which is: nothing from
    /// the box of a suspended account, and no question a suspended account
    /// asked under its name. Answers to what it asked anonymously stay
    /// where they are (see the module documentation).
    pub(crate) async fn on_ban_changed(&self, user_id: Uuid, banned: bool) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        note_standing(&mut tx, user_id).await?;
        if banned {
            let hidden: Vec<Uuid> = sqlx::query_scalar(
                "SELECT id FROM ask_questions
                 WHERE (owner_id = $1 OR (signed AND sender_id = $1))
                   AND folder = 2 AND answer_audience = 1 AND removed_at IS NULL",
            )
            .bind(user_id)
            .fetch_all(&mut *tx)
            .await?;
            for question_id in hidden {
                outbound::unindex(&mut *tx, SEARCH_KIND, question_id).await?;
            }
        } else {
            let shown: Vec<QuestionRow> = sqlx::query_as(concat!(
                "SELECT ",
                question_columns!(),
                " FROM ask_questions q
                  WHERE (q.owner_id = $2 OR (q.signed AND q.sender_id = $2)) AND ",
                indexed!(),
                " AND EXISTS (SELECT 1 FROM users o WHERE o.id = q.owner_id AND o.banned_at IS NULL AND o.deleted_at IS NULL)"
            ))
            .bind(None::<Uuid>)
            .bind(user_id)
            .fetch_all(&mut *tx)
            .await?;
            for answer in &shown {
                outbound::index(&mut *tx, search_doc(answer)).await?;
            }
        }
        tx.commit().await?;
        Ok(())
    }

    /// `social.user.blocked`: what the two sent each other **under their
    /// names** and that is still waiting is withdrawn, and what this domain
    /// remembers about their friendship is forgotten.
    ///
    /// Anonymous items are left exactly where they are, on purpose. If a
    /// block made the blocked person's anonymous questions disappear, the
    /// blocker could find out who wrote a question by blocking suspects one
    /// at a time. From now on the blocked person cannot reach the box at
    /// all (`BOX_NOT_FOUND`), like the rest of the blocker's profile.
    pub(crate) async fn on_user_blocked(&self, event: BlockChanged) -> AppResult<()> {
        let (a, b) = (event.user_id, event.blocked_id);
        sqlx::query(
            "UPDATE ask_questions SET removed_at = now(), removed_by = $3
             WHERE signed AND folder <> 2 AND removed_at IS NULL
               AND ((owner_id = $1 AND sender_id = $2) OR (owner_id = $2 AND sender_id = $1))",
        )
        .bind(a)
        .bind(b)
        .bind(REMOVED_BY_OWNER)
        .execute(&self.core.db)
        .await?;
        sqlx::query(
            "UPDATE ask_prompt_responses SET removed_at = now(), removed_by = $3, published_at = NULL
             WHERE signed AND removed_at IS NULL
               AND ((owner_id = $1 AND sender_id = $2) OR (owner_id = $2 AND sender_id = $1))",
        )
        .bind(a)
        .bind(b)
        .bind(REMOVED_BY_OWNER)
        .execute(&self.core.db)
        .await?;
        self.forget_pair(a, b).await
    }

    /// `admin.content.removed`: a moderator took a question, a prompt or a
    /// prompt response down. It is gone for everyone, its sender included, and
    /// whether for what was asked or for what was answered: the page of an
    /// answer shows both, and neither is left without the other.
    /// An ID we do not know, or one that was taken down before, is done.
    pub(crate) async fn on_content_removed(&self, event: ContentRemoved) -> AppResult<()> {
        if !SUBJECT_TYPES.iter().any(|kind| *kind as i32 == event.subject_type) {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        let question: Option<QuestionRow> = sqlx::query_as(concat!(
            "SELECT ",
            question_columns!(),
            " FROM ask_questions q WHERE q.id = $2 AND q.removed_by IS DISTINCT FROM $3 FOR UPDATE"
        ))
        .bind(None::<Uuid>)
        .bind(event.subject_id)
        .bind(REMOVED_BY_MODERATION)
        .fetch_optional(&mut *tx)
        .await?;
        if let Some(question) = question {
            sqlx::query(
                "UPDATE ask_questions SET removed_at = COALESCE(removed_at, now()), removed_by = $2 WHERE id = $1",
            )
            .bind(question.id)
            .bind(REMOVED_BY_MODERATION)
            .execute(&mut *tx)
            .await?;
            if question.is_answered() {
                self.retract_answer(&mut tx, &question, None).await?;
            }
            // The upload is no longer shown anywhere; let the media domain collect it.
            assets::detach_holder(&mut tx, &question_holder(question.id)).await?;
            assets::detach_holder(&mut tx, &answer_holder(question.id)).await?;
            tx.commit().await?;
            return Ok(());
        }
        drop(tx);
        self.take_down_prompt_content(event.subject_id).await
    }

    /// `media.asset.deleted`: an image we show no longer exists.
    pub(crate) async fn on_asset_deleted(&self, asset_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        unnamed_uploads::forget(&mut tx, asset_id).await?;
        sqlx::query("UPDATE ask_questions SET image = NULL, image_asset_id = NULL WHERE image_asset_id = $1")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE ask_prompt_responses SET image = NULL, image_asset_id = NULL WHERE image_asset_id = $1")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
        let answers: Vec<QuestionRow> = sqlx::query_as(concat!(
            "SELECT ",
            question_columns!(),
            " FROM ask_questions q WHERE q.answer_image_asset_id = $2 FOR UPDATE"
        ))
        .bind(None::<Uuid>)
        .bind(asset_id)
        .fetch_all(&mut *tx)
        .await?;
        for answer in answers {
            let image_was_all = answer.answer_text.is_empty() && answer.answer_stamp_id.is_none();
            if image_was_all {
                // Nothing is left of the answer: the question is unanswered again.
                sqlx::query(
                    "UPDATE ask_questions
                     SET folder = 1, answer_image = NULL, answer_image_asset_id = NULL, answer_audience = 0, answered_at = NULL, answer_edited_at = NULL,
                         like_count = 0, comment_count = 0
                     WHERE id = $1",
                )
                .bind(answer.id)
                .execute(&mut *tx)
                .await?;
                if answer.is_answered() {
                    self.retract_answer(&mut tx, &answer, None).await?;
                    outbound::subject_emptied(&mut *tx, SubjectType::SUBJECT_TYPE_QUESTION, answer.id).await?;
                }
            } else {
                let updated: QuestionRow = sqlx::query_as(concat!(
                    "UPDATE ask_questions q SET answer_image = NULL, answer_image_asset_id = NULL WHERE q.id = $2 RETURNING ",
                    question_columns!()
                ))
                .bind(None::<Uuid>)
                .bind(answer.id)
                .fetch_one(&mut *tx)
                .await?;
                if updated.is_public() {
                    outbound::index(&mut *tx, search_doc(&updated)).await?;
                }
            }
        }
        tx.commit().await?;
        Ok(())
    }

    /// The periodic purge: erases what was only kept for moderators
    /// (deleted, withdrawn and taken-down questions and prompt responses;
    /// deleted prompts) once the retention has passed, and old
    /// rounds. Returns how many rows went. Only here is `subject.deleted`
    /// emitted: until then the rows answer reports.
    ///
    /// The retention counts from the day something was removed, not the
    /// day it was written: a question taken down after a year is kept for
    /// moderators as long as one taken down the day it arrived.
    ///
    /// Each goes in a transaction of its own, so that one that cannot be
    /// erased keeps no other here longer than its retention.
    pub async fn purge(&self) -> AppResult<u64> {
        let (db, retention) = (&self.core.db, self.retention_days());
        let mut purged = 0;
        let mut turns = Turns::new("purging what was removed from a question box");
        let questions: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM ask_questions WHERE removed_at < now() - make_interval(days => $1) ORDER BY removed_at",
        )
        .bind(retention)
        .fetch_all(db)
        .await?;
        for id in questions {
            purged += u64::from(turns.took(id, self.purge_question(id).await).unwrap_or(false));
        }
        // Responses: the ones removed themselves, and the ones
        // of prompts that were deleted long enough ago.
        let responses: Vec<Uuid> = sqlx::query_scalar(
            "SELECT r.id FROM ask_prompt_responses r JOIN ask_prompts p ON p.id = r.prompt_id
             WHERE r.removed_at < now() - make_interval(days => $1) OR p.removed_at < now() - make_interval(days => $1)",
        )
        .bind(retention)
        .fetch_all(db)
        .await?;
        for id in responses {
            purged += u64::from(turns.took(id, self.purge_response(id).await).unwrap_or(false));
        }
        // A prompt goes after its responses: one that is still there would go
        // with it without a word.
        let prompts: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM ask_prompts p WHERE removed_at < now() - make_interval(days => $1)
             AND NOT EXISTS (SELECT 1 FROM ask_prompt_responses r WHERE r.prompt_id = p.id)",
        )
        .bind(retention)
        .fetch_all(db)
        .await?;
        for id in prompts {
            purged += u64::from(turns.took(id, self.purge_prompt(id).await).unwrap_or(false));
        }
        // One whose reward is still owed stays until it is paid. One that earned nothing owes nothing, also when
        // the process stopped before that was written down.
        let rounds = sqlx::query(
            "DELETE FROM ask_rounds WHERE completed_at < now() - make_interval(days => $1)
             AND (rewarded_at IS NOT NULL OR reward_coins = 0)",
        )
        .bind(ROUND_RETENTION_DAYS)
        .execute(db)
        .await
        .map_err(AppError::from);
        purged += turns.took("rounds", rounds).map_or(0, |rounds| rounds.rows_affected());
        turns.end().map(|()| purged)
    }

    /// Erases one removed question; false if somebody else has it.
    async fn purge_question(&self, id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let gone: Option<(bool, bool)> = sqlx::query_as(
            "DELETE FROM ask_questions
             WHERE id = (SELECT id FROM ask_questions WHERE id = $1 AND removed_at IS NOT NULL FOR UPDATE SKIP LOCKED)
             RETURNING image_asset_id IS NOT NULL, answer_image_asset_id IS NOT NULL",
        )
        .bind(id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some((had_image, had_answer_image)) = gone else { return Ok(false) };
        if had_image {
            assets::detach_holder(&mut tx, &question_holder(id)).await?;
        }
        if had_answer_image {
            assets::detach_holder(&mut tx, &answer_holder(id)).await?;
        }
        for kind in SUBJECT_TYPES {
            outbound::subject_deleted(&mut *tx, kind, id).await?;
        }
        tx.commit().await?;
        Ok(true)
    }

    /// Erases one response to a prompt; false if somebody else has it.
    async fn purge_response(&self, id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let gone: Option<bool> = sqlx::query_scalar(
            "DELETE FROM ask_prompt_responses
             WHERE id = (SELECT r.id FROM ask_prompt_responses r JOIN ask_prompts p ON p.id = r.prompt_id
                         WHERE r.id = $1 AND (r.removed_at IS NOT NULL OR p.removed_at IS NOT NULL)
                         FOR UPDATE OF r SKIP LOCKED)
             RETURNING image_asset_id IS NOT NULL",
        )
        .bind(id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(had_image) = gone else { return Ok(false) };
        if had_image {
            assets::detach_holder(&mut tx, &response_holder(id)).await?;
        }
        for kind in SUBJECT_TYPES {
            outbound::subject_deleted(&mut *tx, kind, id).await?;
        }
        tx.commit().await?;
        Ok(true)
    }

    /// Erases one deleted prompt that has no responses left.
    async fn purge_prompt(&self, id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let gone = sqlx::query(
            "DELETE FROM ask_prompts p WHERE id = $1 AND removed_at IS NOT NULL
             AND NOT EXISTS (SELECT 1 FROM ask_prompt_responses r WHERE r.prompt_id = p.id)",
        )
        .bind(id)
        .execute(&mut *tx)
        .await?;
        if gone.rows_affected() == 0 {
            return Ok(false);
        }
        outbound::subject_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_QUESTION, id).await?;
        tx.commit().await?;
        Ok(true)
    }
}
