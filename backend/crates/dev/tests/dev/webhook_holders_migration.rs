//! Migration 2417: every webhook there was stays its account's own. A module
//! of its own: the migration rebuilds the tables of the database.
use tokuly_proto::dev::{ListWebhooksRequest, ListWebhooksResponse};
use uuid::Uuid;

use crate::common::*;

/// The tables as 2416 leaves them, with the bodies it stored.
const BEFORE: &str = "
    ALTER TABLE dev_webhooks ADD COLUMN account_id uuid REFERENCES users (id) ON DELETE CASCADE;
    UPDATE dev_webhooks w SET account_id = h.account_id FROM dev_webhook_holders h WHERE h.id = w.holder_id;
    ALTER TABLE dev_webhooks ALTER COLUMN account_id SET NOT NULL, DROP COLUMN holder_id;
    DROP TABLE dev_webhook_holders;
    CREATE INDEX dev_webhooks_account ON dev_webhooks (account_id, id);
    UPDATE dev_webhook_deliveries SET payload = (payload - 'timestamp') || jsonb_build_object('time', payload->'timestamp');";

#[tokio::test]
async fn webhooks_stay_their_accounts_and_what_waits_is_delivered() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let receiver = Receiver::start().await;
    let mut hers = Vec::new();
    for _ in 0..2 {
        hers.push(create_webhook(&ctx, &alice, &receiver.url, &["friend.request_received"]).await);
    }
    let (his, _) = create_webhook(&ctx, &bob, &receiver.url, &["friend.request_received"]).await;
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &bob)).await.unwrap(), 2);
    let db = &ctx.app.core.db;
    sqlx::raw_sql(BEFORE).execute(db).await.unwrap();
    // Sealed as they were: a secret of the shape Tokuly had is the key as it is written.
    let old_secret = "tkl_whs_0123456789abcdefghijABCDEFGHIJ01234427O1m3";
    sqlx::query("UPDATE dev_webhooks SET secret_sealed = $2 WHERE id = $1")
        .bind(Uuid::parse_str(&hers[0].0.id).unwrap())
        .bind(ctx.app.core.keys.seal("dev/webhook-secret", old_secret.as_bytes()))
        .execute(db)
        .await
        .unwrap();
    let edited = "SELECT array_agg(updated_at ORDER BY id) FROM dev_webhooks";
    let before: Vec<tokuly_core::prelude::Time> = sqlx::query_scalar(edited).fetch_one(db).await.unwrap();

    let migration = include_str!("../../../../migrations/2417_dev_webhook_holders.sql");
    sqlx::raw_sql(migration).execute(db).await.unwrap();

    let after: Vec<tokuly_core::prelude::Time> = sqlx::query_scalar(edited).fetch_one(db).await.unwrap();
    assert_eq!(before, after, "nobody edited them");
    for (person, ids) in [(&alice, vec![&hers[0].0.id, &hers[1].0.id]), (&bob, vec![&his.id])] {
        let listed: ListWebhooksResponse = ctx
            .app
            .call(&format!("{WEBHOOK_SERVICE}/ListWebhooks"), Some(person), &ListWebhooksRequest::default())
            .await
            .unwrap();
        assert_eq!(listed.webhooks.iter().map(|webhook| &webhook.id).collect::<Vec<_>>(), ids);
    }
    for (webhook, _) in &hers {
        ctx.dev.deliver(delivery_ids(&ctx, &webhook.id).await[0]).await.unwrap();
    }
    let hits = receiver.hits();
    assert_eq!(hits.len(), 2);
    for hit in &hits {
        let body = hit.json();
        assert!(body["timestamp"].is_string() && body.get("time").is_none(), "{body}");
    }
    // What the documents tell the owner of an old secret to do: write it as the standard does.
    use base64::Engine as _;
    let in_the_standard = format!("whsec_{}", base64::engine::general_purpose::STANDARD.encode(old_secret));
    assert!(hits[0].is_signed_with(&in_the_standard));
    assert!(hits[1].is_signed_with(&hers[1].1));
    // And new ones can be made.
    create_webhook(&ctx, &alice, &receiver.url, &["friend.added"]).await;
}
