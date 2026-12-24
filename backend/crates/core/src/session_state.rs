//! What a session may do right now: looked up for every request, not
//! carried in its access token.
//!
//! Three records decide, read together in one round trip to Valkey
//! ([`SessionStates::standing`]):
//!
//! - `auth:session:<session>` ([`SessionRecord`]): whose it is, whether it
//!   was revoked, and which rotation of its refresh token was used last;
//! - `auth:account:<account>` ([`AccountRecord`]): the account's roles,
//!   until when it is under the minimum age, whether it has yet to confirm
//!   its address;
//! - `auth:cut-off`: the instant of the last `tokuly sessions revoke-all`.
//!   Every session made by then is revoked, whatever its own record says:
//!   session IDs are UUIDv7, so the instant a session was made is in its ID.
//!
//! What they say is Postgres's, asked through the [`SessionSource`] the
//! identity domain registers. A record Valkey does not have is loaded and
//! kept ([`ReadThrough`]); whoever changes what one says has it forgotten
//! after the commit, and the next request of any process loads the change.
//! While Valkey does not answer, every request asks the source, each process
//! once at a time for each record and [`SOURCE_AT_ONCE`] times in all, so
//! that the database does not go down with it. When that does not answer
//! either there is nothing left to decide by, and the request is refused
//! ([`Refused::Unverifiable`]).
//!
//! Open streams and realtime connections ask the same question again at
//! their own interval.
use std::{sync::Arc, time::Duration};

use async_trait::async_trait;
use chrono::Utc;
use parking_lot::RwLock;
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use tokio::sync::Semaphore;
use uuid::Uuid;

use crate::{
    cache::{Cache, Json, Loaded, ReadThrough},
    error::{AppError, AppResult},
    time::Time,
};

/// How long a record is kept: as long as an access token lives. An
/// invalidation that never arrived (a process stopped between its commit and
/// Valkey) is believed no longer than the tokens that were out by then, and
/// neither is a record made under another configuration (the minimum age,
/// `require_verified_email`).
const KEEP: Duration = crate::auth::ACCESS_TOKEN_TTL;
/// How long a request waits for Valkey before it asks the source.
const VALKEY_TIMEOUT: Duration = Duration::from_millis(50);
/// How long it waits for the source before it is refused.
const SOURCE_TIMEOUT: Duration = Duration::from_secs(2);
/// How many questions a process has open at the source: less than half of its
/// database connections (20), the rest are for what the requests are about.
const SOURCE_AT_ONCE: usize = 8;

/// A session, as its record says. Bytes that lack a field, or have one this
/// release does not know, are no record: the source is asked.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct SessionRecord {
    /// The account it belongs to.
    pub user_id: Uuid,
    pub revoked: bool,
    /// The last rotation of its refresh token that an access token was used
    /// of ([`SessionSource::rotation_used`]).
    pub used_rotation: i32,
}

/// An account, as its record says (read as strictly as a [`SessionRecord`]).
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct AccountRecord {
    pub user_id: Uuid,
    /// Staff roles.
    pub roles: Vec<String>,
    /// The instant it reaches the minimum age, while it is under it. The
    /// record needs no change on that birthday.
    pub young_until: Option<Time>,
    /// It has yet to confirm its address on a server that asks for that first.
    pub unverified: bool,
}

/// Where the records come from: the database, asked by the domain that owns
/// sessions and accounts. It registers itself when it is constructed
/// ([`crate::auth::Tokens::register_source`]).
#[async_trait]
pub trait SessionSource: Send + Sync + 'static {
    /// `None` for a session that does not exist (any more).
    async fn session(&self, session_id: Uuid) -> AppResult<Option<SessionRecord>>;

    /// `None` for an account no session may act for: it does not exist (any
    /// more), or it is suspended.
    async fn account(&self, user_id: Uuid) -> AppResult<Option<AccountRecord>>;

    /// Every session made at or before this instant is revoked.
    async fn cut_off(&self) -> AppResult<Option<Time>>;

    /// The first request came with an access token issued with this rotation
    /// of the session's refresh token: whoever asked for the rotation has its
    /// answer. Told again until a record says so.
    async fn rotation_used(&self, session_id: Uuid, rotation: i32) -> AppResult<()>;
}

/// What a session that is good may do.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Standing {
    /// The account's staff roles; none while it is held back by one of the two below.
    pub roles: Vec<String>,
    /// [`crate::auth::AuthContext::too_young`].
    pub too_young: bool,
    /// [`crate::auth::AuthContext::unverified`].
    pub unverified: bool,
}

