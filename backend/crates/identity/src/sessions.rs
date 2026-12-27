//! Sessions and refresh-token rotation.
//!
//! A session is one signed-in device. Its refresh token is opaque
//! (`<session id>.<random>`), stored only as a keyed hash, and rotated on
//! every use.
//!
//! A rotation can be repeated until its answer is known to have arrived: the
//! token it replaced, presented again by the client that rotated it, gets the
//! token it was rotated to. The answer may have been lost on its way (the
//! client gave up on it, or its connection went), and that client may be
//! offline for days before it asks again. The first request with an access
//! token issued with the rotation says that it arrived
//! ([`tokuly_core::session_state::SessionSource::rotation_used`]). From then on
//! the replaced token is taken for [`AFTER_FIRST_USE_SECONDS`] more: two tabs
//! of a browser send the same cookie at once, and one of them may have its
//! answer in use while the other's question is still on its way. Any other
//! token of a live session (older, later, or from another client) was stolen
//! and is being replayed, so the whole session is revoked. Which token counts
//! as what is decided in one place ([`TokenState::of`]), for a refresh and for
//! the accounts of a device ([`crate::device_accounts`]) alike.
//!
//! A stolen token that was replaced can so be repeated for as long as nobody
//! uses the answer, at most until the session expires. Whoever does repeat it
//! and uses what they get ends that: the owner's next refresh is then the
//! replay, and the session ends for both.
use chrono::{DateTime, Duration, Utc};
use connectrpc::ErrorCode;
use cookie::{Cookie, SameSite};
use sqlx::PgConnection;
use tokuly_core::{auth::ClientMeta, keys::random_token, prelude::*, to_end};
use tokuly_proto::identity::{ClientInfo, Session};

pub use crate::device_accounts::SessionOrigin;
use crate::{
    Identity,
    access_blocks::{Admitted, Attempt},
    config::RequireVerifiedEmail,
    session_source::RevokedSessions,
    totp::{SecondFactor, wrong_code},
    users::UserRow,
};

/// How long an access token lives: a session revoked longer ago than this
/// has no token left that is to be refused.
const ACCESS_TOKEN_WINDOW_SECONDS: f64 = tokuly_core::auth::ACCESS_TOKEN_TTL.as_secs() as f64;

/// What [`Identity::sign_everyone_out`] did.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SignedOut {
    /// How many sessions it revoked.
    pub sessions: u64,
    /// Whether Valkey heard of it. If not, a server that reaches it all the
    /// same goes by what it holds until that runs out.
    pub valkey_told: bool,
}

/// Name of the HttpOnly cookie holding the refresh token for web clients.
pub const REFRESH_COOKIE: &str = "tokuly_rt";
/// RPC path the cookie is scoped to (below the public API path prefix):
/// only the auth service ever receives the refresh token.
const COOKIE_RPC_PATH: &str = "/tokuly.identity.v1.AuthService/";
/// How long after the first use of a rotation's answer the replaced token may
/// still be presented: longer than the request of a refresh is left to be
/// answered (30 seconds, `packages/api/src/session.ts`), so another tab's that
/// was under way with the same cookie is over by then.
const AFTER_FIRST_USE_SECONDS: i64 = 60;
/// Sessions [`Identity::sign_everyone_out`] revokes per statement.
const SIGN_OUT_BATCH: i64 = 500;

/// Freshly issued credentials for a session.
#[derive(Debug, Clone)]
pub struct Issued {
    pub session_id: Uuid,
    pub access_token: String,
    pub access_expires_at: DateTime<Utc>,
    pub refresh_token: String,
}

#[derive(sqlx::FromRow)]
struct SessionRow {
    id: Uuid,
    user_id: Uuid,
    expires_at: DateTime<Utc>,
    revoked_at: Option<DateTime<Utc>>,
    parked_at: Option<DateTime<Utc>>,
    linked_to: Option<Uuid>,
}

/// What a presented refresh token turned out to be ([`Identity::rotate`]).
enum Rotation {
    /// The session's token from now on, and which rotation it is of: a new
    /// one, or for a repeat the one the client should already have.
    Token { token: String, rotation: i32 },
    /// Neither the current token nor a repeat: the session is revoked now.
    Replayed(RevokedSessions),
    /// The session ended meanwhile.
    Gone,
}

/// What a presented refresh token is to its session.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Presented {
    /// The session's token.
    Current,
    /// The one before it, from the client that may not have the current one yet.
    Repeat,
    /// Neither: stolen, or over.
    Spent,
}

