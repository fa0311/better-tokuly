//! Migration 1501: what was in the index before the indexer asked who may
//! open something to everyone. A test binary of its own: the migration
//! touches every document of the database.
#[allow(dead_code)]
#[path = "search/common.rs"]
mod common;
use common::*;

/// Documents already written are not written again by themselves, so the
/// migration makes those pending whose owner is under 16 or has no
/// birthdate (a bot by its owner's); an account's own document stays.
#[tokio::test]
async fn documents_from_before_the_rule_leave_the_index() {
    let ctx = start().await;
    let (young, unknown, adult, bot) = (
        ctx.app.user("young").await,
        ctx.app.user("unknown").await,
        ctx.app.user("adult").await,
        ctx.app.user("bot").await,
    );
    let word = unique("before");
    let docs = [&young, &unknown, &adult, &bot].map(|owner| doc("place", Some(owner.id), &word));
    ctx.index(&docs).await;
    ctx.index_user(&young).await;
    ctx.flush().await;
    assert_eq!(ctx.find(None, &word).await.total, 4);

    for (user, change) in [
        (&young, "UPDATE users SET birthdate = current_date - interval '14 years' WHERE id = $1"),
        (&unknown, "UPDATE users SET birthdate = NULL WHERE id = $1"),
    ] {
        sqlx::query(change).bind(user.id).execute(&ctx.app.core.db).await.unwrap();
    }
    sqlx::query("UPDATE users SET birthdate = NULL, bot = true, bot_owner_id = $2 WHERE id = $1")
        .bind(bot.id)
        .bind(adult.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.flush().await;
    assert_eq!(ctx.find(None, &word).await.total, 4, "nothing writes them again by itself");

    sqlx::raw_sql(include_str!("../../../migrations/1501_search_age.sql")).execute(&ctx.app.core.db).await.unwrap();
    assert_eq!(ctx.search.pending_count().await.unwrap(), 2, "only what the rule takes out");
    ctx.flush().await;
    let found = ctx.find(None, &word).await;
    assert_eq!(found.total, 2, "the adult's and their bot's");
    assert!(!hit_ids(&found.hits).contains(&docs[0].id.to_string()));
}
