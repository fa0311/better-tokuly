//! A gift is paid and given in one step, whoever else is at it: requests
//! that race, stop or meet a stream that ended, and the gifts an earlier
//! release left unfinished.
use std::time::Duration;

use crate::common;

use common::*;
use futures::future::join_all;
use tokuly_core::prelude::*;
use tokuly_live::gifts::{self, GiftRow};
use tokuly_proto::{live::*, video::Channel};
use tokuly_testkit::TestUser;
use tokuly_wallet::ledger_tx::{self, Account};

/// A streamer on air and a viewer with nothing yet.
struct Scene {
    ctx: Ctx,
    alice: TestUser,
    bob: TestUser,
    channel: Channel,
    stream: Stream,
}

async fn scene() -> Scene {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let channel = ctx.channel(&alice, "きわどいch").await;
    let stream = ctx.on_air(&alice, &channel, "きわどい配信").await;
    Scene { ctx, alice, bob, channel, stream }
}

/// A gift as an earlier release left it: written down, and maybe charged.
struct Unfinished {
    id: Uuid,
    entry_id: Option<Uuid>,
}

impl Scene {
    fn db(&self) -> &sqlx::PgPool {
        &self.ctx.app.core.db
    }

    /// What reaches the streamer of a gift of 100.
    fn net(&self) -> i64 {
        100 - i64::from(self.ctx.wallet.platform_fee_percent())
    }

    /// A gift of 100 from bob to alice in `status`, `charged` or not. The row
    /// is stored last and is young, so no sweep of another test takes it.
    async fn unfinished(&self, status: i32, charged: bool) -> Unfinished {
        let id = Uuid::now_v7();
        let (sender, recipient, channel) = (self.bob.id, self.alice.id, common::id(&self.channel.summary.id));
        let mut entry_id = None;
        if charged {
            let memo = serde_json::json!({ "gift_id": id, "stream_id": sid(&self.stream), "channel_id": channel });
            let key = format!("live.gift:{id}");
            let wallet = &self.ctx.wallet;
            let paid = wallet
                .transfer_with_fee(
                    sender,
                    recipient,
                    100,
                    "live.gift",
                    &key,
                    memo,
                    tokuly_wallet::ledger::Hides::Recipient,
                )
                .await;
            entry_id = Some(paid.unwrap().entry_id);
        }
        sqlx::query(
            "INSERT INTO live_gifts (id, stream_id, channel_id, recipient_id, sender_id, status, coins, tier, message,
                                     highlight_seconds, client_key, ledger_entry_id, fee)
             VALUES ($1, $2, $3, $4, $5, $6, 100, 3, '', 120, $7, $8, $9)",
        )
        .bind(id)
        .bind(sid(&self.stream))
        .bind(channel)
        .bind(recipient)
        .bind(sender)
        .bind(status)
        .bind(unique("unfinished-"))
        .bind(entry_id.filter(|_| status == 3))
        .bind(if status == 3 { 100 - self.net() } else { 0 })
        .execute(self.db())
        .await
        .unwrap();
        Unfinished { id, entry_id }
    }

    async fn find(&self, gift_id: Uuid) -> Option<GiftRow> {
        gifts::find_by_id(&self.ctx.app.core, gift_id).await.unwrap()
    }

    async fn delete_stream(&self) {
        let request = DeleteStreamRequest { stream_id: card(&self.stream).id.clone(), ..Default::default() };
        let _: DeleteStreamResponse =
            self.ctx.call(STREAMS, "DeleteStream", Some(&self.alice), &request).await.unwrap();
    }

    /// Coins of the sender and earnings of the streamer.
    async fn balances(&self) -> (i64, i64) {
        (self.ctx.balance(&self.bob).await.0, self.ctx.balance(&self.alice).await.1)
    }

    /// How many gifts, payments and refunds of payments bob has.
    async fn counts(&self) -> (i64, i64, i64) {
        sqlx::query_as(
            "SELECT (SELECT count(*) FROM live_gifts WHERE sender_id = $1),
                    (SELECT count(*) FROM wallet_entries WHERE from_user_id = $1 AND reason = 'live.gift'),
                    (SELECT count(*) FROM wallet_entries WHERE to_user_id = $1 AND reason = 'live.gift.returned')",
        )
        .bind(self.bob.id)
        .fetch_one(self.db())
        .await
        .unwrap()
    }

    /// Moves alice's earnings by `delta`, as a payout or new income would.
    async fn earn(&self, delta: i64) {
        let mut tx = self.db().begin().await.unwrap();
        let key = unique("adjust-");
        ledger_tx::adjust(&mut tx, self.alice.id, Account::Earnings, delta, &key, &serde_json::json!({}))
            .await
            .unwrap();
        tx.commit().await.unwrap();
    }

    /// The account is erased: identity's part, then the event reaches the live domain (twice, as it may).
    async fn erase(&self, user: &TestUser) {
        sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
            .bind(user.id)
            .execute(self.db())
            .await
            .unwrap();
        for _ in 0..2 {
            self.ctx.deliver_event("identity.user.deleted", None, serde_json::json!({ "user_id": user.id })).await;
        }
    }

    /// Waits until a connection other than `known` waits for a lock one of `holders` has, or stands in line behind it.
    async fn blocked(&self, holders: &[i32], known: &[i32]) -> i32 {
        loop {
            let pid: Option<i32> = sqlx::query_scalar(
                "SELECT pid FROM pg_stat_activity
                 WHERE datname = current_database() AND pg_blocking_pids(pid) && $1 AND pid <> ALL($2) LIMIT 1",
            )
            .bind(holders)
            .bind(known)
            .fetch_optional(self.db())
            .await
            .unwrap();
            match pid {
                Some(pid) => return pid,
                None => tokio::time::sleep(Duration::from_millis(20)).await,
            }
        }
    }

    /// Two settles of one gift, the first held up at the gift's row until `meanwhile` is done and the second waits too.
    async fn two_settles(&self, gift_id: Uuid, meanwhile: impl Future<Output = ()>) {
        let mut holder = self.db().begin().await.unwrap();
        let held: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM live_gifts WHERE id = $1 FOR UPDATE")
            .bind(gift_id)
            .fetch_one(&mut *holder)
            .await
            .unwrap();
        let live = &self.ctx.live;
        let second = async {
            let first = self.blocked(&[held], &[]).await;
            meanwhile.await;
            let release = async {
                self.blocked(&[held, first], &[first]).await;
                holder.rollback().await.unwrap();
            };
            tokio::join!(live.settle_gift(gift_id), release).0
        };
        let both = async { tokio::join!(live.settle_gift(gift_id), second) };
        let outcomes = tokio::time::timeout(Duration::from_secs(60), both).await.expect("the settles stalled");
        eprintln!("{outcomes:?}");
    }
}

