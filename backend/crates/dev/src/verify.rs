//! The API token verifier: what core's auth middleware asks on every
//! request made with a `tkl_…` bearer token.
//!
//! The answer is kept in Valkey (`dev:tok:<keyed hash>`) through
//! [`ReadThrough`]; the database is read at most once a minute per token,
//! and never for a string that is not a well-formed token (the checksum
//! settles that for free). Everything that ends a token's life — revocation,
//! a ban, a changed password, a deleted application — has the answer forgotten, so it takes
//! effect with the next request rather than when the entry expires, and a
//! request that read the database a moment before cannot put its "valid"
//! back. What a mini app was allowed can end for everybody at once, a million
//! tokens with it: those answers are not forgotten one by one. Each says since
//! when its consent is given, and until when such consents have ended
//! ([`Dev::ended_until`]) is one more kept value, per mini app, forgotten when
//! it ends. Without Valkey every token is judged against the database.
use std::time::Duration;

use async_trait::async_trait;
use chrono::Utc;
use http::HeaderMap;
use serde::{Deserialize, Serialize};
use sqlx::PgConnection;
use tokuly_core::{
    analytics::AnalyticsEvent,
    api_tokens::{ApiCall, ApiToken, ApiTokenKind, ApiTokenVerifier, Scopes, TokenRejection, included},
    auth::presented_token,
    cache::{Json, Loaded, ReadThrough},
    prelude::*,
};

use crate::{
    Dev,
    mini_app_consents::{Ended, SIGN_IN_SCOPE},
    oauth_store::ConsentKind,
    secrets::{self, SecretKind},
};

/// How long a valid answer is trusted before the database is asked again.
/// Bounds how long a change takes to reach a token while the event about it
/// is late.
const VALID_TTL: Duration = Duration::from_secs(60);
/// Unknown strings are remembered briefly, so guessing does not reach the database.
const INVALID_TTL: Duration = Duration::from_secs(30);
/// Expired and revoked tokens stay that way.
const DEAD_TTL: Duration = Duration::from_secs(300);

/// How long a request waits for the kept answer before the database is asked.
const CACHE_TIMEOUT: Duration = Duration::from_millis(250);

/// Analytics event recorded for every request made with a token.
pub(crate) const USAGE_EVENT: &str = "dev.api.request";

/// A cached answer.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
enum Verdict {
    Valid(ApiToken),
    Invalid,
    Expired,
    Revoked,
    /// The account the token acts for (a bot's owner) is under the minimum
    /// age: refused like a revoked token until that birthday, so that an
    /// application learns nothing about the age.
    TooYoung,
    /// The application is suspended: taken down, or its owner is suspended,
    /// under the minimum age or has yet to confirm its address. One answer
    /// for all of them: which it is concerns the owner, not the users.
    AppSuspended,
    /// The account the token acts for (a bot's owner) has yet to confirm its
    /// address where the server asks for that first.
    Unverified,
}

impl Verdict {
    fn ttl(&self) -> Duration {
        match self {
            Self::Valid(token) => match token.expires_at {
                Some(at) => (at - Utc::now()).to_std().unwrap_or_default().clamp(Duration::from_secs(1), VALID_TTL),
                None => VALID_TTL,
            },
            Self::Invalid => INVALID_TTL,
            Self::Expired | Self::Revoked => DEAD_TTL,
            Self::TooYoung | Self::AppSuspended | Self::Unverified => VALID_TTL,
        }
    }

    fn into_result(self) -> Result<ApiToken, TokenRejection> {
        match self {
            // The entry may outlive the token by a moment.
            Self::Valid(token) if token.expires_at.is_some_and(|at| at <= Utc::now()) => Err(TokenRejection::Expired),
            Self::Valid(token) => Ok(token),
            Self::Invalid => Err(TokenRejection::Invalid),
            Self::Expired => Err(TokenRejection::Expired),
            Self::Revoked | Self::TooYoung => Err(TokenRejection::Revoked),
            Self::AppSuspended => Err(TokenRejection::AppSuspended),
            Self::Unverified => Err(TokenRejection::Unverified),
        }
    }
}

fn cache_key(token_hash: &str) -> String {
    format!("dev:tok:{token_hash}")
}