/// The session a sign-out names.
pub(crate) struct NamedSession {
    pub user_id: Uuid,
    pub session_id: Uuid,
    /// It was named by a token the account could go on with, which may speak for all of its
    /// sessions. A replaced one that no refresh takes any more ends its own and no other.
    pub vouches: bool,
}

/// What a session's row knows of its refresh tokens.
#[derive(Debug, sqlx::FromRow)]
pub(crate) struct TokenState {
    refresh_hash: String,
    previous_refresh_hash: Option<String>,
    rotated_by: Option<String>,
    rotation_used_at: Option<DateTime<Utc>>,
    /// The database's time, which `rotation_used_at` is in.
    asked_at: DateTime<Utc>,
}

impl TokenState {
    /// What a query of `sessions` selects for it.
    pub(crate) const COLUMNS: &str =
        "refresh_hash, previous_refresh_hash, rotated_by, rotation_used_at, now() AS asked_at";

    /// What the token with these hashes is when the client behind `meta` presents it.
    pub(crate) fn of(&self, presented: &[String], meta: &ClientMeta) -> Presented {
        if presented.contains(&self.refresh_hash) {
            return Presented::Current;
        }
        let replaced = self.previous_refresh_hash.as_ref().is_some_and(|previous| presented.contains(previous));
        let in_time =
            self.rotation_used_at.is_none_or(|used| self.asked_at - used <= Duration::seconds(AFTER_FIRST_USE_SECONDS));
        let same_client = self.rotated_by.as_ref().is_none_or(|by| without_versions(by) == client_of(meta));
        if replaced && in_time && same_client { Presented::Repeat } else { Presented::Spent }
    }
}

/// The client behind a request, as far as a request shows it. Not its
/// address: a phone that loses an answer is often changing networks. Nor its
/// version numbers: a browser, app or system may be updated before it asks again.
fn client_of(meta: &ClientMeta) -> String {
    let kind = if meta.is_web { "web" } else { "app" };
    format!("{kind} {}", truncate(&without_versions(&meta.user_agent), 400))
}

/// `Chrome/149.0.1 (Android 16)` as `Chrome/ (Android )`.
fn without_versions(user_agent: &str) -> String {
    let mut in_number = false;
    user_agent
        .chars()
        .filter(|c| {
            in_number = c.is_ascii_digit() || (in_number && matches!(c, '.' | '_'));
            !in_number
        })
        .collect()
}

/// Whether a refused refresh says that the session is over. Anything else (the
/// database did not answer, a limit) says nothing about it, and a parked
/// session (`SWITCH_REQUIRED`) goes on with a switch: the client keeps its token.
pub(crate) fn ends_the_session(refusal: ErrorCode) -> bool {
    matches!(refusal, ErrorCode::Unauthenticated | ErrorCode::PermissionDenied)
}

fn new_refresh_token(session_id: Uuid) -> String {
    format!("{}.{}", session_id.simple(), random_token(32))
}

/// The session ID embedded in a refresh token, if it is well formed.
fn session_id_of(token: &str) -> Option<Uuid> {
    token.split_once('.').and_then(|(id, _)| Uuid::parse_str(id).ok())
}

/// The name of the device that `user_id` is signed in on with `session_id`;
/// `None` when that session has ended. An access token can outlast its session
/// by a few minutes, so what is stored for a session asks here first.
pub async fn live_session_device(core: &Core, user_id: Uuid, session_id: Uuid) -> AppResult<Option<String>> {
    Ok(sqlx::query_scalar(
        "SELECT device_name FROM sessions WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL AND expires_at > now()",
    )
    .bind(session_id)
    .bind(user_id)
    .fetch_optional(&core.db)
    .await?)
}

/// [`Identity::revoke_all_sessions`] on the caller's transaction, for a domain
/// that records the revocation there too (the admin domain): once the caller
/// has committed, it hands the result to [`Identity::sessions_revoked`].
pub async fn revoke_sessions_on(
    conn: &mut PgConnection,
    user_id: Uuid,
    keep: Option<Uuid>,
) -> AppResult<RevokedSessions> {
    let ids = sqlx::query_scalar(
        "WITH kept AS (
             SELECT $2::uuid AS id WHERE $2::uuid IS NOT NULL
             UNION SELECT linked_to FROM sessions WHERE id = $2 AND linked_to IS NOT NULL
         )
         UPDATE sessions SET revoked_at = now()
         WHERE user_id = $1 AND revoked_at IS NULL
           AND id NOT IN (SELECT id FROM kept)
           AND (linked_to IS NULL OR linked_to NOT IN (SELECT id FROM kept))
         RETURNING id",
    )
    .bind(user_id)
    .bind(keep)
    .fetch_all(conn)
    .await?;
    Ok(RevokedSessions::of(ids))
}

