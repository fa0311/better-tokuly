//! A mini app authorises by OAuth: the code the bridge hands over, the token
//! it buys, and every way both end.
use tokuly_proto::{
    dev::*,
    identity::{GetMeRequest, GetMeResponse, UpdateProfileRequest, UpdateProfileResponse},
};
use tokuly_testkit::{RpcError, TestUser};
use uuid::Uuid;

use crate::{common::*, mini_apps::*};

const GET_ME: &str = "tokuly.identity.v1.AccountService/GetMe";
const UPDATE_PROFILE: &str = "tokuly.identity.v1.AccountService/UpdateProfile";

pub(crate) struct World {
    pub ctx: Ctx,
    pub dana: TestUser,
    pub mod_: TestUser,
    pub eve: TestUser,
}

pub(crate) async fn world() -> World {
    let ctx = start().await;
    let (dana, mod_, eve) =
        (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await, ctx.app.user("eve").await);
    World { ctx, dana, mod_, eve }
}

impl World {
    /// An application of `kind` whose approved mini app asks for `scopes`.
    /// Its own consent screen asks for none of them.
    pub async fn mini_app(&self, scopes: &[&str], kind: AppClientType) -> OAuthApp {
        let app = create_app(&self.ctx, &self.dana, &["notes:read"], kind).await;
        self.approve(&manifest(&app.id, LAUNCH_URL, scopes)).await;
        app
    }

    pub async fn approve(&self, manifest: &SetMiniAppManifestRequest) {
        let draft = set(&self.ctx, &self.dana, manifest).await;
        submit(&self.ctx, &self.dana, &manifest.app_id).await.expect("submitted");
        review(&self.ctx, &self.mod_, &manifest.app_id, draft.revision, true, "").await.expect("approved");
    }

    /// The whole flow, as the page of a public client runs it.
    pub async fn token(&self, person: &TestUser, app: &OAuthApp, scopes: &[&str]) -> String {
        grant(&self.ctx, person, &app.id, scopes).await.expect("allowed");
        let (verifier, challenge) = pkce();
        let code = authorize_it(&self.ctx, person, &app.id, scopes, &challenge).await.expect("authorised").code;
        access(&redeem_public(&self.ctx, app, &code, &verifier).await)
    }

    pub async fn me(&self, person: &TestUser, token: &str) -> Result<GetMeResponse, RpcError> {
        self.ctx.app.call(GET_ME, Some(&with_token(person, token)), &GetMeRequest::default()).await
    }

    pub async fn is_over(&self, person: &TestUser, token: &str, why: &str) {
        assert_eq!(self.me(person, token).await.expect_err(why).reason, "TOKEN_INVALID", "{why}");
    }
}

/// A page redeems its code itself: it says which client it is and proves nothing but the verifier.
pub(crate) async fn redeem_public(ctx: &Ctx, app: &OAuthApp, code: &str, verifier: &str) -> HttpReply {
    let params =
        [("grant_type", "authorization_code"), ("client_id", &*app.id), ("code", code), ("code_verifier", verifier)];
    ctx.form("/oauth/token", None, &params).await
}

pub(crate) fn access(reply: &HttpReply) -> String {
    assert_eq!(reply.status, 200, "{}", String::from_utf8_lossy(&reply.body));
    reply.json()["access_token"].as_str().unwrap().to_owned()
}

pub(crate) const PUBLIC: AppClientType = AppClientType::APP_CLIENT_TYPE_PUBLIC;
pub(crate) const CONFIDENTIAL: AppClientType = AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL;

#[tokio::test]
async fn a_page_redeems_its_code_and_calls_the_api_with_what_was_allowed() {
    let w = world().await;
    let app = w.mini_app(&["identity:read", "identity:write", "profile"], PUBLIC).await;
    grant(&w.ctx, &w.eve, &app.id, &["identity:read"]).await.unwrap();
    let (verifier, challenge) = pkce();
    let code = authorize_it(&w.ctx, &w.eve, &app.id, &["identity:read"], &challenge).await.unwrap().code;
    let reply = redeem_public(&w.ctx, &app, &code, &verifier).await;
    let token = access(&reply);
    let answer = reply.json();
    assert_eq!(answer["scope"], "identity:read");
    assert!(answer.get("refresh_token").is_none(), "a page keeps no refresh token: it asks the bridge again");

    // An ordinary token of the API, for the person's own account and only what they allowed.
    assert_eq!(
        w.me(&w.eve, &token).await.unwrap().me.as_option().unwrap().user.as_option().unwrap().id,
        w.eve.id.to_string()
    );
    let caller = with_token(&w.eve, &token);
    let write: Result<UpdateProfileResponse, _> =
        w.ctx.app.call(UPDATE_PROFILE, Some(&caller), &UpdateProfileRequest::default()).await;
    assert_eq!(write.unwrap_err().reason, "INSUFFICIENT_SCOPE");
    // And it is not the person: the store's card comes without what they allowed, and what asks for their session stays closed.
    let card = open(&w.ctx, &caller, &app.id).await.unwrap();
    assert!(card.granted_scopes.is_empty(), "{card:?}");
    assert_eq!(
        authorize_it(&w.ctx, &caller, &app.id, &["identity:read"], &challenge).await.unwrap_err().reason,
        "SESSION_REQUIRED"
    );
}

