//! Migration 2900 carries the invites of groups with their uses, their ends and who waits by them. A module of its own:
//! it changes tables of the whole database.
use serde_json::{Value, json};

use crate::common::*;

/// The tables as 0612 made them, holding what is in the new ones.
const BEFORE: &str = "
    CREATE TABLE chat_invites (
        id uuid PRIMARY KEY DEFAULT uuidv7(),
        conversation_id uuid NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
        code text NOT NULL UNIQUE,
        created_by uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        max_uses integer NOT NULL DEFAULT 0,
        use_count integer NOT NULL DEFAULT 0 CHECK (use_count >= 0),
        expires_at timestamptz,
        revoked_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE chat_invite_uses (
        invite_id uuid NOT NULL REFERENCES chat_invites (id) ON DELETE CASCADE,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        joined_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (invite_id, user_id)
    );
    INSERT INTO chat_invites SELECT id, room_id, code, created_by, max_uses, use_count, expires_at, ended_at, created_at FROM invites;
    INSERT INTO chat_invite_uses SELECT invite_id, user_id, joined_at FROM invite_uses;
    ALTER TABLE chat_join_requests DROP CONSTRAINT chat_join_requests_invite_id_fkey,
        ADD CONSTRAINT chat_join_requests_invite_id_fkey FOREIGN KEY (invite_id) REFERENCES chat_invites (id) ON DELETE CASCADE;
    DROP TABLE invite_uses, invites;";

#[tokio::test]
async fn the_invites_of_groups_keep_their_uses_and_their_ends() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("引っ越す組", 1).await;
    let (joiner, waiter, late) =
        (ctx.app.user("joiner").await, ctx.app.user("waiter").await, ctx.app.user("late").await);
    let of_group = json!({ "conversationId": group.id });
    let make = async |max_uses: i32, seconds: i32| -> Value {
        let request = json!({ "conversationId": group.id, "maxUses": max_uses, "expiresInSeconds": seconds });
        let made: Value = ctx.call("GroupInvite", "CreateGroupInvite", &owner, &request).await.unwrap();
        made["invite"].clone()
    };
    let join = async |user, invite: &Value| {
        ctx.call::<_, Value>("GroupInvite", "JoinGroupByInvite", user, &json!({ "code": invite["code"] })).await
    };
    let (open, ended) = (make(2, 3600).await, make(0, 0).await);
    join(&joiner, &ended).await.unwrap();
    let end = json!({ "conversationId": group.id, "inviteId": ended["id"] });
    let _: Value = ctx.call("GroupInvite", "RevokeGroupInvite", &owner, &end).await.unwrap();
    let approve = json!({ "conversationId": group.id, "joinApproval": true });
    let _: Value = ctx.call("Conversation", "UpdateGroup", &owner, &approve).await.unwrap();
    join(&waiter, &open).await.unwrap();

    let told = async || {
        let links: Value = ctx.call("GroupInvite", "ListGroupInvites", &owner, &of_group).await.unwrap();
        let uses: Value = ctx.call("GroupInvite", "ListGroupInviteUses", &owner, &end).await.unwrap();
        let waiting: Value = ctx.call("GroupInvite", "ListGroupJoinRequests", &owner, &of_group).await.unwrap();
        json!([links, uses, waiting])
    };
    let before = told().await;
    assert_eq!(before[0]["invites"].as_array().unwrap().len(), 2, "{before}");
    let db = &ctx.app.core.db;
    sqlx::raw_sql(BEFORE).execute(db).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/2900_invites.sql")).execute(db).await.unwrap();
    assert_eq!(told().await, before);

    // The old link works as before, up to its limit; the ended one stays ended.
    assert_eq!(join(&late, &ended).await.unwrap_err().reason, "INVITE_INVALID");
    join(&late, &open).await.unwrap();
    let another = ctx.app.user("another").await;
    assert_eq!(join(&another, &open).await.unwrap_err().reason, "INVITE_INVALID");
}
