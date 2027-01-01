//! A plan at a point is on the map, and in the reel of whoever made it until
//! it is over and then of each who was there, for those friends of theirs who
//! may see the plan. ([`World::plans_for`] asserts at each look that the map and
//! the reels have the same.)
use std::{collections::BTreeSet, sync::Arc};

use chrono::{Duration, Utc};
use serde_json::{Value, json};
use sqlx::AssertSqlSafe;
use tokuly_testkit::TestUser;

use crate::{
    moments_on_map::{TokensOf, told},
    wheres::{World, text},
};

const PLANS: &str = "plans.v1.PlanService";
pub(crate) const PARK: (f64, f64) = (-40.5, -121.5);
pub(crate) const HALL: (f64, f64) = (-39.25, -122.75);

pub(crate) const MADE: &str = "plans.created";
pub(crate) const WAS_THERE: &str = "plans.attended";
pub(crate) const CHECKED_IN: &str = "community.event_attended";

/// Whose it is, what they did, and the plan.
pub(crate) type Mark = (String, String, String);

pub(crate) fn at((lat, lng): (f64, f64), name: &str) -> Value {
    json!({ "name": name, "location": { "lat": lat, "lng": lng } })
}

pub(crate) fn mark(user: &TestUser, kind: &str, plan: &str) -> Mark {
    (user.id.to_string(), kind.to_owned(), plan.to_owned())
}

/// The plans among these items, each of which has its activity.
fn marks(items: &[Value]) -> BTreeSet<Mark> {
    let activities = items.iter().map(|item| &item["activity"]);
    let plans: Vec<Mark> = activities
        .filter(|activity| activity["subject"]["type"] == "SUBJECT_TYPE_PLAN")
        .map(|activity| (text(&activity["actor"]["id"]), text(&activity["kind"]), text(&activity["subject"]["id"])))
        .collect();
    let set: BTreeSet<Mark> = plans.iter().cloned().collect();
    assert_eq!(set.len(), plans.len(), "one thing is there once");
    set
}

fn items(list: &Value) -> Vec<Value> {
    list.as_array().cloned().unwrap_or_default()
}

impl World {
    async fn plan_call(&self, user: &TestUser, method: &str, request: Value) -> Value {
        self.call(user, &format!("{PLANS}/{method}"), request).await
    }

    /// The author plans something two hours from now, in the park; `with` says the rest.
    pub(crate) async fn plan(&self, invited: &[&TestUser], with: Value) -> String {
        let starts = Utc::now() + Duration::hours(2);
        let mut request = json!({
            "title": "お花見",
            "time": { "startAt": starts.to_rfc3339() },
            "place": at(PARK, "公園"),
            "inviteeIds": invited.iter().map(|user| user.id).collect::<Vec<_>>(),
        });
        for (key, value) in with.as_object().expect("an object") {
            request[key] = value.clone();
        }
        let made = self.plan_call(&self.author, "CreatePlan", request).await;
        text(&made["plan"]["id"])
    }

    pub(crate) async fn edit(&self, plan: &str, change: Value) {
        let mut request = change;
        request["planId"] = json!(plan);
        self.plan_call(&self.author, "UpdatePlan", request).await;
    }

    async fn happenings(&self, viewer: &TestUser) -> Vec<Value> {
        self.relay().await;
        items(&self.call(viewer, "feed.v1.HappeningService/ListHappenings", json!({})).await["happenings"])
    }

    /// The plans on `viewer`'s map, which are those in the reels they have.
    async fn plans_for(&self, viewer: &TestUser) -> BTreeSet<Mark> {
        let map = marks(&self.happenings(viewer).await);
        let reels = self.call(viewer, "feed.v1.MapStoryService/ListMapStories", json!({})).await;
        let all = items(&reels["reels"]).into_iter().chain([reels["myReel"].clone()]);
        let in_reels = marks(&all.flat_map(|reel| items(&reel["items"])).collect::<Vec<_>>());
        assert_eq!(map, in_reels, "the map and the reels of {}", viewer.handle);
        map
    }

    pub(crate) async fn check(&self, what: &str, viewer: &TestUser, plans: &[Mark]) {
        assert_eq!(self.plans_for(viewer).await, plans.iter().cloned().collect(), "{what}: {}", viewer.handle);
    }

    async fn check_on_nobodys(&self, what: &str) {
        for viewer in [&self.author, &self.near, &self.far] {
            self.check(what, viewer, &[]).await;
        }
    }

