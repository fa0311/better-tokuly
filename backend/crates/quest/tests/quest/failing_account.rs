//! The jobs that catch up with coins and streaks, when some of the players fail. A module of its own: the jobs look
//! at every player of the database, and here they fail.
use tokuly_core::prelude::*;

use crate::common::*;

async fn behind(ctx: &Ctx, user: Uuid, title: &str) {
    sqlx::query(
        "INSERT INTO quest_profiles (user_id, xp, level, rewarded_level, title_badge, updated_at)
         VALUES ($1, 260, 3, 1, $2, now() - interval '5 minutes')",
    )
    .bind(user)
    .bind(title)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
}

/// More players who fail than one run used to look at, all listed before the one whose coins can be granted.
#[tokio::test]
async fn players_whose_coins_cannot_be_granted_keep_no_other_from_theirs() {
    let ctx = start().await;
    let marker = Uuid::now_v7();
    sqlx::query(
        "WITH stuck AS (INSERT INTO users (id, handle, display_name)
             SELECT ('00000000-0000-7000-8000-' || lpad(n::text, 12, '0'))::uuid, ('stuck_' || n)::citext, 'Stuck'
             FROM generate_series(1, 201) AS n RETURNING id)
         INSERT INTO quest_profiles (user_id, xp, level, rewarded_level, title_badge, updated_at)
         SELECT id, 260, 3, 1, $1, now() - interval '5 minutes' FROM stuck",
    )
    .bind(marker.to_string())
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let alice = ctx.app.user("alice").await;
    behind(&ctx, alice.id, "").await;
    ctx.app.refuse_changes("quest_profiles", "title_badge", marker).await;

    ctx.quest.reward_stragglers().await.unwrap_err();
    assert_eq!(ctx.coins(&alice).await, 40);
}

/// The month is over for everybody but the one who fails, and is not final before they have their result too.
#[tokio::test]
async fn a_season_result_that_fails_keeps_no_other_from_theirs() {
    let ctx = start().await;
    let (fails, other) = (ctx.app.user("a").await, ctx.app.user("b").await);
    assert!(fails.id < other.id, "the results go by ID");
    let month = chrono::NaiveDate::from_ymd_opt(2024, 3, 1).unwrap();
    for user in [&fails, &other] {
        sqlx::query("INSERT INTO quest_xp_days (user_id, day, source, xp) VALUES ($1, $2, 'message', 10)")
            .bind(user.id)
            .bind(month)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
    }
    ctx.app.refuse_changes("quest_season_results", "user_id", fails.id).await;
    ctx.quest.finalize_season(month).await.unwrap_err();
    let ranks: Vec<(Uuid, i32)> = sqlx::query_as("SELECT user_id, rank FROM quest_season_results ORDER BY user_id")
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ranks, [(fails.id, 0), (other.id, 1)]);
    let done: bool = sqlx::query_scalar("SELECT finalized_at IS NOT NULL FROM quest_seasons WHERE month = $1")
        .bind(month)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(!done);
}

/// More days that cannot be written than one look used to take, all due before the one that can: it is written by
/// the same look, the look fails, and the days that failed are still queued.
#[tokio::test]
async fn days_that_cannot_be_written_keep_no_other_from_it() {
    let ctx = start_with(tokuly_quest::QuestConfig { flush_delay_ms: 100, ..Default::default() }).await;
    let db = &ctx.app.core.db;
    let marker = Uuid::now_v7();
    let stuck: Vec<Uuid> = sqlx::query_scalar(
        "WITH stuck AS (INSERT INTO users (handle, display_name)
             SELECT ('unwritten_' || n)::citext, 'Stuck' FROM generate_series(1, 401) AS n RETURNING id)
         INSERT INTO quest_profiles (user_id, title_badge) SELECT id, $1 FROM stuck RETURNING user_id",
    )
    .bind(marker.to_string())
    .fetch_all(db)
    .await
    .unwrap();
    let stamp = |user: Uuid| {
        tokuly_core::analytics::AnalyticsEvent::new("stamp.send")
            .user(Some(user))
            .subject("stamp", Uuid::now_v7())
            .props(serde_json::json!({ "context": "chat" }))
    };
    for user in &stuck {
        ctx.quest.handle_analytics(stamp(*user)).await.unwrap();
    }
    let alice = ctx.app.user("alice").await;
    ctx.send_stamps(&alice, 2).await;
    ctx.app.refuse_changes("quest_profiles", "title_badge", marker).await;
    tokio::time::sleep(std::time::Duration::from_millis(200)).await;

    ctx.quest.flush_due().await.unwrap_err();
    let written = "SELECT COALESCE(sum(xp), 0)::bigint FROM quest_xp_days WHERE user_id = ANY($1)";
    let of = |users: Vec<Uuid>| async move {
        sqlx::query_scalar::<_, i64>(written).bind(users).fetch_one(db).await.unwrap()
    };
    assert_eq!(of(vec![alice.id]).await, 4);
    assert_eq!(of(stuck.clone()).await, 0);

    // Once they can be written, the next look does it.
    sqlx::raw_sql("ALTER TABLE quest_profiles DISABLE TRIGGER USER").execute(db).await.unwrap();
    assert_eq!(ctx.quest.flush_due().await.unwrap(), stuck.len());
    assert_eq!(of(stuck.clone()).await, 2 * stuck.len() as i64);
    sqlx::raw_sql("ALTER TABLE quest_profiles ENABLE TRIGGER USER").execute(db).await.unwrap();
}
