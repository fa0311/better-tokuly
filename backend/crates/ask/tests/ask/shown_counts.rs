//! The stored numbers of answers and published responses against the questions
//! and responses themselves, whatever happened to them and to who sent them.
use crate::common;

use common::*;
use rand::{RngExt, SeedableRng, rngs::StdRng, seq::IndexedRandom};
use sqlx::PgConnection;
use tokuly_proto::ask::*;
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// Of `owners`, per audience: what is stored and what counting each answer that is shown gives. What is 0 is left out.
async fn answers(conn: &mut PgConnection, owners: &[Uuid]) -> [Vec<(Uuid, i16, i64)>; 2] {
    let mut both = [Vec::new(), Vec::new()];
    for (rows, sql) in both.iter_mut().zip([
        "SELECT owner_id, audience, answers FROM ask_answer_counts WHERE owner_id = ANY($1) AND answers <> 0 ORDER BY 1, 2",
        "SELECT q.owner_id, q.answer_audience, count(*) FROM ask_questions q
         WHERE q.owner_id = ANY($1) AND q.folder = 2 AND q.delivered_at IS NOT NULL AND q.removed_at IS NULL
           AND NOT (q.signed AND EXISTS (SELECT 1 FROM users s WHERE s.id = q.sender_id AND s.banned_at IS NOT NULL))
         GROUP BY 1, 2 ORDER BY 1, 2",
    ]) {
        *rows = sqlx::query_as(sql).bind(owners).fetch_all(&mut *conn).await.unwrap();
    }
    both
}

/// As [`answers`], of the prompts of `owners`: the responses on a prompt's page.
async fn published(conn: &mut PgConnection, owners: &[Uuid]) -> [Vec<(Uuid, i64)>; 2] {
    let mut both = [Vec::new(), Vec::new()];
    for (rows, sql) in both.iter_mut().zip([
        "SELECT id, published_count FROM ask_prompts WHERE owner_id = ANY($1) ORDER BY 1",
        "SELECT p.id, (SELECT count(*) FROM ask_prompt_responses r
                       WHERE r.prompt_id = p.id AND r.published_at IS NOT NULL AND NOT r.held
                         AND r.delivered_at IS NOT NULL AND r.removed_at IS NULL
                         AND NOT (r.signed AND EXISTS (SELECT 1 FROM users s WHERE s.id = r.sender_id AND s.banned_at IS NOT NULL)))
         FROM ask_prompts p WHERE p.owner_id = ANY($1) ORDER BY 1",
    ]) {
        *rows = sqlx::query_as(sql).bind(owners).fetch_all(&mut *conn).await.unwrap();
    }
    both
}

async fn assert_exact(ctx: &Ctx, owners: &[Uuid], when: &str) {
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    let [stored, counted] = answers(&mut conn, owners).await;
    assert_eq!(stored, counted, "answers, {when}");
    let [stored, counted] = published(&mut conn, owners).await;
    assert_eq!(stored, counted, "responses, {when}");
}

/// Questions and responses in every state there is, to `owners` from `senders`.
async fn random_items(ctx: &Ctx, rng: &mut StdRng, owners: &[Uuid], senders: &[Uuid], many: usize) {
    let db = &ctx.app.core.db;
    for _ in 0..many {
        let answered = rng.random_bool(0.7);
        let removed = rng.random_bool(0.2);
        sqlx::query(
            "INSERT INTO ask_questions (owner_id, sender_id, signed, text, folder, answer_audience, answered_at, delivered_at, removed_at, removed_by)
             VALUES ($1, $2, $3, 'x', $4, $5, CASE WHEN $6 THEN now() END, CASE WHEN $7 THEN now() END, CASE WHEN $8 THEN now() END, CASE WHEN $8 THEN 1 END)",
        )
        .bind(owners.choose(rng).unwrap())
        .bind(senders.choose(rng).unwrap())
        .bind(rng.random_bool(0.5))
        .bind(if answered { 2_i16 } else { 1 })
        .bind(if answered { rng.random_range(1..=3_i16) } else { 0 })
        .bind(answered)
        .bind(rng.random_bool(0.9))
        .bind(removed)
        .execute(db)
        .await
        .unwrap();
    }
    for owner in owners {
        for _ in 0..3 {
            let prompt: Uuid = sqlx::query_scalar(
                "INSERT INTO ask_prompts (owner_id, text, closes_at) VALUES ($1, 'x', now() + interval '1 day') RETURNING id",
            )
            .bind(owner)
            .fetch_one(db)
            .await
            .unwrap();
            for sender in senders {
                sqlx::query(
                    "INSERT INTO ask_prompt_responses (prompt_id, owner_id, sender_id, signed, text, held, published_at, delivered_at, removed_at, removed_by)
                     VALUES ($1, $2, $3, $4, 'x', $5, CASE WHEN $6 THEN now() END, CASE WHEN $7 THEN now() END, CASE WHEN $8 THEN now() END, CASE WHEN $8 THEN 1 END)",
                )
                .bind(prompt)
                .bind(owner)
                .bind(sender)
                .bind(rng.random_bool(0.6))
                .bind(rng.random_bool(0.2))
                .bind(rng.random_bool(0.7))
                .bind(rng.random_bool(0.9))
                .bind(rng.random_bool(0.2))
                .execute(db)
                .await
                .unwrap();
            }
        }
    }
}

