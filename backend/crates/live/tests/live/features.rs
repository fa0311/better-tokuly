//! Gifts, clips, OBS overlays and analytics.
use crate::common;

use common::*;
use futures::future::join_all;
use tokuly_core::{jobs::Kind as _, prelude::*};
use tokuly_live::{
    clips,
    events::{Archive, ArchiveJob, CutClip},
    gifts, tiers,
};
use tokuly_proto::{
    common::{SubjectType, Visibility},
    live::{list_clips_request::Filter, overlay_settings::Widget, *},
    media::AssetPurpose,
    video::NotificationLevel,
};
use tokuly_testkit::TestUser;
use tokuly_video::{
    access::Viewer,
    videos::{self, NewVideo},
};

// ───────────────────────────── gifts ─────────────────────────────

#[tokio::test]
async fn the_gift_ladder_is_served_by_the_api() {
    let ctx = start().await;
    let response: GetGiftTiersResponse =
        ctx.call(GIFTS, "GetGiftTiers", None, &GetGiftTiersRequest::default()).await.unwrap();
    assert_eq!(response.tiers.len(), 12);
    assert_eq!((response.min_coins, response.max_coins), (tiers::MIN_GIFT_COINS, tiers::MAX_GIFT_COINS));
    assert_eq!(response.platform_fee_percent, ctx.wallet.platform_fee_percent() as i32);
    assert_eq!(response.tiers[0].min_coins, response.min_coins);
    assert!(response.tiers.windows(2).all(|pair| pair[1].min_coins > pair[0].min_coins && pair[1].highlight_seconds >= pair[0].highlight_seconds));
}

