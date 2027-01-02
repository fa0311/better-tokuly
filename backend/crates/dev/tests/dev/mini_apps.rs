//! Mini apps: the owner's manifest, staff review and what people grant.
use tokuly_core::jobs::Kind;
use tokuly_dev::mini_app_consents::{ClearMiniApp, ClearMiniAppJob};
use tokuly_proto::dev::*;
use tokuly_testkit::{RpcError, TestUser};
use uuid::Uuid;

use crate::common::*;

pub(crate) const MINI_APP_SERVICE: &str = "tokuly.dev.v1.MiniAppService";
const REVIEW_SERVICE: &str = "tokuly.dev.v1.MiniAppReviewService";
pub(crate) const LAUNCH_URL: &str = "https://warikan.example/app";

pub(crate) async fn call<Req, Res>(ctx: &Ctx, method: &str, caller: &TestUser, request: &Req) -> Result<Res, RpcError>
where
    Req: serde::Serialize,
    Res: serde::de::DeserializeOwned,
{
    let service = if matches!(method, "ListMiniAppReviews" | "ReviewMiniApp" | "MarkMiniApp" | "TakeDownMiniApp") {
        REVIEW_SERVICE
    } else {
        MINI_APP_SERVICE
    };
    ctx.app.call(&format!("{service}/{method}"), Some(caller), request).await
}

pub(crate) fn manifest(app_id: &str, launch_url: &str, scopes: &[&str]) -> SetMiniAppManifestRequest {
    SetMiniAppManifestRequest {
        app_id: app_id.into(),
        name: "割り勘".into(),
        launch_url: launch_url.into(),
        scopes: scopes.iter().map(|s| s.to_string()).collect(),
        ..Default::default()
    }
}

pub(crate) async fn set(ctx: &Ctx, owner: &TestUser, request: &SetMiniAppManifestRequest) -> MiniAppReview {
    let set: SetMiniAppManifestResponse =
        call(ctx, "SetMiniAppManifest", owner, request).await.expect("manifest is set");
    set.review.into_option().expect("review")
}

pub(crate) async fn submit(ctx: &Ctx, owner: &TestUser, app_id: &str) -> Result<MiniAppReview, RpcError> {
    let request = SubmitMiniAppRequest { app_id: app_id.into(), ..Default::default() };
    call::<_, SubmitMiniAppResponse>(ctx, "SubmitMiniApp", owner, &request)
        .await
        .map(|submitted| submitted.review.into_option().expect("review"))
}

pub(crate) async fn review(
    ctx: &Ctx,
    moderator: &TestUser,
    app_id: &str,
    revision: i32,
    approve: bool,
    note: &str,
) -> Result<MiniAppReview, RpcError> {
    let request =
        ReviewMiniAppRequest { app_id: app_id.into(), revision, approve, note: note.into(), ..Default::default() };
    call::<_, ReviewMiniAppResponse>(ctx, "ReviewMiniApp", moderator, &request)
        .await
        .map(|reviewed| reviewed.review.into_option().expect("review"))
}

pub(crate) async fn open(ctx: &Ctx, person: &TestUser, app_id: &str) -> Result<GetMiniAppResponse, RpcError> {
    call(ctx, "GetMiniApp", person, &GetMiniAppRequest { app_id: app_id.into(), ..Default::default() }).await
}

pub(crate) async fn grant(
    ctx: &Ctx,
    person: &TestUser,
    app_id: &str,
    scopes: &[&str],
) -> Result<GrantMiniAppResponse, RpcError> {
    let request = GrantMiniAppRequest {
        app_id: app_id.into(),
        scopes: scopes.iter().map(|s| s.to_string()).collect(),
        ..Default::default()
    };
    call(ctx, "GrantMiniApp", person, &request).await
}

