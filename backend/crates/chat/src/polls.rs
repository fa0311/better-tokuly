//! The poll of a message ([`msg::POLL`]): voting in it and ending it. What a poll is, and the votes themselves, are
//! [`tokuly_polls`]'s; a message's poll has the message's ID.
use std::{collections::HashMap, time::Duration};

use tokuly_core::prelude::*;
use tokuly_proto::{chat as pb, common};

use crate::{
    Chat,
    access::{Access, message_not_found},
    model::{MessageRow, msg},
};

/// Votes one person may cast per minute, as in the polls of notes.
const VOTES_PER_MINUTE: u32 = 60;

impl Chat {
    /// The polls of those of `rows` that have one, as `viewer` sees them.
    pub(crate) async fn polls_of(
        &self,
        rows: &[MessageRow],
        viewer: Option<Uuid>,
    ) -> AppResult<HashMap<Uuid, common::Poll>> {
        let ids: Vec<Uuid> =
            rows.iter().filter(|row| row.kind == msg::POLL && !row.is_deleted()).map(|row| row.id).collect();
        let polls = tokuly_polls::load(&self.core.db, &ids).await?;
        let mine = match viewer {
            Some(viewer) => tokuly_polls::choices_of(&self.core.db, &ids, viewer).await?,
            None => HashMap::new(),
        };
        let of = |id: &Uuid| mine.get(id).map(Vec::as_slice).unwrap_or_default();
        Ok(polls.iter().map(|(id, poll)| (*id, poll.to_proto(of(id)))).collect())
    }

    async fn polled(&self, user_id: Uuid, message_id: Uuid) -> AppResult<(Access, MessageRow)> {
        let (access, row) = self.message_access(user_id, message_id).await?;
        if row.is_deleted() {
            return Err(message_not_found());
        }
        ensure!(row.kind == msg::POLL, not_found, "POLL_NOT_FOUND", "this message has no poll");
        Ok((access, row))
    }

    /// Makes `choices` the vote of `user_id` in the poll of a message; none takes it back.
    pub(crate) async fn vote_in_poll(
        &self,
        user_id: Uuid,
        message_id: Uuid,
        choices: &[i32],
    ) -> AppResult<common::Poll> {
        let (access, row) = self.polled(user_id, message_id).await?;
        self.ensure_accepted(&access)?;
        self.ensure_writable(&access).await?;
        self.core.cache.rate_limit(limits::CHAT_VOTE, user_id, VOTES_PER_MINUTE, Duration::from_secs(60)).await?;
        let mut tx = self.core.db.begin().await?;
        let (poll, mine) = tokuly_polls::vote(&mut tx, message_id, user_id, choices).await?;
        tx.commit().await?;
        let shown = poll.to_proto(&mine);
        self.push_poll(&row, poll.to_proto(&[]), Some((user_id, shown.clone()))).await;
        Ok(shown)
    }

    /// Ends the poll of a message for everyone.
    pub(crate) async fn end_poll(&self, user_id: Uuid, message_id: Uuid) -> AppResult<common::Poll> {
        let (access, row) = self.polled(user_id, message_id).await?;
        ensure!(
            self.answers_for(&access, &row).await?,
            denied,
            "NOT_ALLOWED",
            "only who asked a poll, or a manager of the group, ends it"
        );
        let poll = tokuly_polls::close(&mut *self.core.db.acquire().await?, message_id).await?;
        self.push_poll(&row, poll.to_proto(&[]), None).await;
        let mine = tokuly_polls::choices_of(&self.core.db, &[message_id], user_id).await?;
        Ok(poll.to_proto(mine.get(&message_id).map(Vec::as_slice).unwrap_or_default()))
    }

    /// Shows the poll as it is now to who can read the message; whoever voted gets it with their choices.
    async fn push_poll(&self, row: &MessageRow, poll: common::Poll, voter: Option<(Uuid, common::Poll)>) {
        let changed = |poll: common::Poll, yours| pb::PollChanged {
            conversation_id: row.conversation_id.to_string(),
            message_id: row.id.to_string(),
            poll: poll.into(),
            yours,
            ..Default::default()
        };
        match self.members_seeing(row.conversation_id, row.seq).await {
            Ok(readers) => {
                let voted = voter.as_ref().map(|(voter, _)| *voter);
                let others = readers.into_iter().map(|(reader, _)| reader).filter(|reader| Some(*reader) != voted);
                self.push_to(others, changed(poll, false)).await;
            }
            Err(e) => tracing::warn!(message_id = %row.id, error = %e, "chat poll push failed"),
        }
        if let Some((voter, poll)) = voter {
            self.push_to([voter], changed(poll, true)).await;
        }
    }
}
