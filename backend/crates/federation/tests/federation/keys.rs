//! A replaced key: every server hears of the new one in words it can check, and the replaced one says nothing else.
use std::time::Duration;

use serde_json::json;
use tokuly_federation::delivery::Outcome;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

/// The key in the account's document.
pub async fn key_of(ctx: &Ctx, user: &TestUser) -> String {
    let actor = ctx.get(&ctx.actor_path(user).await).await.body;
    actor["publicKey"]["publicKeyPem"].as_str().unwrap().to_owned()
}

pub async fn replace_key(ctx: &Ctx, user: &TestUser) -> String {
    ctx.rpc("RotateFederationKey", Some(user), json!({})).await.unwrap();
    key_of(ctx, user).await
}

/// An account that `alice` of every one of `remotes` follows, and its key.
async fn followed_from(ctx: &Ctx, remotes: &[&Remote]) -> (TestUser, String) {
    let yui = ctx.federating("yui").await;
    for remote in remotes {
        follower(ctx, &yui, remote, "alice").await;
    }
    let key = key_of(ctx, &yui).await;
    (yui, key)
}

/// How many replaced keys of the account are kept.
pub async fn kept(ctx: &Ctx, user: &TestUser) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM federation_former_keys WHERE user_id = $1")
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// A note goes out; how it went at each server, in the order of the inboxes asked for.
async fn post(ctx: &Ctx, user: &TestUser) -> Vec<Uuid> {
    let before: Vec<Uuid> = ctx.pending(user).await.into_iter().map(|(id, ..)| id).collect();
    let note = ctx.post(user, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, user.id).await.unwrap();
    ctx.pending(user).await.into_iter().map(|(id, ..)| id).filter(|id| !before.contains(id)).collect()
}

async fn deliver(ctx: &Ctx, id: Uuid) -> Outcome {
    ctx.fed.deliver(id).await.unwrap().expect("due")
}

/// The pending deliveries of `kind` to `remote`.
async fn pending_to(ctx: &Ctx, user: &TestUser, remote: &Remote, kind: &str) -> Vec<Uuid> {
    let pending = ctx.pending(user).await.into_iter();
    pending.filter(|(_, is, inbox)| is == kind && inbox.contains(&remote.host())).map(|(id, ..)| id).collect()
}

/// The next attempt at `delivery` is the last there is.
async fn last_attempt(ctx: &Ctx, delivery: Uuid) {
    let last = tokuly_federation::FederationConfig::default().max_attempts - 1;
    sqlx::query("UPDATE federation_deliveries SET attempt_count = $2, retry_at = NULL WHERE id = $1")
        .bind(delivery)
        .bind(last)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

/// The account's servers have not been told for so long.
async fn owed_for(ctx: &Ctx, user: &TestUser, minutes: i32) {
    sqlx::query(
        "UPDATE federation_key_handovers SET owed_since = now() - make_interval(mins => $2) WHERE user_id = $1",
    )
    .bind(user.id)
    .bind(minutes)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
}

fn waits(outcome: &Outcome) -> bool {
    matches!(outcome, Outcome::Waits(_))
}

/// Of what `remote` received, all that `key` signed: the types.
fn signed_with(remote: &Remote, key: &str) -> Vec<String> {
    let received = remote.received();
    let signed = received.iter().filter(|request| request.signed_by(key));
    signed.map(|request| request.activity()["type"].as_str().unwrap().to_owned()).collect()
}

/// Misskey takes everything (202), checks it later with the key it has under that ID, and never asks for another.
#[tokio::test]
async fn the_replaced_key_signs_the_update_and_the_rest_waits_for_it() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, old) = followed_from(&ctx, &[&remote]).await;
    let before = signed_with(&remote, &old);
    let new = replace_key(&ctx, &yui).await;
    let update = ctx.pending(&yui).await[0].0;

    let note = post(&ctx, &yui).await[0];
    assert!(waits(&deliver(&ctx, note).await));
    assert_eq!(remote.received().len(), before.len(), "nothing before the server has the new key");

    assert_eq!(deliver(&ctx, update).await, Outcome::Delivered);
    let told = remote.received().pop().unwrap();
    assert!(told.signed_by(&old));
    assert_eq!(told.activity()["object"]["publicKey"]["publicKeyPem"], new);
    assert_eq!(kept(&ctx, &yui).await, 0, "gone with the last server that needed it");

    // It answered, and is still storing the key.
    let second = post(&ctx, &yui).await[0];
    assert!(waits(&deliver(&ctx, second).await));
    ctx.time_passes(&yui).await;
    for delivery in [note, second] {
        assert_eq!(deliver(&ctx, delivery).await, Outcome::Delivered);
        let sent = remote.received().pop().unwrap();
        assert!(sent.signed_by(&new));
        // It keeps a key by its ID for hours: the new one is not under the old one's.
        assert_eq!(sent.key_id(), told.activity()["object"]["publicKey"]["id"]);
        assert_ne!(sent.key_id(), told.key_id());
    }
    let attempts: Vec<i32> = sqlx::query_scalar("SELECT attempt_count FROM federation_deliveries WHERE id = ANY($1)")
        .bind([note, second])
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(attempts, [1, 1], "waiting is no attempt");
    assert_eq!(signed_with(&remote, &old), [before, vec!["Update".to_owned()]].concat());
}

#[tokio::test]
async fn an_update_that_is_given_up_on_lets_the_rest_go_with_the_new_key() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, old) = followed_from(&ctx, &[&remote]).await;
    let before = signed_with(&remote, &old);
    let new = replace_key(&ctx, &yui).await;
    let update = ctx.pending(&yui).await[0].0;
    let note = post(&ctx, &yui).await[0];
    remote.away(true);
    assert!(matches!(deliver(&ctx, update).await, Outcome::Unclear(_)));
    assert!(waits(&deliver(&ctx, note).await));
    // It looks again after the next attempt at the `Update`.
    let looks_after: bool = sqlx::query_scalar(
        "SELECT n.retry_at > u.retry_at FROM federation_deliveries n, federation_deliveries u WHERE n.id = $1 AND u.id = $2",
    )
    .bind(note)
    .bind(update)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(looks_after);
    assert_eq!(kept(&ctx, &yui).await, 1);

    last_attempt(&ctx, update).await;
    deliver(&ctx, update).await;
    assert_eq!(kept(&ctx, &yui).await, 0);
    remote.away(false);
    ctx.time_passes(&yui).await;
    assert_eq!(deliver(&ctx, note).await, Outcome::Delivered);
    assert!(remote.received().pop().unwrap().signed_by(&new));
    assert_eq!(signed_with(&remote, &old), before);
}

#[tokio::test]
async fn a_server_that_is_away_holds_up_no_other() {
    let ctx = start().await;
    let (there, away) = (Remote::start().await, Remote::start().await);
    let (yui, _) = followed_from(&ctx, &[&there, &away]).await;
    let new = replace_key(&ctx, &yui).await;
    away.away(true);
    ctx.deliver_all(&yui).await;
    ctx.time_passes(&yui).await;
    post(&ctx, &yui).await;
    let to = async |remote| pending_to(&ctx, &yui, remote, "create").await[0];
    assert!(waits(&deliver(&ctx, to(&away).await).await));
    assert_eq!(deliver(&ctx, to(&there).await).await, Outcome::Delivered);
    assert!(there.received().pop().unwrap().signed_by(&new));
    assert_eq!(kept(&ctx, &yui).await, 1);
}

#[tokio::test]
async fn a_server_that_read_the_new_key_itself_gets_it_signed_with_that() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    let new = replace_key(&ctx, &yui).await;
    remote.believe(&new);
    assert_eq!(deliver(&ctx, ctx.pending(&yui).await[0].0).await, Outcome::Delivered);
    assert_eq!(remote.last_of("Update")["object"]["publicKey"]["publicKeyPem"], new);
    assert_eq!(kept(&ctx, &yui).await, 0);
}

#[tokio::test]
async fn a_key_replaced_twice_is_told_with_the_newest_each_server_took() {
    let ctx = start().await;
    let (took_middle, took_none) = (Remote::start().await, Remote::start().await);
    let (yui, first) = followed_from(&ctx, &[&took_middle, &took_none]).await;
    let before = signed_with(&took_none, &first);
    let middle = replace_key(&ctx, &yui).await;
    let update = pending_to(&ctx, &yui, &took_middle, "update_actor").await[0];
    assert_eq!(deliver(&ctx, update).await, Outcome::Delivered);
    let last = replace_key(&ctx, &yui).await;
    assert_eq!(kept(&ctx, &yui).await, 2);

    // The server that took the middle key may still be storing it.
    let update = pending_to(&ctx, &yui, &took_middle, "update_actor").await[0];
    assert!(waits(&deliver(&ctx, update).await));
    ctx.time_passes(&yui).await;
    post(&ctx, &yui).await;
    for (remote, knows) in [(&took_middle, &middle), (&took_none, &first)] {
        let updates = pending_to(&ctx, &yui, remote, "update_actor").await;
        assert_eq!(updates.len(), 1, "the one with the middle key is replaced");
        assert!(waits(&deliver(&ctx, pending_to(&ctx, &yui, remote, "create").await[0]).await));
        assert_eq!(deliver(&ctx, updates[0]).await, Outcome::Delivered);
        let told = remote.received().pop().unwrap();
        assert_eq!(told.activity()["object"]["publicKey"]["publicKeyPem"], last);
        assert!(told.signed_by(knows));
    }
    assert_eq!(kept(&ctx, &yui).await, 0);
    ctx.time_passes(&yui).await;
    ctx.deliver_all(&yui).await;
    for remote in [&took_middle, &took_none] {
        let note = remote.received().pop().unwrap();
        assert!(note.activity()["type"] == "Create" && note.signed_by(&last));
    }
    assert_eq!(signed_with(&took_none, &first), [before, vec!["Update".to_owned()]].concat());
    assert_eq!(signed_with(&took_middle, &middle), ["Update"]);
}

