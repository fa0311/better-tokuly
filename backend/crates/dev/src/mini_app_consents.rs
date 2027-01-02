//! What a person allowed a mini app, and the authorization code it gets for
//! it (`docs/develop/miniapps.md`).
//!
//! It is a consent of the application like the one of the consent screen, in
//! the same table (`dev_oauth_consents`) and apart from it: a kind for the
//! approved copy of the mini app and one for the draft its owner tries
//! ([`ConsentKind`]). Its scopes are the manifest's, and it holds for the
//! origin the copy was served from. Every token and code says which consent
//! it came from, so whatever ends one ends exactly what was issued from it,
//! in the same transaction. What ends for many at once (the mini app is taken
//! down, deleted, moved to another address or for adults only from now on)
//! ends by one row, and the rest is taken away afterwards ([`ClearMiniApp`]).
//!
//! The code is the authorization server's own (`oauth-as`): it is bound to
//! the application, the PKCE challenge and the session that asked, and is
//! redeemed at the token endpoint. The bridge hands it over, so it names no
//! redirect URI.
use std::time::Duration;

use oauth_as::ClientId;
use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind},
    prelude::*,
};
use tokuly_proto::dev::ScopeInfo;

use crate::{
    Dev,
    apps::AppRow,
    oauth::{scope_set, storage},
    oauth_store::ConsentKind,
    scopes,
};

/// What `account` is called in a token. It opens no API (the API token
/// verifier looks past it); introspected, it says who the person is to this
/// mini app (`oauth_http::introspect`).
pub(crate) const SIGN_IN_SCOPE: &str = "miniapp:account";

/// Codes one person has issued per minute, across mini apps.
const AUTHORIZATIONS_PER_MINUTE: u32 = 20;

/// Whether `challenge` is an RFC 7636 `S256` challenge: the unpadded
/// base64url of a SHA-256 digest (43 characters of the base64url alphabet).
fn is_s256_challenge(challenge: &str) -> bool {
    challenge.len() == 43 && challenge.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}

/// The scopes of a mini app as a token carries them: the API's as they are,
/// `account` as [`SIGN_IN_SCOPE`], the bridge's own not at all.
pub(crate) fn token_scopes(asked: &[String]) -> Vec<String> {
    asked
        .iter()
        .filter_map(|scope| match scope.as_str() {
            scopes::ACCOUNT => Some(SIGN_IN_SCOPE.to_owned()),
            scopes::PROFILE | scopes::FRIENDS => None,
            _ => Some(scope.clone()),
        })
        .collect()
}

/// The kind of consent a copy of a mini app has.
pub(crate) fn kind_of(draft: bool) -> ConsentKind {
    if draft { ConsentKind::MiniAppDraft } else { ConsentKind::MiniApp }
}

/// The origin a launch URL serves its page from (empty for one that has none).
pub(crate) fn origin_of(launch_url: &str) -> String {
    url::Url::parse(launch_url).map(|url| url.origin().ascii_serialization()).unwrap_or_default()
}

/// The copy of a mini app that is open.
pub(crate) struct Opened {
    pub app: AppRow,
    /// The draft, open for its owner in developer mode; otherwise the approved copy.
    pub draft: bool,
    pub origin: String,
    /// What its manifest asks for.
    pub scopes: Vec<String>,
}

impl Opened {
    pub(crate) fn kind(&self) -> ConsentKind {
        kind_of(self.draft)
    }

    fn check_requested(&self, scopes: &[String]) -> AppResult<()> {
        check_requested(&self.scopes, scopes)
    }
}

fn check_requested(asked: &[String], scopes: &[String]) -> AppResult<()> {
    if let Some(extra) = scopes.iter().find(|scope| !scopes::includes(asked, scope)) {
        bail!(invalid, "SCOPE_NOT_REQUESTED", "the manifest does not ask for {extra:?}");
    }
    Ok(())
}

/// What an authorization comes to.
pub(crate) enum Authorized {
    Code(String),
    /// The person has not allowed these yet.
    ToAllow(Vec<ScopeInfo>),
}

