//! What accounts had to say to a server while nothing could be sent there (staff suspended it, or the switch for
//! federation was off) is told once when it can be.
use serde_json::{Value, json};
use tokuly_core::jobs::JobKind;
use tokuly_federation::{Federation, FederationConfig, delivery::Outcome};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::{
    common::*,
    keys::{kept, key_of, known_at, known_to, replace_key},
};

/// A decision about a server; `UNSPECIFIED`: there is none any more.
async fn decide(ctx: &Ctx, staff: &TestUser, host: &str, policy: &str) {
    let decision = json!({ "host": host, "policy": format!("INSTANCE_POLICY_{policy}"), "reason": "スパム" });
    ctx.admin("SetInstancePolicy", Some(staff), decision).await.unwrap();
    ctx.clear_away(host).await;
}

/// The server is let back while no pass runs: one that began before and tells it is followed by one that tells it again.
async fn let_back(ctx: &Ctx, staff: &TestUser, host: &str) {
    let _none = no_pass().await;
    decide(ctx, staff, host, "UNSPECIFIED").await;
}

async fn followed(ctx: &Ctx, name: &str, remote: &Remote) -> TestUser {
    let user = ctx.federating(name).await;
    follower(ctx, &user, remote, "alice").await;
    user
}

async fn turn(ctx: &Ctx, user: &TestUser, on: bool) {
    ctx.rpc("UpdateFederationSettings", Some(user), json!({ "enabled": on })).await.unwrap();
}

/// What `remote` got of `actor` since the first `before` requests.
fn heard(remote: &Remote, before: usize, actor: &str) -> Vec<Received> {
    remote.received().split_off(before).into_iter().filter(|got| got.activity()["actor"] == actor).collect()
}

/// The one thing it got.
async fn heard_once(ctx: &Ctx, remote: &Remote, before: usize, user: &TestUser) -> (Received, Value) {
    let mut got = heard(remote, before, &ctx.actor_url(user).await);
    assert_eq!(got.len(), 1, "{:?}", got.iter().map(Received::activity).collect::<Vec<_>>());
    let got = got.remove(0);
    let activity = got.activity();
    (got, activity)
}

/// Days go by for everything that is kept of the account for a time.
async fn days_pass(ctx: &Ctx, user: &TestUser) {
    for sql in [
        "UPDATE federation_accounts SET disabled_at = disabled_at - interval '9 days' WHERE user_id = $1",
        "UPDATE federation_key_handovers SET owed_since = owed_since - interval '1 day' WHERE user_id = $1",
    ] {
        sqlx::query(sql).bind(user.id).execute(&ctx.app.core.db).await.unwrap();
    }
    ctx.purge().await;
}