#[tokio::test]
async fn a_gift_moves_coins_once_and_shows_up_highlighted() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ギフトch").await;
    let stream = ctx.on_air(&alice, &channel, "ギフトの配信").await;
    ctx.coins(&bob, 1_000).await;
    let fee = i64::from(ctx.wallet.platform_fee_percent());
    let mut topic = ctx.app.listen_topic(&stream.realtime_topic).await;

    let sent = ctx.gift(&bob, &stream, 500, " がんばれ！ ", "gift-key-0001").await.unwrap();
    let gift = sent.gift.as_option().unwrap();
    assert_eq!((gift.coins, gift.tier, gift.message.as_str()), (500, 5, "がんばれ！"));
    assert_eq!(gift.sender.as_option().unwrap().id, bob.id.to_string());
    assert_eq!(gift.net_coins, 0, "what the streamer nets is the streamer's business");
    assert_eq!(sent.balance, 500);
    let line = sent.message.as_option().unwrap();
    assert_eq!((line.kind, line.text.as_str()), (ChatMessageKind::CHAT_MESSAGE_KIND_GIFT.into(), "がんばれ！"));
    let carried = line.gift.as_option().unwrap();
    assert_eq!((carried.coins, carried.tier, carried.gift_id.as_str()), (500, 5, gift.id.as_str()));
    assert!(carried.highlighted_until.is_set());
    let pushed = wait_for(&mut topic, |push| match push {
        Push::ChatMessage(message) => Some(message),
        _ => None,
    })
    .await;
    assert_eq!(pushed.id, line.id);
    // The coins moved: payer down by the gift, streamer's earnings up by it minus the fee.
    let net = 500 - 500 * fee / 100;
    assert_eq!(ctx.balance(&bob).await.0, 500);
    assert_eq!(ctx.balance(&alice).await.1, net);
    let row = ctx.row(&stream).await;
    assert_eq!((row.gift_coins, row.gift_net_coins, row.gift_count), (500, net, 1));
    // The sender's wallet shows what was paid, not the account behind the channel:
    // a gift does not tell who runs a channel.
    let history = |user: &TestUser| {
        let user = user.clone();
        let ctx = &ctx;
        async move {
            let listed: tokuly_proto::wallet::ListLedgerEntriesResponse = ctx
                .call(
                    "tokuly.wallet.v1.WalletService",
                    "ListLedgerEntries",
                    Some(&user),
                    &tokuly_proto::wallet::ListLedgerEntriesRequest::default(),
                )
                .await
                .unwrap();
            listed
        }
    };
    let paid = history(&bob).await;
    let entry =
        paid.entries.iter().find(|entry| entry.reason == "live.gift").expect("the gift in the sender's history");
    assert!(entry.counterpart_hidden && !entry.counterpart.is_set());
    assert!(entry.memo_json.contains(&channel.summary.id), "the entry names the channel");
    let everything = serde_json::to_string(&paid).unwrap();
    assert!(!everything.contains(&alice.id.to_string()) && !everything.contains(&alice.handle));
    // The streamer sees who gave (the chat showed it to everyone anyway).
    let earned = history(&alice).await;
    let entry =
        earned.entries.iter().find(|entry| entry.reason == "live.gift").expect("the gift in the streamer's history");
    assert!(!entry.counterpart_hidden);
    assert_eq!(entry.counterpart.as_option().unwrap().id, bob.id.to_string());
    // The page shows the gift while it is highlighted.
    assert_eq!(ctx.get_stream(None, &card(&stream).id).await.unwrap().highlighted_gifts.len(), 1);
    // The streamer was not looking at the dashboard: they are told.
    let notices = ctx.notifications(&alice, "live.gift").await;
    assert_eq!(notices.len(), 1);
    assert_eq!(notices[0].data["data"]["coins"], 500);
    assert_eq!(ctx.app.events_by("live.gift.sent", bob.id).await.len(), 1);

    // The same key again: the same gift, nothing moves.
    let again = ctx.gift(&bob, &stream, 500, "がんばれ！", "gift-key-0001").await.unwrap();
    assert_eq!(again.gift.as_option().unwrap().id, gift.id);
    assert_eq!(again.message.as_option().unwrap().id, line.id);
    assert_eq!(ctx.balance(&bob).await.0, 500);
    assert_eq!(ctx.row(&stream).await.gift_count, 1);

    // With the dashboard open no notification is needed.
    let _: GetRealtimeStatsResponse = ctx
        .call(
            ANALYTICS,
            "GetRealtimeStats",
            Some(&alice),
            &GetRealtimeStatsRequest { stream_id: card(&stream).id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    ctx.gift(&bob, &stream, 10, "", "gift-key-0002").await.unwrap();
    assert_eq!(ctx.notifications(&alice, "live.gift").await.len(), 1);

    // What is refused, and that a refusal moves nothing.
    for (coins, message, key, reason) in [
        (5, "", "gift-key-0003", "GIFT_AMOUNT_INVALID"),
        (tiers::MAX_GIFT_COINS + 1, "", "gift-key-0003", "GIFT_AMOUNT_INVALID"),
        (10, "ひとこと", "gift-key-0003", "GIFT_MESSAGE_TOO_LONG"),
        (50, "ok", "short", "IDEMPOTENCY_KEY_INVALID"),
        (5_000, "", "gift-key-0003", "INSUFFICIENT_COINS"),
    ] {
        assert_eq!(ctx.gift(&bob, &stream, coins, message, key).await.unwrap_err().reason, reason);
    }
    assert_eq!(ctx.balance(&bob).await.0, 490);
    // A chat that takes no links takes none in gift messages either.
    let no_links = UpdateChatSettingsRequest {
        stream_id: card(&stream).id.clone(),
        chat: Some(ChatSettings {
            enabled: true,
            stamps_enabled: true,
            link_policy: LinkPolicy::LINK_POLICY_BLOCK.into(),
            ..Default::default()
        })
        .into(),
        ..Default::default()
    };
    let _: UpdateChatSettingsResponse = ctx.call(CHAT, "UpdateChatSettings", Some(&alice), &no_links).await.unwrap();
    assert_eq!(
        ctx.gift(&bob, &stream, 100, "見てね https://example.com/x", "gift-key-link").await.unwrap_err().reason,
        "LINKS_NOT_ALLOWED"
    );
    assert_eq!(ctx.balance(&bob).await.0, 490);
    assert_eq!(ctx.gift(&alice, &stream, 50, "", "gift-key-self").await.unwrap_err().reason, "GIFT_OWN_STREAM");
    let request = SendGiftRequest {
        stream_id: card(&stream).id.clone(),
        coins: 50,
        idempotency_key: "gift-key-anon".into(),
        ..Default::default()
    };
    assert_eq!(ctx.reason(GIFTS, "SendGift", None, &request).await, "SIGN_IN_REQUIRED");
    // A refused payment leaves no half-made gift behind.
    let pending: i64 = sqlx::query_scalar("SELECT count(*) FROM live_gifts WHERE sender_id = $1 AND status = 1")
        .bind(bob.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(pending, 0);

    // Banned from the chat means no gift messages either; gifts can be switched off; they need a stream on air.
    ctx.restrict(&alice, &channel, &bob, 0, false).await.unwrap();
    assert_eq!(ctx.gift(&bob, &stream, 50, "", "gift-key-0004").await.unwrap_err().reason, "CHAT_BANNED");
    let carol = ctx.app.user("carol").await;
    ctx.coins(&carol, 100).await;
    let off =
        UpdateStreamRequest { stream_id: card(&stream).id.clone(), gifts_enabled: Some(false), ..Default::default() };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(&alice), &off).await.unwrap();
    assert_eq!(ctx.gift(&carol, &stream, 50, "", "gift-key-0005").await.unwrap_err().reason, "GIFTS_DISABLED");
    ctx.end(&alice, &stream).await;
    assert_eq!(ctx.gift(&carol, &stream, 50, "", "gift-key-0006").await.unwrap_err().reason, "STREAM_NOT_LIVE");
    assert_eq!(ctx.balance(&carol).await.0, 100);

    // History: for the sender, and for the streamer with what they netted.
    let sent: ListSentGiftsResponse =
        ctx.call(GIFTS, "ListSentGifts", Some(&bob), &ListSentGiftsRequest::default()).await.unwrap();
    assert_eq!(sent.gifts.iter().map(|g| g.coins).collect::<Vec<_>>(), vec![10, 500]);
    assert_eq!(sent.gifts[1].stream_title, "ギフトの配信");
    let received = ListReceivedGiftsRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
    let got: ListReceivedGiftsResponse = ctx.call(GIFTS, "ListReceivedGifts", Some(&alice), &received).await.unwrap();
    assert_eq!((got.gifts.len(), got.total_coins), (2, 510));
    assert_eq!(got.total_net_coins, got.gifts.iter().map(|g| g.net_coins).sum::<i64>());
    assert_eq!(ctx.reason(GIFTS, "ListReceivedGifts", Some(&bob), &received).await, "CHANNEL_NOT_FOUND");
    let by_stream = ListReceivedGiftsRequest { stream_id: card(&stream).id.clone(), ..received.clone() };
    let got: ListReceivedGiftsResponse = ctx.call(GIFTS, "ListReceivedGifts", Some(&alice), &by_stream).await.unwrap();
    assert_eq!(got.gifts.len(), 2);
    let top: ListTopSupportersResponse = ctx
        .call(
            GIFTS,
            "ListTopSupporters",
            None,
            &ListTopSupportersRequest { stream_id: card(&stream).id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(top.supporters.len(), 1);
    assert_eq!((top.supporters[0].coins, top.supporters[0].gift_count), (510, 2));
}

/// Gifts are for streamers of 18 and over (#138), by their age today: a
/// younger streamer's stream takes none, and says so in the same words as a
/// stream with gifts turned off (checklist 3); no birthdate counts as
/// younger; the 18th birthday lifts it; gifts received before stay.
#[tokio::test]
async fn only_streamers_of_eighteen_and_over_receive_gifts() {
    let ctx = start().await;
    let streamer = ctx.app.user("streamer").await;
    let bob = ctx.app.user("bob").await;
    ctx.coins(&bob, 1_000).await;
    // Without a birthdate the stream reaches followers and friends only.
    ctx.follow(&bob, &streamer).await;
    let channel = ctx.channel(&streamer, "放課後ch").await;
    let stream = ctx.on_air(&streamer, &channel, "放課後の配信").await;
    let id = card(&stream).id.clone();
    ctx.gift(&bob, &stream, 100, "", "gift-age-0001").await.unwrap();
    // The streamer's 18th birthday `days` from today; `None`: no birthdate.
    let set_birthday_in = |days: Option<i32>| {
        let db = ctx.app.core.db.clone();
        let streamer = streamer.id;
        async move {
            sqlx::query(
                "UPDATE users SET birthdate = (current_date - interval '18 years' + make_interval(days => $2))::date
                 WHERE id = $1",
            )
            .bind(streamer)
            .bind(days)
            .execute(&db)
            .await
            .unwrap();
        }
    };

    let mut refused = None;
    for birthday_in in [Some(1), None] {
        set_birthday_in(birthday_in).await;
        // Viewers see a stream that takes no gifts, nothing more.
        let viewers: &[Option<&TestUser>] = if birthday_in.is_some() { &[Some(&bob), None] } else { &[Some(&bob)] };
        for viewer in viewers.iter().copied() {
            let seen = ctx.get_stream(viewer, &id).await.unwrap();
            assert!(!seen.gifts_enabled, "{birthday_in:?}");
            assert!(!seen.studio.is_set());
        }
        // The streamer keeps their setting and sees why it does not take effect.
        let own = ctx.get_stream(Some(&streamer), &id).await.unwrap();
        assert!(own.gifts_enabled);
        assert!(own.studio.as_option().unwrap().gifts_age_restricted, "{birthday_in:?}");
        // A gift is refused before any coin moves, as on a stream with gifts off.
        let error = ctx.gift(&bob, &stream, 50, "", "gift-age-0002").await.unwrap_err();
        assert_eq!(error.reason, "GIFTS_DISABLED", "{birthday_in:?}");
        assert_eq!(ctx.balance(&bob).await.0, 900);
        refused = Some(error);
    }
    let refused = refused.unwrap();
    let rows: i64 = sqlx::query_scalar("SELECT count(*) FROM live_gifts WHERE sender_id = $1")
        .bind(bob.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(rows, 1, "nothing was written down for a refused gift");
    // What was received before stays.
    assert_eq!(ctx.row(&stream).await.gift_count, 1);
    let received = ListReceivedGiftsRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
    let got: ListReceivedGiftsResponse =
        ctx.call(GIFTS, "ListReceivedGifts", Some(&streamer), &received).await.unwrap();
    assert_eq!(got.total_coins, 100);

    // Turned off by a younger streamer: viewers cannot tell the two reasons apart.
    set_birthday_in(Some(1)).await;
    let off = UpdateStreamRequest { stream_id: id.clone(), gifts_enabled: Some(false), ..Default::default() };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(&streamer), &off).await.unwrap();
    assert!(!ctx.get_stream(Some(&bob), &id).await.unwrap().gifts_enabled);
    let turned_off = ctx.gift(&bob, &stream, 50, "", "gift-age-0003").await.unwrap_err();
    assert_eq!(
        (turned_off.status, turned_off.code, turned_off.reason, turned_off.message),
        (refused.status, refused.code, refused.reason, refused.message)
    );
    let on = UpdateStreamRequest { gifts_enabled: Some(true), ..off };
    let _: UpdateStreamResponse = ctx.call(STREAMS, "UpdateStream", Some(&streamer), &on).await.unwrap();

    // The 18th birthday lifts it.
    set_birthday_in(Some(0)).await;
    assert!(ctx.get_stream(Some(&bob), &id).await.unwrap().gifts_enabled);
    assert!(!ctx.get_stream(Some(&streamer), &id).await.unwrap().studio.as_option().unwrap().gifts_age_restricted);
    ctx.gift(&bob, &stream, 50, "", "gift-age-0004").await.unwrap();
    assert_eq!(ctx.row(&stream).await.gift_count, 2);
}

/// The same gift submitted many times at once, and a gift whose payment
/// was cut off: coins move exactly once and nothing is lost (checklist 5, 6).
#[tokio::test]
async fn gifts_settle_exactly_once_even_when_requests_race_or_die() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "一度だけch").await;
    let stream = ctx.on_air(&alice, &channel, "一度だけの配信").await;
    ctx.coins(&bob, 1_000).await;
    let fee = i64::from(ctx.wallet.platform_fee_percent());

    // Six copies of one request at the same moment.
    let results = join_all((0..6).map(|_| ctx.gift(&bob, &stream, 200, "同時", "gift-race-0001"))).await;
    let ids: Vec<String> =
        results.into_iter().map(|result| result.unwrap().gift.as_option().unwrap().id.clone()).collect();
    assert!(ids.iter().all(|id| *id == ids[0]), "every copy got the one gift");
    assert_eq!(ctx.balance(&bob).await.0, 800);
    assert_eq!(ctx.balance(&alice).await.1, 200 - 200 * fee / 100);
    let row = ctx.row(&stream).await;
    assert_eq!((row.gift_count, row.gift_coins), (1, 200));
    let lines = ctx.chat(None, &stream).await;
    assert_eq!(lines.iter().filter(|line| line.kind == ChatMessageKind::CHAT_MESSAGE_KIND_GIFT).count(), 1);

    // A gift an earlier release wrote down, whose request died before the wallet moved the coins.
    let db = &ctx.app.core.db;
    let stuck: Uuid = sqlx::query_scalar(
        "INSERT INTO live_gifts (stream_id, channel_id, recipient_id, sender_id, coins, tier, message, highlight_seconds, client_key, created_at)
         VALUES ($1, $2, $3, $4, 300, 4, '途中で切れた', 300, 'gift-stuck-0001', now() - interval '1 minute') RETURNING id",
    )
    .bind(sid(&stream))
    .bind(id(&channel.summary.id))
    .bind(alice.id)
    .bind(bob.id)
    .fetch_one(db)
    .await
    .unwrap();
    // Unfinished gifts are invisible until they are paid for...
    let sent_before: i64 = sqlx::query_scalar("SELECT count(*) FROM live_gifts WHERE sender_id = $1 AND status = 2")
        .bind(bob.id)
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!(sent_before, 1);
    // ...and the sweep finishes them, once.
    assert_eq!(ctx.live.settle_unfinished_gifts().await, 1);
    assert_eq!(ctx.live.settle_unfinished_gifts().await, 0);
    let settled = gifts::find_by_id(&ctx.app.core, stuck).await.unwrap().unwrap();
    assert!(settled.is_settled());
    assert_eq!(
        (settled.tier, settled.highlight_seconds),
        (4, 300),
        "what the gift contains was decided when it was made"
    );
    assert_eq!(ctx.balance(&bob).await.0, 500);
    assert_eq!(ctx.row(&stream).await.gift_count, 2);
    // Settling again by hand changes nothing.
    ctx.live.settle_gift(stuck).await.unwrap();
    assert_eq!(ctx.balance(&bob).await.0, 500);
    assert_eq!(ctx.row(&stream).await.gift_count, 2);
    // The client retrying with its key gets the settled gift.
    let retried = ctx.gift(&bob, &stream, 300, "途中で切れた", "gift-stuck-0001").await.unwrap();
    assert_eq!(retried.gift.as_option().unwrap().id, stuck.to_string());
    assert_eq!(ctx.balance(&bob).await.0, 500);

    // An unfinished gift its sender can no longer pay for is dropped, not kept forever.
    let broke = ctx.app.user("broke").await;
    sqlx::query(
        "INSERT INTO live_gifts (stream_id, channel_id, recipient_id, sender_id, coins, tier, message, highlight_seconds, client_key, created_at)
         VALUES ($1, $2, $3, $4, 300, 4, '', 300, 'gift-broke-0001', now() - interval '1 minute')",
    )
    .bind(sid(&stream))
    .bind(id(&channel.summary.id))
    .bind(alice.id)
    .bind(broke.id)
    .execute(db)
    .await
    .unwrap();
    assert_eq!(ctx.live.settle_unfinished_gifts().await, 0);
    let listed: ListSentGiftsResponse =
        ctx.call(GIFTS, "ListSentGifts", Some(&broke), &ListSentGiftsRequest::default()).await.unwrap();
    assert!(listed.gifts.is_empty());
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM live_gifts WHERE sender_id = $1")
        .bind(broke.id)
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!(left, 0);

    // A gift that was on its way when the stream was deleted: nothing is charged or kept for a
    // stream that is gone, and the streamer earns nothing from it.
    let short_lived = ctx.on_air(&alice, &channel, "すぐ消える配信").await;
    let lost: Uuid = sqlx::query_scalar(
        "INSERT INTO live_gifts (stream_id, channel_id, recipient_id, sender_id, coins, tier, message, highlight_seconds, client_key, created_at)
         VALUES ($1, $2, $3, $4, 100, 3, 'まにあわなかった', 120, 'gift-lost-00001', now() - interval '1 minute') RETURNING id",
    )
    .bind(sid(&short_lived))
    .bind(id(&channel.summary.id))
    .bind(alice.id)
    .bind(bob.id)
    .fetch_one(db)
    .await
    .unwrap();
    ctx.end(&alice, &short_lived).await;
    let _: DeleteStreamResponse = ctx
        .call(
            STREAMS,
            "DeleteStream",
            Some(&alice),
            &DeleteStreamRequest { stream_id: card(&short_lived).id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let (coins_before, earnings_before) = (ctx.balance(&bob).await.0, ctx.balance(&alice).await.1);
    assert_eq!(ctx.live.settle_gift(lost).await.unwrap_err().reason, "GIFT_RETURNED");
    assert!(gifts::find_by_id(&ctx.app.core, lost).await.unwrap().is_none());
    assert_eq!((ctx.balance(&bob).await.0, ctx.balance(&alice).await.1), (coins_before, earnings_before));
    // The sweep finds nothing left to do, and the sender's history has no trace of it.
    assert_eq!(ctx.live.settle_unfinished_gifts().await, 0);
    let moved: i64 = sqlx::query_scalar("SELECT count(*) FROM wallet_entries WHERE memo ->> 'gift_id' = $1")
        .bind(lost.to_string())
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!(moved, 0);
}

/// Several settlers and the deletion of the stream at the same moment: the
/// gift ends up either settled and paid, or dropped and not charged.
#[tokio::test]
async fn a_gift_is_settled_or_returned_never_both() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "どっちかch").await;
    ctx.coins(&bob, 10_000).await;
    let fee = i64::from(ctx.wallet.platform_fee_percent());
    let db = &ctx.app.core.db;
    let (mut settled_rounds, mut returned_rounds) = (0, 0);
    for round in 0..10 {
        let stream = ctx.on_air(&alice, &channel, "消えるかも").await;
        let gift_id: Uuid = sqlx::query_scalar(
            // (Young enough that the sweep another test runs leaves it to this one.)
            "INSERT INTO live_gifts (stream_id, channel_id, recipient_id, sender_id, coins, tier, message, highlight_seconds, client_key)
             VALUES ($1, $2, $3, $4, 100, 3, 'きわどい', 120, $5) RETURNING id",
        )
        .bind(sid(&stream))
        .bind(id(&channel.summary.id))
        .bind(alice.id)
        .bind(bob.id)
        .bind(format!("gift-either-{round:04}"))
        .fetch_one(db)
        .await
        .unwrap();
        let (coins_before, earnings_before) = (ctx.balance(&bob).await.0, ctx.balance(&alice).await.1);
        let delete = DeleteStreamRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
        let deletion = async {
            // Sometimes before the settlers, sometimes in the middle of them.
            tokio::time::sleep(std::time::Duration::from_millis(round * 3)).await;
            let _: DeleteStreamResponse = ctx.call(STREAMS, "DeleteStream", Some(&alice), &delete).await.unwrap();
        };
        let (outcomes, ()) = tokio::join!(join_all((0..4).map(|_| ctx.live.settle_gift(gift_id))), deletion);
        // Whatever was left undecided is finished the way the sweep would.
        let _ = ctx.live.settle_gift(gift_id).await;

        let row = gifts::find_by_id(&ctx.app.core, gift_id).await.unwrap();
        let (charges, refunds): (i64, i64) = sqlx::query_as(
            "SELECT count(*), count(e.refunded_at) FROM wallet_entries e
             WHERE e.reason = 'live.gift' AND e.memo ->> 'gift_id' = $1",
        )
        .bind(gift_id.to_string())
        .fetch_one(db)
        .await
        .unwrap();
        let (coins, earnings) = (ctx.balance(&bob).await.0, ctx.balance(&alice).await.1);
        match row {
            Some(gift) => {
                assert!(gift.is_settled(), "round {round}: the gift is left in state {}", gift.status);
                assert!((charges, refunds) == (1, 0), "round {round}: a settled gift is paid once and not refunded");
                assert_eq!((coins, earnings), (coins_before - 100, earnings_before + 100 - 100 * fee / 100));
                assert!(outcomes.iter().all(|outcome| outcome.as_ref().is_ok_and(|gift| gift.is_settled())));
                settled_rounds += 1;
            }
            None => {
                assert!((charges, refunds) == (0, 0), "round {round}: a gift to a deleted stream was charged");
                assert_eq!((coins, earnings), (coins_before, earnings_before));
                // (A settler that came after the gift was dropped finds nothing.)
                assert!(outcomes.iter().all(|outcome| {
                    outcome.as_ref().is_err_and(|e| e.reason == "GIFT_RETURNED" || e.reason == "GIFT_NOT_FOUND")
                }));
                returned_rounds += 1;
            }
        }
    }
    eprintln!("settled in {settled_rounds} rounds, returned in {returned_rounds}");
}

// ───────────────────────────── clips ─────────────────────────────

/// A published public video on `channel` (a fixture upload, 12 s long).
async fn video(
    ctx: &Ctx,
    owner: &TestUser,
    channel: &tokuly_proto::video::Channel,
    visibility: Visibility,
) -> videos::VideoRow {
    let asset =
        tokuly_media::testing::ready_video(&ctx.app.core, owner.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.unwrap();
    let video_id = videos::create_from_asset(
        &ctx.app.core,
        NewVideo { visibility, publish: true, ..NewVideo::new(id(&channel.summary.id), asset.id, "元動画") },
    )
    .await
    .unwrap();
    videos::find_by_id(&ctx.app.core, video_id).await.unwrap().unwrap()
}

async fn make_ready(ctx: &Ctx, clip_id: &str) {
    sqlx::query("UPDATE live_clips SET status = 2 WHERE id = $1")
        .bind(id(clip_id))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn a_clip_of_an_age_restricted_video_plays_for_whoever_may_play_the_video() {
    use tokuly_proto::video::PlaybackBlock;
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let owner = ctx.app.user("owner").await;
    let fan = ctx.app.user("fan").await;
    let minor = ctx.app.user("minor").await;
    let undated = ctx.app.user("undated").await;
    sqlx::query("UPDATE users SET birthdate = current_date - interval '15 years' WHERE id = $1")
        .bind(minor.id)
        .execute(db)
        .await
        .unwrap();
    sqlx::query("UPDATE users SET birthdate = NULL WHERE id = $1").bind(undated.id).execute(db).await.unwrap();
    let channel = ctx.channel(&owner, "R18ch").await;
    let source = video(&ctx, &owner, &channel, Visibility::VISIBILITY_PUBLIC).await;
    sqlx::query("UPDATE videos SET age_restricted = true WHERE id = $1").bind(source.id).execute(db).await.unwrap();
    let cut = CreateClipRequest {
        video_id: source.short_id.clone(),
        title: "切り抜き".into(),
        start_seconds: 0.0,
        duration_seconds: 5.0,
        ..Default::default()
    };
    // Who may not play the video may not cut it either.
    for user in [&minor, &undated] {
        assert_eq!(ctx.reason(CLIPS, "CreateClip", Some(user), &cut).await, "CLIP_SOURCE_AGE_RESTRICTED");
    }
    let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&fan), &cut).await.unwrap();
    let clip = created.clip.as_option().unwrap().clone();
    // Whom one is told to: adults alone.
    let told = clips::reach_now(&ctx.app.core, id(&clip.id)).await.unwrap();
    assert!(told.only.is_none() && told.adults_only);
    let purpose = tokuly_proto::media::AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE;
    let media = tokuly_media::testing::ready_video(&ctx.app.core, fan.id, purpose).await.unwrap().id;
    sqlx::query("UPDATE live_clips SET status = 2, asset_id = $2 WHERE id = $1")
        .bind(id(&clip.id))
        .bind(media)
        .execute(db)
        .await
        .unwrap();

    let get = GetClipRequest { clip_id: clip.short_id.clone(), ..Default::default() };
    let list = ListClipsRequest { filter: Some(Filter::VideoId(source.short_id.clone())), ..Default::default() };
    // What a short posted from the clip asks: is this media withheld from them?
    let withheld = async |viewer: Option<&TestUser>, media: Uuid| {
        let viewer = tokuly_video::access::Viewer { user_id: viewer.map(|user| user.id), ..Default::default() };
        !clips::withheld_media(&ctx.app.core, &viewer, &[(id(&clip.id), media)]).await.unwrap().is_empty()
    };
    let cases: [(&str, Option<&TestUser>, PlaybackBlock); 5] = [
        ("guest", None, PlaybackBlock::PLAYBACK_BLOCK_SIGN_IN_REQUIRED),
        ("minor", Some(&minor), PlaybackBlock::PLAYBACK_BLOCK_AGE_RESTRICTED),
        ("no birthdate", Some(&undated), PlaybackBlock::PLAYBACK_BLOCK_AGE_RESTRICTED),
        ("adult creator", Some(&fan), PlaybackBlock::PLAYBACK_BLOCK_UNSPECIFIED),
        ("the video's owner", Some(&owner), PlaybackBlock::PLAYBACK_BLOCK_UNSPECIFIED),
    ];
    for (name, viewer, block) in cases {
        let got: GetClipResponse = ctx.call(CLIPS, "GetClip", viewer, &get).await.unwrap();
        let listed: ListClipsResponse = ctx.call(CLIPS, "ListClips", viewer, &list).await.unwrap();
        for seen in [got.clip.as_option().unwrap(), &listed.clips[0]] {
            assert_eq!(seen.playback_block, block, "{name}");
            assert_eq!(seen.playback.is_set(), block == PlaybackBlock::PLAYBACK_BLOCK_UNSPECIFIED, "{name}");
            // A short has no age restriction: nobody is handed the media to post one.
            assert!(seen.asset_id.is_empty(), "{name}");
        }
        assert_eq!(withheld(viewer, media).await, block != PlaybackBlock::PLAYBACK_BLOCK_UNSPECIFIED, "{name}");
        assert!(!withheld(viewer, Uuid::now_v7()).await, "{name}: other media under the clip's name");
    }

    // The restriction is read at every read: lifted, the clip plays for everyone again.
    sqlx::query("UPDATE videos SET age_restricted = false WHERE id = $1").bind(source.id).execute(db).await.unwrap();
    let got: GetClipResponse = ctx.call(CLIPS, "GetClip", Some(&minor), &get).await.unwrap();
    let seen = got.clip.as_option().unwrap();
    assert!(seen.playback.is_set() && seen.playback_block == PlaybackBlock::PLAYBACK_BLOCK_UNSPECIFIED);
    assert!(!withheld(Some(&minor), media).await && !withheld(None, media).await);

    // A clip that is gone vouches for nobody: what was posted from it is
    // about to go with it (`live.clip.deleted`), and plays for no one until then.
    let anyone = tokuly_video::access::Viewer { user_id: Some(fan.id), ..Default::default() };
    let gone = clips::withheld_media(&ctx.app.core, &anyone, &[(Uuid::now_v7(), media)]).await.unwrap();
    assert!(gone.contains(&media));
}

#[tokio::test]
async fn clips_follow_their_source_and_belong_to_their_creator() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let carol = ctx.app.user("carol").await;
    let channel = ctx.channel(&alice, "クリップch").await;
    let public = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;
    let hidden = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PRIVATE).await;
    let cut = |video_id: String, title: &str, start: f64, duration: f64| CreateClipRequest {
        video_id,
        title: title.to_owned(),
        start_seconds: start,
        duration_seconds: duration,
        ..Default::default()
    };
    for (request, reason) in [
        (cut(public.short_id.clone(), "", 0.0, 5.0), "CLIP_TITLE_INVALID"),
        (cut(public.short_id.clone(), &"あ".repeat(65), 0.0, 5.0), "CLIP_TITLE_INVALID"),
        (cut(public.short_id.clone(), "短すぎ", 0.0, 0.05), "CLIP_RANGE_INVALID"),
        (cut(public.short_id.clone(), "長すぎ", 0.0, 61.0), "CLIP_RANGE_INVALID"),
        (cut(public.short_id.clone(), "はみ出し", 10.0, 5.0), "CLIP_RANGE_INVALID"),
        (cut(hidden.short_id.clone(), "見えない", 0.0, 5.0), "VIDEO_NOT_FOUND"),
        (cut(String::new(), "元なし", 0.0, 5.0), "CLIP_SOURCE_REQUIRED"),
    ] {
        assert_eq!(ctx.reason(CLIPS, "CreateClip", Some(&bob), &request).await, reason);
    }
    assert_eq!(
        ctx.reason(CLIPS, "CreateClip", None, &cut(public.short_id.clone(), "ゲスト", 0.0, 5.0)).await,
        "SIGN_IN_REQUIRED"
    );
    // What is shown to a chosen few cannot be cut out and passed on: not by a friend who may
    // watch it, and not by the owner either (a clip is made to be shared).
    ctx.befriend(&alice, &carol).await;
    let for_friends = video(&ctx, &alice, &channel, Visibility::VISIBILITY_FRIENDS).await;
    for user in [&carol, &alice] {
        assert_eq!(
            ctx.reason(CLIPS, "CreateClip", Some(user), &cut(for_friends.short_id.clone(), "ともだちだけの", 0.0, 5.0))
                .await,
            "CLIP_SOURCE_NOT_PUBLIC"
        );
    }
    let friends_stream = ctx
        .on_air_with(&alice, &channel, "ともだちだけの配信", |r| {
            r.visibility = Visibility::VISIBILITY_FRIENDS.into()
        })
        .await;
    let from_stream = CreateClipRequest {
        stream_id: card(&friends_stream).id.clone(),
        title: "ともだちだけの".into(),
        start_seconds: 0.0,
        duration_seconds: 5.0,
        ..Default::default()
    };
    assert_eq!(ctx.reason(CLIPS, "CreateClip", Some(&carol), &from_stream).await, "CLIP_SOURCE_NOT_PUBLIC");
    ctx.end(&alice, &friends_stream).await;

    let created: CreateClipResponse =
        ctx.call(CLIPS, "CreateClip", Some(&bob), &cut(public.id.to_string(), "  神回 ", 2.5, 6.0)).await.unwrap();
    let clip = created.clip.as_option().unwrap().clone();
    assert_eq!((clip.title.as_str(), clip.status), ("神回", ClipStatus::CLIP_STATUS_PROCESSING.into()));
    assert!(ctx.app.job_waits(CutClip::KIND, &clip.id).await, "queued with the clip");
    assert_eq!(
        (clip.start_seconds, clip.duration_seconds, clip.video_id.as_str()),
        (2.5, 6.0, public.short_id.as_str())
    );
    assert_eq!(clip.creator.as_option().unwrap().id, bob.id.to_string());
    assert_eq!(clip.channel.as_option().unwrap().id, channel.summary.id);
    assert!(clip.can_delete && !clip.playback.is_set());
    // While it is being cut only its creator sees it.
    let get = GetClipRequest { clip_id: clip.short_id.clone(), ..Default::default() };
    assert_eq!(ctx.reason(CLIPS, "GetClip", Some(&carol), &get).await, "CLIP_NOT_FOUND");
    let _: GetClipResponse = ctx.call(CLIPS, "GetClip", Some(&bob), &get).await.unwrap();
    make_ready(&ctx, &clip.id).await;
    let seen: GetClipResponse = ctx.call(CLIPS, "GetClip", None, &get).await.unwrap();
    let seen = seen.clip.as_option().unwrap();
    assert_eq!((seen.visibility, seen.can_delete), (Visibility::VISIBILITY_PUBLIC.into(), false));
    assert_eq!(seen.source_title, "元動画");
    // Its media, which posting it as a short takes, is told to its creator only.
    let media = Uuid::now_v7();
    sqlx::query("UPDATE live_clips SET asset_id = COALESCE(asset_id, $2) WHERE id = $1")
        .bind(id(&clip.id))
        .bind(media)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let media: Uuid = sqlx::query_scalar("SELECT asset_id FROM live_clips WHERE id = $1")
        .bind(id(&clip.id))
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    for (viewer, expected) in [(Some(&bob), media.to_string()), (Some(&carol), String::new()), (None, String::new())] {
        let got: GetClipResponse = ctx.call(CLIPS, "GetClip", viewer, &get).await.unwrap();
        assert_eq!(got.clip.as_option().unwrap().asset_id, expected);
    }

    // Listed by video, channel and creator.
    let list = |filter: Filter| ListClipsRequest { filter: Some(filter), ..Default::default() };
    for filter in [
        Filter::VideoId(public.short_id.clone()),
        Filter::ChannelId(channel.summary.id.clone()),
        Filter::CreatorId(bob.id.to_string()),
    ] {
        let listed: ListClipsResponse = ctx.call(CLIPS, "ListClips", Some(&carol), &list(filter)).await.unwrap();
        assert_eq!(listed.clips.iter().map(|c| c.id.as_str()).collect::<Vec<_>>(), vec![clip.id.as_str()]);
    }
    assert_eq!(ctx.reason(CLIPS, "ListClips", None, &ListClipsRequest::default()).await, "CLIP_FILTER_REQUIRED");
    assert_eq!(
        ctx.reason(CLIPS, "ListClips", None, &list(Filter::VideoId(hidden.short_id.clone()))).await,
        "VIDEO_NOT_FOUND"
    );
    assert_eq!(
        ctx.reason(CLIPS, "ListClips", None, &list(Filter::ChannelId("nobody-here".into()))).await,
        "CHANNEL_NOT_FOUND"
    );

    // Renaming: the creator only.
    let rename = UpdateClipRequest { clip_id: clip.id.clone(), title: "改題".into(), ..Default::default() };
    assert_eq!(ctx.reason(CLIPS, "UpdateClip", Some(&alice), &rename).await, "CLIP_NOT_FOUND");
    let renamed: UpdateClipResponse = ctx.call(CLIPS, "UpdateClip", Some(&bob), &rename).await.unwrap();
    assert_eq!(renamed.clip.as_option().unwrap().title, "改題");
    let doc = ctx.search_docs(&clip.id).await.pop().unwrap().expect("a ready clip of a public video is searchable");
    assert_eq!((doc["kind"].as_str(), doc["title"].as_str()), (Some("clip"), Some("改題")));

    // The clip is a subject: liked, reported.
    let subject =
        ctx.app.core.subjects.resolve(SubjectType::SUBJECT_TYPE_CLIP, &clip.short_id, Some(carol.id)).await.unwrap();
    assert_eq!((subject.owner_id, subject.interactions_enabled), (bob.id, true));
    ctx.app.core.subjects.counter_changed(SubjectType::SUBJECT_TYPE_CLIP, id(&clip.id), "like_count", 1).await.unwrap();
    let liked: GetClipResponse = ctx.call(CLIPS, "GetClip", None, &get).await.unwrap();
    assert_eq!(liked.clip.as_option().unwrap().like_count, 1);

    // Visibility follows the source: the video goes private, the clip with it (except for its creator and the channel's owner).
    sqlx::query("UPDATE videos SET visibility = 5 WHERE id = $1")
        .bind(public.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.reason(CLIPS, "GetClip", Some(&carol), &get).await, "CLIP_NOT_FOUND");
    assert!(ctx.app.core.subjects.resolve(SubjectType::SUBJECT_TYPE_CLIP, &clip.id, Some(carol.id)).await.is_err());
    let _: GetClipResponse = ctx.call(CLIPS, "GetClip", Some(&bob), &get).await.unwrap();
    let own: GetClipResponse = ctx.call(CLIPS, "GetClip", Some(&alice), &get).await.unwrap();
    assert!(own.clip.as_option().unwrap().can_delete);
    ctx.deliver_event("video.video.unpublished", None, serde_json::json!({ "video_id": public.id, "short_id": public.short_id, "channel_id": public.channel_id, "owner_id": alice.id, "visibility": 5, "origin": 1 })).await;
    assert_eq!(ctx.search_docs(&clip.id).await.pop().unwrap(), None, "no longer searchable");

    // Deleting: the creator or the owner of the channel it was cut from.
    let delete = DeleteClipRequest { clip_id: clip.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason(CLIPS, "DeleteClip", Some(&carol), &delete).await, "CLIP_NOT_FOUND");
    let _: DeleteClipResponse = ctx.call(CLIPS, "DeleteClip", Some(&alice), &delete).await.unwrap();
    assert_eq!(ctx.reason(CLIPS, "GetClip", Some(&bob), &get).await, "CLIP_NOT_FOUND");
    assert!(clips::find_ref(&ctx.app.core, &clip.short_id).await.unwrap().is_none());
    assert!(ctx.app.subject_deleted(tokuly_proto::common::SubjectType::SUBJECT_TYPE_CLIP, &clip.id).await);

    // A video that is deleted takes its clips with it.
    let other = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;
    let created: CreateClipResponse =
        ctx.call(CLIPS, "CreateClip", Some(&bob), &cut(other.short_id.clone(), "消える", 0.0, 3.0)).await.unwrap();
    let doomed = created.clip.as_option().unwrap().id.clone();
    ctx.deliver_event("video.video.deleted", Some(alice.id), serde_json::json!({ "video_id": other.id, "short_id": other.short_id, "channel_id": other.channel_id, "owner_id": alice.id, "visibility": 1, "origin": 1 })).await;
    assert!(clips::find_ref(&ctx.app.core, &doomed).await.unwrap().is_none());

    // What was posted from a clip goes by what its event says: who deleted
    // it (or its video), whose upload it played, and whether a moderator did.
    let last = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;
    let created: CreateClipResponse =
        ctx.call(CLIPS, "CreateClip", Some(&bob), &cut(last.short_id.clone(), "通報", 0.0, 3.0)).await.unwrap();
    let removed = created.clip.as_option().unwrap().id.clone();
    let takedown = serde_json::json!({ "subject_type": SubjectType::SUBJECT_TYPE_CLIP as i32, "subject_id": removed });
    ctx.deliver_event("admin.content.removed", None, takedown).await;
    // A moderator took the video down: its clips show the same footage and go as taken down.
    let banned = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;
    let created: CreateClipResponse =
        ctx.call(CLIPS, "CreateClip", Some(&bob), &cut(banned.short_id.clone(), "違反", 0.0, 3.0)).await.unwrap();
    let with_video = created.clip.as_option().unwrap().id.clone();
    ctx.deliver_event("video.video.deleted", None, serde_json::json!({ "video_id": banned.id, "short_id": banned.short_id, "channel_id": banned.channel_id, "owner_id": alice.id, "visibility": 1, "origin": 1, "taken_down": true })).await;
    let events = ctx.app.events("live.clip.deleted").await;
    for (clip_id, actor, taken_down) in [
        (&clip.id, Some(alice.id), false),
        (&doomed, Some(alice.id), false),
        (&removed, None, true),
        (&with_video, None, true),
    ] {
        let event = events.iter().find(|event| event.data["clip_id"] == **clip_id).unwrap();
        assert_eq!((event.actor_id, event.data["taken_down"].as_bool()), (actor, Some(taken_down)));
        assert_eq!(event.data["owner_id"], alice.id.to_string());
    }
}

