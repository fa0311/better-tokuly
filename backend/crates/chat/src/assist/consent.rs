//! Whose words may go into somebody else's AI request, and asking people
//! about their own.
//!
//! One answer per person, not per recipient: the recipient is chosen by
//! whoever asks (the operator's provider, or a key of their own), and nobody
//! can list the providers of everyone they talk to. So the question says that,
//! and the answer is kept with its time and the wording it was given to. Only
//! an answer counts: there is no default, at any age.
//!
//! Every prompt that can hold another person's words asks
//! [`Chat::ai_message_use_allowed`] and sends what [`MessageUse::may_send`]
//! or [`MessageUse::sort`] lets through. Who was left out without ever having
//! been asked is asked in that conversation ([`Chat::note_ai_left_out`],
//! `ViewerState.ask_ai_message_use`).
use std::collections::HashSet;

use tokuly_core::prelude::*;
use tokuly_social::graph;

use crate::{Chat, access, model::request};

/// The wording of the question asked today (the clients'
/// `AI_MESSAGE_USE_WORDING`, `packages/core/src/chat/ai-message-use.ts`).
/// Raised when the question comes to name something more that is sent, together
/// with [`MESSAGE_USE_COUNTS_FROM`]: everyone is then asked again. 1 was the
/// switch from before answers were recorded.
pub(crate) const MESSAGE_USE_WORDING: i16 = 2;
/// The oldest wording whose answers still count. Whoever set the switch
/// themselves (wording 1) keeps that choice.
pub(crate) const MESSAGE_USE_COUNTS_FROM: i16 = 1;

/// Whose words may go into one person's AI request.
pub(crate) struct MessageUse {
    /// Whose request it is: their own words are theirs to send.
    asker: Uuid,
    /// Said yes.
    allowed: HashSet<Uuid>,
    /// In a block with the asker, one way or the other.
    blocked: HashSet<Uuid>,
}

/// What may be sent, and whether anything was left out.
pub(crate) struct Sorted<T> {
    pub kept: Vec<T>,
    /// Something was left out: for want of a yes or for a block, which read
    /// the same (leaving a block unsaid would tell it apart), and never how
    /// much: in a group a number could be matched to who wrote that many.
    pub left_out: bool,
    /// Who is asked about it ([`MessageUse::to_ask`]).
    pub to_ask: Vec<Uuid>,
}

impl MessageUse {
    /// Whether words that all of `authors` wrote may be sent: every one of
    /// them, the asker aside, said yes and is in no block with the asker.
    pub(crate) fn may_send(&self, authors: &[Uuid]) -> bool {
        authors
            .iter()
            .all(|author| *author == self.asker || (self.allowed.contains(author) && !self.blocked.contains(author)))
    }

    /// Those of `authors` who did not say yes, for [`Chat::note_ai_left_out`].
    /// Not those in a block with the asker: nothing the asker does reaches them.
    pub(crate) fn to_ask(&self, authors: &[Uuid]) -> Vec<Uuid> {
        authors
            .iter()
            .copied()
            .filter(|author| *author != self.asker && !self.allowed.contains(author) && !self.blocked.contains(author))
            .collect()
    }

    /// Sorts `items` by whether they may be sent. `authors`: everyone who
    /// wrote one, or `None` when that is not known, which keeps it back.
    pub(crate) fn sort<T>(&self, items: Vec<T>, authors: impl Fn(&T) -> Option<Vec<Uuid>>) -> Sorted<T> {
        let mut sorted = Sorted { kept: Vec::new(), left_out: false, to_ask: Vec::new() };
        for item in items {
            let people = authors(&item);
            if people.as_ref().is_some_and(|people| self.may_send(people)) {
                sorted.kept.push(item);
                continue;
            }
            sorted.left_out = true;
            sorted.to_ask.extend(self.to_ask(&people.unwrap_or_default()));
        }
        sorted.to_ask.sort_unstable();
        sorted.to_ask.dedup();
        sorted
    }
}

impl Chat {
    /// Whose of `authors`' words may go into an AI request of `asker`: the one
    /// check for all of them (see the module).
    pub(crate) async fn ai_message_use_allowed(
        &self,
        asker: Uuid,
        authors: impl IntoIterator<Item = Uuid>,
    ) -> AppResult<MessageUse> {
        let others: HashSet<Uuid> = authors.into_iter().filter(|author| *author != asker).collect();
        if others.is_empty() {
            return Ok(MessageUse { asker, allowed: HashSet::new(), blocked: HashSet::new() });
        }
        let allowed: Vec<Uuid> = sqlx::query_scalar(
            "SELECT user_id FROM chat_ai_user_settings
             WHERE user_id = ANY($1) AND message_use_chosen AND allow_message_use AND message_use_wording >= $2",
        )
        .bind(others.into_iter().collect::<Vec<_>>())
        .bind(MESSAGE_USE_COUNTS_FROM)
        .fetch_all(&self.core.db)
        .await?;
        let blocked = graph::blocked_ids_either(&self.core, asker).await?.into_iter().collect();
        Ok(MessageUse { asker, allowed: allowed.into_iter().collect(), blocked })
    }