#[tokio::test]
async fn an_update_on_its_way_when_the_key_is_replaced_again_counts() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    let middle = replace_key(&ctx, &yui).await;
    let update = ctx.pending(&yui).await[0].0;
    remote.takes(Duration::from_secs(2));
    let ((), last) = tokio::join!(async { assert_eq!(deliver(&ctx, update).await, Outcome::Delivered) }, async {
        tokio::time::sleep(Duration::from_millis(500)).await;
        let last = replace_key(&ctx, &yui).await;
        let next = ctx.pending(&yui).await.pop().unwrap().0;
        assert_ne!(next, update);
        assert!(waits(&deliver(&ctx, next).await), "which key the server has is not known yet");
        last
    },);
    remote.takes(Duration::ZERO);
    ctx.time_passes(&yui).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    let told = remote.received().pop().unwrap();
    assert!(told.signed_by(&middle));
    assert_eq!(told.activity()["object"]["publicKey"]["publicKeyPem"], last);
    assert_eq!(kept(&ctx, &yui).await, 0);
}

#[tokio::test]
async fn a_server_that_waits_for_the_answer_to_a_follow_is_told() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let lock = json!({ "settings": { "locked": true } });
    let _: serde_json::Value =
        ctx.app.call("tokuly.social.v1.FollowService/UpdateFollowSettings", Some(&yui), &lock).await.unwrap();
    let follow = remote.follow("alice", &ctx.actor_url(&yui).await);
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &follow)).await.status, 202);
    let old = key_of(&ctx, &yui).await;
    let new = replace_key(&ctx, &yui).await;

    let asked = ctx.rpc("ListRemoteFollowRequests", Some(&yui), json!({})).await.unwrap()["requests"][0]["id"].clone();
    ctx.rpc("RespondRemoteFollowRequest", Some(&yui), json!({ "requestId": asked, "approve": true })).await.unwrap();
    let accept = pending_to(&ctx, &yui, &remote, "accept").await[0];
    assert!(waits(&deliver(&ctx, accept).await));
    assert_eq!(deliver(&ctx, pending_to(&ctx, &yui, &remote, "update_actor").await[0]).await, Outcome::Delivered);
    assert!(remote.received().pop().unwrap().signed_by(&old));
    ctx.time_passes(&yui).await;
    assert_eq!(deliver(&ctx, accept).await, Outcome::Delivered);
    let sent = remote.received().pop().unwrap();
    assert!(sent.activity()["type"] == "Accept" && sent.signed_by(&new));
}

#[tokio::test]
async fn a_server_with_only_a_followed_account_is_told_also_through_a_suspension() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    let old = key_of(&ctx, &yui).await;
    let new = replace_key(&ctx, &yui).await;
    // Suspended before the `Update` went out.
    ctx.set_banned(&yui, true).await;
    ctx.account_event(&yui, "banned").await;
    let [first, standing] = ctx.pending(&yui).await.try_into().unwrap();
    assert_eq!(deliver(&ctx, first.0).await, Outcome::Cancelled("the account's standing changed"));
    assert_eq!(deliver(&ctx, standing.0).await, Outcome::Delivered);
    let told = remote.received().pop().unwrap();
    assert!(told.signed_by(&old));
    let object = told.activity()["object"].clone();
    assert_eq!((&object["suspended"], &object["publicKey"]["publicKeyPem"]), (&json!(true), &json!(new)));
    assert_eq!(kept(&ctx, &yui).await, 0);

    ctx.set_banned(&yui, false).await;
    ctx.account_event(&yui, "unbanned").await;
    ctx.time_passes(&yui).await;
    assert_eq!(ctx.deliver_all(&yui).await, ["update_actor"]);
    let whole = remote.received().pop().unwrap();
    assert!(whole.signed_by(&new) && whole.activity()["object"]["suspended"].is_null());
}

#[tokio::test]
async fn an_account_that_moves_after_its_key_was_replaced_says_so_before_the_move() {
    let ctx = start().await;
    let (there, followed, new) = (Remote::start().await, Remote::start().await, Remote::start().await);
    for told_of_the_key in [false, true] {
        let (yui, old) = followed_from(&ctx, &[&there]).await;
        ctx.follow_accepted(&yui, &followed, "bob").await;
        new.alias("yui", &ctx.actor_url(&yui).await);
        let key = replace_key(&ctx, &yui).await;
        if told_of_the_key {
            assert_eq!(ctx.deliver_all(&yui).await, ["update_actor", "update_actor"]);
        }
        ctx.rpc("MoveAccount", Some(&yui), json!({ "account": new.actor("yui") })).await.unwrap();
        let move_id: Uuid = sqlx::query_scalar("SELECT id FROM account_moves WHERE user_id = $1")
            .bind(yui.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
        ctx.fed.send_move(yui.id, move_id).await.unwrap();
        let moving = pending_to(&ctx, &yui, &there, "move").await[0];
        let update = *pending_to(&ctx, &yui, &there, "update_actor").await.last().unwrap();
        assert!(waits(&deliver(&ctx, moving).await));
        if told_of_the_key {
            assert!(waits(&deliver(&ctx, update).await), "the server is still storing the key");
            ctx.time_passes(&yui).await;
            assert!(waits(&deliver(&ctx, moving).await), "also when its turn comes first");
        } else {
            // The one that says nothing of the move is not sent any more; a server without followers gets the other too.
            let first = pending_to(&ctx, &yui, &there, "update_actor").await[0];
            assert_eq!(deliver(&ctx, first).await, Outcome::Cancelled("the account moved or came back"));
            for delivery in pending_to(&ctx, &yui, &followed, "update_actor").await {
                deliver(&ctx, delivery).await;
            }
            let told = followed.received().pop().unwrap();
            assert!(told.signed_by(&old));
            assert_eq!(told.activity()["object"]["publicKey"]["publicKeyPem"], key);
        }
        assert_eq!(deliver(&ctx, update).await, Outcome::Delivered);
        let said = there.received().pop().unwrap();
        assert!(said.signed_by(if told_of_the_key { &key } else { &old }));
        assert_eq!(said.activity()["object"]["movedTo"], new.actor("yui"));
        assert_eq!(kept(&ctx, &yui).await, 0);
        ctx.time_passes(&yui).await;
        assert_eq!(deliver(&ctx, moving).await, Outcome::Delivered);
        let moved = there.received().pop().unwrap();
        assert!(moved.activity()["type"] == "Move" && moved.signed_by(&key));
    }
}

/// Waits until `count` statements wait for the transaction of `holder`, or for one that does.
async fn behind(ctx: &Ctx, holder: i32, count: i64) {
    for _ in 0..600 {
        let waiting: i64 = sqlx::query_scalar(
            "WITH first AS (SELECT pid FROM pg_stat_activity WHERE $1 = ANY(pg_blocking_pids(pid)))
             SELECT count(*) FROM pg_stat_activity a
             WHERE a.pid IN (SELECT pid FROM first) OR pg_blocking_pids(a.pid) && ARRAY(SELECT pid FROM first)",
        )
        .bind(holder)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
        if waiting == count {
            return;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    panic!("not {count} wait");
}

/// Both made the account's document before either got its row; the second has to make it again, or its `Update` says
/// something that is no longer so and is not sent.
#[tokio::test]
async fn a_key_replaced_while_the_account_moves_is_told_with_the_move() {
    let ctx = start().await;
    let _counted = no_pass().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    for key_first in [true, false] {
        let (yui, old) = followed_from(&ctx, &[&there]).await;
        new.alias("yui", &ctx.actor_url(&yui).await);
        let mut row = ctx.app.core.db.begin().await.unwrap();
        let holder: i32 =
            sqlx::query_scalar("SELECT pg_backend_pid() FROM federation_accounts WHERE user_id = $1 FOR UPDATE")
                .bind(yui.id)
                .fetch_one(&mut *row)
                .await
                .unwrap();
        let replace = async {
            behind(&ctx, holder, i64::from(!key_first)).await;
            ctx.rpc("RotateFederationKey", Some(&yui), json!({})).await.unwrap();
        };
        let move_away = async {
            behind(&ctx, holder, i64::from(key_first)).await;
            ctx.rpc("MoveAccount", Some(&yui), json!({ "account": new.actor("yui") })).await.unwrap();
        };
        tokio::join!(replace, move_away, async {
            behind(&ctx, holder, 2).await;
            row.commit().await.unwrap();
        });

        let before = there.received().len();
        let updates = pending_to(&ctx, &yui, &there, "update_actor").await;
        for update in updates {
            deliver(&ctx, update).await;
        }
        let told = there.received().split_off(before);
        assert_eq!(told.len(), 1, "key first: {key_first}");
        assert!(told[0].signed_by(&old));
        let object = told[0].activity()["object"].clone();
        assert_eq!(object["publicKey"]["publicKeyPem"], key_of(&ctx, &yui).await);
        assert_eq!(object["movedTo"], new.actor("yui"));
        assert_eq!(kept(&ctx, &yui).await, 0);
    }
}

/// The name changed, and the document that says so was made just before the move ended: made again, or its `Update` is
/// not sent and nobody hears of the name.
#[tokio::test]
async fn a_profile_that_changes_while_a_move_ends_is_told() {
    let ctx = start().await;
    let _counted = no_pass().await;
    let (there, new) = (Remote::start().await, Remote::start().await);
    let (yui, _) = followed_from(&ctx, &[&there]).await;
    new.alias("yui", &ctx.actor_url(&yui).await);
    ctx.rpc("MoveAccount", Some(&yui), json!({ "account": new.actor("yui") })).await.unwrap();
    ctx.deliver_all(&yui).await;
    let mut row = ctx.app.core.db.begin().await.unwrap();
    let holder: i32 =
        sqlx::query_scalar("SELECT pg_backend_pid() FROM federation_accounts WHERE user_id = $1 FOR UPDATE")
            .bind(yui.id)
            .fetch_one(&mut *row)
            .await
            .unwrap();
    sqlx::query("UPDATE users SET display_name = 'ゆい' WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let (told, ()) = tokio::join!(ctx.fed.announce_profile(yui.id), async {
        behind(&ctx, holder, 1).await;
        sqlx::query("UPDATE account_moves SET undone_at = now() WHERE user_id = $1")
            .bind(yui.id)
            .execute(&mut *row)
            .await
            .unwrap();
        row.commit().await.unwrap();
    });
    told.unwrap();
    ctx.deliver_all(&yui).await;
    let object = there.last_of("Update")["object"].clone();
    assert_eq!(object["name"], "ゆい");
    assert!(object.get("movedTo").is_none());
}

#[tokio::test]
async fn an_update_that_fails_beside_one_that_was_taken_does_not_end_the_pause() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    replace_key(&ctx, &yui).await;
    let update = ctx.pending(&yui).await[0].0;
    let beside: Uuid = sqlx::query_scalar(
        "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, batch)
         SELECT user_id, kind, activity_id || '-2', inbox, activity, uuidv7() FROM federation_deliveries WHERE id = $1 RETURNING id",
    )
    .bind(update)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    remote.takes(Duration::from_secs(2));
    let (outcome, ()) = tokio::join!(deliver(&ctx, beside), async {
        tokio::time::sleep(Duration::from_millis(500)).await;
        remote.takes(Duration::ZERO);
        assert_eq!(deliver(&ctx, update).await, Outcome::Delivered);
        remote.believe("nobody's");
    });
    assert!(matches!(outcome, Outcome::Failed(_)));
    let note = post(&ctx, &yui).await[0];
    assert!(waits(&deliver(&ctx, note).await), "the server is still storing the key");
}

#[tokio::test]
async fn a_server_that_was_never_told_believes_the_farewell() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, old) = followed_from(&ctx, &[&remote]).await;
    ctx.follow_accepted(&yui, &remote, "bob").await;
    let new = replace_key(&ctx, &yui).await;
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    let undo = pending_to(&ctx, &yui, &remote, "undo_follow").await[0];
    assert!(waits(&deliver(&ctx, undo).await));
    let farewell = pending_to(&ctx, &yui, &remote, "delete_actor").await[0];
    assert_eq!(deliver(&ctx, farewell).await, Outcome::Delivered);
    let sent = remote.received().pop().unwrap();
    assert!(sent.signed_by(&old) && sent.activity()["type"] == "Delete");
    assert_eq!(kept(&ctx, &yui).await, 0);
    ctx.all_is_worked_through(&yui).await;
    ctx.time_passes(&yui).await;
    assert_eq!(deliver(&ctx, undo).await, Outcome::Delivered);
    assert!(remote.received().pop().unwrap().signed_by(&new));
}