#[tokio::test]
async fn a_server_redeems_with_its_secret_and_renews_by_itself() {
    let w = world().await;
    let app = w.mini_app(&["identity:read", "account"], CONFIDENTIAL).await;
    let scopes = ["identity:read", "account"];
    grant(&w.ctx, &w.eve, &app.id, &scopes).await.unwrap();
    let (verifier, challenge) = pkce();
    let code = authorize_it(&w.ctx, &w.eve, &app.id, &scopes, &challenge).await.unwrap().code;
    // Without its secret the code is worth nothing.
    assert_eq!(redeem_public(&w.ctx, &app, &code, &verifier).await.error(), "invalid_client");
    let code = authorize_it(&w.ctx, &w.eve, &app.id, &scopes, &challenge).await.unwrap().code;
    let answer = redeem(&w.ctx, &app, &code, &verifier).await;
    let token = access(&answer);
    w.me(&w.eve, &token).await.expect("with an API scope beside `account` it calls the API");
    // Introspected, it says who the person is to this mini app.
    let described = introspect(&w.ctx, &app, &token).await.json();
    assert_eq!(described["active"], true);
    assert_ne!(described["sub"], w.eve.id.to_string());

    let refresh = answer.json()["refresh_token"].as_str().expect("a refresh token").to_owned();
    let params = [("grant_type", "refresh_token"), ("refresh_token", refresh.as_str())];
    let renewed = access(&w.ctx.form("/oauth/token", app.basic(), &params).await);
    w.me(&w.eve, &renewed).await.expect("renewed");
    assert_eq!(introspect(&w.ctx, &app, &renewed).await.json()["sub"], described["sub"]);
}

#[tokio::test]
async fn only_what_is_new_is_asked_and_nothing_is_gained_without_asking() {
    let w = world().await;
    let app = w.mini_app(&["identity:write", "wallet:write", "chat:write", "profile"], PUBLIC).await;
    let (id, ctx, eve) = (app.id.as_str(), &w.ctx, &w.eve);
    assert_eq!(to_allow(ctx, eve, id, &["identity:read"]).await, ["identity:read"]);
    grant(ctx, eve, id, &["identity:write"]).await.unwrap();
    assert!(to_allow(ctx, eve, id, &["identity:read"]).await.is_empty(), "writing includes reading");

    // The scope that spends coins comes with nothing else: it is asked for, and shown as what it is.
    let answer = authorize_it(ctx, eve, id, &["identity:write", "wallet:write"], &pkce().1).await.unwrap();
    assert!(answer.code.is_empty());
    let asked: Vec<_> = answer.to_allow.iter().map(|scope| (scope.scope.as_str(), scope.sensitive)).collect();
    assert_eq!(asked, [("wallet:write", true)]);
    assert!(!answer.to_allow[0].description.as_option().unwrap().ja.is_empty());
    let token = w.token(eve, &app, &["identity:write"]).await;
    let scopes = whoami(ctx, &with_token(eve, &token)).await.unwrap();
    assert!(!scopes.scopes.iter().any(|scope| scope.starts_with("wallet")));
    assert_eq!(to_allow(ctx, eve, id, &["wallet:write"]).await, ["wallet:write"], "still not allowed");

    // Once allowed, each stays allowed beside the other.
    grant(ctx, eve, id, &["wallet:write"]).await.unwrap();
    assert!(to_allow(ctx, eve, id, &["identity:write", "wallet:write"]).await.is_empty());
}

#[tokio::test]
async fn an_authorization_is_refused_in_words() {
    let w = world().await;
    let app = w.mini_app(&["identity:read", "profile"], PUBLIC).await;
    let challenge = pkce().1;
    let refusal = async |scopes: &[&str], challenge: &str| {
        authorize_it(&w.ctx, &w.eve, &app.id, scopes, challenge).await.unwrap_err().reason
    };
    assert_eq!(refusal(&["chat:read"], &challenge).await, "SCOPE_NOT_REQUESTED");
    assert_eq!(refusal(&["identity:write"], &challenge).await, "SCOPE_NOT_REQUESTED", "reading is not writing");
    assert_eq!(refusal(&["nonsense"], &challenge).await, "SCOPE_NOT_REQUESTED");
    assert_eq!(refusal(&[], &challenge).await, "SCOPES_REQUIRED");
    assert_eq!(refusal(&["profile"], &challenge).await, "SCOPES_REQUIRED", "the bridge answers this one itself");
    assert_eq!(refusal(&["identity:read"], "plain").await, "CODE_CHALLENGE_INVALID");
    // Nor does agreeing to more than the manifest asks for.
    assert_eq!(grant(&w.ctx, &w.eve, &app.id, &["chat:read"]).await.unwrap_err().reason, "SCOPE_NOT_REQUESTED");
}

#[tokio::test]
async fn a_code_is_redeemed_once_by_whoever_holds_the_verifier() {
    let w = world().await;
    let app = w.mini_app(&["identity:read"], PUBLIC).await;
    let other = w.mini_app(&["identity:read"], PUBLIC).await;
    grant(&w.ctx, &w.eve, &app.id, &["identity:read"]).await.unwrap();
    let (verifier, challenge) = pkce();
    let code = async || authorize_it(&w.ctx, &w.eve, &app.id, &["identity:read"], &challenge).await.unwrap().code;

    assert_eq!(redeem_public(&w.ctx, &app, &code().await, &pkce().0).await.error(), "invalid_grant");
    assert_eq!(redeem_public(&w.ctx, &other, &code().await, &verifier).await.error(), "invalid_grant");
    let once = code().await;
    let token = access(&redeem_public(&w.ctx, &app, &once, &verifier).await);
    w.me(&w.eve, &token).await.unwrap();
    assert_eq!(redeem_public(&w.ctx, &app, &once, &verifier).await.error(), "invalid_grant");
    w.is_over(&w.eve, &token, "a code presented twice ends what it bought (RFC 6749 section 4.1.2)").await;

    // Presented twice at the same moment, it buys at most one token.
    let raced = code().await;
    let replies = at_once(8, |_| redeem_public(&w.ctx, &app, &raced, &verifier)).await;
    assert!(replies.iter().filter(|reply| reply.status == 200).count() <= 1);
}

