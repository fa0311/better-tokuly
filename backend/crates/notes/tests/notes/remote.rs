//! Posts from other servers (`tokuly_notes::remote`): taken only for
//! someone who reads their author, in that reader's following timeline among the
//! local notes, muted words apply, reportable, taken down for good.
use crate::common;

use common::*;
use serde_json::{Value, json};
use tokuly_core::{events::Event, prelude::*};
use tokuly_notes::{
    remote::{self, RemoteAuthor, RemoteImage, RemoteInline, RemoteMedia, RemoteMediaKind, RemotePost},
    remote_polls,
};
use tokuly_proto::common::{SubjectType, Visibility};
use tokuly_testkit::TestUser;

pub fn event(topic: &str, data: Value) -> Event {
    Event { id: Uuid::now_v7(), topic: topic.to_owned(), actor_id: None, occurred_at: chrono::Utc::now(), data }
}

fn author(name: &str) -> RemoteAuthor {
    RemoteAuthor {
        actor_uri: format!("https://m.example/users/{name}"),
        address: format!("@{name}@m.example"),
        display_name: format!("{name} (remote)"),
        profile_url: format!("https://m.example/@{name}"),
        avatar_url: format!("https://files.m.example/avatars/{name}.png"),
        emojis: Vec::new(),
        suspended: false,
    }
}

pub fn post(name: &str, text: &str) -> RemotePost {
    let id = Uuid::now_v7();
    RemotePost {
        author: author(name),
        uri: format!("https://m.example/users/{name}/statuses/{id}"),
        url: format!("https://m.example/@{name}/{id}"),
        paragraphs: vec![vec![
            RemoteInline::Text(format!("{text} ")),
            RemoteInline::Link { url: "https://example.org/".into(), label: "リンク".into() },
        ]],
        text: format!("{text} リンク"),
        content_warning: None,
        language: "ja".into(),
        has_media: false,
        images: Vec::new(),
        media: Vec::new(),
        poll: remote_polls::Polled::Nothing,
        published_at: chrono::Utc::now(),
        edited_at: None,
    }
}

/// Whether it was taken.
pub async fn store(ctx: &Ctx, post: &RemotePost, edit: bool) -> bool {
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    let taken = remote::store(&mut tx, post, edit).await.unwrap();
    tx.commit().await.unwrap();
    taken != remote::Taken::Nothing
}

pub async fn reads(ctx: &Ctx, user: &TestUser, name: &str) {
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    remote::add_reader(&mut tx, user.id, &author(name)).await.unwrap();
    tx.commit().await.unwrap();
}

/// A page of the following timeline.
pub async fn timeline(ctx: &Ctx, user: &TestUser, limit: i32, cursor: &str) -> Value {
    ctx.app
        .call(
            "tokuly.notes.v1.NoteService/GetFollowingTimeline",
            Some(user),
            &json!({ "page": { "limit": limit, "cursor": cursor } }),
        )
        .await
        .unwrap()
}

fn texts_of(page: &Value) -> Vec<String> {
    page["entries"]
        .as_array()
        .into_iter()
        .flatten()
        .map(|entry| entry["note"]["text"].as_str().unwrap_or_default().to_owned())
        .collect()
}

