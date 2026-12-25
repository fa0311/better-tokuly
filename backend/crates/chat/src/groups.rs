//! What other domains may ask about group chats: who is in one, and since
//! when. For what is shared with a group outside its messages (a 2-second
//! vlog). Direct conversations and secret talks are no groups here, and neither
//! are anonymous groups: what is shared outside the chat shows an account.
use std::collections::HashMap;

use tokuly_core::prelude::*;
use tokuly_media::assets;
use tokuly_proto::common::Image;

use crate::model::{kind, request};

/// A group someone is in.
#[derive(Debug, Clone, Copy, PartialEq, Eq, sqlx::FromRow)]
pub struct GroupMembership {
    pub conversation_id: Uuid,
    /// When they joined, the last time: they see nothing said before.
    pub joined_at: Time,
}

/// What a group is called.
#[derive(Debug, Clone)]
pub struct GroupName {
    pub name: String,
    pub icon: Option<Image>,
}

/// Every group `user_id` is in, the one with the latest message first.
pub async fn groups_of(core: &Core, user_id: Uuid) -> AppResult<Vec<GroupMembership>> {
    Ok(sqlx::query_as(
        "SELECT m.conversation_id, m.joined_at FROM chat_members m
         JOIN chat_conversations c ON c.id = m.conversation_id AND c.kind = $2
         WHERE m.user_id = $1 AND m.request_state = $3
         ORDER BY c.last_activity_at DESC, c.id DESC",
    )
    .bind(user_id)
    .bind(kind::GROUP)
    .bind(request::ACCEPTED)
    .fetch_all(&core.db)
    .await?)
}

/// `user_id`'s membership of a group. `CONVERSATION_NOT_FOUND` when they are
/// in no such group.
pub async fn group_membership(core: &Core, conversation_id: Uuid, user_id: Uuid) -> AppResult<GroupMembership> {
    groups_of(core, user_id)
        .await?
        .into_iter()
        .find(|group| group.conversation_id == conversation_id)
        .or_not_found("CONVERSATION_NOT_FOUND", "group not found")
}

/// Who is in a group; nobody when it is none.
pub async fn group_member_ids(core: &Core, conversation_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT m.user_id FROM chat_members m
         JOIN chat_conversations c ON c.id = m.conversation_id AND c.kind = $2
         WHERE m.conversation_id = $1 AND m.request_state = $3",
    )
    .bind(conversation_id)
    .bind(kind::GROUP)
    .bind(request::ACCEPTED)
    .fetch_all(&core.db)
    .await?)
}

/// The names of these groups, by ID. Whether somebody may know them is the
/// caller's to check.
pub async fn group_names(core: &Core, conversation_ids: &[Uuid]) -> AppResult<HashMap<Uuid, GroupName>> {
    if conversation_ids.is_empty() {
        return Ok(HashMap::new());
    }
    let rows: Vec<(Uuid, String, Option<serde_json::Value>)> =
        sqlx::query_as("SELECT id, coalesce(name, ''), icon FROM chat_conversations WHERE id = ANY($1) AND kind = $2")
            .bind(conversation_ids)
            .bind(kind::GROUP)
            .fetch_all(&core.db)
            .await?;
    Ok(rows
        .into_iter()
        .map(|(id, name, icon)| (id, GroupName { name, icon: assets::image_from_json(icon.as_ref()) }))
        .collect())
}
