//! Whether one person may message and call another: the one decision that
//! `OpenDirect`, sending and `StartCall` act on, and that is told beside a
//! person before anyone tries ([`PersonReach`] in a profile, a friend list, a
//! search and a conversation).
//!
//! It is made from two things: what the policy grants (`tokuly_social::reach`)
//! and where the two stand with each other ([`Talk`]), which for people who
//! never talked is the conversation `OpenDirect` would make.
use std::collections::{HashMap, HashSet};

use tokuly_core::prelude::*;
use tokuly_proto::common::PersonReach;
use tokuly_social::{
    graph,
    reach::{Action, Facts},
    reachable::ReachAnswers,
};

use crate::{
    Chat,
    access::{self, Access},
    model::{kind, request},
};

pub(crate) fn user_not_found() -> AppError {
    AppError::not_found("USER_NOT_FOUND", "user not found")
}

/// Where one side of a direct conversation stands with the other.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct Talk {
    /// Nobody can write in it: the other side is gone, or in a block with this one.
    closed: bool,
    /// The request states of the two.
    mine: i16,
    pub theirs: i16,
    /// The two are friends. Only asked while `theirs` waits for an answer.
    friends: bool,
}

impl Talk {
    /// The conversation two people have, from what is stored of it.
    fn existing(read_only: bool, blocked: bool, mine: i16, theirs: Option<i16>, friends: bool) -> Self {
        let closed = read_only || blocked || theirs.is_none();
        Self { closed, mine, theirs: theirs.unwrap_or(request::PENDING), friends }
    }

    /// The conversation `OpenDirect` makes for two people who have none, if the
    /// policy lets it: friends talk right away, anyone else arrives as a
    /// message request.
    pub fn first(facts: &Facts, other: Uuid) -> AppResult<Self> {
        if !facts.knows(other) {
            return Err(user_not_found());
        }
        ensure!(
            facts.may(other, Action::DirectMessage),
            denied,
            "DM_NOT_ALLOWED",
            "this user does not accept messages from you"
        );
        let friends = facts.are_friends(other);
        let theirs = if friends { request::ACCEPTED } else { request::PENDING };
        Ok(Self { closed: false, mine: request::ACCEPTED, theirs, friends })
    }

    /// One both have accepted from the start: with Tokuly Bot.
    const ACCEPTED: Self = Self { closed: false, mine: request::ACCEPTED, theirs: request::ACCEPTED, friends: false };

    /// This side can write. An open conversation stays open, whatever the
    /// other's setting says by now.
    pub fn ensure_open(&self) -> AppResult<()> {
        if self.closed { Err(access::read_only()) } else { Ok(()) }
    }

    /// The other side takes more than a request: they accepted, or the two
    /// became friends since, who need no request.
    pub fn answered(&self) -> bool {
        self.theirs == request::ACCEPTED || self.theirs == request::PENDING && self.friends
    }

    /// This side may call the other: no request waits on either side (nobody
    /// is told which, or that one was declined), and the policy lets them.
    fn ensure_callable(&self, facts: &Facts, other: Uuid) -> AppResult<()> {
        if self.mine != request::ACCEPTED {
            return Err(access::request_pending());
        }
        self.ensure_open()?;
        if !self.answered() {
            return Err(access::request_pending());
        }
        ensure!(facts.may(other, Action::Call), denied, "CALL_NOT_ALLOWED", "this user does not accept calls from you");
        Ok(())
    }
}

#[derive(sqlx::FromRow)]
struct TalkRow {
    other: Uuid,
    read_only: bool,
    mine: i16,
    theirs: Option<i16>,
}

impl Chat {
    /// Where the caller stands in a direct conversation. The block is read
    /// live, so it takes effect before its event has been processed.
    pub(crate) async fn talk_in(&self, access: &Access) -> AppResult<Talk> {
        let (core, me) = (&self.core, access.me.user_id);
        let other = access.other_user().ok_or_else(access::read_only)?;
        let blocked = graph::is_blocked_either(core, me, other).await?;
        let theirs = self.request_state_of(access.conv.id, other).await?;
        let friends = theirs == Some(request::PENDING) && graph::are_friends(core, me, other).await?;
        Ok(Talk::existing(access.conv.read_only, blocked, access.me.request_state, theirs, friends))
    }