impl Identity {
    /// Whether the server asks for a confirmed address before an account
    /// acts (`require_verified_email`).
    pub fn requires_verified_email(&self) -> bool {
        match self.cfg.require_verified_email {
            RequireVerifiedEmail::On => true,
            RequireVerifiedEmail::Off => false,
            RequireVerifiedEmail::Auto => self.core.cfg.mail_is_delivered(),
        }
    }

    /// Whether `user` is held back until it confirms its address
    /// ([`Self::requires_verified_email`]). A bot has no address to confirm:
    /// its tokens go by its owner ([`Self::held_for_email`], asked by the
    /// token verifier of the dev domain).
    pub fn held_unverified(&self, user: &UserRow) -> bool {
        user.bot_owner_id.is_none() && self.held_for_email(user.email_verified_at.is_some())
    }

    /// Whether a person's account whose address is `confirmed` or not is held
    /// back until it is ([`Self::requires_verified_email`]).
    pub fn held_for_email(&self, confirmed: bool) -> bool {
        !confirmed && self.requires_verified_email()
    }

    /// Creates a session for `user` and issues its first token pair, unless a
    /// block stops them from signing in where they are.
    pub async fn create_session(
        &self,
        user: &UserRow,
        client: Option<&ClientInfo>,
        meta: &ClientMeta,
    ) -> AppResult<Issued> {
        let admitted = self.admit(Attempt::SignIn, &meta.ip, user.email.as_deref()).await?;
        self.create_session_with(user, client, meta, SessionOrigin::default(), admitted).await
    }