async fn people(ctx: &Ctx, names: &[&str]) -> Vec<TestUser> {
    let mut users = Vec::new();
    for name in names {
        users.push(ctx.user(name).await);
    }
    users
}

fn ids(users: &[TestUser]) -> Vec<Uuid> {
    users.iter().map(|user| user.id).collect()
}

#[tokio::test]
async fn the_numbers_are_what_is_shown_whatever_happens() {
    let ctx = start().await;
    let owners = people(&ctx, &["Owner", "Other"]).await;
    let senders = people(&ctx, &["Ann", "Ben", "Cid", "Dot", "Eve"]).await;
    let own = ids(&owners);
    let mut rng = StdRng::seed_from_u64(2652);
    random_items(&ctx, &mut rng, &own, &ids(&senders), 300).await;
    assert_exact(&ctx, &own, "sent").await;

    let db = &ctx.app.core.db;
    for sql in [
        "UPDATE ask_questions SET answer_audience = 1 + (answer_audience % 3) WHERE owner_id = ANY($1) AND folder = 2 AND random() < 0.4",
        "UPDATE ask_questions SET folder = 1, answer_audience = 0, answered_at = NULL WHERE owner_id = ANY($1) AND random() < 0.2",
        "UPDATE ask_questions SET delivered_at = now(), like_count = like_count + 1 WHERE owner_id = ANY($1)",
        "UPDATE ask_questions SET removed_at = now(), removed_by = 1 WHERE owner_id = ANY($1) AND removed_at IS NULL AND random() < 0.2",
        "DELETE FROM ask_questions WHERE owner_id = ANY($1) AND random() < 0.2",
        "UPDATE ask_prompt_responses SET held = NOT held WHERE owner_id = ANY($1) AND random() < 0.3",
        "UPDATE ask_prompt_responses SET published_at = CASE WHEN published_at IS NULL THEN now() END WHERE owner_id = ANY($1) AND random() < 0.3",
        "UPDATE ask_prompt_responses SET delivered_at = now(), seen_at = now() WHERE owner_id = ANY($1)",
        "DELETE FROM ask_prompt_responses WHERE owner_id = ANY($1) AND random() < 0.1",
    ] {
        sqlx::query(sql).bind(&own).execute(db).await.unwrap();
        assert_exact(&ctx, &own, sql).await;
    }

    // Suspended, once and told twice, and back; told of it late, when it is over, and the other way round.
    let (ann, ben, cid) = (&senders[0], &senders[1], &senders[2]);
    let data = |user: &TestUser| serde_json::json!({ "user_id": user.id });
    ctx.suspend(ann).await;
    assert_exact(&ctx, &own, "suspended").await;
    ctx.announce("identity.user.banned", data(ann)).await;
    assert_exact(&ctx, &own, "told twice").await;
    ctx.suspend(ben).await;
    ctx.reinstate(ann).await;
    ctx.announce("identity.user.banned", data(ann)).await;
    assert_exact(&ctx, &own, "told late").await;
    // Whoever is erased while suspended leaves what they sent, without their name.
    ctx.announce("identity.user.deleted", data(ben)).await;
    assert_exact(&ctx, &own, "the sender is erased").await;
    // A block takes back what waits, under a name.
    ctx.social_block(cid, &owners[0]).await;
    ctx.deliver().await;
    assert_exact(&ctx, &own, "blocked").await;
    sqlx::query("DELETE FROM users WHERE id = $1").bind(own[1]).execute(db).await.unwrap();
    assert_exact(&ctx, &own, "the owner's row is gone").await;
}