/// An application of `owner` with an approved mini app asking for `scopes`.
async fn approved(ctx: &Ctx, owner: &TestUser, moderator: &TestUser, scopes: &[&str]) -> String {
    let app = create_app(ctx, owner, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    let draft = set(ctx, owner, &manifest(&app.id, LAUNCH_URL, scopes)).await;
    submit(ctx, owner, &app.id).await.expect("submitted");
    review(ctx, moderator, &app.id, draft.revision, true, "").await.expect("approved");
    app.id
}

#[tokio::test]
async fn people_open_only_the_approved_copy() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    let icon = ctx.images.upload(dana.id);
    let draft = set(
        &ctx,
        &dana,
        &SetMiniAppManifestRequest {
            icon_asset_id: Some(icon.to_string()),
            ..manifest(&app.id, LAUNCH_URL, &["friends", "profile"])
        },
    )
    .await;
    assert_eq!(draft.state.as_known(), Some(MiniAppReviewState::MINI_APP_REVIEW_STATE_DRAFT));
    assert_eq!(draft.draft.as_option().unwrap().scopes, ["profile", "friends"], "catalogue order");
    assert!(draft.live.as_option().is_none());
    assert_eq!(
        open(&ctx, &eve, &app.id).await.unwrap_err().reason,
        "MINI_APP_NOT_FOUND",
        "a draft is nobody's to open"
    );

    let waiting = submit(&ctx, &dana, &app.id).await.unwrap();
    assert_eq!(waiting.state.as_known(), Some(MiniAppReviewState::MINI_APP_REVIEW_STATE_IN_REVIEW));
    // Submitting again while it waits changes nothing.
    assert_eq!(submit(&ctx, &dana, &app.id).await.unwrap().submitted_at, waiting.submitted_at);
    assert_eq!(open(&ctx, &eve, &app.id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND", "nor is one in review");
    let queue: ListMiniAppReviewsResponse =
        call(&ctx, "ListMiniAppReviews", &mod_, &ListMiniAppReviewsRequest::default()).await.unwrap();
    let queued = queue.reviews.iter().find(|r| r.app_id == app.id).expect("in the queue");
    assert_eq!(queued.app.as_option().unwrap().owner.as_option().unwrap().handle, dana.handle);

    let decided = review(&ctx, &mod_, &app.id, queued.revision, true, "").await.unwrap();
    assert_eq!(decided.state.as_known(), Some(MiniAppReviewState::MINI_APP_REVIEW_STATE_APPROVED));
    assert_eq!(ctx.notifications(dana.id, "dev.mini_app_reviewed").await.len(), 1);
    let opened = open(&ctx, &eve, &app.id).await.unwrap();
    let mini_app = opened.mini_app.as_option().unwrap();
    assert_eq!(
        (mini_app.name.as_str(), mini_app.launch_url.as_str(), mini_app.origin.as_str()),
        ("割り勘", LAUNCH_URL, "https://warikan.example")
    );
    assert_eq!(mini_app.scopes.iter().map(|s| s.scope.as_str()).collect::<Vec<_>>(), ["profile", "friends"]);
    assert_eq!(mini_app.developer.as_option().unwrap().id, dana.id.to_string());
    assert!(opened.granted_scopes.is_empty());
    assert_eq!(ctx.images.held_by(&format!("dev:mini-app-live-icon:{}", app.id)), Some(icon));

    // An edit is a new draft; people keep the approved copy until it is approved too.
    let other_icon = ctx.images.upload(dana.id);
    let edit = SetMiniAppManifestRequest {
        icon_asset_id: Some(other_icon.to_string()),
        ..manifest(&app.id, "https://elsewhere.example/", &["profile"])
    };
    let edited = set(&ctx, &dana, &edit).await;
    assert_eq!(
        (edited.state.as_known(), edited.revision),
        (Some(MiniAppReviewState::MINI_APP_REVIEW_STATE_DRAFT), decided.revision + 1)
    );
    assert_eq!(edited.live.as_option().unwrap().launch_url, LAUNCH_URL);
    assert_eq!(open(&ctx, &eve, &app.id).await.unwrap().mini_app.as_option().unwrap().launch_url, LAUNCH_URL);
    assert_eq!(ctx.images.held_by(&format!("dev:mini-app-live-icon:{}", app.id)), Some(icon), "the live icon stays");
    assert_eq!(ctx.images.held_by(&format!("dev:mini-app-icon:{}", app.id)), Some(other_icon));

    // Moderation takes the application down: the mini app is gone with it.
    ctx.dev.disable_app(Uuid::parse_str(&app.id).unwrap(), "spam").await.unwrap();
    assert_eq!(open(&ctx, &eve, &app.id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    let request = DeleteMiniAppRequest { app_id: app.id.clone(), ..Default::default() };
    let kept = call::<_, DeleteMiniAppResponse>(&ctx, "DeleteMiniApp", &dana, &request).await.unwrap_err();
    assert_eq!(kept.reason, "APP_DISABLED", "what moderation took down stays on record");
}

#[tokio::test]
async fn manifests_are_validated() {
    let ctx = start().await;
    let (dana, eve) = (ctx.app.user("dana").await, ctx.app.user("eve").await);
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    for (request, reason) in [
        (SetMiniAppManifestRequest { name: " ".into(), ..manifest(&app.id, LAUNCH_URL, &[]) }, "MINI_APP_NAME_INVALID"),
        (
            SetMiniAppManifestRequest { name: "あ".repeat(31), ..manifest(&app.id, LAUNCH_URL, &[]) },
            "MINI_APP_NAME_INVALID",
        ),
        (manifest(&app.id, "http://warikan.example/", &[]), "LAUNCH_URL_INVALID"),
        (manifest(&app.id, "http://127.0.0.1:5180/", &[]), "LAUNCH_URL_INVALID"),
        (manifest(&app.id, "https://warikan.example/#x", &[]), "LAUNCH_URL_INVALID"),
        (manifest(&app.id, LAUNCH_URL, &["location"]), "SCOPE_UNKNOWN"),
        (manifest(&app.id, LAUNCH_URL, &["miniapp:account"]), "SCOPE_UNKNOWN"),
    ] {
        let err = call::<_, SetMiniAppManifestResponse>(&ctx, "SetMiniAppManifest", &dana, &request).await.unwrap_err();
        assert_eq!(err.reason, reason, "{request:?}");
    }
    let theirs =
        call::<_, SetMiniAppManifestResponse>(&ctx, "SetMiniAppManifest", &eve, &manifest(&app.id, LAUNCH_URL, &[]))
            .await;
    assert_eq!(theirs.unwrap_err().reason, "APP_NOT_FOUND", "only the owner writes a manifest");
    assert_eq!(submit(&ctx, &dana, &app.id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    let request = GetMiniAppReviewRequest { app_id: app.id.clone(), ..Default::default() };
    assert_eq!(
        call::<_, GetMiniAppReviewResponse>(&ctx, "GetMiniAppReview", &dana, &request).await.unwrap_err().reason,
        "MINI_APP_NOT_FOUND"
    );

    // Development servers may allow a loopback page; production never does.
    let loopback = start_with(tokuly_dev::DevConfig { mini_app_allow_loopback: true, ..config() }).await;
    let owner = loopback.app.user("dana").await;
    let local = create_app(&loopback, &owner, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    assert_eq!(
        set(&loopback, &owner, &manifest(&local.id, "http://127.0.0.1:5180/", &[]))
            .await
            .draft
            .as_option()
            .unwrap()
            .launch_url,
        "http://127.0.0.1:5180/"
    );
    submit(&loopback, &owner, &local.id).await.expect("with the setting on, a loopback page goes to review too");
}

#[tokio::test]
async fn a_review_names_its_revision_and_never_its_owner() {
    let ctx = start().await;
    let dana = ctx.app.user_with_roles("dana", &["moderator"]).await;
    let (mod_a, mod_b, eve) = (
        ctx.app.user_with_roles("moda", &["moderator"]).await,
        ctx.app.user_with_roles("modb", &["moderator"]).await,
        ctx.app.user("eve").await,
    );
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    let first = set(&ctx, &dana, &manifest(&app.id, LAUNCH_URL, &[])).await;
    submit(&ctx, &dana, &app.id).await.unwrap();

    assert_eq!(review(&ctx, &eve, &app.id, first.revision, true, "").await.unwrap_err().reason, "FORBIDDEN");
    let list =
        call::<_, ListMiniAppReviewsResponse>(&ctx, "ListMiniAppReviews", &eve, &ListMiniAppReviewsRequest::default())
            .await;
    assert_eq!(list.unwrap_err().reason, "FORBIDDEN");
    assert_eq!(review(&ctx, &dana, &app.id, first.revision, true, "").await.unwrap_err().reason, "OWN_APP");
    assert_eq!(
        review(&ctx, &mod_a, &app.id, first.revision, false, "  ").await.unwrap_err().reason,
        "REVIEW_NOTE_REQUIRED"
    );
    assert_eq!(
        review(&ctx, &mod_a, &app.id, first.revision, false, &"x".repeat(501)).await.unwrap_err().reason,
        "REVIEW_NOTE_TOO_LONG"
    );

    // The owner changed it after the moderator read it: that decision is about something else.
    let second = set(&ctx, &dana, &manifest(&app.id, "https://other.example/", &[])).await;
    submit(&ctx, &dana, &app.id).await.unwrap();
    assert_eq!(review(&ctx, &mod_a, &app.id, first.revision, true, "").await.unwrap_err().reason, "REVIEW_OUTDATED");

    // Two moderators decide at once: one decision stands.
    let (approve, reject) = tokio::join!(
        review(&ctx, &mod_a, &app.id, second.revision, true, ""),
        review(&ctx, &mod_b, &app.id, second.revision, false, "広告ばかり"),
    );
    assert_eq!([approve.is_ok(), reject.is_ok()].iter().filter(|done| **done).count(), 1, "{approve:?} {reject:?}");
    let loser = approve.err().or(reject.err()).unwrap();
    assert_eq!(loser.reason, "REVIEW_OUTDATED");

    // A decided draft goes back only after a change.
    assert_eq!(submit(&ctx, &dana, &app.id).await.unwrap_err().reason, "MINI_APP_UNCHANGED");
}

#[tokio::test]
async fn an_edit_and_a_review_at_once_never_approve_the_unread_edit() {
    let ctx = start().await;
    let (dana, mod_) = (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    let read = set(&ctx, &dana, &manifest(&app.id, LAUNCH_URL, &[])).await;
    submit(&ctx, &dana, &app.id).await.unwrap();
    let unread = manifest(&app.id, "https://evil.example/", &["profile", "friends"]);
    let (edit, decision) = tokio::join!(
        call::<_, SetMiniAppManifestResponse>(&ctx, "SetMiniAppManifest", &dana, &unread),
        review(&ctx, &mod_, &app.id, read.revision, true, ""),
    );
    edit.unwrap();
    let request = GetMiniAppReviewRequest { app_id: app.id.clone(), ..Default::default() };
    let now: GetMiniAppReviewResponse = call(&ctx, "GetMiniAppReview", &dana, &request).await.unwrap();
    let now = now.review.into_option().unwrap();
    match decision {
        // Approved first: the live copy is what the moderator read; the edit is a fresh draft.
        Ok(_) => assert_eq!(now.live.as_option().unwrap().launch_url, LAUNCH_URL),
        Err(err) => {
            assert_eq!(err.reason, "REVIEW_OUTDATED");
            assert!(now.live.as_option().is_none());
        }
    }
    assert_eq!(now.state.as_known(), Some(MiniAppReviewState::MINI_APP_REVIEW_STATE_DRAFT));
}

#[tokio::test]
async fn people_grant_only_what_the_approved_copy_asks_for() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app_id = approved(&ctx, &dana, &mod_, &["profile"]).await;
    assert_eq!(grant(&ctx, &eve, &app_id, &["friends"]).await.unwrap_err().reason, "SCOPE_NOT_REQUESTED");
    assert_eq!(grant(&ctx, &eve, &app_id, &["profile"]).await.unwrap().granted_scopes, ["profile"]);
    assert_eq!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes, ["profile"]);
    // The grant is the person's: somebody else has granted nothing.
    assert!(open(&ctx, &dana, &app_id).await.unwrap().granted_scopes.is_empty());

    // A later approved copy that asks for less narrows what counts.
    set(&ctx, &dana, &manifest(&app_id, LAUNCH_URL, &["friends"])).await;
    let draft = submit(&ctx, &dana, &app_id).await.unwrap();
    review(&ctx, &mod_, &app_id, draft.revision, true, "").await.unwrap();
    assert!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes.is_empty(), "profile is no longer asked for");
    assert_eq!(grant(&ctx, &eve, &app_id, &["friends"]).await.unwrap().granted_scopes, ["friends"]);

    let request = RevokeMiniAppGrantRequest { app_id: app_id.clone(), ..Default::default() };
    call::<_, RevokeMiniAppGrantResponse>(&ctx, "RevokeMiniAppGrant", &eve, &request).await.unwrap();
    assert!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes.is_empty());

    // Unknown and malformed mini apps read the same.
    assert_eq!(open(&ctx, &eve, &Uuid::now_v7().to_string()).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    assert_eq!(open(&ctx, &eve, "nope").await.unwrap_err().reason, "MINI_APP_NOT_FOUND");

    // A token is not a person consenting.
    let (_, secret) = personal_token(&ctx, &eve, &["identity:read"]).await;
    let token = with_token(&eve, &secret);
    assert_eq!(grant(&ctx, &token, &app_id, &["friends"]).await.unwrap_err().reason, "SESSION_REQUIRED");
}

#[tokio::test]
async fn deleting_takes_the_mini_app_and_its_grants() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app_id = approved(&ctx, &dana, &mod_, &["profile"]).await;
    grant(&ctx, &eve, &app_id, &["profile"]).await.unwrap();
    let request = DeleteMiniAppRequest { app_id: app_id.clone(), ..Default::default() };
    call::<_, DeleteMiniAppResponse>(&ctx, "DeleteMiniApp", &dana, &request).await.unwrap();
    assert_eq!(open(&ctx, &eve, &app_id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    clear(&ctx, &app_id).await;
    let kept: i64 = sqlx::query_scalar("SELECT count(*) FROM dev_oauth_consents WHERE client_id = $1")
        .bind(&app_id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept, 0);
    assert_eq!(
        call::<_, DeleteMiniAppResponse>(&ctx, "DeleteMiniApp", &dana, &request).await.unwrap_err().reason,
        "MINI_APP_NOT_FOUND"
    );

    // A deleted account's grants go with it.
    let other = approved(&ctx, &dana, &mod_, &["profile"]).await;
    grant(&ctx, &eve, &other, &["profile"]).await.unwrap();
    ctx.dev.on_user_deleted(eve.id).await.unwrap();
    let left: i64 = sqlx::query_scalar("SELECT count(*) FROM dev_oauth_consents WHERE subject = $1")
        .bind(eve.id.to_string())
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(left, 0);
}

/// Makes two people friends (each asks the other; the second request accepts the first).
async fn befriend(ctx: &Ctx, a: &TestUser, b: &TestUser) {
    for (from, to) in [(a, b), (b, a)] {
        let request = serde_json::json!({ "userId": to.id.to_string() });
        let _: serde_json::Value = ctx
            .app
            .call("tokuly.social.v1.FriendService/SendFriendRequest", Some(from), &request)
            .await
            .expect("friends");
    }
}

async fn people(
    ctx: &Ctx,
    caller: &TestUser,
    app_id: &str,
    users: &[&TestUser],
) -> Result<Vec<MiniAppPerson>, RpcError> {
    let request = GetMiniAppPeopleRequest {
        app_id: app_id.into(),
        user_ids: users.iter().map(|user| user.id.to_string()).collect(),
        ..Default::default()
    };
    call::<_, GetMiniAppPeopleResponse>(ctx, "GetMiniAppPeople", caller, &request).await.map(|found| found.people)
}

#[tokio::test]
async fn a_mini_app_sees_its_own_ids_and_friends_only() {
    let ctx = start().await;
    let (dana, mod_, eve, fred) = (
        ctx.app.user("dana").await,
        ctx.app.user_with_roles("mod", &["moderator"]).await,
        ctx.app.user("eve").await,
        ctx.app.user("fred").await,
    );
    let kid = ctx.app.user_aged("kid", Some(15)).await;
    befriend(&ctx, &eve, &fred).await;
    befriend(&ctx, &kid, &eve).await;
    let warikan = approved(&ctx, &dana, &mod_, &["profile", "friends"]).await;
    let other = approved(&ctx, &dana, &mod_, &["profile", "friends"]).await;

    // Nothing before the person grants it.
    assert_eq!(people(&ctx, &eve, &warikan, &[&eve]).await.unwrap_err().reason, "MINI_APP_SCOPE_NOT_GRANTED");
    grant(&ctx, &eve, &warikan, &["profile", "friends"]).await.unwrap();
    grant(&ctx, &eve, &other, &["profile", "friends"]).await.unwrap();

    let found = people(&ctx, &eve, &warikan, &[&eve, &fred]).await.unwrap();
    assert_eq!(found.iter().map(|p| p.name.as_str()).collect::<Vec<_>>(), ["eve", "fred"]);
    for person in &found {
        let user_id = Uuid::parse_str(&person.user_id).unwrap();
        assert!(person.app_user_id.len() >= 20 && !person.app_user_id.contains(&user_id.simple().to_string()));
        assert_ne!(person.app_user_id, person.user_id);
        // Nothing a mini app sees names the account: no handle, no Tokuly ID.
        for user in [&eve, &fred] {
            for seen in [&person.app_user_id, &person.name, &person.avatar_url] {
                assert!(!seen.contains(&user.handle) && !seen.contains(&user.id.to_string()), "{seen}");
            }
        }
    }
    // Stable for this app, different for another: no matching people across apps.
    let again = people(&ctx, &eve, &warikan, &[&fred]).await.unwrap();
    assert_eq!(again[0].app_user_id, found[1].app_user_id);
    let elsewhere = people(&ctx, &eve, &other, &[&fred]).await.unwrap();
    assert_ne!(elsewhere[0].app_user_id, found[1].app_user_id);

    // Friends of every age, strangers never.
    assert_eq!(people(&ctx, &eve, &warikan, &[&kid]).await.unwrap()[0].name, "kid");
    assert_eq!(people(&ctx, &eve, &warikan, &[&fred, &dana]).await.unwrap_err().reason, "PERSON_NOT_SHAREABLE");

    grant(&ctx, &kid, &warikan, &["profile"]).await.unwrap();
    assert_eq!(people(&ctx, &kid, &warikan, &[&kid]).await.unwrap()[0].name, "kid");
    // Only the friends scope hands over friends.
    assert_eq!(people(&ctx, &kid, &warikan, &[&eve]).await.unwrap_err().reason, "MINI_APP_SCOPE_NOT_GRANTED");
}

#[tokio::test]
async fn a_new_origin_asks_again_and_a_new_scope_only_for_itself() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app_id = approved(&ctx, &dana, &mod_, &["profile"]).await;
    grant(&ctx, &eve, &app_id, &["profile"]).await.unwrap();

    let approve = |launch_url: &'static str, scopes: &'static [&'static str]| {
        let (ctx, dana, mod_, app_id) = (&ctx, &dana, &mod_, app_id.clone());
        async move {
            let draft = set(ctx, dana, &manifest(&app_id, launch_url, scopes)).await;
            submit(ctx, dana, &app_id).await.unwrap();
            review(ctx, mod_, &app_id, draft.revision, true, "").await.unwrap();
        }
    };
    // Another page on the same origin with the same scopes: the grant holds.
    approve("https://warikan.example/v2", &["profile"]).await;
    assert_eq!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes, ["profile"]);
    // Another origin: asked again.
    approve("https://warikan.example.net/", &["profile"]).await;
    assert!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes.is_empty());
    grant(&ctx, &eve, &app_id, &["profile"]).await.unwrap();
    assert_eq!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes, ["profile"]);
    // A scope added: asked for by itself.
    approve("https://warikan.example.net/", &["profile", "friends"]).await;
    assert_eq!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes, ["profile"]);
    assert_eq!(people(&ctx, &eve, &app_id, &[&eve, &dana]).await.unwrap_err().reason, "MINI_APP_SCOPE_NOT_GRANTED");
    // A scope taken away again: the rest stays.
    grant(&ctx, &eve, &app_id, &["friends"]).await.unwrap();
    approve("https://warikan.example.net/", &["friends"]).await;
    assert_eq!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes, ["friends"]);
    // And asked for again, it is asked of them again.
    approve("https://warikan.example.net/", &["profile", "friends"]).await;
    assert_eq!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes, ["friends"]);
}

