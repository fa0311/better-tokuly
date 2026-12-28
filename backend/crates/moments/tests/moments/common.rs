//! Shared fixtures for the moments integration tests.
//!
//! All tests of a module share a database and run at once, and a prompt
//! goes to a whole region. So every test puts its people into a region of
//! its own ([`Ctx::region`]: a region outside the bands, with a time zone of
//! its own mapped to it) and sends the prompts of that region only
//! ([`Ctx::prompt`]). The bands themselves are only drawn, for dates far
//! ahead, never prompted.
#![allow(dead_code)]

use std::time::Duration;

use serde::{Serialize, de::DeserializeOwned};
use tokuly_chat::{Chat, ChatConfig};
use tokuly_core::events::Event;
use tokuly_geo::{Geo, GeoConfig};
use tokuly_media::{
    Media, MediaConfig,
    testing::{ready_image, ready_video},
};
use tokuly_moments::{Moments, MomentsConfig, Sent};
use tokuly_proto::{
    common::LatLng,
    geo::{
        GhostMode, LocationSample, ReportLocationsRequest, ReportLocationsResponse, SetGhostModeRequest,
        SetGhostModeResponse,
    },
    media::AssetPurpose,
    moments::*,
    social::{
        AddCircleMembersRequest, AddCircleMembersResponse, BlockUserRequest, CircleKind, ListCirclesRequest,
        ListCirclesResponse, SendFriendRequestRequest, send_friend_request_request::Target,
    },
};
use tokuly_social::{Social, SocialConfig};
use tokuly_testkit::{RpcError, TestApp, TestUser};
use uuid::Uuid;

pub const MIGRATIONS: &[&str] =
    &["0001", "0100", "0200", "0300", "0400", "0500", "0600", "1400", "2500", "2800", "2900"];

/// How long to wait for a realtime frame that should arrive.
pub const SOON: Duration = Duration::from_secs(5);
/// How long to listen when asserting that nothing arrives.
pub const QUIET: Duration = Duration::from_millis(300);

pub struct Ctx {
    pub app: TestApp,
    pub moments: Moments,
}

pub async fn start() -> Ctx {
    start_with(MomentsConfig::default()).await
}

pub async fn start_with(cfg: MomentsConfig) -> Ctx {
    let mut domain = None;
    let app = TestApp::start(MIGRATIONS, |core, identity, router| {
        // Social is here for its RPCs: tests make friends and block people
        // the way clients do.
        let social = Social::new(core.clone(), identity.clone(), SocialConfig::default()).expect("social domain");
        // Chat for its groups.
        let chat = Chat::new(core.clone(), identity.clone(), &social, ChatConfig::default()).expect("chat domain");
        let geo = Geo::new(core.clone(), identity.clone(), GeoConfig::default(), &social).expect("geo domain");
        let media = Media::new(core.clone(), MediaConfig::default()).expect("media domain");
        let moments = Moments::new(core.clone(), identity.clone(), cfg, media).expect("moments domain");
        let router = chat.register(geo.register(social.register(identity.register(router))));
        let router = moments.register(router);
        domain = Some(moments);
        router
    })
    .await;
    Ctx { app, moments: domain.expect("register ran") }
}

pub fn id(value: &str) -> Uuid {
    value.parse().expect("an ID")
}

impl Ctx {
    pub async fn call<Req: Serialize, Resp: DeserializeOwned>(
        &self,
        method: &str,
        user: &TestUser,
        request: &Req,
    ) -> Result<Resp, RpcError> {
        let service = if method.contains("Vlog") {
            "VlogService"
        } else if matches!(
            method,
            "React" | "RemoveReaction" | "ListReactions" | "ListRealmojis" | "SetRealmoji" | "DeleteRealmoji"
        ) {
            "MomentReactionService"
        } else {
            "MomentService"
        };
        self.app.call(&format!("tokuly.moments.v1.{service}/{method}"), Some(user), request).await
    }

