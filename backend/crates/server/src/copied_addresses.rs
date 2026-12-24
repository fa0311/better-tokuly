//! An upload whose audience is narrowed gets new addresses, and media writes them where the domains said that they
//! store some (`tokuly_core::copies`). What they said is SQL, so it is asked of the database, with every domain there.
use crate::testing::every_domain;

#[tokio::test]
async fn every_domain_says_where_it_copies_addresses() {
    let (app, _domains) = every_domain().await;
    let mistakes = tokuly_media::testing::mistakes_in_copies(&app.core).await;
    assert!(mistakes.is_empty(), "{}", mistakes.join("\n"));
}
