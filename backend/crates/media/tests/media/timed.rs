//! Uploads with an end: out of the public bucket while everything that shows
//! them has one, and served by this instance until then, by the clock.
use std::time::Duration;

use chrono::{DateTime, Utc};
use tokio::net::TcpListener;
use tokuly_core::{storage::Bucket, time::now};
use tokuly_media::{
    assets::{self, Settled, Shown},
    testing::{process_step, ready_asset},
};
use tokuly_proto::media::*;
use uuid::Uuid;

use crate::support::*;

/// This instance's routes on a local port, and an address of ours pointed there.
async fn this_instance(h: &Harness) -> impl Fn(&str) -> String {
    let listener = TcpListener::bind("127.0.0.1:0").await.expect("bind");
    let origin = format!("http://127.0.0.1:{}", listener.local_addr().unwrap().port());
    let router = h.media.http_routes();
    tokio::spawn(async move { axum::serve(listener, router).await });
    move |address: &str| {
        let at = address.find("/media/until/").unwrap_or_else(|| panic!("{address} has no end"));
        format!("{origin}{}", &address[at..])
    }
}

/// A message of its own: the tests of this module share a database.
fn message() -> String {
    format!("chat:message:{}", Uuid::now_v7())
}

/// Lets what `holder` shows be over: the clock moves for it alone.
async fn time_passes(h: &Harness, holder: &str) {
    let done = sqlx::query("UPDATE media_asset_holders SET ends_at = now() - interval '1 second' WHERE holder = $1")
        .bind(holder)
        .execute(&h.app.core.db)
        .await
        .unwrap();
    assert_eq!(done.rows_affected(), 1);
}

/// Shows it until `end`, as a message does: on a transaction, then its files follow.
async fn show(h: &Harness, id: Uuid, holder: &str, end: Option<DateTime<Utc>>) {
    assets::attach_until(&h.app.core.db, id, holder, Shown::CHOSEN, end).await.unwrap();
    settle_files(&h.app.core, id).await;
}

#[tokio::test]
async fn an_upload_with_an_end_answers_until_then_and_only_at_its_own_address() {
    let h = start().await;
    let first = message();
    let core = &h.app.core;
    let (owner, other) = (h.app.user("owner").await, h.app.user("other").await);
    let upload = async || {
        h.upload_and_process(&owner, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, "a.png", "image/png", png(640, 480)).await
    };
    let (photo, another) = (upload().await, upload().await);
    let id = asset_id(&photo);
    let public = photo.image.url.clone();
    let picture = h.media_object(&public).await.expect("uploads are public");
    let local = this_instance(&h).await;
    let get = async |address: &str| h.http.get(local(address)).send().await.unwrap();

    let end = now() + chrono::Duration::hours(1);
    let address = assets::address_until(core, public.clone(), Some(end));
    assert_eq!(assets::address_until(core, public.clone(), None), public);
    let elsewhere = "https://example.com/a.webp".to_owned();
    assert_eq!(assets::address_until(core, elsewhere.clone(), Some(end)), elsewhere);
    // It answers from the moment the message is there, before its files have moved.
    assets::attach_until(&core.db, id, &first, Shown::CHOSEN, Some(end)).await.unwrap();
    assert!(h.media_object(&public).await.is_some());
    assert_eq!(get(&address).await.bytes().await.unwrap(), picture);

    settle_files(core, id).await;
    assert!(h.media_object(&public).await.is_none(), "nothing is left where no clock is asked");
    let answer = get(&address).await;
    let headers = answer.headers().clone();
    assert_eq!((answer.status().as_u16(), headers["content-type"].to_str().unwrap()), (200, "image/webp"));
    assert_eq!(headers["cache-control"], "private, max-age=300, must-revalidate");
    assert_eq!(headers["x-content-type-options"], "nosniff");
    assert_eq!(answer.bytes().await.unwrap(), picture);
    let part = h.http.get(local(&address)).header("range", "bytes=10-19").send().await.unwrap();
    assert_eq!(part.status(), 206);
    assert_eq!(part.headers()["content-range"], format!("bytes 10-19/{}", picture.len()));
    assert_eq!(part.bytes().await.unwrap(), &picture[10..20]);
    let past = h.http.get(local(&address)).header("range", "bytes=99999999-").send().await.unwrap();
    assert_eq!(past.status(), 416);

    // No other end, and no other upload, for the same signature.
    let ms = end.timestamp_millis();
    let theirs = core.storage.media_key(&another.image.url).unwrap();
    let ours = core.storage.media_key(&public).unwrap();
    for forged in [address.replace(&ms.to_string(), &(ms + 1).to_string()), address.replace(ours, theirs)] {
        assert_ne!(forged, address);
        let answer = get(&forged).await;
        assert_eq!(
            (answer.status().as_u16(), answer.headers()["cache-control"].clone()),
            (404, "no-store".parse().unwrap())
        );
    }

    // Its owner is given addresses that end; whoever else has its ID, nothing.
    let mine = h.get_asset(&owner, &photo.id).await.unwrap();
    assert_eq!(get(&mine.image.url).await.status(), 200);
    assert_eq!(h.get_asset(&other, &photo.id).await.unwrap_err().reason, "ASSET_NOT_FOUND");

    // Over by the clock: no job has run, and the address itself still has an hour.
    time_passes(&h, &first).await;
    assert_eq!(get(&address).await.status(), 404);
    assert!(h.media_object(&public).await.is_none());
    assert_eq!(get(&h.get_asset(&owner, &photo.id).await.unwrap().image.url).await.status(), 404);
}

