//! A locked account chooses its followers, those on other servers too.
use serde_json::{Value, json};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

impl Ctx {
    async fn set_locked(&self, user: &TestUser, locked: bool) {
        let _: Value = self
            .app
            .call(
                "tokuly.social.v1.FollowService/UpdateFollowSettings",
                Some(user),
                &json!({ "settings": { "locked": locked } }),
            )
            .await
            .unwrap();
    }

    /// A member who federates and locked their account.
    async fn locked(&self, name: &str) -> TestUser {
        let user = self.federating(name).await;
        self.set_locked(&user, true).await;
        user
    }

    /// `name` of `remote` sends `user` a Follow; it.
    async fn asks(&self, remote: &Remote, name: &str, user: &TestUser) -> Value {
        let follow = remote.follow(name, &self.actor_url(user).await);
        assert_eq!(self.send(remote.signed(name, "/ap/inbox", &follow)).await.status, 202);
        follow
    }

    async fn requests(&self, user: &TestUser) -> Vec<Value> {
        let list = self.rpc("ListRemoteFollowRequests", Some(user), json!({})).await.unwrap();
        let requests = list["requests"].as_array().cloned().unwrap_or_default();
        assert_eq!(list["total"].as_u64().unwrap_or(0) as usize, requests.len());
        requests
    }

    async fn respond(&self, user: &TestUser, request: &Value, approve: bool) -> Result<Value, String> {
        self.rpc("RespondRemoteFollowRequest", Some(user), json!({ "requestId": request["id"], "approve": approve }))
            .await
    }

    /// The number of followers elsewhere the owner is shown.
    async fn shown_followers(&self, user: &TestUser) -> i64 {
        let settings = self.rpc("GetFederationSettings", Some(user), json!({})).await.unwrap();
        settings["settings"]["remoteFollowerCount"].as_i64().unwrap_or(0)
    }

    async fn stored_requests(&self, user: &TestUser) -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM federation_follow_requests WHERE user_id = $1")
            .bind(user.id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }
}

fn undo(remote: &Remote, name: &str, object: Value) -> Value {
    remote.activity(name, "Undo", &object)
}

/// From the Follow to the Accept, with a real account here and a server that checks what it gets.
#[tokio::test]
async fn a_locked_account_is_asked_and_only_its_yes_makes_a_follower() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    let follow = ctx.asks(&remote, "alice", &kai).await;
    // Sent again, as a server does that missed the answer: one request, one notification.
    ctx.asks(&remote, "alice", &kai).await;
    assert_eq!((ctx.follower_count(&kai).await, ctx.shown_followers(&kai).await), (0, 0));
    assert!(ctx.pending(&kai).await.is_empty(), "no answer yet");
    assert_eq!(ctx.get(&format!("{}/followers", ctx.actor_path(&kai).await)).await.body["totalItems"], 0);

    let requests = ctx.requests(&kai).await;
    assert_eq!(requests.len(), 1);
    assert_eq!(requests[0]["account"]["address"], format!("@alice@{}", remote.host()));
    assert_eq!(requests[0]["account"]["displayName"], "alice (remote)");
    let told = ctx.inbox(&kai).await;
    assert_eq!(told.iter().filter(|(kind, _)| kind == "social.follow_request").count(), 1, "{told:?}");

    // Nobody else sees or answers it.
    let other = ctx.locked("other").await;
    assert!(ctx.requests(&other).await.is_empty());
    assert_eq!(ctx.respond(&other, &requests[0], true).await.unwrap_err(), "REQUEST_NOT_FOUND");
    assert_eq!(ctx.follower_count(&kai).await, 0);

    // Two devices at once: one answer.
    let (one, two) = tokio::join!(ctx.respond(&kai, &requests[0], true), ctx.respond(&kai, &requests[0], true));
    assert!(one.is_ok() != two.is_ok(), "{one:?} {two:?}");
    assert_eq!((ctx.follower_count(&kai).await, ctx.shown_followers(&kai).await), (1, 1));
    assert!(ctx.requests(&kai).await.is_empty());
    assert_eq!(ctx.deliver_all(&kai).await, ["accept"]);
    let accept = remote.last_of("Accept");
    assert_eq!(accept["actor"], ctx.actor_url(&kai).await);
    assert_ne!(accept["object"]["id"], follow["id"], "the Follow sent last");
    assert_eq!(accept["object"]["actor"], remote.actor("alice"));

    // A follower asks again: it is one.
    ctx.asks(&remote, "alice", &kai).await;
    assert_eq!(ctx.deliver_all(&kai).await, ["accept"]);
    assert!(ctx.requests(&kai).await.is_empty());
}

