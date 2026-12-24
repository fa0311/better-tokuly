//! Migration 1504: what the indexer left out for its owner's age is written
//! to the index again. A module of its own: the migration touches every
//! document of the database.
use crate::common::*;

#[tokio::test]
async fn what_was_left_out_for_an_age_is_written_again() {
    let ctx = start().await;
    let (young, unknown, adult) =
        (ctx.app.user("young").await, ctx.app.user("unknown").await, ctx.app.user("adult").await);
    let word = unique("again");
    for (user, years) in [(&young, Some(14)), (&unknown, None)] {
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = $1")
            .bind(user.id)
            .bind(years)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    ctx.index(&[&young, &unknown, &adult].map(|owner| doc("place", Some(owner.id), &word))).await;
    // The young account's own document, as migration 1502 left it.
    sqlx::query("INSERT INTO profile_extras (user_id, long_bio) VALUES ($1, 'long bio')")
        .bind(young.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    for user in [&young, &adult] {
        ctx.index_user(user).await;
    }
    sqlx::query("UPDATE search_documents SET doc = doc || '{\"text\": \"\"}' WHERE kind = 'user' AND doc_id = $1")
        .bind(young.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.flush().await;

    sqlx::raw_sql(include_str!("../../../../migrations/1504_search_every_age.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.search.pending_count().await.unwrap(), 2, "the places of the two, not the adult's");
    let told = ctx.app.events("identity.user.privacy_changed").await;
    assert_eq!(
        told.iter().map(|event| event.data["user_id"].clone()).collect::<Vec<_>>(),
        [serde_json::json!(young.id)]
    );
    for change in told {
        ctx.deliver(event("identity.user.privacy_changed", change.data)).await;
    }
    ctx.flush().await;
    assert_eq!(ctx.find(None, &word).await.total, 3);
    let text: String =
        sqlx::query_scalar("SELECT doc ->> 'text' FROM search_documents WHERE kind = 'user' AND doc_id = $1")
            .bind(young.id)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap();
    assert!(text.contains("long bio"));
}
