//! The persistence of the OAuth authorization server: `oauth-as`'s
//! [`Storage`] over PostgreSQL (`migrations/2402_dev_oauth_store.sql`).
//!
//! The protocol is the library's; this file only keeps its records, to the
//! contract `oauth_as::store` states and `oauth_as::storage_conformance`
//! checks (`tests/dev/oauth_contract.rs`). Three rules carry the weight:
//!
//! - **No credential is stored readable.** A row is keyed by the keyed hash
//!   of its credential (`Keys::token_hash`, looked up under the previous
//!   secret too) and holds the whole record sealed (`Keys::seal`, listed in
//!   [`SEALED`] for `tokuly rekey`), because a record can carry other
//!   credentials as well: a spent code remembers the tokens it bought.
//! - **Single use is one statement.** Every `take_*` is a `DELETE …
//!   RETURNING`, so the database picks the one winner; every
//!   compare-and-swap reads the row `FOR UPDATE` and writes it in the same
//!   transaction.
//! - **Everything issued belongs to one consent.** A person's consents for an
//!   application differ by [`ConsentKind`] and end one by one, so every code
//!   and token carries the kind it came from. The library knows one consent
//!   per client and person: a store is a view of one kind ([`OAuthStore::of`]),
//!   which finds and writes consents of that kind only and stamps it on what
//!   it writes.
//! - **A revocation cannot be undone by a write in flight.** Revocations
//!   record a barrier in the transaction that removes the records; every
//!   write a barrier could refuse checks for one in its own transaction.
//!   The two are serialized by advisory locks on the identities a barrier
//!   names: writers take them shared, revocations exclusive, always in the
//!   order client, family, consent (the scheme of the unpublished
//!   `oauth-as-postgres`, whose store keeps credentials in the clear and so
//!   is not used as such). Rows come after the advisory locks, and in one
//!   order too: consents, then access tokens, refresh tokens, codes and
//!   device grants, each table by its key.
//! - **What ends for many ends by one barrier.** However many people allowed
//!   a mini app or an application, its end is one row, and so is that of
//!   whoever is no adult when a mini app becomes one for adults only
//!   ([`OAuthStore::end_for_everyone`], [`OAuthStore::end_for_minors`],
//!   [`OAuthStore::end_client`]). Every reader of a consent, a token or a code
//!   asks for it: the consents through the view `dev_oauth_standing_consents`,
//!   what was issued through its consent ([`issued_stands`]). The rows are
//!   taken away afterwards ([`OAuthStore::clear_ended`]); a barrier is kept
//!   while there are any. A scope a mini app stops asking for ends the same
//!   way, by one row of `dev_oauth_dropped_scopes` ([`OAuthStore::drop_scopes`]).
//!
//! Nothing here may panic: the library catches no unwind, and a panic
//! between a take and its write-back disarms replay and reuse detection.
use std::{
    collections::{BTreeMap, HashMap},
    sync::Arc,
    time::{Duration, SystemTime, UNIX_EPOCH},
};

use oauth_as::{
    Client, ClientId, DeviceGrant, DeviceGrantState,
    authorization::{AuthorizationCodeRecord, AuthorizationCodeState},
    consent::ConsentRecord,
    device::normalize_user_code,
    scope::ScopeSet,
    store::{RevocationWindow, Storage, StorageError, WriteOutcome},
    token::{IssuedToken, RefreshTokenRecord},
};
use serde::{Serialize, de::DeserializeOwned};
use sqlx::{PgConnection, PgPool, Postgres, QueryBuilder, Transaction};
use tokuly_core::{
    api_tokens::{AccessEnd, ApiTokens, Left, Scopes},
    keys::Keys,
    rekey::{Hashed, Sealed},
};
use uuid::Uuid;

use crate::{mini_app_consents, scopes};

/// The tables of sealed records, each with its seal label.
const DEVICE_GRANTS: (&str, &str) = ("dev_oauth_device_grants", "oauth/device-grant");
const CODES: (&str, &str) = ("dev_oauth_codes", "oauth/code");
const ACCESS_TOKENS: (&str, &str) = ("dev_oauth_access_tokens", "oauth/access-token");
const REFRESH_TOKENS: (&str, &str) = ("dev_oauth_refresh_tokens", "oauth/refresh-token");
const BARRIERS: &str = "dev_oauth_revocation_barriers";

/// The sealed columns of the store (`tokuly rekey`). The keys of the rows
/// are keyed hashes of the credentials the records hold, so `rekey` computes
/// them again from the records: once the previous secret is gone, a row it
/// did not touch could not be found.
pub(crate) const SEALED: [Sealed; 4] = [
    Sealed::bytes(DEVICE_GRANTS.0, "sealed", DEVICE_GRANTS.1).hashed_by(&[
        Hashed { column: "code_hash", credential: |record| member(record, "device_code") },
        Hashed {
            column: "user_code_hash",
            credential: |record| member(record, "user_code").map(|code| normalize_user_code(&code)),
        },
    ]),
    Sealed::bytes(CODES.0, "sealed", CODES.1)
        .hashed_by(&[Hashed { column: "code_hash", credential: |record| member(record, "code") }]),
    Sealed::bytes(ACCESS_TOKENS.0, "sealed", ACCESS_TOKENS.1)
        .hashed_by(&[Hashed { column: "token_hash", credential: |record| member(record, "access_token") }]),
    Sealed::bytes(REFRESH_TOKENS.0, "sealed", REFRESH_TOKENS.1)
        .hashed_by(&[Hashed { column: "token_hash", credential: |record| member(record, "refresh_token") }]),
];

/// A string member of a record as the store seals it (JSON).
fn member(record: &[u8], name: &str) -> Option<String> {
    let record: serde_json::Value = serde_json::from_slice(record).ok()?;
    record.get(name)?.as_str().map(str::to_owned)
}

/// Rows one sweep statement removes at a time, so that a large backlog never
/// holds one long lock.
const SWEEP_BATCH: i64 = 1000;
/// The index that holds one consent record of a kind per application and person (migration 2412).
const ONE_CONSENT_PER_KIND: &str = "dev_oauth_consents_one_per_kind";

/// Where a person allowed an application what a consent holds.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, serde::Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConsentKind {
    /// On the consent screen or the device page.
    Screen,
    /// Inside its approved mini app. The scopes are the manifest's.
    MiniApp,
    /// Inside the draft of its mini app, which only its owner opens.
    MiniAppDraft,
}

impl ConsentKind {
    pub const ALL: [Self; 3] = [Self::Screen, Self::MiniApp, Self::MiniAppDraft];
    pub const MINI_APP: [Self; 2] = [Self::MiniApp, Self::MiniAppDraft];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Screen => "screen",
            Self::MiniApp => "mini_app",
            Self::MiniAppDraft => "mini_app_draft",
        }
    }

    pub(crate) fn read(kind: &str) -> Result<Self, StorageError> {
        let known = Self::ALL.into_iter().find(|known| known.as_str() == kind);
        known.ok_or_else(|| StorageError::new("consent: unknown kind"))
    }
}

#[derive(Clone)]
pub struct OAuthStore {
    db: PgPool,
    keys: Keys,
    /// Where the access behind a consent ends ([`ApiTokens::end_access`]).
    access: ApiTokens,
    kind: ConsentKind,
}

impl OAuthStore {
    /// The store as the consent screen's consents see it.
    pub fn new(db: PgPool, keys: Keys, access: ApiTokens) -> Self {
        Self { db, keys, access, kind: ConsentKind::Screen }
    }

    /// The same store for the consents of `kind` and what is issued from them.
    pub fn of(&self, kind: ConsentKind) -> Self {
        Self { kind, ..self.clone() }
    }

    pub fn kind(&self) -> ConsentKind {
        self.kind
    }

    /// The keyed hashes a credential may be stored under: the current
    /// secret's first, then the previous one's.
    fn hashes(&self, secret: &str) -> Vec<String> {
        self.keys.token_hashes(secret)
    }

    fn seal<T: Serialize>(&self, (_, label): (&str, &str), record: &T) -> Result<Vec<u8>, StorageError> {
        let json = serde_json::to_vec(record).map_err(|_| StorageError::new(format!("{label}: cannot encode")))?;
        Ok(self.keys.seal(label, &json))
    }

    fn open<T: DeserializeOwned>(&self, (_, label): (&str, &str), sealed: &[u8]) -> Result<T, StorageError> {
        let json = self
            .keys
            .open(label, sealed)
            .ok_or_else(|| StorageError::new(format!("{label}: sealed under neither secret")))?;
        serde_json::from_slice(&json).map_err(|_| StorageError::new(format!("{label}: cannot decode")))
    }

    fn open_row<T: DeserializeOwned>(
        &self,
        table: (&str, &str),
        row: Option<Vec<u8>>,
    ) -> Result<Option<T>, StorageError> {
        row.map(|sealed| self.open(table, &sealed)).transpose()
    }

