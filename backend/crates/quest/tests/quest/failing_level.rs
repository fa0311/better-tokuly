//! The coins of a level when recording them fails. A module of its own: the job looks at every player of the
//! database, and here it fails.
use crate::common::*;

#[tokio::test]
async fn a_stop_between_paying_a_level_and_recording_it_leaves_neither() {
    let ctx = start().await;
    let db = &ctx.app.core.db;
    let alice = ctx.app.user("alice").await;
    sqlx::query(
        "INSERT INTO quest_profiles (user_id, xp, level, rewarded_level, updated_at)
         VALUES ($1, 260, 3, 1, now() - interval '5 minutes')",
    )
    .bind(alice.id)
    .execute(db)
    .await
    .unwrap();
    ctx.app.refuse_changes("quest_profiles", "user_id", alice.id).await;
    ctx.quest.reward_stragglers().await.unwrap_err();
    let paid = "SELECT count(*) FROM wallet_entries WHERE to_user_id = $1";
    let paid: i64 = sqlx::query_scalar(paid).bind(alice.id).fetch_one(db).await.unwrap();
    assert_eq!((ctx.coins(&alice).await, paid), (0, 0));

    // The next look pays them, once.
    sqlx::raw_sql("ALTER TABLE quest_profiles DISABLE TRIGGER USER").execute(db).await.unwrap();
    ctx.quest.reward_stragglers().await.unwrap();
    ctx.quest.reward_stragglers().await.unwrap();
    assert_eq!(ctx.coins(&alice).await, 40);
}