fn ended_key(app_id: Uuid, kind: ConsentKind) -> String {
    format!("dev:ended:{app_id}:{}", kind.as_str())
}

/// The consent inside a mini app that a token came from.
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
struct Allowed {
    app_id: Uuid,
    kind: ConsentKind,
    granted_at_ns: i64,
}

/// A verdict as it is kept, with what it stands on besides.
#[derive(Debug, Clone, Serialize, Deserialize)]
struct Answer {
    verdict: Verdict,
    allowed: Option<Allowed>,
}

/// An answer, and whether the token was found under the previous TOKULY_SECRET.
struct Judged {
    answer: Answer,
    renewed: bool,
}

impl Judged {
    fn current(verdict: Verdict) -> Self {
        Self { answer: Answer { verdict, allowed: None }, renewed: false }
    }
}

#[derive(sqlx::FromRow)]
struct TokenLookup {
    id: Uuid,
    name: String,
    token_hash: String,
    kind: String,
    user_id: Uuid,
    created_by: Uuid,
    scopes: Vec<String>,
    rate_tier: String,
    password_mark: Option<String>,
    expires_at: Option<Time>,
    revoked: bool,
    account_gone: bool,
    creator_gone: bool,
    creator_password_hash: Option<String>,
    /// A bot has no birthdate of its own: its owner made the token.
    creator_birthdate: Option<chrono::NaiveDate>,
    creator_time_zone: String,
    creator_confirmed: bool,
    /// For a bot token the owner's address (a token of a handed-over bot is
    /// revoked): what makes a bot a demo bot.
    creator_email: Option<String>,
    bot_disabled: bool,
    /// A bot token made by someone who no longer owns the bot (it was handed over).
    creator_not_owner: bool,
}

/// The start of every reading of [`TokenLookup`]: a personal or bot token with its account and its creator.
macro_rules! select_tokens {
    () => {
        "SELECT t.id, t.name, t.token_hash, t.kind, t.user_id, t.created_by, t.scopes, t.rate_tier, t.password_mark, t.expires_at,
                    t.revoked_at IS NOT NULL AS revoked,
                    (u.banned_at IS NOT NULL OR u.deleted_at IS NOT NULL) AS account_gone,
                    (c.banned_at IS NOT NULL OR c.deleted_at IS NOT NULL) AS creator_gone,
                    c.password_hash AS creator_password_hash,
                    c.birthdate AS creator_birthdate, c.time_zone AS creator_time_zone,
                    c.email_verified_at IS NOT NULL AS creator_confirmed,
                    c.email::text AS creator_email,
                    COALESCE(b.disabled_at IS NOT NULL, false) AS bot_disabled,
                    (t.kind = 'bot' AND u.bot_owner_id IS DISTINCT FROM t.created_by) AS creator_not_owner
             FROM dev_tokens t
             JOIN users u ON u.id = t.user_id
             JOIN users c ON c.id = t.created_by
             LEFT JOIN dev_bots b ON b.user_id = t.user_id"
    };
}

/// What an OAuth access token stands for besides its record: the
/// application, the person and the authorization behind it as they are now.
#[derive(sqlx::FromRow)]
struct AccessLookup {
    authorization_id: Option<Uuid>,
    /// Since when it is given.
    granted_at_ns: Option<i64>,
    app_active: bool,
    app_name: String,
    /// What it asks for on the consent screen.
    registered: Vec<String>,
    rate_tier: String,
    account_gone: bool,
    account_birthdate: Option<chrono::NaiveDate>,
    account_time_zone: String,
    account_confirmed: bool,
    /// The application's owner is suspended or deleted.
    owner_gone: bool,
    owner_birthdate: Option<chrono::NaiveDate>,
    owner_time_zone: String,
    owner_confirmed: bool,
}

impl Dev {
    /// A fingerprint of an account's password hash. A token remembers the
    /// one of its creator; a different one later means the password changed.
    ///
    /// One rule, a token is good for the password it was made under, applied
    /// in two places. [`Self::token_verdict`] compares on every look at the
    /// database, which alone refuses a token between the change and the
    /// arrival of its event, and one whose creation read the old password and
    /// committed after the event was handled. `identity.user.password_changed`
    /// revokes the rows and has the kept answers forgotten
    /// ([`Self::on_password_changed`]).
    pub(crate) fn password_mark(&self, password_hash: Option<&str>) -> Option<String> {
        self.password_marks(password_hash).into_iter().next()
    }

