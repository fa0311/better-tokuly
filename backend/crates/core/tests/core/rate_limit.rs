//! The rate limiter against a real Valkey (`TOKULY_VALKEY_URL`, as exported
//! by `tools/dev/infra.sh env`).
use std::time::Duration;

use connectrpc::ErrorCode;
use redis::AsyncCommands as _;
use tokuly_core::{cache::Cache, limits};
use uuid::Uuid;

use crate::support::Line;

const WINDOW: Duration = Duration::from_secs(60);

/// The store that counts, waited for however busy the machine is.
async fn cache() -> Cache {
    let url = std::env::var("TOKULY_VALKEY_URL").unwrap_or_else(|_| "redis://localhost:6379".to_owned());
    let cache = Cache::connect(&url).await.expect("Valkey is reachable");
    cache.wait_for_counts();
    cache
}

/// What was counted before a release counts after it: a key that changes gives everybody a fresh start.
#[test]
fn the_keys_in_valkey_stay_as_they_are() {
    assert_eq!(limits::SIGNIN_IP.key("192.0.2.1"), "rl:signin:ip:192.0.2.1");
    assert_eq!(limits::NOTES_POST.key(7), "rl:notes:post:7");
    assert_eq!(limits::DEV_WEBHOOK_OUT.key("7:a.example"), "rl:dev-webhook-out:7:a.example");
    assert_eq!(limits::MATCH_CONTACTS_DISTINCT.key(7), "rl:match-contacts-distinct:7");
    assert_eq!(limits::ALL_USER.key("7:29"), "rl:all:user:7:29");
}

#[tokio::test]
async fn a_window_allows_its_hits_and_refuses_the_next() {
    let cache = cache().await;
    let who = Uuid::now_v7();
    let key = limits::NOTES_POST.key(who);
    for _ in 0..3 {
        cache.rate_limit(limits::NOTES_POST, who, 3, WINDOW).await.expect("within the limit");
    }
    assert_eq!(cache.rate_limit(limits::NOTES_POST, who, 3, WINDOW).await.unwrap_err().reason, "RATE_LIMITED");
    let ttl: i64 = cache.conn().ttl(&key).await.unwrap();
    assert!((1..=60).contains(&ttl), "the window ends: {ttl}");
    // Who waits for a turn is told how long.
    let wait = cache.allowance(limits::NOTES_POST, who, 3, WINDOW).await.unwrap().expect("no place left");
    assert!(wait <= WINDOW && wait.as_secs() + 1 >= ttl as u64 - 1, "{wait:?}, {ttl}");
    assert_eq!(cache.allowance(limits::NOTES_POST, who, 100, WINDOW).await.unwrap(), None);
    cache.del(&key).await.unwrap();
}

/// What a process stopped between `INCR` and `EXPIRE` used to leave behind:
/// a counter over its limit that never expires.
#[tokio::test]
async fn a_counter_left_without_an_expiry_gets_one() {
    let cache = cache().await;
    let who = Uuid::now_v7();
    let key = limits::NOTES_POST.key(who);
    cache.conn().set::<_, _, ()>(&key, 50).await.unwrap();

    assert_eq!(cache.rate_limit(limits::NOTES_POST, who, 3, WINDOW).await.unwrap_err().reason, "RATE_LIMITED");
    let ttl: i64 = cache.conn().ttl(&key).await.unwrap();
    assert!((1..=60).contains(&ttl), "the lock-out ends with the window: {ttl}");
    cache.del(&key).await.unwrap();
}

#[tokio::test]
async fn what_is_refused_takes_nothing_of_what_is_left() {
    let cache = cache().await;
    let (limit, who) = (limits::NOTES_POST, Uuid::now_v7());
    cache.rate_limit_by(limit, who, 2, 4, WINDOW).await.expect("two of four");
    assert_eq!(cache.rate_limit_by(limit, who, 3, 4, WINDOW).await.unwrap_err().reason, "RATE_LIMITED");
    cache.rate_limit_by(limit, who, 2, 4, WINDOW).await.expect("the other two");
    assert_eq!(cache.rate_limit(limit, who, 4, WINDOW).await.unwrap_err().reason, "RATE_LIMITED");
    cache.del(&limit.key(who)).await.unwrap();
}

#[tokio::test]
async fn concurrent_hits_are_all_counted() {
    let cache = cache().await;
    let who = Uuid::now_v7();
    let key = limits::NOTES_POST.key(who);
    let hits = futures::future::join_all((0..20).map(|_| cache.rate_limit(limits::NOTES_POST, who, 12, WINDOW))).await;
    assert_eq!(hits.iter().filter(|hit| hit.is_ok()).count(), 12);
    cache.del(&key).await.unwrap();
}

