//! Locks and claims in Valkey against callers that leave (`TOKULY_VALKEY_URL`).
use std::{
    sync::{
        Arc,
        atomic::{AtomicUsize, Ordering},
    },
    time::Duration,
};

use tokuly_core::{AppError, cache::Cache};
use uuid::Uuid;

use crate::support::{Line, valkey_url};

const TTL: Duration = Duration::from_secs(60);
const WORK: Duration = Duration::from_millis(200);

async fn cache() -> Cache {
    Cache::connect(&valkey_url()).await.expect("Valkey is reachable")
}

fn key() -> String {
    format!("test:held:{}", Uuid::now_v7())
}

/// Drops `call` after 50 ms, as a client that hangs up does.
async fn hang_up<T>(call: impl Future<Output = T>) {
    assert!(tokio::time::timeout(Duration::from_millis(50), call).await.is_err(), "it was dropped halfway");
}

#[tokio::test]
async fn a_dropped_caller_leaves_no_lock_and_its_work_is_done() {
    let (cache, key, done) = (cache().await, key(), Arc::new(AtomicUsize::new(0)));
    let work = || {
        let done = done.clone();
        move |_| async move {
            tokio::time::sleep(WORK).await;
            Ok(done.fetch_add(1, Ordering::SeqCst))
        }
    };
    hang_up(cache.locked(key.clone(), TTL, Duration::ZERO, work())).await;
    let next = cache.locked(key.clone(), TTL, Duration::from_secs(5), work()).await.unwrap();
    assert_eq!(next, Some(1), "the dropped caller's work came first, to its end");
    assert!(!cache.exists(&key).await.unwrap());
}

#[tokio::test]
async fn a_lock_lets_one_work_at_a_time_and_is_given_back_after_an_error() {
    let (cache, key) = (cache().await, key());
    let held = cache.locked(key.clone(), TTL, Duration::ZERO, |_| async {
        tokio::time::sleep(WORK).await;
        Err::<(), _>(AppError::invalid("NO", "no"))
    });
    let other = async {
        tokio::time::sleep(WORK / 4).await;
        cache.locked(key.clone(), TTL, Duration::ZERO, |_| async { Ok(()) }).await
    };
    let (held, other) = tokio::join!(held, other);
    assert_eq!(held.unwrap_err().reason, "NO");
    assert_eq!(other.unwrap(), None);
    assert!(!cache.exists(&key).await.unwrap());
}

#[tokio::test]
async fn a_lock_that_ran_out_is_not_renewed_and_the_next_holders_stays() {
    let (cache, key) = (cache().await, key());
    let (valkey, name) = (cache.clone(), key.clone());
    let renewed = cache
        .locked(key.clone(), TTL, Duration::ZERO, move |lock| async move {
            assert!(lock.renew(&valkey).await?);
            valkey.set_string(&name, "somebody else", Some(TTL)).await?;
            lock.renew(&valkey).await
        })
        .await;
    assert_eq!(renewed.unwrap(), Some(false));
    assert_eq!(cache.get_string(&key).await.unwrap().as_deref(), Some("somebody else"));
    cache.del(&key).await.unwrap();
}

#[tokio::test]
async fn a_claim_is_kept_by_work_that_is_done_and_given_back_by_work_that_failed() {
    let (cache, key) = (cache().await, key());
    // Both callers leave before their work ends.
    hang_up(cache.claimed(key.clone(), "failed".to_owned(), TTL, async {
        tokio::time::sleep(WORK).await;
        Err::<(), _>(AppError::invalid("NO", "no"))
    }))
    .await;
    assert_eq!(cache.claimed(key.clone(), "early".to_owned(), TTL, async { Ok(()) }).await.unwrap(), None);
    tokio::time::sleep(WORK * 2).await;
    assert!(!cache.exists(&key).await.unwrap(), "the next attempt counts");

    hang_up(cache.claimed(key.clone(), "done".to_owned(), TTL, async {
        tokio::time::sleep(WORK).await;
        Ok(())
    }))
    .await;
    tokio::time::sleep(WORK * 2).await;
    assert_eq!(cache.get_string(&key).await.unwrap().as_deref(), Some("done"));
    cache.del(&key).await.unwrap();
}

/// A machine under load answers late; what the person asked for is done all the same.
#[tokio::test]
async fn a_late_answer_is_waited_for() {
    let line = Line::open().await;
    let (cache, key) = (Cache::connect(&line.url).await.unwrap(), key());
    line.keep_answers_back();
    let late = async {
        tokio::time::sleep(Duration::from_secs(2)).await;
        line.let_answers_through();
    };
    let (done, ()) = tokio::join!(cache.locked(key.clone(), TTL, Duration::ZERO, |_| async { Ok("done") }), late);
    assert_eq!(done.unwrap(), Some("done"));
}

/// Valkey gave the lock and the answer never came: nobody works under it, so nobody waits for it either.
#[tokio::test]
async fn a_lock_or_claim_nobody_heard_of_is_given_back() {
    let direct = cache().await;
    for claims in [false, true] {
        let line = Line::open().await;
        let (cache, key) = (Cache::connect(&line.url).await.unwrap(), key());
        line.keep_answers_back();
        let asked = tokio::spawn({
            let (cache, key) = (cache.clone(), key.clone());
            async move {
                match claims {
                    true => cache.claimed(key, "mine".to_owned(), TTL, async { Ok(()) }).await,
                    false => cache.locked(key, TTL, Duration::ZERO, |_| async { Ok(()) }).await,
                }
            }
        });
        while !direct.exists(&key).await.unwrap() {
            tokio::time::sleep(Duration::from_millis(5)).await;
        }
        line.cut();
        asked.await.unwrap().expect_err("the answer was lost");
        line.let_answers_through();
        line.mend();
        while direct.exists(&key).await.unwrap() {
            tokio::time::sleep(Duration::from_millis(5)).await;
        }
    }
}