#[tokio::test]
async fn who_turns_it_on_again_tells_the_servers_that_were_not_told() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, old) = followed_from(&ctx, &[&remote]).await;
    let new = replace_key(&ctx, &yui).await;
    for enabled in [false, true] {
        ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": enabled })).await.unwrap();
    }
    ctx.deliver_all(&yui).await;
    let told = remote.received().pop().unwrap();
    assert!(told.signed_by(&old));
    assert_eq!(told.activity()["object"]["publicKey"]["publicKeyPem"], new);
    assert_eq!(kept(&ctx, &yui).await, 0);
}

/// The hourly pass lets go of a server nothing is owed to. Turning it on takes the farewell back and owes the `Update`
/// in one step, so the pass finds no moment between the two.
#[tokio::test]
async fn the_hourly_pass_beside_turning_it_on_again_lets_go_of_no_server() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, old) = followed_from(&ctx, &[&remote]).await;
    let new = replace_key(&ctx, &yui).await;
    let fed = ctx.fed.clone();
    let pass = tokio::spawn(async move {
        loop {
            // It goes over every account of the database the tests share: one of another test may be in its way.
            let _ = hourly_pass(&fed).await;
            tokio::task::yield_now().await;
        }
    });
    for _ in 0..4 {
        for enabled in [false, true] {
            ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": enabled })).await.unwrap();
        }
    }
    pass.abort();
    assert_eq!(kept(&ctx, &yui).await, 1);
    ctx.deliver_all(&yui).await;
    let told = remote.received().pop().unwrap();
    assert!(told.signed_by(&old));
    assert_eq!(told.activity()["object"]["publicKey"]["publicKeyPem"], new);
}

#[tokio::test]
async fn an_erased_account_keeps_a_replaced_key_until_its_farewell_is_taken() {
    let ctx = start().await;
    let (told, away) = (Remote::start().await, Remote::start().await);
    let (yui, old) = followed_from(&ctx, &[&told, &away]).await;
    replace_key(&ctx, &yui).await;
    deliver(&ctx, pending_to(&ctx, &yui, &told, "update_actor").await[0]).await;
    let update = pending_to(&ctx, &yui, &away, "update_actor").await[0];
    let before = signed_with(&away, &old);
    ctx.account_event(&yui, "deleted").await;
    assert_eq!(kept(&ctx, &yui).await, 1);
    // Nor is the profile kept that the Updates said, sent or not.
    let said: Vec<bool> = sqlx::query_scalar(
        "SELECT activity ? 'object' FROM federation_deliveries WHERE user_id = $1 AND kind = 'update_actor'",
    )
    .bind(yui.id)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(said, [false, false]);

    // The Update is not sent any more, not even if it were still waiting.
    assert_eq!(ctx.fed.deliver(update).await.unwrap(), None);
    sqlx::query("UPDATE federation_deliveries SET status = 'pending', completed_at = NULL WHERE id = $1")
        .bind(update)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(matches!(deliver(&ctx, update).await, Outcome::Cancelled(_)));

    let farewell = pending_to(&ctx, &yui, &away, "delete_actor").await[0];
    away.away(true);
    assert!(matches!(deliver(&ctx, farewell).await, Outcome::Unclear(_)));
    // Neither the event come twice nor the hourly pass takes it from the farewell; the other server needs it no more.
    ctx.account_event(&yui, "deleted").await;
    ctx.purge().await;
    ctx.time_passes(&yui).await;
    let other = pending_to(&ctx, &yui, &told, "delete_actor").await[0];
    assert_eq!(deliver(&ctx, other).await, Outcome::Delivered);
    assert!(!told.received().pop().unwrap().signed_by(&old));
    assert_eq!(kept(&ctx, &yui).await, 1);

    away.away(false);
    assert_eq!(deliver(&ctx, farewell).await, Outcome::Delivered);
    assert_eq!(kept(&ctx, &yui).await, 0);
    assert_eq!(signed_with(&away, &old), [before, vec!["Delete".to_owned()]].concat());
    let servers: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_key_handovers WHERE user_id = $1")
        .bind(yui.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(servers, 0);
}

#[tokio::test]
async fn an_erased_account_keeps_no_replaced_key_past_the_last_attempt_or_the_time_limit() {
    let ctx = start().await;
    let remote = Remote::start().await;
    for by_time in [false, true] {
        remote.away(false);
        let (yui, old) = followed_from(&ctx, &[&remote]).await;
        replace_key(&ctx, &yui).await;
        remote.away(true);
        ctx.account_event(&yui, "deleted").await;
        let farewell = pending_to(&ctx, &yui, &remote, "delete_actor").await[0];
        assert!(matches!(deliver(&ctx, farewell).await, Outcome::Unclear(_)));
        assert_eq!(kept(&ctx, &yui).await, 1);
        if by_time {
            owed_for(&ctx, &yui, 46 * 60 + 56).await;
            // It signs nothing more, also before the hourly pass.
            remote.away(false);
            ctx.time_passes(&yui).await;
            let before = signed_with(&remote, &old);
            deliver(&ctx, farewell).await;
            assert_eq!(signed_with(&remote, &old), before);
            ctx.purge().await;
        } else {
            last_attempt(&ctx, farewell).await;
            deliver(&ctx, farewell).await;
        }
        assert_eq!(kept(&ctx, &yui).await, 0);
    }
}

#[tokio::test]
async fn an_erased_account_that_owes_no_farewell_keeps_no_replaced_key() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    replace_key(&ctx, &yui).await;
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    sqlx::query("UPDATE federation_deliveries SET status = 'cancelled' WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept(&ctx, &yui).await, 1);
    ctx.account_event(&yui, "deleted").await;
    assert_eq!(kept(&ctx, &yui).await, 0);
}

#[tokio::test]
async fn a_replaced_key_nobody_needs_is_not_kept() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let alone = ctx.federating("ren").await;
    replace_key(&ctx, &alone).await;
    assert_eq!(kept(&ctx, &alone).await, 0, "no server knew it");

    // The middle one of three was taken by nobody.
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    replace_key(&ctx, &yui).await;
    replace_key(&ctx, &yui).await;
    assert_eq!(kept(&ctx, &yui).await, 1);

    // What told of the new key was cancelled (the server was suspended by staff, say): the hourly pass lets go.
    ctx.purge().await;
    assert_eq!(kept(&ctx, &yui).await, 1, "still owed");
    sqlx::query("UPDATE federation_deliveries SET status = 'cancelled' WHERE user_id = $1 AND kind = 'update_actor'")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.purge().await;
    assert_eq!(kept(&ctx, &yui).await, 0);
}

