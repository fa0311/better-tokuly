//! Every kind of thing that says where it happened, posted through its own
//! domain's API: the friend who sees the author's precise position
//! finds it on the map, the one who does not finds nothing, and no domain
//! keeps or tells the position itself (`tokuly_core::wheres`).
use std::{collections::HashSet, sync::Arc};

use chrono::{Duration, Utc};
use serde_json::{Value, json};
use tokuly_ask::{Ask, AskConfig};
use tokuly_community::{Community, CommunityConfig};
use tokuly_core::{AppResult, Core};
use tokuly_engagement::{Engagement, EngagementConfig};
use tokuly_feed::{Feed, FeedConfig};
use tokuly_geo::{Geo, GeoConfig};
use tokuly_live::{Live, LiveConfig};
use tokuly_media::{
    Media, MediaConfig,
    testing::{ready_image, ready_video},
};
use tokuly_notes::{Notes, NotesConfig};
use tokuly_plans::{Plans, PlansConfig};
use tokuly_proto::buffa::Enumeration as _;
use tokuly_proto::{
    common::SubjectType,
    feed::{FeedEvent, feed_event::Event as FeedPush},
    media::AssetPurpose,
};
use tokuly_shorts::{ClipDirectory, ClipMedia, ClipReach, Shorts, ShortsConfig};
use tokuly_social::{Social, SocialConfig};
use tokuly_testkit::{FrameListener, TestApp, TestUser};
use tokuly_video::{Video, VideoConfig, access::Viewer};
use tokuly_wallet::{Wallet, WalletConfig};
use uuid::Uuid;

const MIGRATIONS: &[&str] = &[
    "0001", "0100", "0200", "0300", "0400", "0500", "0700", "0800", "0900", "1000", "1100", "1300", "1400", "1600",
    "1700", "1800", "2000", "2300",
];
/// Where the author is: in the middle of nowhere.
const SPOT: (f64, f64) = (-41.234567, -120.345678);
const VENUE: (f64, f64) = (-40.5, -121.5);

/// The live domain answers for clips, as in the server (`bridges.rs`).
struct Clips(Core);

#[async_trait::async_trait]
impl ClipDirectory for Clips {
    async fn clip_of(&self, _user_id: Uuid, _clip_id: &str) -> AppResult<Option<ClipMedia>> {
        Ok(None)
    }

    async fn withheld(&self, viewer: Option<Uuid>, played: &[(Uuid, Uuid)]) -> AppResult<HashSet<Uuid>> {
        let viewer = Viewer { user_id: viewer, ..Default::default() };
        tokuly_live::clips::withheld_media(&self.0, &viewer, played).await
    }

    async fn closed_to(&self, viewer: &Viewer, clip_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        tokuly_live::clips::closed_to(&self.0, viewer, clip_ids).await
    }

    async fn cut_from(&self, source_type: SubjectType, source_id: Uuid) -> AppResult<Vec<Uuid>> {
        tokuly_live::clips::cut_from(&self.0, source_type, source_id).await
    }

    async fn reach_now(&self, _clip_id: Uuid) -> AppResult<ClipReach> {
        unreachable!("nobody is notified here")
    }
}

struct World {
    app: TestApp,
    geo: Geo,
    feed: Feed,
    live: Live,
    video: Video,
    ask: Ask,
    plans: Plans,
    author: TestUser,
    /// A friend who sees the author's precise position.
    near: TestUser,
    /// A friend for whom the author is frozen: what the author puts on the
    /// map is there for them all the same.
    far: TestUser,
}

