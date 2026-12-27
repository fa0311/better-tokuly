//! Migration 2643, on a database that has a follower and blocks. A module of its own: it changes a table of the whole
//! database.
use serde_json::{Value, json};

use crate::common::*;

#[tokio::test]
async fn blocks_from_before_stand_and_end() {
    let ctx = start().await;
    let remote = Remote::start().await;
    let yui = ctx.federating("yui").await;
    let db = &ctx.app.core.db;
    let actor = ctx.actor_url(&yui).await;
    let send = async |name: &str, activity: &Value| {
        assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", activity)).await.status, 202, "{activity}");
    };
    let undo = |name: &str, object: &Value| remote.activity(name, "Undo", object);
    let block = |name: &str| remote.activity(name, "Block", &json!(actor));
    let bob = block("bob");
    send("bob", &bob).await;
    send("carol", &block("carol")).await;
    send("dan", &remote.follow("dan", &actor)).await;
    // The tables as they were before it.
    sqlx::raw_sql("DROP TABLE federation_taken_back; ALTER TABLE federation_blocked_by DROP COLUMN activity_id")
        .execute(db)
        .await
        .unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/2643_federation_taken_back.sql")).execute(db).await.unwrap();

    let blocked = async || -> Vec<(String, Option<String>)> {
        sqlx::query_as("SELECT actor_uri, activity_id FROM federation_blocked_by WHERE user_id = $1 ORDER BY actor_uri")
            .bind(yui.id)
            .fetch_all(db)
            .await
            .unwrap()
    };
    assert_eq!(blocked().await, [(remote.actor("bob"), None), (remote.actor("carol"), None)]);
    assert_eq!(ctx.follower_count(&yui).await, 1);
    // One ends as it always did, by whom it blocks; by its ID alone, once it has come again.
    send("bob", &undo("bob", &bob)).await;
    let again = block("carol");
    send("carol", &again).await;
    assert_eq!(blocked().await, [(remote.actor("carol"), again["id"].as_str().map(str::to_owned))]);
    send("carol", &undo("carol", &again["id"])).await;
    assert!(blocked().await.is_empty());
    // What is taken back from now on is remembered.
    let late = remote.follow("eve", &actor);
    send("eve", &undo("eve", &late)).await;
    send("eve", &late).await;
    assert_eq!(ctx.follower_count(&yui).await, 1);
}