#[tokio::test]
async fn a_server_that_is_let_back_hears_once_how_every_account_stands() {
    let ctx = start().await;
    let (remote, new) = (Remote::start().await, Remote::start().await);
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let [rekeyed, suspended, left, moved, same, gone] = [
        followed(&ctx, "rekeyed", &remote).await,
        followed(&ctx, "suspended", &remote).await,
        followed(&ctx, "left", &remote).await,
        followed(&ctx, "moved", &remote).await,
        followed(&ctx, "same", &remote).await,
        followed(&ctx, "gone", &remote).await,
    ];
    let everyone = [&rekeyed, &suspended, &left, &moved, &same, &gone];
    let (note, _) = published(&ctx, &rekeyed).await;
    let (left_actor, gone_actor) = (ctx.actor_url(&left).await, ctx.actor_url(&gone).await);
    turn(&ctx, &gone, false).await;
    for user in everyone {
        ctx.deliver_all(user).await;
    }
    assert!(known_to(&ctx, &gone).await.is_empty());
    let olds = [key_of(&ctx, &rekeyed).await, key_of(&ctx, &left).await];

    // One key was replaced just before: its `Update` still waits.
    replace_key(&ctx, &rekeyed).await;
    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    let profiles: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM federation_deliveries WHERE user_id = $1 AND status = 'cancelled' AND activity ? 'object'",
    )
    .bind(rekeyed.id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(profiles, 0, "of an `Update` that will not go the profile is not kept");
    let before = remote.received().len();
    let key = replace_key(&ctx, &rekeyed).await;
    replace_key(&ctx, &left).await;
    turn(&ctx, &left, false).await;
    ctx.set_banned(&suspended, true).await;
    ctx.account_event(&suspended, "banned").await;
    new.alias("moved", &ctx.actor_url(&moved).await);
    ctx.rpc("MoveAccount", Some(&moved), json!({ "account": new.actor("moved") })).await.unwrap();
    for user in everyone {
        ctx.deliver_all(user).await;
        assert!(ctx.pending(user).await.is_empty(), "nothing is kept waiting");
        days_pass(&ctx, user).await;
        days_pass(&ctx, user).await;
        days_pass(&ctx, user).await;
    }
    let guard = only_pass().await;
    ctx.fed.tell_missed().await.unwrap();
    drop(guard);
    for user in everyone {
        assert!(ctx.pending(user).await.is_empty());
    }
    // The farewell alone goes to a suspended server, in words it can check.
    assert_eq!(remote.received().len(), before + 1, "nothing else while it is suspended");
    let farewell = heard(&remote, before, &left_actor).remove(0);
    let said = farewell.activity();
    assert_eq!((&said["type"], &said["object"]), (&json!("Delete"), &json!(left_actor)));
    assert!(farewell.signed_by(&olds[1]));
    assert!(known_to(&ctx, &left).await.is_empty(), "taken, as any farewell");
    // A note that is gone is told all the same, and waits for nothing that will not go.
    assert_eq!(deleted(&ctx, &rekeyed, note).await, ["delete"]);
    assert!(ctx.pending(&rekeyed).await.is_empty());
    let before = remote.received().len();

    let_back(&ctx, &staff, &remote.host()).await;
    for _ in 0..2 {
        for user in everyone {
            tell_missed(&ctx, user).await;
            ctx.time_passes(user).await;
            ctx.deliver_all(user).await;
        }
    }
    // The withdrawal goes once more, after that: the server could not check it before.
    let heard_of = heard(&remote, before, &ctx.actor_url(&rekeyed).await);
    let [sent, withdrawal] = &heard_of[..] else { panic!("{} things", heard_of.len()) };
    assert!(withdrawal.activity()["type"] == "Delete" && withdrawal.signed_by(&key));
    let update = sent.activity();
    assert_eq!((&update["type"], &update["object"]["publicKey"]["publicKeyPem"]), (&json!("Update"), &json!(key)));
    assert!(sent.signed_by(&olds[0]), "in words it can check");
    let (_, update) = heard_once(&ctx, &remote, before, &suspended).await;
    assert_eq!((&update["type"], &update["object"]["suspended"]), (&json!("Update"), &json!(true)));
    let (_, update) = heard_once(&ctx, &remote, before, &moved).await;
    assert_eq!((&update["type"], &update["object"]["movedTo"]), (&json!("Update"), &json!(new.actor("moved"))));
    let (_, update) = heard_once(&ctx, &remote, before, &same).await;
    assert_eq!(update["type"], "Update");
    for actor in [&left_actor, &gone_actor] {
        assert!(heard(&remote, before, actor).is_empty(), "it took the farewell before");
    }
    for user in [&rekeyed, &left] {
        assert_eq!(kept(&ctx, user).await, 0);
    }
    // What follows is signed with the new key.
    follower(&ctx, &rekeyed, &remote, "alice").await;
    published(&ctx, &rekeyed).await;
    assert!(remote.received().pop().unwrap().signed_by(&key));
}

/// Nothing of an erased account is kept for a server because it is suspended: neither its key, nor the replaced one that
/// server knows, nor the address.
#[tokio::test]
async fn an_erased_account_says_farewell_to_a_suspended_server_at_once_and_is_not_kept_for_it() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = followed(&ctx, "yui", &remote).await;
    let actor = ctx.actor_url(&yui).await;
    let old = key_of(&ctx, &yui).await;
    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    replace_key(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    let before = remote.received().len();
    for _ in 0..4 {
        days_pass(&ctx, &yui).await;
    }
    assert_eq!([missed(&ctx, &yui).await, kept(&ctx, &yui).await], [1, 1], "what telling it takes");
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.account_event(&yui, "deleted").await;
    // Suspended once more while it waits: that cancels what waits, but not this.
    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    assert_eq!(ctx.deliver_all(&yui).await, ["delete_actor"]);
    let sent = remote.received().split_off(before);
    assert_eq!(sent.len(), 1);
    assert_eq!((&sent[0].activity()["type"], &sent[0].activity()["object"]), (&json!("Delete"), &json!(actor)));
    assert!(sent[0].signed_by(&old));
    days_pass(&ctx, &yui).await;
    assert_eq!(stored_of(&ctx, &yui).await, [0, 0, 0]);
}

