//! Staff suspend a server: nobody is shown any of it from the answer on, and a job takes it away, however much there is.
use std::time::{Duration, Instant};

use serde_json::{Value, json};
use tokuly_core::jobs::Kind;
use tokuly_federation::clearing::ClearServer;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::{
    common::{published, *},
    moderation::{counters, known_and_read, like, remote_posts, reply},
};

async fn decide(ctx: &Ctx, staff: &TestUser, host: &str, policy: &str) {
    let decision = json!({ "host": host, "policy": format!("INSTANCE_POLICY_{policy}"), "reason": "スパム" });
    ctx.admin("SetInstancePolicy", Some(staff), decision).await.unwrap();
}

/// How many accounts staff are told are left to clear away; none: nothing is being cleared.
async fn left(ctx: &Ctx, staff: &TestUser, host: &str) -> Option<i64> {
    let list = ctx.admin("ListInstances", Some(staff), json!({ "query": host })).await.unwrap();
    let instance = list["instances"].as_array().unwrap().iter().find(|one| one["host"] == host).unwrap();
    instance.get("accountsToClear").map(|n| n.as_str().unwrap().parse().unwrap())
}

/// `count` accounts of `host`, all following `user`; `user` follows every tenth, and each liked `note`.
async fn known(ctx: &Ctx, host: &str, count: i32, user: &TestUser, note: Uuid) {
    for sql in [
        "INSERT INTO federation_remote_actors (uri, host, inbox, key_id, public_key_pem)
         SELECT 'https://' || $1 || '/u/' || n, $1, 'https://' || $1 || '/inbox', 'https://' || $1 || '/u/' || n || '#key', ''
         FROM generate_series(1, $2) AS n WHERE $3::uuid IS NOT NULL AND $4::uuid IS NOT NULL",
        "INSERT INTO federation_followers (user_id, actor_uri, follow_id)
         SELECT $3, uri, uri || '#follow' FROM federation_remote_actors WHERE host = $1 AND $2 > 0 AND $4::uuid IS NOT NULL",
        "INSERT INTO federation_following (user_id, actor_uri, follow_id, state)
         SELECT $3, uri, uri || '#followed', 'accepted' FROM federation_remote_actors
         WHERE host = $1 AND uri LIKE '%0' AND $2 > 0 AND $4::uuid IS NOT NULL",
        "INSERT INTO federation_interactions (kind, actor_uri, activity_id, user_id, note_id)
         SELECT 'like', uri, uri || '#like', $3, $4 FROM federation_remote_actors WHERE host = $1 AND $2 > 0",
    ] {
        sqlx::query(sql)
            .bind(host)
            .bind(count)
            .bind(user.id)
            .bind(note)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    sqlx::query("UPDATE notes SET remote_like_count = remote_like_count + $2 WHERE id = $1")
        .bind(note)
        .bind(i64::from(count))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

/// What `user` is shown of other servers: followers, followed, and how many of each the lists hold.
async fn shown(ctx: &Ctx, user: &TestUser) -> (i64, i64, usize, usize) {
    let settings = ctx.rpc("GetFederationSettings", Some(user), json!({})).await.unwrap();
    let count = |name: &str| settings["settings"][name].as_i64().unwrap_or(0);
    let listed = async |method: &str, name: &str| {
        let list = ctx.rpc(method, Some(user), json!({ "page": { "limit": 100 } })).await.unwrap();
        list[name].as_array().map_or(0, Vec::len)
    };
    (
        count("remoteFollowerCount"),
        count("remoteFollowingCount"),
        listed("ListRemoteFollowers", "followers").await,
        listed("ListRemoteFollowing", "accounts").await,
    )
}

fn a_host() -> String {
    format!("{}.example", Uuid::now_v7().simple())
}

#[tokio::test]
async fn nothing_of_a_suspended_server_is_shown_before_the_job_has_run() {
    let ctx = start().await;
    let (remote, other) = (Remote::start().await, Remote::start().await);
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let (note, _) = published(&ctx, &yui).await;
    let note_url = format!("{HERE}/ap/notes/{note}");
    // The same of both servers: a follower, a followed account with a post, a like, a boost and a reply.
    for remote in [&remote, &other] {
        follower(&ctx, &yui, remote, "alice").await;
        ctx.follow_accepted(&yui, remote, "bob").await;
        let post = remote.activity("bob", "Create", &remote.note("bob", "<p>x</p>"));
        let answer = remote.activity("bob", "Create", &reply(remote, "bob", "うん", Some(&note_url), &[]));
        for activity in
            [post, like(remote, "bob", "Like", &note_url), like(remote, "bob", "Announce", &note_url), answer]
        {
            assert_eq!(ctx.send(remote.signed("bob", "/ap/inbox", &activity)).await.status, 202);
        }
    }
    let followers_there = async || {
        let path = format!("{}/followers", ctx.actor_path(&yui).await);
        ctx.get(&path).await.body["totalItems"].clone()
    };
    let posts = remote_posts(&ctx, &yui).await;
    assert_eq!((posts % 2, posts > 0), (0, true));
    assert_eq!(counters(&ctx, &yui, note).await, (2, 2, 2));
    assert_eq!(shown(&ctx, &yui).await, (2, 2, 2, 2));
    assert_eq!(followers_there().await, json!(2));

    decide(&ctx, &staff, &remote.host(), "SUSPEND").await;
    let of_the_other = async || {
        assert_eq!(remote_posts(&ctx, &yui).await, posts / 2);
        assert_eq!(counters(&ctx, &yui, note).await, (1, 1, 1));
        assert_eq!(shown(&ctx, &yui).await, (1, 1, 1, 1));
        assert_eq!(followers_there().await, json!(1));
        let exporters = ctx.app.core.exporters.all();
        let exporter = exporters.iter().find(|exporter| exporter.name() == "federation").unwrap();
        let exported = exporter.export(yui.id).await.unwrap().to_string();
        assert!(!exported.contains(&remote.host()), "{exported}");
        assert!(exported.contains(&other.host()), "{exported}");
    };
    of_the_other().await;
    // A note of now goes to the other alone, an account of it is not found, and what it sends is dropped.
    let received = remote.received().len();
    published(&ctx, &yui).await;
    assert_eq!(remote.received().len(), received);
    let address = json!({ "address": format!("@bob@{}", remote.host()) });
    assert_eq!(ctx.rpc("LookUpRemoteAccount", Some(&yui), address).await.unwrap_err(), "REMOTE_ACCOUNT_NOT_FOUND");
    ctx.send(remote.signed("carol", "/ap/inbox", &like(&remote, "carol", "Like", &note_url))).await;
    // Somebody elsewhere still counts while it is under way.
    ctx.send(other.signed("dave", "/ap/inbox", &like(&other, "dave", "Like", &note_url))).await;
    assert_eq!(counters(&ctx, &yui, note).await, (2, 1, 1));
    ctx.send(other.signed("dave", "/ap/inbox", &other.activity("dave", "Delete", &json!(other.actor("dave"))))).await;
    of_the_other().await;

    assert!(left(&ctx, &staff, &remote.host()).await.is_some_and(|accounts| accounts >= 2));
    assert!(ctx.app.job_waits(ClearServer::KIND, remote.host()).await);
    // Whoever follows an account there reads its posts, by a row that goes with their author.
    let reading = async || -> (i64, i64) {
        sqlx::query_as(
            "SELECT count(*) FILTER (WHERE a.actor_uri = $2), count(*) FILTER (WHERE a.actor_uri = $3)
             FROM note_remote_readers r JOIN note_remote_authors a ON a.id = r.author_id WHERE r.user_id = $1",
        )
        .bind(yui.id)
        .bind(remote.actor("bob"))
        .bind(other.actor("bob"))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
    };
    assert_eq!(reading().await, (1, 1));
    // After every page what is shown is the same.
    while ctx.fed.clear_server(&remote.host()).await.unwrap() {
        of_the_other().await;
    }
    of_the_other().await;
    assert_eq!(reading().await, (0, 1), "nobody reads what is gone, and the other is read as before");
    assert_eq!(left(&ctx, &staff, &remote.host()).await, None);
    let stored: i64 = sqlx::query_scalar(
        "SELECT (SELECT count(*) FROM federation_followers JOIN federation_remote_actors ON uri = actor_uri WHERE host = $1)
              + (SELECT count(*) FROM federation_following JOIN federation_remote_actors ON uri = actor_uri WHERE host = $1)
              + (SELECT count(*) FROM federation_interactions JOIN federation_remote_actors ON uri = actor_uri WHERE host = $1)
              + (SELECT count(*) FROM note_remote_authors WHERE address LIKE '%@' || $1)
              + (SELECT count(*) FROM note_remote_closed_servers WHERE server = $1)",
    )
    .bind(remote.host())
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(stored, 0);
    let accounts: i64 = sqlx::query_scalar("SELECT count(*) FROM federation_remote_actors WHERE host = $1")
        .bind(remote.host())
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(accounts >= 2, "their keys stay");
}

/// As many accounts as a large server has here: the answer does not wait for them.
#[tokio::test]
async fn suspending_sixty_thousand_accounts_is_answered_at_once() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let (note, _) = published(&ctx, &yui).await;
    let host = a_host();
    known(&ctx, &host, 60_000, &yui, note).await;
    assert_eq!(shown(&ctx, &yui).await, (60_000, 6_000, 100, 100));

    let asked = Instant::now();
    decide(&ctx, &staff, &host, "SUSPEND").await;
    let took = asked.elapsed();
    assert!(took < Duration::from_secs(5), "{took:?}");
    assert_eq!(shown(&ctx, &yui).await, (0, 0, 0, 0));
    assert_eq!(counters(&ctx, &yui, note).await, (0, 0, 0));
    assert_eq!(left(&ctx, &staff, &host).await, Some(60_000));
    // One page takes as long as it is, not as there are accounts.
    assert!(ctx.fed.clear_server(&host).await.unwrap());

    decide(&ctx, &staff, &host, "UNSPECIFIED").await;
    assert!(!ctx.fed.clear_server(&host).await.unwrap());
}

/// The process dies in a page and another goes on; the server is let back; suspended again, all of it goes.
#[tokio::test]
async fn the_job_goes_on_where_it_stopped_and_ends_with_the_suspension() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let (note, _) = published(&ctx, &yui).await;
    let host = a_host();
    known(&ctx, &host, 500, &yui, note).await;
    // Let back while the likes go: every follow is there, and the likes that were not reached.
    decide(&ctx, &staff, &host, "SUSPEND").await;
    assert!(ctx.fed.clear_server(&host).await.unwrap());
    decide(&ctx, &staff, &host, "UNSPECIFIED").await;
    assert_eq!((shown(&ctx, &yui).await, counters(&ctx, &yui, note).await), ((500, 50, 100, 50), (300, 0, 0)));

    decide(&ctx, &staff, &host, "SUSPEND").await;
    // The likes go first: 200, and 100.
    for _ in 0..2 {
        assert!(ctx.fed.clear_server(&host).await.unwrap());
    }
    assert_eq!(left(&ctx, &staff, &host).await, Some(500));
    assert!(ctx.fed.clear_server(&host).await.unwrap());
    assert_eq!(left(&ctx, &staff, &host).await, Some(300));
    assert_eq!(ctx.follower_count(&yui).await, 300);

    // A page that is not stored is not counted, and the job is still there to do it again.
    let gone: String =
        sqlx::query_scalar("SELECT actor_uri FROM federation_followers WHERE user_id = $1 ORDER BY actor_uri LIMIT 1")
            .bind(yui.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    let mut held = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("SELECT 1 FROM federation_remote_actors WHERE uri = $1 FOR UPDATE")
        .bind(&gone)
        .execute(&mut *held)
        .await
        .unwrap();
    sqlx::query("SELECT 1 FROM federation_followers WHERE actor_uri = $1 FOR UPDATE")
        .bind(&gone)
        .execute(&mut *held)
        .await
        .unwrap();
    tokio::time::timeout(Duration::from_millis(500), ctx.fed.clear_server(&host)).await.unwrap_err();
    held.rollback().await.unwrap();
    assert_eq!((left(&ctx, &staff, &host).await, ctx.follower_count(&yui).await), (Some(300), 300));
    assert!(ctx.app.job_waits(ClearServer::KIND, &host).await);
    assert!(ctx.fed.clear_server(&host).await.unwrap());
    assert_eq!(left(&ctx, &staff, &host).await, Some(100));
    assert_eq!(shown(&ctx, &yui).await.0, 0);

    // Let back: what was not reached is there again, and the next run is the last.
    decide(&ctx, &staff, &host, "UNSPECIFIED").await;
    assert_eq!(left(&ctx, &staff, &host).await, None);
    assert!(!ctx.fed.clear_server(&host).await.unwrap());
    assert_eq!(shown(&ctx, &yui).await, (100, 10, 100, 10));
    assert_eq!(counters(&ctx, &yui, note).await, (0, 0, 0), "the likes had gone");

    decide(&ctx, &staff, &host, "SUSPEND").await;
    ctx.clear_away(&host).await;
    assert_eq!((ctx.follower_count(&yui).await, shown(&ctx, &yui).await), (0, (0, 0, 0, 0)));
}

/// A server and one under it are suspended, and the larger decision ends first.
#[tokio::test]
async fn a_name_under_two_suspensions_stays_gone_until_both_end() {
    let ctx = start().await;
    let staff = ctx.app.user_with_roles("mod", &["moderator"]).await;
    let yui = ctx.federating("yui").await;
    let domain = a_host();
    let [sub, beside] = [format!("a.{domain}"), format!("b.{domain}")];
    for host in [&sub, &beside, &format!("not{domain}")] {
        let uri = known_and_read(&ctx, &yui, host, "x").await;
        posted(&ctx, &uri).await;
    }
    let posts = async || -> Vec<String> {
        let address = |note: &Value| note["remote"]["address"].as_str().unwrap_or_default().to_owned();
        let mut posts: Vec<_> = ctx.timeline(&yui).await.iter().map(address).collect();
        posts.sort_unstable();
        posts
    };
    let all = posts().await;
    assert_eq!(all.len(), 3);
    decide(&ctx, &staff, &domain, "SUSPEND").await;
    assert_eq!(posts().await, [format!("@x@not{domain}")]);
    assert_eq!(left(&ctx, &staff, &domain).await, Some(2), "those of its subdomains");
    decide(&ctx, &staff, &sub, "SUSPEND").await;
    decide(&ctx, &staff, &domain, "UNSPECIFIED").await;
    assert_eq!(posts().await, [format!("@x@b.{domain}"), format!("@x@not{domain}")]);
    assert_eq!(shown(&ctx, &yui).await.3, 2);
    decide(&ctx, &staff, &sub, "UNSPECIFIED").await;
    assert_eq!(posts().await, all);
}

/// The account `uri` wrote something its readers are shown.
async fn posted(ctx: &Ctx, uri: &str) {
    let post = tokuly_notes::remote::RemotePost {
        author_uri: uri.to_owned(),
        uri: format!("{uri}/posts/1"),
        url: format!("{uri}/posts/1"),
        paragraphs: vec![vec![tokuly_notes::remote::RemoteInline::Text("x".into())]],
        text: "x".into(),
        content_warning: None,
        language: String::new(),
        has_media: false,
        images: Vec::new(),
        media: Vec::new(),
        poll: tokuly_notes::remote_polls::Polled::Nothing,
        published_at: chrono::Utc::now(),
        edited_at: None,
        said: tokuly_notes::remote::Said::default(),
    };
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    tokuly_notes::remote::store(&mut tx, &post, false).await.unwrap();
    tx.commit().await.unwrap();
}
