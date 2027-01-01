//! A watch party is on the map where its host started it, and in their reel, for
//! those friends of the host who are in it or were invited, for as long as it
//! runs and they host it. ([`World::seen_at`] asserts at each look that the map
//! and the reel have the same.)
use std::{sync::Arc, time::Duration};

use serde_json::{Value, json};
use tokuly_media::testing::ready_video;
use tokuly_proto::{common::Visibility, media::AssetPurpose};
use tokuly_testkit::TestUser;
use tokuly_video::{
    party,
    videos::{self, NewVideo},
};

use crate::{
    moments_on_map::{TokensOf, told},
    wheres::{SPOT, World, text},
};

const PARTIES: &str = "video.v1.WatchPartyService";

struct Party {
    id: String,
    code: String,
}

impl World {
    /// A published video of the author's.
    async fn film(&self, channel: &str, visibility: Visibility) -> String {
        let core = &self.app.core;
        let file = ready_video(core, self.author.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.unwrap();
        let new = NewVideo { visibility, ..NewVideo::new(channel.parse().unwrap(), file.id, "文化祭") };
        let id = videos::create_from_asset(core, new).await.unwrap().to_string();
        self.post("video.v1.VideoService/PublishVideo", json!({ "videoId": id })).await;
        id
    }

    async fn party(&self, method: &str, user: &TestUser, request: Value) -> Value {
        self.call(user, &format!("{PARTIES}/{method}"), request).await
    }

    /// The author starts a party.
    async fn start_party(&self, video: &str, on_map: bool) -> Party {
        let party = self.party("CreateParty", &self.author, json!({ "videoId": video, "onMap": on_map })).await;
        let party = &party["session"]["party"];
        Party { id: text(&party["id"]), code: text(&party["code"]) }
    }

    /// [`Self::start_party`] on the map, with Near invited.
    async fn party_with_near(&self, video: &str) -> Party {
        let party = self.start_party(video, true).await;
        self.invite(&party, &self.near).await;
        assert!(self.has_party(&self.near, &party).await);
        party
    }

    async fn invite(&self, party: &Party, friend: &TestUser) {
        self.party("InviteToParty", &self.author, json!({ "partyId": party.id, "userIds": [friend.id] })).await;
    }

    /// `user` opens the link to the party; their seat.
    async fn join(&self, party: &Party, user: &TestUser) -> String {
        let joined = self.party("JoinParty", user, json!({ "code": party.code })).await;
        text(&joined["session"]["self"]["id"])
    }

    async fn leave(&self, party: &Party, user: &TestUser) {
        self.party("LeaveParty", user, json!({ "partyId": party.id })).await;
    }

    async fn has_party(&self, viewer: &TestUser, party: &Party) -> bool {
        self.seen_at(viewer, &party.id).await.is_some()
    }

    /// It is on nobody's map, and no place of it is kept.
    async fn check_gone(&self, what: &str, party: &Party) {
        for viewer in [&self.author, &self.near, &self.far] {
            assert!(!self.has_party(viewer, party).await, "{what}: still there for {}", viewer.id);
        }
        assert_eq!(self.wheres_of(&party.id).await, 0, "{what}: its place is kept");
    }
}

#[tokio::test]
async fn a_party_is_on_the_map_for_the_friends_who_know_of_it() {
    let world = World::start().await;
    let world = &world;
    let stranger = world.app.user("stranger").await;
    let channel = world.channel(&world.author).await;
    let video = world.film(&channel, Visibility::VISIBILITY_PUBLIC).await;
    let party = world.start_party(&video, true).await;
    assert!(world.has_party(&world.author, &party).await, "the host's own");
    for viewer in [&world.near, &world.far, &stranger] {
        assert!(!world.has_party(viewer, &party).await, "nobody told them of it");
    }

    world.invite(&party, &world.near).await;
    assert!(world.has_party(&world.near, &party).await && !world.has_party(&world.far, &party).await);
    let listed = world.call(&world.near, "feed.v1.HappeningService/ListHappenings", json!({})).await;
    let entry = &listed["happenings"][0]["activity"];
    assert_eq!(
        (&entry["kind"], &entry["subject"]["type"]),
        (&json!("party.started"), &json!("SUBJECT_TYPE_WATCH_PARTY"))
    );
    assert_eq!(entry["path"], format!("/party/{}", party.code));
    assert_eq!((&entry["actor"]["id"], &entry["withUsers"]), (&json!(world.author.id), &Value::Null));
    assert!(text(&entry["summary"]).contains("文化祭") && !text(&entry["imageUrl"]).is_empty(), "{entry}");
    assert_eq!(entry["where"]["source"], "WHERE_SOURCE_OWN_POSITION");
    assert_eq!(entry["where"]["point"], json!({ "lat": SPOT.0, "lng": SPOT.1 }));

    // Who came by the link knows of it while they are in it; who is no friend of the host's learns no place.
    world.join(&party, &world.far).await;
    world.join(&party, &stranger).await;
    assert!(world.has_party(&world.far, &party).await && !world.has_party(&stranger, &party).await);
    world.leave(&party, &world.far).await;
    assert!(!world.has_party(&world.far, &party).await);

    // Who was removed may not come back, invited or not.
    let seat = world.join(&party, &world.near).await;
    world.party("RemovePartyMember", &world.author, json!({ "partyId": party.id, "memberId": seat })).await;
    assert!(!world.has_party(&world.near, &party).await && world.has_party(&world.author, &party).await);
}

/// The switch and the setting are those of every post.
#[tokio::test]
async fn a_party_is_on_the_map_only_when_its_host_says_so() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let video = world.film(&channel, Visibility::VISIBILITY_PUBLIC).await;
    let off = world.start_party(&video, false).await;
    world.invite(&off, &world.near).await;
    world.check_gone("switched off", &off).await;
    world.show_posts_on_map(false).await;
    let barred = world.start_party(&video, true).await;
    world.invite(&barred, &world.near).await;
    world.check_gone("the setting is off", &barred).await;
    let told = world.app.events("video.party.reach_changed").await;
    let of = |party: &Party| told.iter().any(|event| event.data["party_id"] == party.id.as_str());
    assert!(!of(&off) && !of(&barred), "no map is told of what is on none");
}

