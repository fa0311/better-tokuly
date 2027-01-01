//! What a streamer makes from their live is where the live was: its recording,
//! and a short they post from a clip of it. The author has gone somewhere else
//! since, so that a place taken from where they are now would show.
use chrono::{Duration, Utc};
use serde_json::{Value, json};
use tokuly_live::events::ArchiveJob;
use tokuly_media::testing::ready_video;
use tokuly_proto::{common::Visibility, media::AssetPurpose, video::VideoOrigin};
use tokuly_testkit::TestUser;
use tokuly_video::videos::{self, NewVideo};
use uuid::Uuid;

use crate::wheres::{SPOT, World, text};

/// Where the author is once the live is over, far from [`SPOT`].
const LATER: (f64, f64) = (-43.5, -118.25);

impl World {
    /// The author has gone to [`LATER`].
    async fn move_on(&self) {
        let sample = json!({
            "position": { "lat": LATER.0, "lng": LATER.1 },
            "accuracyMeters": 8.0,
            // Positions are taken a second apart at least.
            "recordedAt": (Utc::now() + Duration::seconds(2)).to_rfc3339(),
        });
        let taken = self.post("geo.v1.LocationService/ReportLocations", json!({ "samples": [sample] })).await;
        assert_eq!(taken["acceptedCount"], 1);
    }

    pub(crate) async fn channel(&self, user: &TestUser) -> String {
        let handle = format!("ch_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
        let channel =
            self.call(user, "video.v1.ChannelService/CreateChannel", json!({ "handle": handle, "name": "散歩" })).await;
        text(&channel["channel"]["summary"]["id"])
    }

    /// A live of the author's that goes on air.
    async fn on_air(&self, channel: &str, visibility: &str, on_map: bool) -> Uuid {
        let stream = json!({ "channelId": channel, "title": "配信", "visibility": visibility, "onMap": on_map });
        let stream = self.post("live.v1.LiveStreamService/CreateStream", stream).await;
        let id: Uuid = text(&stream["stream"]["summary"]["id"]).parse().unwrap();
        self.live.go_live(id).await.unwrap().expect("on air");
        id
    }

    /// Ends the live and turns its recording into a video, as the job does.
    /// (The file is there already, as after a first attempt that stopped.)
    async fn recording_of(&self, live: Uuid) -> String {
        self.post("live.v1.LiveStreamService/EndStream", json!({ "streamId": live })).await;
        let file = ready_video(&self.app.core, self.author.id, AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE).await.unwrap();
        sqlx::query("UPDATE live_streams SET archive_asset_id = $2 WHERE id = $1")
            .bind(live)
            .bind(file.id)
            .execute(&self.app.core.db)
            .await
            .unwrap();
        self.live.archive(ArchiveJob { stream_id: live }).await.unwrap();
        let made: Uuid = sqlx::query_scalar("SELECT archive_video_id FROM live_streams WHERE id = $1")
            .bind(live)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap();
        made.to_string()
    }

    /// An ended live with its recording.
    pub(crate) async fn recorded(&self, channel: &str, visibility: &str, on_map: bool) -> (Uuid, String) {
        let live = self.on_air(channel, visibility, on_map).await;
        (live, self.recording_of(live).await)
    }

    /// A recording of the live that nobody has published yet.
    pub(crate) async fn unpublished(&self, channel: &str, live: Uuid) -> String {
        let core = &self.app.core;
        let file = ready_video(core, self.author.id, AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE).await.unwrap();
        let new = NewVideo {
            visibility: Visibility::VISIBILITY_FRIENDS,
            origin: VideoOrigin::VIDEO_ORIGIN_LIVE_ARCHIVE,
            origin_id: Some(live),
            ..NewVideo::new(channel.parse().unwrap(), file.id, "アーカイブ")
        };
        videos::create_from_asset(core, new).await.unwrap().to_string()
    }

    /// `cutter` posts a short from a clip of the live.
    async fn short_of(&self, live: Uuid, cutter: &TestUser, channel: &str, on_map: bool) -> String {
        let media =
            ready_video(&self.app.core, self.author.id, AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE).await.unwrap();
        let clip = Uuid::now_v7();
        sqlx::query(
            "INSERT INTO live_clips (id, short_id, creator_id, channel_id, owner_id, stream_id, title, start_seconds,
                                     duration_seconds, status, asset_id)
             SELECT $1, left($1::text, 4) || right($1::text, 8), $2, s.channel_id, s.owner_id, s.id, '神回', 0, 5, 2, $3
             FROM live_streams s WHERE s.id = $4",
        )
        .bind(clip)
        .bind(cutter.id)
        .bind(media.id)
        .bind(live)
        .execute(&self.app.core.db)
        .await
        .unwrap();
        let short = json!({
            "channelId": channel,
            "assetId": media.id,
            "source": { "type": "SUBJECT_TYPE_CLIP", "id": clip },
            "visibility": "VISIBILITY_FRIENDS",
            "onMap": on_map,
        });
        text(&self.call(cutter, "shorts.v1.ShortService/CreateShort", short).await["short"]["id"])
    }