#[tokio::test]
async fn a_replaced_key_ends_when_a_delivery_would_be_given_up_on() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, old) = followed_from(&ctx, &[&remote]).await;
    let before = signed_with(&remote, &old);
    replace_key(&ctx, &yui).await;
    // 46 h 45 min of attempts with the settings as they come, and ten minutes.
    owed_for(&ctx, &yui, 46 * 60 + 54).await;
    ctx.purge().await;
    assert_eq!(kept(&ctx, &yui).await, 1);
    // Another change of the key does not begin the time again.
    replace_key(&ctx, &yui).await;
    owed_for(&ctx, &yui, 46 * 60 + 56).await;
    // It signs nothing more, also before the hourly pass.
    ctx.deliver_all(&yui).await;
    assert_eq!(signed_with(&remote, &old), before);
    ctx.purge().await;
    assert_eq!(kept(&ctx, &yui).await, 0);
}

#[tokio::test]
async fn the_operator_deletes_a_replaced_key_at_once() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, old) = followed_from(&ctx, &[&remote]).await;
    let before = signed_with(&remote, &old);
    let new = replace_key(&ctx, &yui).await;
    let note = post(&ctx, &yui).await[0];
    // The export has its public half and the day.
    let exporters = ctx.app.core.exporters.all();
    let exporter = exporters.iter().find(|exporter| exporter.name() == "federation").unwrap();
    let replaced = exporter.export(yui.id).await.unwrap()["replaced_keys"][0].clone();
    assert_eq!(replaced["public_key_pem"], old);
    let mut said: Vec<&str> = replaced.as_object().unwrap().keys().map(String::as_str).collect();
    said.sort_unstable();
    assert_eq!(said, ["public_key_pem", "replaced_at"]);
    assert!(ctx.fed.forget_replaced_keys(Some("nobody_here")).await.is_err());
    assert_eq!(ctx.fed.forget_replaced_keys(Some(&yui.handle)).await.unwrap(), 1);
    assert_eq!(kept(&ctx, &yui).await, 0);
    // Nothing waits any more, and all is signed with the new key.
    assert_eq!(deliver(&ctx, note).await, Outcome::Delivered);
    ctx.deliver_all(&yui).await;
    assert_eq!(signed_with(&remote, &new).len(), 2);
    assert_eq!(signed_with(&remote, &old), before);
}

/// The servers the account is known to.
pub async fn known_to(ctx: &Ctx, user: &TestUser) -> Vec<String> {
    let known = known_by(&mut ctx.app.core.db.acquire().await.unwrap(), user).await;
    let mut hosts: Vec<String> = known.into_iter().map(|(host, _)| host).collect();
    hosts.dedup();
    hosts
}

/// The host and port an inbox is on.
fn server_of(inbox: &str) -> String {
    let url = url::Url::parse(inbox).unwrap();
    let host = url.host_str().unwrap();
    url.port().map_or_else(|| host.to_owned(), |port| format!("{host}:{port}"))
}

/// The servers the account is known to, each with every inbox it is known by, in order.
async fn known_by(conn: &mut sqlx::PgConnection, user: &TestUser) -> Vec<(String, String)> {
    let inboxes: Vec<String> = sqlx::query_scalar("SELECT inbox FROM federation_known_to WHERE user_id = $1")
        .bind(user.id)
        .fetch_all(conn)
        .await
        .unwrap();
    let mut known: Vec<(String, String)> = inboxes.into_iter().map(|inbox| (server_of(&inbox), inbox)).collect();
    known.sort();
    known
}

/// The inboxes `user` is known by once the table was filled from what is there, `times` times over, sorted.
/// Rolled back: it goes over every account of the database the tests share. `told`: the inboxes the rows of
/// `federation_key_handovers` had then (until 2638), in a table of that name that only this connection sees.
async fn carried_over(ctx: &Ctx, user: &TestUser, times: usize, told: &[String]) -> Vec<String> {
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("CREATE TEMP TABLE federation_key_handovers (user_id uuid, inbox text) ON COMMIT DROP")
        .execute(&mut *tx)
        .await
        .unwrap();
    sqlx::query("INSERT INTO pg_temp.federation_key_handovers SELECT $1, unnest($2::text[])")
        .bind(user.id)
        .bind(told)
        .execute(&mut *tx)
        .await
        .unwrap();
    sqlx::query("DELETE FROM federation_known_to WHERE user_id = $1").bind(user.id).execute(&mut *tx).await.unwrap();
    for _ in 0..times {
        sqlx::raw_sql(include_str!("../../../../migrations/2632_federation_known_to_before.sql"))
            .execute(&mut *tx)
            .await
            .unwrap();
    }
    let mut known: Vec<String> = known_by(&mut tx, user).await.into_iter().map(|(_, inbox)| inbox).collect();
    tx.rollback().await.unwrap();
    // As the tests sort what they expect, not as the database's collation does.
    known.sort();
    known
}

/// `alice` of `remote` unfollows.
async fn unfollow(ctx: &Ctx, user: &TestUser, remote: &Remote) {
    let undo = remote.activity("alice", "Undo", &remote.follow("alice", &ctx.actor_url(user).await));
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &undo)).await.status, 202);
    assert_eq!(ctx.follower_count(user).await, 0);
}

/// It read the actor for the follow and keeps the key. Nothing of the account points there any more: no follower,
/// no note. A Misskey there would believe the replaced key for ever, and take nothing of a later follow.
#[tokio::test]
async fn a_server_whose_follow_ended_before_any_note_is_told_of_the_new_key_and_of_the_farewell() {
    let ctx = start().await;
    let (remote, never) = (Remote::start().await, Remote::start().await);
    let (yui, old) = followed_from(&ctx, &[&remote]).await;
    unfollow(&ctx, &yui, &remote).await;
    assert_eq!(known_to(&ctx, &yui).await, [remote.host()]);

    let new = replace_key(&ctx, &yui).await;
    let update = pending_to(&ctx, &yui, &remote, "update_actor").await;
    assert_eq!(update.len(), 1, "once, at the server's shared inbox");
    assert_eq!(deliver(&ctx, update[0]).await, Outcome::Delivered);
    let told = remote.received().pop().unwrap();
    assert!(told.signed_by(&old));
    assert_eq!(told.activity()["object"]["publicKey"]["publicKeyPem"], new);
    assert!(never.received().is_empty(), "a server that was sent nothing is not known");

    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    ctx.time_passes(&yui).await;
    let farewell = pending_to(&ctx, &yui, &remote, "delete_actor").await;
    assert_eq!(farewell.len(), 1);
    assert_eq!(deliver(&ctx, farewell[0]).await, Outcome::Delivered);
    assert!(known_to(&ctx, &yui).await.is_empty(), "it took the farewell and has nothing of the account");
}

/// A farewell that was given up on leaves the server known: it still has the account.
#[tokio::test]
async fn a_server_that_did_not_take_the_farewell_stays_known() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    let farewell = pending_to(&ctx, &yui, &remote, "delete_actor").await[0];
    last_attempt(&ctx, farewell).await;
    remote.away(true);
    assert!(matches!(deliver(&ctx, farewell).await, Outcome::Unclear(_)));
    assert!(pending_to(&ctx, &yui, &remote, "delete_actor").await.is_empty(), "given up on");
    assert_eq!(known_to(&ctx, &yui).await, [remote.host()]);
}

/// What an account elsewhere did to this one says that its server read the actor: a like of a note, before anything
/// was sent there.
#[tokio::test]
async fn a_server_that_liked_a_note_is_known() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    assert!(known_to(&ctx, &yui).await.is_empty());
    let like = remote.activity("bob", "Like", &json!(format!("{HERE}/ap/notes/{note}")));
    assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &like)).await.status, 202);
    assert_eq!(known_to(&ctx, &yui).await, [remote.host()]);
}

/// Migration 2632 on what was there before it: every server that was reached, at the inbox its accounts share
/// (the answer to a follow went to the follower's own inbox, which is written down as the shared one).
#[tokio::test]
async fn the_servers_known_before_are_carried_over() {
    let ctx = start().await;
    let (follows, got_a_note, only_asked) = (Remote::start().await, Remote::start().await, Remote::start().await);
    let yui = ctx.federating("yui").await;
    follower(&ctx, &yui, &follows, "alice").await;
    follower(&ctx, &yui, &got_a_note, "alice").await;
    published(&ctx, &yui).await;
    unfollow_of(&ctx, &yui, &got_a_note).await;
    let like = only_asked.activity("bob", "Like", &json!(format!("{HERE}/ap/notes/{}", last_note(&ctx, &yui).await)));
    assert_eq!(ctx.send(only_asked.signed("bob", "/ap/inbox", &like)).await.status, 202);
    let mut all = [&only_asked, &follows, &got_a_note].map(|remote| format!("http://{}/inbox", remote.host()));
    all.sort();
    assert_eq!(known_inboxes(&ctx, &yui).await, all);
    assert_eq!(carried_over(&ctx, &yui, 1, &[]).await, all);
}