#[tokio::test]
async fn withdrawing_anywhere_ends_the_token_and_the_code() {
    let w = world().await;
    let app = w.mini_app(&["identity:read"], PUBLIC).await;
    let id = app.id.clone();
    let (verifier, challenge) = pkce();
    for place in ["RevokeMiniAppGrant", "RemoveMiniApp", "RevokeAuthorizedApp"] {
        let token = w.token(&w.eve, &app, &["identity:read"]).await;
        let pending = authorize_it(&w.ctx, &w.eve, &id, &["identity:read"], &challenge).await.unwrap().code;
        w.me(&w.eve, &token).await.expect(place);
        let service = if place == "RevokeAuthorizedApp" { AUTHORIZATION_SERVICE } else { MINI_APP_SERVICE };
        let request = serde_json::json!({ "appId": id });
        let _: serde_json::Value =
            w.ctx.app.call(&format!("{service}/{place}"), Some(&w.eve), &request).await.expect(place);
        w.is_over(&w.eve, &token, place).await;
        assert_eq!(redeem_public(&w.ctx, &app, &pending, &verifier).await.error(), "invalid_grant", "{place}");
        assert_eq!(to_allow(&w.ctx, &w.eve, &id, &["identity:read"]).await, ["identity:read"], "{place}");
    }
}

#[tokio::test]
async fn the_authorised_applications_show_a_mini_app_and_what_it_may_do() {
    let w = world().await;
    let app = w.mini_app(&["identity:read", "account"], PUBLIC).await;
    w.token(&w.eve, &app, &["identity:read", "account"]).await;
    let listed: ListAuthorizedAppsResponse = w
        .ctx
        .app
        .call(
            &format!("{AUTHORIZATION_SERVICE}/ListAuthorizedApps"),
            Some(&w.eve),
            &ListAuthorizedAppsRequest::default(),
        )
        .await
        .unwrap();
    assert_eq!(listed.apps.len(), 1);
    assert_eq!(listed.apps[0].app.as_option().unwrap().id, app.id);
    let mut scopes: Vec<_> = listed.apps[0].scopes.iter().map(|scope| scope.scope.as_str()).collect();
    scopes.sort_unstable();
    assert_eq!(scopes, ["account", "identity:read"]);
}

#[tokio::test]
async fn a_mini_app_that_is_gone_has_no_tokens() {
    let w = world().await;
    for end in ["taken down", "deleted", "disabled", "moved"] {
        let app = w.mini_app(&["identity:read"], PUBLIC).await;
        let token = w.token(&w.eve, &app, &["identity:read"]).await;
        let (verifier, challenge) = pkce();
        let pending = authorize_it(&w.ctx, &w.eve, &app.id, &["identity:read"], &challenge).await.unwrap().code;
        w.me(&w.eve, &token).await.expect(end);
        match end {
            "taken down" => drop(take_down(&w.ctx, &w.mod_, &app.id, "spam").await.unwrap()),
            "deleted" => {
                let request = DeleteMiniAppRequest { app_id: app.id.clone(), ..Default::default() };
                let _: DeleteMiniAppResponse = call(&w.ctx, "DeleteMiniApp", &w.dana, &request).await.unwrap();
            }
            "disabled" => w.ctx.dev.disable_app(app.id.parse().unwrap(), "spam").await.unwrap(),
            // Another page is another party.
            _ => w.approve(&manifest(&app.id, "https://elsewhere.example/", &["identity:read"])).await,
        }
        if end == "disabled" {
            assert_eq!(w.me(&w.eve, &token).await.unwrap_err().reason, "APP_SUSPENDED");
        } else {
            w.is_over(&w.eve, &token, end).await;
        }
        assert_ne!(redeem_public(&w.ctx, &app, &pending, &verifier).await.status, 200, "{end}");
        match end {
            "moved" => {
                assert_eq!(to_allow(&w.ctx, &w.eve, &app.id, &["identity:read"]).await, ["identity:read"], "{end}");
            }
            _ => {
                let refused = authorize_it(&w.ctx, &w.eve, &app.id, &["identity:read"], &challenge).await.unwrap_err();
                assert_eq!(refused.reason, "MINI_APP_NOT_FOUND", "{end}");
            }
        }
    }
}

/// `people` more who allowed the mini app and opened it, each with a token.
async fn crowd(w: &World, app: &OAuthApp, people: i32) {
    for sql in [
        "INSERT INTO dev_oauth_consents (consent_id, client_id, subject, granted_at_ns, record, kind, for_origin)
         SELECT md5($1 || n), $1, md5($1 || n)::uuid::text, n, '{}', 'mini_app', 'https://warikan.example' FROM generate_series(1, $2) n",
        "INSERT INTO dev_oauth_access_tokens (token_hash, client_id, subject, expires_at_ns, sealed, granted_at_ns, consent_kind, scopes)
         SELECT md5($1 || n), $1, md5($1 || n)::uuid::text, 4000000000000000000, '', n, 'mini_app', '{identity:read}' FROM generate_series(1, $2) n",
    ] {
        sqlx::query(sql).bind(&app.id).bind(people).execute(&w.ctx.app.core.db).await.unwrap();
    }
}

