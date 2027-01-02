//! One application, two consents: what a person allowed its website on the
//! consent screen, and what they allowed its mini app inside it. Each ends by
//! itself, with exactly what was issued from it.
use tokuly_dev::mini_app_consents::ClearMiniAppJob;
use tokuly_proto::dev::*;
use tokuly_testkit::TestUser;

use crate::{common::*, mini_app_authorization::*, mini_apps::*};

/// What an application holds for a person from one of the two: a token pair
/// and a code not redeemed yet.
struct Held {
    access: String,
    refresh: String,
    code: String,
    verifier: String,
}

async fn from_the_website(w: &World, person: &TestUser, app: &OAuthApp, scope: &str) -> Held {
    let (access, refresh) = obtain_tokens(&w.ctx, person, app, scope).await;
    let (code, verifier) = authorize(&w.ctx, person, app, scope).await;
    Held { access, refresh, code, verifier }
}

async fn from_the_mini_app(w: &World, person: &TestUser, app: &OAuthApp, scopes: &[&str]) -> Held {
    grant(&w.ctx, person, &app.id, scopes).await.expect("allowed");
    let (verifier, challenge) = pkce();
    let code = async || authorize_it(&w.ctx, person, &app.id, scopes, &challenge).await.expect("authorised").code;
    let tokens = redeem(&w.ctx, app, &code().await, &verifier).await;
    let refresh = tokens.json()["refresh_token"].as_str().expect("a server keeps a refresh token").to_owned();
    Held { access: access(&tokens), refresh, code: code().await, verifier }
}

async fn renew(w: &World, app: &OAuthApp, refresh: &str) -> HttpReply {
    w.ctx.form("/oauth/token", app.basic(), &[("grant_type", "refresh_token"), ("refresh_token", refresh)]).await
}

impl Held {
    /// A renewed pair belongs to the consent the first one came from.
    async fn renewed(self, w: &World, app: &OAuthApp) -> Self {
        let tokens = renew(w, app, &self.refresh).await;
        let refresh = tokens.json()["refresh_token"].as_str().expect("rotated").to_owned();
        Self { access: access(&tokens), refresh, ..self }
    }

    async fn is_over(&self, w: &World, person: &TestUser, app: &OAuthApp, why: &str) {
        w.is_over(person, &self.access, why).await;
        assert_eq!(renew(w, app, &self.refresh).await.error(), "invalid_grant", "{why}: the refresh token");
        assert_eq!(redeem(&w.ctx, app, &self.code, &self.verifier).await.error(), "invalid_grant", "{why}: the code");
    }

    async fn of_the_website_stands(&self, w: &World, person: &TestUser, app: &OAuthApp, why: &str) {
        whoami(&w.ctx, &with_token(person, &self.access)).await.unwrap_or_else(|e| panic!("{why}: {e:?}"));
        assert_eq!(renew(w, app, &self.refresh).await.status, 200, "{why}: the refresh token");
        assert_eq!(exchange(&w.ctx, app, &self.code, &self.verifier).await.status, 200, "{why}: the code");
    }
}

async fn authorized(w: &World, person: &TestUser) -> Vec<(String, Vec<String>)> {
    let listed: ListAuthorizedAppsResponse = w
        .ctx
        .app
        .call(
            &format!("{AUTHORIZATION_SERVICE}/ListAuthorizedApps"),
            Some(person),
            &ListAuthorizedAppsRequest::default(),
        )
        .await
        .unwrap();
    let scopes = |app: &AuthorizedApp| app.scopes.iter().map(|scope| scope.scope.clone()).collect();
    listed.apps.iter().map(|app| (app.app.as_option().unwrap().id.clone(), scopes(app))).collect()
}

