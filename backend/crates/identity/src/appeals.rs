//! What a suspended account can still do: appeal, and have itself deleted.
//!
//! It has no session and gets none. Whoever has shown that the account is
//! theirs is refused with `ACCOUNT_BANNED` and handed an appeal token in the
//! error's detail (`AccountSuspended`). The token names the account to the
//! admin domain's `DecisionService` and to the deletion of the account and its
//! taking back, and to nothing else: it is no access token, and no other RPC
//! looks for one. It ends after an hour, and at once when the suspension does.
use chrono::{DateTime, Duration, Utc};
use connectrpc::RequestContext;
use serde::{Deserialize, Serialize};
use tokuly_core::{keys, limits, prelude::*};
use tokuly_proto::identity::AccountSuspended;

use crate::{Identity, users::UserRow};

const LABEL: &str = "appeal-token";
const TTL_MINUTES: i64 = 60;

/// Calls with an appeal token one address makes in [`TOKEN_WINDOW`].
const TOKEN_CALLS: u32 = 120;
const TOKEN_WINDOW: std::time::Duration = std::time::Duration::from_secs(300);

#[derive(Serialize, Deserialize)]
struct Claims {
    user_id: Uuid,
    /// Which suspension: a later one has a moment of its own.
    banned_at: DateTime<Utc>,
    expires_at: DateTime<Utc>,
}

/// Refuses a suspended account to someone who has not shown that it is theirs.
pub(crate) fn suspended() -> AppError {
    AppError::denied("ACCOUNT_BANNED", "this account has been suspended")
}

impl Identity {
    /// Refuses `user` where the account is suspended. Only for a caller who has
    /// shown that it is theirs, second factor included: the refusal carries the
    /// token to appeal with.
    pub(crate) fn refuse_suspended(&self, user: &UserRow) -> AppResult<()> {
        let Some(banned_at) = user.banned_at else { return Ok(()) };
        let expires_at = Utc::now() + Duration::minutes(TTL_MINUTES);
        let claims = serde_json::to_vec(&Claims { user_id: user.id, banned_at, expires_at })?;
        let appeal_token = keys::b64url(&self.core.keys.seal(LABEL, &claims));
        Err(suspended().with_detail(&AccountSuspended {
            appeal_token,
            handle: user.handle.clone(),
            has_password: user.password_hash.is_some(),
            deletion_scheduled_at: opt_ts(user.deletion_scheduled_at),
            server_time: ts(Utc::now()),
            ..Default::default()
        }))
    }

    /// Who calls an RPC that is open to suspended accounts: the session's
    /// account, or the one `appeal_token` stands for.
    pub async fn caller_or_suspended(&self, ctx: &RequestContext, appeal_token: &str) -> AppResult<Uuid> {
        if appeal_token.is_empty() {
            return ctx.user_id();
        }
        let ip = ctx.client().ip;
        self.core.cache.rate_limit(limits::APPEAL_TOKEN_IP, ip, TOKEN_CALLS, TOKEN_WINDOW).await?;
        self.suspended_account(appeal_token).await
    }

    /// The suspended account an appeal token stands for, or
    /// `APPEAL_TOKEN_INVALID` once either of them is over.
    async fn suspended_account(&self, token: &str) -> AppResult<Uuid> {
        let invalid = || AppError::unauthenticated("APPEAL_TOKEN_INVALID", "sign in again to appeal");
        let claims: Claims = keys::b64url_decode(token)
            .and_then(|sealed| self.core.keys.open(LABEL, &sealed))
            .and_then(|claims| serde_json::from_slice(&claims).ok())
            .ok_or_else(invalid)?;
        if claims.expires_at <= Utc::now() {
            return Err(invalid());
        }
        let stands: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM users WHERE id = $1 AND banned_at = $2 AND deleted_at IS NULL)",
        )
        .bind(claims.user_id)
        .bind(claims.banned_at)
        .fetch_one(&self.core.db)
        .await?;
        if stands { Ok(claims.user_id) } else { Err(invalid()) }
    }
}
