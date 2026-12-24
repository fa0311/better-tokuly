//! A day's vlogs as one video: asked for once, made of what the day has, kept for a day.
use tokuly_core::{ids::new_id, storage::Bucket};
use tokuly_proto::moments::{
    DeleteVlogRequest, DeleteVlogResponse, GetVlogDayVideoRequest, GetVlogDayVideoResponse, MakeVlogDayVideoRequest,
    MakeVlogDayVideoResponse, VlogDayVideo, VlogDayVideoStatus,
};
use tokuly_testkit::{RpcError, TestUser};
use uuid::Uuid;

use crate::common::*;

const MAKING: VlogDayVideoStatus = VlogDayVideoStatus::VLOG_DAY_VIDEO_STATUS_MAKING;
const READY: VlogDayVideoStatus = VlogDayVideoStatus::VLOG_DAY_VIDEO_STATUS_READY;
const FAILED: VlogDayVideoStatus = VlogDayVideoStatus::VLOG_DAY_VIDEO_STATUS_FAILED;

async fn make(ctx: &Ctx, user: &TestUser, date: &str) -> Result<VlogDayVideo, RpcError> {
    let request = MakeVlogDayVideoRequest { date: date.to_owned(), ..Default::default() };
    let made: MakeVlogDayVideoResponse = ctx.call("MakeVlogDayVideo", user, &request).await?;
    Ok(made.video.into_option().expect("a video"))
}

async fn get(ctx: &Ctx, user: &TestUser, date: &str) -> Option<VlogDayVideo> {
    let request = GetVlogDayVideoRequest { date: date.to_owned(), ..Default::default() };
    let got: GetVlogDayVideoResponse = ctx.call("GetVlogDayVideo", user, &request).await.expect("GetVlogDayVideo");
    got.video.into_option()
}

/// The videos asked for by `user`, the latest last.
async fn asked(ctx: &Ctx, user: &TestUser) -> Vec<Uuid> {
    sqlx::query_scalar("SELECT id FROM moment_day_videos WHERE user_id = $1 ORDER BY created_at")
        .bind(user.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap()
}

/// As the job leaves it when it is done; the joining itself is tested in the media crate.
async fn finish(ctx: &Ctx, video_id: Uuid) -> String {
    let key = format!("vlog-days/{video_id}.mp4");
    ctx.app.core.storage.put(Bucket::Private, &key, b"a film".to_vec(), "video/mp4").await.unwrap();
    sqlx::query("UPDATE moment_day_videos SET status = 2, size_bytes = 6 WHERE id = $1")
        .bind(video_id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    key
}

#[tokio::test]
async fn a_day_is_asked_for_once_and_again_when_its_clips_change() {
    let ctx = start().await;
    let a = ctx.app.user("あや").await;
    assert_eq!(make(&ctx, &a, "2026-01-01").await.unwrap_err().reason, "VLOG_DAY_EMPTY");
    assert_eq!(make(&ctx, &a, "きょう").await.unwrap_err().reason, "INVALID_DATE");

    let first = ctx.vlog(&a, "朝").await;
    let second = ctx.vlog(&a, "昼").await;
    let date = first.date.clone();
    assert!(get(&ctx, &a, &date).await.is_none());
    let (one, two) = tokio::join!(make(&ctx, &a, &date), make(&ctx, &a, &date));
    assert!(one.unwrap().status == MAKING && two.unwrap().status == MAKING);
    let videos = asked(&ctx, &a).await;
    assert_eq!(videos.len(), 1, "two requests at once ask for one video");

    let key = finish(&ctx, videos[0]).await;
    let ready = get(&ctx, &a, &date).await.expect("the video");
    assert!(ready.status == READY && ready.size_bytes == 6, "{ready:?}");
    assert!(ready.url.contains(&key), "{}", ready.url);
    assert_eq!(make(&ctx, &a, &date).await.unwrap().status, READY);
    let b = ctx.app.user("べに").await;
    assert!(get(&ctx, &b, &date).await.is_none(), "it is the owner's alone");

    // A clip that was deleted is in no video handed out from then on.
    let request = DeleteVlogRequest { vlog_id: second.id.clone(), ..Default::default() };
    let _: DeleteVlogResponse = ctx.call("DeleteVlog", &a, &request).await.unwrap();
    assert!(get(&ctx, &a, &date).await.is_none());
    assert_eq!(make(&ctx, &a, &date).await.unwrap().status, MAKING);

    // The clips of this test have no files: the job says that it failed, and it can be asked for anew.
    let latest = *asked(&ctx, &a).await.last().unwrap();
    ctx.moments.join_day(latest).await.unwrap();
    assert_eq!(get(&ctx, &a, &date).await.unwrap().status, FAILED);
    assert_eq!(make(&ctx, &a, &date).await.unwrap().status, MAKING);
    assert_eq!(asked(&ctx, &a).await.len(), 3);
    ctx.moments.join_day(new_id()).await.unwrap();
}

#[tokio::test]
async fn a_video_goes_with_its_file_after_a_day_and_with_the_account() {
    let ctx = start().await;
    let users = [ctx.app.user("あや").await, ctx.app.user("べに").await];
    let mut keys = Vec::new();
    for user in &users {
        let date = ctx.vlog(user, "").await.date;
        make(&ctx, user, &date).await.unwrap();
        keys.push((finish(&ctx, asked(&ctx, user).await[0]).await, date));
    }
    let there = async |key: &str| ctx.app.core.storage.head(Bucket::Private, key).await.unwrap().is_some();

    sqlx::query("UPDATE moment_day_videos SET created_at = now() - interval '25 hours' WHERE user_id = $1")
        .bind(users[0].id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(get(&ctx, &users[0], &keys[0].1).await.is_none());
    ctx.moments.purge_day_videos().await.unwrap();
    assert!(!there(&keys[0].0).await && there(&keys[1].0).await);

    ctx.moments.erase_account(users[1].id).await.unwrap();
    assert!(!there(&keys[1].0).await && asked(&ctx, &users[1]).await.is_empty());
}