impl Standing {
    fn of(account: AccountRecord, now: Time) -> Self {
        let too_young = account.young_until.is_some_and(|until| now < until);
        // Too young says it all: confirming the address would change nothing.
        let unverified = account.unverified && !too_young;
        let roles = if too_young || unverified { Vec::new() } else { account.roles };
        Self { roles, too_young, unverified }
    }
}

/// Why a session is refused.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Refused {
    /// It was revoked, or it is gone, or its account is gone or suspended.
    Revoked,
    /// The token names a session of another account, or a record is another account's.
    Mismatch,
    /// Neither Valkey nor the database answered.
    Unverifiable,
}

impl Refused {
    /// The error reason clients get.
    pub fn reason(self) -> &'static str {
        match self {
            Self::Revoked => "SESSION_REVOKED",
            Self::Mismatch => "TOKEN_INVALID",
            Self::Unverifiable => crate::auth::SESSION_UNVERIFIABLE,
        }
    }
}

/// The lookup. Cheap to clone.
#[derive(Clone)]
pub(crate) struct SessionStates {
    /// `None` asks the source every time (tests without Valkey).
    kept: Option<ReadThrough>,
    /// Ends the keys of a deployment that shares its Valkey database.
    namespace: String,
    source: Arc<RwLock<Option<Arc<dyn SessionSource>>>>,
    /// One permit for each question open at the source ([`SOURCE_AT_ONCE`]).
    asking: Arc<Semaphore>,
}

impl Default for SessionStates {
    fn default() -> Self {
        Self {
            kept: None,
            namespace: String::new(),
            source: Arc::default(),
            asking: Arc::new(Semaphore::new(SOURCE_AT_ONCE)),
        }
    }
}

/// What Valkey said about one record: `None` when it did not answer,
/// `Some(None)` when it has none.
type Found = Option<Option<Vec<u8>>>;

impl SessionStates {
    pub(crate) fn keep_in(&mut self, cache: Cache) {
        self.kept = Some(ReadThrough::new(cache, "session state", VALKEY_TIMEOUT));
    }

    pub(crate) fn set_namespace(&mut self, namespace: &str) {
        self.namespace = if namespace.is_empty() { String::new() } else { format!(":{namespace}") };
    }

    pub(crate) fn register(&self, source: Arc<dyn SessionSource>) {
        *self.source.write() = Some(source);
    }

    fn session_key(&self, session_id: Uuid) -> String {
        format!("auth:session:{}{}", session_id.simple(), self.namespace)
    }

    fn account_key(&self, user_id: Uuid) -> String {
        format!("auth:account:{}{}", user_id.simple(), self.namespace)
    }

    fn cut_off_key(&self) -> String {
        format!("auth:cut-off{}", self.namespace)
    }

    /// Whether `session_id` is a good session of `user_id`, and what it may
    /// do; with its record.
    pub(crate) async fn standing(&self, user_id: Uuid, session_id: Uuid) -> Result<(Standing, SessionRecord), Refused> {
        let keys = [self.session_key(session_id), self.cut_off_key(), self.account_key(user_id)];
        let [session_found, cut_off_found, account_found] = self.find(&keys).await;
        let (session, cut_off, account) = tokio::join!(
            self.record(&keys[0], session_found, |source| async move { source.session(session_id).await }),
            self.record(&keys[1], cut_off_found, |source| async move { source.cut_off().await }),
            self.record(&keys[2], account_found, |source| async move { source.account(user_id).await }),
        );
        // A revocation known for certain is said even when the rest is not known.
        let session = unless_revoked(session_id, session, cut_off)?;
        if session.user_id != user_id {
            return Err(Refused::Mismatch);
        }
        let account = account?.ok_or(Refused::Revoked)?;
        if account.user_id != user_id {
            return Err(Refused::Mismatch);
        }
        Ok((Standing::of(account, Utc::now()), session))
    }

    /// Tells the source that a rotation's answer arrived. When that fails the
    /// request goes on: the next one tells it again.
    pub(crate) async fn rotation_used(&self, session_id: Uuid, rotation: i32) {
        let Some(source) = self.source.read().clone() else { return };
        let told = async {
            let _permit = self.asking.acquire().await;
            source.rotation_used(session_id, rotation).await
        };
        match tokio::time::timeout(SOURCE_TIMEOUT, told).await {
            Ok(Ok(())) => self.forget_sessions(&[session_id]).await,
            Ok(Err(e)) => tracing::warn!(error = %e, "a rotation's first use could not be stored"),
            Err(_) => tracing::warn!("a rotation's first use could not be stored in time"),
        }
    }