#[tokio::test]
async fn declining_tells_the_server_and_leaves_nothing() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    let follow = ctx.asks(&remote, "alice", &kai).await;
    let request = ctx.requests(&kai).await.remove(0);
    ctx.respond(&kai, &request, false).await.unwrap();
    assert_eq!((ctx.stored_requests(&kai).await, ctx.follower_count(&kai).await), (0, 0));
    assert_eq!(ctx.deliver_all(&kai).await, ["reject"]);
    assert_eq!(remote.last_of("Reject")["object"]["id"], follow["id"]);
    assert_eq!(ctx.respond(&kai, &request, true).await.unwrap_err(), "REQUEST_NOT_FOUND");
    // It may ask again, but not without end.
    for _ in 0..9 {
        ctx.asks(&remote, "alice", &kai).await;
        let request = ctx.requests(&kai).await.remove(0);
        ctx.respond(&kai, &request, false).await.unwrap();
    }
    ctx.asks(&remote, "alice", &kai).await;
    assert_eq!(ctx.stored_requests(&kai).await, 0);
}

#[tokio::test]
async fn a_request_goes_with_its_undo_a_block_and_the_end_of_the_account() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    // Undo of the Follow, and of its ID alone; an ID from before ends nothing.
    let follow = ctx.asks(&remote, "alice", &kai).await;
    ctx.send(remote.signed("alice", "/ap/inbox", &undo(&remote, "alice", follow.clone()))).await;
    assert_eq!(ctx.stored_requests(&kai).await, 0);
    let again = ctx.asks(&remote, "alice", &kai).await;
    ctx.send(remote.signed("alice", "/ap/inbox", &undo(&remote, "alice", follow["id"].clone()))).await;
    assert_eq!(ctx.stored_requests(&kai).await, 1);
    // Nobody takes back another's.
    ctx.send(remote.signed("mallory", "/ap/inbox", &undo(&remote, "mallory", again["id"].clone()))).await;
    assert_eq!(ctx.stored_requests(&kai).await, 1);
    ctx.send(remote.signed("alice", "/ap/inbox", &undo(&remote, "alice", again["id"].clone()))).await;
    assert_eq!(ctx.stored_requests(&kai).await, 0);
    assert!(ctx.pending(&kai).await.is_empty(), "who takes it back hears nothing");

    // The owner blocks who asks: its server is told, and it cannot ask again.
    ctx.asks(&remote, "bob", &kai).await;
    ctx.rpc("BlockRemoteAccount", Some(&kai), json!({ "actorUrl": remote.actor("bob") })).await.unwrap();
    assert_eq!((ctx.stored_requests(&kai).await, ctx.deliver_all(&kai).await), (0, vec!["reject".to_owned()]));
    ctx.asks(&remote, "bob", &kai).await;
    assert_eq!((ctx.stored_requests(&kai).await, ctx.deliver_all(&kai).await), (0, vec!["reject".to_owned()]));

    // Who asks blocks the owner.
    ctx.asks(&remote, "eve", &kai).await;
    let block = remote.activity("eve", "Block", &json!(ctx.actor_url(&kai).await));
    ctx.send(remote.signed("eve", "/ap/inbox", &block)).await;
    assert_eq!(ctx.stored_requests(&kai).await, 0);

    // It is deleted on its server.
    ctx.asks(&remote, "gone", &kai).await;
    let delete = remote.activity("gone", "Delete", &json!(remote.actor("gone")));
    ctx.send(remote.signed("gone", "/ap/inbox", &delete)).await;
    assert_eq!(ctx.stored_requests(&kai).await, 0);

    // Staff suspend it here, and then its whole server.
    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    ctx.asks(&remote, "dan", &kai).await;
    ctx.asks(&remote, "fay", &kai).await;
    let id: Uuid = ctx.requests(&kai).await[1]["account"]["id"].as_str().unwrap().parse().unwrap();
    let removed = tokuly_core::events::Event {
        id: Uuid::now_v7(),
        topic: "admin.content.removed".into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: json!({ "subject_type": tokuly_proto::common::SubjectType::SUBJECT_TYPE_REMOTE_ACCOUNT as i32, "subject_id": id }),
    };
    ctx.fed.on_moderation_event(&removed).await.unwrap();
    assert_eq!(ctx.stored_requests(&kai).await, 1);
    let policy = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_SUSPEND", "reason": "spam" });
    ctx.admin("SetInstancePolicy", Some(&staff), policy).await.unwrap();
    assert!(ctx.requests(&kai).await.is_empty(), "before the job has run");
    ctx.clear_away(&remote.host()).await;
    assert_eq!(ctx.stored_requests(&kai).await, 0);
}