    async fn begin(&self) -> Result<Transaction<'static, Postgres>, StorageError> {
        self.db.begin().await.map_err(db)
    }

    /// Removes and returns the record a credential stands for, in one statement.
    async fn take<T: DeserializeOwned>(
        &self,
        table: (&str, &str),
        key: &str,
        secret: &str,
    ) -> Result<Option<T>, StorageError> {
        let sealed: Option<Vec<u8>> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "DELETE FROM {0} WHERE {key} = ANY($1){1} RETURNING sealed",
            table.0,
            issued_stands(table.0)
        )))
        .bind(self.hashes(secret))
        .fetch_optional(&self.db)
        .await
        .map_err(db)?;
        self.open_row(table, sealed)
    }

    async fn get<T: DeserializeOwned>(
        &self,
        table: (&str, &str),
        key: &str,
        secret: &str,
    ) -> Result<Option<T>, StorageError> {
        let statement = format!("SELECT sealed FROM {} WHERE {key} = ANY($1){}", table.0, issued_stands(table.0));
        let sealed: Option<Vec<u8>> = sqlx::query_scalar(sqlx::AssertSqlSafe(statement))
            .bind(self.hashes(secret))
            .fetch_optional(&self.db)
            .await
            .map_err(db)?;
        self.open_row(table, sealed)
    }

    async fn write_token(&self, tx: &mut PgConnection, token: &IssuedToken) -> Result<(), StorageError> {
        let hashes = self.hashes(&token.access_token);
        sqlx::query("DELETE FROM dev_oauth_access_tokens WHERE token_hash = ANY($1)")
            .bind(&hashes)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
        sqlx::query(
            "INSERT INTO dev_oauth_access_tokens (token_hash, client_id, subject, family_id, expires_at_ns, granted_at_ns, sealed, consent_kind, scopes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
        )
        .bind(&hashes[0])
        .bind(token.client_id.as_str())
        .bind(token.subject.as_deref())
        .bind(token.family_id.as_deref())
        .bind(nanos(token.expires_at))
        .bind(nanos(token.grant_established_at))
        .bind(self.seal(ACCESS_TOKENS, token)?)
        .bind(self.kind.as_str())
        .bind(words(&token.scope))
        .execute(&mut *tx)
        .await
        .map_err(db)?;
        Ok(())
    }

    async fn write_refresh(&self, tx: &mut PgConnection, record: &RefreshTokenRecord) -> Result<(), StorageError> {
        let hashes = self.hashes(&record.refresh_token);
        sqlx::query("DELETE FROM dev_oauth_refresh_tokens WHERE token_hash = ANY($1)")
            .bind(&hashes)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
        sqlx::query(
            "INSERT INTO dev_oauth_refresh_tokens (token_hash, client_id, subject, family_id, expires_at_ns, granted_at_ns, sealed, consent_kind, scopes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
        )
        .bind(&hashes[0])
        .bind(record.client_id.as_str())
        .bind(record.subject.as_deref())
        .bind(&record.family_id)
        .bind(record.expires_at.map(nanos))
        .bind(nanos(record.grant_established_at))
        .bind(self.seal(REFRESH_TOKENS, record)?)
        .bind(self.kind.as_str())
        .bind(words(&record.scope))
        .execute(&mut *tx)
        .await
        .map_err(db)?;
        Ok(())
    }

    /// Writes a device grant under its current hash, replacing the row it had
    /// under any secret. A user code another grant holds fails the insert.
    async fn write_device_grant(&self, tx: &mut PgConnection, grant: &DeviceGrant) -> Result<(), StorageError> {
        let hashes = self.hashes(&grant.device_code);
        sqlx::query("DELETE FROM dev_oauth_device_grants WHERE code_hash = ANY($1)")
            .bind(&hashes)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
        let approved_subject = match &grant.state {
            DeviceGrantState::Approved { subject } => Some(subject.as_str()),
            DeviceGrantState::Pending | DeviceGrantState::Denied => None,
        };
        sqlx::query(
            "INSERT INTO dev_oauth_device_grants (code_hash, user_code_hash, client_id, approved_subject, expires_at_ns, sealed)
             VALUES ($1, $2, $3, $4, $5, $6)",
        )
        .bind(&hashes[0])
        .bind(self.keys.token_hash(&normalize_user_code(&grant.user_code)))
        .bind(grant.client_id.as_str())
        .bind(approved_subject)
        .bind(nanos(grant.expires_at))
        .bind(self.seal(DEVICE_GRANTS, grant)?)
        .execute(&mut *tx)
        .await
        .map_err(|e| match &e {
            sqlx::Error::Database(d) if d.constraint() == Some("dev_oauth_device_grants_user_code_hash_key") => {
                StorageError::new("the user code is already held by another device grant")
            }
            _ => db(e),
        })?;
        Ok(())
    }

    async fn write_code(&self, tx: &mut PgConnection, record: &AuthorizationCodeRecord) -> Result<(), StorageError> {
        let hashes = self.hashes(&record.code);
        sqlx::query("DELETE FROM dev_oauth_codes WHERE code_hash = ANY($1)")
            .bind(&hashes)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
        sqlx::query(
            "INSERT INTO dev_oauth_codes (code_hash, client_id, subject, expires_at_ns, sealed, consent_kind, scopes)
             VALUES ($1, $2, $3, $4, $5, $6, $7)",
        )
        .bind(&hashes[0])
        .bind(record.client_id.as_str())
        .bind(&record.subject)
        .bind(nanos(record.expires_at))
        .bind(self.seal(CODES, record)?)
        .bind(self.kind.as_str())
        .bind(words(&record.scope))
        .execute(&mut *tx)
        .await
        .map_err(db)?;
        Ok(())
    }
}

/// What a revocation removed: how many records, and the keyed hashes of the
/// access tokens among them (what the API token verifier caches answers by).
#[derive(Debug, Default)]
pub struct Removed {
    pub records: u64,
    pub access_tokens: Vec<String>,
    /// For a withdrawal: whether there was a consent.
    pub existed: bool,
}

impl Removed {
    fn add(&mut self, other: Removed) {
        self.records += other.records;
        self.access_tokens.extend(other.access_tokens);
    }
}

/// The tables of what is issued, in the order their rows are locked: the key
/// and the person's column of each.
const ISSUED: [(&str, &str, &str); 4] = [
    (ACCESS_TOKENS.0, "token_hash", "subject"),
    (REFRESH_TOKENS.0, "token_hash", "subject"),
    (CODES.0, "code_hash", "subject"),
    (DEVICE_GRANTS.0, "code_hash", "approved_subject"),
];

/// The condition that a record of `table` is not of a consent that has ended for many at once: what was issued inside a
/// mini app stands while its consent does. The consent screen's ends one by one, its records with it, unless the whole
/// application went; a device's approval comes before the consent, so that is asked of the token. A token goes
/// with any scope it carries ([`OAuthStore::drop_scopes`]). (Codes and device grants live for minutes: they go in the same
/// transaction.)
fn issued_stands(table: &str) -> String {
    if table == DEVICE_GRANTS.0 {
        return String::new();
    }
    let (of_client, dropped) = if table == CODES.0 {
        (String::new(), String::new())
    } else {
        (
            format!(
                " AND NOT EXISTS (
                     SELECT 1 FROM dev_oauth_revocation_barriers b
                     WHERE b.scope = 'client' AND b.client_id = {table}.client_id AND b.family_id = '' AND b.subject = ''
                       AND b.recorded_at_ns >= {table}.granted_at_ns)"
            ),
            format!(" AND NOT {}", carries_dropped(table)),
        )
    };
    format!(
        " AND ((consent_kind = 'screen'{of_client}) OR EXISTS (
             SELECT 1 FROM dev_oauth_standing_consents s
             WHERE consent_kind <> 'screen' AND s.client_id = {table}.client_id AND s.subject = {table}.subject
               AND s.kind = {table}.consent_kind)){dropped}"
    )
}

/// The condition that a token of `table` carries a scope its mini app has stopped asking for since.
fn carries_dropped(table: &str) -> String {
    format!(
        "EXISTS (
             SELECT 1 FROM dev_oauth_dropped_scopes d
             WHERE d.client_id = {table}.client_id AND d.kind = {table}.consent_kind
               AND (d.scope = ANY({table}.scopes)) IS NOT FALSE AND d.dropped_at_ns >= {table}.granted_at_ns)"
    )
}

/// Which issued records go: those that match everything that is set.
#[derive(Default, Clone, Copy)]
struct Issued<'a> {
    client_id: Option<&'a str>,
    subjects: Option<&'a [String]>,
    kinds: Option<&'a [ConsentKind]>,
    family_id: Option<&'a str>,
    /// Those that carry any of these scopes.
    carrying: Option<&'a [String]>,
    /// Only what lives for minutes: codes and device grants.
    brief: bool,
}

impl<'a> Issued<'a> {
    /// Whether `table` can hold any: a code is of no family yet, and a
    /// device grant is the consent screen's.
    fn may_be_in(&self, table: &str) -> bool {
        let screen = self.kinds.is_none_or(|kinds| kinds.contains(&ConsentKind::Screen));
        match table {
            table if table == DEVICE_GRANTS.0 => screen && self.family_id.is_none() && self.carrying.is_none(),
            table if table == CODES.0 => self.family_id.is_none(),
            _ => !self.brief,
        }
    }

    fn push_condition(&self, query: &mut QueryBuilder<Postgres>, table: &str, subject: &str) {
        let mut all = query.separated(" AND ");
        if let Some(client_id) = self.client_id {
            all.push("client_id = ").push_bind_unseparated(client_id);
        }
        if let Some(subjects) = self.subjects {
            all.push(format!("{subject} = ANY(")).push_bind_unseparated(subjects).push_unseparated(")");
        }
        if let Some(kinds) = self.kinds.filter(|_| table != DEVICE_GRANTS.0) {
            let kinds: Vec<&str> = kinds.iter().map(|kind| kind.as_str()).collect();
            all.push("consent_kind = ANY(").push_bind_unseparated(kinds).push_unseparated(")");
        }
        if let Some(family_id) = self.family_id {
            all.push("family_id = ").push_bind_unseparated(family_id);
        }
        if let Some(scopes) = self.carrying {
            all.push("(scopes && ").push_bind_unseparated(scopes).push_unseparated(") IS NOT FALSE");
        }
    }
}

/// Removes what `which` names on `tx`. The rows are locked in one order
/// first, so that two removals that meet in some of them wait for one another
/// instead of closing a cycle.
async fn remove_issued(tx: &mut PgConnection, which: Issued<'_>) -> Result<Removed, StorageError> {
    let mut removed = Removed::default();
    for (table, key, subject) in ISSUED {
        if !which.may_be_in(table) {
            continue;
        }
        let mut lock = QueryBuilder::new(format!("SELECT count(*) FROM (SELECT 1 FROM {table} WHERE "));
        which.push_condition(&mut lock, table, subject);
        lock.push(format!(" ORDER BY {key} FOR UPDATE) AS held"));
        lock.build().execute(&mut *tx).await.map_err(db)?;
        let mut delete = QueryBuilder::new(format!("DELETE FROM {table} WHERE "));
        which.push_condition(&mut delete, table, subject);
        delete.push(format!(" RETURNING {key}"));
        let keys: Vec<String> = delete.build_query_scalar().fetch_all(&mut *tx).await.map_err(db)?;
        removed.records += keys.len() as u64;
        if table == ACCESS_TOKENS.0 {
            removed.access_tokens = keys;
        }
    }
    Ok(removed)
}

/// Ends what was issued from the consents of `kinds` that `subjects` gave
/// `client_id`: a barrier each, so that nothing made before
/// `window.recorded_at` mints anything more, and the records. The caller
/// holds the locks that stand for those consents and has removed them.
async fn end_issued(
    tx: &mut PgConnection,
    client_id: &str,
    subjects: &[String],
    kinds: &[ConsentKind],
    window: RevocationWindow,
) -> Result<Removed, StorageError> {
    let names: Vec<&str> = kinds.iter().map(|kind| kind.as_str()).collect();
    sqlx::query(
        "INSERT INTO dev_oauth_revocation_barriers
             (scope, client_id, family_id, subject, consent_kind, recorded_at_ns, expires_at_ns)
         SELECT DISTINCT 'consent', $1, '', subject, kind, $4::bigint, $5::bigint
         FROM unnest($2::text[]) AS subject CROSS JOIN unnest($3::text[]) AS kind ORDER BY subject, kind
         ON CONFLICT (scope, client_id, family_id, subject, consent_kind) DO UPDATE SET
             recorded_at_ns = GREATEST(dev_oauth_revocation_barriers.recorded_at_ns, EXCLUDED.recorded_at_ns),
             expires_at_ns = GREATEST(dev_oauth_revocation_barriers.expires_at_ns, EXCLUDED.expires_at_ns)",
    )
    .bind(client_id)
    .bind(subjects)
    .bind(names)
    .bind(nanos(window.recorded_at))
    .bind(nanos(window.until))
    .execute(&mut *tx)
    .await
    .map_err(db)?;
    let which =
        Issued { client_id: Some(client_id), subjects: Some(subjects), kinds: Some(kinds), ..Issued::default() };
    remove_issued(tx, which).await
}