    /// [`Self::password_mark`] under the current and the previous TOKULY_SECRET.
    pub(crate) fn password_marks(&self, password_hash: Option<&str>) -> Vec<String> {
        let Some(hash) = password_hash else { return Vec::new() };
        self.core.keys.macs("dev/password-mark", hash.as_bytes()).iter().map(|mark| hex::encode(&mark[..16])).collect()
    }

    /// Judges a personal access token or bot token against the database, by
    /// its hashes under the current and the previous TOKULY_SECRET. A token
    /// stored under the previous one is stored again under the current one.
    async fn judge_token(&self, hashes: &[String]) -> AppResult<Judged> {
        let row: Option<TokenLookup> = sqlx::query_as(concat!(select_tokens!(), " WHERE t.token_hash = ANY($1)"))
            .bind(hashes)
            .fetch_optional(&self.core.db)
            .await?;
        let Some(row) = row else { return Ok(Judged::current(Verdict::Invalid)) };
        let renewed = row.token_hash != hashes[0];
        if renewed {
            // A revocation forgets the answer under the hash it finds stored,
            // the new one from now on; but a server not yet given the new
            // secret may have one under the old. It is forgotten once the row
            // is rewritten: from then on such a server finds nothing to keep.
            sqlx::query("UPDATE dev_tokens SET token_hash = $2 WHERE id = $1 AND token_hash = $3")
                .bind(row.id)
                .bind(&hashes[0])
                .bind(&row.token_hash)
                .execute(&self.core.db)
                .await?;
            self.forget_tokens(std::slice::from_ref(&row.token_hash)).await;
        }
        let verdict = self.token_verdict(row).await?;
        Ok(Judged { answer: Answer { verdict, allowed: None }, renewed })
    }

    async fn token_verdict(&self, row: TokenLookup) -> AppResult<Verdict> {
        if row.revoked || row.account_gone || row.creator_gone || row.bot_disabled || row.creator_not_owner {
            return Ok(Verdict::Revoked);
        }
        if row.expires_at.is_some_and(|at| at <= Utc::now()) {
            return Ok(Verdict::Expired);
        }
        if self.identity.too_young(row.creator_birthdate, &row.creator_time_zone) {
            return Ok(Verdict::TooYoung);
        }
        let marks = self.password_marks(row.creator_password_hash.as_deref());
        let current_mark = marks.first().cloned();
        if let Some(mark) =
            row.password_mark.as_ref().filter(|mark| marks.iter().skip(1).any(|previous| previous == *mark))
        {
            // Made under the previous TOKULY_SECRET, with the password of now:
            // the creator's tokens of that time get the current mark.
            sqlx::query("UPDATE dev_tokens SET password_mark = $2 WHERE created_by = $1 AND password_mark = $3")
                .bind(row.created_by)
                .bind(&current_mark)
                .bind(mark)
                .execute(&self.core.db)
                .await?;
        } else if row.password_mark != current_mark {
            // The creator's password changed since the token was made:
            // whoever made the token may no longer be who holds the account.
            // The same goes for every other token made under the old password.
            self.revoke_tokens_with_stale_password(row.created_by).await?;
            return Ok(Verdict::Revoked);
        }
        if self.identity.held_for_email(row.creator_confirmed) {
            return Ok(Verdict::Unverified);
        }
        let is_bot = row.kind == "bot";
        // The rule for bots holds whatever a token row says (it may predate the rule).
        let demo = is_bot && self.cfg.is_demo_operator(row.creator_email.as_deref());
        let scopes = row.scopes.into_iter().filter(|scope| !is_bot || crate::scopes::allowed_for_bots(scope, demo));
        Ok(Verdict::Valid(ApiToken {
            kind: if is_bot { ApiTokenKind::Bot } else { ApiTokenKind::Personal },
            id: row.id,
            name: row.name,
            user_id: row.user_id,
            app_id: None,
            scopes: Scopes::new(scopes),
            expires_at: row.expires_at,
            rate: self.cfg.rate_tier(&row.rate_tier),
        }))
    }