/// Each place that names a server is enough on its own, an inbox also when no account of its server is stored any
/// more; a delivery that was cancelled before any attempt is not one.
#[tokio::test]
async fn every_place_that_named_a_server_before_carries_it_over() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    let db = &ctx.app.core.db;
    let run = Uuid::now_v7().simple();
    let (mut all, mut told) = (Vec::new(), Vec::new());
    // $1: the account, $2: an account elsewhere, $3: its inbox, $4: its server, $5: the note.
    for (place, sql) in [
        ("follower", "INSERT INTO federation_followers (user_id, actor_uri, follow_id) VALUES ($1, $2, $2)"),
        ("followed", "INSERT INTO federation_following (user_id, actor_uri, follow_id) VALUES ($1, $2, $2)"),
        ("asked", "INSERT INTO federation_follow_requests (user_id, actor_uri, follow_id) VALUES ($1, $2, $2)"),
        ("blocked", "INSERT INTO federation_blocked_by (user_id, actor_uri) VALUES ($1, $2)"),
        ("named", "INSERT INTO federation_note_mentions (note_id, address, actor_uri) VALUES ($5, $2, $2)"),
        (
            "liked",
            "INSERT INTO federation_interactions (kind, user_id, note_id, actor_uri, activity_id)
             VALUES ('like', $1, $5, $2, $2)",
        ),
        (
            "mentioned",
            "INSERT INTO federation_interactions (kind, user_id, actor_uri, activity_id) VALUES ('mention', $1, $2, $2)",
        ),
        ("holds", "INSERT INTO federation_note_inboxes (note_id, inbox) VALUES ($5, $3)"),
        (
            "sent",
            "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, status, batch)
             VALUES ($1, 'accept', $2, $3, '{}', 'delivered', gen_random_uuid())",
        ),
        // Its row had the inbox, which is given to the migration below.
        ("told", "TABLE given"),
        ("holds-unstored", "INSERT INTO federation_note_inboxes (note_id, inbox) VALUES ($5, $3)"),
        (
            "sent-unstored",
            "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, status, batch)
             VALUES ($1, 'accept', $2, $3, '{}', 'failed', gen_random_uuid())",
        ),
        (
            "tried",
            "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, status, attempt_count, batch)
             VALUES ($1, 'accept', $2, $3, '{}', 'cancelled', 1, gen_random_uuid())",
        ),
        (
            "cancelled",
            "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, status, batch)
             VALUES ($1, 'accept', $2, $3, '{}', 'cancelled', gen_random_uuid())",
        ),
    ] {
        // とくりー.ゆき.com, on the wire.
        let host = format!("{place}-{run}.xn--y8j6b9ett.xn--w8j2f.com:8443");
        let uri = format!("https://{host}/users/bob");
        // As another server may write its own address: the name is the same server's.
        let inbox = match host.rsplit_once(':') {
            Some((name, port)) if place.ends_with("-unstored") => {
                format!("https://{}.:{port}/users/bob/inbox", name.to_uppercase())
            }
            _ => format!("{uri}/inbox"),
        };
        if !place.ends_with("-unstored") {
            sqlx::query(
                "INSERT INTO federation_remote_actors (uri, host, inbox, key_id, public_key_pem) VALUES ($1, $2, $3, $1, '')",
            )
            .bind(&uri)
            .bind(&host)
            .bind(&inbox)
            .execute(db)
            .await
            .unwrap();
        }
        // Every statement is given all five, whichever it uses.
        let sql = format!("WITH given AS (SELECT $1::uuid, $2::text, $3::text, $4::text, $5::uuid) {sql}");
        sqlx::query(sqlx::AssertSqlSafe(sql))
            .bind(yui.id)
            .bind(&uri)
            .bind(&inbox)
            .bind(&host)
            .bind(note)
            .execute(db)
            .await
            .unwrap();
        if place == "told" {
            told.push(inbox.clone());
        }
        if place != "cancelled" {
            all.push(inbox);
        }
    }
    all.sort();
    assert_eq!(carried_over(&ctx, &yui, 1, &told).await, all);
    assert_eq!(carried_over(&ctx, &yui, 2, &told).await, all, "again changes nothing");
}

/// Whoever blocks an account read it for that.
#[tokio::test]
async fn a_server_that_blocked_the_account_is_known() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let block = remote.activity("bob", "Block", &json!(ctx.actor_url(&yui).await));
    assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &block)).await.status, 202);
    assert_eq!(known_to(&ctx, &yui).await, [remote.host()]);
}

async fn unfollow_of(ctx: &Ctx, user: &TestUser, remote: &Remote) {
    let undo = remote.activity("alice", "Undo", &remote.follow("alice", &ctx.actor_url(user).await));
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &undo)).await.status, 202);
}

async fn last_note(ctx: &Ctx, user: &TestUser) -> Uuid {
    sqlx::query_scalar("SELECT note_id FROM federation_notes WHERE author_id = $1 ORDER BY published_at DESC LIMIT 1")
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// The inboxes of the `update_actor` that waits for `user`, in order.
async fn told_of_the_key(ctx: &Ctx, user: &TestUser) -> Vec<String> {
    let pending = ctx.pending(user).await.into_iter();
    let mut told: Vec<String> =
        pending.filter(|(_, kind, _)| kind == "update_actor").map(|(.., inbox)| inbox).collect();
    told.sort();
    told
}

/// Stores `name` of `host` as read `days` ago, with an inbox of its own and, if `shared`, the server's.
async fn stored(ctx: &Ctx, host: &str, name: &str, shared: bool, days: i32) {
    sqlx::query(
        "INSERT INTO federation_remote_actors (uri, host, inbox, shared_inbox, key_id, public_key_pem, fetched_at)
         VALUES ($1, $2, $3, $4, $1, '', now() - make_interval(days => $5))",
    )
    .bind(format!("https://{host}/users/{name}"))
    .bind(host)
    .bind(format!("https://{host}/users/{name}/inbox"))
    .bind(shared.then(|| format!("https://{host}/inbox")))
    .bind(days)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
}

pub async fn known_at(ctx: &Ctx, user: &TestUser, host: &str, inboxes: &[&str]) {
    for inbox in inboxes {
        sqlx::query("INSERT INTO federation_known_to (user_id, inbox) VALUES ($1, $2)")
            .bind(user.id)
            .bind(format!("https://{host}{inbox}"))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
}

/// An address is told as it was written down, whatever the account it belonged to names now and whether that
/// account is stored at all. An account elsewhere that still has to do with the account is told where it is now
/// as well: bob was written to at his own inbox before his server shared one, and still follows.
#[tokio::test]
async fn a_known_address_is_told_as_it_is_and_an_account_that_still_follows_where_it_is_now() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let run = Uuid::now_v7().simple();
    let (shared, own, unstored) =
        (format!("shared-{run}.example"), format!("own-{run}.example"), format!("unstored-{run}.example"));

    known_at(&ctx, &yui, &shared, &["/users/alice/inbox", "/users/bob/inbox"]).await;
    stored(&ctx, &shared, "bob", true, 0).await;
    sqlx::query("INSERT INTO federation_followers (user_id, actor_uri, follow_id) VALUES ($1, $2, $2)")
        .bind(yui.id)
        .bind(format!("https://{shared}/users/bob"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    // Accounts with inboxes of their own, which have nothing to do with the account any more: each as written.
    known_at(&ctx, &yui, &own, &["/users/alice/inbox", "/users/bob/inbox"]).await;
    stored(&ctx, &own, "alice", false, 3).await;
    stored(&ctx, &own, "bob", false, 0).await;
    known_at(&ctx, &yui, &unstored, &["/users/alice/inbox"]).await;

    replace_key(&ctx, &yui).await;
    let mut expected = vec![
        format!("https://{shared}/inbox"),
        format!("https://{shared}/users/alice/inbox"),
        format!("https://{shared}/users/bob/inbox"),
        format!("https://{own}/users/alice/inbox"),
        format!("https://{own}/users/bob/inbox"),
        format!("https://{unstored}/users/alice/inbox"),
    ];
    expected.sort();
    assert_eq!(told_of_the_key(&ctx, &yui).await, expected);
}

/// A shared inbox does not stand for an account that names none: both are told.
#[tokio::test]
async fn an_old_shared_inbox_does_not_stand_for_a_server_that_names_none_now() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let host = format!("changed-{}.example", Uuid::now_v7().simple());
    known_at(&ctx, &yui, &host, &["/inbox", "/users/carol/inbox"]).await;
    stored(&ctx, &host, "alice", true, 300).await;
    stored(&ctx, &host, "carol", false, 0).await;
    replace_key(&ctx, &yui).await;
    assert_eq!(
        told_of_the_key(&ctx, &yui).await,
        [format!("https://{host}/inbox"), format!("https://{host}/users/carol/inbox")]
    );
}

/// A host is not always one server: the sites of one network share a host and keep their own accounts. Each
/// address that was written to is told, and none stands for another of its host.
#[tokio::test]
async fn two_sites_of_one_host_are_each_told() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let host = format!("network-{}.example", Uuid::now_v7().simple());
    for site in ["a", "b"] {
        known_at(&ctx, &yui, &host, &[&format!("/{site}/inbox")]).await;
    }
    replace_key(&ctx, &yui).await;
    assert_eq!(told_of_the_key(&ctx, &yui).await, ["a", "b"].map(|site| format!("https://{host}/{site}/inbox")));
}

/// The answer to a follow goes to the follower's own inbox, and is written down as the inbox its server shares:
/// the server is told once, however many of its accounts were answered.
#[tokio::test]
async fn a_server_that_shares_an_inbox_is_told_once() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    replace_key(&ctx, &yui).await;
    let told = told_of_the_key(&ctx, &yui).await;
    assert_eq!(told.len(), 1, "{told:?}");
    assert!(told[0].ends_with("/inbox") && !told[0].contains("/users/"), "{told:?}");
}