/// Ends a family on `tx`, which holds its lock.
async fn end_family(tx: &mut PgConnection, family_id: &str, window: RevocationWindow) -> Result<Removed, StorageError> {
    record_barrier(tx, "family", "", family_id, window).await?;
    remove_issued(tx, Issued { family_id: Some(family_id), ..Issued::default() }).await
}

/// The names of `kinds` as their column holds them.
fn kind_names(kinds: &[ConsentKind]) -> Vec<&'static str> {
    kinds.iter().map(|kind| kind.as_str()).collect()
}

/// A scope set as its column holds it.
fn words(scope: &ScopeSet) -> Vec<String> {
    scope.iter().map(|scope| scope.as_str().to_owned()).collect()
}

impl OAuthStore {
    /// [`ApiTokens::end_access`] for consents (`listed_id`) that `tx` holds
    /// locked. Whatever takes consents away, or a part of what they give,
    /// passes here.
    async fn end_access(
        &self,
        tx: &mut PgConnection,
        ids: &[Uuid],
        left: Left<'_>,
        by: Option<Uuid>,
    ) -> Result<(), StorageError> {
        let end = AccessEnd { ids, left, by };
        self.access.end_access(tx, &end).await.map_err(|e| StorageError::new(format!("the end of an access: {e}")))
    }

    /// Removes the consents `condition` (over `$1`) names on `tx`, locked in
    /// the order every removal locks them.
    async fn remove_consents(
        &self,
        tx: &mut PgConnection,
        condition: &str,
        of: &str,
        by: Option<Uuid>,
    ) -> Result<(), StorageError> {
        let lock = format!("SELECT listed_id FROM dev_oauth_consents WHERE {condition} ORDER BY consent_id FOR UPDATE");
        let ids: Vec<Uuid> =
            sqlx::query_scalar(sqlx::AssertSqlSafe(lock)).bind(of).fetch_all(&mut *tx).await.map_err(db)?;
        self.delete_consents(tx, &ids, by).await
    }

    /// Removes consents that `tx` holds locked, and with them what was handed
    /// out to them.
    async fn delete_consents(&self, tx: &mut PgConnection, ids: &[Uuid], by: Option<Uuid>) -> Result<(), StorageError> {
        self.end_access(tx, ids, Left::Nothing, by).await?;
        sqlx::query("DELETE FROM dev_oauth_consents WHERE listed_id = ANY($1)")
            .bind(ids)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
        Ok(())
    }