/// Runs an `ffmpeg` or `ffprobe` of the tests and returns what it printed.
async fn tool(program: &str, args: &[&str]) -> Vec<u8> {
    let output = tokio::process::Command::new(program).args(["-v", "error"]).args(args).output().await.unwrap();
    assert!(output.status.success(), "{}", String::from_utf8_lossy(&output.stderr));
    output.stdout
}

#[tokio::test]
async fn a_clip_of_a_large_video_is_cut_where_it_was_asked_to_at_the_size_of_a_clip() {
    let media_cfg = tokuly_media::MediaConfig { max_clip_resolution: 360, ..Default::default() };
    let ctx = start_configured(test_config(), media_cfg).await;
    let core = &ctx.app.core;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "大きいch").await;
    // Red for five seconds, then blue, larger than a clip; five seconds in is in the middle of a segment.
    let dir = tempfile::tempdir().unwrap();
    let file = |name: &str| dir.path().join(name).to_string_lossy().into_owned();
    let (red, blue) = ("color=red:size=1280x720:rate=30:duration=5", "color=blue:size=1280x720:rate=30:duration=5");
    let inputs = ["-f", "lavfi", "-i", red, "-f", "lavfi", "-i", blue, "-f", "lavfi", "-i", "sine=duration=10"];
    let (join, source) = ("[0:v][1:v]concat=n=2,format=yuv420p", file("source.mp4"));
    let encode = ["-filter_complex", join, "-map", "2:a", "-c:v", "libx264", "-preset", "ultrafast", &source];
    tool("ffmpeg", &[&inputs[..], &encode[..]].concat()).await;
    let purpose = AssetPurpose::ASSET_PURPOSE_VIDEO;
    let asset =
        tokuly_media::create_asset_from_file(core, alice.id, purpose, source.as_ref(), "source.mp4").await.unwrap();
    ctx.media.process_now(asset.id).await.unwrap();
    let video = NewVideo { publish: true, ..NewVideo::new(id(&channel.summary.id), asset.id, "元動画") };
    let video = NewVideo { visibility: Visibility::VISIBILITY_PUBLIC, ..video };
    let video_id = videos::create_from_asset(core, video).await.unwrap();

    let cut = CreateClipRequest {
        video_id: video_id.to_string(),
        title: "青くなるところ".into(),
        start_seconds: 5.1,
        duration_seconds: 2.0,
        ..Default::default()
    };
    let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&alice), &cut).await.unwrap();
    let clip_id = id(&created.clip.as_option().unwrap().id);
    ctx.live.cut_clip(tokuly_live::events::ClipJob { clip_id }).await.unwrap();
    let clip = clips::find_by_id(core, clip_id).await.unwrap().unwrap();
    let made = tokuly_media::assets::find(core, clip.asset_id.expect(&clip.error)).await.unwrap().unwrap();

    // What was cut, before the ladder it goes through as an upload.
    let bytes = tokuly_media::assets::read_original(core, &made, 1 << 30).await.unwrap();
    let out = file("clip.mp4");
    tokio::fs::write(&out, &bytes).await.unwrap();
    let show = ["-show_entries", "stream=codec_type,width,height,start_time,duration", "-of", "json", &out];
    let probed: serde_json::Value = serde_json::from_slice(&tool("ffprobe", &show).await).unwrap();
    let stream =
        |kind: &str| probed["streams"].as_array().unwrap().iter().find(|s| s["codec_type"] == kind).expect(kind);
    let (picture, sound) = (stream("video"), stream("audio"));
    assert_eq!((picture["width"].as_i64(), picture["height"].as_i64()), (Some(640), Some(360)));
    for stream in [picture, sound] {
        let seconds = |field: &str| stream[field].as_str().unwrap().parse::<f64>().unwrap();
        assert!(seconds("start_time") < 0.1 && (seconds("duration") - 2.0).abs() < 0.1, "{stream}");
    }
    let first = ["-i", &out, "-frames:v", "1", "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"];
    let pixel = tool("ffmpeg", &first).await;
    assert!(pixel[2] > 200 && pixel[0] < 50, "it starts after the change to blue: {pixel:?}");
}

