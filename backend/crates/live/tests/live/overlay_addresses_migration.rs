//! Migration 0913: the address an overlay had is the person's own, and opens it as before. A module of its own: the
//! migration rebuilds the tables of the database.
use tokuly_proto::live::*;

use crate::common::*;

/// The tables as 0912 leaves them, with the addresses where they were.
const BEFORE: &str = "
    ALTER TABLE live_overlays ADD COLUMN token_hash text UNIQUE, ADD COLUMN token_sealed bytea, ADD COLUMN topic_key text UNIQUE;
    UPDATE live_overlays o SET token_hash = a.hash, token_sealed = a.sealed, topic_key = a.topic_key
        FROM live_overlay_addresses a WHERE a.overlay_id = o.id;
    ALTER TABLE live_overlays ALTER token_hash SET NOT NULL, ALTER token_sealed SET NOT NULL, ALTER topic_key SET NOT NULL;
    DROP TABLE live_overlay_addresses;";

#[tokio::test]
async fn the_address_of_an_overlay_becomes_the_persons_own_and_stays_the_same() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "引っこしch").await;
    for kind in [OverlayKind::OVERLAY_KIND_CHAT_BOX, OverlayKind::OVERLAY_KIND_GOAL] {
        let request = CreateOverlayRequest {
            channel_id: channel.summary.id.clone(),
            kind: kind.into(),
            name: "ウィジェット".into(),
            ..Default::default()
        };
        let _: CreateOverlayResponse = ctx.call(OVERLAYS, "CreateOverlay", Some(&alice), &request).await.unwrap();
    }
    let look = async || {
        let request = ListOverlaysRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
        let listed: ListOverlaysResponse = ctx.call(OVERLAYS, "ListOverlays", Some(&alice), &request).await.unwrap();
        let mut seen = Vec::new();
        for overlay in listed.overlays {
            let request = GetOverlayRequest { token: overlay.token.clone(), ..Default::default() };
            let page: GetOverlayResponse = ctx.call(OVERLAYS, "GetOverlay", None, &request).await.unwrap();
            seen.push((overlay.id, overlay.url, page.realtime_topic));
        }
        seen
    };
    let before = look().await;
    let db = &ctx.app.core.db;
    sqlx::raw_sql(BEFORE).execute(db).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0913_live_overlay_addresses.sql")).execute(db).await.unwrap();
    assert_eq!((look().await, before.len()), (before, 2));
}