/// One settle is refused by the wallet and about to drop the gift; coins
/// arrive and another pays for the same gift. The sender must not be left
/// without the coins and without the gift.
#[tokio::test]
async fn a_refused_gift_is_not_dropped_from_under_a_settle_that_pays() {
    let scene = scene().await;
    let gift = scene.unfinished(1, false).await;
    scene.two_settles(gift.id, scene.ctx.coins(&scene.bob, 100)).await;
    let given = scene.find(gift.id).await;
    let paid = given.as_ref().is_some_and(GiftRow::is_settled);
    assert_eq!(scene.balances().await, if paid { (0, scene.net()) } else { (100, 0) }, "gift: {given:?}");
    assert_eq!(given.is_some(), paid);
}

/// One settle cannot return a gift, because the streamer has used the
/// earnings, and is about to let it stand; the streamer earns again and
/// another settle refunds it. The gift must not stand with the coins back.
#[tokio::test]
async fn a_gift_that_is_returned_does_not_stand() {
    let scene = scene().await;
    scene.ctx.coins(&scene.bob, 100).await;
    scene.delete_stream().await;
    let gift = scene.unfinished(3, true).await;
    scene.earn(-scene.net()).await;
    scene.two_settles(gift.id, scene.earn(500)).await;
    let stands = scene.find(gift.id).await.is_some();
    assert_eq!(scene.balances().await, if stands { (0, 500) } else { (100, 500 - scene.net()) }, "stands: {stands}");
    let sent = scene.ctx.app.events_by("live.gift.sent", scene.bob.id).await.len();
    assert_eq!(sent, usize::from(stands), "a returned gift is not announced");
}

