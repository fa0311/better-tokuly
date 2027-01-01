//! A short posted from a clip, with the bridge the server wires between the
//! shorts and the live domain: it says which live the clip was cut from, and so
//! the short is where that live was.
use chrono::{DateTime, Duration, Utc};
use serde_json::{Value, json};
use tokuly_media::testing::ready_video;
use tokuly_proto::media::AssetPurpose;
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::testing::every_domain;

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    let answer = app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await;
    answer.unwrap_or_else(|error| panic!("{procedure}: {error}"))
}

async fn stand_at(app: &TestApp, user: &TestUser, (lat, lng): (f64, f64), at: DateTime<Utc>) {
    let position = json!({ "lat": lat, "lng": lng });
    let sample = json!({ "position": position, "accuracyMeters": 8.0, "recordedAt": at.to_rfc3339() });
    let taken = done(app, user, "geo.v1.LocationService/ReportLocations", json!({ "samples": [sample] })).await;
    assert_eq!(taken["acceptedCount"], 1);
}

#[tokio::test]
async fn a_short_from_a_clip_is_where_its_live_was() {
    let (app, domains) = every_domain().await;
    let (app, db) = (&app, &app.core.db);
    let author = app.user("streamer").await;
    let (then, since) = ((35.6586, 139.7454), (43.0687, 141.3508));

    stand_at(app, &author, then, Utc::now()).await;
    let handle = format!("ch_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
    let channel = json!({ "handle": handle, "name": "散歩" });
    let channel = done(app, &author, "video.v1.ChannelService/CreateChannel", channel).await;
    let channel = channel["channel"]["summary"]["id"].clone();
    let live = json!({ "channelId": channel, "title": "配信", "visibility": "VISIBILITY_PUBLIC", "onMap": true });
    let live = done(app, &author, "live.v1.LiveStreamService/CreateStream", live).await;
    let live: Uuid = live["stream"]["summary"]["id"].as_str().unwrap().parse().unwrap();
    domains.live.go_live(live).await.unwrap().expect("on air");
    // Positions are taken a second apart at least.
    stand_at(app, &author, since, Utc::now() + Duration::seconds(2)).await;

    let media = ready_video(&app.core, author.id, AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE).await.unwrap();
    let clip = Uuid::now_v7();
    sqlx::query(
        "INSERT INTO live_clips (id, short_id, creator_id, channel_id, owner_id, stream_id, title, start_seconds,
                                 duration_seconds, status, asset_id)
         SELECT $1, left($1::text, 4) || right($1::text, 8), $2, s.channel_id, s.owner_id, s.id, '神回', 0, 5, 2, $3
         FROM live_streams s WHERE s.id = $4",
    )
    .bind(clip)
    .bind(author.id)
    .bind(media.id)
    .bind(live)
    .execute(db)
    .await
    .unwrap();
    let short = json!({
        "channelId": channel,
        "assetId": media.id,
        "source": { "type": "SUBJECT_TYPE_CLIP", "id": clip },
        "visibility": "VISIBILITY_FRIENDS",
        "onMap": true,
    });
    let short = done(app, &author, "shorts.v1.ShortService/CreateShort", short).await;
    let short: Uuid = short["short"]["id"].as_str().unwrap().parse().unwrap();

    let at: (f64, f64) = sqlx::query_as("SELECT lat, lng FROM geo_wheres WHERE subject_id = $1")
        .bind(short)
        .fetch_one(db)
        .await
        .expect("the short has a place");
    assert!((at.0 - then.0).abs() < 1e-4 && (at.1 - then.1).abs() < 1e-4, "{at:?}");
}
