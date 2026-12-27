//! The subject resolvers: how questions, prompts and prompt responses look
//! to the generic domains (comments, likes, bookmarks, reports, takedowns).
//!
//! # Whose it is follows from the type
//!
//! A question and its answer have one ID and two authors, and a response to a
//! prompt is its sender's until who asked for it puts it on the prompt's page.
//! So there are two types, and each belongs to one person whatever becomes of
//! the item and whoever is looking:
//!
//! - `SUBJECT_TYPE_QUESTION` ([`Shown`]): what the person of the box or the
//!   prompt wrote or shows. An answer (with the question above it), a prompt,
//!   a response on the prompt's page. Theirs, by name; likes and comments are
//!   of this type. A question without an answer is none.
//! - `SUBJECT_TYPE_RECEIVED_QUESTION` ([`Received`]): what somebody sent
//!   them, as they got it. It belongs to whoever sent it, and the resolver
//!   says so to nobody (the nil UUID), staff included.
//!
//! Each has its own cases and takedowns: a report of what was asked is never
//! in one case with a report of what was answered.
//!
//! # Why a sender is never named here
//!
//! The generic domains hide a subject from anyone in a block with its owner. If
//! the recipient of an anonymous question were told (even only internally)
//! that its owner is the sender, they could find the sender out by blocking
//! people one at a time and watching the question disappear.
//!
//! A case or a takedown reaches the account that wrote it through
//! `moderated.rs`, as its hidden owner: site moderation shows that account to
//! a moderator who is not involved and to nobody who is. That staff opened the
//! item is in the audit log, on a day the two people involved are not told.
//!
//! A moderator who is the recipient or the sender of something is treated
//! as that, not as staff: nobody moderates their own box.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use tokuly_core::{
    prelude::*,
    staff_looks::{Look, LookKind, SiteRole},
    subject::{Numbers, Seen, SubjectInfo, SubjectResolver},
    takedown,
    text::excerpt,
};
use tokuly_media::assets::image_from_json;
use tokuly_proto::common::SubjectType;
use tokuly_social::graph;

use crate::{
    moderated,
    prompts::{prompt_path, response_in_box},
    questions::{ANSWERED, FRIENDS, PUBLIC, REMOVED_BY_MODERATION, in_box, question_path},
};

/// `SubjectInfo::owner_id` of what was received, for anybody who asks: no
/// notifications, no moderation rights, no block check.
const NO_OWNER: Uuid = Uuid::nil();
/// Characters of a text used as a subject's title in reports and notices.
const TITLE_CHARS: usize = 80;

/// What a question or a response to a prompt is to the generic domains: what
/// its recipient shows, and what they got.
pub(crate) const SUBJECT_TYPES: [SubjectType; 2] =
    [SubjectType::SUBJECT_TYPE_QUESTION, SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION];

/// Registers the resolvers. Called once from `Ask::new`.
pub(crate) fn register(core: &Core) {
    core.subjects.register(SubjectType::SUBJECT_TYPE_QUESTION, Arc::new(Shown(Items { core: core.clone() })));
    core.subjects
        .register(SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION, Arc::new(Received(Items { core: core.clone() })));
}

/// `SUBJECT_TYPE_QUESTION`: the recipient's.
struct Shown(Items);

/// `SUBJECT_TYPE_RECEIVED_QUESTION`: the sender's, whom it names to nobody.
struct Received(Items);

/// The rows both are about.
struct Items {
    core: Core,
}

/// Who is looking at a subject.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Viewer {
    /// The person it was sent to (the box or prompt owner).
    Recipient,
    /// The person who sent it.
    Sender,
    /// A moderator or admin who is neither of the two.
    Staff,
    /// A friend of the recipient.
    Friend,
    /// Anyone else, signed in or not.
    Other,
}

/// What the resolver answers for.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Item {
    Question,
    Prompt,
    PromptResponse,
}

impl Item {
    /// The target's type in the audit log, the same names `AskModerationService` writes.
    fn kind(self) -> &'static str {
        match self {
            Self::Question => "question",
            Self::Prompt => "prompt",
            Self::PromptResponse => "prompt_response",
        }
    }
}