/// The notification goes with the request, however that ends without the owner's answer; one they answered stays.
#[tokio::test]
async fn a_request_that_ends_unanswered_leaves_the_inbox() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    let told = async || ctx.inbox(&kai).await.iter().filter(|(kind, _)| kind == "social.follow_request").count();
    let follow = ctx.asks(&remote, "alice", &kai).await;
    ctx.asks(&remote, "bob", &kai).await;
    assert_eq!(told().await, 2);
    ctx.send(remote.signed("alice", "/ap/inbox", &undo(&remote, "alice", follow))).await;
    assert_eq!(told().await, 1, "taken back");
    ctx.rpc("BlockRemoteAccount", Some(&kai), json!({ "actorUrl": remote.actor("bob") })).await.unwrap();
    assert_eq!(told().await, 0, "blocked");
    ctx.asks(&remote, "gone", &kai).await;
    assert_eq!(told().await, 1);
    ctx.send(remote.signed("gone", "/ap/inbox", &remote.activity("gone", "Delete", &json!(remote.actor("gone")))))
        .await;
    assert_eq!(told().await, 0, "deleted there");

    for (name, approve) in [("carol", true), ("dan", false)] {
        ctx.asks(&remote, name, &kai).await;
        let request = ctx.requests(&kai).await.remove(0);
        ctx.respond(&kai, &request, approve).await.unwrap();
    }
    assert_eq!(told().await, 2, "answered");
    ctx.asks(&remote, "eve", &kai).await;
    assert_eq!(told().await, 3);
    ctx.rpc("UpdateFederationSettings", Some(&kai), json!({ "enabled": false })).await.unwrap();
    assert_eq!(told().await, 2, "no actor any more");
}