    /// [`Self::create_session`], saying how the sign-in went (second
    /// factor, added beside other accounts of the device), with the proof
    /// that no block stops it ([`Identity::admit`]).
    pub async fn create_session_with(
        &self,
        user: &UserRow,
        client: Option<&ClientInfo>,
        meta: &ClientMeta,
        origin: SessionOrigin,
        _admitted: Admitted,
    ) -> AppResult<Issued> {
        let core = &self.core;
        let session_id = new_id();
        let refresh_token = new_refresh_token(session_id);
        let default_client = ClientInfo::default();
        let client = client.unwrap_or(&default_client);
        let device_name = if client.device_name.is_empty() {
            device_name_from_user_agent(&meta.user_agent)
        } else {
            truncate(&client.device_name, 80)
        };

        let recovery_code = match &origin.mfa {
            Some(SecondFactor::RecoveryCode(code)) => Some(code),
            Some(SecondFactor::Done) | None => None,
        };

        let mut tx = core.db.begin().await?;
        if let Some(code) = recovery_code
            && !self.spend_recovery_code_on(&mut tx, user.id, code).await?
        {
            // Spent by another sign-in since it was looked at.
            return Err(wrong_code());
        }
        let mut replaced = Vec::new();
        if !client.device_id.is_empty() {
            // One session per install: signing in again replaces the old one.
            replaced = sqlx::query_scalar(
                "UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND device_id = $2 AND revoked_at IS NULL RETURNING id",
            )
            .bind(user.id)
            .bind(&client.device_id)
            .fetch_all(&mut *tx)
            .await?;
        }
        sqlx::query(
            "INSERT INTO sessions (id, user_id, refresh_hash, refresh_sealed, platform, device_name, device_id, app_version, ip, user_agent, expires_at,
                                   added_by_switch, mfa_at, linked_to)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CASE WHEN $13 THEN now() END, $14)",
        )
        .bind(session_id)
        .bind(user.id)
        .bind(core.keys.token_hash(&refresh_token))
        .bind(core.keys.seal("refresh", refresh_token.as_bytes()))
        .bind(client.platform.to_i32())
        .bind(&device_name)
        .bind(truncate(&client.device_id, 128))
        .bind(truncate(&client.app_version, 32))
        .bind(&meta.ip)
        .bind(truncate(&meta.user_agent, 400))
        .bind(Utc::now() + Duration::days(self.cfg.session_days))
        .bind(origin.added_by_switch)
        .bind(origin.mfa.is_some())
        .bind(origin.linked_to)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        if recovery_code.is_some() {
            self.recovery_code_used(user.id, meta).await;
        }
        self.sessions_revoked(RevokedSessions::of(replaced)).await?;

        let (access_token, access_expires_at) = core.tokens.issue(user.id, session_id, 0)?;
        Ok(Issued { session_id, access_token, access_expires_at, refresh_token })
    }

    /// Exchanges a refresh token for a new token pair.
    pub async fn refresh_session(&self, presented: &str, meta: &ClientMeta) -> AppResult<(Issued, UserRow)> {
        self.refresh_session_with(presented, meta, false).await
    }

    /// [`Self::refresh_session`]; a parked session (another account is the
    /// active one on its device) is refreshed only by a switch
    /// (`allow_parked`), otherwise `SWITCH_REQUIRED`.
    pub(crate) async fn refresh_session_with(
        &self,
        presented: &str,
        meta: &ClientMeta,
        allow_parked: bool,
    ) -> AppResult<(Issued, UserRow)> {
        let core = &self.core;
        let invalid = || AppError::unauthenticated("REFRESH_INVALID", "sign in again");
        if presented.is_empty() {
            return Err(invalid());
        }
        // Under the previous secret too, while it is set: rotating it signs no one out.
        let hashes = core.keys.token_hashes(presented);
        let row: Option<SessionRow> = sqlx::query_as(
            "SELECT id, user_id, expires_at, revoked_at, parked_at, linked_to
             FROM sessions WHERE refresh_hash = ANY($1) OR previous_refresh_hash = ANY($1)",
        )
        .bind(&hashes)
        .fetch_optional(&core.db)
        .await?;

        let Some(row) = row else {
            // Unknown token for a live session: an old token is being replayed.
            self.end_replayed(presented, meta).await?;
            return Err(invalid());
        };
        if row.revoked_at.is_some() || row.expires_at <= Utc::now() {
            return Err(AppError::unauthenticated("SESSION_EXPIRED", "sign in again"));
        }
        ensure!(
            allow_parked || row.parked_at.is_none(),
            precondition,
            "SWITCH_REQUIRED",
            "another account is active on this device; switch to this one"
        );
        // A web session from a hand-off lives while its app's session is the
        // active one on that device (revoking it ends this one too; parked,
        // another account took over the app).
        if let Some(app_session) = row.linked_to
            && !self.app_session_in_use(app_session).await?
        {
            return Err(AppError::unauthenticated("SESSION_EXPIRED", "sign in again"));
        }
        // A lookup that failed is not a refusal: only a missing account is.
        let user = crate::users::find_by_id(core, row.user_id).await?.ok_or_else(invalid)?;
        if user.deleted_at.is_some() {
            return Err(invalid());
        }
        if user.banned_at.is_some() {
            return Err(crate::appeals::suspended());
        }

        let (refresh_token, rotation) = match self.rotate(row.id, &hashes, meta).await? {
            Rotation::Token { token, rotation } => (token, rotation),
            Rotation::Replayed(revoked) => {
                self.replay_detected(row.user_id, row.id, revoked, meta).await?;
                return Err(invalid());
            }
            Rotation::Gone => return Err(invalid()),
        };

        let (access_token, access_expires_at) = core.tokens.issue(user.id, row.id, rotation)?;
        Ok((Issued { session_id: row.id, access_token, access_expires_at, refresh_token }, user))
    }

    /// Rotates a session's refresh token, or repeats the last rotation for
    /// the client that made it. Decided under a lock on the session's row, so
    /// of two requests with the same token one rotates and the other repeats.
    async fn rotate(&self, session_id: Uuid, presented: &[String], meta: &ClientMeta) -> AppResult<Rotation> {
        #[derive(sqlx::FromRow)]
        struct Row {
            #[sqlx(flatten)]
            tokens: TokenState,
            refresh_sealed: Vec<u8>,
            rotation: i32,
        }
        let keys = &self.core.keys;
        let mut tx = self.core.db.begin().await?;
        let row: Option<Row> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {}, refresh_sealed, rotation FROM sessions WHERE id = $1 AND revoked_at IS NULL FOR UPDATE",
            TokenState::COLUMNS
        )))
        .bind(session_id)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(row) = row else { return Ok(Rotation::Gone) };
        let presented = row.tokens.of(presented, meta);

        if presented == Presented::Current {
            let next = new_refresh_token(session_id);
            sqlx::query(
                "UPDATE sessions
                 SET previous_refresh_hash = refresh_hash, refresh_hash = $2, refresh_sealed = $3,
                     rotation = rotation + 1, rotation_used_at = NULL, rotated_by = $4, last_active_at = now(), expires_at = $5, ip = $6
                 WHERE id = $1",
            )
            .bind(session_id)
            .bind(keys.token_hash(&next))
            .bind(keys.seal("refresh", next.as_bytes()))
            .bind(client_of(meta))
            .bind(Utc::now() + Duration::days(self.cfg.session_days))
            .bind(&meta.ip)
            .execute(&mut *tx)
            .await?;
            tx.commit().await?;
            return Ok(Rotation::Token { token: next, rotation: row.rotation + 1 });
        }

        if presented == Presented::Repeat {
            let current = keys.open("refresh", &row.refresh_sealed).and_then(|token| String::from_utf8(token).ok());
            let Some(token) = current else { return Ok(Rotation::Gone) };
            // The device is back, maybe after days: active now, as by any other refresh.
            sqlx::query("UPDATE sessions SET last_active_at = now(), expires_at = $2, ip = $3 WHERE id = $1")
                .bind(session_id)
                .bind(Utc::now() + Duration::days(self.cfg.session_days))
                .bind(&meta.ip)
                .execute(&mut *tx)
                .await?;
            tx.commit().await?;
            return Ok(Rotation::Token { token, rotation: row.rotation });
        }
        sqlx::query("UPDATE sessions SET revoked_at = now() WHERE id = $1").bind(session_id).execute(&mut *tx).await?;
        tx.commit().await?;
        Ok(Rotation::Replayed(RevokedSessions::of(vec![session_id])))
    }

    /// Ends the live session that `spent` names, a token that is neither its
    /// current one nor a repeat ([`Presented::Spent`]): whoever goes on with
    /// the session has another, so one of the two is not its owner. Nothing
    /// happens when the session is over already.
    pub(crate) async fn end_replayed(&self, spent: &str, meta: &ClientMeta) -> AppResult<()> {
        let Some(session_id) = session_id_of(spent) else { return Ok(()) };
        let (identity, meta) = (self.clone(), meta.clone());
        to_end(async move {
            let owner: Option<Uuid> = sqlx::query_scalar(
                "UPDATE sessions SET revoked_at = now()
                 WHERE id = $1 AND revoked_at IS NULL AND expires_at > now() RETURNING user_id",
            )
            .bind(session_id)
            .fetch_optional(&identity.core.db)
            .await?;
            let Some(user_id) = owner else { return Ok(()) };
            identity.replay_detected(user_id, session_id, RevokedSessions::of(vec![session_id]), &meta).await
        })
        .await
    }

    /// After a session was revoked because a spent refresh token of it was
    /// presented: its access tokens stop, and the account's log says why.
    async fn replay_detected(
        &self,
        user_id: Uuid,
        session_id: Uuid,
        revoked: RevokedSessions,
        meta: &ClientMeta,
    ) -> AppResult<()> {
        self.sessions_revoked(revoked).await?;
        self.log_security_event(
            user_id,
            "REFRESH_TOKEN_REUSE",
            meta,
            "",
            serde_json::json!({ "session_id": session_id }),
        )
        .await;
        tracing::warn!(%user_id, %session_id, "refresh token reuse detected; session revoked");
        Ok(())
    }

    /// The live sessions (and their accounts) that `tokens` can still go on
    /// with, for whoever signs them out: by the current refresh token, or by
    /// the one before it, whose replacement may never have reached the device.
    pub(crate) async fn sessions_behind(&self, tokens: &[String]) -> AppResult<Vec<(Uuid, Uuid)>> {
        let hashes: Vec<String> = tokens.iter().flat_map(|token| self.core.keys.token_hashes(token)).collect();
        Ok(sqlx::query_as(
            "SELECT id, user_id FROM sessions
             WHERE (refresh_hash = ANY($1) OR previous_refresh_hash = ANY($1))
               AND revoked_at IS NULL AND expires_at > now()",
        )
        .bind(hashes)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// The live session a sign-out without a valid access token ends: that of
    /// `token`, current or replaced. One that names none is no error and no
    /// replay (RFC 7009, 2.2): whoever signs out gives the session up.
    pub(crate) async fn signed_out_by(&self, token: &str, meta: &ClientMeta) -> AppResult<Option<NamedSession>> {
        if token.is_empty() {
            return Ok(None);
        }
        let tokens = [token.to_owned()];
        let vouches = !self.live_sessions(&tokens, meta).await?.is_empty();
        let named = self.sessions_behind(&tokens).await?.into_iter().next();
        Ok(named.map(|(session_id, user_id)| NamedSession { user_id, session_id, vouches }))
    }

    /// Revokes one session of a user. Returns whether it existed. Goes to its
    /// end when the request is dropped: a session that is over in the database
    /// would keep its access token until that runs out, and the next attempt
    /// would find nothing left to end.
    pub async fn revoke_session(&self, user_id: Uuid, session_id: Uuid) -> AppResult<bool> {
        let identity = self.clone();
        to_end(async move {
            let done = sqlx::query(
                "UPDATE sessions SET revoked_at = now() WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL",
            )
            .bind(session_id)
            .bind(user_id)
            .execute(&identity.core.db)
            .await?;
            identity.sessions_revoked(RevokedSessions::of(vec![session_id])).await?;
            Ok(done.rows_affected() > 0)
        })
        .await
    }

    /// Revokes every session of a user except `keep`. An app's session and
    /// the web session it opened (a hand-off) count as one here: keeping
    /// either keeps both, so changing the password in the app's web view
    /// does not sign out the app around it. Goes to its end like
    /// [`Self::revoke_session`].
    pub async fn revoke_all_sessions(&self, user_id: Uuid, keep: Option<Uuid>) -> AppResult<u64> {
        let identity = self.clone();
        to_end(async move {
            let revoked = revoke_sessions_on(&mut *identity.core.db.acquire().await?, user_id, keep).await?;
            let count = revoked.count() as u64;
            identity.sessions_revoked(revoked).await?;
            Ok(count)
        })
        .await
    }

    /// Whether an app's session is live and the active account of its
    /// device: what a web session linked to it needs in order to go on.
    pub(crate) async fn app_session_in_use(&self, session_id: Uuid) -> AppResult<bool> {
        let live: Option<bool> = sqlx::query_scalar(
            "SELECT parked_at IS NULL FROM sessions WHERE id = $1 AND revoked_at IS NULL AND expires_at > now()",
        )
        .bind(session_id)
        .fetch_optional(&self.core.db)
        .await?;
        Ok(live == Some(true))
    }

    /// `identity.user.banned` (a suspension or a ban, from the admin domain
    /// or [`Identity::set_banned`]): every session the account had when it was
    /// banned is signed out, its access tokens refused at once. Whoever bans
    /// signs the account out right after the commit too; this consumer makes
    /// it happen at least once even when that step failed. Repeating it is
    /// harmless: the records of sessions revoked shortly before the ban are
    /// forgotten again, sessions made after the ban (once it was lifted)
    /// are left alone.
    pub async fn sign_out_banned(&self, user_id: Uuid, banned_at: DateTime<Utc>) -> AppResult<usize> {
        let ids: Vec<Uuid> = sqlx::query_scalar(
            "UPDATE sessions SET revoked_at = COALESCE(revoked_at, now())
             WHERE user_id = $1 AND created_at <= $2 AND expires_at > now()
               AND (revoked_at IS NULL OR revoked_at > $2 - make_interval(secs => $3))
             RETURNING id",
        )
        .bind(user_id)
        .bind(banned_at)
        .bind(ACCESS_TOKEN_WINDOW_SECONDS)
        .fetch_all(&self.core.db)
        .await?;
        let revoked = RevokedSessions::of(ids);
        let count = revoked.count();
        self.sessions_revoked(revoked).await?;
        Ok(count)
    }

    /// Revokes every session made at or before `cut_off` in one step, for
    /// every server from its next request on, and whatever their tokens
    /// would ask for (a device's sign-in, an API token, an application's
    /// consent) with them. Sessions made later are left alone. The instant
    /// never moves back.
    ///
    /// Stored in the database, which is what counts. `false` when Valkey did
    /// not hear of it: a server that reaches it may go by the instant before
    /// until that record runs out.
    pub async fn revoke_sessions_made_before(&self, cut_off: DateTime<Utc>) -> AppResult<bool> {
        sqlx::query(
            "INSERT INTO session_cut_off (made_before) VALUES ($1)
             ON CONFLICT (singleton) DO UPDATE SET made_before = GREATEST(session_cut_off.made_before, $1)",
        )
        .bind(cut_off)
        .execute(&self.core.db)
        .await?;
        Ok(self.core.tokens.forget_cut_off().await.is_ok())
    }

    /// `tokuly sessions revoke-all`: every session made by `made_before`
    /// is revoked, so every account signs in again, and its access tokens
    /// are refused at once by every server. Sessions made later (people
    /// signing in again while it runs) are left alone. A few hundred
    /// sessions per statement, so sign-ins and refreshes go on meanwhile.
    /// Valkey not taking it stops nothing ([`SignedOut::valkey_told`]).
    pub async fn sign_everyone_out(&self, made_before: DateTime<Utc>) -> AppResult<SignedOut> {
        // First, for all of them at once: until the walk below reaches a
        // session, its tokens could still ask for new credentials, made
        // after `made_before` and so kept.
        let mut valkey_told = self.revoke_sessions_made_before(made_before).await?;
        // No access token is issued for a session that has expired: one that
        // did so longer ago than a token lives has none left to refuse.
        let (mut after, mut revoked) = (Uuid::nil(), 0);
        loop {
            let batch: Vec<Uuid> = sqlx::query_scalar(
                "WITH batch AS (
                     SELECT id FROM sessions
                     WHERE id > $1 AND revoked_at IS NULL AND created_at <= $2
                       AND expires_at > now() - make_interval(secs => $4)
                     ORDER BY id LIMIT $3 FOR UPDATE
                 )
                 UPDATE sessions s SET revoked_at = now() FROM batch WHERE s.id = batch.id RETURNING s.id",
            )
            .bind(after)
            .bind(made_before)
            .bind(SIGN_OUT_BATCH)
            .bind(ACCESS_TOKEN_WINDOW_SECONDS)
            .fetch_all(&self.core.db)
            .await?;
            let Some(last) = batch.iter().max() else { break };
            (after, revoked) = (*last, revoked + batch.len() as u64);
            // The cut-off refuses them all: without Valkey there is no use in
            // waiting for it with every batch.
            if valkey_told {
                self.sessions_revoked(RevokedSessions::of(batch)).await?;
            }
        }
        if !valkey_told {
            valkey_told = self.revoke_sessions_made_before(made_before).await?;
        }
        Ok(SignedOut { sessions: revoked, valkey_told })
    }

    pub async fn list_sessions(&self, user_id: Uuid, current: Uuid) -> AppResult<Vec<Session>> {
        #[derive(sqlx::FromRow)]
        struct Row {
            id: Uuid,
            platform: i32,
            device_name: String,
            device_id: String,
            app_version: String,
            ip: String,
            location: String,
            created_at: DateTime<Utc>,
            last_active_at: DateTime<Utc>,
            added_by_switch: bool,
            parked_at: Option<DateTime<Utc>>,
            switched_at: Option<DateTime<Utc>>,
        }
        let rows: Vec<Row> = sqlx::query_as(
            "SELECT id, platform, device_name, device_id, app_version, ip, location, created_at, last_active_at,
                    added_by_switch, parked_at, switched_at
             FROM sessions WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > now()
             ORDER BY last_active_at DESC",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .into_iter()
            .map(|r| Session {
                id: r.id.to_string(),
                client: ClientInfo {
                    platform: r.platform.into(),
                    device_name: r.device_name,
                    app_version: r.app_version,
                    device_id: r.device_id,
                    ..Default::default()
                }
                .into(),
                ip: r.ip,
                location: r.location,
                created_at: ts(r.created_at),
                last_active_at: ts(r.last_active_at),
                current: r.id == current,
                added_by_switch: r.added_by_switch,
                parked: r.parked_at.is_some(),
                last_switched_at: opt_ts(r.switched_at),
                ..Default::default()
            })
            .collect())
    }

    /// Appends to the account's security log. Never fails the caller.
    pub async fn log_security_event(
        &self,
        user_id: Uuid,
        kind: &str,
        meta: &ClientMeta,
        device_name: &str,
        attrs: serde_json::Value,
    ) {
        let device =
            if device_name.is_empty() { device_name_from_user_agent(&meta.user_agent) } else { device_name.to_owned() };
        let result = sqlx::query(
            "INSERT INTO security_events (user_id, type, ip, device_name, attrs, network) VALUES ($1, $2, $3, $4, $5, $6::text::cidr)",
        )
        .bind(user_id)
        .bind(kind)
        .bind(&meta.ip)
        .bind(device)
        .bind(attrs)
        .bind(crate::access_blocks::network_of_client(&meta.ip))
        .execute(&self.core.db)
        .await;
        if let Err(e) = result {
            tracing::warn!(%user_id, kind, error = %e, "failed to record security event");
        }
    }

    fn refresh_cookie_path(&self) -> String {
        format!("{}{COOKIE_RPC_PATH}", self.core.cfg.api_path_prefix())
    }

    /// `Set-Cookie` value of an HttpOnly cookie that only the auth service
    /// receives; `max_age` 0 removes it.
    pub(crate) fn cookie(&self, name: &str, value: &str, max_age: i64) -> String {
        Cookie::build((name, value))
            .path(self.refresh_cookie_path())
            .max_age(cookie::time::Duration::seconds(max_age))
            .http_only(true)
            .same_site(SameSite::Lax)
            .secure(self.core.cfg.public_url.starts_with("https://"))
            .build()
            .to_string()
    }

    /// `Set-Cookie` value storing the refresh token for web clients.
    pub fn refresh_cookie(&self, token: &str) -> String {
        self.cookie(REFRESH_COOKIE, token, self.cfg.session_days * 24 * 3600)
    }

    /// `Set-Cookie` value removing the refresh cookie.
    pub fn clear_refresh_cookie(&self) -> String {
        self.cookie(REFRESH_COOKIE, "", 0)
    }
}