/// The consents and the tokens of a mini app that are in the tables, whether they stand or not.
async fn rows(w: &World, app: &OAuthApp) -> (i64, i64) {
    sqlx::query_as(
        "SELECT (SELECT count(*) FROM dev_oauth_consents WHERE client_id = $1 AND kind = 'mini_app'),
                (SELECT count(*) FROM dev_oauth_access_tokens WHERE client_id = $1 AND consent_kind = 'mini_app')",
    )
    .bind(&app.id)
    .fetch_one(&w.ctx.app.core.db)
    .await
    .unwrap()
}

async fn granted(w: &World, person: &TestUser, app: &OAuthApp) -> Vec<String> {
    open(&w.ctx, person, &app.id).await.unwrap().granted_scopes
}

async fn list_mine(w: &World, person: &TestUser) -> Vec<String> {
    let mine: ListMyMiniAppsResponse =
        call(&w.ctx, "ListMyMiniApps", person, &ListMyMiniAppsRequest::default()).await.unwrap();
    mine.mini_apps.into_iter().map(|app| app.app_id).collect()
}

/// However many people allowed it: from the moment of the answer nothing they allowed opens anything, and the job that
/// takes it away has not begun.
#[tokio::test]
async fn nothing_of_a_mini_app_that_ended_works_before_the_job_has_run() {
    let w = world().await;
    let (scopes, people) = (["identity:read", "account"], 100_000);
    for end in ["taken down", "deleted", "moved"] {
        let app = w.mini_app(&scopes, CONFIDENTIAL).await;
        let other = w.mini_app(&scopes, PUBLIC).await;
        // What else the person allows: another mini app of the developer, and this application's website.
        let others = w.token(&w.eve, &other, &scopes).await;
        let (website, _) = obtain_tokens(&w.ctx, &w.eve, &app, "notes:read").await;
        let _: OpenMiniAppResponse =
            call(&w.ctx, "OpenMiniApp", &w.eve, &OpenMiniAppRequest { app_id: app.id.clone(), ..Default::default() })
                .await
                .unwrap();
        grant(&w.ctx, &w.eve, &app.id, &scopes).await.unwrap();
        let signed_in = async || {
            let (verifier, challenge) = pkce();
            let code = authorize_it(&w.ctx, &w.eve, &app.id, &scopes, &challenge).await.unwrap().code;
            let tokens = redeem(&w.ctx, &app, &code, &verifier).await;
            (access(&tokens), tokens.json()["refresh_token"].as_str().unwrap().to_owned())
        };
        let ((used, refresh), (unused, _)) = (signed_in().await, signed_in().await);
        let (verifier, challenge) = pkce();
        let code = authorize_it(&w.ctx, &w.eve, &app.id, &scopes, &challenge).await.unwrap().code;
        // The answer about this one is kept; about the other nobody has asked yet.
        w.me(&w.eve, &used).await.expect("it stands");
        assert_eq!(introspect(&w.ctx, &app, &used).await.json()["active"], true);
        let tokens = &w.ctx.app.core.api_tokens;
        // What was handed out to a consent asks this when it is used: a stream key, an overlay, a webhook.
        let consent = tokens.verify(&used).await.unwrap().id;
        assert!(tokens.gives(consent, "identity:read").await.unwrap());
        crowd(&w, &app, people).await;

        let elsewhere = manifest(&app.id, "https://elsewhere.example/", &scopes);
        match end {
            "taken down" => drop(take_down(&w.ctx, &w.mod_, &app.id, "spam").await.unwrap()),
            "deleted" => {
                let request = DeleteMiniAppRequest { app_id: app.id.clone(), ..Default::default() };
                let _: DeleteMiniAppResponse = call(&w.ctx, "DeleteMiniApp", &w.dana, &request).await.unwrap();
            }
            _ => w.approve(&elsewhere).await,
        }
        let left = (i64::from(people) + 1, i64::from(people) + 2);
        assert_eq!(rows(&w, &app).await, left, "{end}: all of it is still there");
        assert!(!tokens.gives(consent, "identity:read").await.unwrap(), "{end}");
        let renew = async |token: &str| {
            let form = [("grant_type", "refresh_token"), ("refresh_token", token)];
            w.ctx.form("/oauth/token", app.basic(), &form).await
        };
        for token in [&used, &unused] {
            w.is_over(&w.eve, token, end).await;
            assert_eq!(introspect(&w.ctx, &app, token).await.json(), serde_json::json!({ "active": false }), "{end}");
        }
        assert_eq!(renew(&refresh).await.error(), "invalid_grant", "{end}");
        assert_eq!(redeem(&w.ctx, &app, &code, &verifier).await.error(), "invalid_grant", "{end}");
        let listed: ListAuthorizedAppsResponse = w
            .ctx
            .app
            .call(
                &format!("{AUTHORIZATION_SERVICE}/ListAuthorizedApps"),
                Some(&w.eve),
                &ListAuthorizedAppsRequest::default(),
            )
            .await
            .unwrap();
        let of_app = listed.apps.iter().find(|listed| listed.app.as_option().unwrap().id == app.id).unwrap();
        let may: Vec<&str> = of_app.scopes.iter().map(|scope| &*scope.scope).collect();
        assert_eq!(may, ["notes:read"], "{end}: only what the website may do");
        assert_eq!(of_app.app.as_option().unwrap().user_count, 1, "{end}");
        whoami(&w.ctx, &with_token(&w.eve, &website)).await.expect("the website stays signed in");
        w.me(&w.eve, &others).await.expect("so does the developer's other mini app");

        // Back, and allowed again while the old rows are there: what is new stands, what is old does not.
        if end != "moved" {
            w.approve(&elsewhere).await;
        }
        assert_eq!(list_mine(&w, &w.eve).await.contains(&app.id), end != "deleted", "{end}");
        assert!(open(&w.ctx, &w.eve, &app.id).await.unwrap().granted_scopes.is_empty(), "{end}: asked again");
        grant(&w.ctx, &w.eve, &app.id, &scopes).await.unwrap();
        let (anew, refresh_anew) = signed_in().await;
        w.me(&w.eve, &anew).await.expect("allowed since");
        w.is_over(&w.eve, &used, end).await;
        w.is_over(&w.eve, &unused, end).await;
        assert_eq!(renew(&refresh).await.error(), "invalid_grant", "{end}");

        clear(&w.ctx, &app.id).await;
        assert_eq!(rows(&w, &app).await, (1, 1), "{end}: what was allowed since is left");
        w.me(&w.eve, &anew).await.expect("still");
        assert_eq!(renew(&refresh_anew).await.status, 200);
    }
}