/// A farewell that a suspended server does not take is given up on like any other.
#[tokio::test]
async fn an_erased_account_whose_farewell_a_suspended_server_refused_is_not_kept_either() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let host = format!("{}.example", yui.id.simple());
    known_at(&ctx, &yui, &host, &["/inbox"]).await;
    decide(&ctx, &staff, &host, "SUSPEND").await;
    replace_key(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    assert_eq!([missed(&ctx, &yui).await, kept(&ctx, &yui).await], [1, 1]);
    turn(&ctx, &yui, false).await;
    sqlx::query(
        "UPDATE federation_deliveries SET status = 'failed', completed_at = now() WHERE user_id = $1 AND kind = 'delete_actor'",
    )
    .bind(yui.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    // An `Update` that was on its way settles last: a mark of an account that is off keeps nothing.
    sqlx::query("UPDATE federation_known_to SET missed_since = now() WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    days_pass(&ctx, &yui).await;
    assert_eq!(stored_of(&ctx, &yui).await, [0, 0, 0]);
}

/// The account's row with its key, its replaced keys, and where it is known.
async fn stored_of(ctx: &Ctx, user: &TestUser) -> [i64; 3] {
    let (account, former, known) = sqlx::query_as(
        "SELECT (SELECT count(*) FROM federation_accounts WHERE user_id = $1),
                (SELECT count(*) FROM federation_former_keys WHERE user_id = $1),
                (SELECT count(*) FROM federation_known_to WHERE user_id = $1)",
    )
    .bind(user.id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    [account, former, known]
}

/// This server with the operator's switch off.
fn switched_off(ctx: &Ctx) -> Federation {
    let cfg = FederationConfig { enabled: false, allow_loopback: true, ..Default::default() };
    Federation::new(ctx.app.core.clone(), ctx.app.identity.clone(), cfg).unwrap()
}

/// A profile changed while the switch is off, however often, is told once as it reads when the switch is on again; one
/// nobody outside sees change is not.
#[tokio::test]
async fn a_profile_changed_while_the_switch_is_off_is_told_when_it_is_on_again() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let off = switched_off(&ctx);
    let (yui, same) = (followed(&ctx, "yui", &remote).await, followed(&ctx, "same", &remote).await);
    for user in [&yui, &same] {
        ctx.fed.announce_profile(user.id).await.unwrap();
        ctx.deliver_all(user).await;
    }
    let before = remote.received().len();
    let guard = only_pass().await;
    let changed = async |user: &TestUser| {
        let event = tokuly_core::events::Event {
            id: Uuid::now_v7(),
            topic: "identity.user.updated".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": user.id }),
        };
        off.on_profile_event(&event).await.unwrap();
        let waits = ctx.app.job_waits(JobKind::worker("federation.announce_profile"), user.id).await;
        assert!(waits, "the job is what tells");
        off.announce_profile(user.id).await.unwrap();
        for (id, ..) in ctx.pending(user).await {
            assert_eq!(off.deliver(id).await.unwrap(), Some(Outcome::Cancelled("the server does not federate")));
        }
    };
    for name in ["ゆい", "ゆいゆい"] {
        let _: Value = ctx
            .app
            .call("tokuly.identity.v1.AccountService/UpdateProfile", Some(&yui), &json!({ "displayName": name }))
            .await
            .unwrap();
        changed(&yui).await;
    }
    changed(&same).await;
    off.tell_missed().await.unwrap();
    assert_eq!([missed(&ctx, &yui).await, missed(&ctx, &same).await], [1, 0]);
    assert_eq!(remote.received().len(), before);
    drop(guard);
    for _ in 0..2 {
        for user in [&yui, &same] {
            tell_missed(&ctx, user).await;
            ctx.deliver_all(user).await;
        }
    }
    let (_, update) = heard_once(&ctx, &remote, before, &yui).await;
    assert_eq!((&update["type"], &update["object"]["name"]), (&json!("Update"), &json!("ゆいゆい")));
    assert!(heard(&remote, before, &ctx.actor_url(&same).await).is_empty());
}

#[tokio::test]
async fn what_the_switch_cancelled_is_told_once_when_it_is_on_again() {
    let ctx = start().await;
    let (remote, new) = (Remote::start().await, Remote::start().await);
    let off = switched_off(&ctx);
    let [rekeyed, suspended, moved, left] = [
        followed(&ctx, "rekeyed", &remote).await,
        followed(&ctx, "suspended", &remote).await,
        followed(&ctx, "moved", &remote).await,
        followed(&ctx, "left", &remote).await,
    ];
    let everyone = [&rekeyed, &suspended, &moved, &left];
    let old = key_of(&ctx, &rekeyed).await;
    let before = remote.received().len();
    let key = replace_key(&ctx, &rekeyed).await;
    ctx.set_banned(&suspended, true).await;
    ctx.account_event(&suspended, "banned").await;
    new.alias("moved", &ctx.actor_url(&moved).await);
    ctx.rpc("MoveAccount", Some(&moved), json!({ "account": new.actor("moved") })).await.unwrap();
    turn(&ctx, &left, false).await;
    // All queued, and none sent when the switch goes off.
    let guard = only_pass().await;
    for user in everyone {
        for (id, kind, _) in ctx.pending(user).await {
            let outcome = off.deliver(id).await.unwrap().unwrap();
            let expected = match kind.as_str() {
                "delete_actor" => Outcome::Delivered,
                _ => Outcome::Cancelled("the server does not federate"),
            };
            assert_eq!(outcome, expected);
        }
    }
    assert_eq!([missed(&ctx, &rekeyed).await, missed(&ctx, &left).await], [1, 0]);
    off.tell_missed().await.unwrap();
    assert_eq!(missed(&ctx, &rekeyed).await, 1, "still off");
    drop(guard);
    ctx.purge().await;
    assert_eq!(kept(&ctx, &rekeyed).await, 1);

    for _ in 0..2 {
        for user in everyone {
            tell_missed(&ctx, user).await;
            ctx.deliver_all(user).await;
        }
    }
    let (sent, update) = heard_once(&ctx, &remote, before, &rekeyed).await;
    assert!(sent.signed_by(&old) && update["object"]["publicKey"]["publicKeyPem"] == key);
    assert_eq!(heard_once(&ctx, &remote, before, &suspended).await.1["object"]["suspended"], true);
    assert_eq!(heard_once(&ctx, &remote, before, &moved).await.1["object"]["movedTo"], new.actor("moved"));
    assert_eq!(heard_once(&ctx, &remote, before, &left).await.1["type"], "Delete");
}

/// What is said anyway before the pass comes says everything: the pass has nothing to add.
#[tokio::test]
async fn an_update_queued_before_the_pass_is_the_one_that_tells() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = followed(&ctx, "yui", &remote).await;
    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    replace_key(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    let _alone = only_pass().await;
    assert_eq!(missed(&ctx, &yui).await, 1);
    // Marked again by the pass that finds the server let back, so that one has been.
    decide(&ctx, &staff, &remote.host(), "UNSPECIFIED").await;
    sqlx::query("UPDATE federation_instances SET let_back_at = NULL WHERE host = $1")
        .bind(remote.host())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let before = remote.received().len();
    replace_key(&ctx, &yui).await;
    assert_eq!(missed(&ctx, &yui).await, 0);
    ctx.fed.tell_missed().await.unwrap();
    ctx.deliver_all(&yui).await;
    heard_once(&ctx, &remote, before, &yui).await;
}

async fn queued(ctx: &Ctx, user: &TestUser, host: &str) -> i64 {
    sqlx::query_scalar(
        "SELECT count(*) FROM federation_deliveries WHERE user_id = $1 AND inbox LIKE 'https://' || $2 || '/%'",
    )
    .bind(user.id)
    .bind(host)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

#[tokio::test]
async fn an_account_known_at_many_addresses_is_told_over_several_passes_and_two_at_once_tell_once() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let host = format!("{}.example", Uuid::now_v7().simple());
    sqlx::query(
        "INSERT INTO federation_known_to (user_id, inbox)
         SELECT $1, 'https://' || $2 || '/users/' || n || '/inbox' FROM generate_series(1, 3000) n",
    )
    .bind(yui.id)
    .bind(&host)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    // One pass at a time from here on, but for the two of this test.
    let _alone = only_pass().await;
    decide(&ctx, &staff, &host, "SUSPEND").await;
    decide(&ctx, &staff, &host, "UNSPECIFIED").await;
    assert_eq!(queued(&ctx, &yui, &host).await, 0, "not in the request");
    let mut sizes = Vec::new();
    while queued(&ctx, &yui, &host).await < 3000 {
        let before = queued(&ctx, &yui, &host).await;
        let (one, other) = tokio::join!(ctx.fed.tell_missed(), ctx.fed.tell_missed());
        one.unwrap();
        other.unwrap();
        sizes.push(queued(&ctx, &yui, &host).await - before);
    }
    // Two passes that look one after the other are two turns.
    assert!(sizes.len() >= 3 && sizes.iter().all(|size| (0..=1000).contains(size)), "{sizes:?}");
    ctx.fed.tell_missed().await.unwrap();
    let (all, addresses): (i64, i64) = sqlx::query_as(
        "SELECT count(*), count(DISTINCT inbox) FROM federation_deliveries WHERE user_id = $1 AND kind = 'update_actor'",
    )
    .bind(yui.id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!((all, addresses), (3000, 3000));
    assert_eq!(missed(&ctx, &yui).await, 0);
}

/// A pass that comes late to a server another one has seen to by then marks nothing there again.
#[tokio::test]
async fn of_two_passes_at_once_one_marks_the_addresses_of_a_server_that_was_let_back() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let host = format!("{}.example", Uuid::now_v7().simple());
    known_at(&ctx, &yui, &host, &["/inbox"]).await;
    let _alone = only_pass().await;
    decide(&ctx, &staff, &host, "SUSPEND").await;
    decide(&ctx, &staff, &host, "UNSPECIFIED").await;
    // The other pass: it has the server, and has told everyone when it is done.
    let mut other = ctx.app.core.db.begin().await.unwrap();
    let pid: i32 = sqlx::query_scalar("SELECT pg_backend_pid()").fetch_one(&mut *other).await.unwrap();
    let sees_to_it = "UPDATE federation_instances SET let_back_at = NULL WHERE host = $1";
    sqlx::query(sees_to_it).bind(&host).execute(&mut *other).await.unwrap();
    let ends = async {
        let waits = "SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE $1 = ANY(pg_blocking_pids(pid)))";
        while !sqlx::query_scalar::<_, bool>(waits).bind(pid).fetch_one(&ctx.app.core.db).await.unwrap() {
            tokio::time::sleep(std::time::Duration::from_millis(5)).await;
        }
        other.commit().await.unwrap();
    };
    let both = async { tokio::join!(ctx.fed.tell_missed(), ends) };
    let (late, ()) = tokio::time::timeout(std::time::Duration::from_secs(60), both).await.expect("it waits");
    late.unwrap();
    assert_eq!(missed(&ctx, &yui).await, 0);
    assert_eq!(queued(&ctx, &yui, &host).await, 0, "the other one told");
}

/// A decision covers the names below a server, and a name is one however it is written.
#[tokio::test]
async fn a_name_that_another_decision_suspends_is_told_when_that_ends() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let label = Uuid::now_v7().simple().to_string();
    let domain = format!("{label}.example");
    let [open, closed, spelled, beside] =
        [format!("a.{domain}"), format!("b.{domain}"), format!("とくりー.{domain}"), format!("not{domain}")];
    for host in [&open, &closed, &spelled, &beside] {
        known_at(&ctx, &yui, host, &["/inbox"]).await;
    }
    let _alone = only_pass().await;
    decide(&ctx, &staff, &domain, "SUSPEND").await;
    decide(&ctx, &staff, &closed, "SUSPEND").await;
    decide(&ctx, &staff, &domain, "UNSPECIFIED").await;
    let told = async || {
        ctx.fed.tell_missed().await.unwrap();
        let mut told = Vec::new();
        for host in [&open, &closed, &spelled, &beside] {
            told.push(queued(&ctx, &yui, host).await);
        }
        told
    };
    assert_eq!(told().await, [1, 0, 1, 0]);
    decide(&ctx, &staff, &closed, "SILENCE").await;
    assert_eq!(told().await, [1, 1, 1, 0]);
}

/// One account that cannot be told keeps no other from its turn, and has its own behind them.
#[tokio::test]
async fn an_account_that_fails_keeps_no_other_from_hearing() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let host = format!("{}.example", Uuid::now_v7().simple());
    let (fails, other) = (ctx.federating("a").await, ctx.federating("b").await);
    for user in [&fails, &other] {
        known_at(&ctx, user, &host, &["/inbox"]).await;
    }
    let _alone = only_pass().await;
    // Its key is still to be told there: a row the pass changes.
    replace_key(&ctx, &fails).await;
    decide(&ctx, &staff, &host, "SUSPEND").await;
    decide(&ctx, &staff, &host, "UNSPECIFIED").await;
    ctx.app.refuse_changes("federation_key_handovers", "user_id", fails.id).await;
    // A withdrawal is owed there: not before what it cannot say.
    sqlx::query(
        "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, batch, status)
         VALUES ($1, 'delete', $2, 'https://' || $2 || '/inbox', '{}', uuidv7(), 'owed')",
    )
    .bind(fails.id)
    .bind(&host)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    ctx.fed.tell_missed().await.unwrap_err();
    assert!(ctx.pending(&fails).await.is_empty());
    assert_eq!(ctx.pending(&other).await.len(), 1);
    assert_eq!([missed(&ctx, &fails).await, missed(&ctx, &other).await], [1, 0]);
    // Not in the way of the other tests.
    for sql in [
        "DELETE FROM federation_deliveries WHERE user_id = $1",
        "DELETE FROM federation_known_to WHERE user_id = $1",
        "DELETE FROM federation_key_handovers WHERE user_id = $1",
    ] {
        sqlx::query(sql).bind(fails.id).execute(&ctx.app.core.db).await.unwrap();
    }
}