    /// Ends what the consents that `tokens` (over `$1`) came from were given
    /// besides them, on `tx`, before those tokens go: the consent is locked
    /// before them, as in every removal. Whoever hands something out holds both
    /// (`ApiTokens::hold`): it is there to be ended here, or finds its token gone.
    async fn end_what_replayed_tokens_got(
        &self,
        tx: &mut PgConnection,
        tokens: &str,
        of: &[String],
    ) -> Result<(), StorageError> {
        let consents: Vec<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT listed_id FROM dev_oauth_consents WHERE (client_id, subject, kind) IN ({tokens})
             ORDER BY consent_id FOR UPDATE"
        )))
        .bind(of)
        .fetch_all(&mut *tx)
        .await
        .map_err(db)?;
        self.end_access(tx, &consents, Left::Nothing, None).await
    }

    /// Ends what every consent was given besides its tokens, a few hundred at
    /// a time; the consents stay (`tokuly sessions revoke-all`). Run once the
    /// tokens are gone: an old one still being used then has what it got here
    /// to be ended, or gets nothing.
    pub async fn end_what_consents_got(&self) -> Result<(), StorageError> {
        let mut after = Uuid::nil();
        loop {
            let mut tx = self.begin().await?;
            let ids: Vec<Uuid> = sqlx::query_scalar(
                "SELECT listed_id FROM dev_oauth_consents WHERE listed_id > $1 ORDER BY listed_id LIMIT 500",
            )
            .bind(after)
            .fetch_all(&mut *tx)
            .await
            .map_err(db)?;
            let Some(last) = ids.last().copied() else { return Ok(()) };
            // In the order every removal locks them.
            sqlx::query("SELECT 1 FROM dev_oauth_consents WHERE listed_id = ANY($1) ORDER BY consent_id FOR UPDATE")
                .bind(&ids)
                .execute(&mut *tx)
                .await
                .map_err(db)?;
            self.end_access(&mut tx, &ids, Left::Nothing, None).await?;
            tx.commit().await.map_err(db)?;
            after = last;
        }
    }

    /// [`Storage::revoke_token_family`], telling which access tokens went.
    pub async fn revoke_family(&self, family_id: &str, window: RevocationWindow) -> Result<Removed, StorageError> {
        reject_empty("family_id", family_id)?;
        let mut tx = self.begin().await?;
        lock_exclusive(&mut tx, &scope_key("family", family_id, "")).await?;
        let removed = end_family(&mut tx, family_id, window).await?;
        tx.commit().await.map_err(db)?;
        Ok(removed)
    }

    /// [`Self::revoke_family`] of a family whose token somebody else holds
    /// too. That party may have read a stream key or set up webhooks with it,
    /// so what the consent was given ends with the family; the consent stays,
    /// as the person did not take it back. A family that is gone already names no consent: what was
    /// set up since is not its doing.
    pub async fn revoke_replayed_family(
        &self,
        family_id: &str,
        window: RevocationWindow,
    ) -> Result<Removed, StorageError> {
        reject_empty("family_id", family_id)?;
        let mut tx = self.begin().await?;
        lock_exclusive(&mut tx, &scope_key("family", family_id, "")).await?;
        let of_family = "SELECT client_id, subject, consent_kind FROM dev_oauth_access_tokens WHERE family_id = ANY($1)
             UNION SELECT client_id, subject, consent_kind FROM dev_oauth_refresh_tokens WHERE family_id = ANY($1)";
        self.end_what_replayed_tokens_got(&mut tx, of_family, &[family_id.to_owned()]).await?;
        let removed = end_family(&mut tx, family_id, window).await?;
        tx.commit().await.map_err(db)?;
        Ok(removed)
    }

    /// [`Self::revoke_replayed_family`] for a token of no family (the page of
    /// a public mini app gets no refresh token): its code came a second time.
    /// One of a family only goes: its family is what a replay ends.
    pub async fn end_replayed_token(&self, access_token: &str) -> Result<(), StorageError> {
        let hashes = self.hashes(access_token);
        let mut tx = self.begin().await?;
        let of_token = "SELECT client_id, subject, consent_kind FROM dev_oauth_access_tokens
             WHERE token_hash = ANY($1) AND family_id IS NULL";
        self.end_what_replayed_tokens_got(&mut tx, of_token, &hashes).await?;
        sqlx::query("DELETE FROM dev_oauth_access_tokens WHERE token_hash = ANY($1)")
            .bind(&hashes)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
        tx.commit().await.map_err(db)
    }

    /// Ends the client, on the caller's transaction, with every consent it was
    /// given and everything issued to it, however many people that is: one
    /// barrier, and from its commit on nothing of it stands. Its codes and
    /// device grants go here (they live for minutes), the rest is
    /// [`Self::clear_ended`]'s to take away. Whether its registration was
    /// there. A client provisioned again under the same ID asks again.
    pub async fn end_client(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        window: RevocationWindow,
    ) -> Result<bool, StorageError> {
        reject_empty("client_id", client_id)?;
        lock_exclusive(tx, &scope_key("client", client_id, "")).await?;
        // Given before this, by whatever clock ([`Self::end_for_everyone`]).
        let last: Option<i64> = sqlx::query_scalar(
            "SELECT max(l.granted_at_ns) FROM unnest($2::text[]) AS kind CROSS JOIN LATERAL (
                 SELECT max(granted_at_ns) AS granted_at_ns FROM dev_oauth_consents WHERE client_id = $1 AND kind = kind.kind) l",
        )
        .bind(client_id)
        .bind(kind_names(&ConsentKind::ALL))
        .fetch_one(&mut *tx)
        .await
        .map_err(db)?;
        let recorded_at = window.recorded_at.max(at_nanos(last.unwrap_or_default()));
        // Recorded whether or not the client is still there: an issuance in
        // flight holds a `Client` it read before either deletion.
        record_barrier(tx, "client", client_id, "", RevocationWindow { recorded_at, ..window }).await?;
        remove_issued(tx, Issued { client_id: Some(client_id), brief: true, ..Issued::default() }).await?;
        let deleted = sqlx::query("DELETE FROM dev_oauth_clients WHERE client_id = $1")
            .bind(client_id)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
        Ok(deleted.rows_affected() > 0)
    }

    /// [`Storage::revoke_consent`]: the consent record goes, with the
    /// consent-scope barrier, so that a grant made before `window.recorded_at`
    /// mints nothing more, and every token, code and approved device grant
    /// issued from it (RFC 7009 section 2.1 for a whole consent). `existed`:
    /// whether there was a record (a second withdrawal finds none and records
    /// nothing).
    pub async fn withdraw(&self, consent_id: &str, window: RevocationWindow) -> Result<Removed, StorageError> {
        // Whose it is never changes, so it can be read before the locks that need it.
        let whose: Option<(String, String, String)> =
            sqlx::query_as("SELECT client_id, subject, kind FROM dev_oauth_standing_consents WHERE consent_id = $1")
                .bind(consent_id)
                .fetch_optional(&self.db)
                .await
                .map_err(db)?;
        let Some((client_id, subject, kind)) = whose else { return Ok(Removed::default()) };
        self.withdraw_kinds(&client_id, &subject, &[ConsentKind::read(&kind)?], window, None).await
    }

    /// Every consent a person gave an application, whatever the kind, as
    /// [`Self::withdraw`] ends one. `by`: who ends them ([`AccessEnd::by`]).
    pub async fn withdraw_all(
        &self,
        client_id: &str,
        subject: &str,
        window: RevocationWindow,
        by: Option<Uuid>,
    ) -> Result<Removed, StorageError> {
        self.withdraw_kinds(client_id, subject, &ConsentKind::ALL, window, by).await
    }

    async fn withdraw_kinds(
        &self,
        client_id: &str,
        subject: &str,
        kinds: &[ConsentKind],
        window: RevocationWindow,
        by: Option<Uuid>,
    ) -> Result<Removed, StorageError> {
        // Refused before anything goes: the barriers name them.
        reject_empty("client_id", client_id)?;
        reject_empty("subject", subject)?;
        let mut tx = self.begin().await?;
        lock_consents(&mut tx, client_id, subject, kinds).await?;
        let names: Vec<&str> = kinds.iter().map(|kind| kind.as_str()).collect();
        let held: Vec<Uuid> = sqlx::query_scalar(
            "SELECT listed_id FROM dev_oauth_standing_consents WHERE client_id = $1 AND subject = $2 AND kind = ANY($3)
             ORDER BY consent_id FOR UPDATE",
        )
        .bind(client_id)
        .bind(subject)
        .bind(names)
        .fetch_all(&mut *tx)
        .await
        .map_err(db)?;
        if held.is_empty() {
            return Ok(Removed::default());
        }
        self.delete_consents(&mut tx, &held, by).await?;
        let mut removed = end_issued(&mut tx, client_id, &[subject.to_owned()], kinds, window).await?;
        removed.existed = true;
        tx.commit().await.map_err(db)?;
        Ok(removed)
    }

    /// Ends the consents of this kind that anybody gave `client_id`, on the
    /// caller's transaction, with everything issued from them, however many
    /// people that is: one barrier, and from its commit on nothing of them
    /// stands. What the same people allowed on the consent screen stays, and
    /// so do its tokens. The rows are [`Self::clear_ended`]'s to take away.
    /// `false`, and nothing written, when there is none it would end.
    ///
    /// The client's lock taken exclusive stands for the locks of all its
    /// consents: every guarded write takes it shared first. So the last
    /// consent there is was given before this, by whatever clock.
    pub async fn end_for_everyone(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        window: RevocationWindow,
    ) -> Result<bool, StorageError> {
        reject_empty("client_id", client_id)?;
        self.end_by_one_row(tx, "everyone", client_id, "", window).await
    }

    /// The mini app of `client_id` is for adults only from now on: ends, as
    /// [`Self::end_for_everyone`] does, the consents of this kind of everybody
    /// who is no adult today, `but` (the owner) aside. Who that is, is asked of
    /// each consent when it is read, by the day of the barrier: whoever turns 18
    /// later is asked again. It holds also once the mini app is open to everybody again.
    pub async fn end_for_minors(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        but: &str,
        window: RevocationWindow,
    ) -> Result<bool, StorageError> {
        self.end_by_one_row(tx, "minors", client_id, but, window).await
    }

    async fn end_by_one_row(
        &self,
        tx: &mut PgConnection,
        scope: &str,
        client_id: &str,
        spared: &str,
        window: RevocationWindow,
    ) -> Result<bool, StorageError> {
        reject_empty("client_id", client_id)?;
        lock_exclusive(tx, &scope_key("client", client_id, "")).await?;
        let ended = sqlx::query(
            "INSERT INTO dev_oauth_revocation_barriers AS b
                 (scope, client_id, family_id, subject, consent_kind, recorded_at_ns, expires_at_ns, spared)
             SELECT $6, $1, '', '', $2, GREATEST($3, last.granted_at_ns), $4, $7
             FROM (SELECT max(granted_at_ns) AS granted_at_ns FROM dev_oauth_consents WHERE client_id = $1 AND kind = $2) last
             WHERE last.granted_at_ns > $5
             ON CONFLICT (scope, client_id, family_id, subject, consent_kind) DO UPDATE SET
                 recorded_at_ns = GREATEST(b.recorded_at_ns, EXCLUDED.recorded_at_ns),
                 expires_at_ns = GREATEST(b.expires_at_ns, EXCLUDED.expires_at_ns),
                 spared = EXCLUDED.spared, cleared_to_ns = -1",
        )
        .bind(client_id)
        .bind(self.kind.as_str())
        .bind(nanos(window.recorded_at))
        .bind(nanos(window.until))
        .bind(ended_until(tx, client_id, self.kind, &["everyone"]).await?)
        .bind(scope)
        .bind(spared)
        .execute(&mut *tx)
        .await
        .map_err(db)?;
        Ok(ended.rows_affected() > 0)
    }

    /// Takes away a page of what has ended for many at once of `client_id`: up
    /// to `limit` consents, with what was issued from them and handed out to
    /// them, or issued records that are of no consent. Whether there was any:
    /// `false` when nothing is left.
    pub async fn clear_ended(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        limit: i64,
        by: Option<Uuid>,
    ) -> Result<bool, StorageError> {
        // First, as whoever ends something takes it before any row: neither holds what the other waits for.
        lock_shared(tx, &[scope_key("client", client_id, "")]).await?;
        let page: Vec<Uuid> = sqlx::query_scalar(
            "SELECT c.listed_id FROM dev_oauth_revocation_barriers b CROSS JOIN unnest($3::text[]) AS kind
             CROSS JOIN LATERAL (SELECT listed_id FROM dev_oauth_consents
                                 WHERE client_id = b.client_id AND kind = kind.kind AND granted_at_ns <= b.recorded_at_ns
                                 ORDER BY granted_at_ns LIMIT $2) c
             WHERE b.scope IN ('client', 'everyone') AND b.client_id = $1 AND b.family_id = '' AND b.subject = ''
               AND b.consent_kind IN ('', kind.kind) LIMIT $2",
        )
        .bind(client_id)
        .bind(limit)
        .bind(kind_names(&ConsentKind::ALL))
        .fetch_all(&mut *tx)
        .await
        .map_err(db)?;
        if !page.is_empty() {
            self.take_away(tx, client_id, &page, by).await?;
            return Ok(true);
        }
        if self.clear_minors(tx, client_id, limit, by).await? || self.clear_dropped(tx, client_id, limit, by).await? {
            return Ok(true);
        }
        let client_ended: Option<i64> = sqlx::query_scalar(
            "SELECT recorded_at_ns FROM dev_oauth_revocation_barriers
             WHERE scope = 'client' AND client_id = $1 AND family_id = '' AND subject = ''",
        )
        .bind(client_id)
        .fetch_optional(&mut *tx)
        .await
        .map_err(db)?;
        let Some(client_ended) = client_ended else { return Ok(false) };
        for table in [ACCESS_TOKENS.0, REFRESH_TOKENS.0] {
            // (In the order of the index that finds them: by their keys it would read everybody's.)
            let of_no_consent: Vec<String> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
                "SELECT token_hash FROM {table} WHERE client_id = $1 AND granted_at_ns <= $2
                 ORDER BY client_id, subject LIMIT $3"
            )))
            .bind(client_id)
            .bind(client_ended)
            .bind(limit)
            .fetch_all(&mut *tx)
            .await
            .map_err(db)?;
            if of_no_consent.is_empty() {
                continue;
            }
            for statement in [
                format!("SELECT 1 FROM {table} WHERE token_hash = ANY($1) ORDER BY token_hash FOR UPDATE"),
                format!("DELETE FROM {table} WHERE token_hash = ANY($1)"),
            ] {
                let statement = sqlx::query(sqlx::AssertSqlSafe(statement)).bind(&of_no_consent);
                statement.execute(&mut *tx).await.map_err(db)?;
            }
            return Ok(true);
        }
        Ok(false)
    }

    /// [`Self::clear_ended`] for those who were no adults when a mini app
    /// became one for adults only. The others' consents stay among theirs, so
    /// the barrier says how far this has looked. At the end the barrier goes:
    /// with the consents gone it refuses nothing more, and nobody's consent is
    /// to end by a birthdate that is corrected later.
    async fn clear_minors(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        limit: i64,
        by: Option<Uuid>,
    ) -> Result<bool, StorageError> {
        let barrier: Option<(String, i64, i64)> = sqlx::query_as(
            "SELECT consent_kind, cleared_to_ns, recorded_at_ns FROM dev_oauth_revocation_barriers
             WHERE scope = 'minors' AND client_id = $1 AND family_id = '' AND subject = '' ORDER BY consent_kind LIMIT 1 FOR UPDATE",
        )
        .bind(client_id)
        .fetch_optional(&mut *tx)
        .await
        .map_err(db)?;
        let Some((kind, from, recorded_at)) = barrier else { return Ok(false) };
        let to = page_end(tx, client_id, &kind, (from, recorded_at), limit).await?;
        let Some(to) = to else {
            sqlx::query(
                "DELETE FROM dev_oauth_revocation_barriers
                 WHERE scope = 'minors' AND client_id = $1 AND family_id = '' AND subject = '' AND consent_kind = $2",
            )
            .bind(client_id)
            .bind(&kind)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
            return Ok(true);
        };
        let ended: Vec<Uuid> = sqlx::query_scalar(
            "SELECT c.listed_id FROM dev_oauth_consents c
             WHERE c.client_id = $1 AND c.kind = $2 AND c.granted_at_ns > $3 AND c.granted_at_ns <= $4
               AND NOT EXISTS (SELECT 1 FROM dev_oauth_standing_consents s WHERE s.consent_id = c.consent_id)",
        )
        .bind(client_id)
        .bind(&kind)
        .bind(from)
        .bind(to)
        .fetch_all(&mut *tx)
        .await
        .map_err(db)?;
        self.take_away(tx, client_id, &ended, by).await?;
        sqlx::query(
            "UPDATE dev_oauth_revocation_barriers SET cleared_to_ns = $3
             WHERE scope = 'minors' AND client_id = $1 AND family_id = '' AND subject = '' AND consent_kind = $2",
        )
        .bind(client_id)
        .bind(&kind)
        .bind(to)
        .execute(&mut *tx)
        .await
        .map_err(db)?;
        Ok(true)
    }

    /// [`Self::clear_ended`] for the scopes a mini app no longer asks for:
    /// takes them out of the consents as they are read already, with what those
    /// were given by them, and takes away the tokens that carry one. A consent
    /// left with nothing goes.
    async fn clear_dropped(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        limit: i64,
        by: Option<Uuid>,
    ) -> Result<bool, StorageError> {
        let dropped: Option<(String, i64, i64)> = sqlx::query_as(
            "SELECT kind, min(cleared_to_ns), max(dropped_at_ns) FROM dev_oauth_dropped_scopes
             WHERE client_id = $1 GROUP BY kind ORDER BY kind LIMIT 1",
        )
        .bind(client_id)
        .fetch_optional(&mut *tx)
        .await
        .map_err(db)?;
        let Some((kind, from, until)) = dropped else { return Ok(false) };
        let Some(to) = page_end(tx, client_id, &kind, (from, until), limit).await? else {
            sqlx::query("DELETE FROM dev_oauth_dropped_scopes WHERE client_id = $1 AND kind = $2")
                .bind(client_id)
                .bind(&kind)
                .execute(&mut *tx)
                .await
                .map_err(db)?;
            return Ok(true);
        };
        let page: Vec<(Uuid, String)> = sqlx::query_as(
            "SELECT listed_id, subject FROM dev_oauth_consents
             WHERE client_id = $1 AND kind = $2 AND granted_at_ns > $3 AND granted_at_ns <= $4 ORDER BY consent_id FOR UPDATE",
        )
        .bind(client_id)
        .bind(&kind)
        .bind(from)
        .bind(to)
        .fetch_all(&mut *tx)
        .await
        .map_err(db)?;
        let (ids, subjects): (Vec<Uuid>, Vec<String>) = page.into_iter().unzip();
        let narrowed: Vec<(Uuid, String)> = sqlx::query_as(
            "UPDATE dev_oauth_consents c SET record = jsonb_set(c.record, '{scope}', to_jsonb(l.scope))
             FROM (SELECT listed_id, dev_scopes_left(client_id, kind, GREATEST(granted_at_ns, scopes_at_ns), record->>'scope') AS scope
                   FROM dev_oauth_consents WHERE listed_id = ANY($1)) l
             WHERE c.listed_id = l.listed_id AND c.record->>'scope' <> l.scope RETURNING c.listed_id, l.scope",
        )
        .bind(&ids)
        .fetch_all(&mut *tx)
        .await
        .map_err(db)?;
        let mut left: BTreeMap<String, Vec<Uuid>> = BTreeMap::new();
        for (id, scope) in narrowed {
            left.entry(scope).or_default().push(id);
        }
        for (scope, ids) in left {
            if scope.is_empty() {
                self.take_away(tx, client_id, &ids, by).await?;
            } else {
                self.end_access(tx, &ids, Left::Scopes(&Scopes::new(scope.split(' '))), by).await?;
            }
        }
        for table in [ACCESS_TOKENS.0, REFRESH_TOKENS.0] {
            let of_page =
                format!("client_id = $1 AND consent_kind = $2 AND subject = ANY($3) AND {}", carries_dropped(table));
            for statement in [
                format!("SELECT 1 FROM {table} WHERE {of_page} ORDER BY token_hash FOR UPDATE"),
                format!("DELETE FROM {table} WHERE {of_page}"),
            ] {
                let statement = sqlx::query(sqlx::AssertSqlSafe(statement)).bind(client_id).bind(&kind).bind(&subjects);
                statement.execute(&mut *tx).await.map_err(db)?;
            }
        }
        sqlx::query(
            "UPDATE dev_oauth_dropped_scopes SET cleared_to_ns = GREATEST(cleared_to_ns, $3) WHERE client_id = $1 AND kind = $2",
        )
        .bind(client_id)
        .bind(&kind)
        .bind(to)
        .execute(&mut *tx)
        .await
        .map_err(db)?;
        Ok(true)
    }

    /// Removes the consents `ids` of `client_id` that have ended, with what was
    /// issued from them and handed out to them. Nobody is waited for but
    /// whoever holds one of the rows: the barrier refuses every write they
    /// could bring.
    async fn take_away(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        ids: &[Uuid],
        by: Option<Uuid>,
    ) -> Result<(), StorageError> {
        // In the order every removal locks them. One that is gone by now was given anew.
        let held: Vec<(Uuid, String, String)> = sqlx::query_as(
            "SELECT listed_id, subject, kind FROM dev_oauth_consents WHERE listed_id = ANY($1) ORDER BY consent_id FOR UPDATE",
        )
        .bind(ids)
        .fetch_all(&mut *tx)
        .await
        .map_err(db)?;
        let ids: Vec<Uuid> = held.iter().map(|(id, ..)| *id).collect();
        self.delete_consents(tx, &ids, by).await?;
        for kind in ConsentKind::ALL {
            let of_kind = held.iter().filter(|(.., held)| held == kind.as_str());
            let subjects: Vec<String> = of_kind.map(|(_, subject, _)| subject.clone()).collect();
            if !subjects.is_empty() {
                let kinds = [kind];
                let which = Issued {
                    client_id: Some(client_id),
                    subjects: Some(&subjects),
                    kinds: Some(&kinds),
                    ..Issued::default()
                };
                remove_issued(tx, which).await?;
            }
        }
        Ok(())
    }

    /// Those of `app_ids` whose mini apps' consents have ended for everybody,
    /// and until when in nanoseconds since the epoch, by kind.
    pub async fn ended_mini_apps(
        &self,
        app_ids: &[Uuid],
    ) -> Result<HashMap<Uuid, HashMap<ConsentKind, i64>>, StorageError> {
        let client_ids: Vec<String> = app_ids.iter().map(Uuid::to_string).collect();
        let rows: Vec<(Uuid, String, i64)> = sqlx::query_as(
            "SELECT client_id::uuid, consent_kind, recorded_at_ns FROM dev_oauth_revocation_barriers
             WHERE scope = 'everyone' AND client_id = ANY($1) AND family_id = '' AND subject = ''",
        )
        .bind(client_ids)
        .fetch_all(&self.db)
        .await
        .map_err(db)?;
        let mut ended: HashMap<Uuid, HashMap<ConsentKind, i64>> = HashMap::new();
        for (app_id, kind, until) in rows {
            ended.entry(app_id).or_default().insert(ConsentKind::read(&kind)?, until);
        }
        Ok(ended)
    }

    /// The mini app of `client_id` no longer asks for `dropped` (each as a
    /// consent and as a token names it): on the caller's transaction, one row
    /// a scope, however many people allowed it. From its commit on the scope
    /// is out of every consent of this kind (writing leaves reading, unless
    /// that is dropped too), one left with nothing stands no more, and nothing
    /// issued with it stands. Asked for again, it is allowed anew. The codes go
    /// here (they live for minutes); [`Self::clear_ended`] writes it into the
    /// consents. `false`, and nothing written, when there is no consent.
    pub async fn drop_scopes(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        dropped: &[String],
        window: RevocationWindow,
    ) -> Result<bool, StorageError> {
        reject_empty("client_id", client_id)?;
        lock_exclusive(tx, &scope_key("client", client_id, "")).await?;
        let written = sqlx::query(
            "INSERT INTO dev_oauth_dropped_scopes AS d (client_id, kind, scope, dropped_at_ns)
             SELECT $1, $2, scope, GREATEST($4, last.granted_at_ns, last.dropped_at_ns + 2)
             FROM unnest($3::text[]) AS scope CROSS JOIN (
                 SELECT (SELECT max(granted_at_ns) FROM dev_oauth_consents WHERE client_id = $1 AND kind = $2) AS granted_at_ns,
                        (SELECT max(dropped_at_ns) FROM dev_oauth_dropped_scopes WHERE client_id = $1 AND kind = $2) AS dropped_at_ns) last
             WHERE last.granted_at_ns IS NOT NULL
             ON CONFLICT (client_id, kind, scope) DO UPDATE SET dropped_at_ns = EXCLUDED.dropped_at_ns, cleared_to_ns = -1",
        )
        .bind(client_id)
        .bind(self.kind.as_str())
        .bind(dropped)
        .bind(nanos(window.recorded_at))
        .execute(&mut *tx)
        .await
        .map_err(db)?;
        let codes = Issued {
            client_id: Some(client_id),
            kinds: Some(&[self.kind]),
            carrying: Some(dropped),
            brief: true,
            ..Issued::default()
        };
        remove_issued(tx, codes).await?;
        Ok(written.rows_affected() > 0)
    }

    /// Records, on the caller's transaction, that `subject` allows the mini
    /// app of `client_id` (this view's copy of it) `scopes`, served from
    /// `origin`: the consent of this kind, widened when there is one. One
    /// given for another origin was for another party: it ends. So does what
    /// is left of one that ended with many others: this one is new, and later.
    pub async fn allow_mini_app(
        &self,
        tx: &mut PgConnection,
        client_id: &ClientId,
        subject: &str,
        origin: &str,
        scopes: &ScopeSet,
        window: RevocationWindow,
    ) -> Result<(), StorageError> {
        let client = client_id.as_str();
        lock_consents(tx, client, subject, &[self.kind]).await?;
        let held: Option<(Uuid, String, Option<serde_json::Value>, bool)> = sqlx::query_as(
            "SELECT listed_id, for_origin, s.record, s.record IS DISTINCT FROM c.record
             FROM dev_oauth_consents c
             LEFT JOIN LATERAL (SELECT record FROM dev_oauth_standing_consents s WHERE s.consent_id = c.consent_id) s ON true
             WHERE client_id = $1 AND subject = $2 AND kind = $3 FOR UPDATE OF c",
        )
        .bind(client)
        .bind(subject)
        .bind(self.kind.as_str())
        .fetch_optional(&mut *tx)
        .await
        .map_err(db)?;
        let ended_until = ended_until(tx, client, self.kind, &["everyone", "minors"]).await?;
        let mut record = None;
        if let Some((id, held_for, standing, narrowed)) = held {
            let standing = standing.filter(|_| held_for == origin).map(decode_consent).transpose()?;
            if let Some(standing) = standing {
                if narrowed {
                    // What it was given by a scope that was dropped ends before that can be allowed again.
                    let left = Scopes::new(words(&standing.scope));
                    self.end_access(tx, &[id], Left::Scopes(&left), None).await?;
                }
                record = Some(standing);
            } else {
                self.delete_consents(tx, &[id], None).await?;
                end_issued(tx, client, &[subject.to_owned()], &[self.kind], window).await?;
            }
        }
        let mut record = record.unwrap_or_else(|| ConsentRecord {
            consent_id: hex::encode(rand::random::<[u8; 16]>()).into(),
            client_id: client_id.clone(),
            subject: subject.into(),
            scope: ScopeSet::empty(),
            resource: Vec::new(),
            granted_at: window.recorded_at.max(at_nanos(ended_until.saturating_add(1))),
            authentication: None,
        });
        record.extend(scopes, &[]);
        if !self.write_consent(tx, &record, Some(origin)).await? {
            return Err(StorageError::new("consent: the person holds another record"));
        }
        // What was dropped until now is out of it, and what is allowed now is from after that.
        sqlx::query(
            "UPDATE dev_oauth_consents c SET scopes_at_ns = d.last + 1
             FROM (SELECT max(dropped_at_ns) AS last FROM dev_oauth_dropped_scopes WHERE client_id = $2 AND kind = $3) d
             WHERE c.consent_id = $1 AND d.last IS NOT NULL",
        )
        .bind(record.consent_id.as_ref())
        .bind(client)
        .bind(self.kind.as_str())
        .execute(&mut *tx)
        .await
        .map_err(db)?;
        Ok(())
    }

    /// Writes a consent record of this kind under its ID, keeping Tokuly's
    /// columns of a record that is widened. `false` when the pair holds
    /// another record of the kind (`dev_oauth_consents_one_per_kind`): nothing
    /// is written, and `tx` is done for.
    async fn write_consent(
        &self,
        tx: &mut PgConnection,
        record: &ConsentRecord,
        for_origin: Option<&str>,
    ) -> Result<bool, StorageError> {
        let json = serde_json::to_value(record).map_err(|_| StorageError::new("consent: cannot encode"))?;
        let written = sqlx::query(
            "INSERT INTO dev_oauth_consents (consent_id, client_id, subject, granted_at_ns, record, kind, for_origin)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (consent_id) DO UPDATE SET
                 client_id = EXCLUDED.client_id, subject = EXCLUDED.subject,
                 granted_at_ns = EXCLUDED.granted_at_ns, record = EXCLUDED.record",
        )
        .bind(record.consent_id.as_ref())
        .bind(record.client_id.as_str())
        .bind(record.subject.as_ref())
        .bind(nanos(record.granted_at))
        .bind(json)
        .bind(self.kind.as_str())
        .bind(for_origin)
        .execute(&mut *tx)
        .await;
        match written {
            Ok(_) => Ok(true),
            Err(sqlx::Error::Database(e)) if e.constraint() == Some(ONE_CONSENT_PER_KIND) => Ok(false),
            Err(e) => Err(db(e)),
        }
    }

    /// The consent of this kind of a pair.
    async fn live_consent(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        subject: &str,
        lock: bool,
    ) -> Result<Option<ConsentRecord>, StorageError> {
        let statement = format!(
            "SELECT record FROM dev_oauth_standing_consents WHERE client_id = $1 AND subject = $2 AND kind = $3{}",
            if lock { " FOR UPDATE" } else { "" }
        );
        let record: Option<serde_json::Value> = sqlx::query_scalar(sqlx::AssertSqlSafe(statement))
            .bind(client_id)
            .bind(subject)
            .bind(self.kind.as_str())
            .fetch_optional(&mut *tx)
            .await
            .map_err(db)?;
        record.map(decode_consent).transpose()
    }

    /// Erases what is held for a deleted account. No barrier: whatever a
    /// write in flight brings back acts for an account that is gone, which
    /// the API token verifier refuses.
    pub async fn remove_subject(&self, subject: &str) -> Result<Removed, StorageError> {
        reject_empty("subject", subject)?;
        let mut tx = self.begin().await?;
        self.remove_consents(&mut tx, "subject = $1", subject, Uuid::parse_str(subject).ok()).await?;
        let subjects = [subject.to_owned()];
        let removed = remove_issued(&mut tx, Issued { subjects: Some(&subjects), ..Issued::default() }).await?;
        tx.commit().await.map_err(db)?;
        Ok(removed)
    }

    /// Revokes every refresh family with a token granted at or before
    /// `granted_before` (`tokuly sessions revoke-all`), a few hundred
    /// families at a time, and the access tokens of no family.
    pub async fn revoke_granted_before(
        &self,
        granted_before: SystemTime,
        window: RevocationWindow,
    ) -> Result<Removed, StorageError> {
        let mut removed = Removed::default();
        loop {
            let families: Vec<String> = sqlx::query_scalar(
                "SELECT DISTINCT family_id FROM (
                     SELECT family_id FROM dev_oauth_refresh_tokens WHERE granted_at_ns <= $1
                     UNION SELECT family_id FROM dev_oauth_access_tokens WHERE family_id IS NOT NULL AND granted_at_ns <= $1
                 ) f LIMIT 500",
            )
            .bind(nanos(granted_before))
            .fetch_all(&self.db)
            .await
            .map_err(db)?;
            if families.is_empty() {
                break;
            }
            for family in families {
                removed.add(self.revoke_family(&family, window).await?);
            }
        }
        loop {
            let access_tokens: Vec<String> = sqlx::query_scalar(
                "DELETE FROM dev_oauth_access_tokens WHERE token_hash IN (
                     SELECT token_hash FROM dev_oauth_access_tokens WHERE family_id IS NULL AND granted_at_ns <= $1
                     ORDER BY token_hash LIMIT $2 FOR UPDATE)
                 RETURNING token_hash",
            )
            .bind(nanos(granted_before))
            .bind(SWEEP_BATCH)
            .fetch_all(&self.db)
            .await
            .map_err(db)?;
            if access_tokens.is_empty() {
                return Ok(removed);
            }
            removed.add(Removed { records: access_tokens.len() as u64, access_tokens, existed: false });
        }
    }

    /// The keyed hashes of the live access tokens of a person.
    pub async fn access_tokens_of(&self, subject: &str) -> Result<Vec<String>, StorageError> {
        sqlx::query_scalar("SELECT token_hash FROM dev_oauth_access_tokens WHERE subject = $1 AND expires_at_ns > $2")
            .bind(subject)
            .bind(nanos(SystemTime::now()))
            .fetch_all(&self.db)
            .await
            .map_err(db)
    }

    /// Who a refresh token acts for and which consent it came from, without
    /// touching it: what the HTTP edge checks before the library redeems it.
    pub async fn refresh_holder(&self, refresh_token: &str) -> Result<Option<Holder>, StorageError> {
        let found = self.get_of_kind::<RefreshTokenRecord>(REFRESH_TOKENS, "token_hash", refresh_token).await?;
        Ok(found.and_then(|(record, kind)| {
            Some(Holder { client_id: record.client_id.as_str().to_owned(), subject: record.subject?, kind })
        }))
    }

    /// The same for an authorization code.
    pub async fn code_holder(&self, code: &str) -> Result<Option<Holder>, StorageError> {
        let found = self.get_of_kind::<AuthorizationCodeRecord>(CODES, "code_hash", code).await?;
        Ok(found.map(|(record, kind)| Holder {
            client_id: record.client_id.as_str().to_owned(),
            subject: record.subject,
            kind,
        }))
    }

    /// An access token with the kind of the consent it came from.
    pub async fn token_of_kind(&self, access_token: &str) -> Result<Option<(IssuedToken, ConsentKind)>, StorageError> {
        self.get_of_kind(ACCESS_TOKENS, "token_hash", access_token).await
    }

    async fn get_of_kind<T: DeserializeOwned>(
        &self,
        table: (&str, &str),
        key: &str,
        secret: &str,
    ) -> Result<Option<(T, ConsentKind)>, StorageError> {
        let statement =
            format!("SELECT sealed, consent_kind FROM {} WHERE {key} = ANY($1){}", table.0, issued_stands(table.0));
        let row: Option<(Vec<u8>, String)> = sqlx::query_as(sqlx::AssertSqlSafe(statement))
            .bind(self.hashes(secret))
            .fetch_optional(&self.db)
            .await
            .map_err(db)?;
        row.map(|(sealed, kind)| Ok((self.open(table, &sealed)?, ConsentKind::read(&kind)?))).transpose()
    }

    /// Reads what migration 2412 could not: the scopes of the tokens and codes
    /// sealed before it, and which of them a mini app's sign-in had led to
    /// (alone in carrying `sign_in_scope`). Run once after the migrations;
    /// a row that opens under neither secret can be used by nobody and is
    /// left. Returns how many were read.
    pub async fn read_earlier_records(&self, sign_in_scope: &str) -> Result<u64, StorageError> {
        #[derive(serde::Deserialize)]
        struct Carries {
            scope: ScopeSet,
        }
        let mut read = 0;
        for (table, key) in [(ACCESS_TOKENS, "token_hash"), (REFRESH_TOKENS, "token_hash"), (CODES, "code_hash")] {
            let mut after = String::new();
            loop {
                let batch: Vec<(String, Vec<u8>)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                    "SELECT {key}, sealed FROM {} WHERE scopes IS NULL AND {key} > $1 ORDER BY {key} LIMIT $2",
                    table.0
                )))
                .bind(&after)
                .bind(SWEEP_BATCH)
                .fetch_all(&self.db)
                .await
                .map_err(db)?;
                let Some((last, _)) = batch.last() else { break };
                after = last.clone();
                let (keys, scopes): (Vec<&str>, Vec<String>) = batch
                    .iter()
                    .filter_map(|(key, sealed)| {
                        let record: Carries = self.open(table, sealed).ok()?;
                        Some((key.as_str(), record.scope.to_string()))
                    })
                    .unzip();
                read += sqlx::query(sqlx::AssertSqlSafe(format!(
                    "UPDATE {} AS t SET scopes = string_to_array(r.scope, ' '), consent_kind = CASE
                         WHEN NOT $3 = ANY(string_to_array(r.scope, ' ')) THEN 'screen'
                         WHEN EXISTS (SELECT 1 FROM dev_oauth_consents c WHERE c.client_id = t.client_id
                                      AND c.subject = t.subject AND c.kind = 'mini_app_draft')
                          AND NOT EXISTS (SELECT 1 FROM dev_oauth_consents c WHERE c.client_id = t.client_id
                                          AND c.subject = t.subject AND c.kind = 'mini_app') THEN 'mini_app_draft'
                         ELSE 'mini_app' END
                     FROM unnest($1::text[], $2::text[]) AS r (key, scope) WHERE t.{key} = r.key AND t.scopes IS NULL",
                    table.0
                )))
                .bind(keys)
                .bind(scopes)
                .bind(sign_in_scope)
                .execute(&self.db)
                .await
                .map_err(db)?
                .rows_affected();
            }
        }
        Ok(read)
    }
}

