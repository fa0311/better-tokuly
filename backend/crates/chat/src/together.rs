//! What calls say in the list of who is together right now
//! ([`tokuly_core::together`]).
use std::collections::HashMap;

use tokuly_core::{
    pages,
    prelude::*,
    together::{Kind, Together, TogetherSource},
};

use crate::{
    Chat,
    groups::group_names,
    model::{CALL, CallRow, ParticipantRow, call, kind, party, request},
};

#[async_trait::async_trait]
impl TogetherSource for Chat {
    fn scope(&self) -> &'static str {
        "chat:read"
    }

    /// Calls going on in the groups `user_id` is in, with whoever is connected:
    /// what every member sees in the group ([`Chat::call_for`]). A call of two
    /// rings, and is nobody else's to join.
    async fn together(&self, user_id: Uuid) -> AppResult<Vec<Together>> {
        let core = &self.core;
        let calls: Vec<CallRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {CALL} FROM chat_calls k
             JOIN chat_conversations c ON c.id = k.conversation_id AND c.kind = $2
             JOIN chat_members m ON m.conversation_id = c.id AND m.user_id = $1 AND m.request_state = $3
             WHERE k.state <> $4"
        )))
        .bind(user_id)
        .bind(kind::GROUP)
        .bind(request::ACCEPTED)
        .bind(call::ENDED)
        .fetch_all(&core.db)
        .await?;
        if calls.is_empty() {
            return Ok(Vec::new());
        }
        let connected: Vec<ParticipantRow> = sqlx::query_as(
            "SELECT call_id, user_id, state, joined_at, left_at FROM chat_call_participants
             WHERE call_id = ANY($1) AND state = $2 ORDER BY joined_at, user_id",
        )
        .bind(calls.iter().map(|call| call.id).collect::<Vec<_>>())
        .bind(party::JOINED)
        .fetch_all(&core.db)
        .await?;
        let mut inside: HashMap<Uuid, Vec<(Uuid, Time)>> = HashMap::new();
        for participant in connected {
            let since = participant.joined_at.unwrap_or_else(now);
            inside.entry(participant.call_id).or_default().push((participant.user_id, since));
        }
        let mut names = group_names(core, &calls.iter().map(|call| call.conversation_id).collect::<Vec<_>>()).await?;
        Ok(calls
            .into_iter()
            .filter_map(|call| {
                let mut people = inside.remove(&call.id)?;
                let count = people.len() as i32;
                people.retain(|(id, _)| *id != user_id);
                let joined = people.len() as i32 != count;
                (!people.is_empty()).then(|| Together {
                    kind: Kind::Call,
                    id: call.id,
                    title: names.remove(&call.conversation_id).map(|group| group.name).unwrap_or_default(),
                    emoji: String::new(),
                    group: Some(call.conversation_id),
                    path: pages::chat_conversation(call.conversation_id),
                    people,
                    count,
                    joined,
                })
            })
            .collect())
    }
}
