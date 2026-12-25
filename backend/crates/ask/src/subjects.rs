//! The subject resolver: how questions, prompts and prompt responses look
//! to the generic domains (comments, likes, bookmarks, reports, takedowns).
//!
//! All three resolve under `SUBJECT_TYPE_QUESTION`: there is no subject type
//! for prompts, and anything anonymous must be reportable.
//!
//! # Who the "owner" is
//!
//! The generic domains use a subject's owner for three things: who is told
//! about likes and comments, who may moderate the comments, and who a
//! report is about. They also hide a subject from anyone in a block with
//! its owner. That last rule is why the owner must be chosen with care: if
//! the recipient of an anonymous question were told (even only internally)
//! that its owner is the sender, they could find the sender out by blocking
//! people one at a time and watching the question disappear.
//!
//! So the owner depends on who is looking — see [`decide_question`]:
//!
//! - **published** (an answer on the Q&A page): the box owner, for everyone.
//!   They published it; likes and comments are theirs.
//! - **not published, seen by its recipient**: nobody (the nil UUID). The
//!   recipient can report it, and learns nothing. That holds for anything
//!   that was delivered to them, also after they deleted it or its sender
//!   took it back: withdrawing abuse must not put it out of a report's
//!   reach.
//! - **not published, asked for by staff** (`resolve_for_staff`, never an
//!   ordinary lookup): the sender. This is how a takedown
//!   reaches the account that wrote an anonymous question. Every time it
//!   happens it is recorded in the audit log, like a lookup through
//!   `AskModerationService`.
//!
//! A moderator who is the recipient or the sender of a question is treated
//! as that, not as staff: nobody moderates their own box.
use std::sync::Arc;

use async_trait::async_trait;
use tokuly_core::{
    prelude::*,
    staff_looks::{Look, LookKind, SiteRole},
    subject::{Seen, SubjectInfo, SubjectResolver},
    text::excerpt,
};
use tokuly_media::assets::image_from_json;
use tokuly_proto::common::SubjectType;
use tokuly_social::graph;

use crate::{
    moderation_svc::sender_revealed,
    prompts::{prompt_path, response_in_box},
    questions::{ANSWERED, FRIENDS, PUBLIC, REMOVED_BY_MODERATION, in_box, question_path},
};

/// `SubjectInfo::owner_id` of something that, for this viewer, belongs to
/// nobody: no notifications, no moderation rights, no block check.
const NO_OWNER: Uuid = Uuid::nil();
/// Characters of a text used as a subject's title in reports and notices.
const TITLE_CHARS: usize = 80;

/// Registers the resolver. Called once from `Ask::new`.
pub(crate) fn register(core: &Core) {
    core.subjects.register(SubjectType::SUBJECT_TYPE_QUESTION, Arc::new(AskSubjects { core: core.clone() }));
}

struct AskSubjects {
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

/// What the resolver answers for one viewer.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct Decision {
    pub owner: Owner,
    pub interactions: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Owner {
    /// The box or prompt owner.
    Recipient,
    /// Whoever sent it; only ever answered to staff.
    Sender,
    Nobody,
}

/// What the resolver answers for.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Item {
    Question,
    Prompt,
    PromptResponse,
}

impl Item {
    fn sender_query(self) -> &'static str {
        match self {
            Self::Question => "SELECT sender_id FROM ask_questions WHERE id = $1",
            // Nobody sent it: its owner wrote it.
            Self::Prompt => "SELECT owner_id FROM ask_prompts WHERE id = $1",
            Self::PromptResponse => "SELECT sender_id FROM ask_prompt_responses WHERE id = $1",
        }
    }

    /// The target's type in the audit log, the same names `AskModerationService` writes.
    fn kind(self) -> &'static str {
        match self {
            Self::Question => "question",
            Self::Prompt => "prompt",
            Self::PromptResponse => "prompt_response",
        }
    }
}

/// The facts about a question the decision needs.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct QuestionFacts {
    /// Delivered to the recipient at some point, whatever
    /// became of it since.
    pub received: bool,
    /// In the recipient's box now (`questions::in_box`).
    pub in_box: bool,
    /// Removed by moderation: gone for everyone.
    pub taken_down: bool,
    pub answered: bool,
    /// `tokuly.ask.v1.AnswerAudience` of the answer.
    pub audience: i16,
}

impl QuestionFacts {
    /// On the Q&A page, for whoever its audience includes.
    fn published(&self) -> bool {
        self.in_box && self.answered && (self.audience == PUBLIC || self.audience == FRIENDS)
    }
}

