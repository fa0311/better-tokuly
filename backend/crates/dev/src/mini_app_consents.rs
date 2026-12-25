//! What a person allowed a mini app, and the authorization code it gets for
//! it (`docs/develop/miniapps.md`).
//!
//! One record holds it all: the application's OAuth consent
//! (`dev_oauth_consents`), with a row per copy of the mini app hanging on it
//! (`dev_mini_app_consents`: the approved copy, or the draft its owner
//! tries). Such a row holds for the origin and the scopes the copy had when
//! the person agreed. Whatever ends one ends the application's tokens and
//! codes for that person in the same transaction
//! ([`OAuthStore::end_mini_app_consents`](crate::oauth_store::OAuthStore::end_mini_app_consents)),
//! so no check has to ask later which copy a token came from.
//!
//! The code is the authorization server's own (`oauth-as`): it is bound to
//! the application, the PKCE challenge and the session that asked, and is
//! redeemed at the token endpoint. The bridge hands it over, so it names no
//! redirect URI, and that is how the token endpoint knows it.
use std::time::Duration;

use tokuly_core::prelude::*;
use tokuly_proto::dev::ScopeInfo;

use crate::{Dev, apps::AppRow, oauth_store::MiniAppConsents, scopes};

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
    fn is_what_was_agreed(&self, origin: &str, scopes: &[String]) -> bool {
        let sorted = |scopes: &[String]| {
            let mut scopes = scopes.to_vec();
            scopes.sort();
            scopes
        };
        origin == self.origin && sorted(scopes) == sorted(&self.scopes)
    }

    fn check_requested(&self, scopes: &[String]) -> AppResult<()> {
        if let Some(extra) = scopes.iter().find(|scope| !scopes::includes(&self.scopes, scope)) {
            bail!(invalid, "SCOPE_NOT_REQUESTED", "the manifest does not ask for {extra:?}");
        }
        Ok(())
    }
}

/// What an authorization comes to.
pub(crate) enum Authorized {
    Code(String),
    /// The person has not allowed these yet.
    ToAllow(Vec<ScopeInfo>),
}

impl Dev {
    /// What `user_id` allowed the opened copy. Given for another origin or
    /// another set of scopes it counts for nothing: the person is asked again.
    pub(crate) async fn allowed_scopes(&self, opened: &Opened, user_id: Uuid) -> AppResult<Vec<String>> {
        let row: Option<(Vec<String>, String, Vec<String>)> = sqlx::query_as(
            "SELECT m.scopes, m.for_origin, m.for_scopes FROM dev_mini_app_consents m
             JOIN dev_oauth_consents c ON c.consent_id = m.consent_id
             WHERE c.client_id = $1::text AND c.subject = $2::text AND m.draft = $3",
        )
        .bind(opened.app.id.to_string())
        .bind(user_id.to_string())
        .bind(opened.draft)
        .fetch_optional(&self.core.db)
        .await?;
        let Some((allowed, origin, scopes)) = row else { return Ok(Vec::new()) };
        Ok(if opened.is_what_was_agreed(&origin, &scopes) { allowed } else { Vec::new() })
    }

    /// Records that `user_id` allows the opened copy `scopes`, beside what
    /// they allowed it before; what they allowed it for another origin or
    /// set of scopes is replaced. Returns all they allow it now.
    pub(crate) async fn allow_mini_app(
        &self,
        opened: &Opened,
        user_id: Uuid,
        scopes: &[String],
    ) -> AppResult<Vec<String>> {
        opened.check_requested(scopes)?;
        // The consent it hangs on: with no scope of the consent screen when there was none.
        let consent = self.record_consent(opened.app.id, user_id, &[]).await?;
        let written = sqlx::query(
            "INSERT INTO dev_mini_app_consents AS held (consent_id, draft, scopes, for_origin, for_scopes)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (consent_id, draft) DO UPDATE
                SET scopes = CASE
                        WHEN held.for_origin = EXCLUDED.for_origin
                         AND held.for_scopes @> EXCLUDED.for_scopes AND held.for_scopes <@ EXCLUDED.for_scopes
                        THEN ARRAY(SELECT DISTINCT s FROM unnest(held.scopes || EXCLUDED.scopes) AS s ORDER BY s)
                        ELSE EXCLUDED.scopes END,
                    for_origin = EXCLUDED.for_origin, for_scopes = EXCLUDED.for_scopes, updated_at = now()",
        )
        .bind(consent.consent_id.as_ref())
        .bind(opened.draft)
        .bind(scopes)
        .bind(&opened.origin)
        .bind(&opened.scopes)
        .execute(&self.core.db)
        .await;
        match written {
            Ok(_) => {}
            // Withdrawn between the two statements: that is the later decision.
            Err(sqlx::Error::Database(e)) if e.is_foreign_key_violation() => return Ok(Vec::new()),
            Err(e) => return Err(e.into()),
        }
        let on_the_account = token_scopes(scopes);
        if !on_the_account.is_empty() {
            self.announce_consent(&opened.app, user_id, &consent.consent_id, scopes).await?;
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
            .rate_limit(
                &format!("dev-mini-app-authorize:{user_id}"),
                AUTHORIZATIONS_PER_MINUTE,
                Duration::from_secs(60),
            )
            .await?;
        let missing = |allowed: Vec<String>| -> Vec<String> {
            scopes.iter().filter(|scope| !scopes::includes(&allowed, scope)).cloned().collect()
        };
        let to_allow = missing(self.allowed_scopes(opened, user_id).await?);
        if !to_allow.is_empty() {
            return Ok(Authorized::ToAllow(scopes::describe(&to_allow)));
        }
        let code = self.issue_bridge_code(opened.app.id, user_id, session_id, &carried, code_challenge).await?;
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

    /// The scopes a token of the mini app of `app_id` may carry: what its
    /// approved copy asks for, and its draft while its owner is in developer mode.
    pub(crate) async fn mini_app_token_scopes(&self, app_id: Uuid) -> AppResult<Vec<String>> {
        let asked: Option<Vec<String>> = sqlx::query_scalar(
            "SELECT COALESCE(m.live_scopes, '{}') || CASE WHEN d.user_id IS NULL THEN '{}' ELSE m.scopes END
             FROM dev_mini_apps m JOIN dev_apps p ON p.id = m.app_id
             LEFT JOIN dev_developer_modes d ON d.user_id = p.owner_id
             WHERE m.app_id = $1",
        )
        .bind(app_id)
        .fetch_optional(&self.core.db)
        .await?;
        Ok(token_scopes(&asked.unwrap_or_default()))
    }

    /// Ends, on the caller's transaction, what `which` names, with the tokens
    /// and codes of those people. Hand the result to [`Self::forget_tokens`]
    /// once it has committed.
    pub(crate) async fn end_mini_app_consents(
        &self,
        tx: &mut sqlx::PgConnection,
        which: MiniAppConsents<'_>,
    ) -> AppResult<Vec<String>> {
        let removed = self
            .oauth_store()
            .end_mini_app_consents(tx, which, self.revocation_window())
            .await
            .map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        Ok(removed.access_tokens)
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