/// What was missed before there was a mark, as far as it is known.
#[tokio::test]
async fn servers_let_back_before_and_what_the_switch_cancelled_before_are_carried_over() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let host = |name: &str| format!("{name}.{}.example", yui.id.simple());
    let _alone = only_pass().await;
    for (name, then) in [("back", "UNSPECIFIED"), ("closed", "SUSPEND")] {
        decide(&ctx, &staff, &host(name), "SUSPEND").await;
        decide(&ctx, &staff, &host(name), then).await;
    }
    decide(&ctx, &staff, &host("silenced"), "SILENCE").await;
    for name in ["cancelled", "told"] {
        known_at(&ctx, &yui, &host(name), &["/inbox"]).await;
        sqlx::query(
            "INSERT INTO federation_deliveries (user_id, kind, activity_id, inbox, activity, batch, status, last_error)
             VALUES ($1, 'update_actor', $2, 'https://' || $2 || '/inbox', '{}', uuidv7(), $3, $4)",
        )
        .bind(yui.id)
        .bind(host(name))
        .bind(if name == "told" { "delivered" } else { "cancelled" })
        .bind(if name == "told" { "" } else { "the server does not federate" })
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    }
    let mut tx = alone_with(
        &ctx.app.core.db,
        "federation_known_to, federation_instances, federation_instance_actions, federation_deliveries",
    )
    .await;
    sqlx::raw_sql(concat!(
        "ALTER TABLE federation_known_to DROP COLUMN missed_since; ALTER TABLE federation_instances DROP COLUMN let_back_at;",
        include_str!("../../../../migrations/2640_federation_missed.sql")
    ))
    .execute(&mut *tx)
    .await
    .unwrap();
    let back: Vec<String> = sqlx::query_scalar(
        "SELECT host FROM federation_instances WHERE let_back_at IS NOT NULL AND host LIKE '%' || $1 || '%'",
    )
    .bind(yui.id.simple().to_string())
    .fetch_all(&mut *tx)
    .await
    .unwrap();
    let marked: Vec<String> =
        sqlx::query_scalar("SELECT inbox FROM federation_known_to WHERE user_id = $1 AND missed_since IS NOT NULL")
            .bind(yui.id)
            .fetch_all(&mut *tx)
            .await
            .unwrap();
    tx.rollback().await.unwrap();
    assert_eq!(back, [host("back")]);
    assert_eq!(marked, [format!("https://{}/inbox", host("cancelled"))]);
}