    /// Whether `session_id` was revoked (or is gone).
    pub(crate) async fn revoked(&self, session_id: Uuid) -> Result<bool, Refused> {
        let keys = [self.session_key(session_id), self.cut_off_key()];
        let [session_found, cut_off_found] = self.find(&keys).await;
        let (session, cut_off) = tokio::join!(
            self.record(&keys[0], session_found, |source| async move { source.session(session_id).await }),
            self.record(&keys[1], cut_off_found, |source| async move { source.cut_off().await }),
        );
        match unless_revoked(session_id, session, cut_off) {
            Ok(_) => Ok(false),
            Err(Refused::Unverifiable) => Err(Refused::Unverifiable),
            Err(_) => Ok(true),
        }
    }

    async fn find<const N: usize>(&self, keys: &[String; N]) -> [Found; N] {
        let unanswered = std::array::from_fn(|_| None);
        let Some(kept) = &self.kept else { return unanswered };
        let Some(found) = kept.get_many(&keys.each_ref().map(String::as_str)).await else { return unanswered };
        <[_; N]>::try_from(found).map_or(unanswered, |found| found.map(Some))
    }

    /// The record of `key`: the one found in Valkey, or the source's.
    async fn record<T, F>(
        &self,
        key: &str,
        found: Found,
        ask: impl FnOnce(Arc<dyn SessionSource>) -> F,
    ) -> Result<T, Refused>
    where
        T: Serialize + DeserializeOwned + Clone + Send + Sync + 'static,
        F: Future<Output = AppResult<T>>,
    {
        let load = || async {
            let source = self.source.read().clone().ok_or(Refused::Unverifiable)?;
            let asked = async {
                let _permit = self.asking.acquire().await;
                ask(source).await
            };
            match tokio::time::timeout(SOURCE_TIMEOUT, asked).await {
                Ok(Ok(value)) => Ok(Loaded::keep_for(Json(value), KEEP)),
                Ok(Err(e)) => {
                    tracing::warn!(error = %e, "session state could not be read from the database");
                    Err(Refused::Unverifiable)
                }
                Err(_) => {
                    tracing::warn!("session state: the database did not answer in time");
                    Err(Refused::Unverifiable)
                }
            }
        };
        match &self.kept {
            Some(kept) => kept.found_or_load(key, found, load).await.map(|Json(value)| value),
            None => load().await.map(|Loaded { value: Json(value), .. }| value),
        }
    }

    pub(crate) async fn forget_sessions(&self, session_ids: &[Uuid]) {
        if let Some(kept) = &self.kept {
            kept.invalidate(&session_ids.iter().map(|id| self.session_key(*id)).collect::<Vec<_>>()).await;
        }
    }

    pub(crate) async fn forget_accounts(&self, user_ids: &[Uuid]) {
        if let Some(kept) = &self.kept {
            kept.invalidate(&user_ids.iter().map(|id| self.account_key(*id)).collect::<Vec<_>>()).await;
        }
    }

    pub(crate) async fn forget_cut_off(&self) -> AppResult<()> {
        match &self.kept {
            Some(kept) => kept.try_invalidate(&[self.cut_off_key()]).await,
            None => Ok(()),
        }
    }
}

/// The session's record, unless that or the cut-off says that it was revoked.
fn unless_revoked(
    session_id: Uuid,
    session: Result<Option<SessionRecord>, Refused>,
    cut_off: Result<Option<Time>, Refused>,
) -> Result<SessionRecord, Refused> {
    match (&session, &cut_off) {
        (Ok(None | Some(SessionRecord { revoked: true, .. })), _) => return Err(Refused::Revoked),
        (_, Ok(Some(cut_off))) if made_by(session_id, *cut_off) => return Err(Refused::Revoked),
        _ => {}
    }
    cut_off?;
    session?.ok_or(Refused::Revoked)
}

/// Whether a session was made at or before `cut_off`, by its UUIDv7 ID (to
/// the millisecond). An ID that carries no instant was not: its own record
/// says when it is revoked.
fn made_by(session_id: Uuid, cut_off: Time) -> bool {
    session_id.get_timestamp().is_some_and(|made| {
        let (seconds, nanos) = made.to_unix();
        seconds as i64 * 1000 + i64::from(nanos / 1_000_000) <= cut_off.timestamp_millis()
    })
}

impl From<Refused> for AppError {
    fn from(refused: Refused) -> Self {
        match refused {
            Refused::Unverifiable => {
                Self::unavailable(refused.reason(), "the session could not be checked right now, try again")
            }
            Refused::Revoked | Refused::Mismatch => Self::unauthenticated(refused.reason(), "sign in again"),
        }
    }
}
