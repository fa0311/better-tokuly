//! Valkey keys owned by the gateway (documented in `docs/domains/realtime.md`).
//!
//! The online markers and topic audience reports themselves belong to
//! `tokuly_core::presence`; these are the gateway's own bookkeeping around
//! them.
//!
//! What all gateways of a deployment work off together is one key for each
//! deployment, named after its `TOKULY_NATS_PREFIX` as the bus is: a gateway
//! that took another deployment's lease would announce it where nobody listens.
use tokuly_core::Core;
use uuid::Uuid;

/// Prefix of the per-user sorted sets of foreground leases
/// (member = gateway instance, score = lease expiry in ms).
pub const FOREGROUND_PREFIX: &str = "rt:fg:u:";

/// Sorted set of users holding a foreground lease (score = latest expiry in
/// ms): the index gateways scan for leases that ran out.
pub fn foreground_leases(core: &Core) -> String {
    of_deployment("rt:fg:leases", &core.cfg.nats_prefix)
}

/// Sorted set of certificate hashes (hex SHA-256) currently or soon presented
/// by WebTransport listeners (score = until when the entry is valid, in ms).
pub fn cert_hashes(core: &Core) -> String {
    of_deployment("rt:wt:certs", &core.cfg.nats_prefix)
}

fn of_deployment(key: &str, prefix: &str) -> String {
    if prefix.is_empty() { key.to_owned() } else { format!("{key}:{prefix}") }
}

/// The foreground leases of one user.
pub fn foreground(user_id: Uuid) -> String {
    format!("{FOREGROUND_PREFIX}{}", user_id.simple())
}
