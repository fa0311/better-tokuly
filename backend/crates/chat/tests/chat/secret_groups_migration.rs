//! Migration 0648: what a commit's envelope said becomes columns, and a welcome is kept once. A module of its own: the
//! migration changes the tables of the whole database.
use tokuly_chat::ChatConfig;
use uuid::Uuid;

use crate::common::*;

#[tokio::test]
async fn commits_and_welcomes_are_carried_over() {
    let ctx = start_with(ChatConfig { e2ee_enabled: true, ..test_config() }).await;
    let (hana, sora) = ctx.friends("hana", "sora").await;
    let conversation: Uuid = ctx.direct(&hana, &sora).await.id.parse().unwrap();
    let (first, second) = (ctx.device(&hana).await, ctx.device(&sora).await);
    let (first, second): (Uuid, Uuid) = (first.parse().unwrap(), second.parse().unwrap());
    let db = &ctx.app.core.db;
    // The tables as they were before.
    sqlx::raw_sql(
        "DROP TABLE chat_mls_welcome_messages CASCADE;
         DROP INDEX chat_mls_welcomes_message;
         ALTER TABLE chat_mls_welcomes ADD COLUMN data bytea NOT NULL;
         CREATE INDEX chat_mls_welcomes_conversation ON chat_mls_welcomes (conversation_id);
         ALTER TABLE chat_mls_commits DROP COLUMN device_ids, DROP COLUMN restart;",
    )
    .execute(db)
    .await
    .unwrap();
    let envelope = |restart: u8, devices: &[Uuid], mls: &[u8]| {
        let mut out = vec![1, restart];
        out.extend(first.as_bytes());
        out.push(devices.len() as u8);
        devices.iter().for_each(|id| out.extend(id.as_bytes()));
        out.extend(mls);
        out
    };
    for (epoch, data) in [
        envelope(1, &[first, second], b""),
        envelope(0, &[first], b"an MLS commit"),
        // Of no client of ours, one of them cut short.
        b"garbage".to_vec(),
        envelope(0, &[first, second], b"")[..30].to_vec(),
    ]
    .into_iter()
    .enumerate()
    {
        sqlx::query("INSERT INTO chat_mls_commits (conversation_id, epoch, device_id, data) VALUES ($1, $2, $3, $4)")
            .bind(conversation)
            .bind(epoch as i64)
            .bind(first)
            .bind(data)
            .execute(db)
            .await
            .unwrap();
    }
    for device in [first, second] {
        sqlx::query(
            "INSERT INTO chat_mls_welcomes (device_id, conversation_id, epoch, key_package_id, data)
             VALUES ($1, $2, 1, uuidv7(), 'welcome')",
        )
        .bind(device)
        .bind(conversation)
        .execute(db)
        .await
        .unwrap();
    }
    sqlx::raw_sql(include_str!("../../../../migrations/0648_chat_secret_groups.sql")).execute(db).await.unwrap();

    let commits: Vec<(bool, Vec<Uuid>, Vec<u8>)> =
        sqlx::query_as("SELECT restart, device_ids, data FROM chat_mls_commits ORDER BY epoch")
            .fetch_all(db)
            .await
            .unwrap();
    assert_eq!(
        commits,
        [
            (true, vec![first, second], vec![]),
            (false, vec![first], b"an MLS commit".to_vec()),
            (true, vec![], vec![]),
            (true, vec![], vec![]),
        ]
    );
    let welcomes: Vec<(Uuid, Vec<u8>)> = sqlx::query_as(
        "SELECT w.device_id, g.data FROM chat_mls_welcomes w
         JOIN chat_mls_welcome_messages g USING (conversation_id, epoch) ORDER BY w.device_id",
    )
    .fetch_all(db)
    .await
    .unwrap();
    assert_eq!(welcomes, [(first, b"welcome".to_vec()), (second, b"welcome".to_vec())]);
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM chat_mls_welcome_messages").fetch_one(db).await.unwrap();
    assert_eq!(kept, 1);
}