/// Who cannot follow now is neither shown nor counted, and a limited server's account is not let in.
#[tokio::test]
async fn a_request_that_cannot_stand_is_not_approved() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    ctx.asks(&remote, "alice", &kai).await;
    let request = ctx.requests(&kai).await.remove(0);
    for column in ["moved_at", "suspended_there_at"] {
        let set = |to: &str| format!("UPDATE federation_remote_actors SET {column} = {to} WHERE uri = $1");
        sqlx::query(sqlx::AssertSqlSafe(set("now()")))
            .bind(remote.actor("alice"))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        assert!(ctx.requests(&kai).await.is_empty(), "{column}");
        assert_eq!(ctx.respond(&kai, &request, true).await.unwrap_err(), "REQUEST_NOT_FOUND");
        sqlx::query(sqlx::AssertSqlSafe(set("NULL")))
            .bind(remote.actor("alice"))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    let policy = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_LIMIT", "reason": "spam" });
    ctx.admin("SetInstancePolicy", Some(&staff), policy).await.unwrap();
    assert_eq!(ctx.respond(&kai, &request, true).await.unwrap_err(), "REMOTE_SERVER_LIMITED");
    ctx.set_locked(&kai, false).await;
    ctx.fed.approve_waiting(kai.id).await.unwrap();
    assert_eq!((ctx.follower_count(&kai).await, ctx.stored_requests(&kai).await), (0, 1));
    ctx.respond(&kai, &request, false).await.unwrap();
    assert_eq!(ctx.stored_requests(&kai).await, 0);
}

#[tokio::test]
async fn an_unlock_lets_in_who_waits_and_a_lock_stops_it() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.federating("kai").await;
    // Followed before the lock: stays.
    ctx.asks(&remote, "early", &kai).await;
    assert_eq!(ctx.deliver_all(&kai).await, ["accept"]);
    ctx.set_locked(&kai, true).await;
    for name in ["alice", "bob"] {
        ctx.asks(&remote, name, &kai).await;
    }
    ctx.fed.approve_waiting(kai.id).await.unwrap();
    assert_eq!((ctx.follower_count(&kai).await, ctx.requests(&kai).await.len()), (1, 2), "locked: they wait");

    ctx.set_locked(&kai, false).await;
    // Only what the setting lets in.
    let follows_from = async |audience: &str| {
        sqlx::query("UPDATE users SET privacy = jsonb_build_object('followsFrom', $2::text) WHERE id = $1")
            .bind(kai.id)
            .bind(audience)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    };
    follows_from("AUDIENCE_FRIENDS").await;
    ctx.fed.approve_waiting(kai.id).await.unwrap();
    assert_eq!(ctx.follower_count(&kai).await, 1);
    follows_from("AUDIENCE_EVERYONE").await;
    for event in ctx.app.events("social.follow.settings_changed").await {
        ctx.fed.on_profile_event(&event).await.unwrap();
    }
    let queued: i64 = sqlx::query_scalar("SELECT count(*) FROM graphile_worker._private_jobs WHERE key = $1")
        .bind(format!("federation.approve_waiting:{}", kai.id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(queued, 1);
    ctx.fed.approve_waiting(kai.id).await.unwrap();
    ctx.fed.approve_waiting(kai.id).await.unwrap();
    assert_eq!((ctx.shown_followers(&kai).await, ctx.stored_requests(&kai).await), (3, 0));
    assert_eq!(ctx.deliver_all(&kai).await, ["accept", "accept"]);
}

/// The actor says whether its account asks first, and an Update goes out when that changes.
#[tokio::test]
async fn the_actor_says_that_it_approves_its_followers() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.federating("kai").await;
    ctx.asks(&remote, "alice", &kai).await;
    ctx.deliver_all(&kai).await;
    ctx.fed.announce_profile(kai.id).await.unwrap();
    ctx.deliver_all(&kai).await;
    for locked in [true, false] {
        ctx.set_locked(&kai, locked).await;
        assert_eq!(ctx.get(&ctx.actor_path(&kai).await).await.body["manuallyApprovesFollowers"], locked);
        ctx.fed.announce_profile(kai.id).await.unwrap();
        assert_eq!(ctx.deliver_all(&kai).await, ["update_actor"]);
        assert_eq!(remote.last_of("Update")["object"]["manuallyApprovesFollowers"], locked);
    }
}

