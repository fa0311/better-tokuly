//! Accounts here that move to another one, and that others move to.
use serde_json::{Value, json};
use tokuly_core::{jobs::JobKind, prelude::Uuid};
use tokuly_federation::delivery::Outcome;
use tokuly_testkit::TestUser;

use crate::common::*;

const SEND: JobKind = JobKind::worker("federation.send_move");
const CARRY: JobKind = JobKind::worker("federation.carry_followers");

impl Ctx {
    async fn try_call(&self, method: &str, user: &TestUser, request: Value) -> Result<Value, String> {
        self.app.call::<_, Value>(method, Some(user), &request).await.map_err(|e| e.reason)
    }

    async fn follows(&self, method: &str, user: &TestUser, request: Value) -> Result<Value, String> {
        self.try_call(&format!("tokuly.social.v1.FollowService/{method}"), user, request).await
    }

    async fn follow_here(&self, follower: &TestUser, followee: &TestUser) {
        self.follows("Follow", follower, json!({ "userId": followee.id })).await.unwrap();
    }

    async fn is_following(&self, follower: &TestUser, followee: &TestUser) -> bool {
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM follows WHERE follower_id = $1 AND followee_id = $2)")
            .bind(follower.id)
            .bind(followee.id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    async fn has_requested(&self, follower: &TestUser, followee: &TestUser) -> bool {
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM follow_requests WHERE follower_id = $1 AND followee_id = $2)")
            .bind(follower.id)
            .bind(followee.id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    async fn block(&self, blocker: &TestUser, blocked: &TestUser) {
        self.try_call("tokuly.social.v1.FriendService/BlockUser", blocker, json!({ "userId": blocked.id }))
            .await
            .unwrap();
    }

    async fn move_id(&self, user: &TestUser) -> Uuid {
        sqlx::query_scalar("SELECT id FROM account_moves WHERE user_id = $1")
            .bind(user.id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    /// `user` moves to `account`, which is not checked again yet.
    async fn moves(&self, user: &TestUser, account: &str) -> Result<Value, String> {
        self.rpc("MoveAccount", Some(user), json!({ "account": account })).await
    }

    /// Both jobs of the move, each twice, as a job may be.
    async fn work_through(&self, user: &TestUser) {
        let move_id = self.move_id(user).await;
        for _ in 0..2 {
            self.fed.send_move(user.id, move_id).await.unwrap();
        }
        for _ in 0..2 {
            self.fed.carry_followers(user.id, move_id).await.unwrap();
        }
    }

    async fn told(&self, user: &TestUser, kind: &str) -> Vec<(String, String, bool)> {
        let events = self.app.events("notify.requested").await;
        let text = |value: &Value| value.as_str().unwrap().to_owned();
        events
            .iter()
            .map(|event| &event.data)
            .filter(|request| request["kind"] == kind && request["user_id"] == json!(user.id))
            .map(|request| (text(&request["body"]["en"]), text(&request["path"]), request["push"] == true))
            .collect()
    }
}

/// `user` last moved `days` ago.
async fn moved_days_ago(ctx: &Ctx, user: &TestUser, days: i32) {
    sqlx::query("UPDATE account_moves SET moved_at = now() - make_interval(days => $2) WHERE user_id = $1")
        .bind(user.id)
        .bind(days)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn a_move_is_told_to_the_followers_servers_once_the_new_account_confirmed_it_again() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    follower(&ctx, &yui, &there, "alice").await;
    new.alias("yui", &actor);

    let address = format!("@yui@{}", new.host());
    let found = ctx.rpc("CheckMoveTarget", Some(&yui), json!({ "account": address })).await.unwrap();
    assert_eq!(found["target"]["actorUrl"], new.actor("yui"));
    assert_eq!(found["target"]["displayName"], "yui (remote)");
    assert!(ctx.get(&ctx.actor_path(&yui).await).await.body.get("movedTo").is_none(), "looking moves nobody");

    let moved = ctx.moves(&yui, &address).await.unwrap()["settings"].clone();
    assert_eq!(moved["movedTo"], json!({ "actorUrl": new.actor("yui"), "address": address }));
    assert!(moved["nextMoveAt"].is_string(), "{moved}");
    assert_eq!(moved["cooldownDays"], 30);
    let document = ctx.get(&ctx.actor_path(&yui).await).await.body;
    assert_eq!(document["movedTo"], new.actor("yui"));
    assert_eq!(document["@context"][2]["movedTo"], json!({ "@id": "as:movedTo", "@type": "@id" }));
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"], "the Move waits for the check");
    assert_eq!(there.last_of("Update")["object"]["movedTo"], new.actor("yui"));

    assert!(ctx.app.job_waits(SEND, yui.id).await);
    ctx.work_through(&yui).await;
    assert!(ctx.app.job_waits(CARRY, yui.id).await);
    assert_eq!(ctx.deliver_all(&yui).await, ["move"], "once, whatever runs twice");
    let moving = there.last_of("Move");
    assert_eq!((&moving["actor"], &moving["object"]), (&json!(actor), &json!(actor)));
    assert_eq!(moving["target"], new.actor("yui"));
    assert_eq!(moving["cc"], json!([format!("{actor}/followers")]));

    let profile =
        ctx.try_call("tokuly.identity.v1.ProfileService/GetProfile", &yui, json!({ "userId": yui.id })).await.unwrap();
    assert_eq!(profile["profile"]["movedTo"]["address"], address);
}

#[tokio::test]
async fn a_move_is_refused_with_its_reason() {
    let ctx = start().await;
    let new = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    let target = new.actor("yui");
    let refused = async |account: &str| {
        let checked = ctx.rpc("CheckMoveTarget", Some(&yui), json!({ "account": account })).await.unwrap_err();
        assert_eq!(ctx.moves(&yui, account).await.unwrap_err(), checked, "the check says what the move would");
        checked
    };
    assert_eq!(refused("nobody").await, "INVALID_ADDRESS");
    assert_eq!(refused(&target).await, "MOVE_TARGET_NOT_LINKED");
    new.alias("yui", &format!("{actor}0"));
    assert_eq!(refused(&target).await, "MOVE_TARGET_NOT_LINKED", "someone else is no link");
    new.alias("yui", &actor);
    new.succeed("yui", "movedTo", &new.actor("other"));
    assert_eq!(refused(&target).await, "MOVE_TARGET_MOVED");
    new.stay("yui");
    let own = format!("@{}@localhost:8080", yui.handle);
    for own in [actor.clone(), own, format!("{HERE}/u/{}", yui.handle)] {
        assert_eq!(refused(&own).await, "MOVE_TARGET_IS_SELF", "{own}");
    }
    assert_eq!(ctx.moves(&yui, &format!("{HERE}/u/nobody_here")).await.unwrap_err(), "REMOTE_ACCOUNT_NOT_FOUND");
    let state: i64 = sqlx::query_scalar("SELECT count(*) FROM account_moves WHERE user_id = $1")
        .bind(yui.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(state, 0);
    assert!(ctx.pending(&yui).await.is_empty(), "nobody was told anything");
}

#[tokio::test]
async fn a_suspended_account_neither_moves_nor_is_moved_to() {
    let ctx = start().await;
    let new = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let target = new.actor("yui");
    new.alias("yui", &ctx.actor_url(&yui).await);
    new.suspend("yui", true);
    assert_eq!(ctx.moves(&yui, &target).await.unwrap_err(), "REMOTE_ACCOUNT_SUSPENDED");
    new.suspend("yui", false);

    // Suspended here between the request and the job.
    ctx.moves(&yui, &target).await.unwrap();
    let move_id = ctx.move_id(&yui).await;
    ctx.set_banned(&yui, true).await;
    ctx.fed.send_move(yui.id, move_id).await.unwrap();
    assert!(!ctx.app.job_waits(CARRY, yui.id).await);
    ctx.set_banned(&yui, false).await;
    assert!(ctx.get(&ctx.actor_path(&yui).await).await.body.get("movedTo").is_none(), "taken back");
    // Nobody who does not federate moves.
    let ren = ctx.member("ren").await;
    assert_eq!(ctx.moves(&ren, &target).await.unwrap_err(), "FEDERATION_OFF");
}

#[tokio::test]
async fn a_move_and_its_undoing_need_the_password() {
    let ctx = start().await;
    let new = Remote::start().await;
    let yui = ctx.federating("yui").await;
    new.alias("yui", &ctx.actor_url(&yui).await);
    let hash = tokuly_identity::password::hash_new("correct horse battery", Default::default()).await.unwrap();
    sqlx::query("UPDATE users SET password_hash = $2 WHERE id = $1")
        .bind(yui.id)
        .bind(hash)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let with = |password: &str| json!({ "account": new.actor("yui"), "currentPassword": password });
    for wrong in ["", "correct horse"] {
        let refused = ctx.rpc("MoveAccount", Some(&yui), with(wrong)).await;
        assert_eq!(refused.unwrap_err(), "INVALID_CREDENTIALS");
    }
    assert_eq!(new.times_asked("yui"), 0, "nothing is looked at before");
    ctx.rpc("MoveAccount", Some(&yui), with("correct horse battery")).await.unwrap();

    let undo = |password: &str| json!({ "currentPassword": password });
    for wrong in ["", "correct horse"] {
        let refused = ctx.rpc("UndoAccountMove", Some(&yui), undo(wrong)).await;
        assert_eq!(refused.unwrap_err(), "INVALID_CREDENTIALS");
    }
    assert_eq!(ctx.get(&ctx.actor_path(&yui).await).await.body["movedTo"], new.actor("yui"), "it stands");
    ctx.rpc("UndoAccountMove", Some(&yui), undo("correct horse battery")).await.unwrap();
}

#[tokio::test]
async fn what_no_longer_confirms_the_move_takes_it_back() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    follower(&ctx, &yui, &there, "alice").await;
    new.alias("yui", &actor);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    ctx.deliver_all(&yui).await;
    let move_id = ctx.move_id(&yui).await;

    // Its server does not answer just now: asked again later.
    new.busy("yui", true);
    ctx.fed.send_move(yui.id, move_id).await.unwrap();
    assert!(ctx.app.job_waits(SEND, yui.id).await);
    assert!(ctx.pending(&yui).await.is_empty());
    new.busy("yui", false);

    new.unalias("yui");
    ctx.fed.send_move(yui.id, move_id).await.unwrap();
    assert!(!ctx.app.job_waits(CARRY, yui.id).await);
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert!(there.last_of("Update")["object"].get("movedTo").is_none());
    assert!(there.activities().iter().all(|activity| activity["type"] != "Move"));
    let told = ctx.told(&yui, "federation.move_failed").await;
    assert_eq!(told.len(), 1);
    assert_eq!((told[0].1.as_str(), told[0].2), ("/settings/move", true));
    // It costs no waiting.
    new.alias("yui", &actor);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
}

#[tokio::test]
async fn a_move_on_its_way_stops_when_it_no_longer_stands() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &there, "alice").await;
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    ctx.fed.send_move(yui.id, ctx.move_id(&yui).await).await.unwrap();
    // The new account takes its word back before the delivery goes.
    new.unalias("yui");
    tell(&ctx, &new, "yui").await;
    ctx.deliver_all(&yui).await;
    let sent = |kind: &str| there.activities().iter().filter(|activity| activity["type"] == kind).count();
    assert_eq!((sent("Update"), sent("Move")), (1, 0));
}

#[tokio::test]
async fn an_undone_move_is_told_and_the_next_one_waits() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &there, "alice").await;
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    let move_id = ctx.move_id(&yui).await;

