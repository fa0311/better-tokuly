//! Blocks: who may not sign up here and, where a moderator chose so, not sign
//! in, by the address they come from or the domain of their mail address.
//!
//! **One question.** [`Identity::admit`] is asked before every attempt
//! ([`Attempt`]), and only it hands out an [`Admitted`], which a new session
//! needs ([`Identity::create_session_with`]). So a new way to sign up or in
//! cannot forget it. The address is the one the rate limits count by
//! ([`ClientMeta::ip`](tokuly_core::auth::ClientMeta)): the peer, or the client
//! one of our own proxies names, never a header the client wrote.
//!
//! **The answer says nothing.** Someone who is stopped gets what they would
//! get anyway: a closed registration, a wrong password, an address change
//! that sends no mail. The caller asks for every attempt, not only where it
//! could matter, so that the time it takes says nothing either, and the
//! counting happens beside the answer. One thing passes a block: the refusal of
//! a suspended account to its owner ([`crate::appeals`]). It gives no session, is
//! the same with and without a block, and is the only way to appeal.
//!
//! **What is kept.** Of an attempt only its number, per block. A block of an
//! address outlives neither its end by more than [`KEPT_AFTER_END_DAYS`] nor
//! names the account it was made for.
use std::net::IpAddr;

use ipnet::IpNet;
use sqlx::{PgConnection, PgExecutor, Postgres, QueryBuilder};
use tokuly_core::{
    prelude::*,
    proxies::{network_of, parse_network},
};

use crate::Identity;

/// Days a block is still listed after it ended; then it is deleted.
pub const KEPT_AFTER_END_DAYS: i32 = 30;

/// How far back the sign-ins of an account are looked at when its addresses
/// are to be blocked.
pub const SIGN_INS_DAYS: i32 = 30;

/// Most networks of one account that are offered, the latest first.
const NETWORKS_OFFERED: i64 = 20;

/// Widest ranges a block may cover: the largest a provider is handed. A
/// wider one is a slip of the finger that shuts a continent out.
const WIDEST_V4: u8 = 8;
const WIDEST_V6: u8 = 19;

/// The security events that say the account's owner was at that address. A
/// failed sign-in is not one: that may be anybody.
const SIGN_INS: &[&str] = &["SIGN_UP", "SIGN_IN", "ACCOUNT_SWITCHED", "WEB_SIGN_IN_FROM_APP"];

/// What somebody is about to do.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Attempt {
    /// Every block stops it.
    SignUp,
    /// A new session for an account there is: stopped by the blocks that
    /// cover signing in.
    SignIn,
    /// Another mail address for an account there is: stopped by every block of
    /// that domain, else a block of a domain is passed with a second address.
    MailChange,
}

/// Nothing stops this sign-up or sign-in: what a new session needs. Made by
/// [`Identity::admit`].
#[derive(Debug)]
pub struct Admitted(());

impl Admitted {
    /// A session that carries on another one of the same device (the web
    /// opened from the app): the person is in already, and a block signs
    /// nobody out.
    pub(crate) fn already_in() -> Self {
        Self(())
    }
}

/// What a block is about, in its one spelling.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Target {
    Network(IpNet),
    /// A registrable domain (`example.co.jp`); its subdomains are covered.
    Domain(String),
}

impl std::fmt::Display for Target {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Network(network) if network.prefix_len() == network.max_prefix_len() => network.addr().fmt(f),
            Self::Network(network) => network.fmt(f),
            Self::Domain(domain) => domain.fmt(f),
        }
    }
}

