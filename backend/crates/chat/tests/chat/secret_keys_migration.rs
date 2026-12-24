//! Migration 0624: devices keep their keys, and KeyPackages from before get the end their leaf carries. A module of
//! its own: the migration changes the tables of the whole database.
use crate::common::*;
use tokuly_chat::ChatConfig;
use tokuly_proto::chat::*;
use uuid::Uuid;

#[tokio::test]
async fn devices_and_their_key_packages_are_carried_over() {
    let ctx = start_with(ChatConfig { e2ee_enabled: true, ..test_config() }).await;
    let user = ctx.app.user("hana").await;
    let request = RegisterDeviceRequest { signature_key: vec![7; 32], ..Default::default() };
    let registered: RegisterDeviceResponse =
        ctx.call("SecretTalk", "RegisterDevice", &user, &request).await.expect("register device");
    let device: Uuid = registered.device.as_option().unwrap().id.parse().unwrap();
    // The tables as they were before, with a KeyPackage of ten days ago and one of twenty.
    let db = &ctx.app.core.db;
    sqlx::raw_sql(
        "ALTER TABLE chat_mls_devices DROP CONSTRAINT chat_mls_devices_key_fkey, ADD COLUMN signature_key bytea;
         UPDATE chat_mls_devices d SET signature_key = k.signature_key FROM chat_mls_device_keys k WHERE k.device_id = d.id;
         ALTER TABLE chat_mls_devices ALTER COLUMN signature_key SET NOT NULL;
         DROP TABLE chat_mls_device_keys;
         ALTER TABLE chat_mls_key_packages DROP COLUMN expires_at;",
    )
    .execute(db)
    .await
    .unwrap();
    for days in [10, 20] {
        sqlx::query(
            "INSERT INTO chat_mls_key_packages (device_id, data, created_at) VALUES ($1, '\\x01', now() - make_interval(days => $2))",
        )
        .bind(device)
        .bind(days)
        .execute(db)
        .await
        .unwrap();
    }
    sqlx::raw_sql(include_str!("../../../../migrations/0624_chat_secret_key_lifetimes.sql")).execute(db).await.unwrap();

    let key: (Uuid, Vec<u8>) =
        sqlx::query_as("SELECT user_id, signature_key FROM chat_mls_device_keys WHERE device_id = $1")
            .bind(device)
            .fetch_one(db)
            .await
            .unwrap();
    assert_eq!(key, (user.id, vec![7; 32]));
    // The client library's lifetime then was a good fifteen days.
    let usable: Vec<bool> =
        sqlx::query_scalar("SELECT expires_at > now() FROM chat_mls_key_packages ORDER BY created_at DESC")
            .fetch_all(db)
            .await
            .unwrap();
    assert_eq!(usable, [true, false]);
}
