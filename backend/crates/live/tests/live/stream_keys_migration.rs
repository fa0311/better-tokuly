//! Migration 0912: the key a stream had is the person's own, and opens it as before. A module of its own: the migration
//! rebuilds the tables of the database.
use tokuly_live::hooks::AuthRequest;
use tokuly_proto::live::*;

use crate::common::*;
use crate::lifecycle::with_media_server;

/// The tables as 0911 leaves them, with the keys where they were.
const BEFORE: &str = "
    ALTER TABLE live_streams ADD COLUMN stream_key_sealed bytea NOT NULL DEFAULT '', ADD COLUMN stream_key_hash text NOT NULL DEFAULT '',
        ADD COLUMN key_rotated_at timestamptz NOT NULL DEFAULT now();
    UPDATE live_streams s SET stream_key_sealed = k.sealed, stream_key_hash = k.hash, key_rotated_at = k.made_at
        FROM live_stream_keys k WHERE k.stream_id = s.id;
    DROP TABLE live_stream_keys, live_publishers;";

#[tokio::test]
async fn the_key_of_a_stream_becomes_the_persons_own_and_stays_the_same() {
    let ctx = start_with(with_media_server()).await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "引っこしch").await;
    let (planned, over) = (ctx.stream(&alice, &channel, "予定").await, ctx.on_air(&alice, &channel, "おわり").await);
    let ingest = async |stream: &Stream| {
        let request = GetIngestInfoRequest { stream_id: card(stream).id.clone(), ..Default::default() };
        let info: GetIngestInfoResponse = ctx.call(STREAMS, "GetIngestInfo", Some(&alice), &request).await.unwrap();
        info.ingest.into_option().unwrap()
    };
    let before = ingest(&planned).await;
    ctx.end(&alice, &over).await;
    let db = &ctx.app.core.db;
    sqlx::raw_sql(BEFORE).execute(db).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0912_live_stream_keys.sql")).execute(db).await.unwrap();

    let kept: Vec<(String, bool)> = sqlx::query_as(
        "SELECT s.short_id, k.access_id IS NULL FROM live_stream_keys k JOIN live_streams s ON s.id = k.stream_id",
    )
    .fetch_all(db)
    .await
    .unwrap();
    assert_eq!(
        kept,
        [(card(&planned).short_id.clone(), true)],
        "nobody else had read it, and one that is over has none"
    );
    let after = ingest(&planned).await;
    assert_eq!((&after.stream_key, &after.key_rotated_at), (&before.stream_key, &before.key_rotated_at));
    let request = AuthRequest {
        action: "publish".into(),
        path: format!("live/{}", card(&planned).short_id),
        protocol: "rtmp".into(),
        token: before.stream_key.clone(),
        ..Default::default()
    };
    assert_eq!(ctx.live.authorize_media(&request).await.unwrap(), Ok(()));
}
