//! Migrations 1501, 1502 and 1503: what was in the index before the indexer asked
//! who may open something to everyone, and before an account's own document
//! left out the profile fields that no longer reach everyone, and before
//! places were left out up to 18. A test binary of
//! its own: the migrations touch every document of the database.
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
    for user in [&young, &adult] {
        sqlx::query("UPDATE users SET bio = E'short\\n bio' WHERE id = $1")
            .bind(user.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        sqlx::query("INSERT INTO profile_extras (user_id, long_bio) VALUES ($1, 'long bio')")
            .bind(user.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        sqlx::query("INSERT INTO profile_oshi (user_id, position, name) VALUES ($1, 0, 'oshi')")
            .bind(user.id)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        ctx.index_user(user).await;
    }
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

    // At 16 or 17 only the places leave.
    sqlx::query("UPDATE users SET birthdate = current_date - interval '17 years' WHERE id = $1")
        .bind(adult.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.index(&[doc("video", Some(adult.id), &word)]).await;
    let places = include_str!("../../../migrations/1503_search_place_age.sql");
    sqlx::raw_sql(places).execute(&ctx.app.core.db).await.unwrap();
    assert_eq!(ctx.search.pending_count().await.unwrap(), 4, "every place of an owner under 18 or without a birthdate");
    ctx.flush().await;
    let left = ctx.find(None, &word).await;
    assert_eq!((left.total, left.hits[0].path.contains("place")), (1, false), "the video stays");

    // The accounts' own documents: only the profile fields of the one under 16 leave theirs.
    let own = async |user: uuid::Uuid| -> (String, serde_json::Value) {
        sqlx::query_as("SELECT doc ->> 'text', doc -> 'tags' FROM search_documents WHERE kind = 'user' AND doc_id = $1")
            .bind(user)
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap()
    };
    let whole = ("short bio long bio".to_owned(), serde_json::json!(["oshi"]));
    assert_eq!(own(young.id).await, whole);
    let migration = include_str!("../../../migrations/1502_search_profile_age.sql");
    sqlx::raw_sql(migration).execute(&ctx.app.core.db).await.unwrap();
    assert_eq!(own(young.id).await, ("short bio".to_owned(), serde_json::json!([])));
    assert_eq!(own(adult.id).await, whole);
    assert_eq!(ctx.search.pending_count().await.unwrap(), 1, "written to the engine again, the adult's is not");
    // What the account's next change stores is the same, so the two agree.
    ctx.index_user(&young).await;
    assert_eq!(own(young.id).await, ("short bio".to_owned(), serde_json::json!([])));
}
