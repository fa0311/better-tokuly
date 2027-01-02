//! Content with many comments is taken down on a server whose takedowns keep many already: what is kept and comes back
//! is the same at every size, and nothing goes through what the others keep once per comment.
use crate::common;

use common::*;
use tokuly_proto::common::SubjectType;
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// What other takedowns keep: comments of 2,000 contents, 100 each.
const KEPT_ALREADY: i64 = 200_000;

async fn kept_already(ctx: &Ctx, owner: &TestUser) {
    sqlx::query(
        "WITH taken AS (
             INSERT INTO content_takedowns (action_id, subject_type, subject_id, owner_id)
             SELECT uuidv7(), 5, uuidv7(), $1 FROM generate_series(1, $2 / 100) RETURNING action_id, subject_id
         )
         INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
         SELECT t.action_id, 'engagement', 1, 'comments', jsonb_build_array(c.id)::text, false,
                to_jsonb(jsonb_populate_record(NULL::comments, jsonb_build_object(
                    'id', c.id, 'subject_type', 5, 'subject_id', t.subject_id, 'subject_owner_id', $1, 'author_id', $1,
                    'text', 'コメント', 'status', 1, 'attrs', '{}'::jsonb)))
         FROM taken t, LATERAL (SELECT uuidv7() AS id FROM generate_series(1, 100) WHERE t.action_id IS NOT NULL) c",
    )
    .bind(owner.id)
    .bind(KEPT_ALREADY)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
}

/// Comments on `video`: threads of three, where the second answers the first and the third the second. Returns the
/// replies of two of the threads.
async fn comments(ctx: &Ctx, video: &FakeSubject, author: &TestUser, count: i64) -> [[Uuid; 2]; 2] {
    let replies: Vec<Uuid> = sqlx::query_scalar(
        "WITH new AS MATERIALIZED (SELECT n, uuidv7() AS id FROM generate_series(0, $4 - 1) n),
         made AS (
             INSERT INTO comments (id, subject_type, subject_id, subject_owner_id, author_id, text, parent_id, reply_to_id,
                                   reply_count)
             SELECT c.id, 5, $1, $2, $3, 'コメント', top.id, answered.id,
                    CASE WHEN c.n % 3 = 0 THEN LEAST(2, $4 - 1 - c.n) ELSE 0 END
             FROM new c
             LEFT JOIN new top ON c.n % 3 > 0 AND top.n = c.n - c.n % 3
             LEFT JOIN new answered ON c.n % 3 > 0 AND answered.n = c.n - 1
         )
         SELECT id FROM new WHERE n IN (1, 2, 4, 5) ORDER BY n",
    )
    .bind(video.id)
    .bind(video.owner_id)
    .bind(author.id)
    .bind(count)
    .fetch_all(&ctx.app.core.db)
    .await
    .unwrap();
    [[replies[0], replies[1]], [replies[2], replies[3]]]
}

/// How many comments there are on `video`, and all they hold.
async fn all_of(ctx: &Ctx, video: &FakeSubject) -> (i64, Option<String>) {
    sqlx::query_as(
        "SELECT count(*), md5(string_agg((to_jsonb(c) - 'updated_at')::text, ',' ORDER BY id))
         FROM comments c WHERE subject_id = $1",
    )
    .bind(video.id)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

/// What the takedown keeps of a comment's reference: on its copy, or beside the copies for one that it does not have.
async fn reference(ctx: &Ctx, action_id: Uuid, comment: Uuid, is_link: bool) -> Option<Uuid> {
    sqlx::query_scalar(
        "SELECT (data ->> 'reply_to_id')::uuid FROM content_takedown_rows
         WHERE action_id = $1 AND table_name = 'comments' AND is_link = $3 AND data ->> 'id' = $2::text",
    )
    .bind(action_id)
    .bind(comment)
    .bind(is_link)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap()
}

#[tokio::test]
async fn many_comments_go_and_come_back_beside_many_takedowns() {
    let ctx = start().await;
    ctx.app.core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_VIDEO);
    let (owner, author) = (ctx.app.user("owner").await, ctx.app.user("author").await);
    kept_already(&ctx, &owner).await;
    for count in [5_000, 20_000, 100_000] {
        let video = ctx.video(&owner, "動画");
        let [[answered, answers], [stays, answering]] = comments(&ctx, &video, &author, count).await;
        let before = all_of(&ctx, &video).await;
        assert_eq!(before.0, count);
        // By themselves, earlier: a reply that another one answers, and one that answers another.
        let mut apart = Vec::new();
        for reply in [answered, answering] {
            let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_COMMENT, &reply.to_string()).await;
            ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
            apart.push(takedown);
        }

        let action_id = Uuid::now_v7();
        let mut tx = ctx.app.core.db.begin().await.unwrap();
        let subject = (SubjectType::SUBJECT_TYPE_VIDEO as i32, video.id);
        tokuly_core::takedown::keep(&ctx.app.core.takedowns, &mut tx, action_id, subject, None).await.unwrap();
        let read: i64 = sqlx::query_scalar(
            "SELECT seq_tup_read + idx_tup_fetch FROM pg_stat_xact_user_tables WHERE relname = 'content_takedown_rows'",
        )
        .fetch_one(&mut *tx)
        .await
        .unwrap();
        tx.commit().await.unwrap();
        // What the others keep is gone through a few times at most, whatever the planner knows; not once per comment.
        assert!(read < 20 * (count + KEPT_ALREADY), "{count}: read {read} kept rows");

        // Each side of a reference has it.
        assert_eq!(reference(&ctx, action_id, answers, false).await, Some(answered), "{count}");
        assert_eq!(reference(&ctx, action_id, answering, true).await, Some(stays), "{count}");

        let event = |with: serde_json::Value| {
            let mut data = serde_json::json!({ "subject_type": subject.0, "subject_id": subject.1, "part": false });
            data.as_object_mut().unwrap().extend(with.as_object().unwrap().clone());
            data
        };
        let removed = event(serde_json::json!({ "reason": "spam", "moderator_id": null }));
        ctx.deliver("admin.content.removed", None, removed).await;
        assert_eq!(all_of(&ctx, &video).await.0, 0, "{count}");

        let mut tx = ctx.app.core.db.begin().await.unwrap();
        tokuly_core::takedown::reverse(&ctx.app.core.takedowns, &mut tx, action_id).await.unwrap();
        tx.commit().await.unwrap();
        ctx.deliver("admin.content.restored", None, event(serde_json::json!({ "action_id": action_id }))).await;
        assert_eq!(all_of(&ctx, &video).await.0, count - 2, "{count}");
        for takedown in &apart {
            ctx.app.reverse_takedown(takedown).await;
            ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
        }
        assert_eq!(all_of(&ctx, &video).await, before, "{count}");
    }
}