    /// Judges an OAuth access token (without its frame) by its record in the
    /// OAuth store and the application and person as they are now. A token
    /// lives an hour or so: one stored under the previous TOKULY_SECRET is
    /// not stored again.
    async fn judge_access_token(&self, access_token: &str) -> AppResult<Judged> {
        let record =
            self.oauth_store().token_of_kind(access_token).await.map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        let Some((record, kind)) = record else { return Ok(Judged::current(Verdict::Invalid)) };
        // `account` says who the person is to a mini app and opens no API: a token of that alone
        // is not an API token at all, not even for what any token may call.
        let scopes = Scopes::new(
            record.scope.iter().map(|scope| scope.as_str()).filter(|scope| *scope != SIGN_IN_SCOPE).map(str::to_owned),
        );
        if scopes.is_empty() && record.scope.contains(SIGN_IN_SCOPE) {
            return Ok(Judged::current(Verdict::Invalid));
        }
        let ids = (Uuid::parse_str(record.client_id.as_str()), record.subject.as_deref().map(Uuid::parse_str));
        let (Ok(app_id), Some(Ok(user_id))) = ids else { return Ok(Judged::current(Verdict::Invalid)) };
        let mut db = self.core.db.acquire().await?;
        let expires_at = Some(record.expires_at.into());
        let answer = self.consent_verdict(&mut db, app_id, user_id, kind, scopes, expires_at).await?;
        Ok(Judged { answer, renewed: false })
    }

    /// Judges what `user_id` allowed the application in the consent of `kind`,
    /// for a use of `scopes` until `expires_at`, by the application, the person
    /// and the consent as they are now. What the application asks for bounds
    /// it: a scope it no longer asks for is held by nothing it was issued.
    async fn consent_verdict(
        &self,
        db: &mut PgConnection,
        app_id: Uuid,
        user_id: Uuid,
        kind: ConsentKind,
        scopes: Scopes,
        expires_at: Option<Time>,
    ) -> AppResult<Answer> {
        let plain = |verdict| Ok(Answer { verdict, allowed: None });
        let row: Option<AccessLookup> = sqlx::query_as(
            "SELECT a.listed_id AS authorization_id, a.granted_at_ns, p.status = 'active' AS app_active, p.name AS app_name,
                    p.scopes AS registered, p.rate_tier,
                    (u.banned_at IS NOT NULL OR u.deleted_at IS NOT NULL) AS account_gone,
                    u.birthdate AS account_birthdate, u.time_zone AS account_time_zone,
                    u.email_verified_at IS NOT NULL AS account_confirmed,
                    (w.banned_at IS NOT NULL OR w.deleted_at IS NOT NULL) AS owner_gone,
                    w.birthdate AS owner_birthdate, w.time_zone AS owner_time_zone,
                    w.email_verified_at IS NOT NULL AS owner_confirmed
             FROM dev_apps p
             JOIN users u ON u.id = $2
             JOIN users w ON w.id = p.owner_id
             LEFT JOIN dev_oauth_standing_consents a ON a.client_id = p.id::text AND a.subject = u.id::text AND a.kind = $3
             WHERE p.id = $1",
        )
        .bind(app_id)
        .bind(user_id)
        .bind(kind.as_str())
        .fetch_optional(&mut *db)
        .await?;
        let Some(row) = row else { return plain(Verdict::Revoked) };
        // No authorization: the person withdrew it, or it ended.
        let given = row.authorization_id.zip(row.granted_at_ns).filter(|_| !row.account_gone);
        let Some((authorization_id, granted_at_ns)) = given else { return plain(Verdict::Revoked) };
        if expires_at.is_some_and(|at| at <= Utc::now()) {
            return plain(Verdict::Expired);
        }
        // The rule of `AppRow::is_usable`.
        if !row.app_active
            || row.owner_gone
            || self.identity.too_young(row.owner_birthdate, &row.owner_time_zone)
            || self.identity.held_for_email(row.owner_confirmed)
        {
            return plain(Verdict::AppSuspended);
        }
        if self.identity.too_young(row.account_birthdate, &row.account_time_zone) {
            return plain(Verdict::TooYoung);
        }
        if self.identity.held_for_email(row.account_confirmed) {
            return plain(Verdict::Unverified);
        }
        let asked = Scopes::new(self.asked_scopes(db, app_id, &row.registered, kind).await?);
        let scopes = within(&scopes, &asked);
        let verdict = Verdict::Valid(ApiToken {
            kind: ApiTokenKind::OAuth,
            id: authorization_id,
            name: row.app_name,
            user_id,
            app_id: Some(app_id),
            scopes,
            expires_at,
            rate: self.cfg.rate_tier(&row.rate_tier),
        });
        let allowed = (kind != ConsentKind::Screen).then_some(Allowed { app_id, kind, granted_at_ns });
        Ok(Answer { verdict, allowed })
    }

