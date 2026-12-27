//! Migration 2418 and the step after it: every webhook there was goes on,
//! unproved. A module of its own: it rebuilds the tables of the database.
use tokuly_core::prelude::Time;
use tokuly_proto::dev::*;
use uuid::Uuid;

use crate::common::*;

/// The tables as 2417 leaves them.
const BEFORE: &str = "ALTER TABLE dev_webhooks DROP COLUMN destination_id; DROP TABLE dev_webhook_destinations;";

#[tokio::test]
async fn webhooks_from_before_go_on_unproved() {
    let ctx = start_with(tokuly_dev::DevConfig { webhook_host_rate_per_minute: 1000, ..config() }).await;
    let (alice, dana) = (ctx.app.user("alice").await, ctx.app.user("dana").await);
    let receiver = Receiver::on_its_own_host().await;
    let app = create_app(&ctx, &dana, &["dev:write", "social:read"], AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL).await;
    let by_app = with_token(&alice, &obtain_tokens(&ctx, &alice, &app, "dev:write social:read").await.0);
    let events = &["friend.request_received"];
    let (own, _) = create_webhook(&ctx, &alice, &receiver.url, events).await;
    let (japanese, _) = create_webhook(&ctx, &alice, "https://とくりー.ゆき.com/a", events).await;
    let (ascii, _) = create_webhook(&ctx, &alice, "https://XN--Y8J6B9ETT.xn--w8j2f.com./b", events).await;
    let (apps, _) = create_webhook(&ctx, &by_app, &receiver.url, events).await;
    assert_eq!(ctx.dev.fan_out(&friend_request(&alice, &dana)).await.unwrap(), 4);
    let db = &ctx.app.core.db;
    let edited = "SELECT array_agg(updated_at ORDER BY id) FROM dev_webhooks";
    let before: Vec<Time> = sqlx::query_scalar(edited).fetch_one(db).await.unwrap();
    sqlx::raw_sql(BEFORE).execute(db).await.unwrap();

    let migration = include_str!("../../../../migrations/2418_dev_webhook_destinations.sql");
    sqlx::raw_sql(migration).execute(db).await.unwrap();
    // A server from before that still runs makes none that nobody could deliver.
    let as_before = "INSERT INTO dev_webhooks (holder_id, url, description, event_types, secret_sealed, secret_hint)
                     SELECT holder_id, url, description, event_types, secret_sealed, secret_hint FROM dev_webhooks WHERE id = $1";
    let refused = sqlx::query(as_before).bind(Uuid::parse_str(&own.id).unwrap()).execute(db).await.unwrap_err();
    assert!(refused.as_database_error().unwrap().kind() == sqlx::error::ErrorKind::NotNullViolation, "{refused}");
    let checked = "SELECT convalidated FROM pg_constraint WHERE conname = 'dev_webhooks_destination_id_not_null'";
    let is_checked = async || -> bool { sqlx::query_scalar(checked).fetch_one(db).await.unwrap() };
    // One that nobody can place is named, not guessed at, and the others have theirs.
    let point = async |url: &str| {
        let point = "UPDATE dev_webhooks SET url = $2, destination_id = $3 WHERE id = $1";
        // Only for this: the constraint also refuses to touch a row that has none.
        let unset = "ALTER TABLE dev_webhooks DROP CONSTRAINT dev_webhooks_destination_id_not_null,
                     DISABLE TRIGGER dev_webhooks_updated_at";
        let set = "ALTER TABLE dev_webhooks ENABLE TRIGGER dev_webhooks_updated_at,
                   ADD CONSTRAINT dev_webhooks_destination_id_not_null NOT NULL destination_id NOT VALID";
        sqlx::raw_sql(unset).execute(db).await.unwrap();
        let id = Uuid::parse_str(&own.id).unwrap();
        sqlx::query(point).bind(id).bind(url).bind(None::<Uuid>).execute(db).await.unwrap();
        sqlx::raw_sql(set).execute(db).await.unwrap();
    };
    point("no address").await;
    let error = ctx.dev.place_webhooks().await.unwrap_err().to_string();
    assert!(error.contains(&own.id) && !error.contains(&japanese.id), "{error}");
    assert!(!is_checked().await);
    point(&own.url).await;
    ctx.dev.place_webhooks().await.unwrap();
    assert!(is_checked().await);
    // As every later start does.
    ctx.dev.place_webhooks().await.unwrap();

    let after: Vec<Time> = sqlx::query_scalar(edited).fetch_one(db).await.unwrap();
    assert_eq!(before, after, "nobody edited them");
    let mut destinations = Vec::new();
    for (caller, webhook) in [(&alice, &own), (&alice, &japanese), (&alice, &ascii), (&by_app, &apps)] {
        let request = GetWebhookRequest { webhook_id: webhook.id.clone(), ..Default::default() };
        let got: GetWebhookResponse =
            ctx.app.call(&format!("{WEBHOOK_SERVICE}/GetWebhook"), Some(caller), &request).await.unwrap();
        let got = got.webhook.as_option().unwrap();
        assert!(!got.host_proved_at.is_set());
        assert_eq!((&got.url, got.status), (&webhook.url, webhook.status));
        let destination: (Uuid, Option<Uuid>, Option<Uuid>, String) = sqlx::query_as(
            "SELECT d.id, d.app_id, d.account_id, d.host FROM dev_webhooks w JOIN dev_webhook_destinations d ON d.id = w.destination_id WHERE w.id = $1",
        )
        .bind(Uuid::parse_str(&webhook.id).unwrap())
        .fetch_one(db)
        .await
        .unwrap();
        destinations.push(destination);
    }
    assert_eq!(destinations[1], destinations[2], "one host in two spellings");
    assert_eq!(destinations[1].3, "xn--y8j6b9ett.xn--w8j2f.com");
    assert_eq!((destinations[0].1, destinations[0].2), (None, Some(alice.id)));
    assert_eq!((destinations[3].1, destinations[3].2), (Some(Uuid::parse_str(&app.id).unwrap()), None));
    // What waited is delivered.
    for webhook in [&own, &apps] {
        ctx.dev.deliver(delivery_ids(&ctx, &webhook.id).await[0]).await.unwrap();
    }
    assert_eq!(receiver.hits().len(), 2);
}