/// The next actor of an account whose federation was purged is another one: no server knows it.
#[tokio::test]
async fn the_known_servers_go_with_the_federation_of_the_account() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    let farewell = pending_to(&ctx, &yui, &remote, "delete_actor").await[0];
    last_attempt(&ctx, farewell).await;
    remote.away(true);
    assert!(matches!(deliver(&ctx, farewell).await, Outcome::Unclear(_)));
    assert_eq!(known_to(&ctx, &yui).await, [remote.host()], "the farewell was not taken");
    sqlx::query("UPDATE federation_accounts SET disabled_at = now() - interval '2 days' WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.purge().await;
    assert!(known_to(&ctx, &yui).await.is_empty());
}

/// The farewell cannot be called back once it is on its way. The account federates again when it is taken, and the
/// server may have read it anew since: it stays known.
#[tokio::test]
async fn a_farewell_taken_after_it_was_turned_on_again_leaves_the_server_known() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    let farewell = pending_to(&ctx, &yui, &remote, "delete_actor").await[0];
    remote.takes(Duration::from_secs(2));
    tokio::join!(async { assert_eq!(deliver(&ctx, farewell).await, Outcome::Delivered) }, async {
        tokio::time::sleep(Duration::from_millis(500)).await;
        ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": true })).await.unwrap();
    });
    assert_eq!(known_to(&ctx, &yui).await, [remote.host()]);
}

/// Turned off, on and off again while the first farewell is on its way: its answer says nothing of the second, which is
/// still owed there. Turned on once more before that one goes, the account is told there of what follows.
#[tokio::test]
async fn an_earlier_farewell_does_not_answer_for_the_one_that_is_owed_now() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    let set = async |enabled: bool| {
        ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": enabled })).await.unwrap();
    };
    set(false).await;
    let first = pending_to(&ctx, &yui, &remote, "delete_actor").await[0];
    remote.takes(Duration::from_secs(3));
    tokio::join!(async { assert_eq!(deliver(&ctx, first).await, Outcome::Delivered) }, async {
        tokio::time::sleep(Duration::from_millis(500)).await;
        set(true).await;
        // It reads the actor anew.
        let follow = remote.follow("alice", &ctx.actor_url(&yui).await);
        assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &follow)).await.status, 202);
        set(false).await;
    });
    remote.takes(Duration::ZERO);
    let second = pending_to(&ctx, &yui, &remote, "delete_actor").await;
    assert_eq!(second.len(), 1, "owed again");
    assert_eq!(known_to(&ctx, &yui).await, [remote.host()]);
    set(true).await;
    replace_key(&ctx, &yui).await;
    assert_eq!(told_of_the_key(&ctx, &yui).await, [format!("http://{}/inbox", remote.host())]);

    set(false).await;
    let last = pending_to(&ctx, &yui, &remote, "delete_actor").await[0];
    ctx.time_passes(&yui).await;
    assert_eq!(deliver(&ctx, last).await, Outcome::Delivered);
    assert!(known_to(&ctx, &yui).await.is_empty(), "the one that was owed was taken");
}

/// Turning it off writes the known servers and then the notes; an edit going out has its note and then writes the
/// known servers. Neither waits for the other's rows of the known servers, which say what they said before.
#[tokio::test]
async fn an_edit_that_goes_out_while_federation_is_turned_off_stops_neither() {
    let ctx = start().await;
    let _counted = no_pass().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    let (note, _) = published(&ctx, &yui).await;
    let mut held = ctx.app.core.db.begin().await.unwrap();
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM federation_notes WHERE note_id = $1 FOR UPDATE")
        .bind(note)
        .fetch_one(&mut *held)
        .await
        .unwrap();
    let (edit, off, ()) = tokio::join!(
        ctx.fed.note_edited(note, yui.id, Some(1)),
        async {
            behind(&ctx, holder, 1).await;
            ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await
        },
        async {
            behind(&ctx, holder, 2).await;
            held.commit().await.unwrap();
        }
    );
    edit.unwrap();
    off.unwrap();
}

/// `alice` of a server without a shared inbox follows an account, and `bob` of it blocked the account: his inbox
/// refuses what comes from it.
async fn followed_and_blocked(ctx: &Ctx) -> (Remote, TestUser, String) {
    let remote = Remote::start().await;
    remote.apart();
    remote.refuse("bob", true);
    let (yui, key) = followed_from(ctx, &[&remote]).await;
    let block = remote.activity("bob", "Block", &json!(ctx.actor_url(&yui).await));
    assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &block)).await.status, 202);
    (remote, yui, key)
}

/// The delivery of `kind` that waits for the inbox of `name`.
async fn pending_at(ctx: &Ctx, user: &TestUser, name: &str, kind: &str) -> Uuid {
    let pending = ctx.pending(user).await.into_iter();
    let mut found = pending.filter(|(_, is, inbox)| is == kind && inbox.ends_with(&format!("/users/{name}/inbox")));
    found.next().expect("waits there").0
}

/// A server told at two inboxes has the key once one of them took it, whichever answers first: a refusal at the other
/// neither lets go of the key it knows too early nor ends the pause.
#[tokio::test]
async fn a_server_told_at_two_inboxes_has_the_key_when_one_takes_it() {
    let ctx = start().await;
    for refusal_first in [true, false] {
        let (remote, yui, old) = followed_and_blocked(&ctx).await;
        let new = replace_key(&ctx, &yui).await;
        let (taken, refused) = (
            pending_at(&ctx, &yui, "alice", "update_actor").await,
            pending_at(&ctx, &yui, "bob", "update_actor").await,
        );
        let note = post(&ctx, &yui).await[0];
        if refusal_first {
            assert!(matches!(deliver(&ctx, refused).await, Outcome::Failed(_)));
            assert_eq!(kept(&ctx, &yui).await, 1, "the other inbox is still to be told with it");
            assert!(waits(&deliver(&ctx, note).await));
        }
        assert_eq!(deliver(&ctx, taken).await, Outcome::Delivered);
        assert!(remote.received().pop().unwrap().signed_by(&old));
        assert_eq!(kept(&ctx, &yui).await, 0);
        if !refusal_first {
            assert!(waits(&deliver(&ctx, refused).await), "it is storing the key");
            sqlx::query("UPDATE federation_deliveries SET retry_at = NULL WHERE id = $1")
                .bind(refused)
                .execute(&ctx.app.core.db)
                .await
                .unwrap();
            sqlx::query("UPDATE federation_key_handovers SET ready_at = NULL WHERE user_id = $1")
                .bind(yui.id)
                .execute(&ctx.app.core.db)
                .await
                .unwrap();
            assert!(matches!(deliver(&ctx, refused).await, Outcome::Failed(_)));
        }
        ctx.time_passes(&yui).await;
        assert_eq!(deliver(&ctx, note).await, Outcome::Delivered);
        assert!(remote.received().pop().unwrap().signed_by(&new));
    }
}

/// What waits for a server told at two inboxes looks again after the first attempt at either, and at once for one
/// that is due.
#[tokio::test]
async fn what_waits_looks_again_after_the_next_attempt_at_any_inbox() {
    let ctx = start().await;
    let (_remote, yui, _) = followed_and_blocked(&ctx).await;
    replace_key(&ctx, &yui).await;
    let note = post(&ctx, &yui).await[0];
    for (alice, bob, minutes) in [(Some(60), Some(300), 60), (Some(300), Some(60), 60), (Some(300), None, 0)] {
        for (name, after) in [("alice", alice), ("bob", bob)] {
            sqlx::query("UPDATE federation_deliveries SET retry_at = now() + make_interval(mins => $2) WHERE id = $1")
                .bind(pending_at(&ctx, &yui, name, "update_actor").await)
                .bind(after)
                .execute(&ctx.app.core.db)
                .await
                .unwrap();
        }
        // As if its time had come.
        sqlx::query("UPDATE federation_deliveries SET retry_at = NULL WHERE id = $1")
            .bind(note)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let Outcome::Waits(until) = deliver(&ctx, note).await else { panic!("the server is not told yet") };
        // Ten minutes after the attempt.
        let wait = (until - chrono::Utc::now()).num_seconds();
        assert!((wait - (minutes + 10) * 60).abs() < 60, "{alice:?} {bob:?}: {wait} s");
    }
}

/// Its suspension and the end of it go to both inboxes, and so does the farewell: an inbox that took it is not
/// known any more, whichever answers first, and one that refused it stays known.
#[tokio::test]
async fn an_inbox_is_gone_when_it_takes_the_farewell() {
    let ctx = start().await;
    for (first, last, is_known) in [("alice", "bob", false), ("bob", "alice", false), ("bob", "alice", true)] {
        let (remote, yui, _) = followed_and_blocked(&ctx).await;
        for banned in [true, false] {
            ctx.set_banned(&yui, banned).await;
            ctx.account_event(&yui, if banned { "banned" } else { "unbanned" }).await;
            let told = told_of_the_key(&ctx, &yui).await;
            assert_eq!(told, ["alice", "bob"].map(|name| format!("{}/inbox", remote.actor(name))));
            ctx.deliver_all(&yui).await;
            assert_eq!(remote.last_of("Update")["object"]["suspended"].as_bool().unwrap_or(false), banned);
        }
        remote.refuse("alice", is_known);
        ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
        for name in [first, last] {
            deliver(&ctx, pending_at(&ctx, &yui, name, "delete_actor").await).await;
        }
        let mut left: Vec<String> = sqlx::query_scalar("SELECT inbox FROM federation_known_to WHERE user_id = $1")
            .bind(yui.id)
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
        left.sort();
        let refused: &[&str] = if is_known { &["alice", "bob"] } else { &["bob"] };
        assert_eq!(
            left,
            refused.iter().map(|name| format!("{}/inbox", remote.actor(name))).collect::<Vec<_>>(),
            "{first} first"
        );
    }
}