/// Who a code or a refresh token acts for, and which consent it came from.
pub struct Holder {
    pub client_id: String,
    pub subject: String,
    pub kind: ConsentKind,
}

// ───────────────────────────── revocation barriers ─────────────────────────────

/// The advisory-lock name of one identity a barrier can name. The lengths
/// keep `("a:b", "c")` and `("a", "b:c")` apart.
fn scope_key(scope: &str, first: &str, second: &str) -> String {
    format!("dev-oauth/{scope}:{}:{first}:{}:{second}", first.len(), second.len())
}

/// The identities a barrier could refuse a record by, client first: a writer
/// holding the family or consent lock while it waits for the client one
/// would close a cycle with `delete_client` and a consent withdrawal.
fn barrier_keys(client_id: &str, family_id: Option<&str>, subject: Option<&str>, kind: ConsentKind) -> Vec<String> {
    let mut keys = vec![scope_key("client", client_id, "")];
    keys.extend(family_id.map(|family| scope_key("family", family, "")));
    keys.extend(subject.map(|subject| consent_key(client_id, subject, kind)));
    keys
}

/// The advisory-lock name of one consent.
fn consent_key(client_id: &str, subject: &str, kind: ConsentKind) -> String {
    scope_key(&format!("consent-{}", kind.as_str()), client_id, subject)
}