    /// What a personal or bot token may do now, by its ID; `None` when nothing.
    pub(crate) async fn scopes_of_token(&self, token_id: Uuid) -> AppResult<Option<Scopes>> {
        let row: Option<TokenLookup> = sqlx::query_as(concat!(select_tokens!(), " WHERE t.id = $1"))
            .bind(token_id)
            .fetch_optional(&self.core.db)
            .await?;
        let Some(row) = row else { return Ok(None) };
        Ok(self.token_verdict(row).await?.into_result().ok().map(|token| token.scopes))
    }

    /// What an application may do now under a consent, by its ID: what the
    /// person allowed of what the application (or its mini app) still asks
    /// for, as a token refreshed now would hold it. `None` when nothing.
    pub(crate) async fn scopes_of_consent(&self, db: &mut PgConnection, consent_id: Uuid) -> AppResult<Option<Scopes>> {
        let row: Option<(Uuid, Uuid, String, Vec<String>)> = sqlx::query_as(
            "SELECT client_id::uuid, subject::uuid, kind, string_to_array(record->>'scope', ' ')
             FROM dev_oauth_standing_consents WHERE listed_id = $1",
        )
        .bind(consent_id)
        .fetch_optional(&mut *db)
        .await?;
        let Some((app_id, user_id, kind, allowed)) = row else { return Ok(None) };
        let kind = ConsentKind::read(&kind).map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        let answer = self.consent_verdict(db, app_id, user_id, kind, Scopes::new(allowed), None).await?;
        Ok(answer.verdict.into_result().ok().map(|token| token.scopes))
    }

    /// What a consent of `kind` can be asked for: the scopes the application
    /// `registered`, or those of its mini app's manifest.
    pub(crate) async fn asked_scopes(
        &self,
        db: &mut PgConnection,
        app_id: Uuid,
        registered: &[String],
        kind: ConsentKind,
    ) -> AppResult<Vec<String>> {
        match kind {
            ConsentKind::Screen => Ok(registered.to_vec()),
            kind => self.mini_app_token_scopes(db, app_id, kind).await,
        }
    }

    /// Holds a personal or bot token until `tx` ends. By what its own row and
    /// its bot's say; the request it came with was judged a moment ago, and
    /// what else ends it (a ban, a changed password) comes to its row and
    /// waits there.
    async fn hold_token(tx: &mut PgConnection, token_id: Uuid) -> AppResult<bool> {
        let held: Option<Uuid> = sqlx::query_scalar("SELECT id FROM dev_tokens WHERE id = $1 FOR SHARE")
            .bind(token_id)
            .fetch_optional(&mut *tx)
            .await?;
        if held.is_none() {
            return Ok(false);
        }
        Ok(sqlx::query_scalar(
            "SELECT t.revoked_at IS NULL AND b.disabled_at IS NULL AND (t.kind <> 'bot' OR u.bot_owner_id = t.created_by)
             FROM dev_tokens t JOIN users u ON u.id = t.user_id LEFT JOIN dev_bots b ON b.user_id = t.user_id
             WHERE t.id = $1",
        )
        .bind(token_id)
        .fetch_one(&mut *tx)
        .await?)
    }