#[tokio::test]
async fn posts_reach_their_readers_following_timeline_among_the_local_notes() {
    let ctx = start().await;
    let (me, friend, stranger) = (ctx.member("me").await, ctx.member("friend").await, ctx.member("stranger").await);
    ctx.follow(&me, &friend).await;
    let name = unique("bob");

    // Nobody reads bob yet: nothing is taken.
    assert!(!store(&ctx, &post(&name, "早すぎ"), false).await);
    reads(&ctx, &me, &name).await;

    // Apart by a few milliseconds: the order is that of time-ordered IDs made in two places.
    let tick = || tokio::time::sleep(std::time::Duration::from_millis(5));
    ctx.post(&friend, "local 1").await;
    tick().await;
    let first = post(&name, "remote 1");
    assert!(store(&ctx, &first, false).await);
    // The same post twice is one post.
    assert!(!store(&ctx, &first, false).await);
    tick().await;
    ctx.post(&friend, "local 2").await;
    tick().await;
    store(&ctx, &post(&name, "remote 2"), false).await;

    let all = timeline(&ctx, &me, 10, "").await;
    assert_eq!(texts_of(&all), ["remote 2 リンク", "local 2", "remote 1 リンク", "local 1"]);
    let remote_note = &all["entries"][0]["note"];
    assert_eq!(remote_note["remote"]["address"], format!("@{name}@m.example"));
    assert_eq!(remote_note["author"]["handle"], format!("{name}@m.example"));
    assert_eq!(remote_note["visibility"], "VISIBILITY_PUBLIC");
    assert!(remote_note["body"].to_string().contains("https://example.org/"));
    // Pages hold across both kinds.
    let first_page = timeline(&ctx, &me, 3, "").await;
    assert_eq!(texts_of(&first_page), ["remote 2 リンク", "local 2", "remote 1 リンク"]);
    let cursor = first_page["page"]["nextCursor"].as_str().unwrap();
    assert_eq!(texts_of(&timeline(&ctx, &me, 3, cursor).await), ["local 1"]);
    // Not among friends' notes, and not for anyone else.
    let home: Value = ctx.app.call("tokuly.notes.v1.NoteService/GetHomeTimeline", Some(&me), &json!({})).await.unwrap();
    assert!(!texts_of(&home).iter().any(|text| text.starts_with("remote")));
    assert!(!texts_of(&timeline(&ctx, &friend, 10, "").await).iter().any(|text| text.starts_with("remote")));
    assert!(texts_of(&timeline(&ctx, &stranger, 10, "").await).is_empty());

    // An edit, also not under another author's name.
    let mut edited = first.clone();
    edited.text = "remote 1 直した".into();
    edited.paragraphs = vec![vec![RemoteInline::Text("remote 1 直した".into())]];
    edited.edited_at = Some(chrono::Utc::now());
    let mut forged = edited.clone();
    forged.author = author("mallory");
    forged.text = "乗っ取り".into();
    reads(&ctx, &me, "mallory").await;
    assert!(!store(&ctx, &forged, true).await);
    assert!(store(&ctx, &edited, true).await);
    assert!(texts_of(&timeline(&ctx, &me, 10, "").await).contains(&"remote 1 直した".to_owned()));

    // Deleted by its author: gone; by someone else: nothing happens.
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    assert!(!remote::delete(&mut tx, &author("mallory").actor_uri, &first.uri).await.unwrap());
    assert!(remote::delete(&mut tx, &first.author.actor_uri, &first.uri).await.unwrap());
    tx.commit().await.unwrap();
    assert_eq!(texts_of(&timeline(&ctx, &me, 10, "").await), ["remote 2 リンク", "local 2", "local 1"]);

    // Read no more: its posts leave, and the author goes once nobody reads it.
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    remote::remove_reader(&mut tx, me.id, Some(&first.author.actor_uri)).await.unwrap();
    tx.commit().await.unwrap();
    assert_eq!(texts_of(&timeline(&ctx, &me, 10, "").await), ["local 2", "local 1"]);
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM note_remote_authors WHERE actor_uri = $1")
        .bind(&first.author.actor_uri)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, 0);
}