impl Target {
    /// Reads what a moderator typed. A single IPv6 address means its `/64`:
    /// whoever has one has them all. A range is taken as written. Of a
    /// domain, the registrable part counts: whoever has `example.com` makes
    /// as many names under it as they like.
    pub fn parse(input: &str) -> AppResult<Self> {
        let input = input.trim();
        if let Ok(address) = input.parse::<IpAddr>() {
            return Ok(Self::Network(network_of(address)));
        }
        let invalid =
            || AppError::invalid("BLOCK_TARGET_INVALID", "enter an IP address, a CIDR range or a mail domain");
        if input.contains('/') {
            let network = parse_network(input).map_err(|_| invalid())?;
            let widest = if matches!(network, IpNet::V4(_)) { WIDEST_V4 } else { WIDEST_V6 };
            ensure!(
                network.prefix_len() >= widest,
                invalid,
                "BLOCK_TOO_WIDE",
                "a range covers at most a /{WIDEST_V4} (IPv4) or a /{WIDEST_V6} (IPv6)"
            );
            return Ok(Self::Network(network));
        }
        // `@example.com` too, but not a whole address: that would close the
        // domain for everyone because of one person.
        let domain = input.strip_prefix('@').unwrap_or(input).trim_end_matches('.');
        ensure!(
            !domain.contains('@'),
            invalid,
            "BLOCK_TARGET_INVALID",
            "enter the domain alone, without a name before the @"
        );
        let Ok(url::Host::Domain(domain)) = url::Host::parse(domain) else { return Err(invalid()) };
        // `None`: a public suffix (`co.jp`), under which anybody registers.
        let registrable = registrable(&domain).ok_or_else(invalid)?;
        Ok(Self::Domain(registrable.to_owned()))
    }

    /// Whether it stops someone from `address`, or with the mail address `email`.
    pub fn covers(&self, address: Option<IpAddr>, email: Option<&str>) -> bool {
        match self {
            Self::Network(network) => address.is_some_and(|address| network.contains(&address.to_canonical())),
            Self::Domain(domain) => email.is_some_and(|email| domains_of(email).contains(domain)),
        }
    }

    fn columns(&self) -> (Option<String>, Option<&str>) {
        match self {
            Self::Network(network) => (Some(network.to_string()), None),
            Self::Domain(domain) => (None, Some(domain)),
        }
    }
}

/// The part of a host name somebody registered (the Public Suffix List).
fn registrable(domain: &str) -> Option<&str> {
    psl::domain_str(domain)
}

/// The domain of a mail address and every domain above it: a block of any of
/// them covers it. What stands before the `@` (dots, `+tag`) plays no part.
fn domains_of(email: &str) -> Vec<String> {
    let Some((_, domain)) = email.rsplit_once('@') else { return Vec::new() };
    let domain = domain.trim().trim_end_matches('.').to_ascii_lowercase();
    let mut names = vec![domain.clone()];
    names.extend(domain.match_indices('.').map(|(at, _)| domain[at + 1..].to_owned()));
    names
}

/// The network an event is filed under (`security_events.network`).
pub(crate) fn network_of_client(ip: &str) -> Option<String> {
    ip.parse().ok().map(|address| network_of(address).to_string())
}

/// A block to be made.
#[derive(Debug, Clone)]
pub struct NewBlock<'a> {
    pub target: &'a Target,
    pub covers_sign_in: bool,
    /// Internal; empty exactly when it is made `from_suspension`.
    pub reason: &'a str,
    pub from_suspension: bool,
    pub created_by: Uuid,
    pub expires_at: Option<Time>,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Block {
    pub id: Uuid,
    network: Option<String>,
    domain: Option<String>,
    pub covers_sign_in: bool,
    pub reason: String,
    pub from_suspension: bool,
    pub created_by: Option<Uuid>,
    pub created_at: Time,
    pub expires_at: Option<Time>,
    pub lifted_at: Option<Time>,
    pub lifted_by: Option<Uuid>,
    pub sign_ups_stopped: i64,
    pub sign_ins_stopped: i64,
    pub mail_changes_stopped: i64,
    pub last_stopped_at: Option<Time>,
}

impl Block {
    pub fn target(&self) -> AppResult<Target> {
        match (&self.network, &self.domain) {
            (Some(network), _) => parse_network(network)
                .map(Target::Network)
                .map_err(|e| AppError::internal(anyhow::anyhow!("stored block: {e}"))),
            (None, Some(domain)) => Ok(Target::Domain(domain.clone())),
            (None, None) => Err(AppError::internal(anyhow::anyhow!("stored block {} is about nothing", self.id))),
        }
    }
}