    /// The plan was three hours ago, and the worker has seen that.
    pub(crate) async fn is_over(&self, plan: &str) {
        let over = format!(
            "UPDATE plans SET start_at = now() - interval '3 hours', sort_at = now() - interval '3 hours',
                    over_at = now() - interval '1 minute',
                    attended_due_at = CASE WHEN attended_due_at IS NOT NULL THEN now() - interval '1 minute' END
             WHERE id = '{plan}'"
        );
        sqlx::raw_sql(AssertSqlSafe(over)).execute(&self.app.core.db).await.unwrap();
        self.plans.run_due_work().await.expect("the worker");
    }

    async fn answers(&self, user: &TestUser, plan: &str, rsvp: &str) {
        self.plan_call(user, "RespondToPlan", json!({ "planId": plan, "rsvp": rsvp })).await;
    }

    /// `user` comes to a plan of a community.
    pub(crate) async fn checks_in(&self, user: &TestUser, plan: &str) {
        self.answers(user, plan, "RSVP_GOING").await;
        // It starts in two hours, and check-in opens one before.
        let soon = format!("UPDATE plans SET start_at = now(), sort_at = now() WHERE id = '{plan}'");
        sqlx::raw_sql(AssertSqlSafe(soon)).execute(&self.app.core.db).await.unwrap();
        self.plan_call(&self.author, "CheckInParticipant", json!({ "planId": plan, "userId": user.id })).await;
    }

    /// Where the plan is for `viewer`, by its entries.
    pub(crate) async fn places_of(&self, viewer: &TestUser, plan: &str) -> Vec<Value> {
        let listed = self.happenings(viewer).await;
        let of_plan = listed.iter().filter(|item| item["activity"]["subject"]["id"] == plan);
        of_plan.map(|item| item["activity"]["where"].clone()).collect()
    }