#[tokio::test]
async fn what_counts_in_two_budgets_takes_a_place_in_both_or_in_neither() {
    let cache = cache().await;
    let (wide, narrow) = (Uuid::now_v7().to_string(), Uuid::now_v7().to_string());
    let (out, host) = (limits::DEV_WEBHOOK_OUT, limits::DEV_WEBHOOK_HOST);
    let budgets = [(out, wide.clone(), 8), (host, narrow.clone(), 5)];
    let taken = futures::future::join_all((0..20).map(|_| cache.allowance_in_all(&budgets, WINDOW))).await;
    let refused: Vec<_> = taken.into_iter().filter_map(|answer| answer.unwrap()).collect();
    assert_eq!(refused.len(), 15, "five at once, however many ask");
    assert!(refused.iter().all(|(which, wait)| *which == 1 && *wait <= WINDOW && !wait.is_zero()), "{refused:?}");
    let counted: i64 = cache.conn().get(out.key(&wide)).await.unwrap();
    assert_eq!(counted, 5, "what was refused by one budget cost the other nothing");
    let ttl: i64 = cache.conn().ttl(out.key(&wide)).await.unwrap();
    assert!((1..=60).contains(&ttl), "{ttl}");
    // Full without an end, as only a mistake leaves it: it gets one.
    let stuck = Uuid::now_v7().to_string();
    cache.conn().set::<_, _, ()>(out.key(&stuck), 9).await.unwrap();
    let (_, wait) = cache.allowance_in_all(&[(out, stuck.clone(), 3)], WINDOW).await.unwrap().expect("full");
    assert!(!wait.is_zero() && wait <= WINDOW, "{wait:?}");
    assert_eq!(cache.allowance_in_all(&[], WINDOW).await.unwrap(), None);
    let off = cache.clone().with_rate_limits(false);
    assert_eq!(off.allowance_in_all(&[(out, stuck.clone(), 3)], WINDOW).await.unwrap(), None);
    for key in [out.key(wide), host.key(narrow), out.key(stuck)] {
        cache.del(&key).await.unwrap();
    }
}

#[tokio::test]
async fn switched_off_limits_count_nothing() {
    let cache = cache().await.with_rate_limits(false);
    let who = Uuid::now_v7();
    let key = limits::NOTES_POST.key(who);
    for _ in 0..5 {
        cache.rate_limit(limits::NOTES_POST, who, 1, WINDOW).await.expect("limits are off");
    }
    assert!(!cache.exists(&key).await.unwrap());
}

// ───────────────────────────── Valkey not answering ─────────────────────────────

#[tokio::test]
async fn without_a_count_each_limit_does_what_its_kind_says() {
    let line = Line::open().await;
    let cache = Cache::connect(&line.url).await.unwrap();
    let who = Uuid::now_v7();
    line.cut();

    // In front of an account: refused, and not as if they were over the limit.
    let refused = cache.rate_limit(limits::SIGNIN_IP, who, 3, WINDOW).await.unwrap_err();
    assert_eq!((refused.code, refused.reason.as_ref()), (ErrorCode::Unavailable, limits::UNCOUNTED));
    assert!(refused.is_outage(), "work in the background tries again");
    assert!(cache.allowance(limits::DEV_WEBHOOK_OUT, who, 3, WINDOW).await.is_err());
    let both = [(limits::NOTES_POST, who.to_string(), 3), (limits::DEV_WEBHOOK_HOST, who.to_string(), 3)];
    assert_eq!(cache.allowance_in_all(&both, WINDOW).await.unwrap_err().reason, limits::UNCOUNTED, "one refuses");
    assert_eq!(cache.allowance_in_all(&both[..1], WINDOW).await.unwrap(), None);
    assert!(cache.is_used_up(limits::SIGNIN_IP, who, 3).await.is_err());

    for _ in 0..5 {
        cache.rate_limit(limits::NOTES_POST, who, 1, WINDOW).await.expect("let through");
    }
    assert_eq!(cache.allowance(limits::NOTES_POST, who, 1, WINDOW).await.unwrap(), None);
    assert!(!cache.is_used_up(limits::NOTES_POST, who, 1).await.unwrap());

    // Back again, both count.
    line.mend();
    cache.wait_for_counts();
    for limit in [limits::SIGNIN_IP, limits::NOTES_POST] {
        // The connection may still be coming back with the first tries.
        while cache.rate_limit(limit, who, 1, WINDOW).await.is_err_and(|e| e.reason == limits::UNCOUNTED) {
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
        while !cache.is_used_up(limit, who, 1).await.unwrap() {
            let _ = cache.rate_limit(limit, who, 1, WINDOW).await;
        }
        assert_eq!(cache.rate_limit(limit, who, 1, WINDOW).await.unwrap_err().reason, "RATE_LIMITED");
        cache.del(&limit.key(who)).await.unwrap();
    }
}

#[tokio::test]
async fn a_store_that_hangs_holds_up_nobody_who_is_let_through() {
    let line = Line::open().await;
    let cache = Cache::connect(&line.url).await.unwrap();
    line.keep_answers_back();
    let started = std::time::Instant::now();
    cache.rate_limit(limits::NOTES_POST, Uuid::now_v7(), 1, WINDOW).await.expect("let through");
    assert!(started.elapsed() < Duration::from_secs(5), "long before a command gives up: {:?}", started.elapsed());
}

#[tokio::test]
async fn what_is_used_up_is_told_without_counting() {
    let cache = cache().await;
    let who = Uuid::now_v7();
    assert!(!cache.is_used_up(limits::LIVE_HOOK_FAILURES, who, 2).await.unwrap());
    for _ in 0..2 {
        cache.rate_limit(limits::LIVE_HOOK_FAILURES, who, 2, WINDOW).await.unwrap();
        cache.is_used_up(limits::LIVE_HOOK_FAILURES, who, 3).await.unwrap();
    }
    assert!(cache.is_used_up(limits::LIVE_HOOK_FAILURES, who, 2).await.unwrap());
    cache.del(&limits::LIVE_HOOK_FAILURES.key(who)).await.unwrap();
}