    let undone = ctx.rpc("UndoAccountMove", Some(&yui), json!({})).await.unwrap()["settings"].clone();
    assert!(undone.get("movedTo").is_none(), "{undone}");
    assert!(undone["nextMoveAt"].is_string(), "it counts from the last move, undone or not");
    // What says it moved and had not gone yet does not arrive after its end.
    ctx.deliver_all(&yui).await;
    ctx.fed.send_move(yui.id, move_id).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty(), "nor does the Move");
    let updates: Vec<Value> = there.activities().into_iter().filter(|activity| activity["type"] == "Update").collect();
    assert_eq!(updates.len(), 1);
    assert!(updates[0]["object"].get("movedTo").is_none());

    assert_eq!(ctx.moves(&yui, &new.actor("yui")).await.unwrap_err(), "MOVE_TOO_SOON");
    moved_days_ago(&ctx, &yui, 29).await;
    assert_eq!(ctx.moves(&yui, &new.actor("yui")).await.unwrap_err(), "MOVE_TOO_SOON");
    moved_days_ago(&ctx, &yui, 31).await;
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    // Undone, it publishes and is followed as before.
    ctx.rpc("UndoAccountMove", Some(&yui), json!({})).await.unwrap();
    ctx.deliver_all(&yui).await;
    assert_eq!(published(&ctx, &yui).await.1, ["create"]);
    follower(&ctx, &yui, &there, "carol").await;
    // Again: nothing to undo is no error.
    ctx.rpc("UndoAccountMove", Some(&yui), json!({})).await.unwrap();
}

