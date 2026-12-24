//! Migration 1609: accounts a moderator found to be on the other side of 18 before a correction ended what may not
//! stand. A test binary of its own: the migration goes over the whole database.
#[path = "admin/common/mod.rs"]
mod common;

use common::*;
use tokuly_identity::maintenance::{BegunBy, ReachNarrowed};
use tokuly_testkit::{TestApp, TestUser};

/// An account made two years ago whose birthdate was `from` years back and is `to` years back since yesterday.
async fn corrected(app: &TestApp, from: Option<i32>, to: i32, origin: &str, state: &str) -> TestUser {
    let user = app.user("user").await;
    let kept = if state == "refused" { from } else { Some(to) };
    sqlx::query(
        "UPDATE users SET created_at = now() - interval '2 years',
                birthdate = current_date - make_interval(years => $2, days => 40) WHERE id = $1",
    )
    .bind(user.id)
    .bind(kept)
    .execute(&app.core.db)
    .await
    .unwrap();
    sqlx::query(
        "INSERT INTO birthdate_changes (user_id, origin, state, previous, birthdate, created_at, decided_at)
         VALUES ($1, $2, $3, current_date - make_interval(years => $4, days => 40),
                 current_date - make_interval(years => $5, days => 40), now() - interval '1 day', now() - interval '1 day')",
    )
    .bind(user.id)
    .bind(origin)
    .bind(state)
    .bind(from)
    .bind(to)
    .execute(&app.core.db)
    .await
    .unwrap();
    user
}

#[tokio::test]
async fn accounts_corrected_across_eighteen_before_are_looked_at_once() {
    let (app, _admin) = start().await;
    let (account, others) = (Some(BegunBy::Account), Some(BegunBy::Others));
    let mut cases = Vec::new();
    for (from, to, origin, state, expected) in [
        (Some(15), 30, "moderator", "done", account),
        (Some(16), 30, "request", "done", account),
        // Eighteen by the wrong date too, and not yet when the account was made.
        (Some(19), 30, "moderator", "done", account),
        (Some(30), 15, "moderator", "done", others),
        (Some(30), 40, "moderator", "done", None),
        (Some(14), 17, "moderator", "done", None),
        (Some(30), 15, "request", "refused", None),
        (Some(19), 30, "correction", "done", None),
        (None, 30, "moderator", "done", None),
    ] {
        cases.push((corrected(&app, from, to, origin, state).await, expected));
    }
    let bot: uuid::Uuid = sqlx::query_scalar(
        "INSERT INTO users (handle, display_name, bot, bot_owner_id) VALUES ('kids_bot', 'Bot', true, $1) RETURNING id",
    )
    .bind(cases[0].0.id)
    .fetch_one(&app.core.db)
    .await
    .unwrap();

    sqlx::raw_sql(include_str!("../../../migrations/1609_admin_reach_of_corrected_ages.sql"))
        .execute(&app.core.db)
        .await
        .unwrap();

    for (n, (user, expected)) in cases.iter().enumerate() {
        let told = app.events_by("identity.user.reach_narrowed", user.id).await;
        let told: Vec<ReachNarrowed> = told.iter().map(|event| event.data().unwrap()).collect();
        assert_eq!(told.iter().map(|told| told.begun_by).next(), *expected, "case {n}");
        if expected.is_some() {
            let bots = if n == 0 { vec![user.id, bot] } else { vec![user.id] };
            assert_eq!((told.len(), &told[0].account_ids), (1, &bots), "case {n}");
        }
    }
}
