//! Migration 0649: since when a member is there, for those who are in already. A module of its own: the migration
//! changes a table of the whole database.
use tokuly_proto::chat::*;
use uuid::Uuid;

use crate::common::*;

#[tokio::test]
async fn who_is_in_already_is_known_to_have_come_later() {
    let ctx = start().await;
    let (hana, sora) = ctx.friends("hana", "sora").await;
    let riku = ctx.app.user("riku").await;
    ctx.befriend(&hana, &riku).await;
    let group = ctx.group(&hana, "Trip", &[&sora]).await;
    ctx.text(&hana, &group.id, "before").await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![riku.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &hana, &add).await.unwrap();
    ctx.text(&hana, &group.id, "after").await;
    // One who was there from the start and one who came later clear it: only where their history begins moves.
    for user in [&sora, &riku] {
        let hide =
            HideConversationRequest { conversation_id: group.id.clone(), clear_history: true, ..Default::default() };
        let _: HideConversationResponse = ctx.call("Conversation", "HideConversation", user, &hide).await.unwrap();
    }
    let id: Uuid = group.id.parse().unwrap();
    let db = &ctx.app.core.db;
    let joined = async || -> Vec<(Uuid, i64)> {
        sqlx::query_as("SELECT user_id, joined_seq FROM chat_members WHERE conversation_id = $1 ORDER BY user_id")
            .bind(id)
            .fetch_all(db)
            .await
            .unwrap()
    };
    let before = joined().await;
    assert!(before.iter().any(|(user, seq)| *user == riku.id && *seq > 0));
    sqlx::raw_sql("ALTER TABLE chat_members DROP COLUMN joined_seq").execute(db).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0649_chat_joined_seq.sql")).execute(db).await.unwrap();
    assert_eq!(joined().await, before);
}