    /// Holds the application, the consent and the access token of a request
    /// until `tx` ends, in the order everything that ends them takes them.
    async fn hold_consent(&self, tx: &mut PgConnection, headers: &HeaderMap, consent_id: Uuid) -> AppResult<bool> {
        let app: Option<Uuid> = sqlx::query_scalar(
            "SELECT p.id FROM dev_oauth_consents c JOIN dev_apps p ON p.id::text = c.client_id
             WHERE c.listed_id = $1 FOR SHARE OF p",
        )
        .bind(consent_id)
        .fetch_optional(&mut *tx)
        .await?;
        let consent: Option<Uuid> =
            sqlx::query_scalar("SELECT listed_id FROM dev_oauth_standing_consents WHERE listed_id = $1 FOR KEY SHARE")
                .bind(consent_id)
                .fetch_optional(&mut *tx)
                .await?;
        let presented = presented_token(headers).unwrap_or_default();
        let credential = secrets::unwrap(SecretKind::Access, &presented).unwrap_or_default();
        let token: Option<String> =
            sqlx::query_scalar("SELECT token_hash FROM dev_oauth_access_tokens WHERE token_hash = ANY($1) FOR SHARE")
                .bind(self.core.keys.token_hashes(credential))
                .fetch_optional(&mut *tx)
                .await?;
        Ok(app.is_some() && consent.is_some() && token.is_some())
    }

    /// See [`tokuly_core::api_tokens::ApiTokens::hold`].
    async fn hold(&self, tx: &mut PgConnection, headers: &HeaderMap, token: &ApiToken, scope: &str) -> AppResult<()> {
        let (held, scopes) = match token.kind {
            ApiTokenKind::Personal | ApiTokenKind::Bot => {
                (Self::hold_token(tx, token.id).await?, Some(token.scopes.clone()))
            }
            ApiTokenKind::OAuth => {
                let held = self.hold_consent(tx, headers, token.id).await?;
                (held, if held { self.scopes_of_consent(tx, token.id).await? } else { None })
            }
        };
        if !held {
            return Err(AppError::unauthenticated(TokenRejection::Revoked.reason(), "this token was taken back"));
        }
        ensure!(
            scopes.is_some_and(|scopes| scopes.allows(scope)),
            denied,
            "INSUFFICIENT_SCOPE",
            "this token no longer gives {scope}"
        );
        Ok(())
    }

    async fn verdict(&self, token: &str) -> AppResult<Verdict> {
        let Some(kind @ (SecretKind::Personal | SecretKind::Bot | SecretKind::Access)) = secrets::kind_of(token) else {
            // Not a bearer token at all (malformed, or a refresh token,
            // client secret...): no need to look anywhere.
            return Ok(Verdict::Invalid);
        };
        // An OAuth access token is the library's credential in our frame, and
        // it is known by the hash of the credential: what the OAuth store keys
        // it by, and what its revocations tell the cache to forget.
        let credential = match kind {
            SecretKind::Access => secrets::unwrap(SecretKind::Access, token).unwrap_or(token),
            _ => token,
        };
        let hashes = self.core.keys.token_hashes(credential);
        let Json(answer) = self
            .verdicts()
            .get_or_load(&cache_key(&hashes[0]), || async {
                let Judged { answer, renewed } = match kind {
                    SecretKind::Access => self.judge_access_token(credential).await?,
                    _ => self.judge_token(&hashes).await?,
                };
                // Revoking forgets the answer by the stored hash: one found
                // under another is not kept.
                let keep = (!renewed).then(|| answer.verdict.ttl());
                AppResult::Ok(Loaded { value: Json(answer), keep })
            })
            .await?;
        if let Some(allowed) = answer.allowed
            && self.ended_until(allowed.app_id, allowed.kind).await? >= allowed.granted_at_ns
        {
            // As it is judged from now on: the store no longer finds it.
            return Ok(Verdict::Invalid);
        }
        Ok(answer.verdict)
    }

    /// Until when every consent of `kind` given to the mini app of `app_id`
    /// has ended ([`OAuthStore::ended_until`](crate::oauth_store::OAuthStore::ended_until)), from the cache.
    async fn ended_until(&self, app_id: Uuid, kind: ConsentKind) -> AppResult<i64> {
        let Json(until) = self
            .verdicts()
            .get_or_load(&ended_key(app_id, kind), || async {
                let until = self.oauth_store().ended_until(&app_id.to_string(), kind).await;
                let until = until.map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
                AppResult::Ok(Loaded::keep_for(Json(until), VALID_TTL))
            })
            .await?;
        Ok(until)
    }