    /// Where `subject` is on `viewer`'s map, and in the author's reel as they
    /// see it: the two have the same.
    pub(crate) async fn seen_at(&self, viewer: &TestUser, subject: &str) -> Option<Value> {
        let place = self.map_of(viewer).await.into_iter().find(|(id, _)| id == subject).map(|(_, place)| place);
        let reels = self.call(viewer, "feed.v1.MapStoryService/ListMapStories", json!({})).await;
        let own = reels["myReel"].clone();
        let reels = reels["reels"].as_array().cloned().unwrap_or_default().into_iter().chain([own]);
        let items = reels.flat_map(|reel| reel["items"].as_array().cloned().unwrap_or_default());
        let in_reel = items.map(|item| item["activity"].clone()).find(|activity| activity["subject"]["id"] == subject);
        assert_eq!(in_reel.map(|activity| activity["where"]["id"].clone()), place.as_ref().map(|at| at["id"].clone()));
        place
    }
}

fn point(place: &Value) -> (f64, f64) {
    (place["point"]["lat"].as_f64().expect("a latitude"), place["point"]["lng"].as_f64().expect("a longitude"))
}

#[tokio::test]
async fn a_recording_is_where_its_live_was_and_keeps_that() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let live = world.on_air(&channel, "VISIBILITY_FRIENDS", true).await;
    let nowhere = world.on_air(&channel, "VISIBILITY_FRIENDS", false).await;
    world.move_on().await;
    let recording = world.recording_of(live).await;

    let lives = world.seen_at(&world.near, &live.to_string()).await.expect("the live");
    for friend in [&world.near, &world.far] {
        let place = world.seen_at(friend, &recording).await.expect("the recording");
        assert_eq!(point(&place), SPOT);
        assert_eq!((&place["source"], &place["at"]), (&json!("WHERE_SOURCE_OWN_POSITION"), &lives["at"]));
        assert_ne!(place["id"], lives["id"], "a place of its own");
    }
    let stranger = world.app.user("stranger").await;
    assert!(world.seen_at(&stranger, &recording).await.is_none());

    // The form that publishes what is from a live knows that it has a place: it has the short ID of a clip's.
    for (live, has) in [(live, true), (nowhere, false)] {
        let short: String = sqlx::query_scalar("SELECT short_id FROM live_streams WHERE id = $1")
            .bind(live)
            .fetch_one(&world.app.core.db)
            .await
            .unwrap();
        let asked = json!({ "subjects": [{ "type": "SUBJECT_TYPE_LIVE_STREAM", "id": short }] });
        let answer = world.post("engagement.v1.EngagementService/BatchGetEngagement", asked).await;
        assert_eq!(answer["engagements"][0]["whereId"].is_string(), has, "{answer}");
    }

    // A live without a place gives none.
    let plain = world.recording_of(nowhere).await;
    assert!(world.seen_at(&world.author, &plain).await.is_none() && world.seen_at(&world.near, &plain).await.is_none());

    // What the live loses, the recording keeps; with the recording its own goes.
    world.post("geo.v1.WhereService/RemoveWhere", json!({ "whereId": lives["id"] })).await;
    assert!(world.seen_at(&world.near, &live.to_string()).await.is_none());
    assert!(world.seen_at(&world.near, &recording).await.is_some());
    world.post("video.v1.VideoService/DeleteVideo", json!({ "videoId": recording })).await;
    assert!(world.seen_at(&world.near, &recording).await.is_none());
    world.relay().await;
    assert_eq!(world.wheres_of(&recording).await, 0);
}

impl World {
    pub(crate) async fn wheres_of(&self, subject: &str) -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM geo_wheres WHERE subject_id = $1::uuid")
            .bind(subject)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }
}