#[tokio::test]
async fn a_channel_owner_clipping_their_own_channel_speaks_as_the_channel() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let carol = ctx.app.user("carol").await;
    let channel = ctx.channel(&alice, "覆面ch").await;
    let public = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;
    let cut = |title: &str| CreateClipRequest {
        video_id: public.short_id.clone(),
        title: title.to_owned(),
        start_seconds: 0.0,
        duration_seconds: 5.0,
        ..Default::default()
    };
    let own: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&alice), &cut("本人")).await.unwrap();
    let own = own.clip.as_option().unwrap().clone();
    let fan: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&bob), &cut("ファン")).await.unwrap();
    let fan = fan.clip.as_option().unwrap().clone();
    for clip in [&own, &fan] {
        make_ready(&ctx, &clip.id).await;
    }

    // To everyone else the owner's clip is the channel's: no creator.
    let get = |clip: &Clip| GetClipRequest { clip_id: clip.short_id.clone(), ..Default::default() };
    for viewer in [Some(&carol), Some(&bob), None] {
        let seen: GetClipResponse = ctx.call(CLIPS, "GetClip", viewer, &get(&own)).await.unwrap();
        let seen = seen.clip.as_option().unwrap();
        assert!(!seen.creator.is_set(), "the channel's owner is not named");
        assert_eq!(seen.channel.as_option().unwrap().id, channel.summary.id, "the channel is");
        let other: GetClipResponse = ctx.call(CLIPS, "GetClip", viewer, &get(&fan)).await.unwrap();
        assert_eq!(other.clip.as_option().unwrap().creator.as_option().unwrap().id, bob.id.to_string());
    }
    let mine: GetClipResponse = ctx.call(CLIPS, "GetClip", Some(&alice), &get(&own)).await.unwrap();
    assert_eq!(mine.clip.as_option().unwrap().creator.as_option().unwrap().id, alice.id.to_string());

    // Listing alice's clips by person does not lead to her channel, except for alice.
    let by_alice = ListClipsRequest { filter: Some(Filter::CreatorId(alice.id.to_string())), ..Default::default() };
    let listed: ListClipsResponse = ctx.call(CLIPS, "ListClips", Some(&carol), &by_alice).await.unwrap();
    assert!(listed.clips.is_empty());
    let listed: ListClipsResponse = ctx.call(CLIPS, "ListClips", Some(&alice), &by_alice).await.unwrap();
    assert_eq!(listed.clips.iter().map(|c| c.id.as_str()).collect::<Vec<_>>(), vec![own.id.as_str()]);
    let by_channel =
        ListClipsRequest { filter: Some(Filter::ChannelId(channel.summary.id.clone())), ..Default::default() };
    let listed: ListClipsResponse = ctx.call(CLIPS, "ListClips", Some(&carol), &by_channel).await.unwrap();
    assert_eq!(listed.clips.len(), 2, "the channel lists both");

    // Its search document says it is channel content.
    for (clip, user, channel_clip) in [(&own, &alice, true), (&fan, &bob, false)] {
        let rename = UpdateClipRequest { clip_id: clip.id.clone(), title: "改題".into(), ..Default::default() };
        let _: UpdateClipResponse = ctx.call(CLIPS, "UpdateClip", Some(user), &rename).await.unwrap();
        let doc = ctx.search_docs(&clip.id).await.pop().unwrap().expect("searchable");
        assert_eq!(doc["extra"]["channel_clip"], channel_clip, "{doc}");
    }
}