/// For adults only from now on: the same for whoever is under 18 or has no birthdate, and nothing for anybody else. Open to
/// everybody again, it asks them anew.
#[tokio::test]
async fn nothing_minors_allowed_works_before_the_job_has_run() {
    let w = world().await;
    let (scopes, people) = (["identity:read"], 100_000);
    for by_staff in [true, false] {
        let teen = w.ctx.app.user_aged("teen", Some(17)).await;
        let unsaid = w.ctx.app.user_aged("unsaid", None).await;
        let adult = w.ctx.app.user_aged("adult", Some(18)).await;
        let app = w.mini_app(&scopes, PUBLIC).await;
        let mut held = Vec::new();
        for person in [&teen, &unsaid, &adult, &w.dana] {
            let (used, unused) = (w.token(person, &app, &scopes).await, w.token(person, &app, &scopes).await);
            w.me(person, &used).await.expect("it stands");
            held.push((person, used, unused));
        }
        let (verifier, challenge) = pkce();
        let code = authorize_it(&w.ctx, &teen, &app.id, &scopes, &challenge).await.unwrap().code;
        let tokens = &w.ctx.app.core.api_tokens;
        let consent = tokens.verify(&held[0].1).await.unwrap().id;
        // Of accounts that are not there: nobody's birthdate says they are adults.
        crowd(&w, &app, people).await;

        if by_staff {
            mark(&w.ctx, &w.mod_, &app.id, true).await.unwrap();
        } else {
            let marked =
                SetMiniAppManifestRequest { adults_only: Some(true), ..manifest(&app.id, LAUNCH_URL, &scopes) };
            w.approve(&marked).await;
        }
        assert_eq!(rows(&w, &app).await, (i64::from(people) + 4, i64::from(people) + 8), "all of it is still there");
        assert!(!tokens.gives(consent, "identity:read").await.unwrap());
        for (person, used, unused) in &held[..2] {
            w.is_over(person, used, "under 18").await;
            w.is_over(person, unused, "under 18").await;
        }
        assert_eq!(redeem_public(&w.ctx, &app, &code, &verifier).await.error(), "invalid_grant");
        for (person, used, unused) in &held[2..] {
            w.me(person, used).await.expect("adults and the owner keep theirs");
            w.me(person, unused).await.expect("adults and the owner keep theirs");
        }

        // Open to everybody again while the old rows are there.
        if by_staff {
            mark(&w.ctx, &w.mod_, &app.id, false).await.unwrap();
        } else {
            let open = SetMiniAppManifestRequest { adults_only: Some(false), ..manifest(&app.id, LAUNCH_URL, &scopes) };
            w.approve(&open).await;
        }
        w.is_over(&teen, &held[0].1, "what ended stays over").await;
        assert_eq!(to_allow(&w.ctx, &teen, &app.id, &scopes).await, scopes, "asked again");
        let anew = w.token(&teen, &app, &scopes).await;
        w.me(&teen, &anew).await.expect("allowed since");
        w.is_over(&teen, &held[0].2, "what ended stays over").await;

        clear(&w.ctx, &app.id).await;
        assert_eq!(rows(&w, &app).await, (3, 5), "the adult's, the owner's and the new one");
        w.me(&teen, &anew).await.expect("still");
        w.me(&adult, &held[2].1).await.expect("still");
    }
}