#[tokio::test]
async fn a_party_leaves_the_map_however_it_ends() {
    let world = World::start().await;
    let world = &world;
    let core = &world.app.core;
    let channel = world.channel(&world.author).await;
    let video = world.film(&channel, Visibility::VISIBILITY_PUBLIC).await;

    let party = world.party_with_near(&video).await;
    world.party("EndParty", &world.author, json!({ "partyId": party.id })).await;
    world.check_gone("ended", &party).await;

    let party = world.party_with_near(&video).await;
    world.leave(&party, &world.author).await;
    world.check_gone("the last one left", &party).await;

    let party = world.party_with_near(&video).await;
    sqlx::query("UPDATE watch_parties SET created_at = now() - interval '13 hours' WHERE id = $1::uuid")
        .bind(&party.id)
        .execute(&core.db)
        .await
        .unwrap();
    party::sweep(core, 3600, 12, Duration::from_secs(1)).await.unwrap();
    world.check_gone("ran too long", &party).await;

    let party = world.party_with_near(&video).await;
    let private = json!({ "videoId": video, "visibility": "VISIBILITY_PRIVATE" });
    world.post("video.v1.VideoService/UpdateVideo", private).await;
    world.check_gone("its video is private", &party).await;

    let video = world.film(&channel, Visibility::VISIBILITY_PUBLIC).await;
    let party = world.party_with_near(&video).await;
    world.post("video.v1.VideoService/DeleteVideo", json!({ "videoId": video })).await;
    world.check_gone("its video was deleted", &party).await;

    let video = world.film(&channel, Visibility::VISIBILITY_PUBLIC).await;
    let party = world.party_with_near(&video).await;
    world.post("video.v1.ChannelService/DeleteChannel", json!({ "channelId": channel })).await;
    world.check_gone("its channel was deleted", &party).await;
}