#[tokio::test]
async fn a_stream_is_clipped_while_on_air_within_its_dvr_window() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ライブクリップch").await;
    let stream = ctx.on_air(&alice, &channel, "クリップされる配信").await;
    sqlx::query("UPDATE live_streams SET started_at = now() - interval '100 seconds' WHERE id = $1")
        .bind(sid(&stream))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let cut = |stream_id: String, start: f64, duration: f64| CreateClipRequest {
        stream_id,
        title: "いまの！".into(),
        start_seconds: start,
        duration_seconds: duration,
        ..Default::default()
    };
    // Not beyond what has been broadcast.
    assert_eq!(
        ctx.reason(CLIPS, "CreateClip", Some(&bob), &cut(card(&stream).id.clone(), 90.0, 30.0)).await,
        "CLIP_RANGE_INVALID"
    );
    let created: CreateClipResponse =
        ctx.call(CLIPS, "CreateClip", Some(&bob), &cut(card(&stream).short_id.clone(), 60.0, 30.0)).await.unwrap();
    let clip = created.clip.as_option().unwrap();
    assert_eq!((clip.stream_id.as_str(), clip.video_id.as_str()), (card(&stream).short_id.as_str(), ""));
    make_ready(&ctx, &clip.id).await;
    let by_stream: ListClipsResponse = ctx
        .call(
            CLIPS,
            "ListClips",
            None,
            &ListClipsRequest { filter: Some(Filter::StreamId(card(&stream).id.clone())), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(by_stream.clips.len(), 1);
    // No DVR, no clips; and a stream that is not on air has nothing to cut from.
    let no_dvr = ctx.on_air_with(&alice, &channel, "巻き戻しなし", |r| r.dvr_enabled = Some(false)).await;
    assert_eq!(
        ctx.reason(CLIPS, "CreateClip", Some(&bob), &cut(card(&no_dvr).id.clone(), 0.0, 1.0)).await,
        "DVR_DISABLED"
    );
    let waiting = ctx.stream(&alice, &channel, "まだ").await;
    assert_eq!(
        ctx.reason(CLIPS, "CreateClip", Some(&bob), &cut(card(&waiting).id.clone(), 0.0, 1.0)).await,
        "CLIP_SOURCE_NOT_READY"
    );
    // Deleting the stream deletes the clips that only it carries.
    let delete = DeleteStreamRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    let _: DeleteStreamResponse = ctx.call(STREAMS, "DeleteStream", Some(&alice), &delete).await.unwrap();
    assert!(clips::find_ref(&ctx.app.core, &clip.id).await.unwrap().is_none());
}

/// A stream that is taken down, by itself or with its channel, takes the
/// clips only it carries with it as taken down, and says so itself; one its
/// owner deletes says it was not. The channel's events are those the video
/// domain emits, in either order.
#[tokio::test]
async fn clips_of_a_stream_or_channel_taken_down_go_as_taken_down() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let clip_of = async |stream: &Stream| {
        sqlx::query("UPDATE live_streams SET started_at = now() - interval '100 seconds' WHERE id = $1")
            .bind(sid(stream))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let request = CreateClipRequest {
            stream_id: card(stream).id.clone(),
            title: "クリップ".into(),
            start_seconds: 60.0,
            duration_seconds: 5.0,
            ..Default::default()
        };
        let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&bob), &request).await.unwrap();
        created.clip.as_option().unwrap().id.clone()
    };
    let said = async |topic: &str, key: &str, subject: &str| {
        let events = ctx.app.events(topic).await;
        let mine: Vec<_> = events.iter().filter(|event| event.data[key] == *subject).collect();
        assert_eq!(mine.len(), 1, "one {topic} per subject");
        mine[0].data["taken_down"].as_bool().unwrap()
    };

    let channel = ctx.channel(&alice, "ch").await;
    let removed = ctx.on_air(&alice, &channel, "違反").await;
    let removed_clip = clip_of(&removed).await;
    let takedown = serde_json::json!({ "subject_type": SubjectType::SUBJECT_TYPE_LIVE_STREAM as i32, "subject_id": card(&removed).id });
    for _ in 0..2 {
        ctx.deliver_event("admin.content.removed", None, takedown.clone()).await;
    }
    assert!(said("live.stream.deleted", "stream_id", &card(&removed).id).await);
    assert!(said("live.clip.deleted", "clip_id", &removed_clip).await);

    let own = ctx.on_air(&alice, &channel, "自分で消す").await;
    let own_clip = clip_of(&own).await;
    let delete = DeleteStreamRequest { stream_id: card(&own).id.clone(), ..Default::default() };
    let _: DeleteStreamResponse = ctx.call(STREAMS, "DeleteStream", Some(&alice), &delete).await.unwrap();
    assert!(!said("live.stream.deleted", "stream_id", &card(&own).id).await);
    assert!(!said("live.clip.deleted", "clip_id", &own_clip).await);

    for channel_first in [true, false] {
        let doomed = ctx.channel(&alice, "消されるch").await;
        let source = video(&ctx, &alice, &doomed, Visibility::VISIBILITY_PUBLIC).await;
        let stream = ctx.on_air(&alice, &doomed, "配信").await;
        let stream_clip = clip_of(&stream).await;
        let request = CreateClipRequest {
            video_id: source.short_id.clone(),
            title: "動画から".into(),
            duration_seconds: 3.0,
            ..Default::default()
        };
        let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&bob), &request).await.unwrap();
        let video_clip = created.clip.as_option().unwrap().id.clone();

        let row = tokuly_video::channels::find_by_id(&ctx.app.core, id(&doomed.summary.id)).await.unwrap().unwrap();
        tokuly_video::channels::delete(&ctx.app.core, &row, None, true).await.unwrap();
        let mut events = ctx.app.events("video.").await;
        events.retain(|event| event.topic.ends_with(".deleted") && event.data["channel_id"] == doomed.summary.id);
        assert_eq!(events.len(), 2, "the video's and the channel's");
        events.sort_by_key(|event| (event.topic == "video.channel.deleted") != channel_first);
        for event in events {
            ctx.live.handle_event(event).await.unwrap();
        }
        assert!(said("live.stream.deleted", "stream_id", &card(&stream).id).await);
        for clip in [&stream_clip, &video_clip] {
            assert!(said("live.clip.deleted", "clip_id", clip).await);
        }
    }
}

/// A stream taken down takes its archive along as taken down, with the clips
/// that moved to it, also when the streamer had deleted the stream before.
/// The streamer deleting a stream leaves the archive, and other videos stay.
#[tokio::test]
async fn the_archive_of_a_stream_taken_down_goes_as_taken_down() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ch").await;
    let keeper = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;

    for deleted_before in [false, true] {
        let stream = ctx.on_air(&alice, &channel, "違反").await;
        ctx.end(&alice, &stream).await;
        let archive = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;
        sqlx::query("UPDATE live_streams SET archive_status = $2, archive_video_id = $3 WHERE id = $1")
            .bind(sid(&stream))
            .bind(tokuly_live::streams::ARCHIVE_READY)
            .bind(archive.id)
            .execute(&core.db)
            .await
            .unwrap();
        let request = CreateClipRequest {
            video_id: archive.short_id.clone(),
            title: "クリップ".into(),
            duration_seconds: 3.0,
            ..Default::default()
        };
        let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&bob), &request).await.unwrap();
        let clip = created.clip.as_option().unwrap().id.clone();
        if deleted_before {
            let delete = DeleteStreamRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
            let _: DeleteStreamResponse = ctx.call(STREAMS, "DeleteStream", Some(&alice), &delete).await.unwrap();
            assert!(videos::find_by_id(core, archive.id).await.unwrap().is_some(), "the streamer keeps the archive");
        }

        let takedown = serde_json::json!({ "subject_type": SubjectType::SUBJECT_TYPE_LIVE_STREAM as i32, "subject_id": card(&stream).id });
        for _ in 0..2 {
            ctx.deliver_event("admin.content.removed", None, takedown.clone()).await;
        }
        assert!(ctx.row(&stream).await.is_deleted());
        assert!(videos::find_by_id(core, archive.id).await.unwrap().is_none());
        let mut deleted = ctx.app.events("video.video.deleted").await;
        deleted.retain(|event| event.data["video_id"] == archive.id.to_string());
        assert_eq!(deleted.len(), 1);
        assert_eq!(deleted[0].data["taken_down"].as_bool(), Some(true));

        ctx.live.handle_event(deleted.remove(0)).await.unwrap();
        let clips = ctx.app.events("live.clip.deleted").await;
        let gone = clips.iter().find(|event| event.data["clip_id"] == clip).expect("the clip follows");
        assert_eq!(gone.data["taken_down"].as_bool(), Some(true));
        assert_eq!(ctx.row(&stream).await.archive_video_id, None);
    }
    assert!(videos::find_by_id(core, keeper.id).await.unwrap().is_some());
}

/// An ended stream whose recording was uploaded and waits to become a video.
async fn recorded(ctx: &Ctx, owner: &TestUser, channel: &tokuly_proto::video::Channel) -> (Stream, Uuid) {
    let stream = ctx.on_air(owner, channel, "のこる配信").await;
    ctx.end(owner, &stream).await;
    assert!(ctx.app.job_waits(Archive::KIND, sid(&stream)).await, "queued with the end of the stream");
    let asset = tokuly_media::testing::ready_video(&ctx.app.core, owner.id, AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE)
        .await
        .unwrap();
    sqlx::query("UPDATE live_streams SET archive_status = $2, archive_asset_id = $3 WHERE id = $1")
        .bind(sid(&stream))
        .bind(tokuly_live::streams::ARCHIVE_PENDING)
        .bind(asset.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    (stream, asset.id)
}

/// The videos made from a stream.
async fn archives_of(ctx: &Ctx, stream: &Stream) -> Vec<Uuid> {
    sqlx::query_scalar("SELECT id FROM videos WHERE origin_id = $1")
        .bind(sid(stream))
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap()
}

/// The archive video and the stream's link to it are written together: a
/// worker that dies in between leaves neither, the next attempt makes both,
/// and a stream deleted at that moment gets no video.
#[tokio::test]
async fn an_archive_and_its_stream_are_linked_in_one_step() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;

    for deleted in [false, true] {
        let (stream, asset_id) = recorded(&ctx, &alice, &channel).await;
        let stream_id = sid(&stream);
        // This lock lets the attempt mark the archive as being made and stops it where it would
        // write the video and the link.
        let mut held = core.db.begin().await.unwrap();
        let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM live_streams WHERE id = $1 FOR KEY SHARE")
            .bind(stream_id)
            .fetch_one(&mut *held)
            .await
            .unwrap();
        let live = ctx.live.clone();
        let attempt = tokio::spawn(async move { live.archive(ArchiveJob { stream_id }).await });
        tokio::time::timeout(std::time::Duration::from_secs(20), async {
            let waits = "SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE $1 = ANY(pg_blocking_pids(pid)))";
            while !sqlx::query_scalar::<_, bool>(waits).bind(holder).fetch_one(&core.db).await.unwrap() {
                assert!(!attempt.is_finished(), "the attempt waits for the stream");
                tokio::time::sleep(std::time::Duration::from_millis(20)).await;
            }
        })
        .await
        .expect("the attempt reaches the stream");
        assert!(archives_of(&ctx, &stream).await.is_empty(), "no video before the stream names it");

        if deleted {
            sqlx::query("UPDATE live_streams SET deleted_at = now() WHERE id = $1")
                .bind(stream_id)
                .execute(&mut *held)
                .await
                .unwrap();
            held.commit().await.unwrap();
            attempt.await.unwrap().unwrap();
            assert!(archives_of(&ctx, &stream).await.is_empty(), "nothing is published from a deleted stream");
            assert!(tokuly_media::assets::find(core, asset_id).await.unwrap().is_none(), "nor is its upload kept");
            continue;
        }
        // The worker dies here. Whoever has the job next waits until its claim has lapsed.
        attempt.abort();
        let _ = attempt.await;
        held.rollback().await.unwrap();
        sqlx::query("DELETE FROM graphile_worker._private_jobs WHERE key = 'live.archive:' || $1")
            .bind(stream_id.to_string())
            .execute(&core.db)
            .await
            .unwrap();
        ctx.live.archive(ArchiveJob { stream_id }).await.unwrap();
        assert!(archives_of(&ctx, &stream).await.is_empty());
        assert!(ctx.app.job_waits(Archive::KIND, stream_id).await, "it comes back");
        sqlx::query("UPDATE live_streams SET archive_changed_at = now() - interval '2 minutes' WHERE id = $1")
            .bind(stream_id)
            .execute(&core.db)
            .await
            .unwrap();
        for _ in 0..2 {
            ctx.live.archive(ArchiveJob { stream_id }).await.unwrap();
            let row = ctx.row(&stream).await;
            assert_eq!(row.archive_status, tokuly_live::streams::ARCHIVE_READY);
            assert_eq!(archives_of(&ctx, &stream).await, vec![row.archive_video_id.unwrap()]);
        }
    }
}

/// The streamer narrows the audience at the last moment, or another attempt
/// finishes first: no archive is made for the old audience, nor a second one.
#[tokio::test]
async fn an_archive_never_uses_what_the_stream_no_longer_says() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let (stream, _) = recorded(&ctx, &alice, &channel).await;
    let stream_id = sid(&stream);
    let mut held = core.db.begin().await.unwrap();
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid() FROM live_streams WHERE id = $1 FOR KEY SHARE")
        .bind(stream_id)
        .fetch_one(&mut *held)
        .await
        .unwrap();
    let live = ctx.live.clone();
    let attempt = tokio::spawn(async move { live.archive(ArchiveJob { stream_id }).await });
    tokio::time::timeout(std::time::Duration::from_secs(20), async {
        let waits = "SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE $1 = ANY(pg_blocking_pids(pid)))";
        while !sqlx::query_scalar::<_, bool>(waits).bind(holder).fetch_one(&core.db).await.unwrap() {
            assert!(!attempt.is_finished(), "the attempt waits for the stream");
            tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        }
    })
    .await
    .expect("the attempt reaches the stream");
    sqlx::query("UPDATE live_streams SET visibility = $2 WHERE id = $1")
        .bind(stream_id)
        .bind(Visibility::VISIBILITY_PRIVATE as i32)
        .execute(&mut *held)
        .await
        .unwrap();
    held.commit().await.unwrap();
    attempt.await.unwrap().expect_err("the stream was edited");
    assert!(archives_of(&ctx, &stream).await.is_empty());

    // Delivered again, and once more at the same time.
    let job = || ctx.live.archive(ArchiveJob { stream_id });
    let (a, b) = tokio::join!(job(), job());
    a.unwrap();
    b.unwrap();
    let row = ctx.row(&stream).await;
    assert_eq!(row.archive_status, tokuly_live::streams::ARCHIVE_READY);
    assert_eq!(archives_of(&ctx, &stream).await, vec![row.archive_video_id.unwrap()]);
    let archive = videos::find_by_id(core, row.archive_video_id.unwrap()).await.unwrap().unwrap();
    assert_eq!(archive.visibility, Visibility::VISIBILITY_PRIVATE as i32);
}