    /// Friends need no request, whatever was stored before they became
    /// friends: one that still waits is accepted once `talk` is used.
    pub(crate) async fn settle_request(&self, access: &Access, talk: &Talk) -> AppResult<()> {
        if let Some(other) = access.other_user().filter(|_| talk.answered() && talk.theirs == request::PENDING) {
            self.accept_request_of(access.conv.id, other).await?;
        }
        Ok(())
    }

    /// The caller may start a call in this direct conversation.
    pub(crate) async fn ensure_may_call(&self, access: &Access) -> AppResult<()> {
        let talk = self.talk_in(access).await?;
        let other = access.other_user().ok_or_else(access::read_only)?;
        let facts = Facts::load(&self.core, Some(access.me.user_id), &[other]).await?;
        talk.ensure_callable(&facts, other)?;
        self.settle_request(access, &talk).await
    }

    /// [`Chat::talk_in`] for the direct conversations `me` has with any of
    /// `people`, in one query.
    async fn talks_with(&self, me: Uuid, people: &[Uuid], facts: &Facts) -> AppResult<HashMap<Uuid, Talk>> {
        let (lo, hi): (Vec<Uuid>, Vec<Uuid>) =
            people.iter().map(|other| crate::conversations::pair_of(me, *other)).unzip();
        // Pair by pair, so that the unique index of the pairs answers it.
        let rows: Vec<TalkRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT CASE WHEN c.user_lo = $1 THEN c.user_hi ELSE c.user_lo END AS other, c.read_only,
                    mine.request_state AS mine, theirs.request_state AS theirs
             FROM unnest($2::uuid[], $3::uuid[]) AS pair(lo, hi)
             JOIN chat_conversations c ON c.kind = {} AND c.user_lo = pair.lo AND c.user_hi = pair.hi
             JOIN chat_members mine ON mine.conversation_id = c.id AND mine.user_id = $1
             LEFT JOIN chat_members theirs ON theirs.conversation_id = c.id AND theirs.user_id <> $1",
            kind::DIRECT
        )))
        .bind(me)
        .bind(lo)
        .bind(hi)
        .fetch_all(&self.core.db)
        .await?;
        if rows.is_empty() {
            return Ok(HashMap::new());
        }
        let blocked: HashSet<Uuid> = graph::blocked_ids_either(&self.core, me).await?.into_iter().collect();
        Ok(rows
            .into_iter()
            .map(|row| {
                let (blocked, friends) = (blocked.contains(&row.other), facts.are_friends(row.other));
                (row.other, Talk::existing(row.read_only, blocked, row.mine, row.theirs, friends))
            })
            .collect())
    }
}

#[async_trait::async_trait]
impl ReachAnswers for Chat {
    async fn reach_of(&self, viewer: Uuid, people: &[Uuid]) -> AppResult<HashMap<Uuid, PersonReach>> {
        let others: Vec<Uuid> = people.iter().copied().filter(|id| *id != viewer).collect();
        if others.is_empty() {
            return Ok(HashMap::new());
        }
        let facts = Facts::load(&self.core, Some(viewer), &others).await?;
        let talks = self.talks_with(viewer, &others, &facts).await?;
        let bot = self.bot_id().await?;
        let mut answers = HashMap::with_capacity(others.len());
        for other in others {
            let talk = match talks.get(&other) {
                Some(talk) => Some(*talk),
                None if other == bot => self.bot_for(viewer).await.is_ok().then_some(Talk::ACCEPTED),
                None => Talk::first(&facts, other).ok(),
            };
            let messages = talk.is_some_and(|talk| talk.ensure_open().is_ok());
            let calls = self.livekit.is_some() && talk.is_some_and(|talk| talk.ensure_callable(&facts, other).is_ok());
            answers.insert(other, PersonReach { messages, calls, ..Default::default() });
        }
        Ok(answers)
    }
}