    fn verdicts(&self) -> ReadThrough {
        ReadThrough::new(self.core.cache.clone(), "API tokens", CACHE_TIMEOUT)
    }

    /// Makes whatever just changed about these tokens apply to their next
    /// request. Call it once the change has committed.
    pub(crate) async fn forget_tokens(&self, token_hashes: &[String]) {
        let keys: Vec<String> = token_hashes.iter().map(|hash| cache_key(hash)).collect();
        self.verdicts().invalidate(&keys).await;
    }

    /// [`Self::forget_tokens`] for what [`Self::end_mini_app`] and the changes of a mini app ended.
    pub(crate) async fn forget_ended(&self, ended: &Ended) {
        let keys: Vec<String> = ended.for_everyone.iter().map(|(app_id, kind)| ended_key(*app_id, *kind)).collect();
        self.verdicts().invalidate(&keys).await;
        self.forget_tokens(&ended.tokens).await;
    }

    /// Drops the cached answers for every live access token of an application.
    pub(crate) async fn forget_app_tokens(&self, app_id: Uuid) -> AppResult<()> {
        let hashes = self
            .oauth_store()
            .access_tokens_of(Some(&app_id.to_string()), None)
            .await
            .map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        self.forget_tokens(&hashes).await;
        Ok(())
    }

    /// Drops the cached answers for every token that acts as, or was created by, `user_id`.
    pub(crate) async fn forget_account_tokens(&self, user_id: Uuid) -> AppResult<()> {
        let mut hashes: Vec<String> = sqlx::query_scalar(
            "SELECT token_hash FROM dev_tokens WHERE (user_id = $1 OR created_by = $1) AND revoked_at IS NULL",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        let access = self
            .oauth_store()
            .access_tokens_of(None, Some(&user_id.to_string()))
            .await
            .map_err(|e| AppError::internal(anyhow::anyhow!(e)))?;
        hashes.extend(access);
        self.forget_tokens(&hashes).await;
        Ok(())
    }

    /// Notes that a credential was used: at most one write a minute.
    async fn touch(&self, token: &ApiToken, ip: &str) -> AppResult<()> {
        if !self.core.cache.set_nx(&format!("dev:used:{}", token.id), "1", Duration::from_secs(60)).await? {
            return Ok(());
        }
        match token.kind {
            ApiTokenKind::OAuth => {
                sqlx::query("UPDATE dev_oauth_consents SET last_used_at = now() WHERE listed_id = $1")
                    .bind(token.id)
                    .execute(&self.core.db)
                    .await?
            }
            ApiTokenKind::Personal | ApiTokenKind::Bot => {
                sqlx::query("UPDATE dev_tokens SET last_used_at = now(), last_used_ip = $2 WHERE id = $1")
                    .bind(token.id)
                    .bind(ip)
                    .execute(&self.core.db)
                    .await?
            }
        };
        Ok(())
    }
}

/// What `asked` leaves of `scopes`: a power that includes another leaves that
/// one where only that is asked for.
fn within(scopes: &Scopes, asked: &Scopes) -> Scopes {
    Scopes::new(scopes.as_slice().iter().filter_map(|scope| {
        if asked.allows(scope) { Some(scope.clone()) } else { included(scope).filter(|less| asked.allows(less)) }
    }))
}

/// What usage statistics are kept per: the personal token, the application
/// (all of its users together) or the bot (all of its tokens together).
pub(crate) fn usage_subject(token: &ApiToken) -> (&'static str, Uuid) {
    match token.kind {
        ApiTokenKind::Personal => ("token", token.id),
        ApiTokenKind::OAuth => ("app", token.app_id.unwrap_or(token.id)),
        ApiTokenKind::Bot => ("bot", token.user_id),
    }
}

pub(crate) struct Verifier(pub Dev);

#[async_trait]
impl ApiTokenVerifier for Verifier {
    async fn verify(&self, token: &str) -> Result<ApiToken, TokenRejection> {
        match self.0.verdict(token).await {
            Ok(verdict) => verdict.into_result(),
            Err(e) => {
                tracing::error!(error = %e, "API token could not be verified");
                Err(TokenRejection::Unavailable)
            }
        }
    }

