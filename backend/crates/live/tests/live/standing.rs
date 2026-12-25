//! An account is locked or suspended at the very moment something of its
//! channels is written or told: after the write has read how the account is,
//! before it holds the account. The write goes by how the account is when it
//! holds it, so neither the pass that is over nor the one to come misses it.
use crate::common;

use common::*;
use tokuly_live::{
    clips,
    events::{AnnounceJob, AnnouncePhase},
};
use tokuly_proto::{common::Visibility, live::*, media::AssetPurpose, video::Channel};
use tokuly_social::{
    graph::ContentAudience,
    lock_copies::{self, Hold, Standing},
};
use tokuly_testkit::TestUser;
use tokuly_video::videos::{self, NewVideo};

/// Runs `work` up to where it holds `owner`; there the account is locked, or suspended.
async fn changed_before<T>(ctx: &Ctx, owner: &TestUser, suspension: bool, work: impl Future<Output = T>) -> T {
    let mut held = ctx.app.core.db.begin().await.unwrap();
    lock_copies::hold(&mut held, "live", owner.id, Hold::Pass).await.unwrap();
    ctx.app.once_it_waits(held, work, change(ctx, owner, suspension)).await
}

async fn change(ctx: &Ctx, owner: &TestUser, suspension: bool) {
    match suspension {
        true => ctx.app.set_suspended(owner, true).await,
        false => ctx.set_locked(owner, true).await,
    }
}

/// The pass of a lock, or of a suspension.
async fn pass(ctx: &Ctx, owner: &TestUser, suspension: bool) {
    match suspension {
        true => ctx.live.sync_owner_suspension(owner.id).await.unwrap(),
        false => drop(ctx.live.sync_owner_lock(owner.id).await.unwrap()),
    }
}

