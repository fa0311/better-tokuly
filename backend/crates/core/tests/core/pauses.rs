//! The sites that are left alone, against a real Valkey (`TOKULY_VALKEY_URL`,
//! as exported by `tools/dev/infra.sh env`).
use std::time::Duration;

use tokuly_core::{
    cache::Cache,
    egress::pauses::{self, Failure, LONGEST_PAUSE},
    host,
};
use url::Url;
use uuid::Uuid;

async fn cache() -> Cache {
    let url = std::env::var("TOKULY_VALKEY_URL").unwrap_or_else(|_| "redis://localhost:6379".to_owned());
    Cache::connect(&url).await.expect("Valkey is reachable")
}

/// Two files of a site that no other test knows.
fn two_files() -> (Url, Url) {
    let site = format!("とくりー-{}.example", Uuid::now_v7().simple());
    ["a", "b"].map(|name| Url::parse(&format!("https://{site}/{name}")).unwrap()).into()
}

fn of_site(asked: &Url) -> Failure<'_> {
    Failure { asked, site: Some(asked), retry_after: None }
}

fn of_address(asked: &Url) -> Failure<'_> {
    Failure { asked, site: None, retry_after: None }
}

/// The pause of `url`'s site ends, as if its time had passed.
async fn pass(cache: &Cache, url: &Url) {
    cache.del(&format!("egress:pause:{}", host::server(url))).await.unwrap();
}

#[tokio::test]
async fn a_pause_grows_with_every_failure_and_ends_with_an_answer() {
    let cache = cache().await;
    let (one, other) = two_files();
    assert_eq!(pauses::left_alone(&cache, &one).await, None);

    let mut minutes = Vec::new();
    for _ in 0..8 {
        minutes.push(pauses::failed(&cache, of_site(&one)).await.as_secs() / 60);
        pass(&cache, &one).await;
    }
    assert_eq!(minutes, [1, 2, 4, 8, 16, 32, 60, 60]);

    pauses::failed(&cache, of_site(&one)).await;
    assert!(pauses::left_alone(&cache, &other).await.is_some(), "whatever is asked of it");
    pauses::answered(&cache, &other).await;
    assert_eq!(pauses::left_alone(&cache, &one).await, None);
    assert_eq!(pauses::failed(&cache, of_site(&one)).await, pauses::FIRST_PAUSE, "from the beginning");
    pauses::answered(&cache, &one).await;
}

#[tokio::test]
async fn requests_that_fail_together_are_one_failure() {
    let cache = cache().await;
    let (one, _) = two_files();
    futures::future::join_all((0..20).map(|_| pauses::failed(&cache, of_site(&one)))).await;
    pass(&cache, &one).await;
    assert_eq!(pauses::failed(&cache, of_site(&one)).await, 2 * pauses::FIRST_PAUSE);
    pauses::answered(&cache, &one).await;
}

#[tokio::test]
async fn a_file_its_server_stumbles_over_does_not_keep_the_others_away() {
    let cache = cache().await;
    let (one, other) = two_files();
    pauses::failed(&cache, of_address(&one)).await;
    assert!(pauses::left_alone(&cache, &one).await.is_some());
    assert_eq!(pauses::left_alone(&cache, &other).await, None);

    // Behind a redirect to a site that is down, both are left alone, and nothing else here.
    let (down, _) = two_files();
    pauses::failed(&cache, Failure { asked: &other, site: Some(&down), retry_after: None }).await;
    assert!(pauses::left_alone(&cache, &other).await.is_some());
    assert!(pauses::left_alone(&cache, &down).await.is_some());
    assert_eq!(pauses::left_alone(&cache, &other.join("/c").unwrap()).await, None);
    for url in [&one, &other, &down] {
        pauses::answered(&cache, url).await;
    }
}

#[tokio::test]
async fn a_site_says_how_long_within_an_hour() {
    let cache = cache().await;
    let (one, _) = two_files();
    let asks = |seconds| Failure { retry_after: Some(Duration::from_secs(seconds)), ..of_site(&one) };
    assert_eq!(pauses::failed(&cache, asks(1)).await, pauses::FIRST_PAUSE, "not sooner");
    pass(&cache, &one).await;
    assert_eq!(pauses::failed(&cache, asks(600)).await, Duration::from_secs(600));
    pass(&cache, &one).await;
    assert_eq!(pauses::failed(&cache, asks(u64::MAX)).await, LONGEST_PAUSE);
    pauses::answered(&cache, &one).await;
}