/// How the deliveries of `note`'s withdrawal stand.
async fn withdrawal(ctx: &Ctx, note: Uuid) -> String {
    sqlx::query_scalar("SELECT status FROM federation_deliveries WHERE note_id = $1 AND kind = 'delete'")
        .bind(note)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// The pass, and everything that goes after it.
async fn all_is_told(ctx: &Ctx, user: &TestUser) {
    for _ in 0..3 {
        tell_missed(ctx, user).await;
        ctx.time_passes(user).await;
        ctx.deliver_all(user).await;
    }
    assert!(ctx.pending(user).await.is_empty());
}

/// A key is replaced while a server is suspended, and then a note is deleted that it holds. Misskey answers before it
/// looks at the signature, Mastodon refuses: neither has done what it was told.
#[tokio::test]
async fn a_withdrawal_a_suspended_server_could_not_check_goes_again_when_it_knows_the_key() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    for refuses in [false, true] {
        let remote = Remote::start().await;
        let yui = followed(&ctx, if refuses { "yui" } else { "ren" }, &remote).await;
        let (note, _) = published(&ctx, &yui).await;
        let old = key_of(&ctx, &yui).await;
        ctx.all_is_worked_through(&yui).await;
        decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
        let before = remote.received().len();
        replace_key(&ctx, &yui).await;
        // Not told of the second one either.
        let new = replace_key(&ctx, &yui).await;
        ctx.deliver_all(&yui).await;
        if refuses {
            remote.believe(&old);
        }
        assert_eq!(deleted(&ctx, &yui, note).await, ["delete"]);
        assert_eq!(remote.received().len(), before + usize::from(!refuses), "at once");
        assert_eq!(withdrawal(&ctx, note).await, "owed");
        // However long that lasts.
        for _ in 0..3 {
            days_pass(&ctx, &yui).await;
        }
        sqlx::query("UPDATE federation_deliveries SET created_at = created_at - interval '30 days' WHERE user_id = $1")
            .bind(yui.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        ctx.purge().await;
        assert!(ctx.pending(&yui).await.is_empty());
        assert_eq!(withdrawal(&ctx, note).await, "owed");

        let_back(&ctx, &staff, &remote.host()).await;
        let before = remote.received().len();
        tell_missed(&ctx, &yui).await;
        let queued: Vec<String> = ctx.pending(&yui).await.into_iter().map(|(_, kind, _)| kind).collect();
        assert_eq!(queued.len(), 2, "{queued:?}");
        for (id, kind, _) in ctx.pending(&yui).await.into_iter().rev() {
            let outcome = ctx.fed.deliver(id).await.unwrap().unwrap();
            assert_eq!(matches!(outcome, Outcome::Waits(_)), kind == "delete", "whichever is tried first: {outcome:?}");
        }
        remote.believe(&new);
        all_is_told(&ctx, &yui).await;
        let heard = heard(&remote, before, &ctx.actor_url(&yui).await);
        let [update, delete] = &heard[..] else { panic!("{} things", heard.len()) };
        assert!(update.activity()["type"] == "Update" && update.signed_by(&old));
        assert!(delete.activity()["type"] == "Delete" && delete.signed_by(&new));
        assert!(delete.activity()["object"].to_string().contains(&note.to_string()));
        // Sent long ago as far as the database knows, it goes with the next pass of any test.
        let left =
            sqlx::query_scalar("SELECT status FROM federation_deliveries WHERE note_id = $1 AND kind = 'delete'");
        let left: Option<String> = left.bind(note).fetch_optional(&ctx.app.core.db).await.unwrap();
        assert!(left.is_none_or(|status| status == "delivered"));
    }
}

#[tokio::test]
async fn a_withdrawal_a_suspended_server_can_check_or_never_got_is_like_any_other() {
    let ctx = start_with(FederationConfig { max_attempts: 2, ..config() }).await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, "yui", &remote).await;
    let (known, _) = published(&ctx, &yui).await;
    let (away, _) = published(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    deleted(&ctx, &yui, known).await;
    assert_eq!(withdrawal(&ctx, known).await, "delivered", "it has the key");
    replace_key(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    remote.away(true);
    deleted(&ctx, &yui, away).await;
    assert_eq!(withdrawal(&ctx, away).await, "retrying");
    ctx.time_passes(&yui).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(withdrawal(&ctx, away).await, "owed", "not given up on while it cannot be told");
}

/// Mastodon does not read a key again that it has for less than a day.
#[tokio::test]
async fn a_withdrawal_refused_for_its_signature_is_tried_again() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, "yui", &remote).await;
    let (note, _) = published(&ctx, &yui).await;
    remote.believe("another");
    deleted(&ctx, &yui, note).await;
    assert_eq!(withdrawal(&ctx, note).await, "retrying");
    remote.believe(&key_of(&ctx, &yui).await);
    ctx.time_passes(&yui).await;
    ctx.deliver_all(&yui).await;
    assert_eq!(withdrawal(&ctx, note).await, "delivered");
}

