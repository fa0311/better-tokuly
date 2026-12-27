//! The addresses of overlays, each with a token of its own.
//!
//! Whoever has the address of a widget sees it without a sign-in, so an
//! address is a credential and belongs to one access (`live_overlay_addresses`),
//! as a [stream key](crate::stream_keys) does: the person has theirs, and each
//! credential with [`MANAGE`] gets another when an answer first carries one.
//! Every address of a widget shows the same and hears the same, on a realtime
//! topic of its own.
//!
//! An address ends with the access it belongs to, in the same transaction and
//! however that ends ([`AccessAddresses`]); the page behind it is told to stop
//! once that is committed. What ends without anything happening (a token past
//! its time) is asked about where it matters: when the page is opened, when it
//! subscribes, and when something is about to be sent to it ([`widgets`]).
use std::{
    collections::{HashMap, HashSet},
    sync::Arc,
    time::{Duration, Instant},
};

use async_trait::async_trait;
use connectrpc::RequestContext;
use sqlx::PgConnection;
use tokuly_core::{
    api_tokens::{AccessEnd, HandedOut},
    auth::AuthContext,
    events as core_events,
    prelude::*,
    realtime::TopicGuard,
};
use tokuly_proto::live::{OverlayChanged, live_event::Event};

use crate::{
    Live,
    events::{OVERLAY_ADDRESS_ENDED, OverlayAddressEnded},
    overlays::{self, OverlayRow},
    push,
    streams::Tx,
};

/// The scope that gives an address.
pub const MANAGE: &str = "live:manage";

const TOKEN_LABEL: &str = "live/overlay-token";

pub(crate) const SEALED: tokuly_core::rekey::Sealed =
    tokuly_core::rekey::Sealed::bytes("live_overlay_addresses", "sealed", TOKEN_LABEL).hashed("hash");

/// An address of a widget.
#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Address {
    pub overlay_id: Uuid,
    /// Whose it is; `None`: the person's own.
    pub access_id: Option<Uuid>,
    sealed: Vec<u8>,
    /// Names its realtime topic; derived from the token.
    topic_key: String,
}

const COLUMNS: &str = "overlay_id, access_id, sealed, topic_key";

impl Address {
    /// The token in the clear, for whose it is.
    pub(crate) fn token(&self, core: &Core) -> AppResult<String> {
        core.keys.open(TOKEN_LABEL, &self.sealed).and_then(|bytes| String::from_utf8(bytes).ok()).ok_or_else(|| {
            AppError::internal(anyhow::anyhow!("an address of overlay {} cannot be opened", self.overlay_id))
        })
    }

    /// The realtime topic of the page behind it.
    pub fn topic(&self) -> String {
        topic_name(&self.topic_key)
    }
}

fn topic_name(topic_key: &str) -> String {
    format!("overlay:{topic_key}")
}

/// The topic key of a token: a keyed hash, so the topic's name says
/// nothing about the token and cannot be turned back into it.
fn topic_key_of(core: &Core, token: &str) -> String {
    hex::encode(&core.keys.mac("live/overlay-topic", token.as_bytes())[..16])
}

/// Whose address a caller is told: `None` for the person themselves.
fn whose(auth: &AuthContext) -> Option<Uuid> {
    auth.api_token.as_ref().map(|token| token.id)
}

/// Holds the access of the caller until `tx` ends, before anything else is
/// locked: whatever ends it comes to it first too.
pub(crate) async fn hold(core: &Core, tx: &mut Tx<'_>, ctx: &RequestContext) -> AppResult<()> {
    match &ctx.auth()?.api_token {
        Some(token) => core.api_tokens.hold(tx, ctx.headers(), token, MANAGE).await,
        None => Ok(()),
    }
}

/// The addresses `access` has of these widgets.
async fn existing(db: &mut PgConnection, access: Option<Uuid>, overlays: &[Uuid]) -> AppResult<Vec<Address>> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {COLUMNS} FROM live_overlay_addresses WHERE overlay_id = ANY($1) AND access_id IS NOT DISTINCT FROM $2"
    )))
    .bind(overlays)
    .bind(access)
    .fetch_all(db)
    .await?)
}

/// A new address of a widget that `tx` holds locked, for a caller it holds too and who has none.
pub(crate) async fn make(core: &Core, tx: &mut Tx<'_>, auth: &AuthContext, overlay_id: Uuid) -> AppResult<Address> {
    let token = tokuly_core::keys::random_token(24);
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "INSERT INTO live_overlay_addresses (overlay_id, access_id, hash, sealed, topic_key)
         VALUES ($1, $2, $3, $4, $5) RETURNING {COLUMNS}"
    )))
    .bind(overlay_id)
    .bind(whose(auth))
    .bind(core.keys.token_hash(&token))
    .bind(core.keys.seal(TOKEN_LABEL, token.as_bytes()))
    .bind(topic_key_of(core, &token))
    .fetch_one(&mut **tx)
    .await?)
}