/// Whether, and as what, `viewer` gets to see a question.
pub(crate) fn decide_question(viewer: Viewer, facts: QuestionFacts) -> Option<Decision> {
    if facts.taken_down {
        return None;
    }
    let published = facts.published();
    let on_page = Decision { owner: Owner::Recipient, interactions: true };
    match viewer {
        Viewer::Recipient if !facts.received => None,
        Viewer::Recipient if published => Some(on_page),
        // An incoming question, one answered privately, or one that has
        // left the box since (deleted, withdrawn): reportable, and owned by
        // nobody as far as its recipient can tell.
        Viewer::Recipient => Some(Decision { owner: Owner::Nobody, interactions: false }),
        // The sender sees an answer to their question, never the bare
        // question (there is nothing to like or report in their own words).
        // On a private answer nobody else can interact, so an interaction
        // would name the sender: none are allowed.
        Viewer::Sender if facts.in_box && facts.answered => {
            Some(Decision { owner: Owner::Recipient, interactions: published })
        }
        Viewer::Sender => None,
        Viewer::Staff if published => Some(on_page),
        // Also when its recipient deleted it or its sender withdrew it: a
        // report filed before must still reach the account that wrote it.
        Viewer::Staff => Some(Decision { owner: Owner::Sender, interactions: false }),
        Viewer::Friend if published => Some(on_page),
        Viewer::Other if published && facts.audience == PUBLIC => Some(on_page),
        Viewer::Friend | Viewer::Other => None,
    }
}

/// The facts about a prompt response the decision needs.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct ResponseFacts {
    /// Delivered to the prompt's owner at some point.
    pub received: bool,
    /// In the prompt owner's view now (`prompts::response_in_box`), and its
    /// prompt still exists.
    pub in_box: bool,
    pub taken_down: bool,
    /// On the prompt's page (published and not held).
    pub published: bool,
}

/// Whether, and as what, `viewer` gets to see a prompt response. Responses
/// can be reported, never liked or commented on.
pub(crate) fn decide_response(viewer: Viewer, facts: ResponseFacts) -> Option<Decision> {
    if facts.taken_down {
        return None;
    }
    let none = |owner| Some(Decision { owner, interactions: false });
    match viewer {
        Viewer::Recipient if !facts.received => None,
        // The prompt owner put it on the page: it is theirs now, and they
        // cannot report what they published.
        Viewer::Recipient if facts.in_box && facts.published => none(Owner::Recipient),
        Viewer::Recipient => none(Owner::Nobody),
        Viewer::Staff if facts.in_box && facts.published => none(Owner::Recipient),
        Viewer::Staff => none(Owner::Sender),
        Viewer::Friend if facts.in_box && facts.published => none(Owner::Recipient),
        // Their own words: nothing to report.
        Viewer::Sender | Viewer::Friend | Viewer::Other => None,
    }
}

#[derive(sqlx::FromRow)]
struct QuestionSubject {
    id: Uuid,
    owner_id: Uuid,
    text: String,
    answer_image: Option<serde_json::Value>,
    received: bool,
    in_box: bool,
    taken_down: bool,
    answered: bool,
    audience: i16,
    sent_by_viewer: bool,
}

impl QuestionSubject {
    fn facts(&self) -> QuestionFacts {
        QuestionFacts {
            received: self.received,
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
    received: bool,
    in_box: bool,
    taken_down: bool,
    published: bool,
    sent_by_viewer: bool,
}

/// Who asks, and whether they ask as site moderation.
#[derive(Clone, Copy)]
struct Asker<'a> {
    viewer: Option<Uuid>,
    role: Option<&'a SiteRole>,
}

/// Site moderation reading what is for the friends of whoever's page it is on.
fn item_viewed(item: &'static str, id: Uuid, person: Option<Uuid>) -> Look {
    Look::at(LookKind::AskItem, item, id, person)
}

impl AskSubjects {
    async fn resolve_as(&self, id: &str, asker: Asker<'_>) -> AppResult<Option<SubjectInfo>> {
        // A malformed ID names nothing; that is "not found", not a client error.
        let Ok(id) = Uuid::parse_str(id.trim()) else { return Ok(None) };
        // IDs are UUIDv7 from three tables; an ID is in at most one of them.
        if let Some(question) = self.resolve_question(id, asker).await? {
            return Ok(Some(question));
        }
        if let Some(prompt) = self.resolve_prompt(id, asker).await? {
            return Ok(Some(prompt));
        }
        self.resolve_response(id, asker).await
    }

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

