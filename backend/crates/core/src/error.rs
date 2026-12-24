//! The error type every domain function returns.
//!
//! [`AppError`] carries a Connect status code, a machine-readable `reason`
//! (sent to clients in the `x-tokuly-error` header so they can localize) and a
//! human message for logs. Any `std::error::Error` converts into an internal
//! error with `?`; database "not found" and unique violations map to the
//! matching codes automatically.
use std::{borrow::Cow, fmt};

use connectrpc::{ConnectError, ErrorCode, ErrorDetail};

pub type AppResult<T> = Result<T, AppError>;

pub struct AppError {
    pub code: ErrorCode,
    pub reason: Cow<'static, str>,
    pub message: Cow<'static, str>,
    pub source: Option<anyhow::Error>,
    /// What the client needs besides the reason ([`Self::with_detail`]).
    pub detail: Option<Box<ErrorDetail>>,
}

/// Header (and trailer) carrying the machine-readable error reason.
pub const REASON_HEADER: &str = "x-tokuly-error";

impl AppError {
    pub fn new(code: ErrorCode, reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self { code, reason: reason.into(), message: message.into(), source: None, detail: None }
    }

    /// 400: the request is malformed or fails validation.
    pub fn invalid(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::InvalidArgument, reason, message)
    }

    /// 404: the entity does not exist or the caller may not know it exists.
    pub fn not_found(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::NotFound, reason, message)
    }

    /// 409: something with the same identity already exists.
    pub fn already_exists(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::AlreadyExists, reason, message)
    }

    /// 403: authenticated but not allowed.
    pub fn denied(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::PermissionDenied, reason, message)
    }

    /// 401: no (valid) credentials.
    pub fn unauthenticated(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::Unauthenticated, reason, message)
    }

    /// 400/412: the request is valid but the system is not in a state to accept it.
    pub fn precondition(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::FailedPrecondition, reason, message)
    }

    /// 429: rate limit or quota exceeded.
    pub fn rate_limited(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::ResourceExhausted, reason, message)
    }

    /// 503: a dependency is down; the client may retry.
    pub fn unavailable(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::Unavailable, reason, message)
    }

    /// 501: the feature is not configured on this server.
    pub fn unimplemented(reason: impl Into<Cow<'static, str>>, message: impl Into<Cow<'static, str>>) -> Self {
        Self::new(ErrorCode::Unimplemented, reason, message)
    }

    /// 500 with the underlying cause kept for logs (never sent to clients).
    pub fn internal(source: impl Into<anyhow::Error>) -> Self {
        Self {
            code: ErrorCode::Internal,
            reason: Cow::Borrowed("INTERNAL"),
            message: Cow::Borrowed("internal error"),
            source: Some(source.into()),
            detail: None,
        }
    }

    /// Adds a message to the error, as the Connect protocol carries one:
    /// clients find it by its type (`error.findDetails`).
    pub fn with_detail<M: buffa::Message + buffa::MessageName>(mut self, message: &M) -> Self {
        self.detail = Some(Box::new(ErrorDetail::from_message(M::FULL_NAME, message)));
        self
    }

    /// [`Self::internal`] for a failure that is an outage ([`Self::is_outage`])
    /// though nothing about `source` itself tells: another service that
    /// answered with a failure of its own.
    pub fn outage(source: impl Into<anyhow::Error>) -> Self {
        Self::internal(Outage(source.into()))
    }

    /// Whether doing the same again fails the same way: the input itself is
    /// wrong. Everything else may pass: a dependency comes back, a limit runs
    /// out, a setting is changed, a bug is fixed by the next deployment. "Not
    /// found" may pass too: a row deleted between two steps of the work is
    /// not among what the next try lists. ([`crate::events::consume`] decides
    /// with this how often an event is tried.)
    pub fn is_permanent(&self) -> bool {
        self.code == ErrorCode::InvalidArgument
    }

    /// Whether something the work needs (the database, the bus, another
    /// service) did not answer, so that other work fails too until it is back.
    /// Errors that say so ([`Self::unavailable`], [`Self::outage`]), or whose
    /// cause is a connection that failed or a server that cannot work.
    pub fn is_outage(&self) -> bool {
        self.code == ErrorCode::Unavailable
            || self.source.as_ref().is_some_and(|source| source.chain().any(is_outage_cause))
    }

    pub fn is_not_found(&self) -> bool {
        self.code == ErrorCode::NotFound
    }

    /// Whether it says, of something looked up for someone, that there is no
    /// such thing for them, rather than that the lookup failed.
    pub fn is_absent(&self) -> bool {
        self.is_not_found() || self.code == ErrorCode::InvalidArgument
    }

    pub fn is_already_exists(&self) -> bool {
        self.code == ErrorCode::AlreadyExists
    }
}

