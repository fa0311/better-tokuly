//! Migration 2406: who owns a bot moves from `dev_bots.owner_id` to the
//! bot's account (`users.bot_owner_id`) alone. A test binary of its own: the
//! migration touches every bot of the database.
#[allow(dead_code)]
#[path = "dev/common.rs"]
mod common;

use common::*;
use tokuly_proto::dev::{ListBotsRequest, ListBotsResponse};
use uuid::Uuid;

async fn sql(ctx: &Ctx, query: &'static str, ids: &[Uuid]) {
    let mut query = sqlx::query(query);
    for id in ids {
        query = query.bind(*id);
    }
    query.execute(&ctx.app.core.db).await.unwrap();
}

/// A bot account as the account says it: flagged or not, with an owner or none.
async fn account(ctx: &Ctx, name: &str, bot: bool, owner: Option<Uuid>) -> Uuid {
    let id = ctx.app.user(name).await.id;
    sqlx::query("UPDATE users SET bot = $2, bot_owner_id = $3, email = NULL WHERE id = $1")
        .bind(id)
        .bind(bot)
        .bind(owner)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    id
}

/// A `dev_bots` row in the old shape, naming its owner.
async fn old_row(ctx: &Ctx, bot: Uuid, owner: Uuid, deleted: bool) {
    sqlx::query("INSERT INTO dev_bots (user_id, owner_id, deleted_at) VALUES ($1, $2, CASE WHEN $3 THEN now() END)")
        .bind(bot)
        .bind(owner)
        .bind(deleted)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
}

async fn owner_of(ctx: &Ctx, account: Uuid) -> (bool, Option<Uuid>) {
    sqlx::query_as("SELECT bot, bot_owner_id FROM users WHERE id = $1")
        .bind(account)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn the_owner_moves_to_the_account_and_dev_bots_keeps_its_own() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    // The schema before the migration: `dev_bots` names the owner.
    sqlx::raw_sql(
        "ALTER TABLE dev_bots ADD COLUMN owner_id uuid REFERENCES users (id) ON DELETE CASCADE;
         CREATE INDEX dev_bots_owner ON dev_bots (owner_id, created_at) WHERE deleted_at IS NULL;",
    )
    .execute(&ctx.app.core.db)
    .await
    .unwrap();

    // Both sides agree.
    let agreed = account(&ctx, "agreed", true, Some(alice.id)).await;
    old_row(&ctx, agreed, alice.id, false).await;
    // They disagree: the developer platform's owner wins.
    let disputed = account(&ctx, "disputed", true, Some(bob.id)).await;
    old_row(&ctx, disputed, alice.id, false).await;
    // The account never learnt it is a bot.
    let unflagged = account(&ctx, "unflagged", false, None).await;
    old_row(&ctx, unflagged, alice.id, false).await;
    // Deleted within the retention: the record of its owner stays.
    let deleted = account(&ctx, "deleted", true, Some(alice.id)).await;
    old_row(&ctx, deleted, alice.id, true).await;
    sql(&ctx, "UPDATE users SET deleted_at = now() WHERE id = $1", &[deleted]).await;
    // A live bot of bob's the developer platform had no row for.
    let unknown = account(&ctx, "unknown", true, Some(bob.id)).await;
    // Erased, its record gone with the retention: the owner is forgotten too.
    let expired = account(&ctx, "expired", true, Some(bob.id)).await;
    sql(&ctx, "UPDATE users SET deleted_at = now() - interval '200 days' WHERE id = $1", &[expired]).await;
    // A bot the server runs has no owner and no row.
    let service = account(&ctx, "service", true, None).await;

    sqlx::raw_sql(include_str!("../../../migrations/2406_dev_bot_owner_on_account.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    let column: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'dev_bots' AND column_name = 'owner_id')",
    )
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert!(!column, "the duplicate column is gone");

    assert_eq!(owner_of(&ctx, agreed).await, (true, Some(alice.id)));
    assert_eq!(owner_of(&ctx, disputed).await, (true, Some(alice.id)), "dev_bots wins a disagreement");
    assert_eq!(owner_of(&ctx, unflagged).await, (true, Some(alice.id)), "flagged as the bot it is");
    assert_eq!(owner_of(&ctx, deleted).await, (true, Some(alice.id)), "kept for the retention");
    assert_eq!(owner_of(&ctx, unknown).await, (true, Some(bob.id)));
    assert_eq!(owner_of(&ctx, expired).await, (true, None), "past the retention");
    assert_eq!(owner_of(&ctx, service).await, (true, None));
    assert_eq!(ctx.dev.bot_owner(deleted).await.unwrap(), Some(alice.id), "moderation still finds the owner");

    let rows: Vec<Uuid> =
        sqlx::query_scalar("SELECT user_id FROM dev_bots ORDER BY user_id").fetch_all(&ctx.app.core.db).await.unwrap();
    let mut expected = vec![agreed, disputed, unflagged, deleted, unknown];
    expected.sort();
    assert_eq!(rows, expected, "every bot with an owner has its row, and only those");

    // What each owner manages follows the account.
    let mut alices = vec![agreed.to_string(), disputed.to_string(), unflagged.to_string()];
    alices.sort();
    assert_eq!(listed(&ctx, &alice).await, alices);
    assert_eq!(listed(&ctx, &bob).await, vec![unknown.to_string()]);
}

async fn listed(ctx: &Ctx, user: &tokuly_testkit::TestUser) -> Vec<String> {
    let listed: ListBotsResponse =
        ctx.app.call(&format!("{BOT_SERVICE}/ListBots"), Some(user), &ListBotsRequest::default()).await.unwrap();
    let mut ids: Vec<String> = listed.bots.into_iter().map(|bot| bot.user.as_option().unwrap().id.clone()).collect();
    ids.sort();
    ids
}