/// An attempt that stood still for so long that another took over wakes up: it
/// leaves the stream to that one, and comes back only when its claim lapses.
#[tokio::test]
async fn an_attempt_that_lost_the_stream_leaves_it_alone() {
    let ctx = start().await;
    let core = &ctx.app.core;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let stream = ctx.on_air(&alice, &channel, "ふたりがかり").await;
    ctx.end(&alice, &stream).await;
    let stream_id = sid(&stream);
    sqlx::query("UPDATE live_streams SET archive_status = $2 WHERE id = $1")
        .bind(stream_id)
        .bind(tokuly_live::streams::ARCHIVE_PENDING)
        .execute(&core.db)
        .await
        .unwrap();
    let live = ctx.live.clone();
    // It waits a few seconds for the last segment.
    let attempt = tokio::spawn(async move { live.archive(ArchiveJob { stream_id }).await });
    tokio::time::timeout(std::time::Duration::from_secs(20), async {
        while ctx.row(&stream).await.archive_status != tokuly_live::streams::ARCHIVE_PROCESSING {
            tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        }
    })
    .await
    .expect("the attempt begins");
    assert!(!attempt.is_finished());
    sqlx::query("UPDATE live_streams SET archive_changed_at = now() WHERE id = $1")
        .bind(stream_id)
        .execute(&core.db)
        .await
        .unwrap();
    attempt.await.unwrap().unwrap();
    let row = ctx.row(&stream).await;
    assert_eq!(
        (row.archive_status, row.archive_asset_id),
        (tokuly_live::streams::ARCHIVE_PROCESSING, None),
        "the other one is still at it, and says how it ends"
    );
}

/// A stream for one circle is archived for that circle.
#[tokio::test]
async fn the_archive_of_a_circle_stream_is_for_the_circle() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ch").await;
    let carol = ctx.app.user("carol").await;
    let dave = ctx.app.user("dave").await;
    ctx.befriend(&alice, &bob).await;
    ctx.befriend(&alice, &carol).await;
    let circle = ctx.circle(&alice, "部活", &[&bob]).await;
    let (stream, _) = recorded(&ctx, &alice, &channel).await;
    sqlx::query("UPDATE live_streams SET visibility = $2, circle_id = $3 WHERE id = $1")
        .bind(sid(&stream))
        .bind(Visibility::VISIBILITY_CIRCLE as i32)
        .bind(id(&circle))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.live.archive(ArchiveJob { stream_id: sid(&stream) }).await.unwrap();
    let archive = ctx.row(&stream).await.archive_video_id.expect("an archive");
    let archive = videos::find_by_id(&ctx.app.core, archive).await.unwrap().unwrap();
    assert_eq!((archive.visibility, archive.circle_id), (Visibility::VISIBILITY_CIRCLE as i32, Some(id(&circle))));
    // A friend outside the circle, a stranger and a guest do not find it.
    for (viewer, sees) in
        [(Some(&bob), true), (Some(&alice), true), (Some(&carol), false), (Some(&dave), false), (None, false)]
    {
        let viewer = Viewer::load(&ctx.app.core, viewer.map(|user| user.id)).await.unwrap();
        assert_eq!(viewer.can_watch_now(&ctx.app.core, &archive.facts()).await.unwrap(), sees);
    }
}