/// Locks widgets whose addresses change, always in the same order; those that are gone are left out.
async fn lock(tx: &mut Tx<'_>, overlays: &[Uuid]) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar("SELECT id FROM live_overlays WHERE id = ANY($1) ORDER BY id FOR NO KEY UPDATE")
        .bind(overlays)
        .fetch_all(&mut **tx)
        .await?)
}

/// The widget behind a token, and which of its addresses that is.
pub async fn find(core: &Core, token: &str) -> AppResult<Option<(OverlayRow, Address)>> {
    if token.is_empty() || token.len() > 128 {
        return Ok(None);
    }
    let address: Option<Address> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {COLUMNS} FROM live_overlay_addresses WHERE hash = ANY($1)"
    )))
    .bind(core.keys.token_hashes(token))
    .fetch_optional(&core.db)
    .await?;
    let Some(address) = address else { return Ok(None) };
    if !stands(core, address.access_id).await? {
        return Ok(None);
    }
    Ok(overlays::find_by_id(core, address.overlay_id).await?.map(|row| (row, address)))
}

/// Whether the access an address belongs to stands. One that does not has its addresses ended here.
async fn stands(core: &Core, access: Option<Uuid>) -> AppResult<bool> {
    let Some(access) = access else { return Ok(true) };
    if core.api_tokens.gives(access, MANAGE).await? {
        return Ok(true);
    }
    let mut tx = core.db.begin().await?;
    end(&mut tx, &[access]).await?;
    tx.commit().await?;
    Ok(false)
}

// ───────────────────────────── who hears what ─────────────────────────────

/// How long the widgets of a channel are remembered before they are read again.
const WIDGETS_TTL: Duration = Duration::from_secs(5);

/// A widget and the topics of the pages it may be open on.
#[derive(Debug, Clone)]
pub struct Audience {
    pub overlay_id: Uuid,
    pub kind: i32,
    pub topics: Vec<String>,
}

/// The widgets of the channels that were recently pushed to, per process.
pub type WidgetCache = parking_lot::Mutex<HashMap<Uuid, (Instant, Arc<Vec<Audience>>)>>;

/// The widgets of a channel. Remembered for a few seconds: this is asked for
/// every chat message.
pub async fn widgets(live: &Live, channel_id: Uuid) -> AppResult<Arc<Vec<Audience>>> {
    if let Some((read_at, cached)) = live.overlay_widgets.lock().get(&channel_id)
        && read_at.elapsed() < WIDGETS_TTL
    {
        return Ok(cached.clone());
    }
    let rows: Vec<(Uuid, i32, Option<String>, Option<Uuid>)> = sqlx::query_as(
        "SELECT o.id, o.kind, a.topic_key, a.access_id
         FROM live_overlays o LEFT JOIN live_overlay_addresses a ON a.overlay_id = o.id
         WHERE o.channel_id = $1 ORDER BY o.id, a.id",
    )
    .bind(channel_id)
    .fetch_all(&live.core.db)
    .await?;
    let mut ended = HashSet::new();
    for access in rows.iter().filter_map(|(.., access)| *access).collect::<HashSet<_>>() {
        if !stands(&live.core, Some(access)).await? {
            ended.insert(access);
        }
    }
    let mut widgets: Vec<Audience> = Vec::new();
    for (overlay_id, kind, topic_key, access) in rows {
        if widgets.last().is_none_or(|last| last.overlay_id != overlay_id) {
            widgets.push(Audience { overlay_id, kind, topics: Vec::new() });
        }
        if let (Some(topic_key), Some(last)) = (topic_key, widgets.last_mut())
            && !access.is_some_and(|access| ended.contains(&access))
        {
            last.topics.push(topic_name(&topic_key));
        }
    }
    let widgets = Arc::new(widgets);
    let mut cache = live.overlay_widgets.lock();
    // Channels come and go; do not remember them forever.
    cache.retain(|_, (read_at, _)| read_at.elapsed() < WIDGETS_TTL);
    cache.insert(channel_id, (Instant::now(), widgets.clone()));
    Ok(widgets)
}

impl Live {
    pub(crate) fn forget_widgets(&self, channel_id: Uuid) {
        self.overlay_widgets.lock().remove(&channel_id);
    }