#[tokio::test]
async fn the_end_of_a_mini_app_signs_nobody_out_of_the_website() {
    let w = world().await;
    for end in ["taken down", "deleted", "moved", "for adults only"] {
        let teen = w.ctx.app.user_aged("teen", Some(17)).await;
        let app = w.mini_app(&["identity:read", "account"], CONFIDENTIAL).await;
        let website = from_the_website(&w, &teen, &app, "notes:read").await.renewed(&w, &app).await;
        let mini_app = from_the_mini_app(&w, &teen, &app, &["identity:read", "account"]).await.renewed(&w, &app).await;
        w.me(&teen, &mini_app.access).await.expect(end);
        match end {
            "taken down" => drop(take_down(&w.ctx, &w.mod_, &app.id, "spam").await.unwrap()),
            "deleted" => {
                let request = DeleteMiniAppRequest { app_id: app.id.clone(), ..Default::default() };
                let _: DeleteMiniAppResponse = call(&w.ctx, "DeleteMiniApp", &w.dana, &request).await.unwrap();
            }
            "moved" => {
                w.approve(&manifest(&app.id, "https://elsewhere.example/", &["identity:read", "account"])).await;
            }
            _ => drop(mark(&w.ctx, &w.mod_, &app.id, true).await.unwrap()),
        }
        mini_app.is_over(&w, &teen, &app, end).await;
        website.of_the_website_stands(&w, &teen, &app, end).await;
        assert_eq!(authorized(&w, &teen).await, [(app.id.clone(), vec!["notes:read".to_owned()])], "{end}");
        if end == "moved" {
            assert_eq!(to_allow(&w.ctx, &teen, &app.id, &["identity:read"]).await, ["identity:read"], "another party");
        }
    }
}

#[tokio::test]
async fn a_person_withdraws_an_application_whole() {
    let w = world().await;
    let app = w.mini_app(&["identity:read"], CONFIDENTIAL).await;
    let website = from_the_website(&w, &w.eve, &app, "notes:read").await;
    let mini_app = from_the_mini_app(&w, &w.eve, &app, &["identity:read"]).await;
    assert_eq!(
        authorized(&w, &w.eve).await,
        [(app.id.clone(), vec!["identity:read".to_owned(), "notes:read".to_owned()])],
        "one application, with all it may do"
    );
    assert_eq!(w.ctx.notifications(w.eve.id, "dev.app_authorized").await.len(), 1, "told once about one application");
    let request = ListAppUsersRequest { app_id: app.id.clone(), ..Default::default() };
    let users: ListAppUsersResponse =
        w.ctx.app.call(&format!("{APP_SERVICE}/ListAppUsers"), Some(&w.dana), &request).await.unwrap();
    assert_eq!(users.users.len(), 1);
    let mut scopes = users.users[0].scopes.clone();
    scopes.sort();
    assert_eq!(scopes, ["identity:read", "notes:read"]);
    let request = GetAppRequest { app_id: app.id.clone(), ..Default::default() };
    let got: GetAppResponse = w.ctx.app.call(&format!("{APP_SERVICE}/GetApp"), Some(&w.dana), &request).await.unwrap();
    assert_eq!(got.app.as_option().unwrap().user_count, 1);

    let request = RevokeAuthorizedAppRequest { app_id: app.id.clone(), ..Default::default() };
    let _: RevokeAuthorizedAppResponse =
        w.ctx.app.call(&format!("{AUTHORIZATION_SERVICE}/RevokeAuthorizedApp"), Some(&w.eve), &request).await.unwrap();
    mini_app.is_over(&w, &w.eve, &app, "withdrawn").await;
    assert!(whoami(&w.ctx, &with_token(&w.eve, &website.access)).await.is_err());
    assert_eq!(renew(&w, &app, &website.refresh).await.error(), "invalid_grant");
    assert_eq!(exchange(&w.ctx, &app, &website.code, &website.verifier).await.error(), "invalid_grant");
    assert!(authorized(&w, &w.eve).await.is_empty());
}

