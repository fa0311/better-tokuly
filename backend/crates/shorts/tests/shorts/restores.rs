//! A takedown that is reversed: the short is back, row for row.
use crate::common;

use common::*;
use tokuly_media::assets;
use tokuly_proto::{common::SubjectType, shorts::*};
use tokuly_social::lock_copies::{self, Hold};

/// When a row was written.
const BUT: &[&str] = &["media_asset_holders.created_at"];

/// What search was told of the short, oldest first: whether it is to be found. The other tests of this database tell
/// search of theirs meanwhile.
async fn found(ctx: &Ctx, short: &Short) -> Vec<bool> {
    let told = ctx.app.events("search.changed").await;
    told.iter().filter(|event| event.data["id"] == short.id).map(|event| !event.data["doc"].is_null()).collect()
}

#[tokio::test]
async fn a_short_comes_back_with_its_likes_saves_and_figures() {
    let ctx = start().await;
    let (alice, bob, carol) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("carol").await);
    let channel = ctx.channel(&alice, "main").await;
    let tag = unique("restored");
    let short = ctx.short(&alice, &channel, &format!("消されて戻る #{tag}")).await;
    let upload = id(&short.studio.as_option().unwrap().asset_id);
    ctx.like(&bob, &short.id).await;
    ctx.like(&carol, &short.id).await;
    let save = SaveShortRequest { short_id: short.id.clone(), ..Default::default() };
    let _: SaveShortResponse = ctx.call(SHORTS, "SaveShort", Some(&bob), &save).await.unwrap();
    ctx.watch(&bob, &short.id).await;
    ctx.flush().await;
    let rows = async || [ctx.app.rows_naming(&short.id, BUT).await, ctx.app.rows_naming(&tag, BUT).await];
    let (before, seen) = (rows().await, ctx.get(Some(&bob), &short.id).await.unwrap());

    let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
    tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
    ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
    assert_eq!(ctx.get(Some(&alice), &short.id).await.unwrap_err().reason, "SHORT_NOT_FOUND");
    assert!(assets::is_attached(&ctx.app.core, upload).await.unwrap(), "kept");
    assert!(assets::find(&ctx.app.core, upload).await.unwrap().is_none(), "where nobody gets at it");

    ctx.app.reverse_takedown(&takedown).await;
    tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
    for _ in 0..2 {
        ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
    }
    assert_eq!(rows().await, before);
    assert_eq!(ctx.get(Some(&bob), &short.id).await.unwrap(), seen);
}