/// An account that moved to `new`, `alice` of `there` its only follower; its `Update` and its `Move` are delivered, and
/// she went along: nothing of the account points to her server any more.
async fn moved_with_everyone(ctx: &Ctx, there: &Remote, new: &Remote) -> TestUser {
    let yui = ctx.federating("yui").await;
    follower(ctx, &yui, there, "alice").await;
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    ctx.deliver_all(&yui).await;
    ctx.work_through(&yui).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["move"]);
    leaves(ctx, &yui, there).await;
    yui
}

/// `alice` of `there` follows `user` no more.
async fn leaves(ctx: &Ctx, user: &TestUser, there: &Remote) {
    let undo = there.activity("alice", "Undo", &there.follow("alice", &ctx.actor_url(user).await));
    assert_eq!(ctx.send(there.signed("alice", "/ap/inbox", &undo)).await.status, 202);
    assert_eq!(ctx.follower_count(user).await, 0);
}

/// Where the last `Update` that `remote` got says the account lives; `None`: here.
fn said_to_live(remote: &Remote) -> Option<String> {
    remote.last_of("Update")["object"]["movedTo"].as_str().map(str::to_owned)
}

async fn undo(ctx: &Ctx, user: &TestUser) {
    ctx.rpc("UndoAccountMove", Some(user), json!({})).await.unwrap();
}

async fn federates(ctx: &Ctx, user: &TestUser, enabled: bool) {
    ctx.rpc("UpdateFederationSettings", Some(user), json!({ "enabled": enabled })).await.unwrap();
}

/// Mastodon ends the follow of whoever goes along, and shows the profile as moved until it hears otherwise.
#[tokio::test]
async fn a_server_whose_followers_went_along_hears_that_the_move_is_undone() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = moved_with_everyone(&ctx, &there, &new).await;
    assert_eq!(said_to_live(&there), Some(new.actor("yui")));
    undo(&ctx, &yui).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"], "queued with the undo itself");
    assert_eq!(said_to_live(&there), None);
    // Nothing is left for the profile's own job or the hourly pass to say.
    ctx.fed.announce_profile(yui.id).await.unwrap();
    ctx.fed.sync_standing(yui.id).await.unwrap();
    undo(&ctx, &yui).await;
    assert!(ctx.pending(&yui).await.is_empty());
}

#[tokio::test]
async fn a_server_without_followers_hears_of_a_move_and_that_it_was_taken_back() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &there, "alice").await;
    leaves(&ctx, &yui, &there).await;
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert_eq!(said_to_live(&there), Some(new.actor("yui")));
    new.unalias("yui");
    ctx.fed.send_move(yui.id, ctx.move_id(&yui).await).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"], "queued with the taking back itself");
    assert_eq!(said_to_live(&there), None);
}