/// The inboxes `user` is known by, in order.
async fn known_inboxes(ctx: &Ctx, user: &TestUser) -> Vec<String> {
    known_by(&mut ctx.app.core.db.acquire().await.unwrap(), user).await.into_iter().map(|(_, inbox)| inbox).collect()
}

/// A delivery that waits for `path` of `remote`.
async fn pending_there(ctx: &Ctx, user: &TestUser, remote: &Remote, path: &str, kind: &str) -> Uuid {
    let to = format!("http://{}{path}", remote.host());
    let mut found = ctx.pending(user).await.into_iter().filter(|(_, is, inbox)| is == kind && *inbox == to);
    found.next().unwrap_or_else(|| panic!("no {kind} waits for {to}")).0
}

/// Writers of two sites of one host follow an account: both sites hear of its key and of its farewell, and each is
/// forgotten when it took that, not when the other did.
#[tokio::test]
async fn two_sites_of_one_host_each_hear_of_the_key_and_the_farewell() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    for site in ["a", "b"] {
        remote.shares(site, &format!("/sites/{site}/inbox"));
        follower(&ctx, &yui, &remote, site).await;
    }
    let sites = ["a", "b"].map(|site| format!("http://{}/sites/{site}/inbox", remote.host()));
    let new = replace_key(&ctx, &yui).await;
    assert_eq!(told_of_the_key(&ctx, &yui).await, sites);
    for site in ["a", "b"] {
        ctx.time_passes(&yui).await;
        let update = pending_there(&ctx, &yui, &remote, &format!("/sites/{site}/inbox"), "update_actor").await;
        assert_eq!(deliver(&ctx, update).await, Outcome::Delivered);
        let told = remote.received().pop().unwrap();
        assert_eq!(told.path, format!("/sites/{site}/inbox"));
        assert_eq!(told.activity()["object"]["publicKey"]["publicKeyPem"], new);
    }

    ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
    ctx.time_passes(&yui).await;
    let farewell = pending_there(&ctx, &yui, &remote, "/sites/a/inbox", "delete_actor").await;
    assert_eq!(deliver(&ctx, farewell).await, Outcome::Delivered);
    assert_eq!(remote.received().pop().unwrap().path, "/sites/a/inbox");
    assert!(known_inboxes(&ctx, &yui).await.iter().all(|inbox| !inbox.contains("/a/")), "it took the farewell");
    assert!(!known_inboxes(&ctx, &yui).await.is_empty(), "the other site has not");
    let farewell = pending_there(&ctx, &yui, &remote, "/sites/b/inbox", "delete_actor").await;
    last_attempt(&ctx, farewell).await;
    remote.away(true);
    assert!(matches!(deliver(&ctx, farewell).await, Outcome::Unclear(_)));
    let left = known_inboxes(&ctx, &yui).await;
    assert!(!left.is_empty() && left.iter().all(|inbox| inbox.contains("/b")), "it never took it: {left:?}");
}

/// Nothing was heard of `name` of `remote` for so long that the hourly pass drops it.
async fn idle(ctx: &Ctx, remote: &Remote, name: &str) {
    let done = sqlx::query("UPDATE federation_remote_actors SET fetched_at = now() - interval '8 days' WHERE uri = $1")
        .bind(remote.actor(name))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(done.rows_affected(), 1);
    ctx.purge().await;
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_remote_actors WHERE uri = $1")
        .bind(remote.actor(name))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, 0, "dropped");
}

/// The last follower left and is not stored any more: the server is told all the same, once, at the inbox the
/// account shared, for each account here that it knew.
#[tokio::test]
async fn an_idle_account_leaves_its_server_known_by_the_inbox_it_shared() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, rin) = (ctx.federating("yui").await, ctx.federating("rin").await);
    for user in [&yui, &rin] {
        follower(&ctx, user, &remote, "alice").await;
        unfollow(&ctx, user, &remote).await;
    }
    idle(&ctx, &remote, "alice").await;
    for user in [&yui, &rin] {
        let shared = [format!("http://{}/inbox", remote.host())];
        assert_eq!(known_inboxes(&ctx, user).await, shared);
        replace_key(&ctx, user).await;
        assert_eq!(told_of_the_key(&ctx, user).await, shared);
    }
}

/// An idle account that named no shared inbox: its own is the only way to its server.
#[tokio::test]
async fn an_idle_account_without_a_shared_inbox_leaves_its_own_known() {
    let ctx = start().await;
    let remote = Remote::start().await;
    remote.apart();
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    unfollow(&ctx, &yui, &remote).await;
    idle(&ctx, &remote, "alice").await;
    let own = [format!("{}/inbox", remote.actor("alice"))];
    assert_eq!(known_inboxes(&ctx, &yui).await, own);
    replace_key(&ctx, &yui).await;
    assert_eq!(told_of_the_key(&ctx, &yui).await, own);
}

/// A server whose accounts name one inbox, as their own and as the one they share, stays known when the account
/// that was written to is idle and dropped.
#[tokio::test]
async fn a_server_with_one_inbox_for_all_stays_known_when_its_account_is_dropped() {
    let ctx = start().await;
    let remote = Remote::start().await;
    remote.shares("alice", "/users/alice/inbox");
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    unfollow(&ctx, &yui, &remote).await;
    idle(&ctx, &remote, "alice").await;
    replace_key(&ctx, &yui).await;
    assert_eq!(told_of_the_key(&ctx, &yui).await, [format!("{}/inbox", remote.actor("alice"))]);
}

/// Two accounts of such a server follow, and one is deleted there: the other still follows, and its server is
/// told.
#[tokio::test]
async fn a_server_with_one_inbox_for_all_stays_known_when_one_of_its_accounts_is_deleted() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    for name in ["alice", "bob"] {
        follower(&ctx, &yui, &remote, name).await;
        sqlx::query("UPDATE federation_remote_actors SET inbox = shared_inbox WHERE uri = $1")
            .bind(remote.actor(name))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    published(&ctx, &yui).await;
    remote.leave("alice");
    let bye = remote.activity("alice", "Delete", &json!(remote.actor("alice")));
    assert_eq!(ctx.send(remote.signed("alice", "/ap/inbox", &bye)).await.status, 202);
    replace_key(&ctx, &yui).await;
    assert_eq!(told_of_the_key(&ctx, &yui).await, [format!("http://{}/inbox", remote.host())]);
}

/// Somebody liked a note and was written down at the inbox the server shared then. The server names another
/// since: it is told there, where its account is now.
#[tokio::test]
async fn an_account_that_liked_a_note_is_told_at_the_inbox_its_server_shares_now() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, yui.id).await.unwrap();
    let like = remote.activity("bob", "Like", &json!(format!("{HERE}/ap/notes/{note}")));
    assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &like)).await.status, 202);
    remote.shares("bob", "/sites/new/inbox");
    tell(&ctx, &remote, "bob").await;
    replace_key(&ctx, &yui).await;
    let told = told_of_the_key(&ctx, &yui).await;
    assert!(told.iter().any(|inbox| inbox.ends_with("/sites/new/inbox")), "{told:?}");
}

/// A follower without a shared inbox whose own inbox moved is told at the new one.
#[tokio::test]
async fn a_follower_whose_own_inbox_moved_is_told_at_the_new_one() {
    let ctx = start().await;
    let remote = Remote::start().await;
    remote.apart();
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    // What reading the account again writes when its server moved its inboxes.
    sqlx::query("UPDATE federation_remote_actors SET inbox = replace(inbox, '/users/', '/new/') WHERE uri = $1")
        .bind(remote.actor("alice"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    replace_key(&ctx, &yui).await;
    let told = told_of_the_key(&ctx, &yui).await;
    assert!(told.iter().any(|inbox| inbox.contains("/new/")), "{told:?}");
}

/// A follower from before the upgrade, known only by what the migration carried over, whose server stops naming a
/// shared inbox: it is told at its own.
#[tokio::test]
async fn a_follower_carried_over_is_told_where_it_is_when_its_server_shares_no_inbox_any_more() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    sqlx::query("DELETE FROM federation_deliveries WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let carried = carried_over(&ctx, &yui, 1, &[]).await;
    sqlx::query("DELETE FROM federation_known_to WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    for inbox in &carried {
        sqlx::query("INSERT INTO federation_known_to (user_id, inbox) VALUES ($1, $2)")
            .bind(yui.id)
            .bind(inbox)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    remote.apart();
    tell(&ctx, &remote, "alice").await;
    replace_key(&ctx, &yui).await;
    let told = told_of_the_key(&ctx, &yui).await;
    assert!(told.iter().any(|inbox| inbox.contains("/users/alice/")), "{told:?}");
}

/// As above, with a follower whose server moved its inboxes since anything was sent there: the edit and the farewell
/// both write the new address for the first time, and one waits for the other's row.
#[tokio::test]
async fn an_edit_to_a_new_address_while_federation_is_turned_off_stops_neither() {
    let ctx = start().await;
    let _counted = no_pass().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    let (note, _) = published(&ctx, &yui).await;
    remote.shares("alice", "/sites/new/inbox");
    tell(&ctx, &remote, "alice").await;
    let mut held = ctx.app.core.db.begin().await.unwrap();
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM federation_notes WHERE note_id = $1 FOR UPDATE")
        .bind(note)
        .fetch_one(&mut *held)
        .await
        .unwrap();
    let (edit, off, ()) = tokio::join!(
        ctx.fed.note_edited(note, yui.id, Some(1)),
        async {
            behind(&ctx, holder, 1).await;
            ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await
        },
        async {
            behind(&ctx, holder, 2).await;
            held.commit().await.unwrap();
        }
    );
    edit.unwrap();
    off.unwrap();
    pending_there(&ctx, &yui, &remote, "/sites/new/inbox", "delete_actor").await;
}

/// A server moved its inboxes, and federation is turned off and on before it took the `Update` with the new key: it is
/// told where it is now, as it was to be before.
#[tokio::test]
async fn a_server_that_moved_is_told_of_the_key_after_turning_off_and_on() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let (yui, _) = followed_from(&ctx, &[&remote]).await;
    remote.shares("alice", "/sites/new/inbox");
    tell(&ctx, &remote, "alice").await;
    replace_key(&ctx, &yui).await;
    let owed = told_of_the_key(&ctx, &yui).await;
    assert!(owed.iter().any(|inbox| inbox.ends_with("/sites/new/inbox")), "{owed:?}");
    for enabled in [false, true] {
        ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": enabled })).await.unwrap();
    }
    assert_eq!(told_of_the_key(&ctx, &yui).await, owed);
}

/// A server that took the farewell has nothing of the account. What one of its accounts did before (a like, a block)
/// does not make it known again, neither to the same actor turned on again nor to the next one.
#[tokio::test]
async fn a_server_that_took_the_farewell_is_not_told_of_a_later_key() {
    let ctx = start().await;
    let mut told = Vec::new();
    for (how, purged) in [("like", false), ("block", false), ("like", true), ("block", true)] {
        let remote = Remote::start().await;
        let yui = ctx.federating("yui").await;
        let activity = if how == "like" {
            let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
            ctx.fed.note_posted(note, yui.id).await.unwrap();
            remote.activity("bob", "Like", &json!(format!("{HERE}/ap/notes/{note}")))
        } else {
            remote.activity("bob", "Block", &json!(ctx.actor_url(&yui).await))
        };
        assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &activity)).await.status, 202);
        ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": false })).await.unwrap();
        assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
        assert!(known_to(&ctx, &yui).await.is_empty(), "it took the farewell");
        if purged {
            sqlx::query("UPDATE federation_accounts SET disabled_at = now() - interval '2 days' WHERE user_id = $1")
                .bind(yui.id)
                .execute(&ctx.app.core.db)
                .await
                .unwrap();
            ctx.purge().await;
        }
        ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": true })).await.unwrap();
        replace_key(&ctx, &yui).await;
        if !told_of_the_key(&ctx, &yui).await.is_empty() {
            told.push((how, purged));
        }
    }
    assert!(told.is_empty(), "told after the farewell: {told:?}");
}

