//! Whose words may go into somebody else's AI request, and asking people
//! about their own.
//!
//! One answer per person, not per recipient: the recipient is chosen by
//! whoever asks (the operator's provider, or a key of their own), and nobody
//! can list the providers of everyone they talk to. So the question says that,
//! and the answer is kept with its time and the wording it was given to. Only
//! an answer counts: there is no default, at any age. What somebody answered
//! while they were too young for an account is no answer, and nobody's yes is
//! used, and nobody is asked, while they cannot change it or are leaving
//! (`tokuly_identity::answers`).
//!
//! It covers their words, in messages and in notes, the pictures they sent that somebody shows the bot
//! (`super::sight`), and what they show the asker in the app that the
//! bot looks up for them (`super::tools`): their timetable, their pin on the map
//! with what they are doing, their name, and the places they made there.
//!
//! Every prompt that can hold another person's words asks
//! [`Chat::ai_message_use_allowed`] and sends what [`MessageUse::may_send`]
//! or [`MessageUse::sort`] lets through. What may be sent about somebody is
//! what they said yes to now and the asker may see now: an earlier answer of
//! the bot that drew on a lookup goes only while that lookup would still give
//! it ([`Origin::looked_up`]). Who was left out without ever having
//! been asked is asked in that conversation ([`Chat::note_ai_left_out`],
//! `ViewerState.ask_ai_message_use`).
use std::collections::{HashMap, HashSet};

use tokuly_core::prelude::*;
use tokuly_identity::Identity;
use tokuly_social::graph;

use super::tools::{LookedAgain, LookedUp};
use crate::{Chat, access, model::request};

/// The wording of the question asked today (the clients'
/// `AI_MESSAGE_USE_WORDING`, `packages/core/src/chat/ai-message-use.ts`).
/// Raised when the question comes to name something more that is sent, together
/// with [`MESSAGE_USE_COUNTS_FROM`]: whoever said yes is then asked again. 1 was
/// the switch from before answers were recorded.
pub(crate) const MESSAGE_USE_WORDING: i16 = 6;
/// The oldest wording a yes to which still counts. 3 came to name the timetable
/// and the place on the map that somebody shows the asker, and their name
/// with them; 4 what they are doing there (moving, asleep, since when) and the
/// places they made; 5 the pictures they sent that somebody shows Tokuly Bot; 6 their
/// notes, when somebody asks the bot below them. A yes to less is no yes to it. A no to less is a no to more:
/// it counts whatever it was given to, and nobody who said it is asked again.
pub(crate) const MESSAGE_USE_COUNTS_FROM: i16 = 6;

/// Somebody's answer to the question ([`message_use_answers`]).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct MessageUseAnswer {
    /// What they said; `None`: nothing that counts.
    pub said: Option<bool>,
    /// It holds today, and they may be asked (`tokuly_identity::answers::Answers::in_force`).
    in_force: bool,
}

impl MessageUseAnswer {
    /// Never answered, and may be asked.
    fn open(self) -> bool {
        self.in_force && self.said.is_none()
    }
}

/// The answers of `people`, each as far as it counts: the one reader of what
/// [`Chat::save_ai_consent`] stores. Whoever is missing has no account, or is a bot.
pub(crate) async fn message_use_answers(
    core: &Core,
    identity: &Identity,
    people: &[Uuid],
) -> AppResult<HashMap<Uuid, MessageUseAnswer>> {
    let stored: Vec<(Uuid, Option<bool>, i16, Option<Time>)> = sqlx::query_as(
        "SELECT user_id, allow_message_use, message_use_wording, message_use_answered_at FROM chat_ai_user_settings
         WHERE user_id = ANY($1) AND message_use_chosen",
    )
    .bind(people)
    .fetch_all(&core.db)
    .await?;
    let stored: HashMap<Uuid, _> =
        stored.into_iter().map(|(id, allow, wording, at)| (id, (allow, wording, at))).collect();
    let answers = identity.answers_of(people).await?;
    Ok(answers
        .into_iter()
        .map(|(id, answers)| {
            let said = stored
                .get(&id)
                .filter(|(_, _, at)| answers.counts(*at))
                .map(|(allow, wording, _)| (allow.unwrap_or(false), *wording))
                .filter(|(allow, wording)| !allow || *wording >= MESSAGE_USE_COUNTS_FROM)
                .map(|(allow, _)| allow);
            (id, MessageUseAnswer { said, in_force: answers.in_force() })
        })
        .collect())
}