/// A Follow, a lock, an approval and a block at the same moment leave no follower who was blocked, and none unasked.
#[tokio::test]
async fn an_approval_and_a_block_at_once_leave_no_follow() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    for n in 0..8 {
        let name = format!("r{n}");
        ctx.asks(&remote, &name, &kai).await;
        let request = ctx.requests(&kai).await.remove(0);
        let block = json!({ "actorUrl": remote.actor(&name) });
        let (_, blocked) =
            tokio::join!(ctx.respond(&kai, &request, true), ctx.rpc("BlockRemoteAccount", Some(&kai), block));
        blocked.unwrap();
        assert_eq!((ctx.follower_count(&kai).await, ctx.stored_requests(&kai).await), (0, 0));
    }
}

/// Who waits counts toward the limit of followers.
#[tokio::test]
async fn requests_count_toward_the_limit() {
    let ctx = start_with(tokuly_federation::FederationConfig { max_followers: 2, ..config() }).await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    for name in ["a", "b", "c"] {
        ctx.asks(&remote, name, &kai).await;
    }
    assert_eq!(ctx.requests(&kai).await.len(), 2);
    assert_eq!(ctx.deliver_all(&kai).await, ["reject"]);
}

/// Turning federation off takes the requests along.
#[tokio::test]
async fn nobody_waits_for_an_account_that_left() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    ctx.asks(&remote, "alice", &kai).await;
    ctx.rpc("UpdateFederationSettings", Some(&kai), json!({ "enabled": false })).await.unwrap();
    assert_eq!(ctx.stored_requests(&kai).await, 0);
}

/// Both lists of accounts elsewhere, a page at a time: each account once.
#[tokio::test]
async fn the_lists_come_a_page_at_a_time() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    // Known here in another order than they ask and are followed in: a cursor is the entry's, not the account's.
    let names = ["e", "a", "d", "b", "c"];
    for name in names.iter().rev() {
        ctx.rpc("LookUpRemoteAccount", Some(&kai), json!({ "address": remote.actor(name) })).await.unwrap();
    }
    for name in names {
        ctx.asks(&remote, name, &kai).await;
        ctx.rpc("FollowRemoteAccount", Some(&kai), json!({ "actorUrl": remote.actor(name) })).await.unwrap();
    }
    let want: Vec<String> = names.iter().rev().map(|name| format!("@{name}@{}", remote.host())).collect();
    for (method, field) in [("ListRemoteFollowRequests", "requests"), ("ListRemoteFollowing", "accounts")] {
        let (mut seen, mut cursor) = (Vec::new(), String::new());
        loop {
            let page = json!({ "page": { "limit": 2, "cursor": cursor } });
            let answer = ctx.rpc(method, Some(&kai), page).await.unwrap();
            seen.extend(answer[field].as_array().unwrap().iter().map(|row| {
                let account = if field == "requests" { &row["account"] } else { row };
                account["address"].as_str().unwrap().to_owned()
            }));
            cursor = answer["page"]["nextCursor"].as_str().unwrap_or_default().to_owned();
            if cursor.is_empty() {
                break;
            }
        }
        assert_eq!(seen, want, "{method}");
    }
}

/// A locked account that is suspended for a while is still asked, and answers after.
#[tokio::test]
async fn a_suspended_owner_is_asked_too() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    ctx.set_banned(&kai, true).await;
    ctx.account_event(&kai, "banned").await;
    ctx.asks(&remote, "alice", &kai).await;
    assert_eq!((ctx.stored_requests(&kai).await, ctx.follower_count(&kai).await), (1, 0));
    ctx.set_banned(&kai, false).await;
    ctx.account_event(&kai, "unbanned").await;
    let request = ctx.requests(&kai).await.remove(0);
    ctx.respond(&kai, &request, true).await.unwrap();
    assert_eq!(ctx.follower_count(&kai).await, 1);
}