#[tokio::test]
async fn a_short_comes_back_without_what_a_block_ended_meanwhile() {
    let ctx = start().await;
    let (alice, bob, carol) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("carol").await);
    let channel = ctx.channel(&alice, "main").await;
    let short = ctx.short(&alice, &channel, "消されて戻る").await;
    for fan in [&bob, &carol] {
        ctx.like(fan, &short.id).await;
        let save = SaveShortRequest { short_id: short.id.clone(), ..Default::default() };
        let _: SaveShortResponse = ctx.call(SHORTS, "SaveShort", Some(fan), &save).await.unwrap();
    }
    let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
    tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
    ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
    ctx.block(&alice, &bob).await;
    assert_eq!(ctx.deliver("social.user.blocked", alice.id).await, 1);

    ctx.app.reverse_takedown(&takedown).await;
    tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
    ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
    for table in ["short_saves", "short_likes"] {
        let fans: Vec<uuid::Uuid> =
            sqlx::query_scalar(sqlx::AssertSqlSafe(format!("SELECT user_id FROM {table} WHERE short_id = $1")))
                .bind(id(&short.id))
                .fetch_all(&ctx.app.core.db)
                .await
                .unwrap();
        assert_eq!(fans, [carol.id], "{table}");
    }
    let saves: i64 = sqlx::query_scalar("SELECT save_count FROM shorts WHERE id = $1")
        .bind(id(&short.id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(saves, 1);
}

/// Somebody who liked it erased their account: the engagement domain counts its rows again and says
/// by how much the short is too high, before the short is back or after.
#[tokio::test]
async fn a_short_comes_back_without_the_likes_of_who_was_erased_meanwhile() {
    let ctx = start().await;
    let (alice, bob, gone) = (ctx.app.user("alice").await, ctx.app.user("bob").await, ctx.app.user("gone").await);
    let channel = ctx.channel(&alice, "main").await;
    for told_first in [true, false] {
        let short = ctx.short(&alice, &channel, "消されて戻る").await;
        for fan in [&bob, &gone] {
            ctx.like(fan, &short.id).await;
            let save = SaveShortRequest { short_id: short.id.clone(), ..Default::default() };
            let _: SaveShortResponse = ctx.call(SHORTS, "SaveShort", Some(fan), &save).await.unwrap();
        }
        sqlx::query("UPDATE shorts SET like_count = 2, comment_count = 2 WHERE id = $1")
            .bind(id(&short.id))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
        tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
        ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
        ctx.app.erase_from_takedowns(gone.id).await;
        ctx.app.reverse_takedown(&takedown).await;
        tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
        let tell = async || {
            for counter in ["like_count", "comment_count"] {
                let subjects = &ctx.app.core.subjects;
                subjects.counter_changed(SubjectType::SUBJECT_TYPE_SHORT, id(&short.id), counter, -1).await.unwrap();
            }
        };
        if told_first {
            tell().await;
        }
        ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
        if !told_first {
            tell().await;
        }
        let numbers: (i64, i64, i64) =
            sqlx::query_as("SELECT like_count, comment_count, save_count FROM shorts WHERE id = $1")
                .bind(id(&short.id))
                .fetch_one(&ctx.app.core.db)
                .await
                .unwrap();
        assert_eq!(numbers, (1, 1, 1), "told first: {told_first}");
    }
}

/// The account was locked while its short was taken down: the short is back for
/// its followers, and was in no list or search for a moment.
#[tokio::test]
async fn a_short_of_an_account_locked_meanwhile_comes_back_unlisted() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let short = ctx.short(&alice, &ctx.channel(&alice, "main").await, "消されて戻る").await;
    let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
    tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
    ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
    ctx.set_locked(&alice, true).await;
    ctx.app.reverse_takedown(&takedown).await;
    tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
    let written = found(&ctx, &short).await.len();
    ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
    let row = ctx.row(&short.id).await;
    assert_eq!((row.owner_locked, row.listed), (true, false));
    assert!(!found(&ctx, &short).await.split_off(written).contains(&true));
}

/// Waits until a statement waits for a lock that the backend `pid` holds.
async fn somebody_waits_for(ctx: &Ctx, pid: i32) {
    let waits = "SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE $1 = ANY(pg_blocking_pids(pid)))";
    while !sqlx::query_scalar::<_, bool>(waits).bind(pid).fetch_one(&ctx.app.core.db).await.unwrap() {
        tokio::time::sleep(std::time::Duration::from_millis(5)).await;
    }
}

const LIMIT: std::time::Duration = std::time::Duration::from_secs(60);

/// A short goes by how the account is when it comes back, not by how it was when the short was taken down.
#[tokio::test]
async fn a_short_comes_back_as_suspended_as_its_account_is() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let channel = ctx.channel(&alice, "main").await;
    for suspended in [true, false] {
        // The second one is taken down while the account is suspended.
        let short = ctx.short(&alice, &channel, "消されて戻る").await;
        ctx.app.set_suspended(&alice, !suspended).await;
        ctx.shorts.sync_owner_suspension(alice.id).await.unwrap();
        let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
        tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
        ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
        ctx.app.set_suspended(&alice, suspended).await;
        ctx.shorts.sync_owner_suspension(alice.id).await.unwrap();
        ctx.app.reverse_takedown(&takedown).await;
        tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();
        let written = found(&ctx, &short).await.len();
        ctx.deliver_event("admin.content.restored", None, takedown.restored.clone()).await;
        let row = ctx.row(&short.id).await;
        assert_eq!((row.suspended, row.listed), (suspended, !suspended));
        assert_eq!(ctx.get(Some(&bob), &short.id).await.is_ok(), !suspended);
        assert_eq!(found(&ctx, &short).await.split_off(written).contains(&true), !suspended);
        ctx.app.set_suspended(&alice, false).await;
        ctx.shorts.sync_owner_suspension(alice.id).await.unwrap();
    }
}