/// The most earlier lookups made again for one question, the latest first. An answer that drew on
/// more is left out.
const LOOKED_UP_AGAIN: usize = 16;

/// Where a text comes from: all that has to hold for it to be sent.
#[derive(Debug, Clone, Default)]
pub(crate) struct Origin {
    /// Everyone whose words it may repeat, or whom it may tell something about.
    pub people: Vec<Uuid>,
    /// The lookups it drew on (an answer of the bot).
    pub looked_up: Vec<LookedUp>,
}

impl Origin {
    /// `more` is in the text as well.
    pub(crate) fn add(&mut self, more: Self) {
        self.people.extend(more.people);
        self.people.sort_unstable();
        self.people.dedup();
        LookedUp::merge(&mut self.looked_up, more.looked_up);
    }
}

impl From<Vec<Uuid>> for Origin {
    /// A text of `people` that no lookup is in.
    fn from(people: Vec<Uuid>) -> Self {
        Self { people, looked_up: Vec::new() }
    }
}

/// Whose words may go into one person's AI request.
pub(crate) struct MessageUse {
    /// Whose request it is: their own words are theirs to send.
    asker: Uuid,
    /// Said yes, and it holds today.
    allowed: HashSet<Uuid>,
    /// Never answered, and may be asked.
    unasked: HashSet<Uuid>,
    /// In a block with the asker, one way or the other.
    blocked: HashSet<Uuid>,
    /// The lookups the texts drew on, made again.
    looked_again: LookedAgain,
}

/// What may be sent, and whether anything was left out.
pub(crate) struct Sorted<T> {
    pub kept: Vec<T>,
    /// Something of other people was left out: for want of a yes or for a block, which read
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

    /// Those of `authors` who never answered and may be asked, for [`Chat::note_ai_left_out`].
    /// Not those in a block with the asker: nothing the asker does reaches them.
    pub(crate) fn to_ask(&self, authors: &[Uuid]) -> Vec<Uuid> {
        authors
            .iter()
            .copied()
            .filter(|author| *author != self.asker && self.unasked.contains(author) && !self.blocked.contains(author))
            .collect()
    }

    /// Sorts `items` by whether they may be sent. `origin`: where one comes
    /// from, or `None` when that is not known, which keeps it back. One whose lookup gives it no
    /// more goes without a word: nobody's yes is missing, and the asker's own screens say the same.
    pub(crate) fn sort<T>(&self, items: Vec<T>, origin: impl Fn(&T) -> Option<Origin>) -> Sorted<T> {
        let mut sorted = Sorted { kept: Vec::new(), left_out: false, to_ask: Vec::new() };
        for item in items {
            let origin = origin(&item);
            if let Some(origin) = origin.as_ref().filter(|origin| self.may_send(&origin.people)) {
                if origin.looked_up.iter().all(|one| self.looked_again.gives(one)) {
                    sorted.kept.push(item);
                }
                continue;
            }
            sorted.left_out = true;
            sorted.to_ask.extend(self.to_ask(&origin.unwrap_or_default().people));
        }
        sorted.to_ask.sort_unstable();
        sorted.to_ask.dedup();
        sorted
    }
}