macro_rules! block_columns {
    () => {
        "id, network::text AS network, domain, covers_sign_in, reason, from_suspension, created_by, created_at, expires_at, \
         lifted_at, lifted_by, sign_ups_stopped, sign_ins_stopped, mail_changes_stopped, last_stopped_at"
    };
}

/// A block that is in force.
macro_rules! in_force {
    () => {
        "lifted_at IS NULL AND (expires_at IS NULL OR expires_at > now())"
    };
}

/// A network an account signed in from.
#[derive(Debug, Clone, sqlx::FromRow)]
pub struct SignInNetwork {
    network: String,
    pub last_signed_in_at: Time,
    /// Other accounts that signed in from there in the same time.
    pub other_accounts: i64,
    /// A block of exactly this network is in force; no expiry: until lifted.
    pub blocked: bool,
    pub blocked_until: Option<Time>,
}

impl SignInNetwork {
    pub fn target(&self) -> AppResult<Target> {
        parse_network(&self.network)
            .map(Target::Network)
            .map_err(|e| AppError::internal(anyhow::anyhow!("stored network: {e}")))
    }
}

/// Makes a block on the caller's transaction. `ALREADY_BLOCKED` while one of
/// exactly the same target is in force: with two, lifting one would seem to
/// do nothing.
pub async fn create_on(conn: &mut PgConnection, block: &NewBlock<'_>) -> AppResult<Block> {
    let (network, domain) = block.target.columns();
    // 107: this table's migration.
    sqlx::query("SELECT pg_advisory_xact_lock(107, hashtext($1))")
        .bind(block.target.to_string())
        .execute(&mut *conn)
        .await?;
    let exists: bool = sqlx::query_scalar(concat!(
        "SELECT EXISTS(SELECT 1 FROM access_blocks WHERE ",
        in_force!(),
        " AND (network = $1::text::cidr OR domain = $2))"
    ))
    .bind(&network)
    .bind(domain)
    .fetch_one(&mut *conn)
    .await?;
    ensure!(!exists, already_exists, "ALREADY_BLOCKED", "this is blocked already; lift that block first to change it");
    Ok(sqlx::query_as(concat!(
        "INSERT INTO access_blocks (network, domain, covers_sign_in, reason, from_suspension, created_by, expires_at)
         VALUES ($1::text::cidr, $2, $3, $4, $5, $6, $7) RETURNING ",
        block_columns!()
    ))
    .bind(&network)
    .bind(domain)
    .bind(block.covers_sign_in)
    .bind(block.reason)
    .bind(block.from_suspension)
    .bind(block.created_by)
    .bind(block.expires_at)
    .fetch_one(conn)
    .await?)
}

/// Lifts a block on the caller's transaction (`by` empty: from the server's
/// command line).
pub async fn lift_on(conn: &mut PgConnection, id: Uuid, by: Option<Uuid>) -> AppResult<Block> {
    let lifted: Option<Block> = sqlx::query_as(concat!(
        "UPDATE access_blocks SET lifted_at = now(), lifted_by = $2 WHERE id = $1 AND ",
        in_force!(),
        " RETURNING ",
        block_columns!()
    ))
    .bind(id)
    .bind(by)
    .fetch_optional(conn)
    .await?;
    lifted.or_not_found("BLOCK_NOT_FOUND", "there is no such block, or it has ended")
}

/// The blocks in force, or (`ended`) those that ended lately; newest first.
pub async fn list<'e, E: PgExecutor<'e>>(executor: E, ended: bool, page: &Page) -> AppResult<Vec<Block>> {
    let mut query: QueryBuilder<Postgres> =
        QueryBuilder::new(concat!("SELECT ", block_columns!(), " FROM access_blocks WHERE "));
    query.push(if ended { concat!("NOT (", in_force!(), ")") } else { in_force!() });
    if let Some(after) = page.decode::<Uuid>()? {
        query.push(" AND id < ").push_bind(after);
    }
    query.push(" ORDER BY id DESC LIMIT ").push_bind(page.fetch());
    Ok(query.build_query_as().fetch_all(executor).await?)
}