/// Marks its cause as an outage ([`AppError::outage`]).
#[derive(Debug)]
struct Outage(anyhow::Error);

impl fmt::Display for Outage {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.0.fmt(f)
    }
}

impl std::error::Error for Outage {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        self.0.source()
    }
}

/// Whether PostgreSQL says with this code that it cannot work at present:
/// connection exceptions (08), no disk, memory or connections left (53), a
/// server that shuts down or starts (57P), errors of its files (58), and one
/// that only reads, as a standby does until it takes over (25006).
fn is_postgres_outage(code: &str) -> bool {
    ["08", "53", "57P", "58"].iter().any(|class| code.starts_with(class)) || code == "25006"
}

/// The same for Valkey: it is still loading, only a replica, or its cluster
/// is incomplete.
fn is_valkey_outage(kind: redis::ErrorKind) -> bool {
    use redis::ServerErrorKind::{BusyLoading, ClusterDown, MasterDown, ReadOnly, TryAgain};

    matches!(kind, redis::ErrorKind::Server(BusyLoading | ClusterDown | MasterDown | ReadOnly | TryAgain))
}

fn is_outage_cause(cause: &(dyn std::error::Error + 'static)) -> bool {
    use std::io::ErrorKind;

    if cause.is::<Outage>() {
        return true;
    }
    if let Some(e) = cause.downcast_ref::<sqlx::Error>() {
        return match e {
            sqlx::Error::PoolTimedOut | sqlx::Error::PoolClosed | sqlx::Error::WorkerCrashed => true,
            sqlx::Error::Database(e) => e.code().is_some_and(|code| is_postgres_outage(&code)),
            _ => false, // an I/O error is the next link of the chain
        };
    }
    if let Some(e) = cause.downcast_ref::<redis::RedisError>() {
        return e.is_io_error()
            || e.is_timeout()
            || e.is_connection_dropped()
            || e.is_connection_refusal()
            || is_valkey_outage(e.kind());
    }
    if let Some(e) = cause.downcast_ref::<reqwest::Error>() {
        return e.is_connect() || e.is_timeout();
    }
    cause.downcast_ref::<std::io::Error>().is_some_and(|e| {
        matches!(
            e.kind(),
            ErrorKind::ConnectionRefused
                | ErrorKind::ConnectionReset
                | ErrorKind::ConnectionAborted
                | ErrorKind::NotConnected
                | ErrorKind::BrokenPipe
                | ErrorKind::HostUnreachable
                | ErrorKind::NetworkUnreachable
                | ErrorKind::TimedOut
                | ErrorKind::UnexpectedEof
        )
    })
}

/// For an answer several callers wait for: the copy keeps the cause as its text,
/// and whether it is an outage.
impl Clone for AppError {
    fn clone(&self) -> Self {
        let outage = self.is_outage();
        Self {
            code: self.code,
            reason: self.reason.clone(),
            message: self.message.clone(),
            source: self.source.as_ref().map(|source| {
                let text = anyhow::anyhow!("{source:#}");
                if outage { Outage(text).into() } else { text }
            }),
            detail: self.detail.clone(),
        }
    }
}

impl fmt::Debug for AppError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "AppError({:?}, {}, {:?}", self.code, self.reason, self.message)?;
        if let Some(source) = &self.source {
            write!(f, ", source: {source:#}")?;
        }
        write!(f, ")")
    }
}

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "[{}] {}", self.reason, self.message)?;
        if let Some(source) = &self.source {
            write!(f, ": {source:#}")?;
        }
        Ok(())
    }
}