impl Chat {
    /// What of `origins` may go into an AI request of `asker`: the one check for all of them (see
    /// the module). The latest come first.
    pub(crate) async fn ai_message_use_allowed<'a>(
        &self,
        asker: Uuid,
        origins: impl IntoIterator<Item = &'a Origin>,
    ) -> AppResult<MessageUse> {
        let mut others: HashSet<Uuid> = HashSet::new();
        let mut looked_up: Vec<LookedUp> = Vec::new();
        for origin in origins {
            others.extend(origin.people.iter().filter(|person| **person != asker));
            LookedUp::merge(&mut looked_up, origin.looked_up.iter().cloned());
        }
        looked_up.truncate(LOOKED_UP_AGAIN);
        let looked_again = self.look_again(asker, looked_up).await?;
        if others.is_empty() {
            let (allowed, unasked, blocked) = Default::default();
            return Ok(MessageUse { asker, allowed, unasked, blocked, looked_again });
        }
        let others: Vec<Uuid> = others.into_iter().collect();
        let answers = message_use_answers(&self.core, &self.identity, &others).await?;
        let who = |is: fn(&MessageUseAnswer) -> bool| {
            answers.iter().filter(|(_, answer)| is(answer)).map(|(id, _)| *id).collect()
        };
        let blocked = graph::blocked_ids_either(&self.core, asker).await?.into_iter().collect();
        Ok(MessageUse {
            asker,
            allowed: who(|a| a.in_force && a.said == Some(true)),
            unasked: who(|a| a.open()),
            blocked,
            looked_again,
        })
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

    /// What `user_id` answered, as they see it themselves; `None`: no answer that counts.
    pub(crate) async fn ai_message_use_answer(&self, user_id: Uuid) -> AppResult<Option<bool>> {
        let answers = message_use_answers(&self.core, &self.identity, &[user_id]).await?;
        Ok(answers.get(&user_id).and_then(|answer| answer.said))
    }

    /// Whether `user_id` is asked where [`question_open`]: they never answered and may be asked today.
    pub(crate) async fn ai_question_due(&self, user_id: Uuid) -> AppResult<bool> {
        let answers = message_use_answers(&self.core, &self.identity, &[user_id]).await?;
        Ok(answers.get(&user_id).is_some_and(|answer| answer.open()))
    }

    /// An AI was asked in a conversation and words of `people` were left out
    /// for want of their answer ([`MessageUse::to_ask`]): the members among them
    /// are asked there, once. Best effort: what the asker gets never waits
    /// or fails for it.
    pub(crate) async fn note_ai_left_out(&self, conversation_id: Uuid, people: &[Uuid]) {
        if people.is_empty() {
            return;
        }
        let noted: Result<Vec<Uuid>, sqlx::Error> = sqlx::query_scalar(
            "UPDATE chat_members m SET ai_left_out_at = now()
             WHERE m.conversation_id = $1 AND m.user_id = ANY($2) AND m.request_state = $3 AND m.ai_left_out_at IS NULL
             RETURNING m.user_id",
        )
        .bind(conversation_id)
        .bind(people)
        .bind(request::ACCEPTED)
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

/// Whether the member behind `me` is asked about it here, unless they answered.
pub(crate) fn question_open(me: &crate::model::MemberRow) -> bool {
    me.ai_left_out_at.is_some() && me.ai_question_put_off_at.is_none()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn words_go_only_with_the_yes_of_everyone_who_wrote_them() {
        let [asker, yes, no, silent, blocked, blocked_silent] = [(); 6].map(|()| Uuid::now_v7());
        let allowed = MessageUse {
            asker,
            allowed: HashSet::from([yes, blocked]),
            unasked: HashSet::from([silent, blocked_silent]),
            blocked: HashSet::from([blocked, blocked_silent]),
            looked_again: LookedAgain::default(),
        };
        let sorted = allowed.sort(
            vec![
                ("own", Some(vec![asker])),
                ("yes", Some(vec![yes])),
                ("both", Some(vec![asker, yes])),
                ("no", Some(vec![no])),
                ("silent", Some(vec![silent])),
                ("forward", Some(vec![yes, silent])),
                ("blocked", Some(vec![blocked])),
                ("blocked and silent", Some(vec![blocked_silent])),
                ("unknown", None),
            ],
            |(_, authors): &(&str, Option<Vec<Uuid>>)| authors.clone().map(Origin::from),
        );
        assert_eq!(sorted.kept.iter().map(|(name, _)| *name).collect::<Vec<_>>(), ["own", "yes", "both"]);
        assert!(sorted.left_out);
        assert_eq!(sorted.to_ask, [silent], "nobody who answered, or in a block with the asker, is asked");
        let only = |author| allowed.sort(vec![()], |()| Some(vec![author].into())).left_out;
        assert!(only(silent) && only(blocked) && !only(yes), "a block reads like a missing yes");
    }
}