#[tokio::test]
async fn an_address_ends_on_its_own_while_something_else_shows_the_upload() {
    let h = start().await;
    let (first, second, third) = (message(), message(), message());
    let report = format!("engagement:report:{}", Uuid::now_v7());
    let core = &h.app.core;
    let owner = h.app.user("owner").await;
    let photo =
        h.upload_and_process(&owner, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, "a.png", "image/png", png(640, 480)).await;
    let id = asset_id(&photo);
    let public = photo.image.url.clone();
    let local = this_instance(&h).await;
    let status = async |address: &str| h.http.get(local(address)).send().await.unwrap().status().as_u16();
    let end = now() + chrono::Duration::hours(1);
    let address = assets::address_until(core, public.clone(), Some(end));
    show(&h, id, &first, Some(end)).await;
    assert!(h.media_object(&public).await.is_none());

    // Forwarded to where nothing disappears: everyone's upload again, there and here.
    show(&h, id, &second, None).await;
    assert!(h.media_object(&public).await.is_some());
    assert_eq!(status(&address).await, 200);
    let over = assets::address_until(core, public.clone(), Some(now() - chrono::Duration::seconds(1)));
    assert_eq!(status(&over).await, 404);

    // The forward is unsent, while a report keeps the files: only the message with an end shows it.
    assets::keep(&core.db, id, &report).await.unwrap();
    let mut conn = core.db.acquire().await.unwrap();
    assets::withdraw(&mut conn, std::slice::from_ref(&second)).await.unwrap();
    settle_files(core, id).await;
    assert!(h.media_object(&public).await.is_none());
    assert_eq!(status(&address).await, 200);

    // A hold that is let go without a word is noticed by the sweep.
    show(&h, id, &third, None).await;
    assert!(h.media_object(&public).await.is_some());
    assets::detach_holder(&mut conn, &third).await.unwrap();
    h.media.sweep_screening().await.unwrap();
    assert!(h.media_object(&public).await.is_none());

    // The message itself is unsent before its time.
    assets::withdraw(&mut conn, std::slice::from_ref(&first)).await.unwrap();
    assert_eq!(status(&address).await, 404);
}