/// The account is locked or suspended while its short comes back: the restore has read that it is not, and its row is
/// not there yet for the pass over the account's shorts to find.
#[tokio::test]
async fn a_lock_or_suspension_while_a_short_is_being_restored_leaves_it_unlisted() {
    let ctx = start().await;
    for suspension in [false, true] {
        let owner = ctx.app.user("owner").await;
        let short = ctx.short(&owner, &ctx.channel(&owner, "main").await, "消されて戻る").await;
        let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_SHORT, &short.id).await;
        tokuly_media::testing::keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
        ctx.deliver_event("admin.content.removed", None, takedown.removed.clone()).await;
        ctx.app.reverse_takedown(&takedown).await;
        tokuly_media::testing::put_back(&ctx.app.core, takedown.action_id).await.unwrap();

        let mut kept = ctx.app.core.db.begin().await.unwrap();
        let pid: i32 =
            sqlx::query_scalar("SELECT pg_backend_pid() FROM content_takedown_rows WHERE action_id = $1 FOR UPDATE")
                .bind(takedown.action_id)
                .fetch_one(&mut *kept)
                .await
                .unwrap();
        let changes = async {
            // The restore has come as far as what is held here.
            somebody_waits_for(&ctx, pid).await;
            let let_go = async {
                tokio::time::sleep(std::time::Duration::from_millis(200)).await;
                kept.rollback().await.unwrap();
            };
            if suspension {
                ctx.app.set_suspended(&owner, true).await;
                let banned = serde_json::json!({ "user_id": owner.id });
                tokio::join!(ctx.deliver_event("identity.user.banned", None, banned), let_go);
            } else {
                ctx.set_locked(&owner, true).await;
                tokio::join!(ctx.deliver_lock_change(&owner), let_go);
            }
        };
        let restores = ctx.deliver_event("admin.content.restored", None, takedown.restored.clone());
        let both = async { tokio::join!(restores, changes) };
        tokio::time::timeout(LIMIT, both).await.expect("the restore and the change");
        let row = ctx.row(&short.id).await;
        assert_eq!((row.owner_locked, row.suspended, row.listed), (!suspension, suspension, false));
        assert_ne!(found(&ctx, &short).await.last(), Some(&true), "the last word to search");
    }
}

/// The account is locked or suspended, and the pass over its shorts done, while a new one is on its way in: the
/// request has looked at the account before.
#[tokio::test]
async fn a_short_added_right_after_a_lock_or_suspension_is_never_listed() {
    let ctx = start().await;
    for suspension in [false, true] {
        let owner = ctx.app.user("owner").await;
        let channel = ctx.channel(&owner, "main").await;
        let mut kept = ctx.app.core.db.begin().await.unwrap();
        lock_copies::hold(&mut kept, "shorts", owner.id, Hold::Pass).await.unwrap();
        let changes = async {
            match suspension {
                true => ctx.app.set_suspended(&owner, true).await,
                false => ctx.set_locked(&owner, true).await,
            }
        };
        let short = ctx.app.once_it_waits(kept, ctx.short(&owner, &channel, "間に合わない"), changes).await;
        let row = ctx.row(&short.id).await;
        assert_eq!((row.owner_locked, row.suspended, row.listed), (!suspension, suspension, false));
        assert!(!found(&ctx, &short).await.contains(&true));
    }
}

/// An edit has read that the account is open; until it holds the short, the account is locked and the pass was here.
#[tokio::test]
async fn a_mention_added_while_the_account_is_locked_tells_no_stranger() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let short = ctx.short(&alice, &ctx.channel(&alice, "main").await, "まだ").await;
    let mut pass = ctx.app.core.db.begin().await.unwrap();
    // As every pass does it: the owner, alone, and then the short.
    lock_copies::hold(&mut pass, "shorts", alice.id, Hold::Pass).await.unwrap();
    let pid: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM shorts WHERE id = $1 FOR UPDATE")
        .bind(id(&short.id))
        .fetch_one(&mut *pass)
        .await
        .unwrap();
    let locks = async {
        somebody_waits_for(&ctx, pid).await;
        ctx.set_locked(&alice, true).await;
        sqlx::query("UPDATE shorts SET owner_locked = true WHERE id = $1")
            .bind(id(&short.id))
            .execute(&mut *pass)
            .await
            .unwrap();
        pass.commit().await.unwrap();
    };
    let edit = UpdateShortRequest {
        short_id: short.id.clone(),
        caption: Some(format!("@{} 見てね", bob.handle)),
        ..Default::default()
    };
    let both = async { tokio::join!(ctx.update(&alice, &edit), locks) };
    tokio::time::timeout(LIMIT, both).await.expect("the edit and the lock").0.unwrap();
    assert!(ctx.notified(bob.id).await.is_empty());
    // Once the account is open, he is told.
    ctx.set_locked(&alice, false).await;
    ctx.deliver_lock_change(&alice).await;
    assert_eq!(ctx.notified(bob.id).await, ["shorts.mention"]);
}