/// The facts about a question the decisions need.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct QuestionFacts {
    /// In the recipient's box now (`questions::in_box`).
    pub in_box: bool,
    /// Removed by moderation: gone for everyone.
    pub taken_down: bool,
    pub answered: bool,
    /// `tokuly.ask.v1.AnswerAudience` of the answer.
    pub audience: i16,
}

impl QuestionFacts {
    /// On the Q&A page, for whoever its audience includes: what can be liked
    /// and commented on. On a private answer nobody but the asker could, so
    /// an interaction would name them.
    fn published(&self) -> bool {
        self.in_box && self.answered && (self.audience == PUBLIC || self.audience == FRIENDS)
    }
}

/// Whether `viewer` gets to see the answer to a question.
pub(crate) fn shows_answer(viewer: Viewer, facts: QuestionFacts) -> bool {
    if facts.taken_down || !facts.in_box || !facts.answered {
        return false;
    }
    match viewer {
        Viewer::Recipient | Viewer::Sender | Viewer::Staff => true,
        Viewer::Friend => facts.published(),
        Viewer::Other => facts.published() && facts.audience == PUBLIC,
    }
}

/// The facts about a prompt response the decisions need.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct ResponseFacts {
    /// In the prompt owner's view now (`prompts::response_in_box`), and its
    /// prompt still exists.
    pub in_box: bool,
    pub taken_down: bool,
    /// On the prompt's page (published and not held).
    pub published: bool,
}

/// Whether `viewer` gets to see a response on the prompt's page. For its
/// sender these are their own words: nothing to report.
pub(crate) fn shows_response(viewer: Viewer, facts: ResponseFacts) -> bool {
    !facts.taken_down
        && facts.in_box
        && facts.published
        && matches!(viewer, Viewer::Recipient | Viewer::Staff | Viewer::Friend)
}

/// Whether `viewer` gets to see something as it was sent. Its recipient does
/// from the moment it was delivered (`received`), whatever became of it since:
/// answered, on their page, deleted by them, taken back by its sender.
/// Withdrawing abuse must not put it out of a report's reach. A guessed ID of
/// what never arrived is not found. Staff find all of it; its sender has
/// nothing to report in their own words.
pub(crate) fn shows_received(viewer: Viewer, received: bool, taken_down: bool) -> bool {
    !taken_down
        && match viewer {
            Viewer::Recipient => received,
            Viewer::Staff => true,
            Viewer::Sender | Viewer::Friend | Viewer::Other => false,
        }
}

#[derive(sqlx::FromRow)]
struct QuestionSubject {
    id: Uuid,
    owner_id: Uuid,
    text: String,
    answer_text: String,
    answer_image: Option<serde_json::Value>,
    in_box: bool,
    taken_down: bool,
    answered: bool,
    audience: i16,
    sent_by_viewer: bool,
}

impl QuestionSubject {
    /// The answer in a line: the subject is what the recipient wrote, and a
    /// case or a notice must not give the question for it.
    fn title(&self) -> String {
        match self.answer_text.is_empty() {
            true => excerpt(&format!("Re: {}", self.text), TITLE_CHARS),
            false => excerpt(&self.answer_text, TITLE_CHARS),
        }
    }

    fn facts(&self) -> QuestionFacts {
        QuestionFacts {
            in_box: self.in_box,
            taken_down: self.taken_down,
            answered: self.answered,
            audience: self.audience,
        }
    }
}

#[derive(sqlx::FromRow)]
struct PromptSubject {
    owner_id: Uuid,
    text: String,
}

#[derive(sqlx::FromRow)]
struct ResponseSubject {
    owner_id: Uuid,
    prompt_id: Uuid,
    text: String,
    in_box: bool,
    taken_down: bool,
    published: bool,
    sent_by_viewer: bool,
}