/// A picture is forwarded, or sent, while its files are on the way to the other
/// place: whoever settles them waits for that move, and no reader misses them.
#[tokio::test]
async fn a_move_that_has_begun_is_waited_for_and_hides_nothing() {
    let h = start().await;
    let (first, second) = (message(), message());
    let core = &h.app.core;
    let owner = h.app.user("owner").await;
    let photo =
        h.upload_and_process(&owner, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, "a.png", "image/png", png(640, 480)).await;
    let id = asset_id(&photo);
    let public = photo.image.url.clone();
    let end = now() + chrono::Duration::hours(1);
    show(&h, id, &first, Some(end)).await;

    // Somebody is at it.
    let mut mover = core.db.begin().await.unwrap();
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('media:place:' || $1::text, 0))")
        .bind(id)
        .execute(&mut *mover)
        .await
        .unwrap();
    assets::attach(&core.db, id, &second, Shown::CHOSEN).await.unwrap();
    let ids = [id];
    let settling = assets::settle_files(core, &ids);
    tokio::pin!(settling);
    assert!(tokio::time::timeout(Duration::from_millis(300), &mut settling).await.is_err(), "it waits");
    mover.commit().await.unwrap();
    if settling.await != Settled::InPlace {
        settle_files(core, id).await;
    }
    assert!(h.media_object(&public).await.is_some());

    // There and back, again and again, while somebody looks.
    let address = this_instance(&h).await(&assets::address_until(core, public.clone(), Some(end)));
    let moving = async {
        for _ in 0..10 {
            let mut conn = core.db.acquire().await.unwrap();
            assets::withdraw(&mut conn, std::slice::from_ref(&second)).await.unwrap();
            settle_files(core, id).await;
            assert!(h.media_object(&public).await.is_none());
            show(&h, id, &second, None).await;
        }
    };
    tokio::pin!(moving);
    let mut seen = 0;
    loop {
        tokio::select! {
            () = &mut moving => break,
            answer = h.http.get(&address).send() => {
                assert_eq!(answer.unwrap().status(), 200, "after {seen}");
                seen += 1;
            }
        }
    }
    assert!(seen > 10, "{seen}");
}

/// A video sent while its second step was still to come: what that step writes
/// goes where the rest is, and the list of renditions at its address grows.
#[tokio::test]
async fn a_video_with_an_end_is_finished_out_of_the_public_bucket() {
    let h = start().await;
    let sent = message();
    let core = &h.app.core;
    let owner = h.app.user("owner").await;
    let dir = fixture_dir();
    let clip = video(dir.path(), "v.mp4", VideoSpec { size: "640x360", seconds: 2, rate: 10, audio: true }).await;
    let bytes = read(&clip).await;
    let asset = h.upload(&owner, AssetPurpose::ASSET_PURPOSE_STORY, "v.mp4", "video/mp4", bytes).await;
    let id = asset_id(&asset);
    process_step(&h.media, id).await.unwrap();
    let end = now() + chrono::Duration::hours(1);
    show(&h, id, &sent, Some(end)).await;
    let public = async || core.storage.list_prefix(Bucket::Media, &format!("video/{id}/")).await.unwrap();
    assert!(public().await.is_empty());

    let local = this_instance(&h).await;
    let shown = async || {
        let row = assets::find(core, id).await.unwrap().unwrap();
        let mut attachment = row.stored_attachment();
        assets::refresh_attachments_until(core, vec![(&mut attachment, Some(end))]).await.unwrap();
        attachment.video.as_option().unwrap().clone()
    };
    let text = async |address: &str| {
        let answer = h.http.get(local(address)).send().await.unwrap();
        assert_eq!(answer.status(), 200, "{address}");
        (answer.headers()["cache-control"].to_str().unwrap().to_owned(), answer.text().await.unwrap())
    };
    let first = shown().await;
    let (kept, before) = text(&first.hls_url).await;
    assert_eq!(kept, "private, no-cache", "it is asked about again");
    assert!(!h.http.get(local(&first.poster.url)).send().await.unwrap().bytes().await.unwrap().is_empty());

    process_step(&h.media, id).await.unwrap();
    assert!(public().await.is_empty(), "the second step left nothing behind");
    let ready = shown().await;
    assert_eq!(ready.hls_url, first.hls_url, "the address stays");
    let (_, after) = text(&ready.hls_url).await;
    assert!(after.matches("#EXT-X-STREAM-INF").count() > before.matches("#EXT-X-STREAM-INF").count());
    for address in [&ready.mp4_url, &ready.preview_url, &ready.renditions[0].url] {
        assert_eq!(h.http.get(local(address)).send().await.unwrap().status(), 200, "{address}");
    }
    // What a playlist lists is beside it, under the same address.
    let listed = after.lines().find(|line| !line.is_empty() && !line.starts_with('#')).unwrap();
    let beside = format!("{}/{listed}", ready.hls_url.rsplit_once('/').unwrap().0);
    assert!(text(&beside).await.1.starts_with("#EXTM3U"));

    time_passes(&h, &sent).await;
    for address in [&ready.hls_url, &ready.mp4_url, &beside] {
        assert_eq!(h.http.get(local(address)).send().await.unwrap().status(), 404, "{address}");
    }
}

