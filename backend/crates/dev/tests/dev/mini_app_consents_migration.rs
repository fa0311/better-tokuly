//! Migration 2412: what people allowed mini apps moves from
//! `dev_mini_app_grants` onto the application's OAuth consent. A module of
//! its own: the migration touches every consent of the database.
use uuid::Uuid;

use crate::{common::*, mini_apps::*};
use tokuly_proto::dev::*;

/// The table as migrations 2401 to 2411 left it.
const BEFORE: &str = "DROP TABLE dev_mini_app_consents;
     CREATE TABLE dev_mini_app_grants (
         app_id     uuid        NOT NULL REFERENCES dev_mini_apps (app_id) ON DELETE CASCADE,
         user_id    uuid        NOT NULL,
         draft      boolean     NOT NULL DEFAULT false,
         scopes     text[]      NOT NULL,
         for_origin text        NOT NULL,
         for_scopes text[]      NOT NULL,
         created_at timestamptz NOT NULL DEFAULT now(),
         updated_at timestamptz NOT NULL DEFAULT now(),
         PRIMARY KEY (app_id, user_id, draft)
     );";

async fn old_grant(ctx: &Ctx, app: &str, person: Uuid, draft: bool, scopes: &[&str], origin: &str, asked: &[&str]) {
    let list = |scopes: &[&str]| scopes.iter().map(|scope| scope.to_string()).collect::<Vec<_>>();
    sqlx::query(
        "INSERT INTO dev_mini_app_grants (app_id, user_id, draft, scopes, for_origin, for_scopes, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, '2026-03-04 05:06:07.891234+00')",
    )
    .bind(app.parse::<Uuid>().unwrap())
    .bind(person)
    .bind(draft)
    .bind(list(scopes))
    .bind(origin)
    .bind(list(asked))
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
}

#[tokio::test]
async fn every_grant_moves_onto_the_consent_and_still_counts() {
    let ctx = start().await;
    let (dana, mod_) = (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let (eve, fay) = (ctx.app.user("eve").await, ctx.app.user("fay").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    // Fay had authorised the application on the consent screen too.
    let (fays_token, _) = obtain_tokens(&ctx, &fay, &app, "notes:read").await;
    developer_mode(&ctx, &dana, true).await;

    sqlx::raw_sql(BEFORE).execute(&ctx.app.core.db).await.unwrap();
    let (origin, asked) = ("https://warikan.example", ["profile", "account"]);
    old_grant(&ctx, &app.id, eve.id, false, &["profile", "account"], origin, &asked).await;
    old_grant(&ctx, &app.id, fay.id, false, &["account"], origin, &asked).await;
    old_grant(&ctx, &app.id, dana.id, false, &["profile"], origin, &asked).await;
    old_grant(&ctx, &app.id, dana.id, true, &["profile", "account"], origin, &asked).await;
    // Given for a page that is not the approved one any more: kept as it was, and counts for nothing.
    old_grant(&ctx, &app.id, mod_.id, false, &["profile"], "https://old.example", &asked).await;
    sqlx::raw_sql(include_str!("../../../../migrations/2412_dev_mini_app_consents.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    let gone: bool = sqlx::query_scalar("SELECT to_regclass('dev_mini_app_grants') IS NULL")
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(gone);
    let rows: i64 =
        sqlx::query_scalar("SELECT count(*) FROM dev_mini_app_consents").fetch_one(&ctx.app.core.db).await.unwrap();
    assert_eq!(rows, 5, "every row is carried over");

    let sorted = |mut scopes: Vec<String>| {
        scopes.sort();
        scopes
    };
    assert_eq!(sorted(open(&ctx, &eve, &app.id).await.unwrap().granted_scopes), ["account", "profile"]);
    assert_eq!(open(&ctx, &fay, &app.id).await.unwrap().granted_scopes, ["account"]);
    assert_eq!(open(&ctx, &dana, &app.id).await.unwrap().granted_scopes, ["profile"]);
    assert_eq!(sorted(open_draft(&ctx, &dana, &app.id).await.unwrap().granted_scopes), ["account", "profile"]);
    assert!(open(&ctx, &mod_, &app.id).await.unwrap().granted_scopes.is_empty());

    // A migrated person signs in without being asked again; the library reads the record it did not write.
    let (verifier, challenge) = pkce();
    let code = sign_in(&ctx, &eve, &app.id, &challenge).await.unwrap();
    assert_eq!(redeem(&ctx, &app, &code, &verifier).await.status, 200);
    whoami(&ctx, &with_token(&fay, &fays_token)).await.expect("what the consent screen gave stands");
    let listed = async |person| {
        let request = ListAuthorizedAppsRequest::default();
        let listed: ListAuthorizedAppsResponse =
            ctx.app.call(&format!("{AUTHORIZATION_SERVICE}/ListAuthorizedApps"), Some(person), &request).await.unwrap();
        listed.apps
    };
    let of_eve = listed(&eve).await;
    assert_eq!(of_eve.len(), 1);
    assert_eq!(of_eve[0].authorized_at.as_option().unwrap().seconds, 1_772_600_767, "since when they allowed it");
    let of_fay = listed(&fay).await;
    assert_eq!(sorted(of_fay[0].scopes.iter().map(|s| s.scope.clone()).collect()), ["account", "notes:read"]);

    // And allows more, on the same record.
    grant(&ctx, &fay, &app.id, &["profile"]).await.unwrap();
    assert_eq!(sorted(open(&ctx, &fay, &app.id).await.unwrap().granted_scopes), ["account", "profile"]);
    let request = RevokeMiniAppGrantRequest { app_id: app.id.clone(), ..Default::default() };
    let _: RevokeMiniAppGrantResponse = call(&ctx, "RevokeMiniAppGrant", &eve, &request).await.unwrap();
    assert!(listed(&eve).await.is_empty());
}
