//! What other domains may ask about group chats: who is in one, and since
//! when. For what is shared with a group outside its messages (a 2-second
//! vlog). Direct conversations and secret talks are no groups here, and neither
//! are anonymous groups: what is shared outside the chat shows an account.
use std::collections::HashMap;

use tokuly_core::prelude::*;
use tokuly_media::assets;
use tokuly_proto::common::Image;
use tokuly_social::graph;

use crate::{
    BOT_HANDLE,
    model::{kind, request, role},
};

/// A group someone is in.
#[derive(Debug, Clone, Copy, PartialEq, Eq, sqlx::FromRow)]
pub struct GroupMembership {
    pub conversation_id: Uuid,
    /// When they joined, the last time: they see nothing said before.
    pub joined_at: Time,
}

/// What a group is called, how many are in it and whose it is.
#[derive(Debug, Clone)]
pub struct GroupName {
    pub name: String,
    pub icon: Option<Image>,
    /// Shown where it has no icon; may be empty.
    pub emoji: String,
    pub member_count: i32,
    pub owner_id: Uuid,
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
    let rows: Vec<(Uuid, String, Option<serde_json::Value>, String, i32, Uuid)> = sqlx::query_as(
        "SELECT c.id, c.name, c.icon, c.emoji, c.member_count, m.user_id FROM chat_conversations c
         JOIN chat_members m ON m.conversation_id = c.id AND m.role = $3
         WHERE c.id = ANY($1) AND c.kind = $2",
    )
    .bind(conversation_ids)
    .bind(kind::GROUP)
    .bind(role::OWNER)
    .fetch_all(&core.db)
    .await?;
    Ok(rows
        .into_iter()
        .map(|(id, name, icon, emoji, member_count, owner_id)| {
            let icon = assets::image_from_json(icon.as_ref());
            (id, GroupName { name, icon, emoji, member_count, owner_id })
        })
        .collect())
}

/// Of `user_ids`, those who are in a group as this connection sees it: for a change of another domain that may only be
/// made while they are.
pub async fn of_these_in_group(
    conn: &mut sqlx::PgConnection,
    conversation_id: Uuid,
    user_ids: &[Uuid],
) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT m.user_id FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id AND c.kind = $3
         WHERE m.conversation_id = $1 AND m.user_id = ANY($2)",
    )
    .bind(conversation_id)
    .bind(user_ids)
    .bind(kind::GROUP)
    .fetch_all(conn)
    .await?)
}

/// Whether `user_id` was asked into a group by name and has not answered.
pub async fn is_asked(core: &Core, conversation_id: Uuid, user_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM chat_group_invitations WHERE conversation_id = $1 AND user_id = $2)",
    )
    .bind(conversation_id)
    .bind(user_id)
    .fetch_one(&core.db)
    .await?)
}

/// The groups `user_id` was asked into and has not answered.
pub async fn invited_to(core: &Core, user_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar("SELECT conversation_id FROM chat_group_invitations WHERE user_id = $1")
        .bind(user_id)
        .fetch_all(&core.db)
        .await?)
}

/// Everyone else in a group of `user_id`'s, to be asked to something they start with it, friends of theirs or not.
/// Left out are Tokuly Bot, closed accounts and whoever is in a block with them. `CONVERSATION_NOT_FOUND` when they are
/// not in it.
pub async fn everyone_else_in(core: &Core, conversation_id: Uuid, user_id: Uuid) -> AppResult<Vec<Uuid>> {
    group_membership(core, conversation_id, user_id).await?;
    let mut people: Vec<Uuid> = sqlx::query_scalar(
        "SELECT m.user_id FROM chat_members m JOIN users u ON u.id = m.user_id
         WHERE m.conversation_id = $1 AND m.user_id <> $2
           AND u.handle <> $3 AND u.deleted_at IS NULL AND u.banned_at IS NULL
         ORDER BY m.joined_at, m.user_id",
    )
    .bind(conversation_id)
    .bind(user_id)
    .bind(BOT_HANDLE)
    .fetch_all(&core.db)
    .await?;
    let apart = graph::blocked_ids_either(core, user_id).await?;
    people.retain(|id| !apart.contains(id));
    Ok(people)
}