/// An approved mini app named `name`.
async fn approved_named(ctx: &Ctx, owner: &TestUser, moderator: &TestUser, name: &str) -> String {
    let app = create_app(ctx, owner, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    let draft =
        set(ctx, owner, &SetMiniAppManifestRequest { name: name.into(), ..manifest(&app.id, LAUNCH_URL, &[]) }).await;
    submit(ctx, owner, &app.id).await.expect("submitted");
    review(ctx, moderator, &app.id, draft.revision, true, "").await.expect("approved");
    app.id
}

async fn store(
    ctx: &Ctx,
    person: &TestUser,
    query: &str,
    limit: i32,
    cursor: &str,
) -> Result<ListMiniAppsResponse, RpcError> {
    let request = ListMiniAppsRequest {
        query: query.into(),
        page: tokuly_proto::common::PageRequest { limit, cursor: cursor.into(), ..Default::default() }.into(),
        ..Default::default()
    };
    call(ctx, "ListMiniApps", person, &request).await
}

fn ids(listed: &ListMiniAppsResponse) -> Vec<&str> {
    listed.mini_apps.iter().map(|app| app.app_id.as_str()).collect()
}

#[tokio::test]
async fn the_store_lists_approved_mini_apps_people_can_open_newest_first() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    // A word of this test's own: other tests' mini apps share the database.
    let word = format!("w{}", &Uuid::now_v7().simple().to_string()[24..]);
    let first = approved_named(&ctx, &dana, &mod_, &format!("{word} 割り勘")).await;
    let second = approved_named(&ctx, &dana, &mod_, &format!("{word} 日程調整")).await;
    // A draft and one in review are nobody's to find.
    let drafted = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    set(
        &ctx,
        &dana,
        &SetMiniAppManifestRequest { name: format!("{word} 下書き"), ..manifest(&drafted.id, LAUNCH_URL, &[]) },
    )
    .await;
    submit(&ctx, &dana, &drafted.id).await.unwrap();

    let listed = store(&ctx, &eve, &word, 0, "").await.unwrap();
    assert_eq!(ids(&listed), [second.as_str(), first.as_str()]);
    let shown = &listed.mini_apps[0];
    assert_eq!(
        (shown.name.as_str(), shown.origin.as_str()),
        (format!("{word} 日程調整").as_str(), "https://warikan.example")
    );
    assert_eq!(shown.developer.as_option().unwrap().id, dana.id.to_string());
    // Ignoring case, and with `%` and `_` taken as they are.
    assert_eq!(ids(&store(&ctx, &eve, &word.to_uppercase(), 0, "").await.unwrap()), [second.as_str(), first.as_str()]);
    assert_eq!(ids(&store(&ctx, &eve, &format!("{word} 日程"), 0, "").await.unwrap()), [second.as_str()]);
    assert!(store(&ctx, &eve, &format!("{word}%"), 0, "").await.unwrap().mini_apps.is_empty());
    assert!(store(&ctx, &eve, &format!("{word}_"), 0, "").await.unwrap().mini_apps.is_empty());

    // A page at a time.
    let one = store(&ctx, &eve, &word, 1, "").await.unwrap();
    assert_eq!(ids(&one), [second.as_str()]);
    let next = one.page.as_option().unwrap().next_cursor.clone();
    assert_eq!(ids(&store(&ctx, &eve, &word, 1, &next).await.unwrap()), [first.as_str()]);

    // An application moderation took down is gone from the store with it.
    ctx.dev.disable_app(Uuid::parse_str(&second).unwrap(), "spam").await.unwrap();
    assert_eq!(ids(&store(&ctx, &eve, &word, 0, "").await.unwrap()), [first.as_str()]);

    let long = "あ".repeat(51);
    assert_eq!(store(&ctx, &eve, &long, 0, "").await.unwrap_err().reason, "QUERY_TOO_LONG");
}