#[tokio::test]
async fn an_owed_withdrawal_stands_when_the_note_is_back_and_ends_with_the_account() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let remote = Remote::start().await;
    let (yui, left) = (followed(&ctx, "yui", &remote).await, followed(&ctx, "left", &remote).await);
    let (note, _) = published(&ctx, &yui).await;
    let (gone, _) = published(&ctx, &left).await;
    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    for user in [&yui, &left] {
        ctx.all_is_worked_through(user).await;
        replace_key(&ctx, user).await;
        ctx.deliver_all(user).await;
    }
    let show = async |visibility: &str| {
        ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": note, "visibility": visibility })).await;
        ctx.fed.note_reach_changed(note, yui.id, changed()).await.unwrap();
        ctx.deliver_all(&yui).await;
    };
    show("VISIBILITY_FRIENDS").await;
    deleted(&ctx, &left, gone).await;
    assert_eq!([withdrawal(&ctx, note).await, withdrawal(&ctx, gone).await], ["owed", "owed"]);

    // Everyone's again before the server is let back: that is another object, and the first is still to go there, once.
    show("VISIBILITY_PUBLIC").await;
    show("VISIBILITY_FRIENDS").await;
    show("VISIBILITY_PUBLIC").await;
    let_back(&ctx, &staff, &remote.host()).await;
    let before = remote.received().len();
    all_is_told(&ctx, &yui).await;
    let first = json!(format!("{HERE}/ap/notes/{note}"));
    let heard = heard(&remote, before, &ctx.actor_url(&yui).await);
    let gone = heard.iter().map(|got| got.activity()).filter(|got| got["type"] == "Delete");
    assert_eq!(gone.filter(|got| got["object"]["id"] == first).count(), 1);

    // The farewell takes back everything, in words that server can check.
    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    turn(&ctx, &left, false).await;
    ctx.deliver_all(&left).await;
    days_pass(&ctx, &left).await;
    let kept: i64 =
        sqlx::query_scalar("SELECT count(*) FROM federation_deliveries WHERE user_id = $1 AND status = 'owed'")
            .bind(left.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(kept, 0);
}