    /// Stores `user_id`'s answer with the `wording` they were shown (an app
    /// from before wordings were named showed the first). A yes to any other
    /// than today's is refused; a no is always taken.
    pub(crate) async fn save_ai_consent(&self, user_id: Uuid, allow: bool, wording: i32) -> AppResult<()> {
        ensure!(
            !allow || wording == i32::from(MESSAGE_USE_WORDING),
            precondition,
            "AI_QUESTION_OUTDATED",
            "the question about AI and your messages reads differently now; read it again"
        );
        sqlx::query(
            "INSERT INTO chat_ai_user_settings
                (user_id, allow_message_use, message_use_chosen, message_use_wording, message_use_answered_at)
             VALUES ($1, $2, true, $3, now())
             ON CONFLICT (user_id) DO UPDATE SET allow_message_use = EXCLUDED.allow_message_use,
                message_use_chosen = true, message_use_wording = EXCLUDED.message_use_wording,
                message_use_answered_at = EXCLUDED.message_use_answered_at, updated_at = now()",
        )
        .bind(user_id)
        .bind(allow)
        .bind(i16::try_from(wording).unwrap_or(MESSAGE_USE_WORDING).clamp(1, MESSAGE_USE_WORDING))
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// Whether `user_id` answered, in a wording that still counts.
    pub(crate) async fn ai_message_use_answered(&self, user_id: Uuid) -> AppResult<bool> {
        Ok(self.ai_user_settings(user_id).await?.message_use.is_some())
    }

    /// An AI was asked in a conversation and words of `people` were left out
    /// for want of their consent: the members among them who never answered
    /// are asked there, once. Best effort: what the asker gets never waits
    /// or fails for it.
    pub(crate) async fn note_ai_left_out(&self, conversation_id: Uuid, people: &[Uuid]) {
        if people.is_empty() {
            return;
        }
        let noted: Result<Vec<Uuid>, sqlx::Error> = sqlx::query_scalar(
            "UPDATE chat_members m SET ai_left_out_at = now()
             FROM users u
             WHERE m.conversation_id = $1 AND m.user_id = ANY($2) AND m.request_state = $3 AND m.ai_left_out_at IS NULL
               AND u.id = m.user_id AND NOT u.bot
               AND NOT EXISTS (SELECT 1 FROM chat_ai_user_settings s
                               WHERE s.user_id = m.user_id AND s.message_use_chosen AND s.message_use_wording >= $4)
             RETURNING m.user_id",
        )
        .bind(conversation_id)
        .bind(people)
        .bind(request::ACCEPTED)
        .bind(MESSAGE_USE_COUNTS_FROM)
        .fetch_all(&self.core.db)
        .await;
        match noted {
            Ok(asked) => {
                for user_id in asked {
                    self.push_conversation_to(conversation_id, user_id).await;
                }
            }
            Err(e) => tracing::warn!(%conversation_id, error = %e, "the people an AI request left out were not noted"),
        }
    }

    /// "Not now" in one conversation: not asked there again.
    pub(crate) async fn put_off_ai_question(&self, user_id: Uuid, conversation_id: Uuid) -> AppResult<access::Access> {
        self.access(user_id, conversation_id).await?;
        sqlx::query(
            "UPDATE chat_members SET ai_question_put_off_at = now()
             WHERE conversation_id = $1 AND user_id = $2 AND ai_question_put_off_at IS NULL",
        )
        .bind(conversation_id)
        .bind(user_id)
        .execute(&self.core.db)
        .await?;
        // Their other devices let go of the question too.
        self.push_conversation_to(conversation_id, user_id).await;
        self.access(user_id, conversation_id).await
    }
}

/// `UserSettings::message_use` from its columns: the answer, if one counts.
pub(crate) fn counted_answer(allow: Option<bool>, wording: Option<i16>) -> Option<bool> {
    wording.filter(|wording| *wording >= MESSAGE_USE_COUNTS_FROM).map(|_| allow.unwrap_or(false))
}

/// Whether the member behind `me` is asked about it here, unless they answered.
pub(crate) fn question_open(me: &crate::model::MemberRow) -> bool {
    me.ai_left_out_at.is_some() && me.ai_question_put_off_at.is_none()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn words_go_only_with_the_yes_of_everyone_who_wrote_them() {
        let [asker, yes, silent, blocked, blocked_silent] = [(); 5].map(|()| Uuid::now_v7());
        let allowed = MessageUse {
            asker,
            allowed: HashSet::from([yes, blocked]),
            blocked: HashSet::from([blocked, blocked_silent]),
        };
        let sorted = allowed.sort(
            vec![
                ("own", Some(vec![asker])),
                ("yes", Some(vec![yes])),
                ("both", Some(vec![asker, yes])),
                ("silent", Some(vec![silent])),
                ("forward", Some(vec![yes, silent])),
                ("blocked", Some(vec![blocked])),
                ("blocked and silent", Some(vec![blocked_silent])),
                ("unknown", None),
            ],
            |(_, authors)| authors.clone(),
        );
        assert_eq!(sorted.kept.iter().map(|(name, _)| *name).collect::<Vec<_>>(), ["own", "yes", "both"]);
        assert!(sorted.left_out);
        assert_eq!(sorted.to_ask, [silent], "nobody in a block with the asker is asked");
        let only = |author| allowed.sort(vec![()], |()| Some(vec![author])).left_out;
        assert!(only(silent) && only(blocked) && !only(yes), "a block reads like a missing yes");
    }

    #[test]
    fn an_answer_counts_from_the_oldest_wording_that_does() {
        assert_eq!(counted_answer(Some(true), None), None, "a stored default is no answer");
        assert_eq!(counted_answer(Some(true), Some(MESSAGE_USE_COUNTS_FROM - 1)), None);
        assert_eq!(counted_answer(Some(true), Some(MESSAGE_USE_COUNTS_FROM)), Some(true));
        assert_eq!(counted_answer(Some(false), Some(MESSAGE_USE_WORDING)), Some(false));
    }
}