/// A gift that was charged before its process stopped, whose streamer or
/// sender then deletes the account: it was paid, so it stays in the books.
#[tokio::test]
async fn a_paid_gift_outlives_the_accounts() {
    for streamer_leaves in [true, false] {
        let scene = scene().await;
        scene.ctx.coins(&scene.bob, 100).await;
        let paid = scene.unfinished(1, true).await;
        let unpaid = scene.unfinished(1, false).await;
        if streamer_leaves {
            scene.erase(&scene.alice).await;
        } else {
            // The wallet closed first and no longer says who paid.
            let mut tx = scene.db().begin().await.unwrap();
            ledger_tx::unlink_user(&mut tx, scene.bob.id).await.unwrap();
            tx.commit().await.unwrap();
            scene.erase(&scene.bob).await;
        }
        let gift = scene.find(paid.id).await.expect("a paid gift stays");
        assert!(gift.is_settled());
        assert_eq!((gift.ledger_entry_id, gift.coins - gift.fee), (paid.entry_id, scene.net()));
        let left = (gift.sender_id, gift.recipient_id);
        let expected = if streamer_leaves { (Some(scene.bob.id), None) } else { (None, Some(scene.alice.id)) };
        assert_eq!(left, expected, "without the name of who left");
        assert!(scene.find(unpaid.id).await.is_none(), "one that was never paid is nothing");
        let refunded: bool = sqlx::query_scalar("SELECT refunded_at IS NOT NULL FROM wallet_entries WHERE id = $1")
            .bind(paid.entry_id)
            .fetch_one(scene.db())
            .await
            .unwrap();
        assert!(!refunded);
        if streamer_leaves {
            let listed: ListSentGiftsResponse = scene
                .ctx
                .call(GIFTS, "ListSentGifts", Some(&scene.bob), &ListSentGiftsRequest::default())
                .await
                .unwrap();
            assert_eq!(listed.gifts.len(), 1, "the sender sees what they paid for");
        } else {
            let request =
                ListReceivedGiftsRequest { channel_id: scene.channel.summary.id.clone(), ..Default::default() };
            let received: ListReceivedGiftsResponse =
                scene.ctx.call(GIFTS, "ListReceivedGifts", Some(&scene.alice), &request).await.unwrap();
            assert_eq!(received.total_net_coins, scene.net());
        }
    }
}

/// A charged gift whose stream is gone: however many settle it, the coins go
/// back once, the earnings are withdrawn once, and it counts nowhere.
#[tokio::test]
async fn a_charged_gift_without_a_stream_is_returned_once() {
    for status in [1, 3] {
        let scene = scene().await;
        scene.ctx.coins(&scene.bob, 100).await;
        scene.earn(1_000).await;
        scene.delete_stream().await;
        let gift = scene.unfinished(status, true).await;
        assert_eq!(scene.balances().await, (0, 1_000 + scene.net()));
        for outcome in join_all((0..4).map(|_| scene.ctx.live.settle_gift(gift.id))).await {
            let reason = outcome.unwrap_err().reason;
            assert!(reason == "GIFT_RETURNED" || reason == "GIFT_NOT_FOUND", "{reason}");
        }
        assert_eq!(scene.balances().await, (100, 1_000));
        assert_eq!(scene.counts().await, (0, 1, 1));
        assert!(scene.ctx.app.events_by("live.gift.sent", scene.bob.id).await.is_empty());
        let earned: tokuly_proto::wallet::GetEarningsSummaryResponse = scene
            .ctx
            .call(
                "tokuly.wallet.v1.EarningsService",
                "GetEarningsSummary",
                Some(&scene.alice),
                &tokuly_proto::wallet::GetEarningsSummaryRequest::default(),
            )
            .await
            .unwrap();
        assert!(!serde_json::to_string(&earned).unwrap().contains("live.gift"), "a returned gift is no income");
    }
    // Refunded already, with only the row left: it is dropped, and not charged again though its stream is on air.
    let scene = scene().await;
    scene.ctx.coins(&scene.bob, 100).await;
    let gift = scene.unfinished(1, true).await;
    tokuly_wallet::ledger::refund(&scene.ctx.app.core, gift.entry_id.unwrap(), "live.gift.returned").await.unwrap();
    assert_eq!(scene.ctx.live.settle_gift(gift.id).await.unwrap_err().reason, "GIFT_RETURNED");
    assert_eq!((scene.balances().await, scene.counts().await), ((100, 0), (0, 1, 1)));
}