/// Takes away, a page a run, what has ended for many at once: what people
/// allowed a mini app or a deleted application, who opened a mini app that is
/// deleted, and where the webhooks of a deleted application went. None of it
/// counts any more by then ([`Dev::end_mini_app`], [`Dev::end_for_minors`],
/// [`Dev::delete_app`]): only the rows are left, and what other domains handed
/// out to those consents, which asks whether they stand when it is used.
pub struct ClearMiniApp;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClearMiniAppJob {
    pub app_id: Uuid,
    /// Who ended it (`AccessEnd::by`).
    pub by: Option<Uuid>,
}

impl Kind for ClearMiniApp {
    type Payload = ClearMiniAppJob;
    const KIND: JobKind = JobKind::worker("dev.clear_mini_app");

    fn key(job: &ClearMiniAppJob) -> Option<String> {
        Some(job.app_id.to_string())
    }
}

/// Consents, or people who opened a mini app, that a run takes away.
const CLEARED_AT_A_TIME: i64 = 1000;

/// Queues [`ClearMiniApp`] for the mini app of `app_id`.
pub(crate) async fn queue_clearing(
    tx: &mut Transaction<'_, Postgres>,
    app_id: Uuid,
    by: Option<Uuid>,
) -> AppResult<()> {
    jobs::enqueue(tx, ClearMiniApp, &ClearMiniAppJob { app_id, by }, EnqueueOptions::default()).await
}

impl Dev {
    /// What `user_id` allowed the opened copy, of what it asks for. Given for
    /// another origin it counts for nothing: the person is asked again.
    pub(crate) async fn allowed_scopes(&self, opened: &Opened, user_id: Uuid) -> AppResult<Vec<String>> {
        let allowed: Option<Vec<String>> = sqlx::query_scalar(
            "SELECT string_to_array(record->>'scope', ' ') FROM dev_oauth_standing_consents
             WHERE client_id = $1 AND subject = $2 AND kind = $3 AND for_origin = $4",
        )
        .bind(opened.app.id.to_string())
        .bind(user_id.to_string())
        .bind(opened.kind().as_str())
        .bind(&opened.origin)
        .fetch_optional(&self.core.db)
        .await?;
        let allowed = allowed.unwrap_or_default();
        Ok(allowed.into_iter().filter(|scope| scopes::includes(&opened.scopes, scope)).collect())
    }

    /// Records that `user_id` allows the opened copy `scopes`, beside what
    /// they allowed it before. Returns all they allow it now.
    pub(crate) async fn allow_mini_app(
        &self,
        opened: &Opened,
        user_id: Uuid,
        scopes: &[String],
    ) -> AppResult<Vec<String>> {
        opened.check_requested(scopes)?;
        if scopes.is_empty() {
            return self.allowed_scopes(opened, user_id).await;
        }
        let mut tx = self.core.db.begin().await?;
        // The copy as it is now, held until the consent is written: a decision about it (a review,
        // a take-down) either is seen here or finds this consent and ends or narrows it.
        let now: Option<(Option<String>, Option<Vec<String>>)> = sqlx::query_as(
            "SELECT CASE WHEN $2 THEN launch_url ELSE live_launch_url END, CASE WHEN $2 THEN scopes ELSE live_scopes END
             FROM dev_mini_apps WHERE app_id = $1 FOR SHARE",
        )
        .bind(opened.app.id)
        .bind(opened.draft)
        .fetch_optional(&mut *tx)
        .await?;
        let Some((Some(launch_url), Some(asked))) = now else {
            bail!(not_found, "MINI_APP_NOT_FOUND", "mini app not found")
        };
        // Moved while the person was reading: they allowed another party.
        if origin_of(&launch_url) != opened.origin {
            return Ok(Vec::new());
        }
        check_requested(&asked, scopes)?;
        self.oauth_store()
            .of(opened.kind())
            .allow_mini_app(
                &mut tx,
                &ClientId::new(opened.app.id.to_string()),
                &user_id.to_string(),
                &opened.origin,
                &scope_set(scopes),
                self.revocation_window(),
            )
            .await
            .map_err(storage)?;
        tx.commit().await?;
        if !token_scopes(scopes).is_empty() {
            self.announce_consent(&opened.app, user_id, scopes).await?;
        }
        self.allowed_scopes(opened, user_id).await
    }