// `AppError` deliberately does not implement `std::error::Error` so that this
// blanket conversion can exist (the same trick `anyhow` uses).
impl<E> From<E> for AppError
where
    E: std::error::Error + Send + Sync + 'static,
{
    fn from(err: E) -> Self {
        let any: &(dyn std::error::Error + 'static) = &err;
        if let Some(db) = any.downcast_ref::<sqlx::Error>() {
            match db {
                sqlx::Error::RowNotFound => return Self::not_found("NOT_FOUND", "not found"),
                sqlx::Error::Database(d) if d.is_unique_violation() => {
                    return Self::already_exists("ALREADY_EXISTS", "already exists");
                }
                sqlx::Error::Database(d) if d.is_foreign_key_violation() => {
                    return Self::not_found("NOT_FOUND", "referenced entity not found");
                }
                _ => {}
            }
        }
        Self::internal(anyhow::Error::new(err))
    }
}

impl From<AppError> for ConnectError {
    fn from(err: AppError) -> Self {
        if err.code == ErrorCode::Internal || err.code == ErrorCode::Unknown {
            match &err.source {
                Some(source) => {
                    tracing::error!(reason = %err.reason, error = %format!("{source:#}"), "internal error")
                }
                None => {
                    tracing::error!(reason = %err.reason, message = %err.message, "internal error")
                }
            }
        } else {
            tracing::debug!(code = ?err.code, reason = %err.reason, message = %err.message, "request rejected");
        }
        let mut out = ConnectError::new(err.code, err.message.into_owned());
        if let Ok(value) = http::HeaderValue::from_str(&err.reason) {
            out.response_headers_mut().insert(REASON_HEADER, value.clone());
            out.trailers_mut().insert(REASON_HEADER, value);
        }
        match err.detail {
            Some(detail) => out.with_detail(*detail),
            None => out,
        }
    }
}

/// Converts `Option<T>` into a not-found error.
pub trait OrNotFound<T> {
    fn or_not_found(self, reason: &'static str, message: &'static str) -> AppResult<T>;
}

impl<T> OrNotFound<T> for Option<T> {
    fn or_not_found(self, reason: &'static str, message: &'static str) -> AppResult<T> {
        self.ok_or_else(|| AppError::not_found(reason, message))
    }
}

/// Early-returns an [`AppError`] built with one of the constructor names:
/// `bail!(invalid, "HANDLE_TAKEN", "handle {handle} is taken")`.
#[macro_export]
macro_rules! bail {
    ($kind:ident, $reason:expr, $($arg:tt)+) => {
        return Err($crate::error::AppError::$kind($reason, format!($($arg)+)).into())
    };
}

/// Returns an error unless the condition holds:
/// `ensure!(n <= 10, invalid, "TOO_MANY", "at most 10 items")`.
#[macro_export]
macro_rules! ensure {
    ($cond:expr, $kind:ident, $reason:expr, $($arg:tt)+) => {
        if !($cond) {
            return Err($crate::error::AppError::$kind($reason, format!($($arg)+)).into());
        }
    };
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_outage_is_told_from_an_error_of_the_work_itself() {
        let io = |kind| std::io::Error::new(kind, "io");
        assert!(AppError::unavailable("DOWN", "down").is_outage());
        assert!(AppError::from(sqlx::Error::PoolTimedOut).is_outage());
        assert!(AppError::from(sqlx::Error::Io(io(std::io::ErrorKind::ConnectionReset))).is_outage());
        assert!(AppError::from(redis::RedisError::from(io(std::io::ErrorKind::BrokenPipe))).is_outage());
        let wrapped = anyhow::Error::new(io(std::io::ErrorKind::ConnectionRefused)).context("the engine");
        assert!(AppError::internal(wrapped).is_outage(), "however deep the cause lies");

        let said = AppError::outage(anyhow::anyhow!("answered 503").context("the store"));
        assert!(said.is_outage() && said.clone().is_outage());
        assert_eq!(said.code, ErrorCode::Internal, "clients see what they saw");
        assert!(said.to_string().ends_with("the store: answered 503"), "{said}");
        for code in ["08006", "53100", "53300", "57P03", "58030", "25006"] {
            assert!(is_postgres_outage(code), "{code}");
        }
        assert!(is_valkey_outage(redis::ErrorKind::Server(redis::ServerErrorKind::BusyLoading)));

        for code in ["40P01", "40001", "23505", "57014", "42703"] {
            assert!(!is_postgres_outage(code), "{code}");
        }
        assert!(!is_valkey_outage(redis::ErrorKind::UnexpectedReturnType));
        assert!(!AppError::from(io(std::io::ErrorKind::NotFound)).is_outage(), "a file that is missing");
        assert!(!AppError::from(sqlx::Error::ColumnNotFound("n".into())).is_outage());
        assert!(!AppError::from(sqlx::Error::RowNotFound).is_outage());
        assert!(!AppError::internal(anyhow::anyhow!("a bug")).is_outage());
        assert!(!AppError::invalid("BAD", "bad").is_outage());
    }
}