/// A charged gift whose stream is on air becomes a gift like any other, once.
#[tokio::test]
async fn a_charged_gift_is_given_without_paying_again() {
    let scene = scene().await;
    scene.ctx.coins(&scene.bob, 250).await;
    let gift = scene.unfinished(1, true).await;
    let settled = join_all((0..4).map(|_| scene.ctx.live.settle_gift(gift.id))).await;
    assert!(settled.into_iter().all(|gift| gift.unwrap().is_settled()));
    assert_eq!((scene.balances().await, scene.counts().await), ((150, scene.net()), (1, 1, 0)));
    let row = scene.ctx.row(&scene.stream).await;
    assert_eq!((row.gift_count, row.gift_coins, row.gift_net_coins), (1, 100, scene.net()));
    assert_eq!(scene.ctx.app.events_by("live.gift.sent", scene.bob.id).await.len(), 1);
}

/// A double tap that cannot be paid for: every request says why, and nothing
/// is left. The same key pays once the coins are there.
#[tokio::test]
async fn a_double_tap_without_the_coins_answers_the_same_twice() {
    let scene = scene().await;
    let Scene { ctx, bob, stream, .. } = &scene;
    ctx.coins(bob, 99).await;
    for outcome in join_all((0..6).map(|_| ctx.gift(bob, stream, 100, "", "gift-double-1"))).await {
        assert_eq!(outcome.unwrap_err().reason, "INSUFFICIENT_COINS");
    }
    assert_eq!((scene.balances().await, scene.counts().await), ((99, 0), (0, 0, 0)));
    let (_, outcomes) =
        tokio::join!(ctx.coins(bob, 1), join_all((0..6).map(|_| ctx.gift(bob, stream, 100, "", "gift-double-1"))));
    let paid = outcomes.iter().any(|outcome| outcome.is_ok());
    let expected = if paid { ((0, scene.net()), (1, 1, 0)) } else { ((100, 0), (0, 0, 0)) };
    assert_eq!((scene.balances().await, scene.counts().await), expected);
}

/// The stream ended, went away or stopped taking gifts after the request
/// looked at it: decided again under its lock, before anything is paid.
#[tokio::test]
async fn a_gift_to_a_stream_that_changed_meanwhile_is_not_paid() {
    let scene = scene().await;
    let Scene { ctx, alice, bob, stream, .. } = &scene;
    ctx.coins(bob, 100).await;
    let seen = ctx.row(stream).await;
    let give = async || ctx.live.give_gift(&seen, bob.id, 100, "", "gift-stale-01").await.unwrap_err().reason;

    let off =
        UpdateStreamRequest { stream_id: card(stream).id.clone(), gifts_enabled: Some(false), ..Default::default() };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(alice), &off).await.unwrap();
    assert_eq!(give().await, "GIFTS_DISABLED");
    let on = UpdateStreamRequest { gifts_enabled: Some(true), ..off };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(alice), &on).await.unwrap();
    ctx.end(alice, stream).await;
    assert_eq!(give().await, "STREAM_NOT_LIVE");
    scene.delete_stream().await;
    assert_eq!(give().await, "STREAM_NOT_FOUND");
    assert_eq!((scene.balances().await, scene.counts().await), ((100, 0), (0, 0, 0)));
}