/// A question or a response as it was sent.
#[derive(sqlx::FromRow)]
struct ReceivedSubject {
    owner_id: Uuid,
    /// The prompt a response is to.
    prompt_id: Option<Uuid>,
    text: String,
    received: bool,
    taken_down: bool,
    sent_by_viewer: bool,
}

/// Who asks, and whether they ask as site moderation.
#[derive(Clone, Copy)]
struct Asker<'a> {
    viewer: Option<Uuid>,
    role: Option<&'a SiteRole>,
}

impl Items {
    /// What `viewer` is to something sent to `recipient`.
    async fn viewer_of(&self, asker: Asker<'_>, recipient: Uuid, sent_by_viewer: bool) -> AppResult<Viewer> {
        let Some(viewer) = asker.viewer else { return Ok(Viewer::Other) };
        if viewer == recipient {
            return Ok(Viewer::Recipient);
        }
        if sent_by_viewer {
            return Ok(Viewer::Sender);
        }
        if asker.role.is_some() {
            return Ok(Viewer::Staff);
        }
        Ok(if graph::are_friends(&self.core, recipient, viewer).await? { Viewer::Friend } else { Viewer::Other })
    }

    async fn questions(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Vec<QuestionSubject>> {
        // "In the box" is the same condition the inbox itself uses.
        Ok(sqlx::query_as(concat!(
            "SELECT q.id, q.owner_id, q.text, q.answer_text, q.answer_image, (",
            in_box!(),
            ") AS in_box,
                    (q.removed_by IS NOT DISTINCT FROM $3) AS taken_down,
                    (q.folder = $4) AS answered, q.answer_audience AS audience,
                    COALESCE(q.sender_id = $2, false) AS sent_by_viewer
             FROM ask_questions q WHERE q.id = ANY($1)"
        ))
        .bind(ids)
        .bind(viewer)
        .bind(REMOVED_BY_MODERATION)
        .bind(ANSWERED)
        .fetch_all(&self.core.db)
        .await?)
    }
}

/// Whether `who` gets what they see. What the site role opens leaves its trace
/// first; without the role, or if the trace cannot be written, they do not.
async fn opened(who: Viewer, asker: Asker<'_>, look: Look) -> AppResult<bool> {
    match asker.role.filter(|_| who == Viewer::Staff) {
        Some(role) => Ok(role.open(look).await?.is_some()),
        None => Ok(true),
    }
}

impl Shown {
    async fn resolve_as(&self, id: &str, asker: Asker<'_>) -> AppResult<Option<SubjectInfo>> {
        // A malformed ID names nothing; that is "not found", not a client error.
        let Ok(id) = Uuid::parse_str(id.trim()) else { return Ok(None) };
        // IDs are UUIDv7 from three tables; an ID is in at most one of them.
        if let Some(answer) = self.resolve_answer(id, asker).await? {
            return Ok(Some(answer));
        }
        if let Some(prompt) = self.resolve_prompt(id, asker).await? {
            return Ok(Some(prompt));
        }
        self.resolve_response(id, asker).await
    }

    /// A question with its answer.
    async fn resolve_answer(&self, id: Uuid, asker: Asker<'_>) -> AppResult<Option<SubjectInfo>> {
        let Some(row) = self.0.questions(&[id], asker.viewer).await?.pop() else { return Ok(None) };
        let who = self.0.viewer_of(asker, row.owner_id, row.sent_by_viewer).await?;
        let facts = row.facts();
        let look = Look::at(LookKind::AskItem, Item::Question.kind(), id, Some(row.owner_id));
        if !shows_answer(who, facts) || !opened(who, asker, look).await? {
            return Ok(None);
        }
        Ok(Some(SubjectInfo {
            id,
            owner_id: row.owner_id,
            title: row.title(),
            path: question_path(id),
            image_url: image_from_json(row.answer_image.as_ref())
                .map(|image| image.url)
                .filter(|url| !url.is_empty() && facts.published()),
            interactions_enabled: facts.published(),
            own_replies: false,
        }))
    }