/// 0901, run twice. The tests of this binary share one database and both of the
/// tests below run the migration on all of it, so one waits for the other.
async fn link_archives(ctx: &Ctx) {
    for _ in 0..2 {
        sqlx::raw_sql(include_str!("../../../../migrations/0901_live_archive_links.sql"))
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
}

static LINKING: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

/// 0901 links the archives an interrupted job left without their stream, so
/// a takedown of the stream reaches them; streams without an archive stay as
/// they are.
#[tokio::test]
async fn the_migration_links_archives_their_streams_never_learned_of() {
    let _alone = LINKING.lock().await;
    let ctx = start().await;
    let core = &ctx.app.core;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ch").await;
    let (stream, asset_id) = recorded(&ctx, &alice, &channel).await;
    let (other, _) = recorded(&ctx, &alice, &channel).await;
    let video_id = videos::create_from_asset(
        core,
        NewVideo {
            visibility: Visibility::VISIBILITY_PUBLIC,
            origin: tokuly_proto::video::VideoOrigin::VIDEO_ORIGIN_LIVE_ARCHIVE,
            origin_id: Some(sid(&stream)),
            publish: true,
            ..NewVideo::new(id(&channel.summary.id), asset_id, "のこる配信")
        },
    )
    .await
    .unwrap();
    sqlx::query("UPDATE live_streams SET archive_status = $2, archive_error = 'used' WHERE id = $1")
        .bind(sid(&stream))
        .bind(tokuly_live::streams::ARCHIVE_FAILED)
        .execute(&core.db)
        .await
        .unwrap();
    let clip: Uuid = sqlx::query_scalar(
        "INSERT INTO live_clips (short_id, creator_id, channel_id, owner_id, stream_id, title, start_seconds, duration_seconds)
         VALUES ($1, $2, $3, $4, $5, 'c', 0, 3) RETURNING id",
    )
    .bind(tokuly_core::ids::new_short_id())
    .bind(bob.id)
    .bind(id(&channel.summary.id))
    .bind(alice.id)
    .bind(sid(&stream))
    .fetch_one(&core.db)
    .await
    .unwrap();

    link_archives(&ctx).await;
    let row = ctx.row(&stream).await;
    assert_eq!((row.archive_status, row.archive_video_id), (tokuly_live::streams::ARCHIVE_READY, Some(video_id)));
    assert_eq!(row.archive_error, "");
    assert_eq!(tokuly_live::clips::find_by_id(core, clip).await.unwrap().unwrap().video_id, Some(video_id));
    let untouched = ctx.row(&other).await;
    assert_eq!((untouched.archive_status, untouched.archive_video_id), (tokuly_live::streams::ARCHIVE_PENDING, None));
    let takedown = serde_json::json!({ "subject_type": SubjectType::SUBJECT_TYPE_LIVE_STREAM as i32, "subject_id": card(&stream).id });
    ctx.deliver_event("admin.content.removed", None, takedown).await;
    assert!(videos::find_by_id(core, video_id).await.unwrap().is_none());
}

/// The awkward cases of 0901: a deleted stream gets no archive back, of two
/// videos the one with the recording's upload is chosen (else the first), and
/// a clip that already belongs to a video keeps it.
#[tokio::test]
async fn the_migration_leaves_deleted_streams_and_moved_clips_alone() {
    let _alone = LINKING.lock().await;
    let ctx = start().await;
    let core = &ctx.app.core;
    let alice = ctx.app.user("alice").await;
    let channel = ctx.channel(&alice, "ch").await;
    let made_from = async |stream: &Stream, asset: Option<Uuid>| {
        let made = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;
        sqlx::query("UPDATE videos SET origin = 2, origin_id = $2, asset_id = COALESCE($3, asset_id) WHERE id = $1")
            .bind(made.id)
            .bind(sid(stream))
            .bind(asset)
            .execute(&core.db)
            .await
            .unwrap();
        made.id
    };
    let clip_of = async |stream: &Stream, video_id: Option<Uuid>| -> Uuid {
        sqlx::query_scalar(
            "INSERT INTO live_clips (short_id, creator_id, channel_id, owner_id, stream_id, video_id, title, start_seconds, duration_seconds)
             VALUES ($1, $2, $3, $2, $4, $5, 'c', 0, 3) RETURNING id",
        )
        .bind(tokuly_core::ids::new_short_id())
        .bind(alice.id)
        .bind(id(&channel.summary.id))
        .bind(sid(stream))
        .bind(video_id)
        .fetch_one(&core.db)
        .await
        .unwrap()
    };

    let (deleted, _) = recorded(&ctx, &alice, &channel).await;
    let left = made_from(&deleted, None).await;
    let left_clip = clip_of(&deleted, None).await;
    sqlx::query("UPDATE live_streams SET deleted_at = now(), archive_status = 1 WHERE id = $1")
        .bind(sid(&deleted))
        .execute(&core.db)
        .await
        .unwrap();
    let (by_upload, asset_id) = recorded(&ctx, &alice, &channel).await;
    let other = made_from(&by_upload, None).await;
    let archive = made_from(&by_upload, Some(asset_id)).await;
    let moved = clip_of(&by_upload, Some(other)).await;
    let waiting = clip_of(&by_upload, None).await;
    let (by_age, _) = recorded(&ctx, &alice, &channel).await;
    let first = made_from(&by_age, None).await;
    made_from(&by_age, None).await;
    // Its video was deleted, and the live domain has not heard of it yet.
    let (stale, _) = recorded(&ctx, &alice, &channel).await;
    sqlx::query("UPDATE live_streams SET archive_video_id = $2 WHERE id = $1")
        .bind(sid(&stale))
        .bind(Uuid::now_v7())
        .execute(&core.db)
        .await
        .unwrap();
    let stale_clip = clip_of(&stale, None).await;

    link_archives(&ctx).await;
    let row = ctx.row(&deleted).await;
    assert_eq!((row.archive_status, row.archive_video_id), (tokuly_live::streams::ARCHIVE_NONE, None));
    assert!(videos::find_by_id(core, left).await.unwrap().is_some(), "a migration deletes no video");
    assert_eq!(ctx.row(&by_upload).await.archive_video_id, Some(archive));
    assert_eq!(ctx.row(&by_age).await.archive_video_id, Some(first));
    for (clip, video_id) in [(left_clip, None), (moved, Some(other)), (waiting, Some(archive)), (stale_clip, None)] {
        assert_eq!(clips::find_by_id(core, clip).await.unwrap().unwrap().video_id, video_id);
    }
}

// ───────────────────────────── overlays ─────────────────────────────

#[tokio::test]
async fn overlays_are_configured_by_the_owner_and_opened_with_their_token() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "オーバーレイch").await;
    let presets: ListOverlayPresetsResponse =
        ctx.call(OVERLAYS, "ListOverlayPresets", None, &ListOverlayPresetsRequest::default()).await.unwrap();
    assert!(
        presets
            .presets
            .iter()
            .any(|p| p.id == "bubble" && p.kind == OverlayKind::OVERLAY_KIND_CHAT_BOX && !p.css.is_empty())
    );
    for kind in [
        OverlayKind::OVERLAY_KIND_CHAT_BOX,
        OverlayKind::OVERLAY_KIND_ALERT_BOX,
        OverlayKind::OVERLAY_KIND_GOAL,
        OverlayKind::OVERLAY_KIND_POLL,
    ] {
        assert!(presets.presets.iter().any(|p| p.kind == kind));
    }
    let create = |kind: OverlayKind, name: &str| CreateOverlayRequest {
        channel_id: channel.summary.id.clone(),
        kind: kind.into(),
        name: name.to_owned(),
        ..Default::default()
    };
    for (request, reason) in [
        (create(OverlayKind::OVERLAY_KIND_UNSPECIFIED, "x"), "OVERLAY_KIND_INVALID"),
        (create(OverlayKind::OVERLAY_KIND_CHAT_BOX, ""), "OVERLAY_NAME_INVALID"),
        (
            CreateOverlayRequest { preset: "nope".into(), ..create(OverlayKind::OVERLAY_KIND_CHAT_BOX, "x") },
            "OVERLAY_PRESET_UNKNOWN",
        ),
        (
            CreateOverlayRequest { custom_css: "a".repeat(50_001), ..create(OverlayKind::OVERLAY_KIND_CHAT_BOX, "x") },
            "OVERLAY_CSS_TOO_LONG",
        ),
        // Custom CSS styles the widget; it does not make the streamer's OBS fetch anything.
        (
            CreateOverlayRequest {
                custom_css: "@import 'https://example.com/a.css';".into(),
                ..create(OverlayKind::OVERLAY_KIND_CHAT_BOX, "x")
            },
            "OVERLAY_CSS_UNSAFE",
        ),
        (
            CreateOverlayRequest {
                custom_css: ".chat { background: URL ( https://example.com/pixel.gif ) }".into(),
                ..create(OverlayKind::OVERLAY_KIND_CHAT_BOX, "x")
            },
            "OVERLAY_CSS_UNSAFE",
        ),
        (
            CreateOverlayRequest {
                settings: Some(OverlaySettings { widget: Some(Widget::Poll(Box::default())), ..Default::default() })
                    .into(),
                ..create(OverlayKind::OVERLAY_KIND_CHAT_BOX, "x")
            },
            "OVERLAY_SETTINGS_INVALID",
        ),
    ] {
        assert_eq!(ctx.reason(OVERLAYS, "CreateOverlay", Some(&alice), &request).await, reason);
    }
    assert_eq!(
        ctx.reason(OVERLAYS, "CreateOverlay", Some(&bob), &create(OverlayKind::OVERLAY_KIND_CHAT_BOX, "x")).await,
        "CHANNEL_NOT_FOUND"
    );

    let made: CreateOverlayResponse = ctx
        .call(OVERLAYS, "CreateOverlay", Some(&alice), &create(OverlayKind::OVERLAY_KIND_CHAT_BOX, "チャット"))
        .await
        .unwrap();
    let chat_box = made.overlay.as_option().unwrap().clone();
    assert_eq!(chat_box.preset, "bubble");
    assert!(chat_box.token.len() >= 32 && chat_box.url.ends_with(&format!("/overlay/{}", chat_box.token)));
    let alerts: CreateOverlayResponse = ctx
        .call(OVERLAYS, "CreateOverlay", Some(&alice), &create(OverlayKind::OVERLAY_KIND_ALERT_BOX, "アラート"))
        .await
        .unwrap();
    let alerts = alerts.overlay.as_option().unwrap().clone();
    let goal: CreateOverlayResponse = ctx
        .call(
            OVERLAYS,
            "CreateOverlay",
            Some(&alice),
            &CreateOverlayRequest {
                settings: Some(OverlaySettings {
                    widget: Some(Widget::Goal(Box::new(GoalSettings {
                        kind: GoalKind::GOAL_KIND_COINS.into(),
                        title: "新しいマイク".into(),
                        target: 1_000,
                        ..Default::default()
                    }))),
                    ..Default::default()
                })
                .into(),
                ..create(OverlayKind::OVERLAY_KIND_GOAL, "目標")
            },
        )
        .await
        .unwrap();
    let goal = goal.overlay.as_option().unwrap().clone();
    let polls: CreateOverlayResponse = ctx
        .call(OVERLAYS, "CreateOverlay", Some(&alice), &create(OverlayKind::OVERLAY_KIND_POLL, "投票"))
        .await
        .unwrap();
    let polls = polls.overlay.as_option().unwrap().clone();
    let listed: ListOverlaysResponse = ctx
        .call(
            OVERLAYS,
            "ListOverlays",
            Some(&alice),
            &ListOverlaysRequest { channel_id: channel.summary.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(listed.overlays.len(), 4);
    assert_eq!(
        ctx.reason(
            OVERLAYS,
            "ListOverlays",
            Some(&bob),
            &ListOverlaysRequest { channel_id: channel.summary.id.clone(), ..Default::default() }
        )
        .await,
        "CHANNEL_NOT_FOUND"
    );

    // The token opens the widget without a sign-in, and its topic; nothing else does.
    let guards = &ctx.app.core.topic_guards;
    let open = |token: &str| GetOverlayRequest { token: token.to_owned(), ..Default::default() };
    assert_eq!(ctx.reason(OVERLAYS, "GetOverlay", None, &open("not-a-token")).await, "OVERLAY_NOT_FOUND");
    assert!(!guards.may_subscribe(None, "overlay:not-a-token").await.unwrap());
    let stream = ctx.on_air(&alice, &channel, "オーバーレイの配信").await;
    ctx.say(&bob, &stream, "うつってる？").await.unwrap();
    let widget: GetOverlayResponse = ctx.call(OVERLAYS, "GetOverlay", None, &open(&chat_box.token)).await.unwrap();
    let shown = widget.overlay.as_option().unwrap();
    assert!(shown.token.is_empty() && shown.url.is_empty(), "the widget does not need its own secret back");
    assert!(widget.css.contains(".chat-message"));
    assert_eq!(widget.channel.as_option().unwrap().id, channel.summary.id);
    assert_eq!(widget.stream.as_option().unwrap().id, card(&stream).id);
    // The topic is derived from the token, never the token itself: topic names are logged
    // and travel in frames, the token is what opens the widget.
    assert!(widget.realtime_topic.starts_with("overlay:") && !widget.realtime_topic.contains(&chat_box.token));
    assert!(!guards.may_subscribe(None, &format!("overlay:{}", chat_box.token)).await.unwrap());
    assert_eq!(widget.recent_messages.iter().map(|m| m.text.as_str()).collect::<Vec<_>>(), vec!["うつってる？"]);
    assert!(guards.may_subscribe(None, &widget.realtime_topic).await.unwrap());

    // Each widget hears what concerns its kind.
    let topic_of = |token: &str| {
        let request = open(token);
        let ctx = &ctx;
        async move {
            let widget: GetOverlayResponse = ctx.call(OVERLAYS, "GetOverlay", None, &request).await.unwrap();
            widget.realtime_topic
        }
    };
    let old_chat_topic = widget.realtime_topic.clone();
    let mut chat_topic = ctx.app.listen_topic(&old_chat_topic).await;
    let mut alert_topic = ctx.app.listen_topic(&topic_of(&alerts.token).await).await;
    let mut goal_topic = ctx.app.listen_topic(&topic_of(&goal.token).await).await;
    let mut poll_topic = ctx.app.listen_topic(&topic_of(&polls.token).await).await;
    ctx.coins(&bob, 500).await;
    ctx.gift(&bob, &stream, 300, "目標の足しに", "gift-overlay-01").await.unwrap();
    let line = wait_for(&mut chat_topic, |push| match push {
        Push::ChatMessage(message) => Some(message),
        _ => None,
    })
    .await;
    assert_eq!(line.kind, ChatMessageKind::CHAT_MESSAGE_KIND_GIFT);
    // The alert and the goal follow from the event, which may arrive twice: the alert plays once.
    assert!(pushes(alert_topic.drain(QUIET).await).iter().all(|push| !matches!(push, Push::Alert(_))));
    assert_eq!(ctx.deliver("live.gift.sent", bob.id).await, 1);
    ctx.deliver("live.gift.sent", bob.id).await;
    let alert = wait_for(&mut alert_topic, |push| match push {
        Push::Alert(alert) => Some(alert),
        _ => None,
    })
    .await;
    assert_eq!((alert.kind, alert.coins, alert.test), (AlertKind::ALERT_KIND_GIFT.into(), 300, false));
    let progress = wait_for(&mut goal_topic, |push| match push {
        Push::GoalProgress(progress) => Some(progress),
        _ => None,
    })
    .await;
    assert_eq!((progress.current, progress.target, progress.title.as_str()), (300, 1_000, "新しいマイク"));
    let _: CreatePollResponse = ctx
        .call(
            POLLS,
            "CreatePoll",
            Some(&alice),
            &CreatePollRequest {
                stream_id: card(&stream).id.clone(),
                question: "どっち？".into(),
                options: vec!["a".into(), "b".into()],
                duration_seconds: 60,
                ..Default::default()
            },
        )
        .await
        .unwrap();
    let poll = wait_for(&mut poll_topic, |push| match push {
        Push::PollUpdated(poll) => Some(poll),
        _ => None,
    })
    .await;
    assert_eq!(poll.question, "どっち？");
    let poll_widget: GetOverlayResponse = ctx.call(OVERLAYS, "GetOverlay", None, &open(&polls.token)).await.unwrap();
    assert_eq!(poll_widget.poll.as_option().unwrap().question, "どっち？");
    let goal_widget: GetOverlayResponse = ctx.call(OVERLAYS, "GetOverlay", None, &open(&goal.token)).await.unwrap();
    assert_eq!(goal_widget.goal.as_option().unwrap().current, 300);
    // A gift that is not paid for yet is no progress.
    sqlx::query(
        "INSERT INTO live_gifts (stream_id, channel_id, recipient_id, sender_id, coins, tier, message, highlight_seconds, client_key)
         VALUES ($1, $2, $3, $4, 700, 5, '', 600, 'gift-unpaid-0001')",
    )
    .bind(sid(&stream))
    .bind(id(&channel.summary.id))
    .bind(alice.id)
    .bind(bob.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let goal_widget: GetOverlayResponse = ctx.call(OVERLAYS, "GetOverlay", None, &open(&goal.token)).await.unwrap();
    assert_eq!(goal_widget.goal.as_option().unwrap().current, 300);
    sqlx::query("DELETE FROM live_gifts WHERE client_key = 'gift-unpaid-0001'")
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    // The alert box did not get the chat, or the same gift again.
    let more = pushes(alert_topic.drain(QUIET).await);
    assert!(more.iter().all(|push| !matches!(push, Push::ChatMessage(_) | Push::Alert(_))));

    // A new subscriber is announced once, however often they come and go or the event arrives (checklist 10).
    ctx.subscribe(&bob, &channel, NotificationLevel::NOTIFICATION_LEVEL_ALL).await;
    assert_eq!(ctx.deliver("video.channel.subscribed", bob.id).await, 1);
    ctx.deliver("video.channel.subscribed", bob.id).await;
    let announced = pushes(alert_topic.drain(QUIET).await)
        .into_iter()
        .filter(|push| matches!(push, Push::Alert(alert) if alert.kind == AlertKind::ALERT_KIND_SUBSCRIBER))
        .count();
    assert_eq!(announced, 1);
    assert_eq!(ctx.row(&stream).await.new_subscribers, 1);

    // A sample alert, to position the box.
    let test = SendTestAlertRequest {
        channel_id: channel.summary.id.clone(),
        kind: AlertKind::ALERT_KIND_RAID.into(),
        ..Default::default()
    };
    assert_eq!(ctx.reason(OVERLAYS, "SendTestAlert", Some(&bob), &test).await, "CHANNEL_NOT_FOUND");
    let sent: SendTestAlertResponse = ctx.call(OVERLAYS, "SendTestAlert", Some(&alice), &test).await.unwrap();
    assert_eq!(sent.overlay_count, 1);
    let sample = wait_for(&mut alert_topic, |push| match push {
        Push::Alert(alert) => Some(alert),
        _ => None,
    })
    .await;
    assert!(sample.test && sample.kind == AlertKind::ALERT_KIND_RAID);

    // Editing reloads the open widget; a goal that is reset counts from zero.
    let update = UpdateOverlayRequest {
        overlay_id: goal.id.clone(),
        name: Some("目標2".into()),
        custom_css: Some(".goal { color: red; }".into()),
        reset_goal: true,
        ..Default::default()
    };
    assert_eq!(ctx.reason(OVERLAYS, "UpdateOverlay", Some(&bob), &update).await, "OVERLAY_NOT_FOUND");
    let updated: UpdateOverlayResponse = ctx.call(OVERLAYS, "UpdateOverlay", Some(&alice), &update).await.unwrap();
    assert_eq!(updated.overlay.as_option().unwrap().name, "目標2");
    let changed = wait_for(&mut goal_topic, |push| match push {
        Push::OverlayChanged(change) => Some(change),
        _ => None,
    })
    .await;
    assert!(!changed.revoked);
    let goal_widget: GetOverlayResponse = ctx.call(OVERLAYS, "GetOverlay", None, &open(&goal.token)).await.unwrap();
    assert_eq!(goal_widget.goal.as_option().unwrap().current, 0);
    assert!(goal_widget.css.ends_with(".goal { color: red; }"));

    // A rotated token: the old page is told to stop and no longer opens anything.
    let rotate = RotateOverlayTokenRequest { overlay_id: chat_box.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason(OVERLAYS, "RotateOverlayToken", Some(&bob), &rotate).await, "OVERLAY_NOT_FOUND");
    let rotated: RotateOverlayTokenResponse =
        ctx.call(OVERLAYS, "RotateOverlayToken", Some(&alice), &rotate).await.unwrap();
    let new_token = rotated.overlay.as_option().unwrap().token.clone();
    assert_ne!(new_token, chat_box.token);
    let revoked = wait_for(&mut chat_topic, |push| match push {
        Push::OverlayChanged(change) => Some(change),
        _ => None,
    })
    .await;
    assert!(revoked.revoked);
    assert_eq!(ctx.reason(OVERLAYS, "GetOverlay", None, &open(&chat_box.token)).await, "OVERLAY_NOT_FOUND");
    assert!(!guards.may_subscribe(None, &old_chat_topic).await.unwrap(), "the old topic went with the old token");
    let _: GetOverlayResponse = ctx.call(OVERLAYS, "GetOverlay", None, &open(&new_token)).await.unwrap();
    ctx.say(&bob, &stream, "新しいほうへ").await.unwrap();
    assert!(pushes(chat_topic.drain(QUIET).await).is_empty(), "nothing is sent to the old token any more");

    let delete = DeleteOverlayRequest { overlay_id: alerts.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason(OVERLAYS, "DeleteOverlay", Some(&bob), &delete).await, "OVERLAY_NOT_FOUND");
    let _: DeleteOverlayResponse = ctx.call(OVERLAYS, "DeleteOverlay", Some(&alice), &delete).await.unwrap();
    assert_eq!(ctx.reason(OVERLAYS, "GetOverlay", None, &open(&alerts.token)).await, "OVERLAY_NOT_FOUND");
}

// ───────────────────────────── analytics ─────────────────────────────

#[tokio::test]
async fn the_streamer_gets_a_dashboard_and_a_report() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "数字ch").await;
    let stream = ctx.on_air(&alice, &channel, "数字の配信").await;
    ctx.coins(&bob, 500).await;
    ctx.say(&bob, &stream, "一").await.unwrap();
    ctx.say(&bob, &stream, "二").await.unwrap();
    ctx.gift(&bob, &stream, 100, "", "gift-stats-0001").await.unwrap();
    ctx.audience(&stream, 5).await;
    ctx.app
        .core
        .subjects
        .counter_changed(SubjectType::SUBJECT_TYPE_LIVE_STREAM, sid(&stream), "like_count", 3)
        .await
        .unwrap();
    let watch = ReportWatchingRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    let _: ReportWatchingResponse = ctx.call(STREAMS, "ReportWatching", Some(&bob), &watch).await.unwrap();

    let of_stream = GetRealtimeStatsRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    assert_eq!(ctx.reason(ANALYTICS, "GetRealtimeStats", Some(&bob), &of_stream).await, "STREAM_NOT_FOUND");
    assert_eq!(ctx.reason(ANALYTICS, "GetRealtimeStats", None, &of_stream).await, "SIGN_IN_REQUIRED");
    let live: GetRealtimeStatsResponse =
        ctx.call(ANALYTICS, "GetRealtimeStats", Some(&alice), &of_stream).await.unwrap();
    let stats = live.stats.as_option().unwrap();
    assert_eq!(stats.status, StreamStatus::STREAM_STATUS_LIVE);
    assert!(stats.viewers >= 5 && stats.peak_viewers >= 5);
    assert_eq!((stats.chat_message_count, stats.chat_messages_per_minute), (3, 3));
    assert_eq!((stats.gift_coins, stats.gift_count, stats.like_count), (100, 1, 3));
    assert!(!stats.viewer_samples.is_empty());

    ctx.end(&alice, &stream).await;
    ctx.app.flush_analytics().await;
    let report = GetStreamAnalyticsRequest { stream_id: card(&stream).id.clone(), ..Default::default() };
    assert_eq!(ctx.reason(ANALYTICS, "GetStreamAnalytics", Some(&bob), &report).await, "STREAM_NOT_FOUND");
    let analytics: GetStreamAnalyticsResponse =
        ctx.call(ANALYTICS, "GetStreamAnalytics", Some(&alice), &report).await.unwrap();
    let analytics = analytics.analytics.as_option().unwrap();
    let headline = analytics.report.as_option().unwrap();
    assert!(headline.peak_viewers >= 5 && headline.average_viewers > 0.0);
    assert_eq!(
        (headline.chat_message_count, headline.gift_coins, headline.gift_count, headline.like_count),
        (3, 100, 1, 3)
    );
    assert_eq!(headline.gift_net_coins, 100 - 100 * i64::from(ctx.wallet.platform_fee_percent()) / 100);
    assert_eq!((analytics.unique_viewers, analytics.unique_chatters), (1, 1));
    assert_eq!(analytics.top_supporters.len(), 1);
    assert!(!analytics.viewer_samples.is_empty());

    // The channel's streams that went on air, with their numbers; a cancelled one is not a broadcast.
    let cancelled = ctx.stream(&alice, &channel, "やめた").await;
    ctx.end(&alice, &cancelled).await;
    let list = ListStreamReportsRequest { channel_id: channel.summary.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason(ANALYTICS, "ListStreamReports", Some(&bob), &list).await, "CHANNEL_NOT_FOUND");
    let reports: ListStreamReportsResponse =
        ctx.call(ANALYTICS, "ListStreamReports", Some(&alice), &list).await.unwrap();
    assert_eq!(reports.reports.len(), 1);
    assert_eq!(reports.reports[0].stream.as_option().unwrap().id, card(&stream).id);
}