/// The job that tells of a new short has read that the account is open; before it holds it, the account is locked or
/// suspended, and the pass was here.
#[tokio::test]
async fn a_lock_or_suspension_right_before_an_announcement_is_heeded() {
    let ctx = start().await;
    for (suspension, expected) in [(false, 1), (true, 0)] {
        let owner = ctx.app.user("owner").await;
        let (follower, stranger) = (ctx.app.user("follower").await, ctx.app.user("stranger").await);
        ctx.follow(&follower, &owner).await;
        let channel = ctx.channel(&owner, "main").await;
        for user in [&follower, &stranger] {
            ctx.subscribe(user, &channel, tokuly_proto::video::NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
        }
        let short = ctx.short(&owner, &channel, "新作").await;
        let mut held = ctx.app.core.db.begin().await.unwrap();
        lock_copies::hold(&mut held, "shorts", owner.id, Hold::Pass).await.unwrap();
        let changes = async {
            match suspension {
                true => ctx.app.set_suspended(&owner, true).await,
                false => ctx.set_locked(&owner, true).await,
            }
        };
        let job = tokuly_shorts::events::AnnounceJob { short_id: id(&short.id), after: None };
        assert_eq!(ctx.app.once_it_waits(held, ctx.shorts.announce(job), changes).await.unwrap(), expected);
        assert_eq!(ctx.notified(follower.id).await.len() as u64, expected);
        assert!(ctx.notified(stranger.id).await.is_empty());
    }
}

/// The account is open again and the pass has not come to its short yet: a stranger who is mentioned now cannot open it,
/// and is told once by the pass that opens it.
#[tokio::test]
async fn a_mention_right_after_an_unlock_is_told_of_by_the_pass_that_opens_the_short() {
    let ctx = start().await;
    for suspension in [false, true] {
        let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
        let short = ctx.short(&alice, &ctx.channel(&alice, "main").await, "まだ").await;
        let pass = async || match suspension {
            true => ctx.shorts.sync_owner_suspension(alice.id).await.unwrap(),
            false => drop(ctx.shorts.sync_owner_lock(alice.id).await.unwrap()),
        };
        for closed in [true, false] {
            match suspension {
                true => ctx.app.set_suspended(&alice, closed).await,
                false => ctx.set_locked(&alice, closed).await,
            }
            if closed {
                pass().await;
            }
        }
        let edit = UpdateShortRequest {
            short_id: short.id.clone(),
            caption: Some(format!("@{} 見てね", bob.handle)),
            ..Default::default()
        };
        ctx.update(&alice, &edit).await.unwrap();
        assert_eq!(ctx.get(Some(&bob), &short.id).await.unwrap_err().reason, "SHORT_NOT_FOUND");
        assert!(ctx.notified(bob.id).await.is_empty(), "suspension: {suspension}");
        for _ in 0..2 {
            pass().await;
            assert_eq!(ctx.notified(bob.id).await, ["shorts.mention"], "suspension: {suspension}");
        }
        ctx.get(Some(&bob), &short.id).await.unwrap();
    }
}

/// The same for the announcement, which tells nobody later whom it left out.
#[tokio::test]
async fn right_after_an_unlock_a_short_is_announced_to_nobody_who_cannot_open_it_yet() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let (follower, stranger) = (ctx.app.user("follower").await, ctx.app.user("stranger").await);
    ctx.follow(&follower, &owner).await;
    let channel = ctx.channel(&owner, "main").await;
    for user in [&follower, &stranger] {
        ctx.subscribe(user, &channel, tokuly_proto::video::NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
    }
    let short = ctx.short(&owner, &channel, "新作").await;
    ctx.set_locked(&owner, true).await;
    ctx.deliver_lock_change(&owner).await;
    ctx.set_locked(&owner, false).await;
    let job = tokuly_shorts::events::AnnounceJob { short_id: id(&short.id), after: None };
    assert_eq!(ctx.shorts.announce(job).await.unwrap(), 1);
    ctx.deliver_lock_change(&owner).await;
    ctx.get(Some(&stranger), &short.id).await.unwrap();
    assert_eq!(ctx.notified(follower.id).await, ["shorts.published"]);
    assert!(ctx.notified(stranger.id).await.is_empty());
}