/// Finds a cookie in a raw `Cookie` header.
pub fn cookie_value<'a>(cookies: &'a str, name: &str) -> Option<&'a str> {
    Cookie::split_parse(cookies).flatten().find(|cookie| cookie.name() == name).and_then(|cookie| cookie.value_raw())
}

fn truncate(value: &str, max_chars: usize) -> String {
    value.chars().take(max_chars).collect()
}

/// A rough "Browser on OS" label for sessions that did not name their device.
pub fn device_name_from_user_agent(ua: &str) -> String {
    if ua.is_empty() {
        return "Unknown device".to_owned();
    }
    let browser =
        [("Edg/", "Edge"), ("OPR/", "Opera"), ("Firefox/", "Firefox"), ("Chrome/", "Chrome"), ("Safari/", "Safari")]
            .iter()
            .find(|(needle, _)| ua.contains(needle))
            .map(|(_, name)| *name);
    let os = [
        ("iPhone", "iPhone"),
        ("iPad", "iPad"),
        ("Android", "Android"),
        ("Windows", "Windows"),
        ("Mac OS X", "macOS"),
        ("CrOS", "ChromeOS"),
        ("Linux", "Linux"),
    ]
    .iter()
    .find(|(needle, _)| ua.contains(needle))
    .map(|(_, name)| *name);
    match (browser, os) {
        (Some(b), Some(o)) => format!("{b} on {o}"),
        (Some(b), None) => b.to_owned(),
        (None, Some(o)) => o.to_owned(),
        (None, None) => truncate(ua, 40),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cookie_lookup() {
        let header = "theme=dark; tokuly_rt=abc.def; other=1";
        assert_eq!(cookie_value(header, REFRESH_COOKIE), Some("abc.def"));
        assert_eq!(cookie_value(header, "missing"), None);
        assert_eq!(cookie_value("", REFRESH_COOKIE), None);
        assert_eq!(cookie_value("tokuly_rt=a=b; x", REFRESH_COOKIE), Some("a=b"), "values may hold `=`");
        assert_eq!(cookie_value("tokuly_rtx=1;tokuly_rt=2", REFRESH_COOKIE), Some("2"), "names match exactly");
    }

    #[test]
    fn only_the_end_of_the_session_costs_the_browser_its_cookie() {
        assert!(ends_the_session(ErrorCode::Unauthenticated), "revoked, replayed or unknown");
        assert!(ends_the_session(ErrorCode::PermissionDenied), "suspended");
        assert!(!ends_the_session(ErrorCode::FailedPrecondition), "parked");
        for passing in [ErrorCode::Internal, ErrorCode::Unavailable, ErrorCode::DeadlineExceeded] {
            assert!(!ends_the_session(passing), "{passing:?}");
        }
    }

    #[test]
    fn an_update_leaves_a_client_the_same() {
        let client = |user_agent: &str| client_of(&ClientMeta { user_agent: user_agent.into(), ..Default::default() });
        for (before, after) in [
            ("okhttp/4.12.0", "okhttp/5.0"),
            (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15",
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 11_0) AppleWebKit/606.2 (KHTML, like Gecko) Version/19.0.1 Safari/606.2",
            ),
        ] {
            assert_eq!(client(before), client(after));
            assert_eq!(without_versions(&client(before)), client(before), "what is kept compares as it is");
        }
        assert_ne!(client("okhttp/4.12.0"), client("curl/8"));
    }

    #[test]
    fn refresh_tokens_embed_their_session() {
        let id = Uuid::now_v7();
        let token = new_refresh_token(id);
        assert_eq!(session_id_of(&token), Some(id));
        assert_eq!(session_id_of("garbage"), None);
        assert_ne!(token, new_refresh_token(id));
    }

    #[test]
    fn user_agents_become_readable_device_names() {
        let chrome_mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36";
        assert_eq!(device_name_from_user_agent(chrome_mac), "Chrome on macOS");
        let safari_ios = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1";
        assert_eq!(device_name_from_user_agent(safari_ios), "Safari on iPhone");
        assert_eq!(device_name_from_user_agent(""), "Unknown device");
    }
}