    /// The owner to report for a decision. What the site role opens leaves its
    /// trace first; without the role, or if the trace cannot be written, the
    /// subject does not resolve (`None`).
    async fn owner_id(
        &self,
        who: Viewer,
        owner: Owner,
        recipient: Uuid,
        asker: Asker<'_>,
        item: Item,
        id: Uuid,
    ) -> AppResult<Option<Uuid>> {
        let (owner_id, look) = match owner {
            Owner::Nobody => (NO_OWNER, item_viewed(item.kind(), id, None)),
            Owner::Recipient => (recipient, item_viewed(item.kind(), id, Some(recipient))),
            // The one place outside `moderation_svc.rs` that reads the
            // sender of an anonymous item.
            Owner::Sender => {
                let sender: Option<Uuid> =
                    sqlx::query_scalar(item.sender_query()).bind(id).fetch_optional(&self.core.db).await?.flatten();
                (sender.unwrap_or(NO_OWNER), sender_revealed(item.kind(), id, sender))
            }
        };
        match asker.role {
            Some(role) if who == Viewer::Staff => Ok(role.open(look).await?.map(|_| owner_id)),
            _ => Ok(Some(owner_id)),
        }
    }

    async fn questions(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Vec<QuestionSubject>> {
        // "In the box" is the same condition the inbox itself uses.
        Ok(sqlx::query_as(concat!(
            "SELECT q.id, q.owner_id, q.text, q.answer_image,
                    (q.delivered_at IS NOT NULL) AS received, (",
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

    async fn resolve_question(&self, id: Uuid, asker: Asker<'_>) -> AppResult<Option<SubjectInfo>> {
        let row = self.questions(&[id], asker.viewer).await?.pop();
        let Some(row) = row else { return Ok(None) };
        let who = self.viewer_of(asker, row.owner_id, row.sent_by_viewer).await?;
        let facts = row.facts();
        let Some(decision) = decide_question(who, facts) else { return Ok(None) };
        let owner = self.owner_id(who, decision.owner, row.owner_id, asker, Item::Question, id).await?;
        let Some(owner_id) = owner else { return Ok(None) };
        Ok(Some(SubjectInfo {
            id,
            owner_id,
            title: excerpt(&row.text, TITLE_CHARS),
            path: question_path(id),
            image_url: image_from_json(row.answer_image.as_ref())
                .map(|image| image.url)
                .filter(|url| !url.is_empty() && facts.published()),
            interactions_enabled: decision.interactions,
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
                .fetch_optional(&self.core.db)
                .await?;
        let Some(row) = row else { return Ok(None) };
        let who = self.viewer_of(asker, row.owner_id, false).await?;
        if !matches!(who, Viewer::Recipient | Viewer::Staff | Viewer::Friend) {
            return Ok(None);
        }
        let Some(owner_id) = self.owner_id(who, Owner::Recipient, row.owner_id, asker, Item::Prompt, id).await? else {
            return Ok(None);
        };
        Ok(Some(SubjectInfo {
            id,
            owner_id,
            title: excerpt(&row.text, TITLE_CHARS),
            path: prompt_path(id),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }

    async fn resolve_response(&self, id: Uuid, asker: Asker<'_>) -> AppResult<Option<SubjectInfo>> {
        // The owner's view of responses, and a prompt that still exists.
        let row: Option<ResponseSubject> = sqlx::query_as(concat!(
            "SELECT r.owner_id, r.prompt_id, r.text,
                    (r.delivered_at IS NOT NULL) AS received, (",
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
        .fetch_optional(&self.core.db)
        .await?;
        let Some(row) = row else { return Ok(None) };
        let who = self.viewer_of(asker, row.owner_id, row.sent_by_viewer).await?;
        let facts = ResponseFacts {
            received: row.received,
            in_box: row.in_box,
            taken_down: row.taken_down,
            published: row.published,
        };
        let Some(decision) = decide_response(who, facts) else { return Ok(None) };
        let owner = self.owner_id(who, decision.owner, row.owner_id, asker, Item::PromptResponse, id).await?;
        let Some(owner_id) = owner else { return Ok(None) };
        Ok(Some(SubjectInfo {
            id,
            owner_id,
            title: excerpt(&row.text, TITLE_CHARS),
            path: prompt_path(row.prompt_id),
            image_url: None,
            interactions_enabled: false,
            own_replies: false,
        }))
    }
}

#[async_trait]
impl SubjectResolver for AskSubjects {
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

    /// The questions and answers [`Self::resolve`] has something to say of:
    /// an answer made private stays with who asked. A prompt and its responses
    /// are for the people of the box and found by nobody. Never the sender's
    /// name. A moderator is anybody here: what they may look into for a report
    /// they do not come across.
    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let mut answers = self.questions(ids, viewer).await?;
        let mut friends = Vec::new();
        if let Some(viewer) = viewer.filter(|_| answers.iter().any(|answer| answer.audience != PUBLIC)) {
            friends = graph::friend_ids(&self.core, viewer).await?;
        }
        let who = |answer: &QuestionSubject| match viewer {
            Some(viewer) if viewer == answer.owner_id => Viewer::Recipient,
            Some(_) if answer.sent_by_viewer => Viewer::Sender,
            Some(_) if friends.contains(&answer.owner_id) => Viewer::Friend,
            _ => Viewer::Other,
        };
        answers.retain(|answer| decide_question(who(answer), answer.facts()).is_some());
        Ok(answers.into_iter().map(|answer| (answer.id, answer.owner_id)).collect())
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
        sqlx::query(sql).bind(id).bind(delta).execute(&self.core.db).await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::questions::PRIVATE;

    const VIEWERS: [Viewer; 5] = [Viewer::Recipient, Viewer::Sender, Viewer::Staff, Viewer::Friend, Viewer::Other];

    fn incoming() -> QuestionFacts {
        QuestionFacts { received: true, in_box: true, taken_down: false, answered: false, audience: 0 }
    }

    /// Delivered, then deleted by its recipient or withdrawn by its sender.
    fn gone_from_the_box() -> QuestionFacts {
        QuestionFacts { in_box: false, ..incoming() }
    }

    /// Never delivered: stopped before it arrived.
    fn never_received() -> QuestionFacts {
        QuestionFacts { received: false, in_box: false, ..incoming() }
    }

    fn response(received: bool, in_box: bool, published: bool) -> ResponseFacts {
        ResponseFacts { received, in_box, taken_down: false, published }
    }

    fn answered(audience: i16) -> QuestionFacts {
        QuestionFacts { answered: true, audience, ..incoming() }
    }

    #[test]
    fn the_recipient_is_never_told_that_the_sender_owns_a_question() {
        // Whatever the state: the recipient's answer never names the sender.
        for (received, in_box) in [(true, true), (true, false), (false, false)] {
            for is_answered in [true, false] {
                for audience in [0, PUBLIC, FRIENDS, PRIVATE] {
                    let facts = QuestionFacts { received, in_box, taken_down: false, answered: is_answered, audience };
                    if let Some(decision) = decide_question(Viewer::Recipient, facts) {
                        assert_ne!(decision.owner, Owner::Sender, "{facts:?}");
                    }
                }
            }
        }
    }

    #[test]
    fn only_staff_are_ever_told_the_sender() {
        for viewer in VIEWERS {
            for facts in [
                incoming(),
                answered(PUBLIC),
                answered(FRIENDS),
                answered(PRIVATE),
                gone_from_the_box(),
                never_received(),
            ] {
                if let Some(decision) = decide_question(viewer, facts)
                    && decision.owner == Owner::Sender
                {
                    assert_eq!(viewer, Viewer::Staff, "{viewer:?} was told the sender of {facts:?}");
                }
            }
            for facts in [
                response(true, true, false),
                response(true, true, true),
                response(true, false, false),
                response(false, false, false),
            ] {
                if let Some(decision) = decide_response(viewer, facts)
                    && decision.owner == Owner::Sender
                {
                    assert_eq!(viewer, Viewer::Staff, "{viewer:?} was told the sender of {facts:?}");
                }
            }
        }
    }

    #[test]
    fn an_incoming_question_can_be_reported_by_its_recipient_and_seen_by_staff_only() {
        assert_eq!(
            decide_question(Viewer::Recipient, incoming()),
            Some(Decision { owner: Owner::Nobody, interactions: false })
        );
        assert_eq!(
            decide_question(Viewer::Staff, incoming()),
            Some(Decision { owner: Owner::Sender, interactions: false })
        );
        for stranger in [Viewer::Sender, Viewer::Friend, Viewer::Other] {
            assert_eq!(decide_question(stranger, incoming()), None, "{stranger:?}");
        }
    }

    #[test]
    fn a_published_answer_belongs_to_the_box_owner_for_everyone_who_sees_it() {
        let on_page = Some(Decision { owner: Owner::Recipient, interactions: true });
        for viewer in VIEWERS {
            assert_eq!(decide_question(viewer, answered(PUBLIC)), on_page, "{viewer:?}");
        }
        for viewer in [Viewer::Recipient, Viewer::Sender, Viewer::Staff, Viewer::Friend] {
            assert_eq!(decide_question(viewer, answered(FRIENDS)), on_page, "{viewer:?}");
        }
        assert_eq!(
            decide_question(Viewer::Other, answered(FRIENDS)),
            None,
            "a friends-only answer is not for strangers"
        );
    }

    #[test]
    fn a_private_answer_allows_no_interactions_because_they_would_name_the_asker() {
        assert_eq!(
            decide_question(Viewer::Sender, answered(PRIVATE)),
            Some(Decision { owner: Owner::Recipient, interactions: false })
        );
        assert_eq!(
            decide_question(Viewer::Recipient, answered(PRIVATE)),
            Some(Decision { owner: Owner::Nobody, interactions: false })
        );
        assert_eq!(decide_question(Viewer::Friend, answered(PRIVATE)), None);
        assert_eq!(decide_question(Viewer::Other, answered(PRIVATE)), None);
    }

    #[test]
    fn a_question_that_left_the_box_can_still_be_reported_by_its_recipient() {
        // Deleted by the recipient or withdrawn by the sender: the recipient
        // can report it (owned by nobody), staff reach the sender, and
        // nobody else sees anything.
        let gone = gone_from_the_box();
        assert_eq!(
            decide_question(Viewer::Recipient, gone),
            Some(Decision { owner: Owner::Nobody, interactions: false })
        );
        assert_eq!(decide_question(Viewer::Staff, gone), Some(Decision { owner: Owner::Sender, interactions: false }));
        for viewer in [Viewer::Sender, Viewer::Friend, Viewer::Other] {
            assert_eq!(decide_question(viewer, gone), None, "{viewer:?}");
        }
    }

    #[test]
    fn what_was_never_delivered_does_not_exist_for_its_recipient() {
        // A guessed ID must not resolve for the person it was meant for.
        assert_eq!(decide_question(Viewer::Recipient, never_received()), None);
        assert_eq!(decide_response(Viewer::Recipient, response(false, false, false)), None);
        // Staff still reach the sender of something that was reported earlier.
        assert_eq!(
            decide_question(Viewer::Staff, never_received()),
            Some(Decision { owner: Owner::Sender, interactions: false })
        );
    }

    #[test]
    fn what_moderation_took_down_resolves_for_nobody() {
        for viewer in VIEWERS {
            assert_eq!(
                decide_question(viewer, QuestionFacts { taken_down: true, ..answered(PUBLIC) }),
                None,
                "{viewer:?}"
            );
            assert_eq!(
                decide_response(
                    viewer,
                    ResponseFacts { received: true, in_box: false, taken_down: true, published: true }
                ),
                None,
                "{viewer:?}"
            );
        }
    }

    #[test]
    fn responses_are_reportable_and_never_open_to_interactions() {
        let received = response(true, true, false);
        let published = response(true, true, true);
        // Deleted by the prompt's owner: still theirs to report.
        assert_eq!(
            decide_response(Viewer::Recipient, response(true, false, true)),
            Some(Decision { owner: Owner::Nobody, interactions: false })
        );
        assert_eq!(
            decide_response(Viewer::Recipient, received),
            Some(Decision { owner: Owner::Nobody, interactions: false })
        );
        assert_eq!(
            decide_response(Viewer::Staff, received),
            Some(Decision { owner: Owner::Sender, interactions: false })
        );
        assert_eq!(decide_response(Viewer::Friend, received), None, "friends only see what is on the page");
        assert_eq!(
            decide_response(Viewer::Friend, published),
            Some(Decision { owner: Owner::Recipient, interactions: false })
        );
        assert_eq!(decide_response(Viewer::Other, published), None);
        assert_eq!(decide_response(Viewer::Sender, published), None);
        for viewer in VIEWERS {
            for facts in [received, published] {
                assert!(
                    !decide_response(viewer, facts).is_some_and(|decision| decision.interactions),
                    "{viewer:?} {facts:?}"
                );
            }
        }
    }
}