/// What the account's name and picture are is for its followers' servers alone.
#[tokio::test]
async fn an_ordinary_change_is_not_told_where_nobody_follows() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = moved_with_everyone(&ctx, &there, &new).await;
    undo(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    sqlx::query("UPDATE users SET display_name = 'ゆい' WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.fed.announce_profile(yui.id).await.unwrap();
    assert!(ctx.pending(&yui).await.is_empty());
}

#[tokio::test]
async fn who_is_not_told_that_a_move_ended_and_where_who_is() {
    let ctx = start().await;
    let (gone, suspended, moved, new) =
        (Remote::start().await, Remote::start().await, Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    // One takes the farewell, before the account federates again and moves.
    follower(&ctx, &yui, &gone, "alice").await;
    federates(&ctx, &yui, false).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
    federates(&ctx, &yui, true).await;
    for remote in [&suspended, &moved] {
        follower(&ctx, &yui, remote, "alice").await;
    }
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    ctx.deliver_all(&yui).await;
    // One has another inbox now, and one is suspended here.
    moved.shares("alice", "/sites/new/inbox");
    tell(&ctx, &moved, "alice").await;
    sqlx::query(
        "INSERT INTO federation_instances (host, policy) VALUES ($1, 'suspend')
         ON CONFLICT (host) DO UPDATE SET policy = 'suspend'",
    )
    .bind(suspended.host())
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let before = suspended.received().len();
    undo(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    assert!(gone.activities().iter().all(|activity| activity["type"] != "Update"));
    assert_eq!(suspended.received().len(), before);
    let told = moved.received().into_iter().rfind(|got| got.path == "/sites/new/inbox").expect("told where it is now");
    assert!(told.activity()["type"] == "Update" && told.activity()["object"].get("movedTo").is_none());
}

/// Whichever of the two came first, one `Update` says both, signed with the key the server knows, and the one before
/// it does not arrive.
#[tokio::test]
async fn an_undone_move_and_a_replaced_key_are_told_in_one() {
    let ctx = start().await;
    for key_first in [true, false] {
        let (there, new) = (Remote::start().await, Remote::start().await);
        let yui = moved_with_everyone(&ctx, &there, &new).await;
        let key = async || {
            let document = ctx.get(&ctx.actor_path(&yui).await).await.body;
            document["publicKey"]["publicKeyPem"].as_str().unwrap().to_owned()
        };
        let old = key().await;
        let replace = async || drop(ctx.rpc("RotateFederationKey", Some(&yui), json!({})).await.unwrap());
        if key_first {
            replace().await;
            undo(&ctx, &yui).await;
        } else {
            undo(&ctx, &yui).await;
            replace().await;
        }
        let before = there.received().len();
        ctx.deliver_all(&yui).await;
        let told = there.received().split_off(before);
        assert_eq!(told.len(), 1, "key first: {key_first}");
        assert!(told[0].signed_by(&old));
        let object = &told[0].activity()["object"];
        assert!(object.get("movedTo").is_none());
        assert_eq!(object["publicKey"]["publicKeyPem"], key().await);
    }
}

/// The hourly pass runs all along. The server was not told of the key yet: what is owed there changes hands with the
/// move and with its end, and at no moment is nothing owed.
#[tokio::test]
async fn the_hourly_pass_beside_the_end_of_a_move_lets_go_of_no_server() {
    let ctx = start().await;
    for taken_back in [false, true] {
        let (there, new) = (Remote::start().await, Remote::start().await);
        let yui = ctx.federating("yui").await;
        follower(&ctx, &yui, &there, "alice").await;
        leaves(&ctx, &yui, &there).await;
        new.alias("yui", &ctx.actor_url(&yui).await);
        ctx.rpc("RotateFederationKey", Some(&yui), json!({})).await.unwrap();
        ctx.moves(&yui, &new.actor("yui")).await.unwrap();
        // The server is away: what told of the key alone is not sent any more, and of the move it hears nothing.
        there.away(true);
        ctx.deliver_all(&yui).await;
        there.away(false);
        let said_moved = ctx.pending(&yui).await;
        assert_eq!(said_moved.len(), 1);
        if taken_back {
            new.unalias("yui");
            ctx.fed.send_move(yui.id, ctx.move_id(&yui).await).await.unwrap();
        } else {
            undo(&ctx, &yui).await;
        }
        ctx.time_passes(&yui).await;
        let outcome = ctx.fed.deliver(said_moved[0].0).await.unwrap();
        assert_eq!(outcome, Some(Outcome::Cancelled("the account moved or came back")));
        ctx.purge().await;
        let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_former_keys WHERE user_id = $1")
            .bind(yui.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
        assert_eq!(kept, 1, "taken back: {taken_back}");
        assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
        assert_eq!(said_to_live(&there), None);
    }
}

/// Undone while the account is off, or off and on again before the servers heard of the undoing: whoever did not take
/// the farewell has the account still, as one that moved.
#[tokio::test]
async fn who_turns_it_on_again_says_that_the_move_ended() {
    let ctx = start().await;
    for undone_while_off in [true, false] {
        let (there, new) = (Remote::start().await, Remote::start().await);
        let yui = moved_with_everyone(&ctx, &there, &new).await;
        if undone_while_off {
            federates(&ctx, &yui, false).await;
            undo(&ctx, &yui).await;
        } else {
            undo(&ctx, &yui).await;
            federates(&ctx, &yui, false).await;
        }
        federates(&ctx, &yui, true).await;
        assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
        assert_eq!(said_to_live(&there), None);
        federates(&ctx, &yui, true).await;
        assert!(ctx.pending(&yui).await.is_empty(), "it was on already");
    }
}

/// Turned on again, the account tells how it reads now; what it said before it was turned off is a change after that.
#[tokio::test]
async fn a_name_from_before_it_was_turned_off_is_told_when_it_comes_back() {
    let ctx = start().await;
    let there = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &there, "alice").await;
    let named = async |name: &str| {
        sqlx::query("UPDATE users SET display_name = $2 WHERE id = $1")
            .bind(yui.id)
            .bind(name)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    };
    named("ゆい").await;
    ctx.fed.announce_profile(yui.id).await.unwrap();
    ctx.deliver_all(&yui).await;
    federates(&ctx, &yui, false).await;
    named("ゆいゆい").await;
    federates(&ctx, &yui, true).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert_eq!(there.last_of("Update")["object"]["name"], "ゆいゆい");
    follower(&ctx, &yui, &there, "alice").await;
    named("ゆい").await;
    ctx.fed.announce_profile(yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert_eq!(there.last_of("Update")["object"]["name"], "ゆい");
}

/// A move that ended while nobody could be told (the account was suspended and is not any more, this server did not
/// federate, or it ended before what servers were told was written down) is told by the hourly pass, once.
#[tokio::test]
async fn the_hourly_pass_tells_of_a_move_that_ended_untold() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = moved_with_everyone(&ctx, &there, &new).await;
    sqlx::query("UPDATE account_moves SET undone_at = now() WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    for _ in 0..2 {
        ctx.fed.sync_standing(yui.id).await.unwrap();
    }
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert_eq!(said_to_live(&there), None);
}

#[tokio::test]
async fn of_two_moves_at_once_one_wins() {
    let ctx = start().await;
    let new = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let actor = ctx.actor_url(&yui).await;
    new.alias("one", &actor);
    new.alias("two", &actor);
    let (one, two) = (new.actor("one"), new.actor("two"));
    let (first, second) = tokio::join!(ctx.moves(&yui, &one), ctx.moves(&yui, &two));
    let (won, lost) = if first.is_ok() { (first, second) } else { (second, first) };
    assert_eq!(lost.unwrap_err(), "MOVE_TOO_SOON");
    let to = won.unwrap()["settings"]["movedTo"]["actorUrl"].clone();
    assert_eq!(ctx.get(&ctx.actor_path(&yui).await).await.body["movedTo"], to, "all of one move, nothing of the other");
}

#[tokio::test]
async fn an_account_that_moved_is_not_followed_anew_and_posts_nothing_for_everyone() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    let ren = ctx.member("ren").await;
    let mio = ctx.member("mio").await;
    follower(&ctx, &yui, &there, "alice").await;
    let before = published(&ctx, &yui).await.0;
    let quiet = ctx.post(&yui, "ともだちへ", "VISIBILITY_FRIENDS").await;
    // Someone asks to follow before it moves.
    ctx.follows("UpdateFollowSettings", &yui, json!({ "settings": { "locked": true } })).await.unwrap();
    let asked = ctx.follows("Follow", &mio, json!({ "userId": yui.id })).await.unwrap();
    let request = asked["request"]["id"].clone();
    assert!(request.is_string(), "{asked}");
    ctx.follows("UpdateFollowSettings", &yui, json!({ "settings": { "locked": false } })).await.unwrap();
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    ctx.deliver_all(&yui).await;

    // Elsewhere: refused, but who follows already still does.
    let follow = there.follow("carol", &ctx.actor_url(&yui).await);
    ctx.send(there.signed("carol", "/ap/inbox", &follow)).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["reject"]);
    follower(&ctx, &yui, &there, "alice").await;
    assert_eq!(ctx.follower_count(&yui).await, 1);
    // Here.
    assert_eq!(ctx.follows("Follow", &ren, json!({ "userId": yui.id })).await.unwrap_err(), "ACCOUNT_MOVED");
    let approve = json!({ "requestId": request, "approve": true });
    assert_eq!(ctx.follows("RespondFollowRequest", &yui, approve).await.unwrap_err(), "ACCOUNT_MOVED");

    let post = async |visibility: &str| {
        let note = json!({ "text": "やあ", "visibility": visibility });
        ctx.try_call("tokuly.notes.v1.NoteService/CreateNote", &yui, note).await.map(drop)
    };
    assert_eq!(post("VISIBILITY_PUBLIC").await.unwrap_err(), "ACCOUNT_MOVED");
    post("VISIBILITY_FRIENDS").await.unwrap();
    let widen = json!({ "noteId": quiet, "visibility": "VISIBILITY_PUBLIC" });
    let widened = ctx.try_call("tokuly.notes.v1.NoteService/SetNoteVisibility", &yui, widen).await;
    assert_eq!(widened.unwrap_err(), "ACCOUNT_MOVED");
    // What was sent before is still kept right.
    assert_eq!(edited(&ctx, &yui, before).await, ["update"]);
    assert_eq!(deleted(&ctx, &yui, before).await, ["delete"]);
    // Nor does it follow anyone elsewhere: they would drop it.
    let elsewhere = json!({ "actorUrl": there.actor("bob") });
    assert_eq!(ctx.rpc("FollowRemoteAccount", Some(&yui), elsewhere).await.unwrap_err(), "ACCOUNT_MOVED");
}

#[tokio::test]
async fn a_note_that_was_on_its_way_when_the_account_moved_stops() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &there, "alice").await;
    let before = ctx.post(&yui, "まえ", "VISIBILITY_PUBLIC").await;
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    ctx.deliver_all(&yui).await;
    ctx.fed.note_posted(before, yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["create"], "one from before still goes");
    // As if both had been asked at once.
    ctx.rpc("UndoAccountMove", Some(&yui), json!({})).await.unwrap();
    ctx.deliver_all(&yui).await;
    let after = ctx.post(&yui, "あと", "VISIBILITY_PUBLIC").await;
    sqlx::query("UPDATE account_moves SET undone_at = NULL WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.fed.note_posted(after, yui.id).await.unwrap();
    assert!(ctx.deliver_all(&yui).await.is_empty());
}