/// Taken before one person's consents of `kinds` (in the order of
/// [`ConsentKind::ALL`]) are changed or ended.
async fn lock_consents(
    tx: &mut PgConnection,
    client_id: &str,
    subject: &str,
    kinds: &[ConsentKind],
) -> Result<(), StorageError> {
    lock_shared(tx, &[scope_key("client", client_id, "")]).await?;
    for kind in kinds {
        lock_exclusive(tx, &consent_key(client_id, subject, *kind)).await?;
    }
    Ok(())
}

/// Held by a guarded write until its transaction ends; one statement per
/// key, so the order is the one [`barrier_keys`] gives.
async fn lock_shared(tx: &mut PgConnection, keys: &[String]) -> Result<(), StorageError> {
    for key in keys {
        sqlx::query("SELECT pg_advisory_xact_lock_shared(hashtextextended($1, 0))")
            .bind(key)
            .execute(&mut *tx)
            .await
            .map_err(db)?;
    }
    Ok(())
}

/// Taken by a revocation before it records its barrier.
async fn lock_exclusive(tx: &mut PgConnection, key: &str) -> Result<(), StorageError> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
        .bind(key)
        .execute(&mut *tx)
        .await
        .map_err(db)?;
    Ok(())
}

/// Records a client's or a family's barrier on the revocation's own
/// transaction, so that it commits with the removals ([`end_issued`] records
/// a consent's). A second revocation of the same identity widens it.
async fn record_barrier(
    tx: &mut PgConnection,
    scope: &str,
    client_id: &str,
    family_id: &str,
    window: RevocationWindow,
) -> Result<(), StorageError> {
    sqlx::query(
        "INSERT INTO dev_oauth_revocation_barriers (scope, client_id, family_id, subject, recorded_at_ns, expires_at_ns)
         VALUES ($1, $2, $3, '', $4, $5)
         ON CONFLICT (scope, client_id, family_id, subject, consent_kind) DO UPDATE SET
             recorded_at_ns = GREATEST(dev_oauth_revocation_barriers.recorded_at_ns, EXCLUDED.recorded_at_ns),
             expires_at_ns = GREATEST(dev_oauth_revocation_barriers.expires_at_ns, EXCLUDED.expires_at_ns)",
    )
    .bind(scope)
    .bind(client_id)
    .bind(family_id)
    .bind(nanos(window.recorded_at))
    .bind(nanos(window.until))
    .execute(&mut *tx)
    .await
    .map_err(db)?;
    Ok(())
}