/// A request that stops while it is paying leaves nothing, and its
/// repetition gives the gift.
#[tokio::test]
async fn a_request_that_stops_on_the_way_leaves_nothing() {
    let scene = scene().await;
    let Scene { ctx, alice, bob, stream, .. } = &scene;
    ctx.coins(bob, 100).await;
    let mut holder = scene.db().begin().await.unwrap();
    // The streamer has no account before their first income.
    sqlx::query("INSERT INTO wallet_accounts (user_id) VALUES ($1) ON CONFLICT DO NOTHING")
        .bind(alice.id)
        .execute(scene.db())
        .await
        .unwrap();
    let held: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM wallet_accounts WHERE user_id = $1 FOR UPDATE")
        .bind(alice.id)
        .fetch_one(&mut *holder)
        .await
        .unwrap();
    let held = [held];
    tokio::select! {
        outcome = ctx.gift(bob, stream, 100, "", "gift-stops-01") => panic!("it did not wait: {outcome:?}"),
        _ = scene.blocked(&held, &[]) => {}
    }
    holder.rollback().await.unwrap();
    // (The repetition waits for the stream until the database has undone the first.)
    let sent = ctx.gift(bob, stream, 100, "", "gift-stops-01").await.unwrap();
    assert!(sent.message.is_set());
    assert_eq!((scene.balances().await, scene.counts().await), ((0, scene.net()), (1, 1, 0)));
    assert_eq!(ctx.row(stream).await.gift_count, 1);
}

/// More gifts at once than the pool has connections: none holds one while it
/// asks for another (checklist 1), and every coin is accounted for.
#[tokio::test]
async fn many_gifts_at_once_do_not_starve_the_pool() {
    let scene = scene().await;
    let Scene { ctx, bob, stream, .. } = &scene;
    ctx.coins(bob, 1_000).await;
    let keys: Vec<String> = (0..12).map(|i| format!("gift-many-{i:04}")).collect();
    let outcomes = join_all(keys.iter().map(|key| ctx.gift(bob, stream, 100, "", key))).await;
    let paid = outcomes.iter().filter(|outcome| outcome.is_ok()).count();
    assert_eq!(paid, 10, "as many as the coins allow");
    assert!(outcomes.iter().flat_map(|outcome| outcome.as_ref().err()).all(|e| e.reason == "INSUFFICIENT_COINS"));
    assert_eq!((scene.balances().await, scene.counts().await), ((0, 10 * scene.net()), (10, 10, 0)));
    assert_eq!(ctx.row(stream).await.gift_count, 10);
}

/// Whatever became of the stream since, a repeated request is answered with
/// the gift that was paid, and pays for nothing more.
#[tokio::test]
async fn a_repeated_request_is_answered_with_the_first_gift() {
    let scene = scene().await;
    let Scene { ctx, alice, bob, stream, .. } = &scene;
    ctx.coins(bob, 500).await;
    let first = ctx.gift(bob, stream, 100, "", "gift-again-01").await.unwrap();
    let gift_id = first.gift.as_option().unwrap().id.clone();
    let again = async || {
        let sent = ctx.gift(bob, stream, 100, "", "gift-again-01").await.unwrap();
        assert_eq!(sent.gift.as_option().unwrap().id, gift_id);
        assert_eq!(sent.balance, 400);
        sent
    };
    assert_eq!(again().await.message, first.message);
    ctx.end(alice, stream).await;
    assert!(again().await.message.is_set());
    scene.delete_stream().await;
    assert!(!again().await.message.is_set(), "a deleted stream has no chat");
    assert_eq!(ctx.gift(bob, stream, 100, "", "gift-again-02").await.unwrap_err().reason, "STREAM_NOT_FOUND");
    assert_eq!((scene.balances().await, scene.counts().await), ((400, scene.net()), (1, 1, 0)));
}

