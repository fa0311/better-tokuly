//! The janitor, when one upload fails. A module of its own: it looks at every upload of the database, and here it
//! fails.
use crate::support;

use support::*;
use tokuly_proto::media::AssetPurpose;
use uuid::Uuid;

/// The upload that comes first cannot be deleted: the one after it is, the steps that follow run all the same, and
/// the job fails, which is what gets it seen.
#[tokio::test]
async fn an_upload_that_fails_keeps_no_other_from_its_turn() {
    let h = start().await;
    let (alice, core) = (h.app.user("alice").await, &h.app.core);
    let mut uploads = Vec::new();
    for name in ["a.png", "b.png"] {
        let purpose = AssetPurpose::ASSET_PURPOSE_AVATAR;
        let upload = h.create_upload(&alice, purpose, name, "image/png", &png(32, 32)).await;
        uploads.push(upload.asset_id.parse::<Uuid>().unwrap());
    }
    assert!(uploads[0] < uploads[1], "the sweep goes by ID");
    sqlx::query("UPDATE media_assets SET created_at = now() - interval '2 days'").execute(&core.db).await.unwrap();
    sqlx::query("INSERT INTO media_transcode_turns (owner_id, last_turn_at) VALUES ($1, now() - interval '2 days')")
        .bind(alice.id)
        .execute(&core.db)
        .await
        .unwrap();
    h.app.refuse_changes("media_assets", "id", uploads[0]).await;

    h.media.sweep().await.unwrap_err();
    let left: Vec<Uuid> =
        sqlx::query_scalar("SELECT id FROM media_assets WHERE deleted_at IS NULL").fetch_all(&core.db).await.unwrap();
    assert_eq!(left, [uploads[0]]);
    let turns: i64 =
        sqlx::query_scalar("SELECT count(*) FROM media_transcode_turns").fetch_one(&core.db).await.unwrap();
    assert_eq!(turns, 0, "a later step");
}