/// Up to when the consents of `kind` given to `client_id` in `span` (after the first moment, until the second) are
/// `limit`, and those given at that very moment; `None` when there is none.
async fn page_end(
    tx: &mut PgConnection,
    client_id: &str,
    kind: &str,
    span: (i64, i64),
    limit: i64,
) -> Result<Option<i64>, StorageError> {
    sqlx::query_scalar(
        "SELECT max(granted_at_ns) FROM (
             SELECT granted_at_ns FROM dev_oauth_consents
             WHERE client_id = $1 AND kind = $2 AND granted_at_ns > $3 AND granted_at_ns <= $4
             ORDER BY granted_at_ns LIMIT $5) page",
    )
    .bind(client_id)
    .bind(kind)
    .bind(span.0)
    .bind(span.1)
    .bind(limit)
    .fetch_one(&mut *tx)
    .await
    .map_err(db)
}

/// The last moment until which a barrier of these `scopes` ends consents of `kind` given to `client_id` (`0`: there is none).
async fn ended_until(
    tx: &mut PgConnection,
    client_id: &str,
    kind: ConsentKind,
    scopes: &[&str],
) -> Result<i64, StorageError> {
    let until: Option<i64> = sqlx::query_scalar(
        "SELECT max(recorded_at_ns) FROM dev_oauth_revocation_barriers
         WHERE scope = ANY($3) AND client_id = $1 AND family_id = '' AND subject = '' AND consent_kind = $2",
    )
    .bind(client_id)
    .bind(kind.as_str())
    .bind(scopes)
    .fetch_one(&mut *tx)
    .await
    .map_err(db)?;
    Ok(until.unwrap_or_default())
}

/// Whether a barrier refuses a record of this client, family and subject
/// whose grant was established at `established`. A family barrier refuses
/// always (rotation writes into an existing family); any other
/// only grants made before it, so that a re-approval or a re-provisioned
/// client is served. A client barrier whose client is gone refuses always.
/// An expired barrier still refuses: its deadline is when it may be swept.
async fn barrier_covers(
    tx: &mut PgConnection,
    client_id: &str,
    family_id: Option<&str>,
    subject: Option<&str>,
    kind: ConsentKind,
    established: SystemTime,
) -> Result<bool, StorageError> {
    sqlx::query_scalar(
        "SELECT EXISTS (
             SELECT 1 FROM dev_oauth_revocation_barriers WHERE
                 (scope = 'client' AND client_id = $1 AND family_id = '' AND subject = ''
                     AND (recorded_at_ns >= $4 OR NOT EXISTS (SELECT 1 FROM dev_oauth_clients WHERE client_id = $1)))
              OR (scope = 'family' AND client_id = '' AND family_id = $2 AND subject = '')
              OR (scope = 'consent' AND client_id = $1 AND family_id = '' AND subject = $3 AND consent_kind = $5
                     AND recorded_at_ns >= $4)
              OR (scope = 'everyone' AND client_id = $1 AND family_id = '' AND subject = '' AND consent_kind = $5
                     AND recorded_at_ns >= $4)
              OR (scope = 'minors' AND client_id = $1 AND family_id = '' AND subject = '' AND consent_kind = $5
                     AND recorded_at_ns >= $4 AND spared <> $3
                     AND NOT is_adult_on($6, to_timestamp(recorded_at_ns / 1000000000)::date))
         )",
    )
    .bind(client_id)
    // '' never matches a stored barrier: every scope is non-empty.
    .bind(family_id.unwrap_or(""))
    .bind(subject.unwrap_or(""))
    .bind(nanos(established))
    .bind(kind.as_str())
    .bind(subject.and_then(|subject| Uuid::parse_str(subject).ok()))
    .fetch_one(&mut *tx)
    .await
    .map_err(db)
}

impl OAuthStore {
    /// Takes the shared locks for a token about to be written and tells
    /// whether it is refused: by a barrier, or, for a mini app's, because the
    /// consent does not stand or no longer holds a scope the token carries. (A
    /// device's approval comes before the consent screen's consent is
    /// recorded, so of that kind only the API token verifier asks for it.)
    async fn guard(
        &self,
        tx: &mut PgConnection,
        client_id: &str,
        family_id: Option<&str>,
        subject: Option<&str>,
        scope: &ScopeSet,
        established: SystemTime,
    ) -> Result<bool, StorageError> {
        lock_shared(tx, &barrier_keys(client_id, family_id, subject, self.kind)).await?;
        if barrier_covers(tx, client_id, family_id, subject, self.kind, established).await? {
            return Ok(true);
        }
        if self.kind == ConsentKind::Screen {
            return Ok(false);
        }
        let consent = self.live_consent(tx, client_id, subject.unwrap_or(""), false).await?;
        let Some(consent) = consent else { return Ok(true) };
        let (carried, scope) = (mini_app_consents::token_scopes(&words(&consent.scope)), words(scope));
        if !scope.iter().all(|scope| scopes::includes(&carried, scope)) {
            return Ok(true);
        }
        // Dropped since, and allowed again: this is from before.
        sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM dev_oauth_dropped_scopes
                            WHERE client_id = $1 AND kind = $2 AND scope = ANY($3) AND dropped_at_ns >= $4)",
        )
        .bind(client_id)
        .bind(self.kind.as_str())
        .bind(scope)
        .bind(nanos(established))
        .fetch_one(&mut *tx)
        .await
        .map_err(db)
    }
}

fn reject_empty(what: &str, value: &str) -> Result<(), StorageError> {
    if value.is_empty() {
        return Err(StorageError::new(format!("a revocation needs a non-empty {what}")));
    }
    Ok(())
}

// ───────────────────────────── the trait ─────────────────────────────

impl Storage for OAuthStore {
    async fn get_client(&self, client_id: &ClientId) -> Result<Option<Arc<Client>>, StorageError> {
        let record: Option<serde_json::Value> =
            sqlx::query_scalar("SELECT record FROM dev_oauth_clients WHERE client_id = $1")
                .bind(client_id.as_str())
                .fetch_optional(&self.db)
                .await
                .map_err(db)?;
        record.map(|record| decode_client(record).map(Arc::new)).transpose()
    }

    async fn put_client(&self, client: Client) -> Result<(), StorageError> {
        sqlx::query(
            "INSERT INTO dev_oauth_clients (client_id, record) VALUES ($1, $2)
             ON CONFLICT (client_id) DO UPDATE SET record = EXCLUDED.record",
        )
        .bind(client.client_id.as_str())
        .bind(encode_client(&client)?)
        .execute(&self.db)
        .await
        .map_err(db)?;
        Ok(())
    }

    async fn compare_and_swap_client(&self, expected: &Client, updated: Client) -> Result<bool, StorageError> {
        // An UPDATE cannot create the row: a deleted client stays deleted.
        let done = sqlx::query("UPDATE dev_oauth_clients SET record = $3 WHERE client_id = $1 AND record = $2")
            .bind(updated.client_id.as_str())
            .bind(encode_client(expected)?)
            .bind(encode_client(&updated)?)
            .execute(&self.db)
            .await
            .map_err(db)?;
        Ok(done.rows_affected() == 1)
    }

    async fn delete_client(&self, client_id: &ClientId, window: RevocationWindow) -> Result<bool, StorageError> {
        let mut tx = self.begin().await?;
        let existed = self.end_client(&mut tx, client_id.as_str(), window).await?;
        tx.commit().await.map_err(db)?;
        Ok(existed)
    }

    async fn put_device_grant(&self, grant: DeviceGrant) -> Result<(), StorageError> {
        let mut tx = self.begin().await?;
        self.write_device_grant(&mut tx, &grant).await?;
        tx.commit().await.map_err(db)
    }

    async fn get_device_grant(&self, device_code: &str) -> Result<Option<DeviceGrant>, StorageError> {
        self.get(DEVICE_GRANTS, "code_hash", device_code).await
    }

    async fn find_device_grant_by_user_code(
        &self,
        normalized_user_code: &str,
    ) -> Result<Option<DeviceGrant>, StorageError> {
        self.get(DEVICE_GRANTS, "user_code_hash", normalized_user_code).await
    }

    async fn take_device_grant(&self, device_code: &str) -> Result<Option<DeviceGrant>, StorageError> {
        // The user code goes with the row: it is a column of it.
        self.take(DEVICE_GRANTS, "code_hash", device_code).await
    }

    async fn compare_and_swap_device_grant(
        &self,
        expected: &DeviceGrantState,
        updated: DeviceGrant,
    ) -> Result<bool, StorageError> {
        let mut tx = self.begin().await?;
        let current: Option<Vec<u8>> =
            sqlx::query_scalar("SELECT sealed FROM dev_oauth_device_grants WHERE code_hash = ANY($1) FOR UPDATE")
                .bind(self.hashes(&updated.device_code))
                .fetch_optional(&mut *tx)
                .await
                .map_err(db)?;
        let current: Option<DeviceGrant> = self.open_row(DEVICE_GRANTS, current)?;
        if current.is_none_or(|current| current.state != *expected) {
            return Ok(false);
        }
        self.write_device_grant(&mut tx, &updated).await?;
        tx.commit().await.map_err(db)?;
        Ok(true)
    }

    async fn put_authorization_code(&self, record: AuthorizationCodeRecord) -> Result<(), StorageError> {
        let mut tx = self.begin().await?;
        self.write_code(&mut tx, &record).await?;
        tx.commit().await.map_err(db)
    }

    async fn compare_and_swap_authorization_code(
        &self,
        expected: &AuthorizationCodeState,
        updated: AuthorizationCodeRecord,
    ) -> Result<bool, StorageError> {
        let mut tx = self.begin().await?;
        let current: Option<Vec<u8>> =
            sqlx::query_scalar("SELECT sealed FROM dev_oauth_codes WHERE code_hash = ANY($1) FOR UPDATE")
                .bind(self.hashes(&updated.code))
                .fetch_optional(&mut *tx)
                .await
                .map_err(db)?;
        let current: Option<AuthorizationCodeRecord> = self.open_row(CODES, current)?;
        if current.is_none_or(|current| current.state != *expected) {
            return Ok(false);
        }
        self.write_code(&mut tx, &updated).await?;
        tx.commit().await.map_err(db)?;
        Ok(true)
    }

    async fn take_authorization_code(&self, code: &str) -> Result<Option<AuthorizationCodeRecord>, StorageError> {
        self.take(CODES, "code_hash", code).await
    }