    /// A prompt: its owner's own, signed words. Friends and staff can
    /// report it; nobody likes or comments on it (responses are the
    /// interaction).
    async fn resolve_prompt(&self, id: Uuid, asker: Asker<'_>) -> AppResult<Option<SubjectInfo>> {
        let row: Option<PromptSubject> =
            sqlx::query_as("SELECT owner_id, text FROM ask_prompts WHERE id = $1 AND removed_at IS NULL")
                .bind(id)
                .fetch_optional(&self.0.core.db)
                .await?;
        let Some(row) = row else { return Ok(None) };
        let who = self.0.viewer_of(asker, row.owner_id, false).await?;
        let look = Look::at(LookKind::AskItem, Item::Prompt.kind(), id, Some(row.owner_id));
        if !matches!(who, Viewer::Recipient | Viewer::Staff | Viewer::Friend) || !opened(who, asker, look).await? {
            return Ok(None);
        }
        Ok(Some(SubjectInfo {
            id,
            owner_id: row.owner_id,
            title: excerpt(&row.text, TITLE_CHARS),
            path: prompt_path(id),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }

    /// A response on the prompt's page. It can be reported, never liked or
    /// commented on.
    async fn resolve_response(&self, id: Uuid, asker: Asker<'_>) -> AppResult<Option<SubjectInfo>> {
        // The owner's view of responses, and a prompt that still exists.
        let row: Option<ResponseSubject> = sqlx::query_as(concat!(
            "SELECT r.owner_id, r.prompt_id, r.text, (",
            response_in_box!(),
            " AND EXISTS (SELECT 1 FROM ask_prompts p WHERE p.id = r.prompt_id AND p.removed_at IS NULL)) AS in_box,
                    (r.removed_by IS NOT DISTINCT FROM $3) AS taken_down,
                    (r.published_at IS NOT NULL AND NOT r.held) AS published,
                    COALESCE(r.sender_id = $2, false) AS sent_by_viewer
             FROM ask_prompt_responses r WHERE r.id = $1"
        ))
        .bind(id)
        .bind(asker.viewer)
        .bind(REMOVED_BY_MODERATION)
        .fetch_optional(&self.0.core.db)
        .await?;
        let Some(row) = row else { return Ok(None) };
        let who = self.0.viewer_of(asker, row.owner_id, row.sent_by_viewer).await?;
        let facts = ResponseFacts { in_box: row.in_box, taken_down: row.taken_down, published: row.published };
        let look = Look::at(LookKind::AskItem, Item::PromptResponse.kind(), id, Some(row.owner_id));
        if !shows_response(who, facts) || !opened(who, asker, look).await? {
            return Ok(None);
        }
        Ok(Some(SubjectInfo {
            id,
            owner_id: row.owner_id,
            title: excerpt(&row.text, TITLE_CHARS),
            path: prompt_path(row.prompt_id),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }
}

impl Received {
    async fn resolve_as(&self, id: &str, asker: Asker<'_>) -> AppResult<Option<SubjectInfo>> {
        let Ok(id) = Uuid::parse_str(id.trim()) else { return Ok(None) };
        let row: Option<ReceivedSubject> = sqlx::query_as(
            "SELECT i.owner_id, i.prompt_id, i.text, i.delivered_at IS NOT NULL AS received,
                    i.removed_by IS NOT DISTINCT FROM $3 AS taken_down, COALESCE(i.sender_id = $2, false) AS sent_by_viewer
             FROM (SELECT owner_id, NULL::uuid AS prompt_id, text, delivered_at, removed_by, sender_id
                   FROM ask_questions WHERE id = $1
                   UNION ALL
                   SELECT owner_id, prompt_id, text, delivered_at, removed_by, sender_id
                   FROM ask_prompt_responses WHERE id = $1) i",
        )
        .bind(id)
        .bind(asker.viewer)
        .bind(REMOVED_BY_MODERATION)
        .fetch_optional(&self.0.core.db)
        .await?;
        let Some(row) = row else { return Ok(None) };
        let who = self.0.viewer_of(asker, row.owner_id, row.sent_by_viewer).await?;
        if !shows_received(who, row.received, row.taken_down) {
            return Ok(None);
        }
        if let Some(role) = asker.role.filter(|_| who == Viewer::Staff) {
            let item = if row.prompt_id.is_some() { Item::PromptResponse } else { Item::Question };
            let look = Look::at(LookKind::AskItem, item.kind(), id, None).hiding(Some(moderated::subject(id)));
            // Somebody sent it without their name: the day of the look tells
            // the two people involved nothing, also once the item is gone.
            // Written down for whoever holds the role and nobody else.
            let written_down = async {
                moderated::looked_at(&self.0.core, id).await?;
                Ok(Some(()))
            };
            if role.open_found(look, written_down).await?.is_none() {
                return Ok(None);
            }
        }
        Ok(Some(SubjectInfo {
            id,
            owner_id: NO_OWNER,
            title: excerpt(&row.text, TITLE_CHARS),
            path: row.prompt_id.map_or_else(|| question_path(id), prompt_path),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }
}

#[async_trait]
impl SubjectResolver for Shown {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        self.resolve_as(id, Asker { viewer, role: None }).await
    }

    /// Site moderation: whose words these are, with the look on record.
    async fn resolve_for_staff(
        &self,
        id: &str,
        viewer: Option<Uuid>,
        role: &SiteRole,
    ) -> AppResult<Option<SubjectInfo>> {
        self.resolve_as(id, Asker { viewer, role: Some(role) }).await
    }

    fn open_to_staff(&self) -> bool {
        true
    }

    /// The answers [`Self::resolve`] has something to say of: one made private
    /// stays with who asked. A prompt and its responses
    /// are for the people of the box and found by nobody. A moderator is
    /// anybody here: what they may look into for a report
    /// they do not come across.
    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let mut answers = self.0.questions(ids, viewer).await?;
        let mut friends = Vec::new();
        if let Some(viewer) = viewer.filter(|_| answers.iter().any(|answer| answer.audience != PUBLIC)) {
            friends = graph::friend_ids(&self.0.core, viewer).await?;
        }
        let who = |answer: &QuestionSubject| match viewer {
            Some(viewer) if viewer == answer.owner_id => Viewer::Recipient,
            Some(_) if answer.sent_by_viewer => Viewer::Sender,
            Some(_) if friends.contains(&answer.owner_id) => Viewer::Friend,
            _ => Viewer::Other,
        };
        answers.retain(|answer| shows_answer(who(answer), answer.facts()));
        Ok(answers.into_iter().map(|answer| (answer.id, answer.owner_id)).collect())
    }

    /// How many comments an answer has for the viewer, as the answer itself says.
    async fn numbers_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Numbers>> {
        let core = &self.0.core;
        let rows: Vec<(Uuid, i32)> =
            sqlx::query_as("SELECT id, comment_count FROM ask_questions WHERE id = ANY($1) AND folder = 2")
                .bind(ids)
                .fetch_all(&core.db)
                .await?;
        let comments = core.comment_counts.apart(viewer, SubjectType::SUBJECT_TYPE_QUESTION, ids).await?;
        let of = |id, stored: i32| Numbers::from_iter([("comment_count".to_owned(), comments.of(id, stored).into())]);
        Ok(rows.into_iter().map(|(id, stored)| (id, of(id, stored))).collect())
    }

    async fn counter_changed(&self, id: Uuid, counter: &str, delta: i64) -> AppResult<()> {
        let sql = match counter {
            "like_count" => {
                "UPDATE ask_questions SET like_count = LEAST(GREATEST(like_count::bigint + $2, 0), 2147483647)::int WHERE id = $1"
            }
            "comment_count" => {
                "UPDATE ask_questions SET comment_count = LEAST(GREATEST(comment_count::bigint + $2, 0), 2147483647)::int WHERE id = $1"
            }
            _ => return Ok(()),
        };
        // The answer is on its way back from a takedown: its numbers are with it.
        let subject = (SubjectType::SUBJECT_TYPE_QUESTION, id);
        if takedown::move_kept_count(&self.0.core.db, "ask_questions", subject, counter, delta).await? {
            return Ok(());
        }
        sqlx::query(sql).bind(id).bind(delta).execute(&self.0.core.db).await?;
        Ok(())
    }
}

#[async_trait]
impl SubjectResolver for Received {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        self.resolve_as(id, Asker { viewer, role: None }).await
    }

    /// Site moderation: what was sent, with the look on record. Not who sent it.
    async fn resolve_for_staff(
        &self,
        id: &str,
        viewer: Option<Uuid>,
        role: &SiteRole,
    ) -> AppResult<Option<SubjectInfo>> {
        self.resolve_as(id, Asker { viewer, role: Some(role) }).await
    }

    fn open_to_staff(&self) -> bool {
        true
    }

    /// Nobody comes across what was sent to one person: it is there to be
    /// reported.
    async fn seen_among(&self, _ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<Seen> {
        Ok(Seen::new())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::questions::PRIVATE;

    const VIEWERS: [Viewer; 5] = [Viewer::Recipient, Viewer::Sender, Viewer::Staff, Viewer::Friend, Viewer::Other];

    fn answered(audience: i16) -> QuestionFacts {
        QuestionFacts { in_box: true, taken_down: false, answered: true, audience }
    }

    fn who_sees(shows: impl Fn(Viewer) -> bool) -> Vec<Viewer> {
        VIEWERS.into_iter().filter(|viewer| shows(*viewer)).collect()
    }

    #[test]
    fn an_answer_is_shown_to_its_audience_the_two_people_and_staff() {
        assert_eq!(who_sees(|viewer| shows_answer(viewer, answered(PUBLIC))), VIEWERS);
        assert_eq!(
            who_sees(|viewer| shows_answer(viewer, answered(FRIENDS))),
            [Viewer::Recipient, Viewer::Sender, Viewer::Staff, Viewer::Friend]
        );
        assert_eq!(
            who_sees(|viewer| shows_answer(viewer, answered(PRIVATE))),
            [Viewer::Recipient, Viewer::Sender, Viewer::Staff]
        );
    }

    #[test]
    fn a_private_answer_allows_no_interactions_because_they_would_name_the_asker() {
        assert!(!answered(PRIVATE).published());
        assert!(answered(FRIENDS).published() && answered(PUBLIC).published());
    }

    #[test]
    fn without_an_answer_there_is_nothing_of_the_recipients() {
        let waiting = QuestionFacts { answered: false, audience: 0, ..answered(PUBLIC) };
        let gone = QuestionFacts { in_box: false, ..answered(PUBLIC) };
        let taken_down = QuestionFacts { taken_down: true, ..answered(PUBLIC) };
        for facts in [waiting, gone, taken_down] {
            assert_eq!(who_sees(|viewer| shows_answer(viewer, facts)), [], "{facts:?}");
        }
    }

    #[test]
    fn a_response_is_the_prompt_owners_on_their_page_alone() {
        let on_page = ResponseFacts { in_box: true, taken_down: false, published: true };
        assert_eq!(
            who_sees(|viewer| shows_response(viewer, on_page)),
            [Viewer::Recipient, Viewer::Staff, Viewer::Friend]
        );
        for facts in [
            ResponseFacts { published: false, ..on_page },
            ResponseFacts { in_box: false, ..on_page },
            ResponseFacts { taken_down: true, ..on_page },
        ] {
            assert_eq!(who_sees(|viewer| shows_response(viewer, facts)), [], "{facts:?}");
        }
    }

    #[test]
    fn what_was_received_is_for_who_got_it_and_staff_until_it_is_taken_down() {
        assert_eq!(who_sees(|viewer| shows_received(viewer, true, false)), [Viewer::Recipient, Viewer::Staff]);
        // A guessed ID must not resolve for the person it was meant for.
        assert_eq!(who_sees(|viewer| shows_received(viewer, false, false)), [Viewer::Staff]);
        for received in [true, false] {
            assert_eq!(who_sees(|viewer| shows_received(viewer, received, true)), []);
        }
    }
}