/// Deletes the blocks that ended more than [`KEPT_AFTER_END_DAYS`] ago and
/// says which they were, so that the caller forgets their addresses too.
pub async fn forget_ended_on(conn: &mut PgConnection) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "DELETE FROM access_blocks
         WHERE LEAST(lifted_at, expires_at) < now() - make_interval(days => $1) RETURNING id",
    )
    .bind(KEPT_AFTER_END_DAYS)
    .fetch_all(conn)
    .await?)
}

impl Identity {
    /// Whether anything stops `attempt` by someone from `ip` (as in
    /// `ClientMeta`) with the mail address `email`; `None` when it does, and
    /// then it was counted. The caller answers as if there were no blocks and
    /// something ordinary were in the way.
    pub async fn admit(&self, attempt: Attempt, ip: &str, email: Option<&str>) -> AppResult<Option<Admitted>> {
        let address = match attempt {
            Attempt::SignUp | Attempt::SignIn => ip.parse::<IpAddr>().ok().map(|a| a.to_canonical().to_string()),
            // The person is in: where they are now has nothing to do with it.
            Attempt::MailChange => None,
        };
        let stopped_by: Vec<Uuid> = sqlx::query_scalar(concat!(
            "SELECT id FROM access_blocks WHERE ",
            in_force!(),
            " AND (covers_sign_in OR NOT $3) AND (network >>= $1::text::inet OR domain = ANY($2))"
        ))
        .bind(address)
        .bind(email.map(domains_of).unwrap_or_default())
        .bind(attempt == Attempt::SignIn)
        .fetch_all(&self.core.db)
        .await?;
        if stopped_by.is_empty() {
            return Ok(Some(Admitted(())));
        }
        let db = self.core.db.clone();
        // Beside the answer: the time to write would tell a block from what it looks like.
        tokio::spawn(async move {
            let counted = sqlx::query(
                "UPDATE access_blocks SET last_stopped_at = now(),
                    sign_ups_stopped = sign_ups_stopped + $2::int,
                    sign_ins_stopped = sign_ins_stopped + $3::int,
                    mail_changes_stopped = mail_changes_stopped + $4::int
                 WHERE id = ANY($1)",
            )
            .bind(stopped_by)
            .bind(i32::from(attempt == Attempt::SignUp))
            .bind(i32::from(attempt == Attempt::SignIn))
            .bind(i32::from(attempt == Attempt::MailChange))
            .execute(&db)
            .await;
            if let Err(e) = counted {
                tracing::warn!(error = %e, "a stopped attempt was not counted");
            }
        });
        Ok(None)
    }

