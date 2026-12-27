//! The files of an upload that cannot be moved. A module of its own: whatever else looks at every upload of the database
//! would fail at this one.
use tokuly_core::time::now;
use tokuly_media::assets::{self, Settled, Shown};
use tokuly_proto::media::AssetPurpose;

use crate::support::*;

/// A move that fails is said, and keeps no other file from its turn.
#[tokio::test]
async fn a_move_that_fails_is_not_taken_for_one_that_is_done() {
    let h = start().await;
    let core = &h.app.core;
    let owner = h.app.user("owner").await;
    let mut uploads = Vec::new();
    for name in ["a.png", "b.png"] {
        let purpose = AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE;
        let photo = h.upload_and_process(&owner, purpose, name, "image/png", png(640, 480)).await;
        let id = asset_id(&photo);
        let end = Some(now() + chrono::Duration::hours(1));
        assets::attach_until(&core.db, id, &format!("chat:message:{id}"), Shown::CHOSEN, end).await.unwrap();
        settle_files(core, id).await;
        // Something else shows it for good: its files are to come back.
        assets::attach(&core.db, id, &format!("notes:note:{id}"), Shown::CHOSEN).await.unwrap();
        uploads.push(photo);
    }
    let ids = [asset_id(&uploads[0]), asset_id(&uploads[1])];
    h.app.refuse_changes("media_assets", "id", ids[0]).await;

    assert_eq!(assets::settle_files(core, &ids).await, Settled::Failed);
    assert_eq!(assets::settle_files(core, &ids[..1]).await, Settled::Failed, "nor is it done the second time");
    settle_files(core, ids[1]).await;
    assert!(h.media_object(&uploads[1].image.url).await.is_some(), "the one after it");
    assert_eq!(assets::settle_files(core, &[]).await, Settled::InPlace);
}
