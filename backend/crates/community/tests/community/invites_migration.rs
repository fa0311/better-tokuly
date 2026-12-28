//! Migration 2900 carries the invites of communities with their notes, their uses and their ends. A module of its own: it
//! changes tables of the whole database.
use serde_json::{Value, json};

use crate::common::*;

const SVC: &str = "CommunityService";

/// The table as 2300 made it, holding what is in the new one.
const BEFORE: &str = "
    CREATE TABLE community_invites (
        id uuid PRIMARY KEY DEFAULT uuidv7(),
        community_id uuid NOT NULL REFERENCES communities (id) ON DELETE CASCADE,
        code text NOT NULL UNIQUE,
        created_by uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        note text NOT NULL DEFAULT '',
        max_uses integer NOT NULL DEFAULT 0,
        use_count integer NOT NULL DEFAULT 0,
        expires_at timestamptz,
        revoked_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO community_invites
    SELECT id, room_id, code, created_by, note, max_uses, use_count, expires_at, ended_at, created_at FROM invites;
    DROP TABLE invite_uses, invites;";

#[tokio::test]
async fn the_invites_of_communities_keep_their_uses_and_their_ends() {
    let ctx = start().await;
    let (owner, first, second, third) = (
        ctx.app.user("Owner").await,
        ctx.app.user("First").await,
        ctx.app.user("Second").await,
        ctx.app.user("Third").await,
    );
    let community = ctx.public(&owner).await;
    let make = async |note: &str| -> Value {
        let request = json!({ "communityId": community.id, "note": note, "maxUses": 2, "expiresInSeconds": 3600 });
        let made: Value = ctx.call(SVC, "CreateInvite", Some(&owner), &request).await.unwrap();
        made["invite"].clone()
    };
    let (open, ended) = (make("オリエンテーション用").await, make("終わったもの").await);
    let (open_code, ended_code) = (open["code"].as_str().unwrap(), ended["code"].as_str().unwrap());
    ctx.try_join(&first, "", open_code).await.unwrap();
    let _: Value = ctx.call(SVC, "RevokeInvite", Some(&owner), &json!({ "inviteId": ended["id"] })).await.unwrap();

    let told = async || -> Value {
        ctx.call(SVC, "ListInvites", Some(&owner), &json!({ "communityId": community.id })).await.unwrap()
    };
    let before = told().await;
    assert_eq!((before["invites"].as_array().unwrap().len(), &before["invites"][0]["useCount"]), (1, &json!(1)));
    let db = &ctx.app.core.db;
    sqlx::raw_sql(BEFORE).execute(db).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/2900_invites.sql")).execute(db).await.unwrap();
    assert_eq!(told().await, before);

    assert_eq!(ctx.try_join(&second, "", ended_code).await.unwrap_err().reason, "INVITE_INVALID");
    ctx.try_join(&second, "", open_code).await.unwrap();
    assert_eq!(ctx.try_join(&third, "", open_code).await.unwrap_err().reason, "INVITE_INVALID");
}