    async fn put_token(&self, token: IssuedToken) -> Result<WriteOutcome, StorageError> {
        let mut tx = self.begin().await?;
        let (client, family, subject) =
            (token.client_id.as_str(), token.family_id.as_deref(), token.subject.as_deref());
        if self.guard(&mut tx, client, family, subject, &token.scope, token.grant_established_at).await? {
            return Ok(WriteOutcome::RefusedRevoked);
        }
        self.write_token(&mut tx, &token).await?;
        tx.commit().await.map_err(db)?;
        Ok(WriteOutcome::Applied)
    }

    async fn get_token(&self, access_token: &str) -> Result<Option<Arc<IssuedToken>>, StorageError> {
        Ok(self.get(ACCESS_TOKENS, "token_hash", access_token).await?.map(Arc::new))
    }

    async fn delete_token(&self, access_token: &str) -> Result<(), StorageError> {
        sqlx::query("DELETE FROM dev_oauth_access_tokens WHERE token_hash = ANY($1)")
            .bind(self.hashes(access_token))
            .execute(&self.db)
            .await
            .map_err(db)?;
        Ok(())
    }

    async fn put_refresh_token(&self, record: RefreshTokenRecord) -> Result<WriteOutcome, StorageError> {
        let mut tx = self.begin().await?;
        let (client, subject) = (record.client_id.as_str(), record.subject.as_deref());
        if self
            .guard(&mut tx, client, Some(&record.family_id), subject, &record.scope, record.grant_established_at)
            .await?
        {
            return Ok(WriteOutcome::RefusedRevoked);
        }
        self.write_refresh(&mut tx, &record).await?;
        tx.commit().await.map_err(db)?;
        Ok(WriteOutcome::Applied)
    }

    async fn get_refresh_token(&self, refresh_token: &str) -> Result<Option<Arc<RefreshTokenRecord>>, StorageError> {
        Ok(self.get(REFRESH_TOKENS, "token_hash", refresh_token).await?.map(Arc::new))
    }

    async fn rotate_refresh_token(
        &self,
        expected: &RefreshTokenRecord,
        spent: &RefreshTokenRecord,
        access: &IssuedToken,
        next: Option<&RefreshTokenRecord>,
    ) -> Result<bool, StorageError> {
        let mut tx = self.begin().await?;
        let (client, subject) = (expected.client_id.as_str(), expected.subject.as_deref());
        if self
            .guard(&mut tx, client, Some(&expected.family_id), subject, &expected.scope, expected.grant_established_at)
            .await?
        {
            return Ok(false);
        }
        let current: Option<Vec<u8>> =
            sqlx::query_scalar("SELECT sealed FROM dev_oauth_refresh_tokens WHERE token_hash = ANY($1) FOR UPDATE")
                .bind(self.hashes(&expected.refresh_token))
                .fetch_optional(&mut *tx)
                .await
                .map_err(db)?;
        let current: Option<RefreshTokenRecord> = self.open_row(REFRESH_TOKENS, current)?;
        if current.as_ref() != Some(expected) {
            return Ok(false);
        }
        self.write_refresh(&mut tx, spent).await?;
        self.write_token(&mut tx, access).await?;
        if let Some(next) = next {
            self.write_refresh(&mut tx, next).await?;
        }
        tx.commit().await.map_err(db)?;
        Ok(true)
    }

    async fn take_refresh_token(&self, refresh_token: &str) -> Result<Option<RefreshTokenRecord>, StorageError> {
        self.take(REFRESH_TOKENS, "token_hash", refresh_token).await
    }

    async fn revoke_token_family(&self, family_id: &str, window: RevocationWindow) -> Result<u64, StorageError> {
        Ok(self.revoke_family(family_id, window).await?.records)
    }

    async fn put_consent(&self, record: ConsentRecord) -> Result<(), StorageError> {
        let mut tx = self.begin().await?;
        if !self.write_consent(&mut tx, &record, None).await? {
            return Err(StorageError::new("consent: the pair holds another record"));
        }
        tx.commit().await.map_err(db)
    }

    async fn compare_and_swap_consent(
        &self,
        expected: Option<&ConsentRecord>,
        updated: ConsentRecord,
    ) -> Result<bool, StorageError> {
        let mut tx = self.begin().await?;
        // One writer per pair at a time: the comparison is against the pair's
        // live record, which a creation (no row yet to lock) also changes.
        lock_exclusive(&mut tx, &scope_key("consent-write", updated.client_id.as_str(), &updated.subject)).await?;
        let live = self.live_consent(&mut tx, updated.client_id.as_str(), &updated.subject, true).await?;
        if live.as_ref() != expected {
            return Ok(false);
        }
        // Under the lock nobody else creates the pair's record; should a
        // writer that does not take it (`put_consent`) have done so since
        // the read, the comparison is lost like any other.
        if !self.write_consent(&mut tx, &updated, None).await? {
            return Ok(false);
        }
        tx.commit().await.map_err(db)?;
        Ok(true)
    }

    async fn get_consent(&self, consent_id: &str) -> Result<Option<Arc<ConsentRecord>>, StorageError> {
        let record: Option<serde_json::Value> =
            sqlx::query_scalar("SELECT record FROM dev_oauth_standing_consents WHERE consent_id = $1")
                .bind(consent_id)
                .fetch_optional(&self.db)
                .await
                .map_err(db)?;
        Ok(record.map(decode_consent).transpose()?.map(Arc::new))
    }

    async fn find_consent(
        &self,
        client_id: &ClientId,
        subject: &str,
    ) -> Result<Option<Arc<ConsentRecord>>, StorageError> {
        let mut connection = self.db.acquire().await.map_err(db)?;
        Ok(self.live_consent(&mut connection, client_id.as_str(), subject, false).await?.map(Arc::new))
    }

    async fn consents_for_subject(&self, subject: &str) -> Result<Vec<Arc<ConsentRecord>>, StorageError> {
        let records: Vec<serde_json::Value> = sqlx::query_scalar(
            "SELECT record FROM dev_oauth_standing_consents WHERE subject = $1 AND kind = $2 ORDER BY listed_id",
        )
        .bind(subject)
        .bind(self.kind.as_str())
        .fetch_all(&self.db)
        .await
        .map_err(db)?;
        records.into_iter().map(|record| decode_consent(record).map(Arc::new)).collect()
    }

    async fn revoke_consent(&self, consent_id: &str, window: RevocationWindow) -> Result<u64, StorageError> {
        Ok(self.withdraw(consent_id, window).await?.records)
    }

    async fn sweep_expired(&self, now: SystemTime) -> Result<u64, StorageError> {
        let mut removed = 0;
        for table in [DEVICE_GRANTS.0, CODES.0, ACCESS_TOKENS.0, REFRESH_TOKENS.0, BARRIERS] {
            // What has ended by it would stand again without its barrier. (One for minors goes with the last of theirs.)
            let unless = if table == BARRIERS {
                " AND NOT (scope = 'minors' OR (scope IN ('client', 'everyone') AND EXISTS (
                     SELECT 1 FROM dev_oauth_consents c WHERE c.client_id = dev_oauth_revocation_barriers.client_id
                       AND c.kind = ANY(CASE consent_kind WHEN '' THEN ARRAY['screen', 'mini_app', 'mini_app_draft']
                                                          ELSE ARRAY[consent_kind] END)
                       AND c.granted_at_ns <= recorded_at_ns))
                   OR (scope = 'client' AND (
                     EXISTS (SELECT 1 FROM dev_oauth_access_tokens t WHERE t.client_id = dev_oauth_revocation_barriers.client_id
                               AND t.granted_at_ns <= recorded_at_ns)
                  OR EXISTS (SELECT 1 FROM dev_oauth_refresh_tokens t WHERE t.client_id = dev_oauth_revocation_barriers.client_id
                               AND t.granted_at_ns <= recorded_at_ns))))"
            } else {
                ""
            };
            // A refresh chain without an absolute lifetime has NULL here and is never swept.
            let statement = format!(
                "DELETE FROM {table} WHERE ctid IN (
                     SELECT ctid FROM {table} WHERE expires_at_ns <= $1{unless} LIMIT $2 FOR UPDATE SKIP LOCKED)"
            );
            loop {
                let batch = sqlx::query(sqlx::AssertSqlSafe(statement.clone()))
                    .bind(nanos(now))
                    .bind(SWEEP_BATCH)
                    .execute(&self.db)
                    .await
                    .map_err(db)?
                    .rows_affected();
                removed += batch;
                if batch < SWEEP_BATCH as u64 {
                    break;
                }
            }
        }
        Ok(removed)
    }
}

fn decode_consent(record: serde_json::Value) -> Result<ConsentRecord, StorageError> {
    serde_json::from_value(record).map_err(|_| StorageError::new("consent: cannot decode"))
}

fn encode_client(client: &Client) -> Result<serde_json::Value, StorageError> {
    serde_json::to_value(client).map_err(|_| StorageError::new("client: cannot encode"))
}

fn decode_client(record: serde_json::Value) -> Result<Client, StorageError> {
    serde_json::from_value(record).map_err(|_| StorageError::new("client: cannot decode"))
}

/// What the logs get of a database failure; never a bound value.
fn db(error: sqlx::Error) -> StorageError {
    StorageError::new(format!("dev oauth store: {error}"))
}

/// Nanoseconds since the epoch, saturating; before the epoch is negative.
fn at_nanos(nanos: i64) -> SystemTime {
    UNIX_EPOCH + Duration::from_nanos(nanos.max(0) as u64)
}

fn nanos(at: SystemTime) -> i64 {
    match at.duration_since(UNIX_EPOCH) {
        Ok(after) => i64::try_from(after.as_nanos()).unwrap_or(i64::MAX),
        Err(before) => i64::try_from(before.duration().as_nanos()).map_or(i64::MIN, |n| -n),
    }
}

#[cfg(test)]
mod tests {
    use std::time::Duration;

    use super::*;

    #[test]
    fn the_client_lock_is_taken_first() {
        for (family, subject) in [(None, None), (Some("f"), None), (None, Some("s")), (Some("f"), Some("s"))] {
            assert_eq!(barrier_keys("c", family, subject, ConsentKind::Screen)[0], scope_key("client", "c", ""));
        }
        assert_eq!(barrier_keys("c", Some("f"), Some("s"), ConsentKind::Screen).len(), 3);
    }

    #[test]
    fn lock_names_do_not_collide_across_separators() {
        assert_ne!(scope_key("consent", "a:b", "c"), scope_key("consent", "a", "b:c"));
    }

    #[test]
    fn instants_keep_their_order() {
        let epoch = UNIX_EPOCH;
        assert_eq!(nanos(epoch), 0);
        assert_eq!(nanos(epoch + Duration::from_nanos(1)), 1);
        assert_eq!(nanos(epoch - Duration::from_secs(1)), -1_000_000_000);
        assert!(nanos(SystemTime::now()) < nanos(SystemTime::now() + Duration::from_nanos(1)));
    }
}