/// Federation was turned off and on before the farewell reached a server that liked a note: it still has the account,
/// and its account is still at hand here. Its server shares another inbox since: it is told of the next key there.
#[tokio::test]
async fn a_server_the_farewell_never_reached_is_told_where_it_moved_afterwards() {
    let ctx = start().await;
    let mut missed = Vec::new();
    for how in ["like", "block"] {
        let remote = Remote::start().await;
        let yui = ctx.federating("yui").await;
        let activity = if how == "like" {
            let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
            ctx.fed.note_posted(note, yui.id).await.unwrap();
            remote.activity("bob", "Like", &json!(format!("{HERE}/ap/notes/{note}")))
        } else {
            remote.activity("bob", "Block", &json!(ctx.actor_url(&yui).await))
        };
        assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &activity)).await.status, 202);
        for enabled in [false, true] {
            ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": enabled })).await.unwrap();
        }
        remote.shares("bob", "/sites/new/inbox");
        tell(&ctx, &remote, "bob").await;
        replace_key(&ctx, &yui).await;
        let told = told_of_the_key(&ctx, &yui).await;
        if !told.iter().any(|inbox| inbox.ends_with("/sites/new/inbox")) {
            missed.push((how, told));
        }
    }
    assert!(missed.is_empty(), "not told where it is now: {missed:?}");
}

/// A server that only liked a note moved its inboxes, the key is replaced, and the account moves away before that server
/// took the `Update`: the one that takes its place goes where the server is now, too, with the move in it. Whichever
/// address answers first is told with the key the server knows, the other with the new one, once that is stored.
#[tokio::test]
async fn a_server_that_moved_is_told_of_the_key_when_the_account_moves_away() {
    let ctx = start().await;
    for new_address_first in [true, false] {
        let (remote, new) = (Remote::start().await, Remote::start().await);
        let yui = ctx.federating("yui").await;
        let old_key = key_of(&ctx, &yui).await;
        let note = ctx.post(&yui, "おしらせ", "VISIBILITY_PUBLIC").await;
        ctx.fed.note_posted(note, yui.id).await.unwrap();
        let like = remote.activity("bob", "Like", &json!(format!("{HERE}/ap/notes/{note}")));
        assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &like)).await.status, 202);
        remote.shares("bob", "/sites/new/inbox");
        tell(&ctx, &remote, "bob").await;
        let new_key = replace_key(&ctx, &yui).await;
        new.alias("yui", &ctx.actor_url(&yui).await);
        let key_alone = pending_to(&ctx, &yui, &remote, "update_actor").await;
        ctx.rpc("MoveAccount", Some(&yui), json!({ "account": new.actor("yui") })).await.unwrap();
        // What told of the key alone is not sent any more; what says the move goes to both addresses.
        for id in key_alone {
            assert!(matches!(deliver(&ctx, id).await, Outcome::Cancelled(_)));
        }
        let there = pending_there(&ctx, &yui, &remote, "/sites/new/inbox", "update_actor").await;
        let mut updates = pending_to(&ctx, &yui, &remote, "update_actor").await;
        assert_eq!(updates.len(), 2);
        updates.sort_by_key(|id| (*id == there) != new_address_first);
        assert_eq!(deliver(&ctx, updates[0]).await, Outcome::Delivered);
        assert!(waits(&deliver(&ctx, updates[1]).await), "the server is storing the key");
        ctx.time_passes(&yui).await;
        assert_eq!(deliver(&ctx, updates[1]).await, Outcome::Delivered);
        let told: Vec<_> = remote.received().into_iter().filter(|got| got.path == "/sites/new/inbox").collect();
        assert_eq!(told.len(), 1, "the new address is told once");
        let update = told[0].activity();
        assert!(update["object"]["movedTo"].is_string());
        assert_eq!(update["object"]["publicKey"]["publicKeyPem"], new_key);
        assert!(told[0].signed_by(if new_address_first { &old_key } else { &new_key }));
    }
}

/// A server blocks the account while its key is being replaced, and that is stored just when the servers to tell are
/// read: it is told, whichever of the two things read about it came first.
#[tokio::test]
async fn a_server_heard_from_while_the_servers_are_read_is_told() {
    let ctx = start().await;
    let yui = ctx.federating("yui").await;
    let host = format!("late-{}.example", yui.id.simple());
    stored(&ctx, &host, "bob", true, 0).await;
    let mut late = alone_with(&ctx.app.core.db, "federation_blocked_by").await;
    let ((), ()) = tokio::join!(
        async {
            replace_key(&ctx, &yui).await;
        },
        async {
            reads_who_is_linked(&ctx, &mut late).await;
            // What a `Block` writes (`Federation::blocked_by`).
            for sql in [
                "INSERT INTO federation_blocked_by (user_id, actor_uri) SELECT $1, uri FROM federation_remote_actors WHERE host = $2",
                "INSERT INTO federation_known_to (user_id, inbox) SELECT $1, shared_inbox FROM federation_remote_actors WHERE host = $2",
            ] {
                sqlx::query(sql).bind(yui.id).bind(&host).execute(&mut *late).await.unwrap();
            }
            late.commit().await.unwrap();
        }
    );
    let told = told_of_the_key(&ctx, &yui).await;
    assert!(told.iter().any(|inbox| inbox.contains(&host)), "{told:?}");
}

/// Returns when somebody waits for `holder` with the statement that reads which accounts elsewhere are linked.
async fn reads_who_is_linked(ctx: &Ctx, holder: &mut sqlx::PgConnection) {
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid()").fetch_one(holder).await.unwrap();
    for _ in 0..600 {
        let waits: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM pg_stat_activity
                            WHERE $1 = ANY(pg_blocking_pids(pid)) AND query LIKE 'WITH linked AS%')",
        )
        .bind(holder)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
        if waits {
            return;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    panic!("nobody read who is linked");
}

/// Told again at both its inboxes after federation was turned off and on, a server has the key once one of them took it,
/// whichever answers first, as when the key was replaced.
#[tokio::test]
async fn told_again_at_two_inboxes_a_server_has_the_key_when_one_takes_it() {
    let ctx = start().await;
    for refusal_first in [true, false] {
        let (remote, yui, old) = followed_and_blocked(&ctx).await;
        replace_key(&ctx, &yui).await;
        for enabled in [false, true] {
            ctx.rpc("UpdateFederationSettings", Some(&yui), json!({ "enabled": enabled })).await.unwrap();
        }
        let taken = pending_at(&ctx, &yui, "alice", "update_actor").await;
        let refused = pending_at(&ctx, &yui, "bob", "update_actor").await;
        if refusal_first {
            assert!(matches!(deliver(&ctx, refused).await, Outcome::Failed(_)));
            assert_eq!(kept(&ctx, &yui).await, 1, "the other inbox is still to be told with it");
        }
        assert_eq!(deliver(&ctx, taken).await, Outcome::Delivered);
        assert!(remote.received().pop().unwrap().signed_by(&old));
        assert_eq!(kept(&ctx, &yui).await, 0);
        if !refusal_first {
            assert!(waits(&deliver(&ctx, refused).await), "it is storing the key");
            ctx.time_passes(&yui).await;
            assert!(matches!(deliver(&ctx, refused).await, Outcome::Failed(_)));
            assert_eq!(kept(&ctx, &yui).await, 0);
        }
    }
}
