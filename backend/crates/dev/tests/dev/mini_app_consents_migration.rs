//! Migration 2412: what people allowed mini apps moves from
//! `dev_mini_app_grants` beside what they allowed on the consent screen. A
//! module of its own: the migration touches every consent of the database.
use uuid::Uuid;

use crate::{common::*, mini_apps::*};
use tokuly_proto::dev::*;

/// The tables as migrations 2401 to 2411 left them.
pub(crate) const BEFORE: &str = "DROP VIEW dev_oauth_standing_consents, dev_mini_app_current_uses;
     DROP FUNCTION dev_scopes_left;
     DROP TABLE dev_oauth_dropped_scopes;
     ALTER TABLE dev_oauth_consents DROP COLUMN scopes_at_ns;
     DELETE FROM dev_oauth_revocation_barriers WHERE scope IN ('everyone', 'minors');
     ALTER TABLE dev_oauth_revocation_barriers DROP CONSTRAINT dev_oauth_revocation_barriers_everyone,
         DROP COLUMN spared, DROP COLUMN cleared_to_ns;
     DELETE FROM dev_mini_app_uses u WHERE NOT EXISTS (SELECT 1 FROM dev_apps p WHERE p.id = u.app_id);
     ALTER TABLE dev_mini_app_uses ADD CONSTRAINT dev_mini_app_uses_app_id_fkey FOREIGN KEY (app_id) REFERENCES dev_apps (id);
     ALTER TABLE dev_webhook_destinations
         ADD CONSTRAINT dev_webhook_destinations_app_id_fkey FOREIGN KEY (app_id) REFERENCES dev_apps (id) NOT VALID;
     DELETE FROM dev_oauth_consents WHERE kind <> 'screen';
     DROP INDEX dev_oauth_consents_one_per_kind;
     ALTER TABLE dev_oauth_consents DROP COLUMN kind, DROP COLUMN for_origin;
     CREATE UNIQUE INDEX dev_oauth_consents_one_per_pair ON dev_oauth_consents (client_id, subject);
     ALTER TABLE dev_oauth_codes DROP COLUMN consent_kind, DROP COLUMN scopes;
     ALTER TABLE dev_oauth_access_tokens DROP COLUMN consent_kind, DROP COLUMN scopes;
     ALTER TABLE dev_oauth_refresh_tokens DROP COLUMN consent_kind, DROP COLUMN scopes;
     DELETE FROM dev_oauth_revocation_barriers WHERE consent_kind IN ('mini_app', 'mini_app_draft');
     ALTER TABLE dev_oauth_revocation_barriers DROP COLUMN consent_kind,
         ADD CONSTRAINT dev_oauth_revocation_barriers_scope_client_id_family_id_sub_key
             UNIQUE (scope, client_id, family_id, subject);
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

pub(crate) async fn old_grant(ctx: &Ctx, app: &str, person: Uuid, draft: bool, scopes: &[&str], origin: &str) {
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
    .bind(list(&["profile", "account"]))
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
}

pub(crate) async fn migrate(ctx: &Ctx) {
    sqlx::raw_sql(include_str!("../../../../migrations/2412_dev_mini_app_consents.sql"))
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    for later in [
        include_str!("../../../../migrations/2420_dev_mini_app_ends.sql"),
        include_str!("../../../../migrations/2421_dev_consents_by_age.sql"),
        include_str!("../../../../migrations/2422_dev_mini_app_uses_checked.sql"),
        include_str!("../../../../migrations/2423_dev_ends_by_one_row.sql"),
        include_str!("../../../../migrations/2424_dev_scopes_end_by_one_row.sql"),
    ] {
        sqlx::raw_sql(later).execute(&ctx.app.core.db).await.unwrap();
    }
    // What `tokuly migrate` does next.
    ctx.dev.read_earlier_oauth_records().await.unwrap();
}

#[tokio::test]
async fn every_grant_is_a_consent_of_its_own_and_still_counts() {
    let ctx = start().await;
    let (dana, mod_) = (ctx.app.user("dana").await, ctx.app.user_with_roles("mod", &["moderator"]).await);
    let (eve, fay) = (ctx.app.user("eve").await, ctx.app.user("fay").await);
    let app = with_account(&ctx, &dana, &mod_).await;
    // Fay had authorised the application on the consent screen too.
    let (fays_token, _) = obtain_tokens(&ctx, &fay, &app, "notes:read").await;
    developer_mode(&ctx, &dana, true).await;

    sqlx::raw_sql(BEFORE).execute(&ctx.app.core.db).await.unwrap();
    let origin = "https://warikan.example";
    // The manifest never asked for `friends`, or no longer does.
    old_grant(&ctx, &app.id, eve.id, false, &["profile", "account", "friends"], origin).await;
    old_grant(&ctx, &app.id, fay.id, false, &["account"], origin).await;
    old_grant(&ctx, &app.id, dana.id, false, &["profile"], origin).await;
    old_grant(&ctx, &app.id, dana.id, true, &["profile", "account"], origin).await;
    // Given for a page that is not the approved one any more: kept as it was, and counts for nothing.
    old_grant(&ctx, &app.id, mod_.id, false, &["profile"], "https://old.example").await;
    migrate(&ctx).await;

    let gone: bool = sqlx::query_scalar("SELECT to_regclass('dev_mini_app_grants') IS NULL")
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert!(gone);
    let rows: Vec<(String, i64)> =
        sqlx::query_as("SELECT kind, count(*) FROM dev_oauth_consents GROUP BY kind ORDER BY kind")
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap();
    assert_eq!(rows, [("mini_app".into(), 4), ("mini_app_draft".into(), 1), ("screen".into(), 1)], "every row");

    let sorted = |mut scopes: Vec<String>| {
        scopes.sort();
        scopes
    };
    assert_eq!(sorted(open(&ctx, &eve, &app.id).await.unwrap().granted_scopes), ["account", "profile"]);
    assert_eq!(open(&ctx, &fay, &app.id).await.unwrap().granted_scopes, ["account"]);
    assert_eq!(open(&ctx, &dana, &app.id).await.unwrap().granted_scopes, ["profile"]);
    assert_eq!(sorted(open_draft(&ctx, &dana, &app.id).await.unwrap().granted_scopes), ["account", "profile"]);
    assert!(open(&ctx, &mod_, &app.id).await.unwrap().granted_scopes.is_empty());

    // A migrated person signs in without being asked again.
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
    assert_eq!(of_fay.len(), 1);
    assert_eq!(sorted(of_fay[0].scopes.iter().map(|s| s.scope.clone()).collect()), ["account", "notes:read"]);

    // And allows more, on the same record.
    grant(&ctx, &fay, &app.id, &["profile"]).await.unwrap();
    assert_eq!(sorted(open(&ctx, &fay, &app.id).await.unwrap().granted_scopes), ["account", "profile"]);
    let request = RevokeMiniAppGrantRequest { app_id: app.id.clone(), ..Default::default() };
    let _: RevokeMiniAppGrantResponse = call(&ctx, "RevokeMiniAppGrant", &eve, &request).await.unwrap();
    assert!(listed(&eve).await.is_empty());
}
