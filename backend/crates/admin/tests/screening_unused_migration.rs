//! Migrations 0403 and 1606: cases that screening opened about uploads nobody
//! had shown to everyone are closed, and the uploads go back to their owners. A
//! test binary of its own: the migrations go over the whole database.
#[path = "admin/common/mod.rs"]
mod common;

use common::*;
use tokuly_proto::{admin::*, common::SubjectType};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

/// The question the pull request (#2235) gives an operator who wants to know
/// how many uploads 0403 gives back.
const COUNT: &str = "
    SELECT count(*)
    FROM media_assets a JOIN media_screenings s ON s.asset_id = a.id
    WHERE a.status = 2 AND a.held_at IS NOT NULL AND a.deleted_at IS NULL
      AND s.case_opened_at IS NOT NULL AND s.decided_at IS NULL AND NOT s.matched
      AND EXISTS (SELECT 1 FROM media_asset_holders h WHERE h.asset_id = a.id AND h.holder = 'media:review')
      AND NOT EXISTS (SELECT 1 FROM media_asset_holders h
                      WHERE h.asset_id = a.id AND h.holder <> 'media:review' AND h.holder NOT LIKE 'admin:case:%')";

/// An upload as screening left it, and its case.
#[derive(Clone, Copy)]
struct Upload {
    /// READY: it was there for others before it was withheld.
    ready: bool,
    matched: bool,
    /// What shows it, and whether to everyone.
    holder: Option<bool>,
    decided: bool,
}

const UNUSED: Upload = Upload { ready: false, matched: false, holder: None, decided: false };

async fn withheld(app: &TestApp, owner: &TestUser, upload: Upload) -> (Uuid, Uuid) {
    let (asset, case) = (Uuid::now_v7(), Uuid::now_v7());
    let db = &app.core.db;
    sqlx::query(
        "INSERT INTO media_assets (id, owner_id, purpose, kind, status, original_key, content_type, size_bytes,
                                   processed_at, held_at, objects_held, holder_count)
         VALUES ($1, $2, 4, 1, $3, $4, 'image/png', 1, now(), now(), true, $5)",
    )
    .bind(asset)
    .bind(owner.id)
    .bind(if upload.ready { 3 } else { 2 })
    .bind(asset.to_string())
    .bind(2 + i32::from(upload.holder.is_some()))
    .execute(db)
    .await
    .unwrap();
    sqlx::query(
        "INSERT INTO media_screenings (asset_id, model, sexual, matched, verdict, case_opened_at, decided_at)
         VALUES ($1, 'told@1', 0.99, $2, 2, now(), CASE WHEN $3 THEN now() END)",
    )
    .bind(asset)
    .bind(upload.matched)
    .bind(upload.decided)
    .execute(db)
    .await
    .unwrap();
    let mut holders = vec![("media:review".to_owned(), false), (format!("admin:case:{case}"), false)];
    holders.extend(upload.holder.map(|open| (format!("notes:note:{asset}"), open)));
    for (holder, open) in holders {
        sqlx::query("INSERT INTO media_asset_holders (asset_id, holder, open) VALUES ($1, $2, $3)")
            .bind(asset)
            .bind(holder)
            .bind(open)
            .execute(db)
            .await
            .unwrap();
    }
    sqlx::query(
        "INSERT INTO moderation_cases (id, subject_type, subject_id, subject_owner_id, categories, automatic, upload_held, evidence_held)
         VALUES ($1, $2, $3, $4, ARRAY['SEXUAL'], true, true, true)",
    )
    .bind(case)
    .bind(SubjectType::SUBJECT_TYPE_UPLOAD as i32)
    .bind(asset)
    .bind(owner.id)
    .execute(db)
    .await
    .unwrap();
    (asset, case)
}