    /// The caller's address of each of these widgets of a channel, made where
    /// they have none yet. A widget deleted meanwhile has none.
    pub(crate) async fn addresses(
        &self,
        ctx: &RequestContext,
        channel_id: Uuid,
        overlays: &[Uuid],
    ) -> AppResult<HashMap<Uuid, Address>> {
        let auth = ctx.auth()?;
        let core = &self.core;
        let mut known = existing(&mut *core.db.acquire().await?, whose(auth), overlays).await?;
        if known.len() < overlays.len() {
            let mut tx = core.db.begin().await?;
            hold(core, &mut tx, ctx).await?;
            let there = lock(&mut tx, overlays).await?;
            known = existing(&mut tx, whose(auth), &there).await?;
            let have: HashSet<Uuid> = known.iter().map(|address| address.overlay_id).collect();
            for overlay_id in there.into_iter().filter(|id| !have.contains(id)) {
                known.push(make(core, &mut tx, auth, overlay_id).await?);
            }
            tx.commit().await?;
            self.forget_widgets(channel_id);
        }
        Ok(known.into_iter().map(|address| (address.overlay_id, address)).collect())
    }

    /// Gives the caller another address of a widget instead of theirs; the
    /// page behind that is told to stop.
    pub(crate) async fn renew_address(&self, ctx: &RequestContext, row: &OverlayRow) -> AppResult<Address> {
        let auth = ctx.auth()?;
        let mut tx = self.core.db.begin().await?;
        hold(&self.core, &mut tx, ctx).await?;
        if lock(&mut tx, &[row.id]).await?.is_empty() {
            return Err(overlays::not_found());
        }
        let former: Option<String> = sqlx::query_scalar(
            "DELETE FROM live_overlay_addresses WHERE overlay_id = $1 AND access_id IS NOT DISTINCT FROM $2 RETURNING topic_key",
        )
        .bind(row.id)
        .bind(whose(auth))
        .fetch_optional(&mut *tx)
        .await?;
        let address = make(&self.core, &mut tx, auth, row.id).await?;
        tx.commit().await?;
        self.close_addresses(row.channel_id, row.id, former.as_slice()).await;
        Ok(address)
    }

    /// Tells the pages behind addresses that ended to stop, and closes their topics.
    pub(crate) async fn close_addresses(&self, channel_id: Uuid, overlay_id: Uuid, topic_keys: &[String]) {
        self.forget_widgets(channel_id);
        let change = OverlayChanged { overlay_id: overlay_id.to_string(), revoked: true, ..Default::default() };
        let event = push::wrap(Event::OverlayChanged(Box::new(change)));
        for topic in topic_keys.iter().map(|key| topic_name(key)) {
            self.core.rt.notify_topic(&topic, &event).await;
            // After the event: the page hears nothing more.
            self.core.rt.close_topic(&topic).await;
        }
    }
}

// ───────────────────────────── the end of an access ─────────────────────────────

/// The addresses of credentials, as something that was handed out to them.
pub(crate) struct AccessAddresses;

#[async_trait]
impl HandedOut for AccessAddresses {
    async fn access_ended(&self, tx: &mut PgConnection, ended: &AccessEnd<'_>) -> AppResult<()> {
        // A suspended one too: it is not to see the stream's chat, and gets other addresses afterwards.
        if ended.left.allows(MANAGE) { Ok(()) } else { end(tx, ended.ids).await }
    }
}

/// Ends the addresses of these accesses in the transaction that ends them. The
/// pages behind them are told once that is committed.
async fn end(tx: &mut PgConnection, access_ids: &[Uuid]) -> AppResult<()> {
    let ended: Vec<OverlayAddressEnded> = sqlx::query_as(
        "WITH held AS (SELECT id FROM live_overlay_addresses WHERE access_id = ANY($1) ORDER BY id FOR UPDATE),
              gone AS (DELETE FROM live_overlay_addresses a USING held WHERE a.id = held.id
                       RETURNING a.overlay_id, a.topic_key)
         SELECT o.channel_id, g.overlay_id, g.topic_key FROM gone g JOIN live_overlays o ON o.id = g.overlay_id",
    )
    .bind(access_ids)
    .fetch_all(&mut *tx)
    .await?;
    for address in ended {
        let key = Key::of("overlay", address.overlay_id);
        core_events::emit(&mut *tx, OVERLAY_ADDRESS_ENDED, key, None, &address).await?;
    }
    Ok(())
}

/// Guard of `overlay:<topic key>` topics: whoever knows the name was told it for the address.
pub(crate) struct AddressGuard {
    pub(crate) core: Core,
}

#[async_trait]
impl TopicGuard for AddressGuard {
    async fn may_subscribe(&self, _subscriber: Option<Uuid>, topic: &str) -> AppResult<bool> {
        let Some(topic_key) = topic.strip_prefix("overlay:") else { return Ok(false) };
        let access: Option<Option<Uuid>> =
            sqlx::query_scalar("SELECT access_id FROM live_overlay_addresses WHERE topic_key = $1")
                .bind(topic_key)
                .fetch_optional(&self.core.db)
                .await?;
        match access {
            Some(access) => stands(&self.core, access).await,
            None => Ok(false),
        }
    }
}