    /// A region of the test's own, with `users` living in it. The region
    /// and its one time zone share the name.
    pub async fn region(&self, users: &[&TestUser]) -> String {
        let region = format!("test/{}", Uuid::now_v7().simple());
        let db = &self.app.core.db;
        sqlx::query("INSERT INTO moment_regions (region) VALUES ($1)").bind(&region).execute(db).await.expect("region");
        sqlx::query("INSERT INTO moment_zones (time_zone, region) VALUES ($1, $1)")
            .bind(&region)
            .execute(db)
            .await
            .expect("zone");
        self.move_to(&region, users).await;
        region
    }

    /// Moves `users` to the time zone of a region made by [`Self::region`].
    pub async fn move_to(&self, region: &str, users: &[&TestUser]) {
        let ids: Vec<Uuid> = users.iter().map(|user| user.id).collect();
        sqlx::query("UPDATE users SET time_zone = $2 WHERE id = ANY($1)")
            .bind(&ids)
            .bind(region)
            .execute(&self.app.core.db)
            .await
            .expect("move users");
    }

    /// A day of `region` due now (the date after its last one).
    pub async fn due_day(&self, region: &str) -> Uuid {
        let db = &self.app.core.db;
        sqlx::query_scalar(
            "INSERT INTO moment_days (region, date, prompt_at)
             SELECT $1, coalesce(max(date) + 1, DATE '2026-01-01'), now() - interval '1 second'
             FROM moment_days WHERE region = $1
             RETURNING id",
        )
        .bind(region)
        .fetch_one(db)
        .await
        .expect("day")
    }

    /// Sends `region` its next prompt now; returns the day.
    pub async fn prompt(&self, region: &str) -> Uuid {
        let day = self.due_day(region).await;
        assert!(matches!(self.moments.send_prompt(day).await.unwrap(), Sent::Told(_)));
        day
    }

    /// Moves a day's prompt into the past, as if it had gone out `seconds` ago.
    pub async fn age_day(&self, day: Uuid, seconds: i64) {
        sqlx::query(
            "UPDATE moment_days SET announced_at = now() - make_interval(secs => $2),
                                    prompt_at = now() - make_interval(secs => $2)
             WHERE id = $1",
        )
        .bind(day)
        .bind(seconds as f64)
        .execute(&self.app.core.db)
        .await
        .expect("age day");
    }

    pub async fn picture(&self, user: &TestUser, purpose: AssetPurpose) -> String {
        ready_image(&self.app.core, user.id, purpose).await.expect("picture").id.to_string()
    }

    /// A ready 2-second video of `user`'s, uploaded for a vlog.
    pub async fn clip(&self, user: &TestUser) -> String {
        ready_video(&self.app.core, user.id, AssetPurpose::ASSET_PURPOSE_VLOG).await.expect("video").id.to_string()
    }

    pub async fn try_vlog(&self, user: &TestUser, request: PostVlogRequest) -> Result<Vlog, RpcError> {
        let posted: PostVlogResponse = self.call("PostVlog", user, &request).await?;
        Ok(posted.vlog.as_option().expect("a vlog").clone())
    }

    /// Posts a vlog of a new upload to `user`'s friends.
    pub async fn vlog(&self, user: &TestUser, caption: &str) -> Vlog {
        let request =
            PostVlogRequest { asset_id: self.clip(user).await, caption: caption.into(), ..Default::default() };
        self.try_vlog(user, request).await.expect("post vlog")
    }

    pub async fn friend_vlogs(&self, user: &TestUser) -> Vec<Vlog> {
        let listed: ListFriendVlogsResponse =
            self.call("ListFriendVlogs", user, &ListFriendVlogsRequest::default()).await.expect("friend vlogs");
        listed.vlogs
    }

    pub async fn get_vlog(&self, user: &TestUser, vlog_id: &str) -> Result<Vlog, RpcError> {
        let request = GetVlogRequest { vlog_id: vlog_id.to_owned(), ..Default::default() };
        let got: GetVlogResponse = self.call("GetVlog", user, &request).await?;
        Ok(got.vlog.as_option().expect("a vlog").clone())
    }