impl World {
    async fn start() -> Self {
        let mut domains = None;
        let app = TestApp::start(MIGRATIONS, |core, identity, mut router| {
            let (c, i) = (|| core.clone(), || identity.clone());
            let media = Media::new(c(), MediaConfig::default()).expect("media");
            let social = Social::new(c(), i(), SocialConfig::default()).expect("social");
            let geo = Geo::new(c(), i(), GeoConfig::default(), &social).expect("geo");
            let wallet = Wallet::new(c(), i(), WalletConfig::default()).expect("wallet");
            let feed = Feed::new(c(), i(), geo.clone(), FeedConfig::default()).expect("feed");
            let notes = Notes::new(c(), i(), NotesConfig::default()).expect("notes");
            let video = Video::new(c(), i(), VideoConfig::default()).expect("video");
            let shorts = Shorts::new(c(), i(), ShortsConfig::default(), media.ffmpeg()).expect("shorts");
            shorts.set_clip_directory(Arc::new(Clips(c())));
            let live = Live::new(c(), i(), LiveConfig::default(), wallet, media.clone()).expect("live");
            let ask = Ask::new(c(), i(), AskConfig::default()).expect("ask");
            let plans = Plans::new(c(), i(), PlansConfig::default()).expect("plans");
            let community = Community::new(c(), i(), CommunityConfig::default()).expect("community");
            let engagement = Engagement::new(c(), i(), EngagementConfig::default()).expect("engagement");
            router = geo.register(social.register(identity.register(router)));
            router = notes.register(feed.register(router));
            router = shorts.register(video.register(router));
            router = ask.register(live.register(router));
            router = engagement.register(community.register(plans.register(router)));
            domains = Some((geo, feed, live, video, ask, plans));
            router
        })
        .await;
        let (geo, feed, live, video, ask, plans) = domains.expect("register ran");
        let (author, near, far) = (app.user("author").await, app.user("near").await, app.user("far").await);
        let world = Self { app, geo, feed, live, video, ask, plans, author, near, far };
        for friend in [&world.near, &world.far] {
            for (from, to) in [(&world.author, friend), (friend, &world.author)] {
                world.call(from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
            }
        }
        let rules = world.call(&world.author, "notes.v1.NoteService/GetNoteRules", json!({})).await;
        world
            .call(&world.author, "notes.v1.NoteService/AgreeToNoteRules", json!({ "version": rules["version"] }))
            .await;
        let sample = json!({
            "position": { "lat": SPOT.0, "lng": SPOT.1 },
            "accuracyMeters": 8.0,
            "recordedAt": Utc::now().to_rfc3339(),
        });
        world.call(&world.author, "geo.v1.LocationService/ReportLocations", json!({ "samples": [sample] })).await;
        let freeze = json!({ "userIds": [world.far.id], "mode": "GHOST_MODE_FROZEN" });
        world.call(&world.author, "geo.v1.LocationService/SetGhostMode", freeze).await;
        world
    }

    async fn call(&self, user: &TestUser, path: &str, request: Value) -> Value {
        self.app
            .call(&format!("tokuly.{path}"), Some(user), &request)
            .await
            .unwrap_or_else(|error| panic!("{path}: {error}"))
    }

    async fn post(&self, path: &str, request: Value) -> Value {
        self.call(&self.author, path, request).await
    }

    /// Hands the activity log what `user` did, and gives the subjects on
    /// `viewer`'s map with where they are.
    async fn map_of(&self, viewer: &TestUser) -> Vec<(String, Value)> {
        for event in self.app.events_by("activity.recorded", self.author.id).await {
            self.feed.handle_event(event).await.expect("the activity log takes an entry");
        }
        let listed = self.call(viewer, "feed.v1.HappeningService/ListHappenings", json!({})).await;
        let map = placed(&listed);
        self.check_posts_say_the_same(viewer, &map).await;
        map
    }

    /// Every post of the author's, also one that is gone, says that it is on
    /// `viewer`'s map (`SubjectEngagement.where_id`) exactly when the map's
    /// own list has it, and says no more than the ID; the list asked for that
    /// ID has it at the same spot.
    async fn check_posts_say_the_same(&self, viewer: &TestUser, map: &[(String, Value)]) {
        let mut asked = HashSet::new();
        for event in self.app.events_by("activity.recorded", self.author.id).await {
            let subject = &event.data["subject"];
            let Some(kind) = subject[0].as_i64().and_then(|kind| engaged_as(kind as i32)) else { continue };
            let id = text(&subject[1]);
            if !asked.insert(id.clone()) {
                continue;
            }
            let request = json!({ "subjects": [{ "type": kind, "id": id }] });
            let answer = self.call(viewer, "engagement.v1.EngagementService/BatchGetEngagement", request).await;
            let expected = map.iter().find(|(subject, _)| *subject == id).map_or(&Value::Null, |(_, place)| place);
            let said = &answer["engagements"][0]["whereId"];
            // Of a place it says nothing: many things happen at one.
            if kind == "SUBJECT_TYPE_PLACE" {
                assert!(said.is_null(), "{kind} for {}", viewer.id);
                continue;
            }
            assert_eq!(said, &expected["id"], "{kind} for {}", viewer.id);
            assert!(!answer.to_string().contains("\"lat\""), "{answer}");
            if let Some(where_id) = said.as_str() {
                assert_eq!(self.happenings_at(viewer, where_id).await, [(id, expected.clone())], "{kind}");
            }
        }
    }

    /// What `viewer`'s map lists for one `Where`.
    async fn happenings_at(&self, viewer: &TestUser, where_id: &str) -> Vec<(String, Value)> {
        // Neither the span nor the viewport counts.
        let long_ago = json!({
            "whereId": where_id,
            "from": "2020-01-01T00:00:00Z",
            "to": "2020-01-02T00:00:00Z",
            "bounds": { "southWest": { "lat": 1, "lng": 1 }, "northEast": { "lat": 2, "lng": 2 } },
        });
        placed(&self.call(viewer, "feed.v1.HappeningService/ListHappenings", long_ago).await)
    }

    /// `user` opens the app, which hears what leaves their map.
    async fn open_app(&self, user: &TestUser) -> FrameListener {
        tokuly_core::presence::mark_online(&self.app.core.cache, user.id).await.unwrap();
        self.app.listen_user(user.id).await
    }

    /// The `Where` of `subject` on `viewer`'s map.
    async fn where_id(&self, viewer: &TestUser, subject: &str) -> String {
        let map = self.map_of(viewer).await;
        text(&map.iter().find(|(id, _)| id == subject).expect("on the map").1["id"])
    }

    /// Hands every event so far, and what those lead to, to the domains that
    /// keep the map (again: events may come more than once).
    async fn relay(&self) {
        let mut handled = HashSet::new();
        loop {
            let mut events = self.app.events("").await;
            events.retain(|event| handled.insert(event.id));
            if events.is_empty() {
                return;
            }
            for event in events {
                self.geo.handle_event(&event).await.expect("geo takes it");
                self.feed.handle_event(event.clone()).await.expect("the feed takes it");
                // After the feed: nothing may hang on who hears it first.
                if event.topic == "identity.user.banned" {
                    self.video.handle_event(event.clone()).await.expect("video takes it");
                    self.live.handle_event(event).await.expect("live takes it");
                }
            }
        }
    }

    /// `subject` was just posted from where the author is.
    async fn check_position(&self, what: &str, subject: &str) {
        for friend in [&self.near, &self.far] {
            let map = self.map_of(friend).await;
            let (_, place) =
                map.iter().find(|(id, _)| id == subject).unwrap_or_else(|| panic!("{what}: not on the map"));
            assert_eq!(place["source"], "WHERE_SOURCE_OWN_POSITION", "{what}");
            assert_eq!((place["point"]["lat"].as_f64(), place["point"]["lng"].as_f64()), (Some(SPOT.0), Some(SPOT.1)));
        }
    }

    /// `subject` was posted without a position.
    async fn check_nowhere(&self, what: &str, subject: &str) {
        assert!(self.map_of(&self.author).await.iter().all(|(id, _)| id != subject), "{what}: recorded unasked");
    }
}

fn text(value: &Value) -> String {
    value.as_str().unwrap_or_else(|| panic!("an ID in {value}")).to_owned()
}

/// Uploads of the author.
async fn image(world: &World, purpose: AssetPurpose) -> Uuid {
    ready_image(&world.app.core, world.author.id, purpose).await.expect("image").id
}

async fn video(world: &World, purpose: AssetPurpose) -> Uuid {
    ready_video(&world.app.core, world.author.id, purpose).await.expect("video").id
}

#[tokio::test]
async fn every_kind_is_on_the_map_of_friends_whatever_ghost_mode_is() {
    let world = World::start().await;
    let world = &world;
    world.post("ask.v1.QuestionBoxService/UpdateSettings", json!({ "boxOpen": true })).await;
    for on_map in [false, true] {
        let mut posted: Vec<(&str, String)> = Vec::new();

        let note = world.post("notes.v1.NoteService/CreateNote", json!({ "text": "いい天気", "onMap": on_map })).await;
        posted.push(("note", text(&note["note"]["id"])));

        let draft = json!({ "content": { "text": "下書き" } });
        let draft = world.post("notes.v1.NoteDraftService/SaveDraft", draft).await;
        let publish = json!({ "draftId": draft["draft"]["id"], "onMap": on_map });
        let note = world.post("notes.v1.NoteDraftService/PublishDraft", publish).await;
        posted.push(("draft", text(&note["note"]["id"])));

        let items = json!([{ "assetId": image(world, AssetPurpose::ASSET_PURPOSE_STORY).await }]);
        let story = json!({ "items": items, "audience": "STORY_AUDIENCE_FRIENDS", "onMap": on_map });
        let story = world.post("notes.v1.StoryService/CreateStory", story).await;
        posted.push(("story", text(&story["story"]["id"])));

        let channel = format!("ch_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
        let channel =
            world.post("video.v1.ChannelService/CreateChannel", json!({ "handle": channel, "name": "散歩" })).await;
        let channel_id = &channel["channel"]["summary"]["id"];

        let short = json!({
            "channelId": channel_id,
            "assetId": video(world, AssetPurpose::ASSET_PURPOSE_SHORT).await,
            "visibility": "VISIBILITY_FRIENDS",
            "onMap": on_map,
        });
        let short = world.post("shorts.v1.ShortService/CreateShort", short).await;
        posted.push(("short", text(&short["short"]["id"])));

        let created = json!({
            "channelId": channel_id,
            "assetId": video(world, AssetPurpose::ASSET_PURPOSE_VIDEO).await,
            "title": "散歩道",
            "visibility": "VISIBILITY_FRIENDS",
        });
        let created = world.post("video.v1.VideoService/CreateVideo", created).await;
        let video_id = text(&created["video"]["summary"]["id"]);
        // Asked for with a time ahead and then at once: the last request decides.
        let later = (Utc::now() + chrono::Duration::days(1)).to_rfc3339();
        let schedule = json!({ "videoId": video_id, "publishAt": later, "onMap": true });
        world.post("video.v1.VideoService/PublishVideo", schedule).await;
        world.check_nowhere("a scheduled video", &video_id).await;
        let publish = json!({ "videoId": video_id, "onMap": on_map });
        world.post("video.v1.VideoService/PublishVideo", publish).await;
        posted.push(("video", video_id));

        let stream =
            json!({ "channelId": channel_id, "title": "配信", "visibility": "VISIBILITY_FRIENDS", "onMap": on_map });
        let stream = world.post("live.v1.LiveStreamService/CreateStream", stream).await;
        let stream_id = text(&stream["stream"]["summary"]["id"]);
        world.check_nowhere("a stream that is not on air", &stream_id).await;
        world.live.go_live(stream_id.parse().unwrap()).await.unwrap().expect("on air");
        posted.push(("stream", stream_id));

        let question = json!({ "user": world.author.id, "text": "好きな食べ物は？", "signed": true });
        world.call(&world.near, "ask.v1.QuestionBoxService/AskQuestion", question).await;
        let asked = world.call(&world.near, "ask.v1.QuestionBoxService/ListAskedQuestions", json!({})).await;
        let question_id = text(&asked["questions"][0]["id"]);
        for event in world.app.events("ask.question.stored").await {
            if event.data["id"] != question_id.as_str() {
                continue;
            }
            world.ask.handle_event(event).await.expect("the question arrives");
        }
        let answer = json!({ "questionId": question_id, "text": "カレー", "audience": "ANSWER_AUDIENCE_FRIENDS", "onMap": on_map });
        world.post("ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
        posted.push(("answer", question_id));

        for (what, subject) in &posted {
            if on_map {
                world.check_position(what, subject).await;
            } else {
                world.check_nowhere(what, subject).await;
            }
        }
    }

    // Neither an event nor a table of another domain has the position.
    for event in world.app.events_by("", world.author.id).await {
        let data = event.data.to_string();
        assert!(!data.contains("41.234") && !data.contains("120.345"), "{}: {data}", event.topic);
    }
}

/// The happenings of an answer: what each is about, and where it was.
fn placed(listed: &Value) -> Vec<(String, Value)> {
    let happenings = listed["happenings"].as_array().cloned().unwrap_or_default();
    happenings
        .into_iter()
        .map(|item| {
            let activity = &item["activity"];
            (activity["subject"]["id"].as_str().unwrap_or_default().to_owned(), activity["where"].clone())
        })
        .collect()
}

/// The name of the type of something with a row of reactions, or of a place.
fn engaged_as(kind: i32) -> Option<&'static str> {
    [
        SubjectType::SUBJECT_TYPE_NOTE,
        SubjectType::SUBJECT_TYPE_STORY,
        SubjectType::SUBJECT_TYPE_SHORT,
        SubjectType::SUBJECT_TYPE_VIDEO,
        SubjectType::SUBJECT_TYPE_LIVE_STREAM,
        SubjectType::SUBJECT_TYPE_PLACE,
    ]
    .into_iter()
    .find(|known| *known as i32 == kind)
    .map(|known| known.proto_name())
}

/// What the open app of `user` was told so far is gone, by the ID of its
/// `Where`. (What an app does not have, or was told before, may be among it:
/// that changes nothing.) Everything travels in order, so a marker ends the
/// reading, however slow the machine is.
async fn gone(world: &World, user: &TestUser, app: &mut FrameListener) -> Vec<String> {
    let marker = Uuid::now_v7().to_string();
    let end = FeedEvent { event: Some(FeedPush::GoneWhereId(marker.clone())), ..Default::default() };
    world.app.core.rt.notify_users([user.id], &end).await;
    let mut gone = Vec::new();
    loop {
        let event: FeedEvent = app.next_event(std::time::Duration::from_secs(20)).await.expect("the marker arrives");
        match event.event {
            Some(FeedPush::GoneWhereId(id)) if id == marker => return gone,
            Some(FeedPush::GoneWhereId(id)) => gone.push(id),
            Some(FeedPush::GoneUserId(id)) => gone.push(format!("everything of {id}")),
            Some(FeedPush::Happened(_)) | None => {}
        }
    }
}

/// What is deleted, or no longer for a friend, is off their map at the next
/// look, before any event about it is delivered. With the events, friends' open
/// maps are told.
#[tokio::test]
async fn what_is_withdrawn_is_off_the_map_at_once() {
    let world = World::start().await;
    let world = &world;
    world.post("ask.v1.QuestionBoxService/UpdateSettings", json!({ "boxOpen": true })).await;
    let handle = format!("ch_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
    let channel =
        world.post("video.v1.ChannelService/CreateChannel", json!({ "handle": handle, "name": "散歩" })).await;
    let channel_id = &channel["channel"]["summary"]["id"];
    let (mut nears, mut fars) = (world.open_app(&world.near).await, world.open_app(&world.far).await);
    for narrow in [false, true] {
        let mut withdraw: Vec<(&str, String, &str, Value)> = Vec::new();

        let note = json!({ "text": "いい天気", "visibility": "VISIBILITY_FRIENDS", "onMap": true });
        let note = text(&world.post("notes.v1.NoteService/CreateNote", note).await["note"]["id"]);
        let (path, request) = if narrow {
            let private = json!({ "noteId": note, "visibility": "VISIBILITY_PRIVATE" });
            ("notes.v1.NoteService/SetNoteVisibility", private)
        } else {
            ("notes.v1.NoteService/DeleteNote", json!({ "noteId": note }))
        };
        withdraw.push(("note", note, path, request));

        if !narrow {
            let items = json!([{ "assetId": image(world, AssetPurpose::ASSET_PURPOSE_STORY).await }]);
            let story = json!({ "items": items, "audience": "STORY_AUDIENCE_FRIENDS", "onMap": true });
            let story = text(&world.post("notes.v1.StoryService/CreateStory", story).await["story"]["id"]);
            let request = json!({ "storyId": story });
            withdraw.push(("story", story, "notes.v1.StoryService/DeleteStory", request));
        }

        let short = json!({
            "channelId": channel_id,
            "assetId": video(world, AssetPurpose::ASSET_PURPOSE_SHORT).await,
            "visibility": "VISIBILITY_FRIENDS",
            "onMap": true,
        });
        let short = text(&world.post("shorts.v1.ShortService/CreateShort", short).await["short"]["id"]);
        let (path, request) = if narrow {
            ("shorts.v1.ShortService/UpdateShort", json!({ "shortId": short, "visibility": "VISIBILITY_PRIVATE" }))
        } else {
            ("shorts.v1.ShortService/DeleteShort", json!({ "shortId": short }))
        };
        withdraw.push(("short", short, path, request));

        let created = json!({
            "channelId": channel_id,
            "assetId": video(world, AssetPurpose::ASSET_PURPOSE_VIDEO).await,
            "title": "散歩道",
            "visibility": "VISIBILITY_FRIENDS",
        });
        let created = world.post("video.v1.VideoService/CreateVideo", created).await;
        let video_id = text(&created["video"]["summary"]["id"]);
        world.post("video.v1.VideoService/PublishVideo", json!({ "videoId": video_id, "onMap": true })).await;
        let (path, request) = if narrow {
            ("video.v1.VideoService/UpdateVideo", json!({ "videoId": video_id, "visibility": "VISIBILITY_PRIVATE" }))
        } else {
            ("video.v1.VideoService/DeleteVideo", json!({ "videoId": video_id }))
        };
        withdraw.push(("video", video_id, path, request));

        let stream =
            json!({ "channelId": channel_id, "title": "配信", "visibility": "VISIBILITY_FRIENDS", "onMap": true });
        let stream = world.post("live.v1.LiveStreamService/CreateStream", stream).await;
        let stream_id = text(&stream["stream"]["summary"]["id"]);
        world.live.go_live(stream_id.parse().unwrap()).await.unwrap().expect("on air");
        let private = json!({ "streamId": stream_id, "visibility": "VISIBILITY_PRIVATE" });
        withdraw.push(("stream", stream_id, "live.v1.LiveStreamService/UpdateStream", private));

        let question = json!({ "user": world.author.id, "text": "好きな場所は？", "signed": true });
        world.call(&world.far, "ask.v1.QuestionBoxService/AskQuestion", question).await;
        let asked = world.call(&world.far, "ask.v1.QuestionBoxService/ListAskedQuestions", json!({})).await;
        let question_id = text(&asked["questions"][0]["id"]);
        for event in world.app.events("ask.question.stored").await {
            if event.data["id"] == question_id.as_str() {
                world.ask.handle_event(event).await.expect("the question arrives");
            }
        }
        let answer =
            json!({ "questionId": question_id, "text": "公園", "audience": "ANSWER_AUDIENCE_FRIENDS", "onMap": true });
        world.post("ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
        let (path, request) = if narrow {
            let private = json!({ "questionId": question_id, "audience": "ANSWER_AUDIENCE_PRIVATE" });
            ("ask.v1.QuestionBoxService/UpdateAnswer", private)
        } else {
            ("ask.v1.QuestionBoxService/DeleteAnswer", json!({ "questionId": question_id }))
        };
        withdraw.push(("answer", question_id, path, request));

        for (what, subject, path, request) in withdraw {
            world.check_position(what, &subject).await;
            let where_id = world.where_id(&world.near, &subject).await;
            world.post(path, request).await;
            let map = world.map_of(&world.near).await;
            assert!(map.iter().all(|(id, _)| *id != subject), "{what}: still on the map after {path}");
            let log = json!({ "userId": world.author.id, "page": { "limit": 100 } });
            let log = world.call(&world.near, "feed.v1.ActivityService/ListUserActivity", log).await;
            let entries = log["activities"].as_array().cloned().unwrap_or_default();
            assert!(
                entries
                    .iter()
                    .filter(|entry| entry["subject"]["id"] == subject.as_str())
                    .all(|entry| entry["where"].is_null()),
                "{what}: its entry still says where"
            );
            world.relay().await;
            // Far asked the question: an answer made private is still for them.
            let kept = narrow && what == "answer";
            assert_eq!(world.map_of(&world.far).await.iter().any(|(id, _)| *id == subject), kept, "{what}: Far's map");
            for (who, user, app, told) in
                [("Near", &world.near, &mut nears, true), ("Far", &world.far, &mut fars, !kept)]
            {
                assert_eq!(gone(world, user, app).await.contains(&where_id), told, "{what}: {who}, after {path}");
            }
        }
    }
}

/// A short made from somebody else's clip is on the map of those its source
/// reaches at that moment.
#[tokio::test]
async fn a_short_is_on_the_map_only_of_those_its_source_reaches() {
    let world = World::start().await;
    let world = &world;
    let db = &world.app.core.db;
    let channel_of = async |user: &TestUser| {
        let handle = format!("ch_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
        let channel = world
            .call(user, "video.v1.ChannelService/CreateChannel", json!({ "handle": handle, "name": "散歩" }))
            .await;
        text(&channel["channel"]["summary"]["id"])
    };
    // Far's video is what the clip was cut from.
    let film = ready_video(&world.app.core, world.far.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.expect("video").id;
    let source = json!({
        "channelId": channel_of(&world.far).await,
        "assetId": film,
        "title": "もとの動画",
        "visibility": "VISIBILITY_PUBLIC",
    });
    let source = world.call(&world.far, "video.v1.VideoService/CreateVideo", source).await;
    let source_id: Uuid = text(&source["video"]["summary"]["id"]).parse().unwrap();
    world.call(&world.far, "video.v1.VideoService/PublishVideo", json!({ "videoId": source_id })).await;

    let short = json!({
        "channelId": channel_of(&world.author).await,
        "assetId": video(world, AssetPurpose::ASSET_PURPOSE_SHORT).await,
        "visibility": "VISIBILITY_FRIENDS",
        "onMap": true,
    });
    let short = text(&world.post("shorts.v1.ShortService/CreateShort", short).await["short"]["id"]);
    let clip = Uuid::now_v7();
    sqlx::query(
        "INSERT INTO live_clips (id, short_id, creator_id, channel_id, owner_id, video_id, title, start_seconds,
                                 duration_seconds, status, asset_id)
         SELECT $1, left($1::text, 8), s.owner_id, v.channel_id, v.owner_id, v.id, '神回', 0, 5, 2, s.asset_id
         FROM shorts s, videos v WHERE s.id = $2::uuid AND v.id = $3",
    )
    .bind(clip)
    .bind(&short)
    .bind(source_id)
    .execute(db)
    .await
    .unwrap();
    sqlx::query("UPDATE shorts SET source_type = $2, source_id = $3, owns_asset = false WHERE id = $1::uuid")
        .bind(&short)
        .bind(SubjectType::SUBJECT_TYPE_CLIP as i32)
        .bind(clip)
        .execute(db)
        .await
        .unwrap();
    let on_nears_map = async || world.map_of(&world.near).await.iter().any(|(id, _)| *id == short);
    let near_is = async |years: i32| {
        sqlx::query("UPDATE users SET birthdate = (current_date - make_interval(years => $2))::date WHERE id = $1")
            .bind(world.near.id)
            .bind(years)
            .execute(db)
            .await
            .unwrap();
    };
    let grown = world.app.user("grown").await;
    for (from, to) in [(&world.author, &grown), (&grown, &world.author)] {
        world.call(from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    near_is(15).await;
    assert!(on_nears_map().await, "the source is open");
    let where_id = world.where_id(&grown, &short).await;
    let (mut nears, mut growns) = (world.open_app(&world.near).await, world.open_app(&grown).await);
    let mut fars = world.open_app(&world.far).await;
    let mut told = async |cause: &str, near: bool, for_grown: bool| {
        world.relay().await;
        for (who, user, app, told) in
            [("Near", &world.near, &mut nears, near), ("an adult", &grown, &mut growns, for_grown)]
        {
            assert_eq!(gone(world, user, app).await.contains(&where_id), told, "{cause}: {who}");
        }
        assert!(!gone(world, &world.far, &mut fars).await.contains(&where_id), "{cause}: whose video it was cut from");
    };
    told("nothing yet", false, false).await;
    let restricted = json!({ "videoId": source_id, "ageRestricted": true });
    world.call(&world.far, "video.v1.VideoService/UpdateVideo", restricted).await;
    assert!(!on_nears_map().await, "the source became age-restricted and Near is 15");
    told("age-restricted", true, false).await;
    near_is(30).await;
    assert!(on_nears_map().await, "an adult");
    near_is(15).await;
    let corrected = json!({ "user_id": world.near.id, "minor": true, "replaces": "adult" });
    let key = tokuly_core::events::Key::of("user", world.near.id);
    tokuly_core::events::emit(db, "identity.user.birthdate_given", key, Some(world.near.id), &corrected).await.unwrap();
    told("Near turns out to be 15", true, false).await;
    near_is(30).await;
    assert!(on_nears_map().await, "and is 30 after all");
    let closed = json!({ "videoId": source_id, "visibility": "VISIBILITY_PRIVATE" });
    world.call(&world.far, "video.v1.VideoService/UpdateVideo", closed).await;
    assert!(!on_nears_map().await, "the source closed");
    told("the source closed", true, true).await;

    let opened = json!({ "videoId": source_id, "visibility": "VISIBILITY_PUBLIC" });
    world.call(&world.far, "video.v1.VideoService/UpdateVideo", opened).await;
    assert!(on_nears_map().await, "open again");
    world.where_id(&grown, &short).await;
    let far = json!({ "userId": world.far.id });
    world.call(&world.near, "social.v1.FriendService/BlockUser", far.clone()).await;
    told("Near blocked the source's owner", true, false).await;
    world.call(&world.near, "social.v1.FriendService/UnblockUser", far).await;
    assert!(on_nears_map().await, "unblocked");
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1").bind(world.far.id).execute(db).await.unwrap();
    let banned = json!({ "user_id": world.far.id });
    let key = tokuly_core::events::Key::of("user", world.far.id);
    tokuly_core::events::emit(db, "identity.user.banned", key, Some(world.far.id), &banned).await.unwrap();
    told("the source's owner is suspended", true, true).await;
    assert!(world.map_of(&world.author).await.iter().any(|(id, _)| *id == short), "one's own stays");
}

#[tokio::test]
async fn a_venue_somebody_named_is_no_position_of_theirs() {
    let world = World::start().await;
    let world = &world;
    let venue = json!({ "name": "公園", "location": { "lat": VENUE.0, "lng": VENUE.1 } });
    let named = |place: &Value| {
        assert_eq!(place["source"], "WHERE_SOURCE_NAMED_PLACE");
        assert_eq!(place["placeName"], "公園");
        assert_eq!(place["point"]["lat"].as_f64(), Some(VENUE.0));
    };
    // A note's place tag wins over where its author is, and reaches the
    // friends the note reaches.
    let note = json!({ "text": "ここ", "place": venue, "visibility": "VISIBILITY_FRIENDS", "onMap": true });
    world.post("notes.v1.NoteService/CreateNote", note).await;
    for viewer in [&world.near, &world.far] {
        let map = world.map_of(viewer).await;
        assert_eq!(map.len(), 1);
        named(&map[0].1);
    }

    // Plans and events are in one's own log only.
    let starts = Utc::now() + Duration::minutes(30);
    let plan = json!({
        "title": "ピクニック",
        "time": { "startAt": starts.to_rfc3339(), "timeZone": "Asia/Tokyo" },
        "place": venue,
        "inviteeIds": [world.near.id],
    });
    let plan = world.post("plans.v1.PlanService/CreatePlan", plan).await;
    let plan_id = text(&plan["plan"]["id"]);
    named(&world.map_of(&world.author).await.iter().find(|(id, _)| *id == plan_id).expect("the plan").1);
    sqlx::query("UPDATE plans SET attended_due_at = now() - interval '1 second' WHERE id = $1::uuid")
        .bind(&plan_id)
        .execute(&world.app.core.db)
        .await
        .unwrap();
    assert!(world.plans.run_due_work().await.unwrap().plans_attended >= 1);
    let both = world.map_of(&world.author).await;
    assert_eq!(both.iter().filter(|(id, _)| *id == plan_id).count(), 2, "planned, and been to");

    let handle = format!("c_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
    let community = json!({ "name": "散歩部", "handle": handle, "category": "COMMUNITY_CATEGORY_CLUB", "visibility": "COMMUNITY_VISIBILITY_PUBLIC" });
    let community = world.post("community.v1.CommunityService/CreateCommunity", community).await;
    let event = json!({
        "communityId": community["community"]["id"],
        "title": "朝の散歩",
        "startsAt": starts.to_rfc3339(),
        "place": venue,
    });
    let event = world.post("community.v1.CommunityEventService/CreateEvent", event).await;
    let event_id = text(&event["event"]["id"]);
    let going = json!({ "eventId": event_id, "answer": "RSVP_ANSWER_GOING" });
    world.post("community.v1.CommunityEventService/Rsvp", going).await;
    let code = world.post("community.v1.CommunityEventService/GetCheckInCode", json!({ "eventId": event_id })).await;
    let check_in = json!({ "eventId": event_id, "code": code["code"] });
    world.post("community.v1.CommunityEventService/CheckIn", check_in).await;
    named(&world.map_of(&world.author).await.iter().find(|(id, _)| *id == event_id).expect("the event").1);
    assert_eq!(world.map_of(&world.near).await.len(), 1, "nobody else's map has them");
}

/// A post says that it is on the map to exactly those whose map has it, to
/// each of them as their map changes ([`World::map_of`] compares the two), and
/// to whom it is not there as if it had never been anywhere.
#[tokio::test]
async fn a_post_says_it_is_on_the_map_only_to_those_whose_map_has_it() {
    let world = World::start().await;
    let world = &world;
    let on_map = async |viewer: &TestUser, id: &str| world.map_of(viewer).await.iter().any(|(on, _)| on == id);
    let post = async |text_of: &str, more: Value| {
        let mut note = json!({ "text": text_of, "visibility": "VISIBILITY_PUBLIC" });
        note.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        text(&world.post("notes.v1.NoteService/CreateNote", note).await["note"]["id"])
    };
    let ghost = async |friend: &TestUser, mode: &str| {
        let rule = json!({ "userIds": [friend.id], "mode": mode });
        world.post("geo.v1.LocationService/SetGhostMode", rule).await;
    };
    let note = post("いい天気", json!({ "onMap": true })).await;
    let nowhere = post("いい天気", json!({})).await;
    let stranger = world.app.user("stranger").await;
    assert!(on_map(&world.author, &note).await && on_map(&world.near, &note).await && on_map(&world.far, &note).await);
    // Friends since after it was posted: it is a post like any other to them.
    let late = world.app.user("late").await;
    for (from, to) in [(&world.author, &late), (&late, &world.author)] {
        world.call(from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    assert!(on_map(&late, &note).await);

    // To the others, and signed out, the answer is the one about a post that was never anywhere.
    let about = async |viewer: Option<&TestUser>, id: &str| {
        let request = json!({ "subject": { "type": "SUBJECT_TYPE_NOTE", "id": id } });
        let path = "tokuly.engagement.v1.EngagementService/GetEngagement";
        let answer: Value = world.app.call(path, viewer, &request).await.expect("everybody may see the note");
        assert_eq!(answer["engagement"]["subject"]["id"], id);
        answer.to_string().replace(id, "it")
    };
    for viewer in [Some(&stranger), None] {
        if let Some(viewer) = viewer {
            assert!(!on_map(viewer, &note).await);
        }
        assert_eq!(about(viewer, &note).await, about(viewer, &nowhere).await);
    }
    assert_ne!(about(Some(&world.near), &note).await, about(Some(&world.near), &nowhere).await);
    // Whoever has the ID from somebody else gets nothing for it.
    let where_id = world.where_id(&world.near, &note).await;
    assert!(world.happenings_at(&stranger, &where_id).await.is_empty());

    // Whatever ghost mode becomes.
    for mode in ["GHOST_MODE_BLURRED", "GHOST_MODE_FROZEN", "GHOST_MODE_PRECISE"] {
        ghost(&world.near, mode).await;
        assert!(on_map(&world.near, &note).await, "{mode}");
    }

    // A check-in is on the map; its subject is the place, which says nothing.
    let cafe = json!({
        "name": "カフェ", "center": { "lat": SPOT.0, "lng": SPOT.1 }, "radiusMeters": 80,
        "visibility": "VISIBILITY_FRIENDS",
    });
    let cafe = text(&world.post("geo.v1.PlaceService/CreatePlace", cafe).await["place"]["id"]);
    world.post("geo.v1.PlaceService/CheckIn", json!({ "placeId": cafe })).await;
    assert!(on_map(&world.near, &cafe).await, "the check-in");

    // A place named in public: everybody may read the note, friends have it on the map; a minor's nobody.
    let venue = json!({ "name": "公園", "location": { "lat": VENUE.0, "lng": VENUE.1 } });
    let tagged = post("ここ", json!({ "place": venue })).await;
    assert!(on_map(&world.far, &tagged).await && !on_map(&stranger, &tagged).await);
    sqlx::query("UPDATE users SET birthdate = (current_date - interval '16 years')::date WHERE id = $1")
        .bind(world.author.id)
        .execute(&world.app.core.db)
        .await
        .unwrap();
    assert!(!on_map(&world.far, &tagged).await && on_map(&world.author, &tagged).await, "a minor's public place");

    // Taken off the map, the note stays; and nothing is left between two people in a block.
    let second = post("もうひとつ", json!({ "onMap": true })).await;
    assert!(on_map(&world.near, &second).await);
    world.post("geo.v1.WhereService/RemoveWhere", json!({ "whereId": where_id })).await;
    for viewer in [&world.near, &world.author] {
        assert!(!on_map(viewer, &note).await && on_map(viewer, &second).await);
        assert_eq!(about(Some(viewer), &note).await, about(Some(viewer), &nowhere).await);
    }
    world.call(&world.near, "social.v1.FriendService/BlockUser", json!({ "userId": world.author.id })).await;
    assert!(!on_map(&world.near, &second).await);
}