    pub(crate) async fn community(&self, visibility: &str) -> String {
        let handle = format!("c_{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
        let new = json!({ "handle": handle, "name": "写真部", "category": "COMMUNITY_CATEGORY_CLUB", "visibility": visibility });
        text(&self.post("community.v1.CommunityService/CreateCommunity", new).await["community"]["id"])
    }
}

#[tokio::test]
async fn a_plan_is_on_the_map_for_the_friends_in_it() {
    let world = World::start().await;
    let world = &world;
    let stranger = world.app.user("stranger").await;
    let plan = world.plan(&[&world.near], json!({})).await;
    let made = mark(&world.author, MADE, &plan);
    world.check("made", &world.author, std::slice::from_ref(&made)).await;
    world.check("invited", &world.near, std::slice::from_ref(&made)).await;
    world.check("not invited", &world.far, &[]).await;
    world.check("a stranger", &stranger, &[]).await;

    let listed = world.happenings(&world.near).await;
    let entry = &listed[0]["activity"];
    assert_eq!(entry["path"], format!("/plans/{plan}"));
    assert!(text(&entry["summary"]).contains("お花見"), "{entry}");
    assert_eq!(entry["withUsers"], Value::Null, "who is in it says its page");
    assert_eq!(entry["where"]["source"], "WHERE_SOURCE_NAMED_PLACE");
    assert_eq!(entry["where"]["point"], json!({ "lat": PARK.0, "lng": PARK.1 }));

    // The entry in the author's log is theirs alone, as before.
    let request = json!({ "userId": world.author.id });
    let log = world.call(&world.near, "feed.v1.ActivityService/ListUserActivity", request).await;
    assert!(!log.to_string().contains(&plan), "{log}");

    // Who declined still has the plan; who left has nothing of it.
    world.answers(&world.near, &plan, "RSVP_DECLINED").await;
    world.check("declined", &world.near, std::slice::from_ref(&made)).await;
    world.plan_call(&world.near, "LeavePlan", json!({ "planId": plan })).await;
    world.check("left", &world.near, &[]).await;

    let invite = json!({ "planId": plan, "userIds": [world.far.id] });
    world.plan_call(&world.author, "InviteToPlan", invite).await;
    world.check("invited later", &world.far, std::slice::from_ref(&made)).await;

    // One for nobody else is its author's alone.
    let private = world.plan(&[], json!({ "title": "歯医者" })).await;
    world.check("private", &world.author, &[made.clone(), mark(&world.author, MADE, &private)]).await;
    world.check("private", &world.near, &[]).await;
    world.check("private", &world.far, &[made]).await;
}

#[tokio::test]
async fn when_it_is_over_it_is_in_the_reels_of_those_who_were_there() {
    let world = World::start().await;
    let world = &world;
    let friends = [(&world.near, &world.far), (&world.far, &world.near)];
    for (from, to) in friends {
        world.call(from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    let absent = world.app.user("absent").await;
    for (from, to) in [(&world.author, &absent), (&absent, &world.author)] {
        world.call(from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    let plan = world.plan(&[&world.near, &world.far], json!({})).await;
    world.answers(&world.near, &plan, "RSVP_GOING").await;
    world.answers(&world.far, &plan, "RSVP_DECLINED").await;
    world.check("before", &world.far, &[mark(&world.author, MADE, &plan)]).await;

    world.is_over(&plan).await;
    let both = [mark(&world.author, WAS_THERE, &plan), mark(&world.near, WAS_THERE, &plan)];
    for viewer in [&world.author, &world.near, &world.far] {
        world.check("over", viewer, &both).await;
    }
    world.check("not in the plan", &absent, &[]).await;
    let listed = world.happenings(&world.far).await;
    let ids: BTreeSet<String> = listed.iter().map(|item| text(&item["activity"]["id"])).collect();
    assert_eq!(ids.len(), 2, "each is an entry of its own");

    // The hours of a reel count from then.
    let aged = format!("UPDATE geo_wheres SET at = now() - interval '49 hours' WHERE subject_id = '{plan}'");
    sqlx::raw_sql(AssertSqlSafe(aged)).execute(&world.app.core.db).await.unwrap();
    world.check("two days later", &world.far, &[]).await;
}

#[tokio::test]
async fn a_communitys_plan_is_for_those_who_may_read_the_community() {
    let world = World::start().await;
    let world = &world;
    let club = world.community("COMMUNITY_VISIBILITY_HIDDEN").await;
    let plan = world.plan(&[], json!({ "communityId": club })).await;
    let made = mark(&world.author, MADE, &plan);
    world.check("its host", &world.author, std::slice::from_ref(&made)).await;
    world.check("no member", &world.near, &[]).await;

    let invite = world.post("community.v1.CommunityService/CreateInvite", json!({ "communityId": club })).await;
    let code = json!({ "inviteCode": invite["invite"]["code"] });
    world.call(&world.near, "community.v1.CommunityService/JoinCommunity", code).await;
    world.check("a member, without an answer", &world.near, std::slice::from_ref(&made)).await;
    world.check("no member", &world.far, &[]).await;

    // Who checked in is for who runs the plan, and for themselves.
    for user in [&world.author, &world.near] {
        world.checks_in(user, &plan).await;
    }
    world.check("while it goes on", &world.near, std::slice::from_ref(&made)).await;
    world.is_over(&plan).await;
    let both = [mark(&world.author, CHECKED_IN, &plan), mark(&world.near, CHECKED_IN, &plan)];
    world.check("who runs it", &world.author, &both).await;
    world.check("a member", &world.near, &both[1..]).await;
    world.check("no member", &world.far, &[]).await;

    world.plan_call(&world.author, "DeletePlan", json!({ "planId": plan })).await;
    world.check_on_nobodys("deleted").await;

    // One that anybody may read is on the map of each friend of its host's.
    let open = world.community("COMMUNITY_VISIBILITY_PUBLIC").await;
    let plan = world.plan(&[], json!({ "communityId": open })).await;
    for viewer in [&world.author, &world.near, &world.far] {
        world.check("a public one", viewer, &[mark(&world.author, MADE, &plan)]).await;
    }
    world.post("community.v1.CommunityService/DeleteCommunity", json!({ "communityId": open })).await;
    world.check_on_nobodys("its community closed").await;
}

#[tokio::test]
async fn a_plan_is_where_it_says_and_nowhere_without_a_point() {
    let world = World::start().await;
    let world = &world;
    let in_words = world.plan(&[&world.near], json!({ "place": { "name": "いつもの公園" } })).await;
    world.plan(&[&world.near], json!({ "place": null })).await;
    world.plan(&[&world.near], json!({ "place": null, "online": true, "onlineUrl": "https://example.com/" })).await;
    world.check_on_nobodys("words, nothing, online").await;

    // It gets a point, another one, and none again.
    let made = [mark(&world.author, MADE, &in_words)];
    world.edit(&in_words, json!({ "place": at(PARK, "公園") })).await;
    world.check("it got a point", &world.near, &made).await;
    let before = world.places_of(&world.near, &in_words).await;
    world.edit(&in_words, json!({ "place": at(HALL, "体育館") })).await;
    let after = world.places_of(&world.near, &in_words).await;
    assert_eq!(
        (after[0]["point"].clone(), &after[0]["placeName"]),
        (json!({ "lat": HALL.0, "lng": HALL.1 }), &json!("体育館"))
    );
    assert_eq!((&after[0]["id"], &after[0]["at"]), (&before[0]["id"], &before[0]["at"]), "the same thing, elsewhere");
    world.edit(&in_words, json!({ "place": { "name": "未定" } })).await;
    world.check_on_nobodys("words again").await;
    assert_eq!(world.wheres_of(&in_words).await, 0, "no point of it is kept");

    // Also when it is over.
    let plan = world.plan(&[&world.near], json!({})).await;
    world.is_over(&plan).await;
    world.check("over", &world.near, &[mark(&world.author, WAS_THERE, &plan)]).await;
    world.edit(&plan, json!({ "place": {} })).await;
    world.check_on_nobodys("its place was removed").await;

    let plan = world.plan(&[&world.near], json!({})).await;
    world.plan_call(&world.author, "CancelPlan", json!({ "planId": plan })).await;
    world.check_on_nobodys("called off").await;
}

/// What somebody hides from others by its kind stays hidden.
#[tokio::test]
async fn a_hidden_kind_is_on_nobody_elses_map() {
    let world = World::start().await;
    let world = &world;
    let plan = world.plan(&[&world.near], json!({})).await;
    let made = [mark(&world.author, MADE, &plan)];
    world.check("shown", &world.near, &made).await;
    let hide = json!({ "kind": "plans", "visibleToOthers": false });
    world.post("feed.v1.ActivityService/SetActivityKindVisibility", hide).await;
    world.check("hidden", &world.near, &[]).await;
    world.check("their own", &world.author, &made).await;
}

#[tokio::test]
async fn open_maps_follow_a_plan() {
    let world = World::start().await;
    let world = &world;
    let (mut near, mut far) = (world.open_app(&world.near).await, world.open_app(&world.far).await);
    let plan = world.plan(&[&world.near], json!({})).await;
    world.relay().await;
    assert!(told(&mut near).await.0.contains(&plan) && !told(&mut far).await.0.contains(&plan));
    let place = text(&world.places_of(&world.near, &plan).await[0]["id"]);

    let invite = json!({ "planId": plan, "userIds": [world.far.id] });
    world.plan_call(&world.author, "InviteToPlan", invite).await;
    world.relay().await;
    assert!(told(&mut far).await.0.contains(&plan), "invited later");
    world.edit(&plan, json!({ "title": "花火" })).await;
    world.relay().await;
    assert!(told(&mut far).await.0.contains(&plan), "it is called something else");
    world.plan_call(&world.far, "LeavePlan", json!({ "planId": plan })).await;
    told(&mut near).await;
    world.relay().await;
    assert!(told(&mut far).await.1.contains(&place) && !told(&mut near).await.1.contains(&place), "left");
    world.plan_call(&world.author, "CancelPlan", json!({ "planId": plan })).await;
    world.relay().await;
    assert!(told(&mut near).await.1.contains(&place), "called off");

    let club = world.community("COMMUNITY_VISIBILITY_PUBLIC").await;
    let plan = world.plan(&[], json!({ "communityId": club })).await;
    world.relay().await;
    assert!(told(&mut far).await.0.contains(&plan), "a community's");
}

/// A token finds a plan with the scope its own page takes.
#[tokio::test]
async fn a_token_finds_plans_only_with_their_scope() {
    let world = World::start().await;
    let world = &world;
    let of_friends = world.plan(&[&world.near], json!({})).await;
    let club = world.community("COMMUNITY_VISIBILITY_PUBLIC").await;
    let of_the_club = world.plan(&[], json!({ "communityId": club })).await;
    for user in [&world.near, &world.author] {
        world.app.core.api_tokens.register(Arc::new(TokensOf(user.id)));
        for (scopes, finds) in
            [("", [false, false]), (",plans:read", [true, false]), (",community:read", [false, true])]
        {
            let token = TestUser { token: format!("tkl_test,feed:read,geo:read{scopes}"), ..user.clone() };
            let listed = world.call(&token, "feed.v1.HappeningService/ListHappenings", json!({})).await.to_string();
            assert_eq!([&of_friends, &of_the_club].map(|plan| listed.contains(plan)), finds, "{scopes}");
        }
    }
}