    /// Makes a vlog look as if it had been posted `hours` ago.
    pub async fn age_vlog(&self, vlog_id: &str, hours: i32) {
        sqlx::query("UPDATE moment_vlogs SET posted_at = now() - make_interval(hours => $2) WHERE id = $1")
            .bind(id(vlog_id))
            .bind(hours)
            .execute(&self.app.core.db)
            .await
            .expect("age vlog");
    }

    pub async fn pair(&self, user: &TestUser) -> PostMomentRequest {
        PostMomentRequest {
            back_asset_id: self.picture(user, AssetPurpose::ASSET_PURPOSE_MOMENT).await,
            front_asset_id: self.picture(user, AssetPurpose::ASSET_PURPOSE_MOMENT).await,
            caption: "放課後🍦".into(),
            on_map: true,
            retakes: 2,
            ..Default::default()
        }
    }

    /// `user`'s phone reports where it was `minutes` ago (each report must be
    /// newer than the one before).
    pub async fn report(&self, user: &TestUser, minutes: i64) {
        let sample = LocationSample {
            position: LatLng { lat: 10.5, lng: 20.5, ..Default::default() }.into(),
            accuracy_meters: 8.0,
            recorded_at: tokuly_core::time::ts(chrono::Utc::now() - chrono::Duration::minutes(minutes)),
            ..Default::default()
        };
        let request = ReportLocationsRequest { samples: vec![sample], ..Default::default() };
        let _: ReportLocationsResponse = self
            .app
            .call("tokuly.geo.v1.LocationService/ReportLocations", Some(user), &request)
            .await
            .expect("report a location");
    }

    /// `owner` blurs their pin for `viewers` (none: for everyone).
    pub async fn blur(&self, owner: &TestUser, viewers: &[&TestUser]) {
        let request = SetGhostModeRequest {
            user_ids: viewers.iter().map(|viewer| viewer.id.to_string()).collect(),
            mode: GhostMode::GHOST_MODE_BLURRED.into(),
            ..Default::default()
        };
        let _: SetGhostModeResponse = self
            .app
            .call("tokuly.geo.v1.LocationService/SetGhostMode", Some(owner), &request)
            .await
            .expect("ghost mode");
    }

    /// Makes the last report of `user`'s phone look `minutes` old.
    pub async fn age_report(&self, user: &TestUser, minutes: i64) {
        let key = format!("geo:state:{}", user.id.simple());
        let cache = &self.app.core.cache;
        let mut state: serde_json::Value = cache.get_json(&key).await.unwrap().expect("a live state");
        state["pin"]["recorded_ms"] = (chrono::Utc::now().timestamp_millis() - minutes * 60_000).into();
        cache.set_json(&key, &state, None).await.unwrap();
    }

    pub async fn try_post(&self, user: &TestUser) -> Result<Moment, RpcError> {
        let request = self.pair(user).await;
        let posted: PostMomentResponse = self.call("PostMoment", user, &request).await?;
        Ok(posted.moment.as_option().expect("a moment").clone())
    }

    pub async fn post(&self, user: &TestUser) -> Moment {
        self.try_post(user).await.expect("post moment")
    }

    pub async fn friend_moments(&self, user: &TestUser) -> ListFriendMomentsResponse {
        self.call("ListFriendMoments", user, &ListFriendMomentsRequest::default()).await.expect("friend moments")
    }

    pub async fn get(&self, user: &TestUser, moment_id: &str) -> Result<Moment, RpcError> {
        let request = GetMomentRequest { moment_id: moment_id.to_owned(), ..Default::default() };
        let got: GetMomentResponse = self.call("GetMoment", user, &request).await?;
        Ok(got.moment.as_option().expect("a moment").clone())
    }

    pub async fn today(&self, user: &TestUser) -> GetTodayResponse {
        self.call("GetToday", user, &GetTodayRequest::default()).await.expect("today")
    }