/// What staff silenced, or the owner hides, waits without a notification.
#[tokio::test]
async fn a_request_from_a_hidden_server_is_not_announced() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    let yui = ctx.locked("yui").await;
    ctx.rpc("HideRemoteServer", Some(&kai), json!({ "host": remote.host() })).await.unwrap();
    ctx.asks(&remote, "alice", &kai).await;
    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    let policy = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_SILENCE", "reason": "spam" });
    ctx.admin("SetInstancePolicy", Some(&staff), policy).await.unwrap();
    ctx.asks(&remote, "alice", &yui).await;
    for user in [&kai, &yui] {
        assert_eq!(ctx.requests(user).await.len(), 1);
        assert!(ctx.inbox(user).await.iter().all(|(kind, _)| kind != "social.follow_request"));
    }
}

/// Two answers that contradict each other, and an answer as the request is taken back: one of the two happens, and the
/// server that asked hears no more than one.
#[tokio::test]
async fn of_two_answers_at_once_one_counts() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    let mut followers = 0;
    for n in 0..8 {
        let name = format!("r{n}");
        ctx.asks(&remote, &name, &kai).await;
        let request = ctx.requests(&kai).await.remove(0);
        let (yes, no) = tokio::join!(ctx.respond(&kai, &request, true), ctx.respond(&kai, &request, false));
        assert!(yes.is_ok() != no.is_ok(), "{yes:?} {no:?}");
        assert_eq!(yes.and(no).unwrap_err(), "REQUEST_NOT_FOUND");
        let now = ctx.follower_count(&kai).await;
        let sent = ctx.deliver_all(&kai).await;
        assert_eq!(sent, [if now > followers { "accept" } else { "reject" }]);
        followers = now;
    }
    assert_eq!(ctx.shown_followers(&kai).await, followers);
    for n in 0..8 {
        let name = format!("u{n}");
        let follow = ctx.asks(&remote, &name, &kai).await;
        let request = ctx.requests(&kai).await.remove(0);
        let taken_back = remote.signed(&name, "/ap/inbox", &undo(&remote, &name, follow));
        let (yes, undone) = tokio::join!(ctx.respond(&kai, &request, true), ctx.send(taken_back));
        assert_eq!(undone.status, 202);
        assert!(yes.is_ok() || yes.unwrap_err() == "REQUEST_NOT_FOUND");
        assert_eq!((ctx.shown_followers(&kai).await, ctx.stored_requests(&kai).await), (followers, 0));
        let _ = ctx.deliver_all(&kai).await;
        assert_eq!(remote.activities().iter().filter(|one| one["object"]["actor"] == remote.actor(&name)).count(), 0);
    }
}

/// Staff suspend the server while an approval is being stored: the new follower goes with the others.
#[tokio::test]
async fn a_suspension_takes_who_is_being_approved() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    ctx.asks(&remote, "alice", &kai).await;
    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    // What an approval writes, not committed yet.
    let mut approval = ctx.app.core.db.begin().await.unwrap();
    sqlx::query(
        "WITH approved AS (DELETE FROM federation_follow_requests WHERE user_id = $1 RETURNING user_id, actor_uri, follow_id)
         INSERT INTO federation_followers (user_id, actor_uri, follow_id) SELECT * FROM approved",
    )
    .bind(kai.id)
    .execute(&mut *approval)
    .await
    .unwrap();
    let policy = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_SUSPEND", "reason": "spam" });
    let (suspended, ()) = tokio::join!(ctx.admin("SetInstancePolicy", Some(&staff), policy), async {
        tokio::time::sleep(std::time::Duration::from_millis(500)).await;
        approval.commit().await.unwrap();
    });
    suspended.unwrap();
    assert_eq!(ctx.shown_followers(&kai).await, 0);
    ctx.clear_away(&remote.host()).await;
    assert_eq!((ctx.follower_count(&kai).await, ctx.stored_requests(&kai).await), (0, 0));
}