#[tokio::test]
async fn cases_about_uploads_nobody_showed_are_closed_and_the_uploads_given_back() {
    let (app, _admin) = start().await;
    let db = &app.core.db;
    let (owner, other) = (app.user("owner").await, app.user("other").await);
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let (asset, case) = withheld(&app, &owner, UNUSED).await;
    let mut kept = Vec::new();
    for upload in [
        Upload { matched: true, ..UNUSED },
        Upload { holder: Some(true), ..UNUSED },
        // Public once, and narrowed since; or posted, and the post is gone.
        Upload { holder: Some(false), ..UNUSED },
        Upload { ready: true, ..UNUSED },
        Upload { decided: true, ..UNUSED },
    ] {
        kept.push(withheld(&app, &other, upload).await);
    }
    // Deleted meanwhile: there is nothing to give back.
    let (deleted, of_deleted) = withheld(&app, &other, UNUSED).await;
    sqlx::query("UPDATE media_assets SET deleted_at = now() WHERE id = $1").bind(deleted).execute(db).await.unwrap();
    // One that nothing withheld: scored below the hold threshold, shown to everyone, a case.
    let (shown, of_shown) = withheld(&app, &other, Upload { ready: true, holder: Some(true), ..UNUSED }).await;
    sqlx::query("UPDATE media_assets SET held_at = NULL, objects_held = false WHERE id = $1")
        .bind(shown)
        .execute(db)
        .await
        .unwrap();
    sqlx::query("UPDATE media_screenings SET verdict = 1 WHERE asset_id = $1").bind(shown).execute(db).await.unwrap();
    // A case that was asked for and is not opened yet.
    let (waiting, not_opened) = withheld(&app, &owner, UNUSED).await;
    sqlx::query("DELETE FROM moderation_cases WHERE id = $1").bind(not_opened).execute(db).await.unwrap();
    sqlx::query(
        "INSERT INTO outbox (topic, key, data) VALUES ('media.asset.flagged', $1, jsonb_build_object('asset_id', $1))",
    )
    .bind(waiting)
    .execute(db)
    .await
    .unwrap();

    let count = async || sqlx::query_scalar::<_, i64>(COUNT).fetch_one(db).await.unwrap();
    assert_eq!(count().await, 2);
    let rows: i64 = sqlx::query_scalar("SELECT count(*) FROM media_assets").fetch_one(db).await.unwrap();
    // Twice: the second time there is nothing left to do.
    for migration in [
        include_str!("../../../migrations/0403_media_screening_attached.sql"),
        include_str!("../../../migrations/1606_admin_screening_unused.sql"),
    ]
    .repeat(2)
    {
        let mut tx = db.begin().await.unwrap();
        sqlx::raw_sql(migration).execute(&mut *tx).await.unwrap();
        tx.commit().await.unwrap();
    }
    assert_eq!(count().await, 0);
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM media_assets").fetch_one(db).await.unwrap();
    assert_eq!(left, rows, "no upload is deleted");
    let audited: i64 = sqlx::query_scalar("SELECT count(*) FROM admin_audit_log WHERE reason = 'opened by mistake'")
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!(audited, 1);

    let state = async |asset: Uuid| -> (bool, i32, bool, Option<f32>) {
        sqlx::query_as(
            "SELECT a.held_at IS NOT NULL, a.holder_count, s.case_opened_at IS NOT NULL, s.sexual
             FROM media_assets a JOIN media_screenings s ON s.asset_id = a.id WHERE a.id = $1 AND a.deleted_at IS NULL",
        )
        .bind(asset)
        .fetch_one(db)
        .await
        .unwrap()
    };
    let status = async |case: Uuid| -> (String, String, bool) {
        sqlx::query_as("SELECT status, resolution_reason, evidence_held FROM moderation_cases WHERE id = $1")
            .bind(case)
            .fetch_one(db)
            .await
            .unwrap()
    };
    // Given back, with nothing left that a moderator could look through; the score still stands.
    for given_back in [asset, waiting] {
        assert_eq!(state(given_back).await, (false, 0, false, Some(0.99)));
        let holders: i64 = sqlx::query_scalar("SELECT count(*) FROM media_asset_holders WHERE asset_id = $1")
            .bind(given_back)
            .fetch_one(db)
            .await
            .unwrap();
        assert_eq!(holders, 0);
    }
    assert_eq!(status(case).await, ("resolved".to_owned(), "opened by mistake".to_owned(), false));
    let asked: i64 = sqlx::query_scalar("SELECT count(*) FROM outbox WHERE topic = 'media.asset.flagged'")
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!(asked, 0);
    for (asset, case) in kept {
        assert!(state(asset).await.0, "withheld as before");
        assert_eq!(status(case).await.0, "open");
    }

    for case in [of_deleted, of_shown] {
        assert_eq!(status(case).await.0, "open");
    }
    assert_eq!(state(shown).await, (false, 3, true, Some(0.99)), "shown as before, and still a case");

    // The case still opens, without the upload; its owner hears of it, once.
    let get = GetCaseRequest { case_id: case.to_string(), ..Default::default() };
    let opened: GetCaseResponse = app.call(&format!("{MODERATION}/GetCase"), Some(&moderator), &get).await.unwrap();
    assert!(opened.uploads.is_empty());
    assert_eq!(opened.moderation_case.resolution, ModerationActionKind::MODERATION_ACTION_KIND_DISMISS);
    let told = notifications_for(&app, owner.id).await;
    assert_eq!(told.iter().map(|n| n.kind.as_str()).collect::<Vec<_>>(), ["system.content_released"]);
    assert!(notifications_for(&app, other.id).await.is_empty());
}