#[tokio::test]
async fn an_added_scope_is_asked_for_and_voids_nobody() {
    let w = world().await;
    let app = w.mini_app(&["identity:read", "profile"], CONFIDENTIAL).await;
    let held = from_the_mini_app(&w, &w.eve, &app, &["identity:read"]).await;
    grant(&w.ctx, &w.eve, &app.id, &["profile"]).await.unwrap();
    w.approve(&manifest(&app.id, LAUNCH_URL, &["identity:read", "profile", "chat:read"])).await;

    w.me(&w.eve, &held.access).await.expect("the token stands");
    assert_eq!(open(&w.ctx, &w.eve, &app.id).await.unwrap().granted_scopes, ["identity:read", "profile"]);
    assert!(to_allow(&w.ctx, &w.eve, &app.id, &["identity:read"]).await.is_empty(), "asked once is enough");
    assert_eq!(to_allow(&w.ctx, &w.eve, &app.id, &["identity:read", "chat:read"]).await, ["chat:read"]);
    let held = held.renewed(&w, &app).await;
    assert_eq!(redeem(&w.ctx, &app, &held.code, &held.verifier).await.status, 200, "and so does the code");
}

#[tokio::test]
async fn a_removed_scope_leaves_the_consent_and_ends_what_carries_it() {
    let w = world().await;
    // The website asks for the same scope by itself.
    let app = create_app(&w.ctx, &w.dana, &["chat:write"], CONFIDENTIAL).await;
    w.approve(&manifest(&app.id, LAUNCH_URL, &["identity:read", "chat:write"])).await;
    let website = from_the_website(&w, &w.eve, &app, "chat:write").await;
    let without = from_the_mini_app(&w, &w.eve, &app, &["identity:read"]).await;
    let with = from_the_mini_app(&w, &w.eve, &app, &["identity:read", "chat:write"]).await;

    w.approve(&manifest(&app.id, LAUNCH_URL, &["identity:read", "chat:read"])).await;
    with.is_over(&w, &w.eve, &app, "it carries a scope that is gone").await;
    w.me(&w.eve, &without.access).await.expect("it carries nothing that went");
    assert_eq!(renew(&w, &app, &without.refresh).await.status, 200);
    assert_eq!(redeem(&w.ctx, &app, &without.code, &without.verifier).await.status, 200);
    website.of_the_website_stands(&w, &w.eve, &app, "asked for on the consent screen").await;
    assert!(
        to_allow(&w.ctx, &w.eve, &app.id, &["identity:read", "chat:read"]).await.is_empty(),
        "reading was part of what they allowed"
    );

    // Asked for again, it is a new question.
    w.approve(&manifest(&app.id, LAUNCH_URL, &["identity:read", "chat:write"])).await;
    assert_eq!(to_allow(&w.ctx, &w.eve, &app.id, &["identity:read", "chat:write"]).await, ["chat:write"]);
    // With nothing left of what they allowed, there is no consent.
    w.approve(&manifest(&app.id, LAUNCH_URL, &["notes:read"])).await;
    assert_eq!(authorized(&w, &w.eve).await, [(app.id.clone(), vec!["chat:write".to_owned()])]);
    w.is_over(&w.eve, &without.access, "nothing of it is asked for").await;
}

#[tokio::test]
async fn the_draft_and_the_approved_copy_end_apart() {
    let w = world().await;
    let app = w.mini_app(&["identity:read"], CONFIDENTIAL).await;
    developer_mode(&w.ctx, &w.dana, true).await;
    let approved = from_the_mini_app(&w, &w.dana, &app, &["identity:read"]).await;
    grant_draft(&w.ctx, &w.dana, &app.id, &["identity:read"]).await.unwrap();
    let (verifier, challenge) = pkce();
    let request = AuthorizeMiniAppRequest {
        app_id: app.id.clone(),
        code_challenge: challenge,
        draft: true,
        scopes: vec!["identity:read".into()],
        ..Default::default()
    };
    let code = call::<_, AuthorizeMiniAppResponse>(&w.ctx, "AuthorizeMiniApp", &w.dana, &request).await.unwrap().code;
    let draft = redeem(&w.ctx, &app, &code, &verifier).await;
    take_down(&w.ctx, &w.mod_, &app.id, "spam").await.unwrap();
    approved.is_over(&w, &w.dana, &app, "taken down").await;
    w.me(&w.dana, &access(&draft)).await.expect("its owner still tries the draft");
    let renewed = renew(&w, &app, draft.json()["refresh_token"].as_str().unwrap()).await;
    w.me(&w.dana, &access(&renewed)).await.expect("renewed as the draft's");
    developer_mode(&w.ctx, &w.dana, false).await;
    w.is_over(&w.dana, &access(&renewed), "developer mode is off").await;
}