    /// A code for `scopes`, issued by the session `session_id` for the page
    /// that is open, or what the person has to be asked first.
    pub(crate) async fn authorize_mini_app(
        &self,
        opened: &Opened,
        user_id: Uuid,
        session_id: Uuid,
        scopes: &[String],
        code_challenge: &str,
    ) -> AppResult<Authorized> {
        ensure!(
            is_s256_challenge(code_challenge),
            invalid,
            "CODE_CHALLENGE_INVALID",
            "the code challenge is not an S256 challenge"
        );
        opened.check_requested(scopes)?;
        let carried = token_scopes(scopes);
        ensure!(!carried.is_empty(), invalid, "SCOPES_REQUIRED", "name a scope a token carries");
        self.core
            .cache
            .rate_limit(limits::DEV_MINI_APP_AUTHORIZE, user_id, AUTHORIZATIONS_PER_MINUTE, Duration::from_secs(60))
            .await?;
        let missing = |allowed: Vec<String>| -> Vec<String> {
            scopes.iter().filter(|scope| !scopes::includes(&allowed, scope)).cloned().collect()
        };
        let to_allow = missing(self.allowed_scopes(opened, user_id).await?);
        if !to_allow.is_empty() {
            return Ok(Authorized::ToAllow(scopes::describe(&to_allow)));
        }
        let code = self.issue_bridge_code(opened, user_id, session_id, &carried, code_challenge).await?;
        // A withdrawal removes the consent and the codes together. Asked again now that the code is
        // in the store: either this sees the consent gone and takes the code back, or the code was
        // there before and went with it. Never a valid code for a consent that is gone, nor for a
        // mini app taken down meanwhile.
        let open = self.openable_mini_app(&opened.app.id.to_string(), user_id, opened.draft).await;
        let to_allow = match open {
            Ok((_, open)) => self.allowed_scopes(&open, user_id).await.map(missing),
            Err(e) => Err(e),
        };
        match to_allow {
            Ok(to_allow) if to_allow.is_empty() => Ok(Authorized::Code(code)),
            gone => {
                self.take_back_code(&code).await?;
                Ok(Authorized::ToAllow(scopes::describe(&gone?)))
            }
        }
    }

    /// The scopes a token of a consent of `kind` may carry for the mini app of
    /// `app_id`: what its approved copy asks for, or its draft while its owner
    /// is in developer mode.
    pub(crate) async fn mini_app_token_scopes(
        &self,
        db: &mut sqlx::PgConnection,
        app_id: Uuid,
        kind: ConsentKind,
    ) -> AppResult<Vec<String>> {
        let asked: Option<Vec<String>> = sqlx::query_scalar(
            "SELECT CASE WHEN NOT $2 THEN COALESCE(m.live_scopes, '{}') WHEN d.user_id IS NULL THEN '{}' ELSE m.scopes END
             FROM dev_mini_apps m JOIN dev_apps p ON p.id = m.app_id
             LEFT JOIN dev_developer_modes d ON d.user_id = p.owner_id
             WHERE m.app_id = $1",
        )
        .bind(app_id)
        .bind(kind == ConsentKind::MiniAppDraft)
        .fetch_optional(db)
        .await?;
        Ok(token_scopes(&asked.unwrap_or_default()))
    }

    /// Ends, on the caller's transaction, what anybody allowed the mini app of
    /// `app_id` in consents of `kinds`, and what was issued from it. From its
    /// commit on none of it stands, however many people that is; the job
    /// `dev.clear_mini_app` takes it away. Call [`Dev::forget_app`] after
    /// it. `by`: who ends it (`AccessEnd::by`).
    pub(crate) async fn end_mini_app(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        app_id: Uuid,
        kinds: &[ConsentKind],
        by: Option<Uuid>,
    ) -> AppResult<()> {
        let mut ended = false;
        for kind in kinds {
            let store = self.oauth_store().of(*kind);
            ended |=
                store.end_for_everyone(tx, &app_id.to_string(), self.revocation_window()).await.map_err(storage)?;
        }
        if ended {
            queue_clearing(tx, app_id, by).await?;
        }
        Ok(())
    }