    async fn gives(&self, id: Uuid, scope: &str) -> AppResult<bool> {
        let scopes = match self.0.scopes_of_token(id).await? {
            Some(scopes) => Some(scopes),
            None => self.0.scopes_of_consent(&mut *self.0.core.db.acquire().await?, id).await?,
        };
        Ok(scopes.is_some_and(|scopes| scopes.allows(scope)))
    }

    async fn hold(&self, tx: &mut PgConnection, headers: &HeaderMap, token: &ApiToken, scope: &str) -> AppResult<()> {
        self.0.hold(tx, headers, token, scope).await
    }

    async fn record(&self, token: &ApiToken, call: ApiCall) {
        let (subject_type, subject_id) = usage_subject(token);
        let event = AnalyticsEvent::new(USAGE_EVENT)
            .user(Some(token.user_id))
            .subject(subject_type, subject_id)
            .value(call.duration.as_secs_f64() * 1000.0)
            .props(serde_json::json!({ "procedure": call.procedure, "error": call.error.clone().unwrap_or_default() }));
        self.0.core.analytics.track(event).await;
        if let Err(e) = self.0.touch(token, &call.ip).await {
            tracing::debug!(error = %e, "could not record token use");
        }
    }
}

#[cfg(test)]
mod tests {
    use tokuly_core::api_tokens::RateTier;

    use super::*;

    fn token(expires_in: Option<i64>) -> ApiToken {
        ApiToken {
            kind: ApiTokenKind::Personal,
            id: Uuid::now_v7(),
            name: "test".into(),
            user_id: Uuid::now_v7(),
            app_id: None,
            scopes: Scopes::new(["notes:read"]),
            expires_at: expires_in.map(|seconds| Utc::now() + chrono::Duration::seconds(seconds)),
            rate: RateTier { name: "standard".into(), per_minute: 600 },
        }
    }

    #[test]
    fn a_cached_answer_never_outlives_the_token() {
        assert_eq!(Verdict::Valid(token(None)).ttl(), VALID_TTL);
        assert_eq!(Verdict::Valid(token(Some(3600))).ttl(), VALID_TTL);
        assert!(Verdict::Valid(token(Some(10))).ttl() <= Duration::from_secs(10));
        assert_eq!(Verdict::Valid(token(Some(-5))).ttl(), Duration::from_secs(1));
        assert_eq!(Verdict::Valid(token(Some(-5))).into_result(), Err(TokenRejection::Expired));
        assert!(Verdict::Valid(token(Some(30))).into_result().is_ok());
        assert_eq!(Verdict::Revoked.into_result(), Err(TokenRejection::Revoked));
        assert_eq!(Verdict::Invalid.into_result(), Err(TokenRejection::Invalid));
    }

    #[test]
    fn what_is_no_longer_asked_for_is_not_held() {
        let held = Scopes::new(["chat:write", "live:broadcast", "notes:read"]);
        let left = |asked: &[&str]| within(&held, &Scopes::new(asked.iter().copied())).to_string();
        assert_eq!(left(&["chat:write", "live:broadcast", "notes:write"]), held.to_string());
        assert_eq!(left(&["chat:read", "live:write"]), "chat:read");
        assert_eq!(left(&[]), "");
    }

    #[test]
    fn verdicts_survive_the_cache() {
        let valid = Verdict::Valid(token(Some(60)));
        let json = serde_json::to_string(&valid).unwrap();
        assert!(
            matches!(serde_json::from_str::<Verdict>(&json).unwrap(), Verdict::Valid(t) if Ok(&t) == valid.clone().into_result().as_ref())
        );
        assert!(matches!(
            serde_json::from_str::<Verdict>(&serde_json::to_string(&Verdict::Revoked).unwrap()).unwrap(),
            Verdict::Revoked
        ));
    }

    #[test]
    fn usage_is_kept_per_token_application_or_bot() {
        let personal = token(None);
        assert_eq!(usage_subject(&personal), ("token", personal.id));
        let app = Uuid::now_v7();
        let oauth = ApiToken { kind: ApiTokenKind::OAuth, app_id: Some(app), ..token(None) };
        assert_eq!(usage_subject(&oauth), ("app", app));
        let bot = ApiToken { kind: ApiTokenKind::Bot, ..token(None) };
        assert_eq!(usage_subject(&bot), ("bot", bot.user_id));
    }
}