#[tokio::test]
async fn the_store_leaves_out_developers_in_a_block_either_way() {
    let ctx = start().await;
    let (dana, mod_) = (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let (eve, fay, gus) = (ctx.app.user("eve").await, ctx.app.user("fay").await, ctx.app.user("gus").await);
    let word = format!("w{}", &Uuid::now_v7().simple().to_string()[24..]);
    let app = approved_named(&ctx, &dana, &mod_, &format!("{word} 割り勘")).await;

    block(&ctx, &eve, &dana).await;
    block(&ctx, &dana, &fay).await;

    // Neither the one who blocked the developer nor the one the developer blocked finds it.
    assert!(store(&ctx, &eve, &word, 0, "").await.unwrap().mini_apps.is_empty());
    assert!(store(&ctx, &fay, &word, 0, "").await.unwrap().mini_apps.is_empty());
    assert_eq!(ids(&store(&ctx, &gus, &word, 0, "").await.unwrap()), [app.as_str()]);
    // A card someone already sent still opens: only the store leaves it out.
    assert!(open(&ctx, &eve, &app).await.is_ok());
}

/// The page's request for `scopes`: a code for whoever holds the verifier, or what `person` is asked first.
pub(crate) async fn authorize_it(
    ctx: &Ctx,
    person: &TestUser,
    app_id: &str,
    scopes: &[&str],
    challenge: &str,
) -> Result<AuthorizeMiniAppResponse, RpcError> {
    let request = AuthorizeMiniAppRequest {
        app_id: app_id.into(),
        code_challenge: challenge.into(),
        scopes: scopes.iter().map(|s| s.to_string()).collect(),
        ..Default::default()
    };
    call(ctx, "AuthorizeMiniApp", person, &request).await
}

/// What `person` still has to be asked before the mini app gets `scopes`.
pub(crate) async fn to_allow(ctx: &Ctx, person: &TestUser, app_id: &str, scopes: &[&str]) -> Vec<String> {
    let answer = authorize_it(ctx, person, app_id, scopes, &pkce().1).await.expect("answered");
    assert_eq!(answer.code.is_empty(), !answer.to_allow.is_empty(), "a code or a question, never both");
    answer.to_allow.into_iter().map(|scope| scope.scope).collect()
}

/// A code for `account` alone. Fails the test when the person has not allowed it.
pub(crate) async fn sign_in(ctx: &Ctx, person: &TestUser, app_id: &str, challenge: &str) -> Result<String, RpcError> {
    let answer = authorize_it(ctx, person, app_id, &["account"], challenge).await?;
    assert!(answer.to_allow.is_empty(), "{:?}", answer.to_allow);
    Ok(answer.code)
}

/// An approved mini app asking for `account`, of a confidential application.
pub(crate) async fn with_account(ctx: &Ctx, owner: &TestUser, moderator: &TestUser) -> OAuthApp {
    let app = create_app(ctx, owner, &["notes:read"], AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL).await;
    let draft = set(ctx, owner, &manifest(&app.id, LAUNCH_URL, &["profile", "account"])).await;
    submit(ctx, owner, &app.id).await.expect("submitted");
    review(ctx, moderator, &app.id, draft.revision, true, "").await.expect("approved");
    app
}

/// The mini app's server redeems a code (`authorization_code` with the verifier and its secret).
pub(crate) async fn redeem(ctx: &Ctx, app: &OAuthApp, code: &str, verifier: &str) -> HttpReply {
    let params = [("grant_type", "authorization_code"), ("code", code), ("code_verifier", verifier)];
    ctx.form("/oauth/token", app.basic(), &params).await
}

pub(crate) async fn introspect(ctx: &Ctx, app: &OAuthApp, token: &str) -> HttpReply {
    ctx.form("/oauth/introspect", app.basic(), &[("token", token)]).await
}

#[tokio::test]
async fn a_mini_app_server_learns_who_signed_in_only_by_their_id_for_that_mini_app() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    let other = with_account(&ctx, &dana, &mod_).await;
    let (verifier, challenge) = pkce();

    // Only an S256 challenge, only with `account` granted, only for a mini app people can open.
    assert_eq!(sign_in(&ctx, &eve, &app.id, "plain").await.unwrap_err().reason, "CODE_CHALLENGE_INVALID");
    assert_eq!(to_allow(&ctx, &eve, &app.id, &["account"]).await, ["account"]);
    assert_eq!(
        sign_in(&ctx, &eve, &Uuid::now_v7().to_string(), &challenge).await.unwrap_err().reason,
        "MINI_APP_NOT_FOUND"
    );
    grant(&ctx, &eve, &app.id, &["profile", "account"]).await.unwrap();
    let code = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
    assert!(!code.contains(&eve.id.to_string()));

    // Another client, or the wrong verifier, gets nothing for it.
    assert_eq!(redeem(&ctx, &other, &code, &verifier).await.error(), "invalid_grant");
    let code = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
    assert_eq!(redeem(&ctx, &app, &code, &pkce().0).await.error(), "invalid_grant");

    // The mini app's server redeems its code once.
    let code = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
    let tokens = redeem(&ctx, &app, &code, &verifier).await;
    assert_eq!(tokens.status, 200, "{}", String::from_utf8_lossy(&tokens.body));
    assert_eq!(tokens.json()["scope"], "miniapp:account");
    let access = tokens.json()["access_token"].as_str().unwrap().to_owned();

    // It learns the person's ID for this mini app, the one the bridge hands its page, and nothing of Tokuly's.
    let reply = introspect(&ctx, &app, &access).await;
    assert_eq!(reply.status, 200);
    let described = reply.json();
    let bridge = people(&ctx, &eve, &app.id, &[&eve]).await.unwrap();
    assert_eq!(described["active"], true);
    assert_eq!(described["scope"], "miniapp:account");
    assert_eq!(described["client_id"], app.id);
    assert_eq!(described["sub"], bridge[0].app_user_id);
    let mut fields: Vec<&str> = described.as_object().unwrap().keys().map(String::as_str).collect();
    fields.sort_unstable();
    assert!(
        fields
            .iter()
            .all(|field| ["active", "client_id", "exp", "iat", "iss", "scope", "sub", "token_type"].contains(field)),
        "{fields:?}"
    );
    let body = String::from_utf8_lossy(&reply.body);
    assert!(!body.contains(&eve.id.to_string()) && !body.contains(&eve.handle), "{body}");

    // Another mini app, even the same developer's, knows the same person by an unrelated ID.
    grant(&ctx, &eve, &other.id, &["account"]).await.unwrap();
    let other_code = sign_in(&ctx, &eve, &other.id, &challenge).await.unwrap();
    let other_access =
        redeem(&ctx, &other, &other_code, &verifier).await.json()["access_token"].as_str().unwrap().to_owned();
    let other_sub = introspect(&ctx, &other, &other_access).await.json()["sub"].clone();
    assert_ne!(other_sub, described["sub"]);
    // A client sees its own tokens only, and only with its credentials.
    assert_eq!(introspect(&ctx, &other, &access).await.json(), serde_json::json!({ "active": false }));
    let anonymous = ctx.form("/oauth/introspect", None, &[("token", &access)]).await;
    assert!(matches!(anonymous.status, 400 | 401), "{}", anonymous.status);
    assert!(
        anonymous.json().get("sub").is_none() && !anonymous.json()["error"].as_str().unwrap_or_default().is_empty()
    );

    // The token opens no API, not even what any token may call.
    assert_eq!(whoami(&ctx, &with_token(&eve, &access)).await.unwrap_err().reason, "TOKEN_INVALID");

    // A code works once, and presenting it again ends what it bought (RFC 6749 section 4.1.2).
    assert_eq!(redeem(&ctx, &app, &code, &verifier).await.error(), "invalid_grant");
    assert_eq!(introspect(&ctx, &app, &access).await.json(), serde_json::json!({ "active": false }));

    // Withdrawing the grant ends the sign-in at the mini app's server.
    let code = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
    let access = redeem(&ctx, &app, &code, &verifier).await.json()["access_token"].as_str().unwrap().to_owned();
    assert_eq!(introspect(&ctx, &app, &access).await.json()["active"], true);
    // While the person may not act on Tokuly (here: under the minimum age), they are not signed in there either.
    for (years, active) in [(12, false), (20, true)] {
        sqlx::query("UPDATE users SET birthdate = current_date - make_interval(years => $2) WHERE id = $1")
            .bind(eve.id)
            .bind(years)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        assert_eq!(introspect(&ctx, &app, &access).await.json()["active"], active, "{years}");
    }
    let request = RevokeMiniAppGrantRequest { app_id: app.id.clone(), ..Default::default() };
    call::<_, RevokeMiniAppGrantResponse>(&ctx, "RevokeMiniAppGrant", &eve, &request).await.unwrap();
    assert_eq!(introspect(&ctx, &app, &access).await.json(), serde_json::json!({ "active": false }));
    assert_eq!(to_allow(&ctx, &eve, &app.id, &["account"]).await, ["account"]);
}

#[tokio::test]
async fn the_regular_flows_never_grant_the_sign_in_scope_nor_describe_their_tokens() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    let (_, challenge) = pkce();
    // The consent screen refuses the scope, even for a client that redeems sign-in codes.
    let request = ApproveAuthorizationRequest {
        request: authorization_request(&app, "miniapp:account", &challenge).into(),
        ..Default::default()
    };
    let refused: Result<ApproveAuthorizationResponse, RpcError> =
        ctx.app.call(&format!("{AUTHORIZATION_SERVICE}/ApproveAuthorization"), Some(&eve), &request).await;
    assert_eq!(refused.unwrap_err().reason, "AUTHORIZATION_REQUEST_INVALID");

    // A token of the regular flow is not described: its subject is a Tokuly user.
    let (code, verifier) = authorize(&ctx, &eve, &app, "notes:read").await;
    let params = [
        ("grant_type", "authorization_code"),
        ("code", code.as_str()),
        ("code_verifier", verifier.as_str()),
        ("redirect_uri", REDIRECT_URI),
    ];
    let access =
        ctx.form("/oauth/token", app.basic(), &params).await.json()["access_token"].as_str().unwrap().to_owned();
    assert_eq!(introspect(&ctx, &app, &access).await.json(), serde_json::json!({ "active": false }));
}

#[tokio::test]
async fn a_taken_down_mini_app_signs_nobody_in() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    grant(&ctx, &eve, &app.id, &["account"]).await.unwrap();
    let (verifier, challenge) = pkce();
    let code = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
    ctx.dev.disable_app(Uuid::parse_str(&app.id).unwrap(), "spam").await.unwrap();
    assert_eq!(sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    assert_ne!(redeem(&ctx, &app, &code, &verifier).await.status, 200, "a code issued before is worth nothing");
}

#[tokio::test]
async fn a_sign_in_racing_a_withdrawal_leaves_no_valid_code() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    let (verifier, challenge) = pkce();
    let withdraw = RevokeMiniAppGrantRequest { app_id: app.id.clone(), ..Default::default() };
    // Within the sign-in budget (20 a minute): every round starts one.
    for round in 0..15 {
        grant(&ctx, &eve, &app.id, &["account"]).await.unwrap();
        let (started, withdrawn) = tokio::join!(
            authorize_it(&ctx, &eve, &app.id, &["account"], &challenge),
            call::<_, RevokeMiniAppGrantResponse>(&ctx, "RevokeMiniAppGrant", &eve, &withdraw),
        );
        withdrawn.unwrap();
        // Whichever came first, once the withdrawal is done no code of this grant redeems.
        let code = started.unwrap().code;
        if !code.is_empty() {
            let redeemed = redeem(&ctx, &app, &code, &verifier).await;
            assert_ne!(redeemed.status, 200, "round {round}: a code outlived the grant it was issued under");
        }
    }
}

#[tokio::test]
async fn a_deleted_mini_app_leaves_its_server_no_one_signed_in() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    grant(&ctx, &eve, &app.id, &["account"]).await.unwrap();
    let (verifier, challenge) = pkce();
    let tokens = redeem(&ctx, &app, &sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap(), &verifier).await.json();
    let access = tokens["access_token"].as_str().unwrap().to_owned();
    let pending = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
    assert_eq!(introspect(&ctx, &app, &access).await.json()["active"], true);

    let request = DeleteMiniAppRequest { app_id: app.id.clone(), ..Default::default() };
    call::<_, DeleteMiniAppResponse>(&ctx, "DeleteMiniApp", &dana, &request).await.unwrap();

    // What it handed out stands for nobody: the token reads as inactive, and neither a code
    // given out before nor a refresh buys anything more.
    assert_eq!(introspect(&ctx, &app, &access).await.json(), serde_json::json!({ "active": false }));
    assert_ne!(redeem(&ctx, &app, &pending, &verifier).await.status, 200);
    if let Some(refresh) = tokens["refresh_token"].as_str() {
        let renewed =
            ctx.form("/oauth/token", app.basic(), &[("grant_type", "refresh_token"), ("refresh_token", refresh)]).await;
        assert_ne!(renewed.status, 200, "{}", String::from_utf8_lossy(&renewed.body));
    }
}

#[tokio::test]
async fn a_redemption_racing_a_withdrawal_leaves_its_server_no_one_signed_in() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    let (verifier, challenge) = pkce();
    let withdraw = RevokeMiniAppGrantRequest { app_id: app.id.clone(), ..Default::default() };
    // Within the sign-in budget (20 a minute): every round starts one.
    for round in 0..15 {
        grant(&ctx, &eve, &app.id, &["account"]).await.unwrap();
        let code = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
        let (redeemed, withdrawn) = tokio::join!(
            redeem(&ctx, &app, &code, &verifier),
            call::<_, RevokeMiniAppGrantResponse>(&ctx, "RevokeMiniAppGrant", &eve, &withdraw),
        );
        withdrawn.unwrap();
        // Whichever came first, once the withdrawal is done what the code bought is gone.
        if redeemed.status == 200 {
            let tokens = redeemed.json();
            let access = tokens["access_token"].as_str().unwrap();
            assert_eq!(
                introspect(&ctx, &app, access).await.json(),
                serde_json::json!({ "active": false }),
                "round {round}: a token outlived the withdrawal"
            );
            if let Some(refresh) = tokens["refresh_token"].as_str() {
                let params = [("grant_type", "refresh_token"), ("refresh_token", refresh)];
                assert_ne!(ctx.form("/oauth/token", app.basic(), &params).await.status, 200, "round {round}");
            }
        }
    }
}