/// While a gift is being paid its stream cannot end, and its chat and counters
/// go on; while a stream ends no gift is paid.
#[tokio::test]
async fn a_stream_and_a_gift_wait_for_each_other_and_the_chat_for_neither() {
    let scene = scene().await;
    let Scene { ctx, alice, bob, stream, .. } = &scene;
    let id = sid(stream);
    ctx.coins(bob, 200).await;
    ctx.coins(alice, 1).await;
    let end = || ctx.live.finish_stream(id, EndReason::END_REASON_STREAMER, None, Some(alice.id));

    // The gift is held up at the streamer's wallet.
    let mut holder = scene.db().begin().await.unwrap();
    let held: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM wallet_accounts WHERE user_id = $1 FOR UPDATE")
        .bind(alice.id)
        .fetch_one(&mut *holder)
        .await
        .unwrap();
    let meanwhile = async {
        let paying = scene.blocked(&[held], &[]).await;
        let counted = sqlx::query("UPDATE live_streams SET viewer_count = 7 WHERE id = $1").bind(id);
        tokio::time::timeout(Duration::from_secs(3), counted.execute(scene.db())).await.expect("it waited").unwrap();
        let release = async {
            scene.blocked(&[paying], &[]).await;
            holder.rollback().await.unwrap();
        };
        tokio::join!(end(), release).0
    };
    let (sent, ended) = tokio::join!(ctx.gift(bob, stream, 100, "", "gift-while-01"), meanwhile);
    sent.unwrap();
    let ended = ended.unwrap().expect("this ended it");
    assert_eq!(ended.gift_count, 1, "the end came after the gift");
    assert_eq!(scene.balances().await, (100, scene.net()));

    // The end is held up after it changed the stream's row.
    let stream = &ctx.on_air(alice, &scene.channel, "つぎの配信").await;
    let id = sid(stream);
    sqlx::query("INSERT INTO live_ingest_sessions (stream_id, protocol) VALUES ($1, 'rtmp')")
        .bind(id)
        .execute(scene.db())
        .await
        .unwrap();
    let mut holder = scene.db().begin().await.unwrap();
    let held: i32 =
        sqlx::query_scalar("SELECT pg_backend_pid() FROM live_ingest_sessions WHERE stream_id = $1 FOR UPDATE")
            .bind(id)
            .fetch_one(&mut *holder)
            .await
            .unwrap();
    let meanwhile = async {
        let ending = scene.blocked(&[held], &[]).await;
        let release = async {
            scene.blocked(&[ending], &[]).await;
            holder.rollback().await.unwrap();
        };
        tokio::join!(ctx.gift(bob, stream, 100, "", "gift-while-02"), release).0
    };
    let end = ctx.live.finish_stream(id, EndReason::END_REASON_STREAMER, None, Some(alice.id));
    let (ended, sent) = tokio::join!(end, meanwhile);
    assert!(ended.unwrap().is_some());
    assert_eq!(sent.unwrap_err().reason, "STREAM_NOT_LIVE");
    assert_eq!((scene.balances().await, scene.counts().await), ((100, scene.net()), (1, 1, 0)));
}

/// Gifts, chat lines and the end of the stream all at once, again and again:
/// nobody deadlocks, and what the stream counted is what the ledger moved.
#[tokio::test]
async fn gifts_chat_and_the_end_at_once_do_not_deadlock() {
    let scene = scene().await;
    let Scene { ctx, alice, bob, channel, .. } = &scene;
    let carol = &ctx.app.user("carol").await;
    ctx.coins(bob, 10_000).await;
    ctx.coins(carol, 10_000).await;
    let mut earned = 0;
    for round in 0..8 {
        let stream = &ctx.on_air(alice, channel, "にぎやか配信").await;
        let id = sid(stream);
        let gifts = join_all((0..6).map(|i| async move {
            let sender = if i % 2 == 0 { bob } else { carol };
            ctx.gift(sender, stream, 100, "", &format!("gift-busy-{round}-{i}")).await
        }));
        let chat = join_all((0..4).map(|_| {
            sqlx::query("UPDATE live_streams SET chat_message_count = chat_message_count + 1 WHERE id = $1")
                .bind(id)
                .execute(scene.db())
        }));
        let end = async {
            tokio::time::sleep(Duration::from_millis(round * 8)).await;
            ctx.live.finish_stream(id, EndReason::END_REASON_STREAMER, None, Some(alice.id)).await
        };
        let (gifts, chat, end) = tokio::join!(gifts, chat, end);
        assert!(chat.iter().all(Result::is_ok), "{chat:?}");
        assert!(end.unwrap().is_some());
        let given = gifts.iter().filter(|gift| gift.is_ok()).count() as i64;
        assert!(
            gifts.iter().filter_map(|gift| gift.as_ref().err()).all(|e| e.reason == "STREAM_NOT_LIVE"),
            "{gifts:?}"
        );
        let row = ctx.row(stream).await;
        assert_eq!((row.gift_count, row.gift_coins), (given, given * 100));
        earned += row.gift_net_coins;
        assert_eq!(ctx.balance(alice).await.1, earned);
    }
}