    pub async fn befriend(&self, a: &TestUser, b: &TestUser) {
        for (from, to) in [(a, b), (b, a)] {
            let request =
                SendFriendRequestRequest { target: Some(Target::UserId(to.id.to_string())), ..Default::default() };
            let _: serde_json::Value = self
                .app
                .call("tokuly.social.v1.FriendService/SendFriendRequest", Some(from), &request)
                .await
                .expect("friend request");
        }
    }

    /// New users who are all friends of the first.
    pub async fn circle_of(&self, names: &[&str]) -> Vec<TestUser> {
        let mut users = Vec::new();
        for name in names {
            users.push(self.app.user(name).await);
        }
        for other in &users[1..] {
            self.befriend(&users[0], other).await;
        }
        users
    }

    /// Calls a method of chat's `ConversationService`.
    pub async fn chat(&self, method: &str, user: &TestUser, request: serde_json::Value) -> serde_json::Value {
        let path = format!("tokuly.chat.v1.ConversationService/{method}");
        self.app.call(&path, Some(user), &request).await.unwrap_or_else(|error| panic!("{method}: {error}"))
    }

    /// A group chat of `owner`'s with these friends of theirs; its ID.
    pub async fn group(&self, owner: &TestUser, name: &str, members: &[&TestUser]) -> String {
        let ids: Vec<Uuid> = members.iter().map(|member| member.id).collect();
        let created = self.chat("CreateGroup", owner, serde_json::json!({ "name": name, "memberIds": ids })).await;
        created["conversation"]["id"].as_str().expect("a group").to_owned()
    }

    /// `member` adds a friend of theirs to a group.
    pub async fn add_to_group(&self, group: &str, member: &TestUser, added: &TestUser) {
        self.chat("AddMembers", member, serde_json::json!({ "conversationId": group, "userIds": [added.id] })).await;
    }

    pub async fn leave_group(&self, group: &str, user: &TestUser) {
        self.chat("LeaveConversation", user, serde_json::json!({ "conversationId": group })).await;
    }

    pub async fn block(&self, blocker: &TestUser, blocked: &TestUser) {
        let request = BlockUserRequest { user_id: blocked.id.to_string(), ..Default::default() };
        let _: serde_json::Value =
            self.app.call("tokuly.social.v1.FriendService/BlockUser", Some(blocker), &request).await.expect("block");
    }

    pub async fn add_close_friends(&self, owner: &TestUser, members: &[&TestUser]) {
        let circles: ListCirclesResponse = self
            .app
            .call("tokuly.social.v1.CircleService/ListCircles", Some(owner), &ListCirclesRequest::default())
            .await
            .expect("list circles");
        let circle_id = circles
            .circles
            .iter()
            .find(|circle| circle.kind == buffa::EnumValue::from(CircleKind::CIRCLE_KIND_CLOSE_FRIENDS))
            .map(|circle| circle.id.clone())
            .expect("a close-friends circle");
        let request = AddCircleMembersRequest {
            circle_id,
            user_ids: members.iter().map(|member| member.id.to_string()).collect(),
            ..Default::default()
        };
        let _: AddCircleMembersResponse = self
            .app
            .call("tokuly.social.v1.CircleService/AddCircleMembers", Some(owner), &request)
            .await
            .expect("add close friends");
    }

    /// The notifications of `kind` requested for `user`.
    pub async fn notifications(&self, user: &TestUser, kind: &str) -> Vec<serde_json::Value> {
        self.app
            .events("notify.requested")
            .await
            .into_iter()
            .map(|event| event.data)
            .filter(|data| data["user_id"] == user.id.to_string() && data["kind"] == kind)
            .collect()
    }

    /// Delivers an event to the domain's consumer by hand.
    pub async fn deliver(&self, topic: &str, data: serde_json::Value) {
        let event =
            Event { id: Uuid::now_v7(), topic: topic.into(), actor_id: None, occurred_at: chrono::Utc::now(), data };
        self.moments.handle_event(&event).await.expect("handle event");
    }

    pub async fn holders(&self, asset_id: &str) -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM media_asset_holders WHERE asset_id = $1")
            .bind(id(asset_id))
            .fetch_one(&self.app.core.db)
            .await
            .expect("holders")
    }
}