#[tokio::test]
async fn muted_words_reports_and_takedowns_apply() {
    let ctx = start().await;
    let (me, other) = (ctx.member("me").await, ctx.member("other").await);
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    let spoiler = post(&name, "ネタバレあり");
    let kept = post(&name, "ふつう");
    store(&ctx, &spoiler, false).await;
    store(&ctx, &kept, false).await;

    let _: Value = ctx
        .app
        .call(
            "tokuly.notes.v1.NoteMuteService/UpdateMutedWords",
            Some(&me),
            &json!({ "words": [{ "text": "ネタバレ" }] }),
        )
        .await
        .unwrap();
    let page = timeline(&ctx, &me, 10, "").await;
    assert_eq!(texts_of(&page), ["ふつう リンク"]);
    let id = page["entries"][0]["note"]["id"].as_str().unwrap().to_owned();

    // A subject for reports: whoever reads it, and anyone signed in (it is public on its server).
    let subjects = &ctx.app.core.subjects;
    let note = SubjectType::SUBJECT_TYPE_NOTE;
    let info = subjects.resolve(note, &id, Some(me.id)).await.unwrap();
    assert!(info.owner_id.is_nil());
    assert!(!info.interactions_enabled);
    assert_eq!(info.title, "ふつう リンク");
    // A page of this server, not the address of the post on its own.
    assert!(info.path.as_str().starts_with("/fediverse/@"), "{}", info.path);
    // That one goes to the moderation team with a report.
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    let original = subjects.original_url(&mut conn, note, id.parse().unwrap()).await.unwrap();
    assert_eq!(original.as_deref(), Some(kept.url.as_str()));
    let ours: Uuid = ctx.post(&other, "ここの").await.id.parse().unwrap();
    assert_eq!(subjects.original_url(&mut conn, note, ours).await.unwrap(), None);
    drop(conn);
    assert!(subjects.resolve(note, &id, Some(other.id)).await.is_err());
    assert_eq!(ctx.app.card_titles(note, &[&id], Some(me.id)).await[&id], "ふつう リンク");
    assert!(ctx.app.card_titles(note, &[&id], Some(other.id)).await.is_empty());
    assert!(subjects.resolve_for_report(note, &id, Some(other.id)).await.is_ok());
    assert!(subjects.resolve_for_report(note, &id, None).await.is_err());

    // Taken down: hidden for good, also from its own server's edits and repeats.
    let removal =
        json!({ "subject_type": note as i32, "subject_id": id, "reason": "spam", "moderator_id": Uuid::now_v7() });
    ctx.notes.handle_event(event("admin.content.removed", removal.clone())).await.unwrap();
    ctx.notes.handle_event(event("admin.content.removed", removal)).await.unwrap();
    assert!(texts_of(&timeline(&ctx, &me, 10, "").await).is_empty());
    assert!(!store(&ctx, &kept, false).await);
    assert!(!store(&ctx, &kept, true).await);
    assert!(subjects.resolve_for_report(note, &id, Some(me.id)).await.is_err());
    let text: String = sqlx::query_scalar("SELECT text FROM note_remote_notes WHERE id = $1")
        .bind(id.parse::<Uuid>().unwrap())
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(text, "");

    // The reader's account is erased: it reads nobody.
    ctx.notes.handle_event(event("identity.user.deleted", json!({ "user_id": me.id }))).await.unwrap();
    let readers: i64 = sqlx::query_scalar("SELECT count(*) FROM note_remote_readers WHERE user_id = $1")
        .bind(me.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(readers, 0);
}

#[tokio::test]
async fn one_id_per_author_and_old_posts_go() {
    let ctx = start().await;
    let me = ctx.member("me").await;
    let (bob, carol) = (unique("bob"), unique("carol"));
    reads(&ctx, &me, &bob).await;
    reads(&ctx, &me, &carol).await;

    // The same object ID under two authors is two posts.
    let real = post(&bob, "本物");
    let mut squat = post(&carol, "先取り");
    squat.uri = real.uri.clone();
    assert!(store(&ctx, &squat, false).await);
    assert!(store(&ctx, &real, false).await);
    assert_eq!(texts_of(&timeline(&ctx, &me, 10, "").await).len(), 2);

    let id = timeline(&ctx, &me, 10, "").await["entries"][0]["note"]["id"].as_str().unwrap().to_owned();

    // Past the retention window (90 days by default) a post goes; a taken-down one stays, empty.
    let removal = json!({ "subject_type": SubjectType::SUBJECT_TYPE_NOTE as i32, "subject_id": id, "reason": "spam" });
    ctx.notes.handle_event(event("admin.content.removed", removal)).await.unwrap();
    sqlx::query(
        "UPDATE note_remote_notes SET created_at = now() - interval '91 days'
         WHERE author_id IN (SELECT id FROM note_remote_authors WHERE actor_uri = ANY($1))",
    )
    .bind(vec![real.author.actor_uri.clone(), squat.author.actor_uri.clone()])
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    // How many it dropped says nothing: another test's pass may have been here first.
    ctx.notes.purge_remote().await.unwrap();
    assert!(texts_of(&timeline(&ctx, &me, 10, "").await).is_empty());
    let left: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM note_remote_notes n JOIN note_remote_authors a ON a.id = n.author_id WHERE a.actor_uri = ANY($1)",
    )
    .bind(vec![real.author.actor_uri.clone(), squat.author.actor_uri.clone()])
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(left, 1, "the taken-down one");
}