#[tokio::test]
async fn followers_here_go_along_to_an_account_elsewhere() {
    let ctx = start().await;
    let new = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let ren = ctx.federating("ren").await;
    let mio = ctx.member("mio").await; // does not federate
    let sora = ctx.federating("sora").await; // blocked the new account
    let aoi = ctx.federating("aoi").await; // blocked the old one
    for user in [&ren, &mio, &sora] {
        ctx.follow_here(user, &yui).await;
    }
    ctx.block(&aoi, &yui).await;
    ctx.rpc("BlockRemoteAccount", Some(&sora), json!({ "actorUrl": new.actor("yui") })).await.unwrap();
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    ctx.work_through(&yui).await;

    assert_eq!(ctx.deliver_all(&ren).await, ["follow"], "once");
    assert_eq!(new.last_of("Follow")["object"], new.actor("yui"));
    let went = [&ren, &mio, &sora].map(|user| ctx.is_following(user, &yui));
    assert_eq!(futures::future::join_all(went).await, [false, true, true], "the others' follows stay");
    let address = format!("@yui@{}", new.host());
    let path = format!("/fediverse/{address}");
    let kind = "note.remote_moved";
    assert_eq!(ctx.told(&ren, kind).await, [(format!("Your follow went along to {address}"), path.clone(), false)]);
    let body = format!("Your follow could not go along. The new account is {address}");
    assert_eq!(ctx.told(&mio, kind).await, [(body, path, true)]);
    let (body, path, _) = ctx.told(&sora, kind).await.remove(0);
    assert!(!body.contains(&address) && path == format!("/u/{}", yui.handle), "nobody is led to whom they blocked");
    let found = ctx.rpc("LookUpRemoteAccount", Some(&aoi), json!({ "address": new.actor("yui") })).await.unwrap();
    assert_eq!(found["account"]["blocked"], true, "a block goes along");
}

