//! What a person allowed a mini app, and the authorization code it gets for
//! it (`docs/develop/miniapps.md`).
//!
//! It is a consent of the application like the one of the consent screen, in
//! the same table (`dev_oauth_consents`) and apart from it: a kind for the
//! approved copy of the mini app and one for the draft its owner tries
//! ([`ConsentKind`]). Its scopes are the manifest's, and it holds for the
//! origin the copy was served from. Every token and code says which consent
//! it came from, so whatever ends one ends exactly what was issued from it,
//! in the same transaction.
//!
//! The code is the authorization server's own (`oauth-as`): it is bound to
//! the application, the PKCE challenge and the session that asked, and is
//! redeemed at the token endpoint. The bridge hands it over, so it names no
//! redirect URI.
use std::time::Duration;

use oauth_as::ClientId;
use tokuly_core::prelude::*;
use tokuly_proto::dev::ScopeInfo;

use crate::{
    Dev,
    apps::AppRow,
    oauth::{scope_set, storage},
    oauth_store::{ConsentKind, MiniAppConsents},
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

impl Dev {
    /// What `user_id` allowed the opened copy, of what it asks for. Given for
    /// another origin it counts for nothing: the person is asked again.
    pub(crate) async fn allowed_scopes(&self, opened: &Opened, user_id: Uuid) -> AppResult<Vec<String>> {
        let allowed: Option<Vec<String>> = sqlx::query_scalar(
            "SELECT string_to_array(record->>'scope', ' ') FROM dev_oauth_consents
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

    /// Ends, on the caller's transaction, what `which` names and what was
    /// issued from it. Hand the result to [`Self::forget_tokens`] once it has
    /// committed.
    pub(crate) async fn end_mini_app_consents(
        &self,
        tx: &mut sqlx::PgConnection,
        which: MiniAppConsents<'_>,
    ) -> AppResult<Vec<String>> {
        let removed =
            self.oauth_store().end_mini_app_consents(tx, which, self.revocation_window()).await.map_err(storage)?;
        Ok(removed.access_tokens)
    }

    /// A copy of the mini app of `app_id` is served from `launch_url` and asks
    /// for `asked` from now on, on the caller's transaction. Another origin is
    /// another party: what people allowed the one before ends. A scope it no
    /// longer asks for is taken out of what they allowed, and the tokens that
    /// carry it end, with what they were given by it (webhooks, a stream key); a
    /// scope it did not ask for before is asked of them when it is needed. `by`:
    /// who changed it (`AccessEnd::by`). The result as for [`Self::end_mini_app_consents`].
    pub(crate) async fn mini_app_changed(
        &self,
        tx: &mut sqlx::PgConnection,
        app_id: Uuid,
        kind: ConsentKind,
        launch_url: &str,
        asked: &[String],
        by: Option<Uuid>,
    ) -> AppResult<Vec<String>> {
        let client_id = app_id.to_string();
        let which = MiniAppConsents {
            client_ids: std::slice::from_ref(&client_id),
            kinds: &[kind],
            not_for_origin: Some(&origin_of(launch_url)),
            not_adults_but: None,
            by,
        };
        let mut ended = self.end_mini_app_consents(tx, which).await?;
        let allowed = scopes::with_implied(asked);
        let carried = token_scopes(&allowed);
        let narrowed = self
            .oauth_store()
            .narrow_mini_app_consents(tx, &client_id, kind, &allowed, &carried, self.revocation_window(), by)
            .await
            .map_err(storage)?;
        ended.extend(narrowed.access_tokens);
        Ok(ended)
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