#[tokio::test]
async fn the_download_address_of_a_file_runs_out_with_what_shows_it() {
    let h = start().await;
    let core = &h.app.core;
    let owner = h.app.user("owner").await;
    let file =
        ready_asset(core, owner.id, AssetPurpose::ASSET_PURPOSE_CHAT_FILE, AssetKind::ASSET_KIND_FILE).await.unwrap();
    let valid = async |seconds: i64| {
        let mut attachment = file.stored_attachment();
        let end = now() + chrono::Duration::seconds(seconds);
        assets::refresh_attachments_until(core, vec![(&mut attachment, Some(end))]).await.unwrap();
        let expires = attachment.url.split(['?', '&']).find_map(|part| part.strip_prefix("X-Amz-Expires="));
        expires.map(|seconds| seconds.parse::<i64>().unwrap())
    };
    assert!((55..=60).contains(&valid(60).await.unwrap()));
    assert_eq!(valid(86_400).await, Some(3600), "never longer than for any other");
    assert_eq!(valid(-5).await, None);
}

/// A photo that opens once: the holder has no end of its own, each view does.
#[tokio::test]
async fn an_upload_shown_only_at_addresses_with_an_end_is_never_public() {
    let h = start().await;
    let core = &h.app.core;
    let owner = h.app.user("owner").await;
    let photo =
        h.upload_and_process(&owner, AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, "a.png", "image/png", png(640, 480)).await;
    let (id, public) = (asset_id(&photo), photo.image.url.clone());
    let holder = message();
    assets::attach_addressed(&core.db, id, &holder, Shown::CHOSEN, None).await.unwrap();
    settle_files(core, id).await;
    assert!(h.media_object(&public).await.is_none());

    let local = this_instance(&h).await;
    let get = async |address: &str| h.http.get(local(address)).send().await.unwrap().status().as_u16();
    let later = now() + chrono::Duration::hours(1);
    let address = assets::address_until(core, public.clone(), Some(later));
    let served = h.http.get(local(&address)).send().await.unwrap();
    assert_eq!(served.status().as_u16(), 200);
    assert_eq!(served.headers()["cache-control"], "private, no-store", "no browser keeps a copy");
    let over = assets::address_until(core, public.clone(), Some(now() - chrono::Duration::seconds(1)));
    assert_eq!(get(&over).await, 404);
    // Whoever sent it cannot look at it again either.
    let mine = h.get_asset(&owner, &photo.id).await.unwrap();
    assert_eq!(get(&mine.image.url).await, 404);

    assets::withdraw(&mut core.db.acquire().await.unwrap(), &[holder]).await.unwrap();
    assert_eq!(get(&address).await, 404, "the last view is over");
}