/// Agreeing while a review decides: whichever comes first, what is left holds
/// no scope the approved copy does not ask for, and no token carries one.
#[tokio::test]
async fn agreeing_while_the_scopes_change_leaves_nothing_that_is_not_asked_for() {
    let w = world().await;
    for round in 0..6 {
        let app = w.mini_app(&["identity:read", "chat:read"], PUBLIC).await;
        let next = manifest(&app.id, LAUNCH_URL, &["identity:read"]);
        let draft = set(&w.ctx, &w.dana, &next).await;
        submit(&w.ctx, &w.dana, &app.id).await.unwrap();
        let (granted, reviewed) = tokio::join!(
            grant(&w.ctx, &w.eve, &app.id, &["identity:read", "chat:read"]),
            review(&w.ctx, &w.mod_, &app.id, draft.revision, true, ""),
        );
        reviewed.unwrap();
        if let Err(refused) = granted {
            assert_eq!(refused.reason, "SCOPE_NOT_REQUESTED", "round {round}");
        }
        // At the answer, and in the table once the job has been there.
        for consents in ["dev_oauth_standing_consents", "dev_oauth_consents"] {
            let held: Vec<String> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
                "SELECT record->>'scope' FROM {consents} WHERE client_id = $1"
            )))
            .bind(&app.id)
            .fetch_all(&w.ctx.app.core.db)
            .await
            .unwrap();
            assert!(held.iter().all(|scope| scope == "identity:read"), "round {round}, {consents}: {held:?}");
            let job = ClearMiniAppJob { app_id: app.id.parse().unwrap(), by: None };
            while w.ctx.dev.clear_mini_app(&job).await.unwrap() {}
        }
    }
}

/// A token renewed while an update takes its scope away: whichever comes
/// first, nothing that carries the scope is left, and a refusal is OAuth's.
#[tokio::test]
async fn renewing_while_the_scope_goes_leaves_no_token_that_carries_it() {
    let w = world().await;
    for round in 0..6 {
        let app = w.mini_app(&["identity:read", "chat:read"], CONFIDENTIAL).await;
        let held = from_the_mini_app(&w, &w.eve, &app, &["identity:read", "chat:read"]).await;
        let draft = set(&w.ctx, &w.dana, &manifest(&app.id, LAUNCH_URL, &["identity:read"])).await;
        submit(&w.ctx, &w.dana, &app.id).await.unwrap();
        let (renewed, redeemed, reviewed) = tokio::join!(
            renew(&w, &app, &held.refresh),
            redeem(&w.ctx, &app, &held.code, &held.verifier),
            review(&w.ctx, &w.mod_, &app.id, draft.revision, true, ""),
        );
        reviewed.unwrap();
        for answer in [renewed, redeemed] {
            if answer.status == 200 {
                w.is_over(&w.eve, &access(&answer), "it carried a scope that went").await;
            } else {
                assert_eq!(answer.error(), "invalid_grant", "round {round}");
            }
        }
        clear(&w.ctx, &app.id).await;
        let left: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM (SELECT client_id, scopes FROM dev_oauth_access_tokens
                 UNION ALL SELECT client_id, scopes FROM dev_oauth_refresh_tokens) t
             WHERE client_id = $1 AND 'chat:read' = ANY(scopes)",
        )
        .bind(&app.id)
        .fetch_one(&w.ctx.app.core.db)
        .await
        .unwrap();
        assert_eq!(left, 0, "round {round}");
    }
}