#[tokio::test]
async fn counts_from_other_servers_add_to_a_notes_own() {
    let ctx = start().await;
    let (me, fan) = (ctx.member("me").await, ctx.member("fan").await);
    let note = ctx.post(&me, "見てね").await;
    let _: Value =
        ctx.app.call("tokuly.notes.v1.NoteService/LikeNote", Some(&fan), &json!({ "noteId": note.id })).await.unwrap();
    let id: Uuid = note.id.parse().unwrap();
    // Set twice: the last count stands, nothing adds up.
    for _ in 0..2 {
        let mut tx = ctx.app.core.db.begin().await.unwrap();
        remote::set_counts(&mut tx, id, 3, 2, 1).await.unwrap();
        tx.commit().await.unwrap();
    }
    let got: Value =
        ctx.app.call("tokuly.notes.v1.NoteService/GetNote", Some(&me), &json!({ "noteId": note.id })).await.unwrap();
    let counters = &got["note"]["counters"];
    assert_eq!(
        (&counters["likeCount"], &counters["renoteCount"], &counters["replyCount"]),
        (&json!("4"), &json!("2"), &json!("1"))
    );
    assert_eq!(counters["remoteReplyCount"], json!("1"), "the replies not listed in the thread");
    // Muted words are the notes domain's to tell.
    let _: Value = ctx
        .app
        .call(
            "tokuly.notes.v1.NoteMuteService/UpdateMutedWords",
            Some(&me),
            &json!({ "words": [{ "text": "ネタバレ" }] }),
        )
        .await
        .unwrap();
    assert!(remote::mutes_words(&ctx.app.core, me.id, "これはネタバレです").await.unwrap());
    assert!(!remote::mutes_words(&ctx.app.core, me.id, "ふつう").await.unwrap());
}

#[tokio::test]
async fn pictures_and_avatars_reach_clients_only_through_the_proxy() {
    let ctx = start().await;
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    let mut with_pictures = post(&name, "写真");
    with_pictures.images = vec![RemoteImage {
        url: "https://files.m.example/media/1.jpg".into(),
        alt: "海の写真".into(),
        width: 1200,
        height: 800,
    }];
    store(&ctx, &with_pictures, false).await;
    let page = timeline(&ctx, &me, 10, "").await;
    let note = &page["entries"][0]["note"];
    let avatar = note["author"]["avatar"]["url"].as_str().unwrap();
    let image = &note["remote"]["images"][0];
    let picture = image["image"]["url"].as_str().unwrap();
    for url in [avatar, picture] {
        assert!(url.contains("/media/remote/"), "{url}");
        assert!(!url.contains("files.m.example"), "the other server's address is not handed out: {url}");
    }
    assert_eq!(image["alt"], "海の写真");
    assert_eq!((&image["image"]["width"], &image["image"]["height"]), (&json!(1200), &json!(800)));
    // It is being looked at before anybody asks; the avatar is when somebody does.
    let taken: Vec<(String, String)> =
        sqlx::query_as("SELECT kind, url FROM media_remote_files WHERE url LIKE 'https://files.m.example/media/1.jpg'")
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(taken, [("image".to_owned(), "https://files.m.example/media/1.jpg".to_owned())]);
}