#[tokio::test]
async fn followers_here_go_along_to_an_account_here() {
    let ctx = start().await;
    let there = Remote::start().await;
    let old = ctx.federating("old").await;
    let new = ctx.federating("new").await;
    let ren = ctx.member("ren").await; // follows both ways of federation nothing
    let mio = ctx.member("mio").await; // blocked by the new account
    let aoi = ctx.member("aoi").await; // blocked the old one
    follower(&ctx, &old, &there, "alice").await;
    for user in [&ren, &mio, &new] {
        ctx.follow_here(user, &old).await;
    }
    ctx.block(&new, &mio).await;
    ctx.block(&aoi, &old).await;
    ctx.follows("UpdateFollowSettings", &new, json!({ "settings": { "locked": true } })).await.unwrap();
    let address = format!("@{}@localhost:8080", new.handle);
    assert_eq!(ctx.moves(&old, &address).await.unwrap_err(), "MOVE_TARGET_NOT_LINKED");
    let page = format!("{HERE}/u/{}", old.handle);
    ctx.rpc("AddAccountAlias", Some(&new), json!({ "account": page })).await.unwrap();
    let document = ctx.get(&ctx.actor_path(&new).await).await.body;
    assert_eq!(document["alsoKnownAs"], json!([ctx.actor_url(&old).await]));

    let moved = ctx.moves(&old, &address).await.unwrap();
    assert_eq!(moved["settings"]["movedTo"]["handle"], new.handle);
    ctx.work_through(&old).await;
    assert_eq!(ctx.deliver_all(&old).await, ["update_actor", "move"]);
    assert_eq!(there.last_of("Move")["target"], ctx.actor_url(&new).await);

    assert!(ctx.has_requested(&ren, &new).await, "a locked account is asked");
    assert!(!ctx.is_following(&ren, &old).await);
    assert!(ctx.is_following(&mio, &old).await && !ctx.has_requested(&mio, &new).await, "a block stands");
    assert!(!ctx.is_following(&new, &old).await, "nobody follows themselves");
    let blocked: bool =
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM user_blocks WHERE blocker_id = $1 AND blocked_id = $2)")
            .bind(aoi.id)
            .bind(new.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert!(blocked, "who blocked the old account has blocked the new one");
    // An account that moved is moved to by nobody.
    let third = ctx.federating("third").await;
    ctx.rpc("AddAccountAlias", Some(&old), json!({ "account": ctx.actor_url(&third).await })).await.unwrap();
    assert_eq!(ctx.moves(&third, &ctx.actor_url(&old).await).await.unwrap_err(), "MOVE_TARGET_MOVED");
}

#[tokio::test]
async fn many_followers_go_along_a_page_at_a_time() {
    let ctx = start().await;
    let old = ctx.federating("old").await;
    let new = ctx.federating("new").await;
    sqlx::query(
        "WITH made AS (
             INSERT INTO users (id, handle, display_name, birthdate)
             SELECT gen_random_uuid(), 'f' || substr(md5(n || $1::text), 1, 12), 'f', '2000-01-01' FROM generate_series(1, 130) n
             RETURNING id)
         INSERT INTO follows (follower_id, followee_id) SELECT id, $1 FROM made",
    )
    .bind(old.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.rpc("AddAccountAlias", Some(&new), json!({ "account": ctx.actor_url(&old).await })).await.unwrap();
    ctx.moves(&old, &ctx.actor_url(&new).await).await.unwrap();
    let move_id = ctx.move_id(&old).await;
    let count = async |user: &TestUser| -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM follows WHERE followee_id = $1")
            .bind(user.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap()
    };
    ctx.fed.carry_followers(old.id, move_id).await.unwrap();
    assert_eq!((count(&old).await, count(&new).await), (30, 100));
    ctx.fed.carry_followers(old.id, move_id).await.unwrap();
    assert_eq!((count(&old).await, count(&new).await), (0, 130));
}