async fn video(ctx: &Ctx, owner: &TestUser, channel: &Channel) -> videos::VideoRow {
    let file =
        tokuly_media::testing::ready_video(&ctx.app.core, owner.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.unwrap();
    let new = NewVideo {
        visibility: Visibility::VISIBILITY_PUBLIC,
        publish: true,
        ..NewVideo::new(id(&channel.summary.id), file.id, "元動画")
    };
    let video_id = videos::create_from_asset(&ctx.app.core, new).await.unwrap();
    videos::find_by_id(&ctx.app.core, video_id).await.unwrap().unwrap()
}

fn cut_of(video: &videos::VideoRow) -> CreateClipRequest {
    CreateClipRequest {
        video_id: video.short_id.clone(),
        title: "切り抜き".into(),
        start_seconds: 0.0,
        duration_seconds: 5.0,
        ..Default::default()
    }
}

/// A clip of `source` by `fan` whose upload is ready while the clip is not yet: what a cut leaves.
async fn cut(ctx: &Ctx, fan: &TestUser, source: &videos::VideoRow) -> (uuid::Uuid, uuid::Uuid) {
    let created: CreateClipResponse =
        ctx.call(CLIPS, "CreateClip", Some(fan), &cut_of(source)).await.expect("the clip");
    let clip_id = id(&created.clip.id);
    let purpose = AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE;
    let media = tokuly_media::testing::ready_video(&ctx.app.core, source.owner_id, purpose).await.unwrap().id;
    sqlx::query("UPDATE live_clips SET asset_id = $2 WHERE id = $1")
        .bind(clip_id)
        .bind(media)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let shown = tokuly_media::assets::Shown::CHOSEN;
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    tokuly_media::assets::attach(&mut *tx, media, &clips::holder(clip_id), shown).await.unwrap();
    tx.commit().await.unwrap();
    (clip_id, media)
}

/// A clip everyone finds.
async fn ready_clip(ctx: &Ctx, fan: &TestUser, source: &videos::VideoRow) -> (uuid::Uuid, uuid::Uuid) {
    let (clip_id, media) = cut(ctx, fan, source).await;
    ctx.live.sync_clip_asset(media).await.unwrap();
    assert_eq!(open(ctx, clip_id, media).await, (true, true));
    (clip_id, media)
}

/// Whether search finds the clip by its last document, and whether its media is shown to everyone.
async fn open(ctx: &Ctx, clip_id: uuid::Uuid, media: uuid::Uuid) -> (bool, bool) {
    let found = ctx.search_docs(&clip_id.to_string()).await.pop().flatten().is_some();
    let shown = sqlx::query_scalar("SELECT open FROM media_asset_holders WHERE asset_id = $1 AND holder = $2")
        .bind(media)
        .bind(clips::holder(clip_id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    (found, shown)
}

#[tokio::test]
async fn a_stream_created_right_after_a_lock_or_suspension_is_in_no_search() {
    let ctx = start().await;
    for suspension in [false, true] {
        let owner = ctx.app.user("owner").await;
        let channel = ctx.channel(&owner, "ch").await;
        let stream = changed_before(&ctx, &owner, suspension, ctx.stream(&owner, &channel, "間に合わない")).await;
        let row = ctx.row(&stream).await;
        assert_eq!((row.owner_locked, row.suspended), (!suspension, suspension));
        assert!(ctx.search_docs(&card(&stream).id).await.iter().all(Option::is_none));
    }
}

/// The other way round: the stream is on its way in when the pass comes. The pass waits for it and finds it.
#[tokio::test]
async fn a_pass_waits_for_a_stream_that_is_being_created() {
    let ctx = start().await;
    for suspension in [false, true] {
        let owner = ctx.app.user("owner").await;
        let channel = ctx.channel(&owner, "ch").await;
        // The create holds the owner and waits for this, the next lock in the order.
        let mut held = ctx.app.core.db.begin().await.unwrap();
        sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
            .bind(format!("live:streams:{}", id(&channel.summary.id).simple()))
            .execute(&mut *held)
            .await
            .unwrap();
        let (passing, passes) = tokio::sync::oneshot::channel();
        let meanwhile = async {
            change(&ctx, &owner, suspension).await;
            passing.send(()).unwrap();
            // Enough for the pass to get to the hold.
            tokio::time::sleep(std::time::Duration::from_millis(200)).await;
        };
        let passes = async {
            passes.await.unwrap();
            pass(&ctx, &owner, suspension).await;
        };
        let creates = ctx.app.once_it_waits(held, ctx.stream(&owner, &channel, "ぎりぎり"), meanwhile);
        let (stream, ()) = tokio::join!(creates, passes);
        let row = ctx.row(&stream).await;
        assert_eq!((row.owner_locked, row.suspended), (!suspension, suspension));
        assert!(ctx.search_docs(&card(&stream).id).await.pop().unwrap().is_none(), "the last word to search");
    }
}

#[tokio::test]
async fn nothing_is_cut_from_an_account_locked_or_suspended_at_that_moment() {
    let ctx = start().await;
    let fan = ctx.app.user("fan").await;
    for suspension in [false, true] {
        let owner = ctx.app.user("owner").await;
        let source = video(&ctx, &owner, &ctx.channel(&owner, "ch").await).await;
        let request = cut_of(&source);
        let refused = changed_before(&ctx, &owner, suspension, ctx.reason(CLIPS, "CreateClip", Some(&fan), &request));
        assert_eq!(refused.await, "CLIP_SOURCE_NOT_PUBLIC");
    }
}

#[tokio::test]
async fn a_clip_that_gets_ready_right_after_a_lock_or_suspension_is_not_found() {
    let ctx = start().await;
    let fan = ctx.app.user("fan").await;
    for suspension in [false, true] {
        let owner = ctx.app.user("owner").await;
        let source = video(&ctx, &owner, &ctx.channel(&owner, "ch").await).await;
        let (clip_id, media) = cut(&ctx, &fan, &source).await;
        changed_before(&ctx, &owner, suspension, ctx.live.sync_clip_asset(media)).await.unwrap();
        let clip = clips::find_by_id(&ctx.app.core, clip_id).await.unwrap().unwrap();
        assert!(clip.is_ready());
        assert_eq!(open(&ctx, clip_id, media).await, (false, false));
        // The pass brings it back with the account.
        ctx.app.set_suspended(&owner, false).await;
        ctx.set_locked(&owner, false).await;
        pass(&ctx, &owner, suspension).await;
        assert_eq!(open(&ctx, clip_id, media).await, (true, true));
    }
}

/// A new title, and a change of the source, write the document again.
#[tokio::test]
async fn a_clip_written_again_right_after_a_lock_or_suspension_is_not_found() {
    let ctx = start().await;
    let fan = ctx.app.user("fan").await;
    for (suspension, renamed) in [(false, false), (false, true), (true, false), (true, true)] {
        let owner = ctx.app.user("owner").await;
        let source = video(&ctx, &owner, &ctx.channel(&owner, "ch").await).await;
        let (clip_id, media) = ready_clip(&ctx, &fan, &source).await;
        let writes = async {
            if renamed {
                let request =
                    UpdateClipRequest {
                        clip_id: clip_id.to_string(), title: "新しい題".into(), ..Default::default()
                    };
                let _: UpdateClipResponse = ctx.call(CLIPS, "UpdateClip", Some(&fan), &request).await.unwrap();
            } else {
                ctx.live.reindex_clips_of_video(source.id).await.unwrap();
            }
        };
        changed_before(&ctx, &owner, suspension, writes).await;
        assert!(!open(&ctx, clip_id, media).await.0, "suspension: {suspension}, renamed: {renamed}");
    }
}

/// What is cut from a stream is still being checked when its source opens to everyone, or the account does: nobody is
/// refused for that, the clips that are ready follow, and this one is shown once it is READY.
#[tokio::test]
async fn a_clip_whose_upload_is_being_checked_holds_up_no_other() {
    let ctx = start().await;
    let (owner, fan) = (ctx.app.user("owner").await, ctx.app.user("fan").await);
    let channel = ctx.channel(&owner, "ch").await;
    let source = video(&ctx, &owner, &channel).await;
    let (ready, ready_media) = ready_clip(&ctx, &fan, &source).await;
    let (waiting, waiting_media) = cut(&ctx, &fan, &source).await;
    let checked = async |since: &str| {
        sqlx::query(sqlx::AssertSqlSafe(format!("UPDATE media_assets SET screening_since = {since} WHERE id = $1")))
            .bind(waiting_media)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    };
    checked("now()").await;
    ctx.set_locked(&owner, true).await;
    pass(&ctx, &owner, false).await;
    assert_eq!(open(&ctx, ready, ready_media).await, (false, false));
    ctx.set_locked(&owner, false).await;
    pass(&ctx, &owner, false).await;
    assert_eq!(open(&ctx, ready, ready_media).await, (true, true));
    ctx.live.reindex_clips_of_video(source.id).await.unwrap();
    assert_eq!(open(&ctx, waiting, waiting_media).await, (false, false));
    checked("NULL").await;
    ctx.live.sync_clip_asset(waiting_media).await.unwrap();
    assert_eq!(open(&ctx, waiting, waiting_media).await, (true, true));
}

/// A clip gets READY after a rename has read it: the document is written from the clip as it is then.
#[tokio::test]
async fn a_clip_renamed_while_it_gets_ready_is_found_by_its_new_title() {
    let ctx = start().await;
    let (owner, fan) = (ctx.app.user("owner").await, ctx.app.user("fan").await);
    let source = video(&ctx, &owner, &ctx.channel(&owner, "ch").await).await;
    let (clip_id, _) = cut(&ctx, &fan, &source).await;
    let mut held = ctx.app.core.db.begin().await.unwrap();
    lock_copies::hold(&mut held, "live", owner.id, Hold::Pass).await.unwrap();
    let request =
        UpdateClipRequest { clip_id: clip_id.to_string(), title: "新しい題".into(), ..Default::default() };
    let gets_ready = async {
        let ready = "UPDATE live_clips SET status = 2 WHERE id = $1";
        sqlx::query(ready).bind(clip_id).execute(&ctx.app.core.db).await.unwrap();
    };
    let renames = ctx.call::<_, UpdateClipResponse>(CLIPS, "UpdateClip", Some(&fan), &request);
    let renamed = ctx.app.once_it_waits(held, renames, gets_ready).await.unwrap();
    assert_eq!(renamed.clip.status, ClipStatus::CLIP_STATUS_READY);
    let document = ctx.search_docs(&clip_id.to_string()).await.pop().flatten().expect("it is found");
    assert_eq!(document["title"], "新しい題");
}

/// Who is told that a stream is on air: its subscribers, of whom a lock leaves the followers.
#[tokio::test]
async fn a_lock_or_suspension_right_before_an_announcement_is_heeded() {
    let ctx = start().await;
    for (suspension, expected) in [(false, 1), (true, 0)] {
        let owner = ctx.app.user("owner").await;
        let (follower, stranger) = (ctx.app.user("follower").await, ctx.app.user("stranger").await);
        ctx.follow(&follower, &owner).await;
        let channel = ctx.channel(&owner, "ch").await;
        for user in [&follower, &stranger] {
            ctx.subscribe(user, &channel, tokuly_proto::video::NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
        }
        let stream = ctx.on_air(&owner, &channel, "はじまるよ").await;
        let job = |phase| AnnounceJob { stream_id: sid(&stream), phase, after: None };
        assert_eq!(ctx.live.announce(job(AnnouncePhase::Reminders)).await.unwrap(), 0, "nobody asked");
        let told =
            changed_before(&ctx, &owner, suspension, ctx.live.announce(job(AnnouncePhase::Subscribers))).await.unwrap();
        assert_eq!(told, expected);
        assert_eq!(ctx.notifications(&follower, "live.started").await.len() as u64, expected);
        assert!(ctx.notifications(&stranger, "live.started").await.is_empty());
    }
}

/// The account is unlocked, or its suspension over, and the pass has not come to the stream yet: whoever cannot open it
/// at that moment is not told, nor later.
#[tokio::test]
async fn right_after_an_unlock_a_stream_is_announced_to_nobody_who_cannot_open_it_yet() {
    let ctx = start().await;
    for (suspension, expected) in [(false, 1), (true, 0)] {
        let owner = ctx.app.user("owner").await;
        let (follower, stranger) = (ctx.app.user("follower").await, ctx.app.user("stranger").await);
        ctx.follow(&follower, &owner).await;
        let channel = ctx.channel(&owner, "ch").await;
        for user in [&follower, &stranger] {
            ctx.subscribe(user, &channel, tokuly_proto::video::NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
        }
        let stream = ctx.on_air(&owner, &channel, "はじまるよ").await;
        change(&ctx, &owner, suspension).await;
        pass(&ctx, &owner, suspension).await;
        match suspension {
            true => ctx.app.set_suspended(&owner, false).await,
            false => ctx.set_locked(&owner, false).await,
        }
        for phase in [AnnouncePhase::Reminders, AnnouncePhase::Subscribers] {
            ctx.live.announce(AnnounceJob { stream_id: sid(&stream), phase, after: None }).await.unwrap();
        }
        for (user, told) in [(&follower, expected), (&stranger, 0)] {
            assert_eq!(
                ctx.get_stream(Some(user), &stream.summary.short_id).await.is_ok(),
                told == 1,
                "{}",
                user.handle
            );
            assert_eq!(ctx.notifications(user, "live.started").await.len(), told);
        }
        pass(&ctx, &owner, suspension).await;
        assert!(ctx.get_stream(Some(&stranger), &stream.summary.short_id).await.is_ok());
        assert!(ctx.notifications(&stranger, "live.started").await.is_empty());
    }
}

/// The stream is shown to fewer, or taken off the lists, after the next batch has read it. Who was told before that
/// stays told; the next batch goes by the audience it has then.
#[tokio::test]
async fn a_stream_shown_to_fewer_right_before_a_batch_is_announced_to_no_more_than_those() {
    let ctx = start_with(tokuly_live::LiveConfig { announce_batch_size: 1, ..test_config() }).await;
    for (visibility, expected) in [
        (Visibility::VISIBILITY_FOLLOWERS, 1),
        (Visibility::VISIBILITY_UNLISTED, 0),
        (Visibility::VISIBILITY_PRIVATE, 0),
    ] {
        let owner = ctx.app.user("owner").await;
        let channel = ctx.channel(&owner, "ch").await;
        // Told in this order, one by one.
        let mut fans = [ctx.app.user("a").await, ctx.app.user("b").await, ctx.app.user("c").await];
        fans.sort_by_key(|fan| fan.id);
        let [before, stranger, follower] = &fans;
        ctx.follow(follower, &owner).await;
        for fan in &fans {
            ctx.subscribe(fan, &channel, tokuly_proto::video::NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
        }
        let stream = ctx.on_air(&owner, &channel, "やっぱり").await;
        let job = AnnounceJob { stream_id: sid(&stream), phase: AnnouncePhase::Reminders, after: None };
        assert_eq!(ctx.live.announce(job.clone()).await.unwrap(), 0, "nobody asked");
        assert_eq!(ctx.live.announce(job.clone()).await.unwrap(), 1);
        let mut held = ctx.app.core.db.begin().await.unwrap();
        lock_copies::hold(&mut held, "live", owner.id, Hold::Pass).await.unwrap();
        // The row alone: with the owner held the API would wait.
        let narrows = async {
            sqlx::query("UPDATE live_streams SET visibility = $2 WHERE id = $1")
                .bind(sid(&stream))
                .bind(visibility as i32)
                .execute(&ctx.app.core.db)
                .await
                .unwrap();
        };
        assert_eq!(ctx.app.once_it_waits(held, ctx.live.announce(job.clone()), narrows).await.unwrap(), 0);
        assert_eq!(ctx.live.announce(job.clone()).await.unwrap(), expected, "{visibility:?}");
        for (fan, told) in [(before, 1), (stranger, 0), (follower, expected)] {
            assert_eq!(ctx.notifications(fan, "live.started").await.len() as u64, told, "{visibility:?}");
        }
    }
}

/// Whoever tells people of something posted from a clip asks for its reach with the source's owner held, by how that
/// account is then, and before it has any row.
#[tokio::test]
async fn the_reach_of_a_clip_is_read_with_the_owner_of_its_source_held() {
    let ctx = start().await;
    let fan = ctx.app.user("fan").await;
    for suspension in [false, true] {
        let owner = ctx.app.user("owner").await;
        let source = video(&ctx, &owner, &ctx.channel(&owner, "ch").await).await;
        let (clip_id, _) = ready_clip(&ctx, &fan, &source).await;
        let asks = async {
            let mut tx = ctx.app.core.db.begin().await.unwrap();
            let reach = clips::reach_in(&mut tx, clip_id).await.unwrap().unwrap();
            // A pass waits until this one is over.
            let free: bool = sqlx::query_scalar("SELECT pg_try_advisory_xact_lock(hashtextextended($1, 0))")
                .bind(format!("live:author:{}", owner.id))
                .fetch_one(&ctx.app.core.db)
                .await
                .unwrap();
            assert!(!free);
            (reach.owner_id, reach.owner, reach.copy, reach.audience)
        };
        let now = Standing { locked: !suspension, suspended: suspension };
        let expected = (owner.id, now, Standing::default(), ContentAudience::Public);
        assert_eq!(changed_before(&ctx, &owner, suspension, asks).await, expected);
    }
}

/// Everything that takes several of the domain's locks, at once: nobody waits in a circle, and in the end each copy
/// says what the account is.
#[tokio::test]
async fn passes_and_writes_at_once_take_their_locks_in_one_order() {
    let ctx = start().await;
    let (owner, fan) = (ctx.app.user("owner").await, ctx.app.user("fan").await);
    let channel = ctx.channel(&owner, "ch").await;
    let source = video(&ctx, &owner, &channel).await;
    let stream = ctx.stream(&owner, &channel, "配信").await;
    let mut made = Vec::new();
    for _ in 0..4 {
        made.push(ready_clip(&ctx, &fan, &source).await);
    }
    for round in 0..8 {
        let (locked, suspended) = (round % 2 == 0, round % 4 == 1);
        let changes = async {
            ctx.set_locked(&owner, locked).await;
            pass(&ctx, &owner, false).await;
        };
        let suspends = async {
            ctx.app.set_suspended(&owner, suspended).await;
            pass(&ctx, &owner, true).await;
        };
        let renames = futures::future::join_all(made.iter().rev().map(async |(clip_id, _)| {
            let request =
                UpdateClipRequest { clip_id: clip_id.to_string(), title: format!("{round}"), ..Default::default() };
            let _: UpdateClipResponse = ctx.call(CLIPS, "UpdateClip", Some(&fan), &request).await.unwrap();
        }));
        // Refused while the account is suspended; what counts is that it ends.
        let edit = UpdateStreamRequest {
            stream_id: card(&stream).id.clone(),
            title: Some(format!("{round}")),
            ..Default::default()
        };
        let edits = ctx.call::<_, UpdateStreamResponse>(STREAMS, "UpdateStream", Some(&owner), &edit);
        let (.., edited, first, second) = tokio::join!(
            changes,
            suspends,
            renames,
            edits,
            ctx.live.reindex_clips_of_video(source.id),
            ctx.live.reindex_clips_of_video(source.id),
        );
        first.unwrap();
        second.unwrap();
        if let Err(error) = edited {
            assert_ne!(error.code, "internal", "{error:?}");
        }
        let row = ctx.row(&stream).await;
        assert_eq!((row.owner_locked, row.suspended), (locked, suspended));
        for (clip_id, media) in &made {
            let public = !locked && !suspended;
            assert_eq!(open(&ctx, *clip_id, *media).await, (public, public), "round {round}");
        }
    }
}

/// Whoever locks several clips takes them by ID. A race seldom shows another order, so it is looked at: while the last
/// clip is taken, each that waits for it has the first already. Deletions count most, for they hold no owner.
#[tokio::test]
async fn whoever_locks_several_clips_begins_with_the_first() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let channel = ctx.channel(&owner, "ch").await;
    for path in ["rewrite", "pass", "video deleted", "account erased"] {
        let fan = ctx.app.user("fan").await;
        let source = video(&ctx, &owner, &channel).await;
        let mut made = Vec::new();
        for _ in 0..3 {
            made.push(ready_clip(&ctx, &fan, &source).await.0);
        }
        made.sort_unstable();
        let mut held = ctx.app.core.db.begin().await.unwrap();
        sqlx::query("SELECT 1 FROM live_clips WHERE id = $1 FOR UPDATE")
            .bind(made[2])
            .execute(&mut *held)
            .await
            .unwrap();
        let work = async {
            match path {
                "rewrite" => ctx.live.reindex_clips_of_video(source.id).await.unwrap(),
                "pass" => {
                    ctx.app.set_suspended(&owner, true).await;
                    pass(&ctx, &owner, true).await;
                }
                "video deleted" => {
                    let gone = serde_json::json!({ "video_id": source.id, "short_id": source.short_id,
                        "channel_id": source.channel_id, "owner_id": owner.id, "visibility": 1, "origin": 1 });
                    ctx.deliver_event("video.video.deleted", Some(owner.id), gone).await;
                }
                _ => {
                    let erased = serde_json::json!({ "user_id": fan.id });
                    ctx.deliver_event("identity.user.deleted", None, erased).await;
                }
            }
        };
        let first_is_taken = async {
            let free: Option<uuid::Uuid> =
                sqlx::query_scalar("SELECT id FROM live_clips WHERE id = $1 FOR UPDATE SKIP LOCKED")
                    .bind(made[0])
                    .fetch_optional(&ctx.app.core.db)
                    .await
                    .unwrap();
            assert_eq!(free, None, "{path}");
        };
        ctx.app.once_it_waits(held, work, first_is_taken).await;
        ctx.app.set_suspended(&owner, false).await;
        pass(&ctx, &owner, true).await;
    }
}