/// A Follow that arrives as the account is locked follows before the lock or waits; one that arrives as it is unlocked is
/// let in at once or by the job.
#[tokio::test]
async fn a_follow_beside_a_change_of_the_lock_is_not_lost() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.federating("kai").await;
    for n in 0..6 {
        let lock = n % 2 == 0;
        let follow = remote.follow(&format!("r{n}"), &ctx.actor_url(&kai).await);
        let (answer, ()) =
            tokio::join!(ctx.send(remote.signed(&format!("r{n}"), "/ap/inbox", &follow)), ctx.set_locked(&kai, lock));
        assert_eq!(answer.status, 202);
        if !lock {
            ctx.fed.approve_waiting(kai.id).await.unwrap();
            assert_eq!(ctx.stored_requests(&kai).await, 0);
        }
        assert_eq!(ctx.follower_count(&kai).await + ctx.stored_requests(&kai).await, n + 1);
    }
}

/// Whom a locked account need not answer: its setting, a block from there and a limited server refuse at once.
#[tokio::test]
async fn who_may_not_follow_does_not_ask_either() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let kai = ctx.locked("kai").await;
    let block = remote.activity("eve", "Block", &json!(ctx.actor_url(&kai).await));
    ctx.send(remote.signed("eve", "/ap/inbox", &block)).await;
    ctx.asks(&remote, "eve", &kai).await;
    assert_eq!((ctx.stored_requests(&kai).await, ctx.deliver_all(&kai).await), (0, vec!["reject".to_owned()]));

    let yui = ctx.locked("yui").await;
    sqlx::query("UPDATE users SET privacy = jsonb_build_object('followsFrom', 'AUDIENCE_FRIENDS') WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.asks(&remote, "alice", &yui).await;
    assert_eq!((ctx.stored_requests(&yui).await, ctx.deliver_all(&yui).await), (0, vec!["reject".to_owned()]));

    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    let policy = json!({ "host": remote.host(), "policy": "INSTANCE_POLICY_LIMIT", "reason": "spam" });
    ctx.admin("SetInstancePolicy", Some(&staff), policy).await.unwrap();
    ctx.asks(&remote, "alice", &kai).await;
    assert_eq!((ctx.stored_requests(&kai).await, ctx.deliver_all(&kai).await), (0, vec!["reject".to_owned()]));
    assert!(ctx.inbox(&kai).await.iter().all(|(kind, _)| kind != "social.follow_request"));
}

/// A server with a Japanese name is one server, however staff write it.
#[tokio::test]
async fn a_request_from_a_server_with_a_japanese_name() {
    let ctx = start().await;
    let kai = ctx.locked("kai").await;
    let uri = "https://xn--y8j6b9ett.xn--w8j2f.com/users/bob";
    sqlx::query(
        "WITH bob AS (
             INSERT INTO federation_remote_actors (uri, host, inbox, key_id, public_key_pem, username, fetched_at)
             VALUES ($2, 'xn--y8j6b9ett.xn--w8j2f.com', $2 || '/inbox', $2 || '#key', '', 'bob', now()) RETURNING uri)
         INSERT INTO federation_follow_requests (user_id, actor_uri, follow_id) SELECT $1, uri, uri || '#follow' FROM bob",
    )
    .bind(kai.id)
    .bind(uri)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let request = ctx.requests(&kai).await.remove(0);
    assert_eq!(request["account"]["address"], "@bob@xn--y8j6b9ett.xn--w8j2f.com");
    let staff = ctx.app.user_with_roles("staff", &["moderator"]).await;
    let limit = json!({ "host": "とくりー.ゆき.com", "policy": "INSTANCE_POLICY_LIMIT", "reason": "迷惑な投稿" });
    ctx.admin("SetInstancePolicy", Some(&staff), limit).await.unwrap();
    assert_eq!(ctx.respond(&kai, &request, true).await.unwrap_err(), "REMOTE_SERVER_LIMITED");
}