#[tokio::test]
async fn who_follows_an_account_elsewhere_goes_along_to_one_here() {
    let ctx = start().await;
    let old = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let ren = ctx.federating("ren").await;
    let mio = ctx.federating("mio").await;
    ctx.follow_accepted(&ren, &old, "bob").await;
    ctx.rpc("BlockRemoteAccount", Some(&mio), json!({ "actorUrl": old.actor("bob") })).await.unwrap();
    let new = ctx.actor_url(&yui).await;
    old.succeed("bob", "movedTo", &new);
    let moving = || {
        let mut moving = old.activity("bob", "Move", &json!(old.actor("bob")));
        moving["target"] = json!(new);
        moving
    };
    let job = JobKind::worker("federation.follow_move");
    ctx.send(old.signed("bob", "/ap/inbox", &moving())).await;
    assert!(!ctx.app.job_waits(job, old.actor("bob")).await, "yui does not say that they are bob");

    let address = format!("@bob@{}", old.host());
    ctx.rpc("AddAccountAlias", Some(&yui), json!({ "account": address })).await.unwrap();
    tell(&ctx, &old, "bob").await;
    let found = ctx.rpc("LookUpRemoteAccount", Some(&ren), json!({ "address": address })).await.unwrap();
    assert_eq!(found["account"]["movedTo"]["handle"], yui.handle);
    assert_eq!(ctx.send(old.signed("bob", "/ap/inbox", &moving())).await.status, 202);
    assert!(ctx.app.job_waits(job, old.actor("bob")).await);
    for _ in 0..2 {
        ctx.fed.follow_move(&old.actor("bob"), &new).await.unwrap();
    }
    assert!(ctx.is_following(&ren, &yui).await);
    assert_eq!(ctx.deliver_all(&ren).await, ["undo_follow"]);
    let told = ctx.told(&ren, "note.remote_moved").await;
    assert_eq!(told.len(), 1);
    assert_eq!((told[0].1.as_str(), told[0].2), (format!("/u/{}", yui.handle).as_str(), false));
    assert_eq!(ctx.follows("Follow", &mio, json!({ "userId": yui.id })).await.unwrap_err(), "USER_BLOCKED");
}

#[tokio::test]
async fn other_accounts_are_named_and_unnamed() {
    let ctx = start_with(tokuly_federation::FederationConfig { max_aliases: 2, ..config() }).await;
    let old = Remote::start().await;
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &old, "alice").await;
    let add = async |account: &str| ctx.rpc("AddAccountAlias", Some(&yui), json!({ "account": account })).await;
    assert_eq!(add(&ctx.actor_url(&yui).await).await.unwrap_err(), "ALIAS_IS_SELF");
    assert_eq!(add("bob").await.unwrap_err(), "INVALID_ADDRESS");
    old.leave("gone");
    assert_eq!(add(&old.actor("gone")).await.unwrap_err(), "REMOTE_ACCOUNT_NOT_FOUND");
    let added = add(&format!("bob@{}", old.host())).await.unwrap()["settings"].clone();
    let bob = json!({ "actorUrl": old.actor("bob"), "address": format!("@bob@{}", old.host()) });
    assert_eq!((&added["aliases"], &added["maxAliases"]), (&json!([bob]), &json!(2)));
    // The followers' servers are told at once.
    ctx.fed.announce_profile(yui.id).await.unwrap();
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    assert_eq!(old.last_of("Update")["object"]["alsoKnownAs"], json!([old.actor("bob")]));

    add(&old.actor("bob")).await.unwrap(); // again
    add(&old.actor("carol")).await.unwrap();
    assert_eq!(add(&old.actor("dave")).await.unwrap_err(), "ALIAS_LIMIT_REACHED");
    let remove = json!({ "actorUrl": old.actor("bob") });
    let left = ctx.rpc("RemoveAccountAlias", Some(&yui), remove).await.unwrap()["settings"].clone();
    assert_eq!(left["aliases"].as_array().unwrap().len(), 1);
    // Off, it names nobody new, but still takes back.
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    assert_eq!(add(&old.actor("dave")).await.unwrap_err(), "FEDERATION_OFF");
    let remove = json!({ "actorUrl": old.actor("carol") });
    let left = ctx.rpc("RemoveAccountAlias", Some(&yui), remove).await.unwrap()["settings"].clone();
    assert!(left.get("aliases").is_none() && left.get("enabled").is_none(), "{left}");
}

#[tokio::test]
async fn an_account_here_is_named_in_either_spelling_of_a_japanese_server_name() {
    let ctx = start_at("https://xn--y8j6b9ett.xn--w8j2f.com", config()).await;
    let (yui, mio) = (ctx.federating("yui").await, ctx.federating("mio").await);
    let actor = ctx.actor_path(&mio).await;
    for host in ["とくりー.ゆき.com", "xn--y8j6b9ett.xn--w8j2f.com"] {
        let page = format!("https://{host}/u/{}", mio.handle);
        for account in [format!("@{}@{host}", mio.handle), page, format!("https://{host}{actor}")] {
            let request = json!({ "account": account });
            let added = ctx.rpc("AddAccountAlias", Some(&yui), request.clone()).await.expect(&account);
            let aliases = added["settings"]["aliases"].as_array().unwrap();
            assert_eq!(aliases.len(), 1, "{account} is the same account: {aliases:?}");
            assert_eq!(aliases[0]["actorUrl"], format!("https://xn--y8j6b9ett.xn--w8j2f.com{actor}"));
            assert_eq!(ctx.rpc("AddAccountAlias", Some(&mio), request).await.unwrap_err(), "ALIAS_IS_SELF");
        }
    }
}

#[tokio::test]
async fn an_account_here_is_moved_from_and_to_under_either_spelling_of_a_japanese_server_name() {
    let origin = "https://xn--y8j6b9ett.xn--w8j2f.com";
    let ctx = start_at(origin, config()).await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let (yui, ren) = (ctx.federating("yui").await, ctx.federating("ren").await);
    let path = ctx.actor_path(&yui).await;
    let spelled = format!("https://とくりー.ゆき.com{path}");
    // Away: the new account names this one as a person writes it.
    new.alias("yui", &spelled);
    ctx.rpc("CheckMoveTarget", Some(&yui), json!({ "account": new.actor("yui") })).await.unwrap();
    // Here: the old account's server writes the target so.
    let bob = json!({ "actorUrl": old.actor("bob") });
    ctx.rpc("FollowRemoteAccount", Some(&ren), bob).await.unwrap();
    ctx.rpc("AddAccountAlias", Some(&yui), json!({ "account": old.actor("bob") })).await.unwrap();
    old.succeed("bob", "movedTo", &spelled);
    let mut moving = old.activity("bob", "Move", &json!(old.actor("bob")));
    moving["target"] = json!(spelled);
    let sent = ctx.send(old.signed_to(origin, "bob", "/ap/inbox", &moving, chrono::Utc::now())).await;
    assert_eq!(sent.status, 202);
    assert!(ctx.app.job_waits(JobKind::worker("federation.follow_move"), old.actor("bob")).await);
    ctx.fed.follow_move(&old.actor("bob"), &format!("{origin}{path}")).await.unwrap();
    assert!(ctx.is_following(&ren, &yui).await);
}