/// Edited while the server that holds the note is suspended: let back, it hears what the note says then, once.
#[tokio::test]
async fn an_edit_a_suspended_server_missed_is_told_when_it_is_let_back() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, "yui", &remote).await;
    let (edited, _) = published(&ctx, &yui).await;
    let (narrowed, _) = published(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    let before = remote.received().len();
    // One it never had is not told of.
    let (unseen, _) = published(&ctx, &yui).await;
    let edit = async |note: Uuid, version: i32| {
        let text = format!("{version}回目");
        ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": text })).await;
        ctx.fed.note_edited(note, yui.id, Some(version)).await.unwrap();
        ctx.deliver_all(&yui).await;
    };
    for (note, version) in [(edited, 1), (edited, 2), (narrowed, 1), (unseen, 1)] {
        edit(note, version).await;
    }
    assert_eq!(remote.received().len(), before);
    ctx.notes("SetNoteVisibility", &yui, json!({ "noteId": narrowed, "visibility": "VISIBILITY_FRIENDS" })).await;
    ctx.fed.note_reach_changed(narrowed, yui.id, changed()).await.unwrap();
    ctx.deliver_all(&yui).await;
    let owed: Vec<Uuid> =
        sqlx::query_scalar("SELECT note_id FROM federation_deliveries WHERE user_id = $1 AND status = 'owed'")
            .bind(yui.id)
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(owed, [edited], "the newest edit alone, and none of what was withdrawn");
    days_pass(&ctx, &yui).await;
    sqlx::query("UPDATE federation_deliveries SET created_at = created_at - interval '30 days' WHERE user_id = $1")
        .bind(yui.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.purge().await;

    let_back(&ctx, &staff, &remote.host()).await;
    let before = remote.received().len();
    all_is_told(&ctx, &yui).await;
    let heard = heard(&remote, before, &ctx.actor_url(&yui).await);
    let told: Vec<_> = heard.iter().map(|got| got.activity()).filter(|got| got["object"]["type"] == "Note").collect();
    assert_eq!(told.len(), 1, "{told:?}");
    assert_eq!(told[0]["type"], "Update");
    assert_eq!(told[0]["object"]["id"], format!("{HERE}/ap/notes/{edited}"));
    assert_eq!(told[0]["object"]["content"], "<p>2回目</p>");
}

/// An edit that was queued when the operator turned the switch off.
#[tokio::test]
async fn an_edit_the_switch_held_up_is_told_when_it_is_on_again() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = followed(&ctx, "yui", &remote).await;
    let (note, _) = published(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    ctx.notes("EditNote", &yui, json!({ "noteId": note, "text": "直した" })).await;
    ctx.fed.note_edited(note, yui.id, Some(1)).await.unwrap();
    let before = remote.received().len();
    for (id, ..) in ctx.pending(&yui).await {
        assert_eq!(switched_off(&ctx).deliver(id).await.unwrap(), Some(Outcome::Owed));
    }
    assert_eq!(remote.received().len(), before);
    all_is_told(&ctx, &yui).await;
    let (_, update) = heard_once(&ctx, &remote, before, &yui).await;
    assert_eq!(update["object"]["content"], "<p>直した</p>");
}

/// What went to a suspended server that was not told of the key, and the edit it was not told of, before either was owed.
#[tokio::test]
async fn what_a_suspended_server_was_not_told_before_is_carried_over() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let (untold, told) = (Remote::start().await, Remote::start().await);
    let yui = followed(&ctx, "yui", &untold).await;
    let (note, _) = published(&ctx, &yui).await;
    let (edited, _) = published(&ctx, &yui).await;
    ctx.all_is_worked_through(&yui).await;
    decide(&ctx, &staff, &untold.host(), "SUSPEND").await;
    replace_key(&ctx, &yui).await;
    ctx.deliver_all(&yui).await;
    ctx.notes("EditNote", &yui, json!({ "noteId": edited, "text": "直した" })).await;
    ctx.fed.note_edited(edited, yui.id, Some(1)).await.unwrap();
    ctx.deliver_all(&yui).await;
    follower(&ctx, &yui, &told, "alice").await;
    deleted(&ctx, &yui, note).await;
    // The edit had met a server that was down before it was suspended.
    sqlx::query(
        "UPDATE federation_deliveries SET status = 'cancelled', attempt_count = 3, completed_at = now() WHERE note_id = $1 AND status = 'owed'",
    )
    .bind(edited)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    sqlx::query(
        "UPDATE federation_deliveries SET status = 'delivered', completed_at = now() WHERE note_id = $1 AND status = 'owed'",
    )
    .bind(note)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let mut tx = alone_with(
        &ctx.app.core.db,
        "federation_deliveries, federation_known_to, federation_key_handovers, federation_notes, federation_note_inboxes",
    )
    .await;
    sqlx::raw_sql(include_str!("../../../../migrations/2646_federation_withdrawals_owed.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    let owed: Vec<(String, String, i32)> = sqlx::query_as(
        "SELECT kind, inbox, attempt_count FROM federation_deliveries WHERE user_id = $1 AND status = 'owed' ORDER BY kind",
    )
    .bind(yui.id)
    .fetch_all(&mut *tx)
    .await
    .unwrap();
    tx.rollback().await.unwrap();
    let there = format!("http://{}/inbox", untold.host());
    assert_eq!(owed, [("delete".to_owned(), there.clone(), 0), ("update".to_owned(), there, 0)]);
}