    /// The approved copy of the mini app of `app` is for adults only from now
    /// on: what others allowed it ends, as [`Self::end_mini_app`] ends it for everybody.
    pub(crate) async fn end_for_minors(&self, tx: &mut Transaction<'_, Postgres>, app: &AppRow) -> AppResult<()> {
        let (client_id, owner) = (app.id.to_string(), app.owner_id.to_string());
        let store = self.oauth_store().of(ConsentKind::MiniApp);
        if store.end_for_minors(tx, &client_id, &owner, self.revocation_window()).await.map_err(storage)? {
            queue_clearing(tx, app.id, None).await?;
        }
        Ok(())
    }

    /// The mini app of `app_id` asks for `asked` from now on and is served from
    /// where it was, on the caller's transaction. A scope it no longer asks for
    /// is out of what people allowed it, and the tokens that carry it are over,
    /// with what they were given by it (webhooks, a stream key), however many
    /// people that is: one row a scope, and the job `dev.clear_mini_app` writes
    /// it into the consents. Call [`Dev::forget_app`] after it. A scope it did
    /// not ask for before, or did and dropped, is asked of them when it is needed. `by`: who changed
    /// it (`AccessEnd::by`).
    pub(crate) async fn mini_app_asks(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        app_id: Uuid,
        kind: ConsentKind,
        was: &[String],
        asked: &[String],
        by: Option<Uuid>,
    ) -> AppResult<()> {
        let mut dropped = scopes::dropped(was, asked);
        // Under the names a token has for them too.
        dropped.extend(token_scopes(&dropped));
        dropped.sort();
        dropped.dedup();
        if dropped.is_empty() {
            return Ok(());
        }
        let store = self.oauth_store().of(kind);
        if store.drop_scopes(tx, &app_id.to_string(), &dropped, self.revocation_window()).await.map_err(storage)? {
            queue_clearing(tx, app_id, by).await?;
        }
        Ok(())
    }

    /// The body of the job `dev.clear_mini_app`: takes away a page of what has
    /// ended for many at once, or of who opened a mini app that is deleted, and
    /// queues the next. Whether there was any.
    pub async fn clear_mini_app(&self, job: &ClearMiniAppJob) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let store = self.oauth_store();
        let mut cleared =
            store.clear_ended(&mut tx, &job.app_id.to_string(), CLEARED_AT_A_TIME, job.by).await.map_err(storage)?;
        if !cleared {
            // A mini app the application has had since keeps its own.
            let uses = sqlx::query(
                "DELETE FROM dev_mini_app_uses WHERE app_id = $1 AND user_id IN (
                     SELECT u.user_id FROM dev_mini_app_uses u
                     WHERE u.app_id = $1 AND NOT EXISTS (
                         SELECT 1 FROM dev_mini_apps m WHERE m.app_id = u.app_id AND m.created_at <= u.used_at)
                     ORDER BY u.user_id LIMIT $2 FOR UPDATE)",
            )
            .bind(job.app_id)
            .bind(CLEARED_AT_A_TIME)
            .execute(&mut *tx)
            .await?;
            cleared = uses.rows_affected() > 0;
        }
        if !cleared {
            // Where the webhooks of a deleted application went: they are gone by now.
            sqlx::query(
                "DELETE FROM dev_webhook_destinations
                 WHERE app_id = $1 AND NOT EXISTS (SELECT 1 FROM dev_apps WHERE id = $1)",
            )
            .bind(job.app_id)
            .execute(&mut *tx)
            .await?;
        }
        if cleared {
            queue_clearing(&mut tx, job.app_id, job.by).await?;
        }
        tx.commit().await?;
        Ok(cleared)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_an_s256_challenge_is_taken() {
        // RFC 7636 appendix B.
        assert!(is_s256_challenge("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"));
        for bad in [
            "",
            "plain-verifier",
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-c",
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw+cM",
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM=",
        ] {
            assert!(!is_s256_challenge(bad), "{bad:?}");
        }
    }

    #[test]
    fn a_token_carries_what_it_is_for() {
        let asked = ["profile", "friends", "account", "chat:write"].map(str::to_owned);
        assert_eq!(token_scopes(&asked), [SIGN_IN_SCOPE, "chat:write"]);
        assert!(token_scopes(&asked[..2]).is_empty());
    }
}