/// Where it was is where its host was: with another one it is on no map.
#[tokio::test]
async fn a_party_leaves_the_map_when_somebody_else_hosts_it() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let video = world.film(&channel, Visibility::VISIBILITY_PUBLIC).await;

    let party = world.party_with_near(&video).await;
    let seat = world.join(&party, &world.near).await;
    let role = json!({ "partyId": party.id, "memberId": seat, "role": "PARTY_ROLE_COHOST" });
    world.party("SetPartyMemberRole", &world.author, role).await;
    assert!(world.has_party(&world.near, &party).await, "the host is who it was");
    let role = json!({ "partyId": party.id, "memberId": seat, "role": "PARTY_ROLE_HOST" });
    world.party("SetPartyMemberRole", &world.author, role).await;
    world.check_gone("handed over", &party).await;

    let party = world.party_with_near(&video).await;
    world.join(&party, &world.near).await;
    world.leave(&party, &world.author).await;
    world.check_gone("the host left", &party).await;
}

/// An open map hears of it when its person does, and when it is no longer for them.
#[tokio::test]
async fn open_maps_follow_who_knows_of_a_party() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let video = world.film(&channel, Visibility::VISIBILITY_PUBLIC).await;
    let (mut host, mut near, mut far) =
        (world.open_app(&world.author).await, world.open_app(&world.near).await, world.open_app(&world.far).await);

    let party = world.start_party(&video, true).await;
    let place = world.where_id(&world.author, &party.id).await;
    world.relay().await;
    assert!(told(&mut host).await.0.contains(&party.id));
    assert!(!told(&mut near).await.0.contains(&party.id) && !told(&mut far).await.0.contains(&party.id));

    world.invite(&party, &world.near).await;
    world.relay().await;
    assert!(told(&mut near).await.0.contains(&party.id));
    assert!(!told(&mut far).await.0.contains(&party.id));

    // Another video, which neither may watch: Far is in the party, Near is not.
    world.join(&party, &world.far).await;
    world.relay().await;
    assert!(told(&mut far).await.0.contains(&party.id));
    told(&mut near).await;
    let private = world.film(&channel, Visibility::VISIBILITY_PRIVATE).await;
    world.party("SetPartyVideo", &world.author, json!({ "partyId": party.id, "videoId": private })).await;
    world.relay().await;
    assert!(told(&mut near).await.1.contains(&place), "not invited to anything they may watch");
    assert!(!told(&mut far).await.1.contains(&place), "in it all the same");
    let listed = world.call(&world.far, "feed.v1.HappeningService/ListHappenings", json!({ "whereId": place })).await;
    let entry = &listed["happenings"][0]["activity"];
    assert!(!text(&entry["summary"]).contains("文化祭") && entry["imageUrl"].is_null(), "and not told what it plays");

    world.party("EndParty", &world.author, json!({ "partyId": party.id })).await;
    world.relay().await;
    assert!(told(&mut host).await.1.contains(&place) && told(&mut far).await.1.contains(&place));
}

/// A token finds it with the scope that the list of who is together takes.
#[tokio::test]
async fn a_token_finds_parties_only_with_the_scope_of_videos() {
    let world = World::start().await;
    let world = &world;
    let channel = world.channel(&world.author).await;
    let video = world.film(&channel, Visibility::VISIBILITY_PUBLIC).await;
    let party = world.party_with_near(&video).await;
    world.app.core.api_tokens.register(Arc::new(TokensOf(world.near.id)));
    for (scopes, finds) in [("feed:read,geo:read", false), ("feed:read,geo:read,video:read", true)] {
        let token = TestUser { token: format!("tkl_test,{scopes}"), ..world.near.clone() };
        let listed = world.call(&token, "feed.v1.HappeningService/ListHappenings", json!({})).await;
        assert_eq!(listed.to_string().contains(&party.id), finds, "{scopes}");
    }
}