#[tokio::test]
async fn who_moved_themselves_goes_along_to_nobody_elsewhere() {
    let ctx = start().await;
    let (old, new) = (Remote::start().await, Remote::start().await);
    let ren = ctx.federating("ren").await;
    ctx.follow_accepted(&ren, &old, "bob").await;
    new.alias("ren", &ctx.actor_url(&ren).await);
    ctx.moves(&ren, &new.actor("ren")).await.unwrap();
    ctx.deliver_all(&ren).await;
    old.succeed("bob", "movedTo", &new.actor("bob"));
    new.alias("bob", &old.actor("bob"));
    tell(&ctx, &old, "bob").await;
    ctx.fed.follow_move(&old.actor("bob"), &new.actor("bob")).await.unwrap();
    assert!(ctx.pending(&ren).await.is_empty(), "nothing is asked that the other server would drop");
    let told = ctx.told(&ren, "note.remote_moved").await;
    assert!(told.len() == 1 && told[0].0.starts_with("Your follow could not go along"), "{told:?}");
}

#[tokio::test]
async fn a_new_account_here_is_shown_under_the_handle_it_has_now() {
    let ctx = start().await;
    let (old, new) = (ctx.federating("old").await, ctx.federating("new").await);
    ctx.rpc("AddAccountAlias", Some(&new), json!({ "account": ctx.actor_url(&old).await })).await.unwrap();
    ctx.moves(&old, &ctx.actor_url(&new).await).await.unwrap();
    let renamed = format!("n{}", &new.id.simple().to_string()[20..]);
    sqlx::query("UPDATE users SET handle = $2 WHERE id = $1")
        .bind(new.id)
        .bind(&renamed)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let settings = ctx.rpc("GetMoveSettings", Some(&old), json!({})).await.unwrap()["settings"].clone();
    assert_eq!(settings["movedTo"]["handle"], renamed);
    assert_eq!(settings["movedTo"]["address"], format!("@{renamed}@localhost:8080"));
}

/// A locked account that moved is not asked any more, and nobody who asked before is let in, by its owner or an unlock.
#[tokio::test]
async fn a_locked_account_that_moved_takes_no_requests_from_elsewhere() {
    let ctx = start().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    ctx.follows("UpdateFollowSettings", &yui, json!({ "settings": { "locked": true } })).await.unwrap();
    let actor = ctx.actor_url(&yui).await;
    let ask = async |name: &str| ctx.send(there.signed(name, "/ap/inbox", &there.follow(name, &actor))).await;
    let waiting = async || {
        let list = ctx.rpc("ListRemoteFollowRequests", Some(&yui), json!({})).await.unwrap();
        list["requests"].as_array().cloned().unwrap_or_default()
    };
    ask("alice").await;
    let request = waiting().await.remove(0);
    new.alias("yui", &actor);
    ctx.moves(&yui, &new.actor("yui")).await.unwrap();
    ctx.deliver_all(&yui).await;

    ask("carol").await;
    assert_eq!((waiting().await.len(), ctx.deliver_all(&yui).await), (1, vec!["reject".to_owned()]));
    let answer = |approve: bool| json!({ "requestId": request["id"], "approve": approve });
    let approved = ctx.rpc("RespondRemoteFollowRequest", Some(&yui), answer(true)).await;
    assert_eq!(approved.unwrap_err(), "ACCOUNT_MOVED");
    ctx.follows("UpdateFollowSettings", &yui, json!({ "settings": { "locked": false } })).await.unwrap();
    ctx.fed.approve_waiting(yui.id).await.unwrap();
    assert_eq!((waiting().await.len(), ctx.follower_count(&yui).await), (1, 0));
    ctx.rpc("RespondRemoteFollowRequest", Some(&yui), answer(false)).await.unwrap();
    assert_eq!((waiting().await.len(), ctx.deliver_all(&yui).await), (0, vec!["reject".to_owned()]));
}

/// An account elsewhere moves to a locked one here: its followers, here and on other servers, ask.
#[tokio::test]
async fn followers_who_go_along_to_a_locked_account_ask_it() {
    let ctx = start().await;
    let (old, third) = (Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    let ren = ctx.federating("ren").await;
    ctx.follows("UpdateFollowSettings", &yui, json!({ "settings": { "locked": true } })).await.unwrap();
    ctx.follow_accepted(&ren, &old, "bob").await;
    let new = ctx.actor_url(&yui).await;
    old.succeed("bob", "movedTo", &new);
    let address = format!("@bob@{}", old.host());
    ctx.rpc("AddAccountAlias", Some(&yui), json!({ "account": address })).await.unwrap();
    tell(&ctx, &old, "bob").await;
    for _ in 0..2 {
        ctx.fed.follow_move(&old.actor("bob"), &new).await.unwrap();
    }
    assert!(ctx.has_requested(&ren, &yui).await && !ctx.is_following(&ren, &yui).await);
    // The server of a follower elsewhere sends a Follow for them.
    ctx.send(third.signed("carol", "/ap/inbox", &third.follow("carol", &new))).await;
    let list = ctx.rpc("ListRemoteFollowRequests", Some(&yui), json!({})).await.unwrap();
    assert_eq!((list["total"].as_i64(), ctx.follower_count(&yui).await), (Some(1), 0));
}
