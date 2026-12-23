//! Cases that screening opens by itself: what `media.asset.flagged` makes of
//! the queue, and what a decision tells media and the owner.
use chrono::Utc;
use serde_json::json;
use tokuly_admin::events::ContentReleased;
use tokuly_core::events::Event;
use tokuly_proto::{admin::*, common::SubjectType};
use uuid::Uuid;

use crate::common::*;

fn flagged(asset: Uuid, owner: Uuid, matched: bool, held: bool, scores: (Option<f32>, Option<f32>)) -> Event {
    Event {
        id: Uuid::now_v7(),
        topic: "media.asset.flagged".into(),
        actor_id: None,
        occurred_at: Utc::now(),
        data: json!({
            "asset_id": asset, "owner_id": owner, "kind": 1, "matched": matched, "held": held,
            "model": "told@1", "sexual": scores.0, "violence": scores.1,
        }),
    }
}

async fn released(app: &tokuly_testkit::TestApp, asset: Uuid) -> usize {
    let events = app.events("admin.content.released").await;
    events.iter().filter(|e| e.data::<ContentReleased>().unwrap().subject_id == asset).count()
}

const DISMISS: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_DISMISS;
const REMOVE: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT;
const WARN: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_WARN;

#[tokio::test]
async fn a_held_upload_is_a_case_without_a_report_and_a_dismissal_releases_it() {
    let (app, admin) = start().await;
    let (moderator, owner) = (app.user_with_roles("mod", &["moderator"]).await, app.user("owner").await);
    let asset = Uuid::now_v7();
    let event = flagged(asset, owner.id, false, true, (Some(0.2), Some(0.97)));
    admin.handle_event(event.clone()).await.unwrap();
    admin.handle_event(event.clone()).await.unwrap();

    let cases = case_of_owner(&app, &moderator, owner.id).await;
    assert_eq!(cases.len(), 1);
    let case = &cases[0];
    assert!(case.automatic && !case.urgent && case.report_count == 0);
    assert_eq!(case.subject.r#type, SubjectType::SUBJECT_TYPE_UPLOAD);
    assert_eq!(case.subject.id, asset.to_string());
    assert_eq!(case.categories, [ReportCategory::REPORT_CATEGORY_VIOLENCE]);

    // The owner hears that it is being looked at: not what was found, nor how sure anyone is.
    let told = notifications_for(&app, owner.id).await;
    assert_eq!(told.iter().map(|n| n.kind.as_str()).collect::<Vec<_>>(), ["system.content_held"], "told once");
    let words = serde_json::to_string(&told[0]).unwrap();
    for never in ["0.97", "VIOLENCE", "violence", "暴力", "told@1", "hash", "ハッシュ", "score"] {
        assert!(!words.contains(never), "{never} in {words}");
    }

    resolve(&app, &moderator, resolution(case, DISMISS, "")).await.unwrap();
    assert_eq!(released(&app, asset).await, 1);
    let told = notifications_for(&app, owner.id).await;
    assert_eq!(told.last().unwrap().kind, "system.content_released");
    // The same event once more, long after: no second case.
    admin.handle_event(event).await.unwrap();
    assert!(case_of_owner(&app, &moderator, owner.id).await.is_empty());
}

/// Chosen people still see it: its owner is told that, not that it is hidden,
/// and hears when it can be shown to everyone.
#[tokio::test]
async fn an_upload_that_was_only_refused_to_everyone_says_so_to_its_owner() {
    let (app, admin) = start().await;
    let (moderator, owner) = (app.user_with_roles("mod", &["moderator"]).await, app.user("owner").await);
    let asset = Uuid::now_v7();
    let mut event = flagged(asset, owner.id, false, false, (Some(0.97), Some(0.2)));
    event.data["refused"] = json!(true);
    admin.handle_event(event.clone()).await.unwrap();
    admin.handle_event(event).await.unwrap();
    let told = notifications_for(&app, owner.id).await;
    assert_eq!(told.iter().map(|n| n.kind.as_str()).collect::<Vec<_>>(), ["system.content_held"], "told once");
    let words = serde_json::to_string(&told[0]).unwrap();
    assert!(words.contains("The people who can see it now still can"), "{words}");

    let case = case_of_owner(&app, &moderator, owner.id).await.remove(0);
    resolve(&app, &moderator, resolution(&case, DISMISS, "")).await.unwrap();
    assert_eq!(released(&app, asset).await, 1);
    let told = notifications_for(&app, owner.id).await;
    assert_eq!((told.len(), told[1].kind.as_str()), (2, "system.content_released"));
}

#[tokio::test]
async fn removing_it_is_the_ordinary_takedown_and_a_warning_alone_releases_it() {
    let (app, admin) = start().await;
    let (moderator, owner) = (app.user_with_roles("mod", &["moderator"]).await, app.user("owner").await);
    let (bad, borderline) = (Uuid::now_v7(), Uuid::now_v7());
    admin.handle_event(flagged(bad, owner.id, false, true, (Some(0.99), Some(0.0)))).await.unwrap();
    let case = case_of_owner(&app, &moderator, owner.id).await.remove(0);
    assert_eq!(case.categories, [ReportCategory::REPORT_CATEGORY_SEXUAL]);
    resolve(&app, &moderator, resolution(&case, REMOVE, "規約違反")).await.unwrap();
    assert_eq!(removals(&app, &moderator, &bad.to_string()).await.len(), 1);
    assert_eq!(released(&app, bad).await, 0);
    let told: Vec<String> = notifications_for(&app, owner.id).await.into_iter().map(|n| n.kind).collect();
    assert_eq!(told, ["system.content_held", "system.content_removed"]);

    // Not held: the owner is told nothing by the case itself.
    let quiet = app.user("quiet").await;
    admin.handle_event(flagged(borderline, quiet.id, false, false, (Some(0.85), Some(0.0)))).await.unwrap();
    assert!(notifications_for(&app, quiet.id).await.is_empty());
    let case = case_of_owner(&app, &moderator, quiet.id).await.remove(0);
    resolve(&app, &moderator, resolution(&case, WARN, "気をつけてください")).await.unwrap();
    assert_eq!(released(&app, borderline).await, 1);
    let told: Vec<String> = notifications_for(&app, quiet.id).await.into_iter().map(|n| n.kind).collect();
    assert_eq!(told, ["system.warning"]);
}

#[tokio::test]
async fn a_known_hash_goes_before_everything_else_in_every_order() {
    let (app, admin) = start().await;
    let (moderator, owner) = (app.user_with_roles("mod", &["moderator"]).await, app.user("owner").await);
    let reporter = app.user("reporter").await;
    let earlier = open_case(&app, &admin, &moderator, &reporter, &owner).await;
    let matched = Uuid::now_v7();
    admin.handle_event(flagged(matched, owner.id, true, true, (None, None))).await.unwrap();
    let later = open_case(&app, &admin, &moderator, &reporter, &owner).await;

    for (sort, then) in [
        (CaseSort::CASE_SORT_UNSPECIFIED, [&later.id, &earlier.id]),
        (CaseSort::CASE_SORT_OLDEST, [&earlier.id, &later.id]),
        (CaseSort::CASE_SORT_MOST_REPORTED, [&later.id, &earlier.id]),
    ] {
        // One at a time, so every cursor crosses from the urgent case to the others.
        let (mut found, mut cursor) = (Vec::new(), String::new());
        loop {
            let page = tokuly_proto::common::PageRequest { limit: 1, cursor, ..Default::default() };
            let request = ListCasesRequest {
                owner_id: owner.id.to_string(),
                sort: sort.into(),
                page: page.into(),
                ..Default::default()
            };
            let response: ListCasesResponse =
                app.call(&format!("{MODERATION}/ListCases"), Some(&moderator), &request).await.unwrap();
            found.extend(response.cases);
            cursor = response.page.next_cursor.clone();
            if cursor.is_empty() {
                break;
            }
        }
        assert!(found[0].urgent && found[0].subject.id == matched.to_string(), "{sort:?}");
        assert_eq!(found[0].categories, [ReportCategory::REPORT_CATEGORY_ILLEGAL]);
        assert_eq!(found[1..].iter().map(|c| &c.id).collect::<Vec<_>>(), then, "{sort:?}");
    }
    // The owner hears the same as about any other upload.
    let told = notifications_for(&app, owner.id).await;
    let other = app.user("other").await;
    admin.handle_event(flagged(Uuid::now_v7(), other.id, false, true, (Some(0.99), None))).await.unwrap();
    let same = notifications_for(&app, other.id).await;
    assert_eq!((&told[0].title.ja, &told[0].body.ja), (&same[0].title.ja, &same[0].body.ja));
}

#[tokio::test]
async fn a_known_picture_is_removed_with_any_decision_but_a_dismissal() {
    let (app, admin) = start().await;
    let (moderator, owner) = (app.user_with_roles("mod", &["moderator"]).await, app.user("owner").await);
    let matched = Uuid::now_v7();
    admin.handle_event(flagged(matched, owner.id, true, true, (None, None))).await.unwrap();
    let case = case_of_owner(&app, &moderator, owner.id).await.remove(0);
    let warning = resolution(&case, WARN, "規約違反");
    assert_eq!(resolve(&app, &moderator, warning.clone()).await.unwrap_err().reason, "REMOVAL_REQUIRED");
    assert_eq!(released(&app, matched).await, 0);
    resolve(&app, &moderator, ResolveCaseRequest { remove_content: true, ..warning }).await.unwrap();
    assert_eq!(removals(&app, &moderator, &matched.to_string()).await.len(), 1);
    assert_eq!(released(&app, matched).await, 0);
}