/// Who publishes a recording by hand has the switch of any video; what it puts
/// on the map is the live's place, now or at a set time.
#[tokio::test]
async fn publishing_a_recording_puts_it_where_the_live_was() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let live = world.on_air(&channel, "VISIBILITY_FRIENDS", true).await;
    world.move_on().await;
    let publish = async |id: &str, on_map: bool, at: Option<String>| {
        let request = json!({ "videoId": id, "onMap": on_map, "publishAt": at });
        world.post("video.v1.VideoService/PublishVideo", request).await;
    };
    let shown = world.unpublished(&channel, live).await;
    publish(&shown, true, None).await;
    assert_eq!(point(&world.seen_at(&world.near, &shown).await.expect("on the map")), SPOT);
    let hidden = world.unpublished(&channel, live).await;
    publish(&hidden, false, None).await;
    assert!(world.seen_at(&world.author, &hidden).await.is_none());
    assert_eq!(world.wheres_of(&hidden).await, 0);
    let later = world.unpublished(&channel, live).await;
    publish(&later, true, Some((Utc::now() + Duration::days(1)).to_rfc3339())).await;
    assert_eq!(world.wheres_of(&later).await, 1);
}

/// The recording goes to whom it is for, as its live did.
#[tokio::test]
async fn a_recording_for_fewer_is_on_fewer_maps() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let close = world.post("social.v1.CircleService/ListCircles", json!({})).await;
    let circles = close["circles"].as_array().expect("circles");
    let close = circles.iter().find(|circle| circle["kind"] == "CIRCLE_KIND_CLOSE_FRIENDS").expect("close friends");
    let add = json!({ "circleId": close["id"], "userIds": [world.near.id] });
    world.post("social.v1.CircleService/AddCircleMembers", add).await;
    let (live, recording) = world.recorded(&channel, "VISIBILITY_CLOSE_FRIENDS", true).await;
    for subject in [live.to_string(), recording] {
        // (The map only: what is for close friends is in no reel.)
        assert!(world.map_of(&world.near).await.iter().any(|(id, _)| *id == subject));
        assert!(world.map_of(&world.far).await.iter().all(|(id, _)| *id != subject));
    }
}

/// The recording says where its author was at the time of the live: who
/// deletes that time deletes it there too.
#[tokio::test]
async fn deleting_the_history_of_the_live_takes_the_recordings_place() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let live = world.on_air(&channel, "VISIBILITY_FRIENDS", true).await;
    let until = Utc::now();
    tokio::time::sleep(std::time::Duration::from_millis(20)).await;
    let recording = world.recording_of(live).await;
    assert!(world.seen_at(&world.near, &recording).await.is_some());
    let time = json!({ "from": (until - Duration::hours(1)).to_rfc3339(), "to": until.to_rfc3339() });
    world.post("geo.v1.HistoryService/DeleteHistory", time).await;
    assert!(world.seen_at(&world.author, &recording).await.is_none());
}

/// Who stopped showing what they post on the map has nothing more recorded.
#[tokio::test]
async fn nothing_is_carried_once_the_setting_is_off() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let live = world.on_air(&channel, "VISIBILITY_PUBLIC", true).await;
    world.show_posts_on_map(false).await;
    let recording = world.recording_of(live).await;
    let short = world.short_of(live, &world.author, &channel, true).await;
    for subject in [&recording, &short] {
        assert!(world.seen_at(&world.author, subject).await.is_none());
    }
    assert!(world.seen_at(&world.near, &live.to_string()).await.is_some(), "what was there stays");
}

impl World {
    pub(crate) async fn show_posts_on_map(&self, on: bool) {
        let change = json!({ "privacyChange": { "sharePostsOnMap": on } });
        self.post("identity.v1.AccountService/UpdateSettings", change).await;
        self.relay().await;
    }
}

#[tokio::test]
async fn a_short_from_ones_own_clip_is_where_the_live_was() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let live = world.on_air(&channel, "VISIBILITY_PUBLIC", true).await;
    let nowhere = world.on_air(&channel, "VISIBILITY_PUBLIC", false).await;
    world.move_on().await;

    let short = world.short_of(live, &world.author, &channel, true).await;
    assert_eq!(point(&world.seen_at(&world.near, &short).await.expect("on the map")), SPOT);
    // The switch of the short still decides.
    let hidden = world.short_of(live, &world.author, &channel, false).await;
    assert!(world.seen_at(&world.author, &hidden).await.is_none());
    // From a live without a place it is as any short: where it is posted from.
    let plain = world.short_of(nowhere, &world.author, &channel, true).await;
    assert_eq!(point(&world.seen_at(&world.near, &plain).await.expect("on the map")), LATER);

    // Somebody else's short never says where the streamer was.
    let cutters = world.channel(&world.near).await;
    let theirs = world.short_of(live, &world.near, &cutters, true).await;
    assert_eq!(world.wheres_of(&theirs).await, 0);
}