#[tokio::test]
async fn videos_and_recordings_reach_clients_only_through_this_server() {
    let ctx = start().await;
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    let mut with_media = post(&name, "動画");
    let item = |kind, file: &str| RemoteMedia {
        kind,
        url: format!("https://files.m.example/media/{file}"),
        alt: "波の音".into(),
        width: 640,
        height: 360,
    };
    with_media.media = vec![item(RemoteMediaKind::Video, "1.mp4"), item(RemoteMediaKind::Audio, "2.mp3")];
    store(&ctx, &with_media, false).await;
    let page = timeline(&ctx, &me, 10, "").await;
    let media = page["entries"][0]["note"]["remote"]["media"].as_array().unwrap().clone();
    assert_eq!(media.len(), 2);
    assert_eq!(media[0]["kind"], "REMOTE_MEDIA_KIND_VIDEO");
    assert_eq!(media[1]["kind"], "REMOTE_MEDIA_KIND_AUDIO");
    for (item, segment) in media.iter().zip(["/media/remote/video/", "/media/remote/audio/"]) {
        let url = item["url"].as_str().unwrap();
        assert!(url.contains(segment), "{url}");
        assert!(!url.contains("files.m.example"), "the other server's address is not handed out: {url}");
    }
    assert_eq!(
        (&media[0]["alt"], &media[0]["width"], &media[0]["height"]),
        (&json!("波の音"), &json!(640), &json!(360))
    );
}