/// A deleted application: what anybody allowed it, on the consent screen and in its mini app.
#[tokio::test]
async fn nothing_of_a_deleted_application_works_before_the_job_has_run() {
    let w = world().await;
    let (scopes, people) = (["identity:read"], 100_000);
    let (app, other) = (w.mini_app(&scopes, CONFIDENTIAL).await, w.mini_app(&scopes, PUBLIC).await);
    let others = w.token(&w.eve, &other, &scopes).await;
    let (website, refresh) = obtain_tokens(&w.ctx, &w.eve, &app, "notes:read").await;
    let (unused, _) = obtain_tokens(&w.ctx, &w.eve, &app, "notes:read").await;
    grant(&w.ctx, &w.eve, &app.id, &scopes).await.unwrap();
    let (verifier, challenge) = pkce();
    let code = authorize_it(&w.ctx, &w.eve, &app.id, &scopes, &challenge).await.unwrap().code;
    let in_it = access(&redeem(&w.ctx, &app, &code, &verifier).await);
    whoami(&w.ctx, &with_token(&w.eve, &website)).await.expect("it stands");
    w.me(&w.eve, &in_it).await.expect("it stands");
    let tokens = &w.ctx.app.core.api_tokens;
    let consents = [&website, &in_it];
    let mut ids = Vec::new();
    for token in consents {
        ids.push(tokens.verify(token).await.unwrap().id);
    }
    crowd(&w, &app, people).await;

    let request = DeleteAppRequest { app_id: app.id.clone(), ..Default::default() };
    let _: DeleteAppResponse =
        w.ctx.app.call(&format!("{APP_SERVICE}/DeleteApp"), Some(&w.dana), &request).await.unwrap();
    assert_eq!(rows(&w, &app).await, (i64::from(people) + 1, i64::from(people) + 1), "all of it is still there");
    for token in [&website, &unused, &in_it] {
        let refused = whoami(&w.ctx, &with_token(&w.eve, token)).await.unwrap_err();
        assert_eq!(refused.reason, "TOKEN_INVALID");
    }
    assert!(!tokens.gives(ids[0], "notes:read").await.unwrap());
    assert!(!tokens.gives(ids[1], "identity:read").await.unwrap());
    let form = [("grant_type", "refresh_token"), ("refresh_token", refresh.as_str())];
    assert_eq!(w.ctx.form("/oauth/token", app.basic(), &form).await.error(), "invalid_client");
    w.me(&w.eve, &others).await.expect("the developer's other application is untouched");
    let listed: ListAuthorizedAppsResponse = w
        .ctx
        .app
        .call(
            &format!("{AUTHORIZATION_SERVICE}/ListAuthorizedApps"),
            Some(&w.eve),
            &ListAuthorizedAppsRequest::default(),
        )
        .await
        .unwrap();
    let listed: Vec<&str> = listed.apps.iter().map(|listed| &*listed.app.as_option().unwrap().id).collect();
    assert_eq!(listed, [&*other.id]);

    clear(&w.ctx, &app.id).await;
    let left: i64 = sqlx::query_scalar(
        "SELECT (SELECT count(*) FROM dev_oauth_consents WHERE client_id = $1)
              + (SELECT count(*) FROM dev_oauth_access_tokens WHERE client_id = $1)
              + (SELECT count(*) FROM dev_oauth_refresh_tokens WHERE client_id = $1)
              + (SELECT count(*) FROM dev_mini_app_uses WHERE app_id = $1::uuid)",
    )
    .bind(&app.id)
    .fetch_one(&w.ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(left, 0);
}

#[tokio::test]
async fn an_adults_only_mini_app_authorises_nobody_under_18() {
    let w = world().await;
    let (teen, adult) = (w.ctx.app.user_aged("teen", Some(17)).await, w.ctx.app.user_aged("adult", Some(18)).await);
    for by_staff in [true, false] {
        let app = w.mini_app(&["identity:read"], PUBLIC).await;
        let teens = w.token(&teen, &app, &["identity:read"]).await;
        let adults = w.token(&adult, &app, &["identity:read"]).await;
        if by_staff {
            mark(&w.ctx, &w.mod_, &app.id, true).await.unwrap();
        } else {
            let marked = SetMiniAppManifestRequest {
                adults_only: Some(true),
                ..manifest(&app.id, LAUNCH_URL, &["identity:read"])
            };
            w.approve(&marked).await;
        }
        w.is_over(&teen, &teens, "what they allowed before opens nothing").await;
        w.me(&adult, &adults).await.expect("an adult keeps theirs");
        let refused = authorize_it(&w.ctx, &teen, &app.id, &["identity:read"], &pkce().1).await.unwrap_err();
        assert_eq!(refused.reason, "ADULTS_ONLY");
    }
}

#[tokio::test]
async fn a_draft_authorises_its_owner_alone_and_apart_from_the_approved_copy() {
    let w = world().await;
    let app = w.mini_app(&["identity:read"], PUBLIC).await;
    let asks_for = ["identity:read", "chat:read"];
    set(&w.ctx, &w.dana, &manifest(&app.id, "https://next.example/", &asks_for)).await;
    let authorize_draft = async |person: &TestUser, scopes: &[&str], challenge: &str| {
        let request = AuthorizeMiniAppRequest {
            app_id: app.id.clone(),
            code_challenge: challenge.into(),
            draft: true,
            scopes: scopes.iter().map(|scope| scope.to_string()).collect(),
            ..Default::default()
        };
        call::<_, AuthorizeMiniAppResponse>(&w.ctx, "AuthorizeMiniApp", person, &request).await
    };
    let (verifier, challenge) = pkce();
    let off = authorize_draft(&w.dana, &["chat:read"], &challenge).await.unwrap_err();
    assert_eq!(off.reason, "DEVELOPER_MODE_OFF");
    for person in [&w.dana, &w.eve, &w.mod_] {
        developer_mode(&w.ctx, person, true).await;
    }
    // On the developer's own machine, as they build it.
    set(&w.ctx, &w.dana, &manifest(&app.id, LOCAL_URL, &asks_for)).await;
    for other in [&w.eve, &w.mod_] {
        let refused = authorize_draft(other, &["identity:read"], &challenge).await.unwrap_err();
        assert_eq!(refused.reason, "MINI_APP_NOT_FOUND", "a draft is its owner's");
    }

    // What the owner allowed the approved copy, the draft has to ask for itself.
    let approved = w.token(&w.dana, &app, &["identity:read"]).await;
    assert_eq!(authorize_draft(&w.dana, &["identity:read"], &challenge).await.unwrap().to_allow.len(), 1);
    grant_draft(&w.ctx, &w.dana, &app.id, &["identity:read", "chat:read"]).await.unwrap();
    let code = authorize_draft(&w.dana, &["identity:read", "chat:read"], &challenge).await.unwrap().code;
    let token = access(&redeem_public(&w.ctx, &app, &code, &verifier).await);
    w.me(&w.dana, &token).await.unwrap();
    w.me(&w.dana, &approved).await.unwrap();
    assert_eq!(
        authorize_it(&w.ctx, &w.dana, &app.id, &["chat:read"], &challenge).await.unwrap_err().reason,
        "SCOPE_NOT_REQUESTED",
        "the approved copy does not ask for it"
    );
    developer_mode(&w.ctx, &w.dana, false).await;
    w.is_over(&w.dana, &token, "developer mode is off").await;
}

#[tokio::test]
async fn a_suspended_or_deleted_person_has_no_mini_app_tokens() {
    let w = world().await;
    let app = w.mini_app(&["identity:read"], PUBLIC).await;
    let token = w.token(&w.eve, &app, &["identity:read"]).await;
    w.me(&w.eve, &token).await.unwrap();
    w.ctx.app.identity.set_banned(w.eve.id, Some("spam")).await.unwrap();
    w.ctx
        .dev
        .on_account_event(&event("identity.user.banned", serde_json::json!({ "user_id": w.eve.id })))
        .await
        .unwrap();
    assert!(w.me(&w.eve, &token).await.is_err(), "suspended");

    let fay = w.ctx.app.user("fay").await;
    let token = w.token(&fay, &app, &["identity:read"]).await;
    w.me(&fay, &token).await.unwrap();
    w.ctx.dev.on_user_deleted(fay.id).await.unwrap();
    w.is_over(&fay, &token, "deleted").await;
}

#[tokio::test]
async fn authorizations_at_once_lose_nothing_that_was_allowed() {
    let w = world().await;
    let scopes = ["identity:read", "chat:read", "geo:read", "social:read", "notes:read", "wallet:read"];
    let app = w.mini_app(&scopes, PUBLIC).await;
    let answers = at_once(scopes.len(), |n| grant(&w.ctx, &w.eve, &app.id, &scopes[n..=n])).await;
    for answer in answers {
        answer.expect("allowed");
    }
    assert!(to_allow(&w.ctx, &w.eve, &app.id, &scopes).await.is_empty(), "each kept beside the others");

    // Two pages authorise at the same moment: each has a code and a token of its own.
    let pairs = [pkce(), pkce()];
    let codes = at_once(2, |n| authorize_it(&w.ctx, &w.eve, &app.id, &["identity:read"], &pairs[n].1)).await;
    let codes: Vec<_> = codes.into_iter().map(|answer| answer.unwrap().code).collect();
    let replies = at_once(2, |n| redeem_public(&w.ctx, &app, &codes[n], &pairs[n].0)).await;
    let tokens: Vec<_> = replies.iter().map(access).collect();
    assert_ne!(tokens[0], tokens[1]);
    for token in &tokens {
        w.me(&w.eve, token).await.unwrap();
    }
    let consents: i64 = sqlx::query_scalar("SELECT count(*) FROM dev_oauth_consents WHERE client_id = $1")
        .bind(&app.id)
        .fetch_one(&w.ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(consents, 1, "one record");
}

/// The page's host is pinned in the spelling a browser reports, whatever the developer typed.
#[tokio::test]
async fn a_japanese_host_name_is_held_as_the_browser_spells_it() {
    let w = world().await;
    let app = create_app(&w.ctx, &w.dana, &["notes:read"], PUBLIC).await;
    w.approve(&manifest(&app.id, "https://わりかん.example/app", &["identity:read"])).await;
    let ascii = format!("https://{}", idna_of("わりかん.example"));
    assert_eq!(open(&w.ctx, &w.eve, &app.id).await.unwrap().mini_app.as_option().unwrap().origin, ascii);
    let token = w.token(&w.eve, &app, &["identity:read"]).await;
    // The same page written the other way is the same party: nobody is asked again.
    w.approve(&manifest(&app.id, &format!("{ascii}/app?v=2"), &["identity:read"])).await;
    w.me(&w.eve, &token).await.unwrap();
}

fn idna_of(host: &str) -> String {
    url::Url::parse(&format!("https://{host}")).unwrap().host_str().unwrap().to_owned()
}

#[tokio::test]
async fn withdrawing_from_one_mini_app_leaves_the_others_and_other_people() {
    let w = world().await;
    let (app, other) = (w.mini_app(&["identity:read"], PUBLIC).await, w.mini_app(&["identity:read"], PUBLIC).await);
    let gone = w.token(&w.eve, &app, &["identity:read"]).await;
    let kept = w.token(&w.eve, &other, &["identity:read"]).await;
    let theirs = w.token(&w.dana, &app, &["identity:read"]).await;
    let request = RevokeMiniAppGrantRequest { app_id: app.id.clone(), ..Default::default() };
    let _: RevokeMiniAppGrantResponse = call(&w.ctx, "RevokeMiniAppGrant", &w.eve, &request).await.unwrap();
    w.is_over(&w.eve, &gone, "withdrawn").await;
    w.me(&w.eve, &kept).await.unwrap();
    w.me(&w.dana, &theirs).await.unwrap();
    assert_eq!(open(&w.ctx, &w.eve, &Uuid::now_v7().to_string()).await.unwrap_err().reason, "MINI_APP_NOT_FOUND");
}

/// An approved update that asks for less: however many people allowed what it no longer asks for, that is over at the
/// answer, and stays over when it is asked for again. What it still asks for goes on, and nobody is asked for it.
#[tokio::test]
async fn nothing_works_by_a_scope_no_longer_asked_for_before_the_job_has_run() {
    let w = world().await;
    let people = 100_000;
    let asked = ["identity:write", "chat:read", "account"];
    let app = w.mini_app(&asked, PUBLIC).await;
    let other = w.mini_app(&asked, PUBLIC).await;
    let others = w.token(&w.eve, &other, &asked).await;
    let bob = w.ctx.app.user("bob").await;
    let of_bob = w.token(&bob, &app, &["chat:read"]).await;
    let (used, unused) = (w.token(&w.eve, &app, &asked).await, w.token(&w.eve, &app, &asked).await);
    let reads = w.token(&w.eve, &app, &["identity:read", "account"]).await;
    for token in [&used, &reads] {
        w.me(&w.eve, token).await.expect("it stands");
    }
    let (verifier, challenge) = pkce();
    let code = authorize_it(&w.ctx, &w.eve, &app.id, &["chat:read"], &challenge).await.unwrap().code;
    let tokens = &w.ctx.app.core.api_tokens;
    let (of_eve, of_bobs) = (tokens.verify(&used).await.unwrap().id, tokens.verify(&of_bob).await.unwrap().id);
    crowd(&w, &app, people).await;
    sqlx::query(
        "UPDATE dev_oauth_consents SET record = CASE WHEN granted_at_ns % 2 = 0 THEN '{\"scope\": \"chat:read\"}'
             ELSE '{\"scope\": \"chat:read identity:write\"}' END::jsonb WHERE client_id = $1 AND granted_at_ns <= $2",
    )
    .bind(&app.id)
    .bind(i64::from(people))
    .execute(&w.ctx.app.core.db)
    .await
    .unwrap();

    w.approve(&manifest(&app.id, LAUNCH_URL, &["identity:read", "account"])).await;
    assert_eq!(rows(&w, &app).await, (i64::from(people) + 2, i64::from(people) + 4), "all of it is still there");
    for token in [&used, &unused] {
        w.is_over(&w.eve, token, "it carries what is no longer asked for").await;
    }
    assert!(tokens.verify(&of_bob).await.is_err());
    assert_eq!(redeem_public(&w.ctx, &app, &code, &verifier).await.error(), "invalid_grant");
    for (consent, scope) in [(of_eve, "chat:read"), (of_eve, "identity:write"), (of_bobs, "chat:read")] {
        assert!(!tokens.gives(consent, scope).await.unwrap(), "{scope}");
    }
    assert!(tokens.gives(of_eve, "identity:read").await.unwrap());
    w.me(&w.eve, &reads).await.expect("still asked for");
    w.me(&w.eve, &others).await.expect("another mini app");
    assert_eq!(granted(&w, &w.eve, &app).await, ["account", "identity:read"], "writing leaves reading");
    assert!(granted(&w, &bob, &app).await.is_empty());
    assert!(to_allow(&w.ctx, &w.eve, &app.id, &["identity:read", "account"]).await.is_empty(), "nobody is asked again");

    // Asked for again while the old rows are there.
    w.approve(&manifest(&app.id, LAUNCH_URL, &asked)).await;
    w.is_over(&w.eve, &unused, "what ended stays over").await;
    assert_eq!(
        to_allow(&w.ctx, &w.eve, &app.id, &["chat:read", "identity:write"]).await,
        ["chat:read", "identity:write"]
    );
    assert_eq!(to_allow(&w.ctx, &bob, &app.id, &["chat:read"]).await, ["chat:read"]);
    let anew = w.token(&w.eve, &app, &["chat:read", "identity:read"]).await;
    for cleared in [false, true] {
        if cleared {
            clear(&w.ctx, &app.id).await;
            let half = i64::from(people / 2);
            assert_eq!(rows(&w, &app).await, (half + 1, half + 2), "who allowed something it asked for all along");
        }
        assert!(tokens.verify(&anew).await.unwrap().scopes.allows("chat:read"), "allowed since");
        w.me(&w.eve, &anew).await.expect("allowed since");
        w.me(&w.eve, &reads).await.expect("never ended");
        w.is_over(&w.eve, &used, "what ended stays over").await;
        assert_eq!(granted(&w, &w.eve, &app).await, ["account", "chat:read", "identity:read"]);
        assert!(granted(&w, &bob, &app).await.is_empty());
    }
    let dropped: i64 = sqlx::query_scalar("SELECT count(*) FROM dev_oauth_dropped_scopes WHERE client_id = $1")
        .bind(&app.id)
        .fetch_one(&w.ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(dropped, 0);
}