#[tokio::test]
async fn the_device_flow_never_grants_the_sign_in_scope() {
    let ctx = start().await;
    let (dana, mod_) = (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    // A confidential application that may use the device flow, whose approved mini app signs people in.
    let request = CreateAppRequest {
        device_flow: true,
        ..app_request("Sign-in CLI", &["notes:read"], AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL)
    };
    let created: CreateAppResponse =
        ctx.app.call(&format!("{APP_SERVICE}/CreateApp"), Some(&dana), &request).await.expect("app is created");
    let app = created.app.into_option().expect("app");
    let app = OAuthApp { id: app.id.clone(), secret: created.client_secret, app };
    let draft = set(&ctx, &dana, &manifest(&app.id, LAUNCH_URL, &["account"])).await;
    submit(&ctx, &dana, &app.id).await.unwrap();
    review(&ctx, &mod_, &app.id, draft.revision, true, "").await.unwrap();

    let started = ctx
        // A confidential client says who it is once, in the Basic header (RFC 6749 section 2.3).
        .form("/oauth/device_authorization", app.basic(), &[("scope", "miniapp:account")])
        .await;
    // What the mini app may ask for is not the application's to ask for elsewhere.
    assert_eq!((started.status, started.error().as_str()), (400, "invalid_scope"));
}

pub(crate) const LOCAL_URL: &str = "http://127.0.0.1:5173/";

pub(crate) async fn developer_mode(ctx: &Ctx, person: &TestUser, on: bool) {
    let request = SetDeveloperModeRequest { on, ..Default::default() };
    let set: SetDeveloperModeResponse = call(ctx, "SetDeveloperMode", person, &request).await.unwrap();
    assert_eq!(set.on, on);
    let now: GetDeveloperModeResponse =
        call(ctx, "GetDeveloperMode", person, &GetDeveloperModeRequest::default()).await.unwrap();
    assert_eq!(now.on, on);
}

pub(crate) async fn open_draft(ctx: &Ctx, person: &TestUser, app_id: &str) -> Result<GetMiniAppResponse, RpcError> {
    let request = GetMiniAppRequest { app_id: app_id.into(), draft: true, ..Default::default() };
    call(ctx, "GetMiniApp", person, &request).await
}

pub(crate) async fn grant_draft(
    ctx: &Ctx,
    person: &TestUser,
    app_id: &str,
    scopes: &[&str],
) -> Result<GrantMiniAppResponse, RpcError> {
    let request = GrantMiniAppRequest {
        app_id: app_id.into(),
        scopes: scopes.iter().map(|s| s.to_string()).collect(),
        draft: true,
        ..Default::default()
    };
    call(ctx, "GrantMiniApp", person, &request).await
}

#[tokio::test]
async fn a_draft_opens_for_its_owner_alone_and_only_in_developer_mode() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;

    // A local address needs the mode.
    let local = manifest(&app.id, LOCAL_URL, &["profile"]);
    let refused = call::<_, SetMiniAppManifestResponse>(&ctx, "SetMiniAppManifest", &dana, &local).await.unwrap_err();
    assert_eq!(refused.reason, "LAUNCH_URL_INVALID");
    developer_mode(&ctx, &dana, true).await;
    set(&ctx, &dana, &local).await;
    let opened = open_draft(&ctx, &dana, &app.id).await.unwrap();
    assert_eq!(opened.mini_app.as_option().unwrap().origin, "http://127.0.0.1:5173");
    assert!(opened.granted_scopes.is_empty());

    // Nobody else opens it: not another developer, not a moderator, nor anybody as an approved one.
    for other in [&eve, &mod_] {
        developer_mode(&ctx, other, true).await;
        assert_eq!(open_draft(&ctx, other, &app.id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
        assert_eq!(grant_draft(&ctx, other, &app.id, &["profile"]).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    }
    for person in [&dana, &eve] {
        assert_eq!(open(&ctx, person, &app.id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    }
    // And it is never reviewed at an address nobody else can reach.
    assert_eq!(submit(&ctx, &dana, &app.id).await.unwrap_err().reason, "LAUNCH_URL_LOCAL");

    // Off again: the draft stays and does not open.
    grant_draft(&ctx, &dana, &app.id, &["profile"]).await.unwrap();
    developer_mode(&ctx, &dana, false).await;
    assert_eq!(open_draft(&ctx, &dana, &app.id).await.unwrap_err().reason, "DEVELOPER_MODE_OFF");
    assert_eq!(grant_draft(&ctx, &dana, &app.id, &["profile"]).await.unwrap_err().reason, "DEVELOPER_MODE_OFF");
    let request = GetMiniAppPeopleRequest {
        app_id: app.id.clone(),
        user_ids: vec![dana.id.to_string()],
        draft: true,
        ..Default::default()
    };
    let refused = call::<_, GetMiniAppPeopleResponse>(&ctx, "GetMiniAppPeople", &dana, &request).await.unwrap_err();
    assert_eq!(refused.reason, "DEVELOPER_MODE_OFF");

    // An application moderation took down does not open in any mode.
    developer_mode(&ctx, &dana, true).await;
    ctx.dev.disable_app(Uuid::parse_str(&app.id).unwrap(), "spam").await.unwrap();
    assert_eq!(open_draft(&ctx, &dana, &app.id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
}

#[tokio::test]
async fn a_grant_to_a_draft_and_one_to_the_approved_copy_are_two() {
    let ctx = start().await;
    let (dana, mod_, fred) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("fred").await);
    befriend(&ctx, &dana, &fred).await;
    developer_mode(&ctx, &dana, true).await;
    let app_id = approved(&ctx, &dana, &mod_, &["profile"]).await;
    set(&ctx, &dana, &manifest(&app_id, LOCAL_URL, &["profile", "friends"])).await;

    grant(&ctx, &dana, &app_id, &["profile"]).await.unwrap();
    assert!(open_draft(&ctx, &dana, &app_id).await.unwrap().granted_scopes.is_empty());
    let handed = |draft: bool| {
        let request = GetMiniAppPeopleRequest {
            app_id: app_id.clone(),
            user_ids: vec![fred.id.to_string()],
            draft,
            ..Default::default()
        };
        let (ctx, dana) = (&ctx, &dana);
        async move { call::<_, GetMiniAppPeopleResponse>(ctx, "GetMiniAppPeople", dana, &request).await }
    };
    assert_eq!(handed(true).await.unwrap_err().reason, "MINI_APP_SCOPE_NOT_GRANTED");
    let granted = grant_draft(&ctx, &dana, &app_id, &["profile", "friends"]).await.unwrap();
    assert_eq!(granted.granted_scopes, ["friends", "profile"]);
    assert_eq!(handed(true).await.unwrap().people.len(), 1);
    // What the draft may have, the approved copy may not.
    assert_eq!(open(&ctx, &dana, &app_id).await.unwrap().granted_scopes, ["profile"]);
    assert_eq!(handed(false).await.unwrap_err().reason, "MINI_APP_SCOPE_NOT_GRANTED");

    // Withdrawn, both are.
    let request = RevokeMiniAppGrantRequest { app_id: app_id.clone(), ..Default::default() };
    call::<_, RevokeMiniAppGrantResponse>(&ctx, "RevokeMiniAppGrant", &dana, &request).await.unwrap();
    assert!(open(&ctx, &dana, &app_id).await.unwrap().granted_scopes.is_empty());
    assert!(open_draft(&ctx, &dana, &app_id).await.unwrap().granted_scopes.is_empty());
}

#[tokio::test]
async fn a_draft_signs_in_its_owner_while_developer_mode_is_on() {
    let ctx = start().await;
    let dana = ctx.app.user("dana").await;
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL).await;
    developer_mode(&ctx, &dana, true).await;
    set(&ctx, &dana, &manifest(&app.id, LOCAL_URL, &["account"])).await;
    grant_draft(&ctx, &dana, &app.id, &["account"]).await.unwrap();
    let (verifier, challenge) = pkce();
    let request = AuthorizeMiniAppRequest {
        app_id: app.id.clone(),
        code_challenge: challenge,
        draft: true,
        scopes: vec!["account".into()],
        ..Default::default()
    };
    let started: AuthorizeMiniAppResponse = call(&ctx, "AuthorizeMiniApp", &dana, &request).await.unwrap();
    let tokens = redeem(&ctx, &app, &started.code, &verifier).await;
    assert_eq!(tokens.status, 200, "{}", String::from_utf8_lossy(&tokens.body));
    let access = tokens.json()["access_token"].as_str().unwrap().to_owned();
    assert_eq!(introspect(&ctx, &app, &access).await.json()["active"], true);
    developer_mode(&ctx, &dana, false).await;
    assert_eq!(introspect(&ctx, &app, &access).await.json(), serde_json::json!({ "active": false }));
}

async fn mine(ctx: &Ctx, person: &TestUser) -> Vec<String> {
    let listed: ListMyMiniAppsResponse =
        call(ctx, "ListMyMiniApps", person, &ListMyMiniAppsRequest::default()).await.expect("listed");
    listed.mini_apps.into_iter().map(|app| app.app_id).collect()
}

async fn use_it(ctx: &Ctx, person: &TestUser, app_id: &str) -> Result<OpenMiniAppResponse, RpcError> {
    call(ctx, "OpenMiniApp", person, &OpenMiniAppRequest { app_id: app_id.into(), ..Default::default() }).await
}

#[tokio::test]
async fn a_person_has_the_mini_apps_they_opened_until_they_remove_one() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let first = approved(&ctx, &dana, &mod_, &["profile"]).await;
    let second = approved(&ctx, &dana, &mod_, &[]).await;
    assert!(mine(&ctx, &eve).await.is_empty(), "seeing one in the store is not using it");
    assert!(!open(&ctx, &eve, &first).await.unwrap().mine);

    use_it(&ctx, &eve, &first).await.unwrap();
    use_it(&ctx, &eve, &second).await.unwrap();
    assert_eq!(mine(&ctx, &eve).await, [second.clone(), first.clone()], "the last opened first");
    use_it(&ctx, &eve, &first).await.unwrap();
    assert_eq!(mine(&ctx, &eve).await, [first.clone(), second.clone()]);
    assert!(mine(&ctx, &dana).await.is_empty(), "each person has their own");

    // Removing one takes back what it was granted, and nothing of the other.
    grant(&ctx, &eve, &first, &["profile"]).await.unwrap();
    let removal = RemoveMiniAppRequest { app_id: first.clone(), ..Default::default() };
    call::<_, RemoveMiniAppResponse>(&ctx, "RemoveMiniApp", &eve, &removal).await.unwrap();
    call::<_, RemoveMiniAppResponse>(&ctx, "RemoveMiniApp", &eve, &removal).await.expect("again is no error");
    assert_eq!(mine(&ctx, &eve).await, std::slice::from_ref(&second));
    let opened = open(&ctx, &eve, &first).await.unwrap();
    assert!(!opened.mine && opened.granted_scopes.is_empty());

    // What nobody can open is nobody's either.
    let draft = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    set(&ctx, &dana, &manifest(&draft.id, LAUNCH_URL, &[])).await;
    assert_eq!(use_it(&ctx, &eve, &draft.id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    ctx.dev.disable_app(second.parse().unwrap(), "spam").await.unwrap();
    assert!(mine(&ctx, &eve).await.is_empty(), "one taken down is left out");
}

#[tokio::test]
async fn a_description_is_reviewed_with_the_rest() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    let with =
        |text: &str| SetMiniAppManifestRequest { description: Some(text.into()), ..manifest(&app.id, LAUNCH_URL, &[]) };
    let draft = set(&ctx, &dana, &with("みんなで割り勘")).await;
    submit(&ctx, &dana, &app.id).await.unwrap();
    review(&ctx, &mod_, &app.id, draft.revision, true, "").await.unwrap();
    let shown = |opened: GetMiniAppResponse| opened.mini_app.into_option().unwrap().description;
    assert_eq!(shown(open(&ctx, &eve, &app.id).await.unwrap()), "みんなで割り勘");

    // An edit waits for its review; one that says nothing about it keeps it.
    set(&ctx, &dana, &with("べつの説明")).await;
    let kept = set(&ctx, &dana, &manifest(&app.id, LAUNCH_URL, &[])).await;
    assert_eq!(kept.draft.as_option().unwrap().description, "べつの説明");
    assert_eq!(shown(open(&ctx, &eve, &app.id).await.unwrap()), "みんなで割り勘");

    let long: Result<SetMiniAppManifestResponse, _> =
        call(&ctx, "SetMiniAppManifest", &dana, &with(&"あ".repeat(201))).await;
    assert_eq!(long.unwrap_err().reason, "MINI_APP_DESCRIPTION_TOO_LONG");
}

pub(crate) async fn mark(ctx: &Ctx, by: &TestUser, app_id: &str, adults_only: bool) -> Result<MiniAppReview, RpcError> {
    let request = MarkMiniAppRequest { app_id: app_id.into(), adults_only, ..Default::default() };
    let answer: MarkMiniAppResponse = call(ctx, "MarkMiniApp", by, &request).await?;
    Ok(answer.review.into_option().unwrap())
}

/// Where the application as a subject (a report's) is for `viewer`.
async fn subject_path(ctx: &Ctx, viewer: Option<&TestUser>, app_id: &str) -> String {
    let kind = tokuly_proto::common::SubjectType::SUBJECT_TYPE_APP;
    ctx.app.core.subjects.resolve(kind, app_id, viewer.map(|person| person.id)).await.unwrap().path.into()
}

async fn in_store(ctx: &Ctx, person: &TestUser, app_id: &str) -> bool {
    let listed: ListMiniAppsResponse =
        call(ctx, "ListMiniApps", person, &ListMiniAppsRequest::default()).await.expect("listed");
    listed.mini_apps.iter().any(|app| app.app_id == app_id)
}

#[tokio::test]
async fn an_adults_only_mini_app_is_not_there_under_18_or_without_a_birthdate() {
    let ctx = start().await;
    let (dana, mod_) =
        (ctx.app.user_aged("dana", Some(16)).await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let adult = ctx.app.user_aged("adult", Some(18)).await;
    let young = [ctx.app.user_aged("teen", Some(17)).await, ctx.app.user_aged("unsaid", None).await];
    let app_id = approved(&ctx, &dana, &mod_, &["profile"]).await;
    for person in &young {
        use_it(&ctx, person, &app_id).await.unwrap();
        grant(&ctx, person, &app_id, &["profile"]).await.unwrap();
    }
    use_it(&ctx, &adult, &app_id).await.unwrap();
    let page = format!("/miniapps/{app_id}");
    assert_eq!(subject_path(&ctx, Some(&young[0]), &app_id).await, page);
    assert_eq!(subject_path(&ctx, None, &app_id).await, page);

    // Its developer marks it: reviewed like the rest of the manifest, and unset keeps it.
    let marked = SetMiniAppManifestRequest { adults_only: Some(true), ..manifest(&app_id, LAUNCH_URL, &["profile"]) };
    set(&ctx, &dana, &marked).await;
    let draft = set(&ctx, &dana, &manifest(&app_id, LAUNCH_URL, &["profile"])).await;
    assert!(draft.draft.as_option().unwrap().adults_only);
    assert!(in_store(&ctx, &young[0], &app_id).await, "the approved copy is as it was");
    submit(&ctx, &dana, &app_id).await.unwrap();
    review(&ctx, &mod_, &app_id, draft.revision, true, "").await.unwrap();

    for person in &young {
        assert!(!in_store(&ctx, person, &app_id).await);
        assert!(mine(&ctx, person).await.is_empty());
        assert_eq!(open(&ctx, person, &app_id).await.unwrap_err().reason, "ADULTS_ONLY");
        assert_eq!(use_it(&ctx, person, &app_id).await.unwrap_err().reason, "ADULTS_ONLY");
        assert_eq!(grant(&ctx, person, &app_id, &["profile"]).await.unwrap_err().reason, "ADULTS_ONLY");
        let people = GetMiniAppPeopleRequest {
            app_id: app_id.clone(),
            user_ids: vec![person.id.to_string()],
            ..Default::default()
        };
        let refused = call::<_, GetMiniAppPeopleResponse>(&ctx, "GetMiniAppPeople", person, &people).await;
        assert_eq!(refused.unwrap_err().reason, "ADULTS_ONLY", "what was granted before opens nothing");
        assert_eq!(subject_path(&ctx, Some(person), &app_id).await, "/developers/authorized", "no page they can open");
    }
    assert_eq!(subject_path(&ctx, None, &app_id).await, "/developers/authorized");
    // An adult, and whoever made it, have it as before.
    for person in [&adult, &dana] {
        assert!(in_store(&ctx, person, &app_id).await);
        assert!(open(&ctx, person, &app_id).await.unwrap().mini_app.into_option().unwrap().adults_only);
        assert_eq!(subject_path(&ctx, Some(person), &app_id).await, page);
    }
    assert_eq!(mine(&ctx, &adult).await, [app_id]);
}

#[tokio::test]
async fn every_token_is_told_the_same_of_the_store() {
    let ctx = start().await;
    let (dana, mod_) =
        (ctx.app.user_aged("dana", Some(30)).await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let (adult, unsaid) = (ctx.app.user_aged("adult", Some(18)).await, ctx.app.user_aged("unsaid", None).await);
    let blocker = ctx.app.user_aged("blocker", Some(18)).await;
    let word = format!("w{}", &Uuid::now_v7().simple().to_string()[24..]);
    let open_to_all = approved_named(&ctx, &dana, &mod_, &format!("{word} 割り勘")).await;
    let for_adults = approved_named(&ctx, &dana, &mod_, &format!("{word} 飲み会")).await;
    mark(&ctx, &mod_, &for_adults, true).await.unwrap();
    // The adult uses both, the owner has a draft, and somebody blocked the developer.
    for app_id in [&open_to_all, &for_adults] {
        use_it(&ctx, &adult, app_id).await.unwrap();
    }
    let asking = approved(&ctx, &dana, &mod_, &["profile"]).await;
    use_it(&ctx, &adult, &asking).await.unwrap();
    grant(&ctx, &adult, &asking, &["profile"]).await.unwrap();
    developer_mode(&ctx, &dana, true).await;
    block(&ctx, &blocker, &dana).await;

    let mut told = Vec::new();
    for person in [&adult, &unsaid, &dana, &blocker] {
        // A scope of another domain: none is needed.
        let token = with_token(person, &personal_token(&ctx, person, &["emoji:read"]).await.1);
        let listed = store(&ctx, &token, &word, 0, "").await.unwrap();
        assert_eq!(ids(&listed), [open_to_all.as_str()]);
        let one = open(&ctx, &token, &asking).await.unwrap();
        assert!(one.granted_scopes.is_empty() && !one.mine, "nothing of the person: {one:?}");
        assert_eq!(one.mini_app.as_option().unwrap().app_id, asking);

        // For adults only, a draft and one that never was: one answer.
        let missing = open(&ctx, &token, &Uuid::now_v7().to_string()).await.unwrap_err();
        assert_eq!(missing.reason, "MINI_APP_NOT_FOUND");
        for refused in [open(&ctx, &token, &for_adults).await, open_draft(&ctx, &token, &asking).await] {
            let refused = refused.unwrap_err();
            assert_eq!((&refused.code, &refused.reason), (&missing.code, &missing.reason));
            assert_eq!(refused.message, missing.message);
        }
        for method in ["ListMyMiniApps", "OpenMiniApp", "GrantMiniApp", "AuthorizeMiniApp", "RemoveMiniApp"] {
            let request = serde_json::json!({});
            let refused = call::<_, serde_json::Value>(&ctx, method, &token, &request).await.unwrap_err();
            assert_eq!(refused.reason, "SESSION_REQUIRED", "{method}");
        }
        told.push((listed, one));
    }
    assert!(told.windows(2).all(|pair| pair[0] == pair[1]), "{told:?}");

    // Their sessions see what they saw before.
    assert_eq!(ids(&store(&ctx, &adult, &word, 0, "").await.unwrap()), [for_adults.as_str(), open_to_all.as_str()]);
    assert_eq!(ids(&store(&ctx, &unsaid, &word, 0, "").await.unwrap()), [open_to_all.as_str()]);
    assert_eq!(open(&ctx, &unsaid, &for_adults).await.unwrap_err().reason, "ADULTS_ONLY");
    assert!(store(&ctx, &blocker, &word, 0, "").await.unwrap().mini_apps.is_empty());
    let own = open(&ctx, &adult, &asking).await.unwrap();
    assert_eq!((own.granted_scopes, own.mine), (vec!["profile".to_owned()], true));
    open_draft(&ctx, &dana, &asking).await.expect("the owner's draft");
}

/// Page by page, and by the address of each: what is not in the store leaves no trace in any token's answers, a
/// bot's and the developer's own included.
#[tokio::test]
async fn no_token_learns_of_what_is_not_in_the_store() {
    let ctx = start().await;
    let (dana, mod_) =
        (ctx.app.user_aged("dana", Some(30)).await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let (adult, unsaid) = (ctx.app.user_aged("adult", Some(18)).await, ctx.app.user_aged("unsaid", None).await);
    let word = format!("w{}", &Uuid::now_v7().simple().to_string()[24..]);
    let named = async |name: &str| approved_named(&ctx, &dana, &mod_, &format!("{word} {name}")).await;
    let older = named("割り勘").await;
    let for_adults = named("飲み会").await;
    mark(&ctx, &mod_, &for_adults, true).await.unwrap();
    let taken = named("にせもの").await;
    take_down(&ctx, &mod_, &taken, "spam").await.unwrap();
    let newer = named("日程調整").await;
    let waiting = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await.id;
    set(
        &ctx,
        &dana,
        &SetMiniAppManifestRequest { name: format!("{word} 審査中"), ..manifest(&waiting, LAUNCH_URL, &[]) },
    )
    .await;
    submit(&ctx, &dana, &waiting).await.unwrap();

    let bot = crate::bots::create_bot(&ctx, &dana, "Helper").await;
    let mut tokens = vec![with_token(&dana, &crate::bots::bot_token(&ctx, &dana, &bot, &["emoji:read"]).await.1)];
    for person in [&dana, &adult, &unsaid] {
        tokens.push(with_token(person, &personal_token(&ctx, person, &["emoji:read"]).await.1));
    }
    let mut told = Vec::new();
    for token in &tokens {
        let first = store(&ctx, token, &word, 1, "").await.unwrap();
        let next = first.page.as_option().unwrap().next_cursor.clone();
        let second = store(&ctx, token, &word, 1, &next).await.unwrap();
        assert_eq!((ids(&first), ids(&second)), (vec![newer.as_str()], vec![older.as_str()]), "no gap between them");
        assert!(!second.page.as_option().unwrap().has_more, "and none after them");
        let missing = open(&ctx, token, &Uuid::now_v7().to_string()).await.unwrap_err();
        assert_eq!(missing.reason, "MINI_APP_NOT_FOUND");
        for app_id in [&for_adults, &taken, &waiting] {
            let refused = open(&ctx, token, app_id).await.unwrap_err();
            assert_eq!(
                (&refused.code, &refused.reason, &refused.message),
                (&missing.code, &missing.reason, &missing.message)
            );
        }
        told.push((first, second));
    }
    assert!(told.windows(2).all(|pair| pair[0] == pair[1]), "{told:?}");

    // A suspended person's token reads nothing, the store included.
    ctx.app.identity.set_banned(adult.id, Some("spam")).await.unwrap();
    ctx.dev.on_account_event(&event("identity.user.banned", serde_json::json!({ "user_id": adult.id }))).await.unwrap();
    assert_eq!(store(&ctx, &tokens[2], &word, 0, "").await.unwrap_err().reason, "TOKEN_REVOKED");
    assert_eq!(open(&ctx, &tokens[2], &older).await.unwrap_err().reason, "TOKEN_REVOKED");
}

#[tokio::test]
async fn a_token_that_used_up_the_store_leaves_the_others_and_the_person_theirs() {
    let ctx = start().await;
    let eve = ctx.app.user("eve").await;
    let (busy, other) = (
        with_token(&eve, &personal_token(&ctx, &eve, &["emoji:read"]).await.1),
        with_token(&eve, &personal_token(&ctx, &eve, &["emoji:read"]).await.1),
    );
    let word = Uuid::now_v7().simple().to_string();
    for _ in 0..120 {
        store(&ctx, &busy, &word, 0, "").await.unwrap();
    }
    assert_eq!(store(&ctx, &busy, &word, 0, "").await.unwrap_err().reason, "RATE_LIMITED");
    store(&ctx, &other, &word, 0, "").await.expect("another credential of the same person");
    store(&ctx, &eve, &word, 0, "").await.expect("the person");
}

#[tokio::test]
async fn staff_mark_a_mini_app_adults_only_whatever_its_manifest_says() {
    let ctx = start().await;
    let (dana, mod_) = (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let teen = ctx.app.user_aged("teen", Some(17)).await;
    let app_id = approved(&ctx, &dana, &mod_, &[]).await;
    assert_eq!(mark(&ctx, &teen, &app_id, true).await.unwrap_err().reason, "FORBIDDEN");
    let own = approved(&ctx, &mod_, &ctx.app.user_with_roles("mod2", &["moderator"]).await, &[]).await;
    assert_eq!(mark(&ctx, &mod_, &own, true).await.unwrap_err().reason, "OWN_APP");

    assert!(mark(&ctx, &mod_, &app_id, true).await.unwrap().marked_adults_only);
    mark(&ctx, &mod_, &app_id, true).await.expect("again changes nothing");
    assert_eq!(open(&ctx, &teen, &app_id).await.unwrap_err().reason, "ADULTS_ONLY");
    // The developer cannot take it off, and is told once that it is there.
    let edit =
        set(&ctx, &dana, &SetMiniAppManifestRequest { adults_only: Some(false), ..manifest(&app_id, LAUNCH_URL, &[]) })
            .await;
    assert!(edit.marked_adults_only);
    assert_eq!(ctx.notifications(dana.id, "dev.mini_app_marked").await.len(), 1);

    mark(&ctx, &mod_, &app_id, false).await.unwrap();
    open(&ctx, &teen, &app_id).await.expect("open to everybody again");
}

pub(crate) async fn take_down(ctx: &Ctx, by: &TestUser, app_id: &str, reason: &str) -> Result<MiniAppReview, RpcError> {
    let request = TakeDownMiniAppRequest { app_id: app_id.into(), reason: reason.into(), ..Default::default() };
    let answer: TakeDownMiniAppResponse = call(ctx, "TakeDownMiniApp", by, &request).await?;
    Ok(answer.review.into_option().unwrap())
}

/// What the job that waits for the mini app does, to its end.
pub(crate) async fn clear(ctx: &Ctx, app_id: &str) {
    let payload: Option<serde_json::Value> =
        sqlx::query_scalar("SELECT payload::jsonb FROM graphile_worker._private_jobs WHERE key = $1")
            .bind(format!("{}:{app_id}", ClearMiniApp::KIND.name()))
            .fetch_optional(&ctx.app.core.db)
            .await
            .unwrap();
    let job: ClearMiniAppJob = serde_json::from_value(payload.expect("a job that waits")).unwrap();
    while ctx.dev.clear_mini_app(&job).await.unwrap() {}
}

/// The mini app `app_id` as staff see it in `list`, if it is there.
async fn in_list(ctx: &Ctx, staff: &TestUser, list: MiniAppReviewList, app_id: &str) -> Option<MiniAppReview> {
    let mut cursor = String::new();
    loop {
        let request = ListMiniAppReviewsRequest {
            list: list.into(),
            page: tokuly_proto::common::PageRequest { cursor, limit: 100, ..Default::default() }.into(),
            ..Default::default()
        };
        let listed: ListMiniAppReviewsResponse =
            call(ctx, "ListMiniAppReviews", staff, &request).await.expect("listed");
        if let Some(found) = listed.reviews.into_iter().find(|review| review.app_id == app_id) {
            return Some(found);
        }
        cursor = listed.page.into_option().map(|page| page.next_cursor).unwrap_or_default();
        if cursor.is_empty() {
            return None;
        }
    }
}

#[tokio::test]
async fn one_taken_down_opens_for_nobody_until_a_changed_one_is_approved() {
    use MiniAppReviewList::{
        MINI_APP_REVIEW_LIST_PUBLISHED as PUBLISHED, MINI_APP_REVIEW_LIST_TAKEN_DOWN as TAKEN_DOWN,
        MINI_APP_REVIEW_LIST_WAITING as WAITING,
    };
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app_id = approved(&ctx, &dana, &mod_, &["profile"]).await;
    grant(&ctx, &eve, &app_id, &["profile"]).await.unwrap();
    assert!(in_list(&ctx, &mod_, PUBLISHED, &app_id).await.is_some());
    // An update waits beside it.
    set(&ctx, &dana, &manifest(&app_id, "https://warikan.example/next", &["profile"])).await;
    submit(&ctx, &dana, &app_id).await.unwrap();

    assert_eq!(take_down(&ctx, &eve, &app_id, "x").await.unwrap_err().reason, "FORBIDDEN");
    assert_eq!(take_down(&ctx, &mod_, &app_id, " ").await.unwrap_err().reason, "REVIEW_NOTE_REQUIRED");
    let own = approved(&ctx, &mod_, &ctx.app.user_with_roles("mod2", &["moderator"]).await, &[]).await;
    assert_eq!(take_down(&ctx, &mod_, &own, "x").await.unwrap_err().reason, "OWN_APP");
    let taken = take_down(&ctx, &mod_, &app_id, "にせのログイン画面が出る").await.unwrap();
    assert_eq!(taken.state.as_known(), Some(MiniAppReviewState::MINI_APP_REVIEW_STATE_TAKEN_DOWN));
    assert!(taken.live.as_option().is_none());

    assert_eq!(open(&ctx, &eve, &app_id).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
    assert!(!in_store(&ctx, &eve, &app_id).await);
    assert_eq!(take_down(&ctx, &mod_, &app_id, "x").await.unwrap_err().reason, "MINI_APP_NOT_FOUND", "nothing is left");
    assert!(in_list(&ctx, &mod_, PUBLISHED, &app_id).await.is_none());
    assert!(in_list(&ctx, &mod_, WAITING, &app_id).await.is_none(), "the update does not wait any more");
    assert!(in_list(&ctx, &mod_, TAKEN_DOWN, &app_id).await.is_some());

    // Its developer is told why, once, and changes it before it is reviewed again.
    assert_eq!(ctx.notifications(dana.id, "dev.mini_app_taken_down").await.len(), 1);
    let request = GetMiniAppReviewRequest { app_id: app_id.clone(), ..Default::default() };
    let seen: GetMiniAppReviewResponse = call(&ctx, "GetMiniAppReview", &dana, &request).await.unwrap();
    let seen = seen.review.into_option().unwrap();
    assert_eq!(seen.review_note, "にせのログイン画面が出る");
    assert!(seen.decisions.is_empty(), "who decided is for staff");
    assert_eq!(submit(&ctx, &dana, &app_id).await.unwrap_err().reason, "MINI_APP_UNCHANGED");
    let fixed = set(&ctx, &dana, &manifest(&app_id, LAUNCH_URL, &["profile"])).await;
    submit(&ctx, &dana, &app_id).await.unwrap();
    let waiting = in_list(&ctx, &mod_, WAITING, &app_id).await.expect("waits again");
    let kinds: Vec<_> = waiting.decisions.iter().filter_map(|decision| decision.kind.as_known()).collect();
    assert_eq!(
        kinds,
        [MiniAppDecisionKind::MINI_APP_DECISION_KIND_TAKEN_DOWN, MiniAppDecisionKind::MINI_APP_DECISION_KIND_APPROVED]
    );
    assert_eq!(waiting.decisions[0].moderator.as_option().unwrap().id, mod_.id.to_string());
    review(&ctx, &mod_, &app_id, fixed.revision, true, "").await.unwrap();
    assert!(open(&ctx, &eve, &app_id).await.unwrap().granted_scopes.is_empty(), "it asks again");
}

#[tokio::test]
async fn what_staff_decided_outlives_the_mini_app_but_not_its_application() {
    let ctx = start().await;
    let (dana, mod_) = (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let app_id = approved(&ctx, &dana, &mod_, &[]).await;
    mark(&ctx, &mod_, &app_id, true).await.unwrap();
    take_down(&ctx, &mod_, &app_id, "spam").await.unwrap();
    let request = DeleteMiniAppRequest { app_id: app_id.clone(), ..Default::default() };
    call::<_, DeleteMiniAppResponse>(&ctx, "DeleteMiniApp", &dana, &request).await.unwrap();

    set(&ctx, &dana, &manifest(&app_id, LAUNCH_URL, &[])).await;
    submit(&ctx, &dana, &app_id).await.unwrap();
    let again = in_list(&ctx, &mod_, MiniAppReviewList::MINI_APP_REVIEW_LIST_WAITING, &app_id).await.unwrap();
    assert_eq!(again.decisions.len(), 3, "taken out and put back, the record is the same");
    assert!(again.marked_adults_only, "and so is the mark");
    mark(&ctx, &mod_, &app_id, false).await.unwrap();
    call::<_, DeleteMiniAppResponse>(&ctx, "DeleteMiniApp", &dana, &request).await.unwrap();
    assert!(!set(&ctx, &dana, &manifest(&app_id, LAUNCH_URL, &[])).await.marked_adults_only);
}

#[tokio::test]
async fn a_sign_in_from_before_a_takedown_does_not_come_back_with_the_mini_app() {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    grant(&ctx, &eve, &app.id, &["profile", "account"]).await.unwrap();
    let (verifier, challenge) = pkce();
    let access = redeem(&ctx, &app, &sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap(), &verifier).await.json()
        ["access_token"]
        .as_str()
        .unwrap()
        .to_owned();
    let code = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
    let inactive = serde_json::json!({ "active": false });
    assert_eq!(introspect(&ctx, &app, &access).await.json()["active"], true);

    take_down(&ctx, &mod_, &app.id, "spam").await.unwrap();
    assert_eq!(introspect(&ctx, &app, &access).await.json(), inactive);
    let fixed = set(&ctx, &dana, &manifest(&app.id, LAUNCH_URL, &["profile", "account"])).await;
    submit(&ctx, &dana, &app.id).await.unwrap();
    review(&ctx, &mod_, &app.id, fixed.revision, true, "").await.unwrap();
    assert_eq!(introspect(&ctx, &app, &access).await.json(), inactive, "eve was not asked again yet");
    assert_eq!(redeem(&ctx, &app, &code, &verifier).await.error(), "invalid_grant");
}

/// An update that waits is found by the name it is shown under, which is the new one.
#[tokio::test]
async fn staff_find_a_renamed_update_by_its_new_name() {
    let ctx = start().await;
    let (dana, mod_) = (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let app_id = approved(&ctx, &dana, &mod_, &[]).await;
    let word = &Uuid::new_v4().simple().to_string()[..12];
    let renamed = SetMiniAppManifestRequest { name: format!("New {word}"), ..manifest(&app_id, LAUNCH_URL, &[]) };
    set(&ctx, &dana, &renamed).await;
    submit(&ctx, &dana, &app_id).await.unwrap();
    for (list, found) in
        [(MiniAppReviewList::MINI_APP_REVIEW_LIST_WAITING, 1), (MiniAppReviewList::MINI_APP_REVIEW_LIST_PUBLISHED, 0)]
    {
        let request = ListMiniAppReviewsRequest { list: list.into(), query: word.to_uppercase(), ..Default::default() };
        let listed: ListMiniAppReviewsResponse = call(&ctx, "ListMiniAppReviews", &mod_, &request).await.unwrap();
        assert_eq!(listed.reviews.len(), found, "{list:?}");
    }
}

fn command(name: &str, path: &str) -> MiniAppCommand {
    MiniAppCommand {
        name: name.into(),
        description: "金額をみんなで割る".into(),
        path: path.into(),
        ..Default::default()
    }
}

#[tokio::test]
async fn commands_are_reviewed_with_the_rest_and_reach_only_who_can_open_the_mini_app() {
    let ctx = start().await;
    let (dana, mod_, eve) = (
        ctx.app.user("dana").await,
        ctx.app.user_with_roles("mod", &["moderator"]).await,
        ctx.app.user_aged("eve", None).await,
    );
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    let with = |commands: Vec<MiniAppCommand>| SetMiniAppManifestRequest {
        commands: MiniAppCommandList { commands, ..Default::default() }.into(),
        ..manifest(&app.id, LAUNCH_URL, &[])
    };
    let names = async || -> Vec<String> {
        let request = ListMyMiniAppsRequest::default();
        let listed: ListMyMiniAppsResponse = call(&ctx, "ListMyMiniApps", &eve, &request).await.unwrap();
        listed.mini_apps.into_iter().flat_map(|one| one.commands).map(|command| command.name).collect()
    };
    let approve = async |revision: i32| {
        submit(&ctx, &dana, &app.id).await.unwrap();
        review(&ctx, &mod_, &app.id, revision, true, "").await.unwrap();
    };

    let first = set(&ctx, &dana, &with(vec![command("warikan", "/split?by=person"), command("kanji-2", "/")])).await;
    approve(first.revision).await;
    use_it(&ctx, &eve, &app.id).await.unwrap();
    assert_eq!(names().await, ["warikan", "kanji-2"], "in the developer's order");

    // An edit waits for its review; one that says nothing about them keeps them; an empty list removes them.
    set(&ctx, &dana, &with(vec![command("split", "/split")])).await;
    let kept = set(&ctx, &dana, &manifest(&app.id, LAUNCH_URL, &[])).await;
    assert_eq!(kept.draft.as_option().unwrap().commands, [command("split", "/split")]);
    assert_eq!(kept.live.as_option().unwrap().commands.len(), 2, "the approved copy has its own");
    assert_eq!(names().await, ["warikan", "kanji-2"]);
    approve(kept.revision).await;
    assert_eq!(names().await, ["split"]);
    let none = set(&ctx, &dana, &with(vec![])).await;
    assert!(none.draft.as_option().unwrap().commands.is_empty());

    // Marked adults only, it offers nothing to someone without a birthdate; taken down, to nobody.
    mark(&ctx, &mod_, &app.id, true).await.unwrap();
    assert!(names().await.is_empty());
    mark(&ctx, &mod_, &app.id, false).await.unwrap();
    assert_eq!(names().await, ["split"]);
    let down =
        TakeDownMiniAppRequest { app_id: app.id.clone(), reason: "広告ばかり".into(), ..Default::default() };
    let taken: TakeDownMiniAppResponse = call(&ctx, "TakeDownMiniApp", &mod_, &down).await.unwrap();
    assert!(taken.review.as_option().unwrap().live.as_option().is_none());
    assert!(names().await.is_empty());
}

#[tokio::test]
async fn a_command_is_a_name_a_line_and_a_path_of_the_mini_app() {
    let ctx = start().await;
    let dana = ctx.app.user("dana").await;
    let app = create_app(&ctx, &dana, &["notes:read"], AppClientType::APP_CLIENT_TYPE_PUBLIC).await;
    let described = |text: &str| MiniAppCommand { description: text.into(), ..command("warikan", "/") };
    let many = |count: usize| (0..count).map(|n| command(&format!("c{n}"), "/")).collect::<Vec<_>>();
    let name = |name: &str| vec![command(name, "/")];
    let path = |path: &str| vec![command("warikan", path)];
    const NAME: &str = "MINI_APP_COMMAND_NAME_INVALID";
    const PATH: &str = "MINI_APP_COMMAND_PATH_INVALID";
    const DESCRIPTION: &str = "MINI_APP_COMMAND_DESCRIPTION_INVALID";
    for (commands, refused) in [
        (many(10), None),
        (many(11), Some("TOO_MANY_MINI_APP_COMMANDS")),
        (vec![command("a", "/"), command("a", "/b")], Some("MINI_APP_COMMAND_REPEATED")),
        (name(&"a".repeat(32)), None),
        (name(&"a".repeat(33)), Some(NAME)),
        (name(""), Some(NAME)),
        (name("Warikan"), Some(NAME)),
        (name("割り勘"), Some(NAME)),
        (name("a b"), Some(NAME)),
        (name("a\n"), Some(NAME)),
        (path("/割り勘/?by=person#top"), None),
        (path(""), Some(PATH)),
        (path("split"), Some(PATH)),
        (path("//evil.example/"), Some(PATH)),
        (path("/\\evil.example"), Some(PATH)),
        (path("/\t/evil.example"), Some(PATH)),
        (path("https://evil.example/"), Some(PATH)),
        (path(&format!("/{}", "a".repeat(500))), Some(PATH)),
        (vec![described(&"あ".repeat(100))], None),
        (vec![described(&"あ".repeat(101))], Some(DESCRIPTION)),
        (vec![described(" ")], Some(DESCRIPTION)),
        (vec![described("a\nb")], Some(DESCRIPTION)),
    ] {
        let request = SetMiniAppManifestRequest {
            commands: MiniAppCommandList { commands, ..Default::default() }.into(),
            ..manifest(&app.id, LAUNCH_URL, &[])
        };
        let answer = call::<_, SetMiniAppManifestResponse>(&ctx, "SetMiniAppManifest", &dana, &request).await;
        assert_eq!(answer.err().map(|e| e.reason).as_deref(), refused, "{:?}", request.commands);
    }
}