/// Which files of this post the media domain knows.
async fn files_of(ctx: &Ctx, post: &RemotePost) -> Vec<String> {
    let urls: Vec<String> =
        post.images.iter().map(|image| &image.url).chain(post.media.iter().map(|item| &item.url)).cloned().collect();
    sqlx::query_scalar("SELECT url FROM media_remote_files WHERE url = ANY($1) ORDER BY url")
        .bind(urls)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn a_post_takes_its_pictures_and_videos_along() {
    let ctx = start().await;
    let me = ctx.member("me").await;
    let with_files = |name: &str| {
        let mut post = post(name, "写真");
        let at = |file: &str| format!("https://files.m.example/{}/{file}", Uuid::now_v7());
        let image = |url| RemoteImage { url, alt: String::new(), width: 0, height: 0 };
        post.images = vec![image(at("1.jpg")), image(at("2.jpg"))];
        let video =
            RemoteMedia { kind: RemoteMediaKind::Video, url: at("3.mp4"), alt: String::new(), width: 0, height: 0 };
        post.media = vec![video];
        post
    };
    let held = |post: &RemotePost| {
        let urls = post.images.iter().map(|image| image.url.clone()).chain(post.media.iter().map(|i| i.url.clone()));
        let mut urls: Vec<String> = urls.collect();
        urls.sort();
        urls
    };
    let (bob, carol, dave) = (unique("bob"), unique("carol"), unique("dave"));
    for name in [&bob, &carol, &dave] {
        reads(&ctx, &me, name).await;
    }

    // Edited: what the new version does not show goes.
    let first = with_files(&bob);
    assert!(store(&ctx, &first, false).await);
    assert_eq!(files_of(&ctx, &first).await, held(&first));
    let mut edited = first.clone();
    edited.images.remove(0);
    assert!(store(&ctx, &edited, true).await);
    assert_eq!(files_of(&ctx, &first).await, held(&edited));

    // Deleted by its author.
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    assert!(remote::delete(&mut tx, &first.author.actor_uri, &first.uri).await.unwrap());
    tx.commit().await.unwrap();
    assert!(files_of(&ctx, &first).await.is_empty());

    // Taken down here.
    let removed = with_files(&bob);
    assert!(store(&ctx, &removed, false).await);
    let id: Uuid = sqlx::query_scalar("SELECT id FROM note_remote_notes WHERE uri = $1")
        .bind(&removed.uri)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    let removal = json!({ "subject_type": SubjectType::SUBJECT_TYPE_NOTE as i32, "subject_id": id, "reason": "spam" });
    ctx.notes.handle_event(event("admin.content.removed", removal)).await.unwrap();
    assert!(files_of(&ctx, &removed).await.is_empty());

    // Too old.
    let old = with_files(&bob);
    assert!(store(&ctx, &old, false).await);
    sqlx::query("UPDATE note_remote_notes SET created_at = now() - interval '91 days' WHERE uri = $1")
        .bind(&old.uri)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.notes.purge_remote().await.unwrap();
    assert!(files_of(&ctx, &old).await.is_empty());

    // Its author's account is gone, or nobody reads them any more.
    let (gone, unread) = (with_files(&carol), with_files(&dave));
    assert!(store(&ctx, &gone, false).await && store(&ctx, &unread, false).await);
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    remote::forget_author(&mut tx, &gone.author.actor_uri).await.unwrap();
    tx.commit().await.unwrap();
    assert!(files_of(&ctx, &gone).await.is_empty());
    assert_eq!(files_of(&ctx, &unread).await, held(&unread));
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    remote::remove_reader(&mut tx, me.id, Some(&unread.author.actor_uri)).await.unwrap();
    tx.commit().await.unwrap();
    assert!(files_of(&ctx, &unread).await.is_empty());
}

#[tokio::test]
async fn posts_of_an_author_their_server_suspended_are_shown_to_nobody_until_that_ends() {
    let ctx = start().await;
    let me = ctx.member("me").await;
    let name = unique("bob");
    reads(&ctx, &me, &name).await;
    assert!(store(&ctx, &post(&name, "ある日"), false).await);
    for (suspended, shown) in [(true, 0), (false, 1)] {
        let mut tx = ctx.app.core.db.begin().await.unwrap();
        remote::author_changed(&mut tx, &RemoteAuthor { suspended, ..author(&name) }).await.unwrap();
        tx.commit().await.unwrap();
        assert_eq!(texts_of(&timeline(&ctx, &me, 10, "").await).len(), shown);
        // A post handled at the same time knows the older state, and does not bring it back.
        let late =
            RemotePost { author: RemoteAuthor { suspended: !suspended, ..author(&name) }, ..post(&name, "ある日") };
        store(&ctx, &late, true).await;
        assert_eq!(texts_of(&timeline(&ctx, &me, 10, "").await).len(), shown);
    }
}

#[tokio::test]
async fn only_a_note_everyone_else_would_see_is_hidden_by_suspension_alone() {
    let ctx = start().await;
    let me = ctx.member("me").await;
    let public: Uuid = ctx.post(&me, "みんなへ").await.id.parse().unwrap();
    let own: Uuid = ctx.post_visible_to(&me, "自分だけ", Visibility::VISIBILITY_PRIVATE).await.id.parse().unwrap();
    let db = &ctx.app.core.db;
    let hidden = async |note: Uuid| ctx.notes.hidden_by_suspension(note).await.unwrap();
    assert_eq!(hidden(public).await, None, "shown");
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1").bind(me.id).execute(db).await.unwrap();
    assert_eq!((hidden(public).await, hidden(own).await), (Some(me.id), None));
    sqlx::query("UPDATE notes SET adults_only = true WHERE id = $1").bind(public).execute(db).await.unwrap();
    assert_eq!(hidden(public).await, None);
}