#[tokio::test]
async fn a_box_and_a_prompt_show_the_stored_numbers() {
    let ctx = start().await;
    let (owner, friend) = (ctx.user("Owner").await, ctx.user("Friend").await);
    ctx.befriend(&owner, &friend).await;
    random_items(
        &ctx,
        &mut StdRng::seed_from_u64(7),
        &[owner.id],
        &ids(&people(&ctx, &["Ann", "Ben", "Cid"]).await),
        40,
    )
    .await;
    ctx.open_box(&owner, true).await;
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    let [_, counted] = answers(&mut conn, &[owner.id]).await;
    let of = |audiences: &[i16]| {
        counted.iter().filter(|(_, a, _)| audiences.contains(a)).map(|(.., n)| *n as i32).sum::<i32>()
    };
    for (viewer, expected) in [(None, of(&[1])), (Some(&friend), of(&[1, 2])), (Some(&owner), of(&[1, 2]))] {
        let request = GetBoxRequest { user: owner.handle.clone(), ..Default::default() };
        let got: GetBoxResponse = ctx.app.call(&format!("{BOX}/GetBox"), viewer, &request).await.unwrap();
        assert_eq!(got.r#box.answer_count, expected);
        assert!(expected > 0);
    }
    for (prompt, expected) in published(&mut conn, &[owner.id]).await[1].clone() {
        for viewer in [&owner, &friend] {
            let request = GetPromptRequest { prompt_id: prompt.to_string(), ..Default::default() };
            let got: GetPromptResponse = ctx.call(PROMPTS, "GetPrompt", viewer, &request).await.unwrap();
            assert_eq!(i64::from(got.prompt.published_count), expected);
        }
    }
}

/// Senders suspended and back at once, each with something on the same prompts and in the same boxes.
#[tokio::test]
async fn suspensions_at_once_do_not_wait_for_each_other_in_a_circle() {
    let ctx = start().await;
    let owners = people(&ctx, &["Owner", "Other", "Third"]).await;
    let senders = people(&ctx, &["Ann", "Ben", "Cid", "Dot"]).await;
    let own = ids(&owners);
    random_items(&ctx, &mut StdRng::seed_from_u64(3), &own, &ids(&senders), 100).await;
    for banned in [true, false, true] {
        for sender in &senders {
            ctx.app.identity.set_banned(sender.id, banned.then_some("harassment")).await.unwrap();
        }
        let events = ctx.new_events().await;
        futures::future::join_all(events.iter().map(|event| ctx.handle(std::slice::from_ref(event)))).await;
        assert_exact(&ctx, &own, "all at once").await;
    }
}

/// Migration 1806 over what was there before.
#[tokio::test]
async fn the_upgrade_counts_what_is_there() {
    let ctx = start().await;
    let owners = people(&ctx, &["Owner", "Other"]).await;
    let senders = people(&ctx, &["Ann", "Ben", "Cid"]).await;
    let own = ids(&owners);
    random_items(&ctx, &mut StdRng::seed_from_u64(1806), &own, &ids(&senders), 100).await;
    ctx.suspend(&senders[0]).await;
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    sqlx::raw_sql(
        "LOCK TABLE ask_questions, ask_prompt_responses IN ACCESS EXCLUSIVE MODE;
         DROP TRIGGER ask_questions_added ON ask_questions; DROP TRIGGER ask_questions_gone ON ask_questions;
         DROP TRIGGER ask_questions_changed ON ask_questions;
         DROP TRIGGER ask_prompt_responses_added ON ask_prompt_responses;
         DROP TRIGGER ask_prompt_responses_gone ON ask_prompt_responses;
         DROP TRIGGER ask_prompt_responses_changed ON ask_prompt_responses;
         DROP FUNCTION ask_questions_added_count(); DROP FUNCTION ask_questions_gone_count();
         DROP FUNCTION ask_questions_changed_count(); DROP FUNCTION ask_prompt_responses_added_count();
         DROP FUNCTION ask_prompt_responses_gone_count(); DROP FUNCTION ask_prompt_responses_changed_count();
         DROP FUNCTION ask_move_answers(uuid[], smallint[], int[]); DROP FUNCTION ask_move_published(uuid[], int[]);
         DROP FUNCTION ask_answer_counted(ask_questions); DROP FUNCTION ask_response_counted(ask_prompt_responses);
         DELETE FROM ask_answer_counts; UPDATE ask_prompts SET published_count = 0;
         UPDATE ask_questions SET sender_suspended = false; UPDATE ask_prompt_responses SET sender_suspended = false;",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/1806_ask_shown_counts_kept.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    let [stored, counted] = answers(&mut tx, &own).await;
    assert_eq!(stored, counted);
    assert!(!stored.is_empty());
    let [stored, counted] = published(&mut tx, &own).await;
    assert_eq!(stored, counted);
    assert!(stored.iter().any(|(_, published)| *published > 0));
}