/// A clip does not tell the source's audience who cut it while that person
/// may not post publicly; friends and the channel's owner are told.
#[tokio::test]
async fn under_sixteen_a_clips_creator_is_not_named_to_strangers() {
    let ctx = start().await;
    let (alice, young, friend, stranger) = (
        ctx.app.user("alice").await,
        ctx.app.user("young").await,
        ctx.app.user("friend").await,
        ctx.app.user("stranger").await,
    );
    ctx.befriend(&young, &friend).await;
    let channel = ctx.channel(&alice, "クリップch").await;
    let source = video(&ctx, &alice, &channel, Visibility::VISIBILITY_PUBLIC).await;
    let request = CreateClipRequest {
        video_id: source.id.to_string(),
        title: "神回".into(),
        duration_seconds: 5.0,
        ..Default::default()
    };
    let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&young), &request).await.unwrap();
    let clip = created.clip.as_option().unwrap().clone();
    make_ready(&ctx, &clip.id).await;

    // Whether the clip names them, on its page, in the video's list and by listing it under their name.
    let named = async |viewer: Option<&TestUser>| {
        let get = GetClipRequest { clip_id: clip.short_id.clone(), ..Default::default() };
        let got: GetClipResponse = ctx.call(CLIPS, "GetClip", viewer, &get).await.unwrap();
        let named = got.clip.creator.is_set();
        let list = |filter: Filter| ListClipsRequest { filter: Some(filter), ..Default::default() };
        let of_video: ListClipsResponse =
            ctx.call(CLIPS, "ListClips", viewer, &list(Filter::VideoId(source.short_id.clone()))).await.unwrap();
        assert_eq!((of_video.clips.len(), of_video.clips[0].creator.is_set()), (1, named));
        let of_creator: ListClipsResponse =
            ctx.call(CLIPS, "ListClips", viewer, &list(Filter::CreatorId(young.id.to_string()))).await.unwrap();
        assert_eq!(of_creator.clips.len(), usize::from(named));
        named
    };
    assert!(named(None).await && named(Some(&stranger)).await, "from sixteen everyone is told");
    for years in [Some(15), None] {
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = $1")
            .bind(young.id)
            .bind(years)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        assert!(!named(None).await && !named(Some(&stranger)).await, "{years:?}");
        for viewer in [&young, &alice, &friend] {
            assert!(named(Some(viewer)).await, "{years:?}");
        }
    }
}

/// A clip follows its source, and so does what was posted from it: while the
/// source's owner may not post publicly, both reach the owner's followers and
/// friends, and whoever cut the clip keeps it.
#[tokio::test]
async fn under_sixteen_clips_of_what_was_open_before_follow_it() {
    let ctx = start().await;
    let (young, fan, follower, stranger) = (
        ctx.app.user("young").await,
        ctx.app.user("fan").await,
        ctx.app.user("follower").await,
        ctx.app.user("stranger").await,
    );
    ctx.follow(&follower, &young).await;
    let channel = ctx.channel(&young, "中学生").await;
    let source = video(&ctx, &young, &channel, Visibility::VISIBILITY_PUBLIC).await;
    let cut = CreateClipRequest {
        video_id: source.id.to_string(),
        title: "神回".into(),
        duration_seconds: 5.0,
        ..Default::default()
    };
    let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(&fan), &cut).await.unwrap();
    let clip = created.clip.as_option().unwrap().clone();
    make_ready(&ctx, &clip.id).await;
    for years in [30, 15, 16] {
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = $1")
            .bind(young.id)
            .bind(years)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        for (viewer, reached) in [
            (None, years >= 16),
            (Some(&stranger), years >= 16),
            (Some(&follower), true),
            (Some(&fan), true),
            (Some(&young), true),
        ] {
            let get = GetClipRequest { clip_id: clip.short_id.clone(), ..Default::default() };
            let got = ctx.call::<_, GetClipResponse>(CLIPS, "GetClip", viewer, &get).await;
            assert_eq!(got.is_ok(), reached, "{years}");
            let user_id = viewer.map(|user| user.id);
            let card = ctx.app.core.subjects.resolve(SubjectType::SUBJECT_TYPE_CLIP, &clip.short_id, user_id).await;
            assert_eq!(card.is_ok(), reached, "{years}: the link's card");
            // What a short posted from the clip asks.
            let loaded = tokuly_video::access::Viewer::load(&ctx.app.core, user_id).await.unwrap();
            let closed = clips::closed_to(&ctx.app.core, &loaded, &[id(&clip.id)]).await.unwrap();
            assert_eq!(closed.is_empty(), reached, "{years}: a short from it");
            // Whom one is told to: the same people.
            let told = clips::reach_now(&ctx.app.core, id(&clip.id)).await.unwrap().only;
            let told = user_id.map_or(told.is_none(), |user_id| told.is_none_or(|told| told.contains(&user_id)));
            assert_eq!(told, reached, "{years}: told of a short from it");
        }
        // What search asks for a page of hits.
        let open = ctx.app.core.subjects.open_among(SubjectType::SUBJECT_TYPE_CLIP, &[id(&clip.id)]).await.unwrap();
        assert_eq!(open.contains(&id(&clip.id)), years >= 16, "{years}");
        // A clip leaves its source's audience, so nobody else cuts one from
        // it: a stranger does not find the video, a follower is refused.
        if years < 16 {
            assert_eq!(ctx.reason(CLIPS, "CreateClip", Some(&stranger), &cut).await, "VIDEO_NOT_FOUND");
            assert_eq!(ctx.reason(CLIPS, "CreateClip", Some(&follower), &cut).await, "CLIP_SOURCE_NOT_PUBLIC");
        }
    }
}

/// What was posted from someone else's clip reaches no further than the clip:
/// it follows the source's audience as that is now, and whoever is in a block
/// with the source's owner. What the channel's owner posts from a clip of their
/// own channel has the audience they chose.
#[tokio::test]
async fn what_is_posted_from_a_clip_follows_the_audience_its_source_has_now() {
    let ctx = start().await;
    let (streamer, fan) = (ctx.app.user("streamer").await, ctx.app.user("fan").await);
    let (friend, follower) = (ctx.app.user("friend").await, ctx.app.user("follower").await);
    let (stranger, blocked) = (ctx.app.user("stranger").await, ctx.app.user("blocked").await);
    ctx.befriend(&friend, &streamer).await;
    ctx.follow(&follower, &streamer).await;
    ctx.block(&streamer, &blocked).await;
    let channel = ctx.channel(&streamer, "配信者").await;
    let source = video(&ctx, &streamer, &channel, Visibility::VISIBILITY_PUBLIC).await;
    let clip_by = async |user: &TestUser| {
        let cut = CreateClipRequest {
            video_id: source.id.to_string(),
            title: "神回".into(),
            duration_seconds: 5.0,
            ..Default::default()
        };
        let created: CreateClipResponse = ctx.call(CLIPS, "CreateClip", Some(user), &cut).await.unwrap();
        let clip = created.clip.as_option().unwrap().clone();
        make_ready(&ctx, &clip.id).await;
        id(&clip.id)
    };
    let (fans, own) = (clip_by(&fan).await, clip_by(&streamer).await);
    let everyone = [Some(&streamer), Some(&fan), Some(&friend), Some(&follower), Some(&stranger), Some(&blocked), None];
    let reached = async |clip: Uuid| {
        let told = clips::reach_now(&ctx.app.core, clip).await.unwrap();
        let mut reached = Vec::new();
        for viewer in everyone {
            let user_id = viewer.map(|user| user.id);
            let loaded = tokuly_video::access::Viewer::load(&ctx.app.core, user_id).await.unwrap();
            let open = clips::closed_to(&ctx.app.core, &loaded, &[clip]).await.unwrap().is_empty();
            if let Some(user_id) = user_id.filter(|_| clip == fans) {
                let tells =
                    !told.hidden.contains(&user_id) && told.only.as_ref().is_none_or(|only| only.contains(&user_id));
                assert_eq!(tells, open, "whom one is told to: the same people");
                let asked = [(SubjectType::SUBJECT_TYPE_CLIP as i32, clip)];
                let kept = ctx.app.core.subjects.withheld_by_source(asked, Some(user_id)).await.unwrap();
                assert_eq!(kept.is_empty(), open, "the clip itself");
            }
            reached.push(open);
        }
        reached
    };
    let set = async |sql: &'static str, value: i32| {
        sqlx::query(sql).bind(source.id).bind(value).execute(&ctx.app.core.db).await.unwrap();
    };
    const VISIBILITY: &str = "UPDATE videos SET visibility = $2 WHERE id = $1";
    //                                streamer, fan, friend, follower, stranger, blocked, guest
    assert_eq!(reached(fans).await, [true, true, true, true, true, false, true]);
    for (visibility, expected) in [
        (Visibility::VISIBILITY_UNLISTED, [true, true, true, true, true, false, true]),
        (Visibility::VISIBILITY_FOLLOWERS, [true, true, true, true, false, false, false]),
        (Visibility::VISIBILITY_FRIENDS, [true, true, true, false, false, false, false]),
        (Visibility::VISIBILITY_PRIVATE, [true, true, false, false, false, false, false]),
        (Visibility::VISIBILITY_PUBLIC, [true, true, true, true, true, false, true]),
    ] {
        set(VISIBILITY, visibility as i32).await;
        assert_eq!(reached(fans).await, expected, "{visibility:?}");
        assert_eq!(reached(own).await, [true; 7], "{visibility:?}: the streamer's own footage");
    }
    // Back to a draft.
    set("UPDATE videos SET status = $2 WHERE id = $1", 1).await;
    assert_eq!(reached(fans).await, [true, true, false, false, false, false, false]);
}