    /// The networks `user_id` signed in from in the last [`SIGN_INS_DAYS`],
    /// latest first, each with how many other accounts did.
    pub async fn sign_in_networks(&self, user_id: Uuid) -> AppResult<Vec<SignInNetwork>> {
        let kinds: Vec<String> = SIGN_INS.iter().map(|kind| (*kind).to_owned()).collect();
        Ok(sqlx::query_as(concat!(
            "WITH own AS (
                 SELECT network, max(created_at) AS last_signed_in_at FROM security_events
                 WHERE user_id = $1 AND network IS NOT NULL AND type = ANY($2)
                   AND created_at > now() - make_interval(days => $3)
                 GROUP BY network ORDER BY 2 DESC LIMIT $4
             )
             SELECT own.network::text AS network, own.last_signed_in_at,
                    (SELECT count(DISTINCT e.user_id) FROM security_events e
                     WHERE e.network = own.network AND e.user_id <> $1 AND e.type = ANY($2)
                       AND e.created_at > now() - make_interval(days => $3)) AS other_accounts,
                    b.id IS NOT NULL AS blocked, b.expires_at AS blocked_until
             FROM own LEFT JOIN LATERAL (
                 SELECT id, expires_at FROM access_blocks WHERE network = own.network AND ",
            in_force!(),
            " LIMIT 1) b ON true
             ORDER BY own.last_signed_in_at DESC"
        ))
        .bind(user_id)
        .bind(kinds)
        .bind(SIGN_INS_DAYS)
        .bind(NETWORKS_OFFERED)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// Whether `target` covers the domain this server sends its mail from or
    /// is reached at.
    pub fn is_own_domain(&self, target: &Target) -> bool {
        let cfg = &self.core.cfg;
        // `Tokuly <no-reply@example.com>`: the domain stands before the bracket.
        let sender = cfg.mail_from.trim().trim_end_matches('>');
        target.covers(None, Some(sender)) || target.covers(None, Some(&format!("x@{}", cfg.public_host())))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn read(input: &str) -> Result<String, String> {
        Target::parse(input).map(|t| t.to_string()).map_err(|e| e.reason.to_string())
    }

    #[test]
    fn addresses_and_ranges_have_one_spelling() {
        for (input, stored) in [
            (" 203.0.113.7 ", "203.0.113.7"),
            ("203.0.113.7/32", "203.0.113.7"),
            ("203.0.113.7/24", "203.0.113.0/24"),
            ("::ffff:203.0.113.7", "203.0.113.7"),
            ("::ffff:203.0.113.7/120", "203.0.113.0/24"),
            // One address of a /64 stands for all of it; a range is meant as written.
            ("2001:db8:1:2:aaaa::1", "2001:db8:1:2::/64"),
            ("2001:DB8:1:2::/56", "2001:db8:1::/56"),
            ("2001:db8:1:2::7/128", "2001:db8:1:2::7"),
        ] {
            assert_eq!(read(input).as_deref(), Ok(stored), "{input}");
        }
        for wide in ["0.0.0.0/0", "10.0.0.0/7", "::/0", "2001::/16"] {
            assert_eq!(read(wide).unwrap_err(), "BLOCK_TOO_WIDE", "{wide}");
        }
        for bad in ["", "203.0.113", "203.0.113.7/33", "203.0.113.7:80", "1", "x/24"] {
            assert_eq!(read(bad).unwrap_err(), "BLOCK_TARGET_INVALID", "{bad}");
        }
    }

    #[test]
    fn a_domain_is_the_one_somebody_registered() {
        for (input, stored) in [
            ("Example.COM", "example.com"),
            ("@example.com", "example.com"),
            ("mail.example.co.jp.", "example.co.jp"),
            ("例え.jp", "xn--r8jz45g.jp"),
            // A suffix people register under privately: each name is somebody else's.
            ("throwaway.duckdns.org", "throwaway.duckdns.org"),
        ] {
            assert_eq!(read(input).as_deref(), Ok(stored), "{input}");
        }
        for bad in ["co.jp", "com", "localhost", "someone@example.com", "exa mple.com", "duckdns.org"] {
            assert_eq!(read(bad).unwrap_err(), "BLOCK_TARGET_INVALID", "{bad}");
        }
    }

    #[test]
    fn a_domain_covers_every_address_under_it_and_no_other() {
        let block = Target::parse("example.com").unwrap();
        for email in ["a@example.com", "a.b+tag@EXAMPLE.com", "a@mail.example.com", "\"x@y\"@deep.mail.example.com"] {
            assert!(block.covers(None, Some(email)), "{email}");
        }
        for email in ["a@notexample.com", "a@example.com.evil.net", "example.com@other.org", "nothing"] {
            assert!(!block.covers(None, Some(email)), "{email}");
        }
    }

    #[test]
    fn a_range_covers_addresses_in_either_notation() {
        let v4 = Target::parse("203.0.113.0/24").unwrap();
        assert!(v4.covers("::ffff:203.0.113.9".parse().ok(), None));
        assert!(!v4.covers("203.0.114.9".parse().ok(), None));
        let v6 = Target::parse("2001:db8:1:2::1").unwrap();
        assert!(v6.covers("2001:db8:1:2:ffff::9".parse().ok(), None));
        assert!(!v6.covers("2001:db8:1:3::1".parse().ok(), None));
        assert!(!v6.covers(None, Some("a@example.com")));
    }
}
