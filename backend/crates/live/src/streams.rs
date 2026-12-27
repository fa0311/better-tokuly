//! Streams: rows, lookups, API representations, and creating, editing and
//! deleting them. Going on air and ending live in [`crate::lifecycle`].
//!
//! ```text
//! UPCOMING ──encoder connects (auto_start) or StartStream──▶ LIVE ──EndStream, encoder gone, raid──▶ ENDED
//!     └───────────────────────EndStream (cancel)──────────────────────────────────────────────────▶ ENDED
//! ```
use std::collections::HashMap;

use tokuly_core::{
    adults_only, events as core_events,
    ids::{Ref, Refs},
    jobs::Turns,
    outbound,
    prelude::*,
    text_tables::TextTable,
};
use tokuly_media::{
    assets::{self, image_from_json},
    text_links,
};
use tokuly_proto::{
    common::{ChannelSummary, Image, SubjectType},
    live::{ArchiveStatus, ChatAudience, ChatSettings, LinkPolicy, StreamSummary},
    media::AssetPurpose,
};
use tokuly_social::{
    graph::{self, ContentAudience},
    lock_copies::{self, Hold, Standing},
};
use tokuly_video::{
    channels::{self, ChannelRow},
    validate as video_validate,
};

use crate::{
    access::{self, ENDED, LIVE, StreamFacts, UPCOMING, Viewer},
    events::{STREAM_DELETED, StreamEvent},
    key_holders, search,
    subjects::MARKS,
};

pub const ARCHIVE_NONE: i32 = ArchiveStatus::ARCHIVE_STATUS_NONE as i32;
pub const ARCHIVE_PENDING: i32 = ArchiveStatus::ARCHIVE_STATUS_PENDING as i32;
pub const ARCHIVE_PROCESSING: i32 = ArchiveStatus::ARCHIVE_STATUS_PROCESSING as i32;
pub const ARCHIVE_READY: i32 = ArchiveStatus::ARCHIVE_STATUS_READY as i32;
pub const ARCHIVE_FAILED: i32 = ArchiveStatus::ARCHIVE_STATUS_FAILED as i32;

/// How far ahead a stream may be scheduled.
pub const MAX_SCHEDULE_DAYS: i64 = 366;
pub const MAX_SLOW_MODE_SECONDS: i32 = 300;
/// Longest account age / subscription age a chat may ask for: 30 days.
pub const MAX_CHAT_AGE_MINUTES: i32 = 30 * 24 * 60;
/// Account age asked for by CHAT_AUDIENCE_MEMBERS when none is given: a day.
pub const DEFAULT_MEMBER_AGE_MINUTES: i32 = 24 * 60;

pub type Tx<'a> = sqlx::Transaction<'a, sqlx::Postgres>;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct StreamRow {
    pub id: Uuid,
    /// Public ID and name on the media server.
    pub short_id: String,
    pub channel_id: Uuid,
    /// The channel's owner.
    pub owner_id: Uuid,
    pub title: String,
    pub description: String,
    pub tags: Vec<String>,
    pub category: i32,
    pub game: String,
    pub thumbnail: Option<serde_json::Value>,
    pub thumbnail_asset_id: Option<Uuid>,
    pub visibility: i32,
    pub status: i32,
    pub scheduled_at: Option<Time>,
    /// Whether its owner wants it on the map once it goes on air.
    pub on_map: bool,
    pub low_latency: bool,
    pub dvr_enabled: bool,
    pub auto_archive: bool,
    pub auto_start: bool,
    pub gifts_enabled: bool,
    /// `tokuly.live.v1.ChatSettings` as proto JSON.
    pub chat: serde_json::Value,
    pub stream_key_sealed: Vec<u8>,
    pub stream_key_hash: String,
    pub key_rotated_at: Time,
    pub encoder_connected: bool,
    pub encoder_protocol: String,
    pub encoder_lost_at: Option<Time>,
    pub started_at: Option<Time>,
    pub ended_at: Option<Time>,
    pub end_reason: i32,
    pub viewer_count: i64,
    /// Signed-in viewers at the last sample (the ranking of "live now").
    pub ranked_viewer_count: i64,
    pub peak_viewer_count: i64,
    pub like_count: i64,
    pub chat_message_count: i64,
    pub gift_coins: i64,
    pub gift_net_coins: i64,
    pub gift_count: i64,
    pub new_subscribers: i64,
    pub pinned_message_id: Option<Uuid>,
    pub archive_status: i32,
    pub archive_asset_id: Option<Uuid>,
    pub archive_video_id: Option<Uuid>,
    pub archive_error: String,
    pub raid_target_id: Option<Uuid>,
    pub announced_at: Option<Time>,
    pub suspended: bool,
    /// VISIBILITY_CIRCLE only: the owner's circle.
    pub circle_id: Option<Uuid>,
    /// The owner's account is locked, as this domain's copy knows it.
    pub owner_locked: bool,
    pub adults_only: bool,
    pub adults_only_by_staff: bool,
    /// Deleted: kept (with its chat) until the retention period is over.
    pub deleted_at: Option<Time>,
    pub created_at: Time,
    pub updated_at: Time,
    /// Of its description.
    #[sqlx(flatten)]
    pub link: text_links::Link,
}

/// The descriptions of streams among the tables whose texts have cards.
pub(crate) const TEXTS: TextTable = TextTable {
    table: "live_streams",
    key: "id",
    rows: "live_streams",
    text: "description",
    author: "owner_id",
    live: "deleted_at IS NULL",
    walked: true,
    changed: None,
};

macro_rules! stream_columns {
    () => {
        "s.id, s.short_id, s.channel_id, s.owner_id, s.title, s.description, s.tags, s.category, s.game, s.thumbnail, \
         s.thumbnail_asset_id, s.visibility, s.status, s.scheduled_at, s.on_map, s.low_latency, s.dvr_enabled, s.auto_archive, \
         s.auto_start, s.gifts_enabled, s.chat, s.stream_key_sealed, s.stream_key_hash, s.key_rotated_at, \
         s.encoder_connected, s.encoder_protocol, s.encoder_lost_at, s.started_at, s.ended_at, s.end_reason, \
         s.viewer_count, s.ranked_viewer_count, s.peak_viewer_count, s.like_count, s.chat_message_count, s.gift_coins, s.gift_net_coins, \
         s.gift_count, s.new_subscribers, s.pinned_message_id, s.archive_status, s.archive_asset_id, \
         s.archive_video_id, s.archive_error, s.raid_target_id, s.announced_at, s.suspended, s.circle_id, s.owner_locked, \
         s.adults_only, s.adults_only_by_staff, s.deleted_at, s.created_at, \
         s.updated_at, s.link_url, s.link_preview, s.link_checked_at"
    };
}
pub(crate) use stream_columns;

impl StreamRow {
    pub fn facts(&self) -> StreamFacts {
        StreamFacts {
            owner_id: self.owner_id,
            visibility: self.visibility,
            circle_id: self.circle_id,
            suspended: self.suspended,
            owner_locked: self.owner_locked,
            adults_only: self.adults_only,
        }
    }

    /// See [`StreamFacts::lock_facts`].
    pub fn lock_facts(&self) -> (Uuid, bool, bool) {
        self.facts().lock_facts()
    }

    /// What the row says of the owner's account.
    pub fn owner_copy(&self) -> Standing {
        Standing { locked: self.owner_locked, suspended: self.suspended }
    }

    /// The audience the stream reaches, given whether the owner is `locked`.
    pub fn audience(&self, locked: bool) -> tokuly_social::graph::ContentAudience {
        access::audience(self.visibility, self.circle_id, locked)
    }

    /// Whether anyone with the link may open the stream right now
    /// ([`access::open_to_everyone`], and not marked for adults): on air it
    /// then plays without a token.
    /// Asks the social domain, as every read does.
    pub async fn open_now(&self, core: &Core) -> AppResult<bool> {
        Ok(!self.adults_only
            && access::open_to_everyone(self.visibility, self.owner_locked)
            && !tokuly_video::access::is_locked_now(core, self.owner_id).await?)
    }

    /// The visibility in effect, as `live.stream.visibility_changed` names
    /// it: an open stream of a locked owner reads as FOLLOWERS.
    pub fn effective_visibility(&self) -> i32 {
        // NO_FEED and UNLISTED keep their number: a lock never widens them.
        if self.owner_locked && self.visibility == access::PUBLIC { access::FOLLOWERS } else { self.visibility }
    }

    pub fn is_live(&self) -> bool {
        self.status == LIVE
    }

    pub fn is_upcoming(&self) -> bool {
        self.status == UPCOMING
    }

    pub fn is_ended(&self) -> bool {
        self.status == ENDED
    }

    pub fn is_deleted(&self) -> bool {
        self.deleted_at.is_some()
    }

    /// Listed in the directories and in search: public, not over, not
    /// suspended, its owner not locked.
    pub fn is_discoverable(&self) -> bool {
        self.visibility == access::PUBLIC
            && !self.is_ended()
            && !self.suspended
            && !self.owner_locked
            && !self.is_deleted()
    }

    /// Path of the stream page in the web app.
    pub fn path(&self) -> tokuly_core::pages::PagePath {
        tokuly_core::pages::LIVE_STREAM.path(&self.short_id)
    }

    /// The stream's path on the media server.
    pub fn media_path(&self) -> String {
        media_path(&self.short_id)
    }

    /// Topic carrying the stream's realtime events.
    pub fn topic(&self) -> String {
        topic(self.id)
    }

    pub fn thumbnail(&self) -> Option<Image> {
        image_from_json(self.thumbnail.as_ref())
    }

    pub fn thumbnail_url(&self) -> Option<String> {
        self.thumbnail().map(|image| image.url).filter(|url| !url.is_empty())
    }

    /// The chat rules (defaults if the stored value cannot be read).
    pub fn chat_settings(&self) -> ChatSettings {
        serde_json::from_value(self.chat.clone()).unwrap_or_else(|_| default_chat_settings())
    }

    pub(crate) fn event(&self) -> StreamEvent {
        StreamEvent {
            stream_id: self.id,
            short_id: self.short_id.clone(),
            channel_id: self.channel_id,
            owner_id: self.owner_id,
            visibility: self.visibility,
            end_reason: self.end_reason,
            went_live: self.started_at.is_some(),
            taken_down: false,
        }
    }

    /// The card, given the channel's summary.
    pub fn summary_with(&self, channel: Option<ChannelSummary>) -> StreamSummary {
        StreamSummary {
            id: self.id.to_string(),
            short_id: self.short_id.clone(),
            title: self.title.clone(),
            thumbnail: self.thumbnail().into(),
            channel: channel.into(),
            status: self.status.into(),
            // A circle is never named on a card (the owner's page says it).
            visibility: tokuly_video::access::shown_visibility(self.visibility, false).into(),
            category: self.category.into(),
            game: self.game.clone(),
            viewer_count: if self.is_live() { self.viewer_count } else { 0 },
            peak_viewer_count: self.peak_viewer_count,
            like_count: self.like_count,
            scheduled_at: opt_ts(self.scheduled_at),
            started_at: opt_ts(self.started_at),
            ended_at: opt_ts(self.ended_at),
            low_latency: self.low_latency,
            adults_only: self.adults_only,
            created_at: ts(self.created_at),
            ..Default::default()
        }
    }
}

/// A stream's path on the media server.
pub fn media_path(short_id: &str) -> String {
    format!("live/{short_id}")
}

/// The short ID in a media server path, if it is a stream path.
pub fn short_id_of_path(path: &str) -> Option<&str> {
    let short_id = path.strip_prefix("live/")?;
    (short_id.len() == 11 && short_id.bytes().all(|b| b.is_ascii_alphanumeric())).then_some(short_id)
}

/// Topic carrying a stream's realtime events.
pub fn topic(stream_id: Uuid) -> String {
    format!("live:{stream_id}")
}

/// Holder under which a stream keeps its thumbnail upload alive.
pub fn holder(stream_id: Uuid) -> String {
    format!("live:stream:{stream_id}")
}

pub(crate) fn not_found() -> AppError {
    AppError::not_found("STREAM_NOT_FOUND", "stream not found")
}

// ───────────────────────────── lookups ─────────────────────────────

/// A stream by UUID or short ID, whatever its state. Callers decide who may
/// see it ([`access::can_watch`]). Deleted streams are not found.
pub async fn find(core: &Core, reference: &Ref) -> AppResult<Option<StreamRow>> {
    Ok(find_with_deleted(core, reference).await?.filter(|stream| !stream.is_deleted()))
}

/// Like [`find`], but also returns a stream that was deleted and is being
/// kept for its retention period (for reports and the purge).
pub async fn find_with_deleted(core: &Core, reference: &Ref) -> AppResult<Option<StreamRow>> {
    Ok(match reference {
        Ref::Id(id) => {
            sqlx::query_as(concat!("SELECT ", stream_columns!(), " FROM live_streams s WHERE s.id = $1"))
                .bind(id)
                .fetch_optional(&core.db)
                .await?
        }
        Ref::Short(short_id) => {
            sqlx::query_as(concat!("SELECT ", stream_columns!(), " FROM live_streams s WHERE s.short_id = $1"))
                .bind(short_id)
                .fetch_optional(&core.db)
                .await?
        }
    })
}

pub async fn find_by_id(core: &Core, stream_id: Uuid) -> AppResult<Option<StreamRow>> {
    find(core, &Ref::Id(stream_id)).await
}

/// The streams that links name, whatever their state.
pub(crate) async fn find_refs(core: &Core, refs: &Refs) -> AppResult<Vec<StreamRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        stream_columns!(),
        " FROM live_streams s WHERE s.id = ANY($1) OR s.short_id = ANY($2)"
    ))
    .bind(&refs.ids)
    .bind(&refs.short_ids)
    .fetch_all(&core.db)
    .await?)
}

/// The streams with the given IDs that were not deleted, keyed by ID.
pub async fn find_many(core: &Core, ids: &[Uuid]) -> AppResult<HashMap<Uuid, StreamRow>> {
    if ids.is_empty() {
        return Ok(HashMap::new());
    }
    find_many_in(&mut *core.db.acquire().await?, ids).await
}

/// [`find_many`] on the caller's transaction, locking nothing.
pub(crate) async fn find_many_in(conn: &mut sqlx::PgConnection, ids: &[Uuid]) -> AppResult<HashMap<Uuid, StreamRow>> {
    let rows: Vec<StreamRow> = sqlx::query_as(concat!(
        "SELECT ",
        stream_columns!(),
        " FROM live_streams s WHERE s.id = ANY($1) AND s.deleted_at IS NULL"
    ))
    .bind(ids)
    .fetch_all(conn)
    .await?;
    Ok(rows.into_iter().map(|row| (row.id, row)).collect())
}

/// A stream by what clients send as `stream_id`. A malformed reference
/// names no stream.
pub async fn find_ref(core: &Core, reference: &str) -> AppResult<Option<StreamRow>> {
    match Ref::parse(reference.trim()) {
        Ok(reference) => find(core, &reference).await,
        Err(_) => Ok(None),
    }
}

/// The stream a client named, if `viewer` may open it: `STREAM_NOT_FOUND`
/// otherwise, or that it is for adults when only that keeps them out.
pub async fn find_watchable(core: &Core, viewer: &Viewer, reference: &str) -> AppResult<StreamRow> {
    let stream = find_ref(core, reference).await?.ok_or_else(not_found)?;
    if access::can_watch_now(core, viewer, &stream.facts()).await? {
        return Ok(stream);
    }
    if access::can_watch_now(core, &viewer.of_age(), &stream.facts()).await? {
        return Err(adults_only::refused());
    }
    Err(not_found())
}

/// The stream a client named, which must belong to `owner_id`.
pub async fn find_owned(core: &Core, owner_id: Uuid, reference: &str) -> AppResult<StreamRow> {
    find_ref(core, reference).await?.filter(|stream| stream.owner_id == owner_id).ok_or_else(not_found)
}

/// The row inside a transaction, locked for the rest of it (`None` for a
/// stream that does not exist or was deleted).
pub(crate) async fn lock(tx: &mut Tx<'_>, stream_id: Uuid) -> AppResult<Option<StreamRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        stream_columns!(),
        " FROM live_streams s WHERE s.id = $1 AND s.deleted_at IS NULL FOR UPDATE"
    ))
    .bind(stream_id)
    .fetch_optional(&mut **tx)
    .await?)
}

/// The row inside a transaction, which cannot end, go away or change its
/// settings until the transaction is over: whoever does that takes [`lock`]
/// first, and waits. Others may hold it at the same time, and plain updates of
/// its counters (chat lines, viewers) go on. `None` as for [`lock`].
pub(crate) async fn hold(tx: &mut Tx<'_>, stream_id: Uuid) -> AppResult<Option<StreamRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        stream_columns!(),
        " FROM live_streams s WHERE s.id = $1 AND s.deleted_at IS NULL FOR KEY SHARE"
    ))
    .bind(stream_id)
    .fetch_optional(&mut **tx)
    .await?)
}

/// The stream of a channel that is on air, or else the next one waiting
/// with its encoder connected.
pub async fn current_of_channel(core: &Core, channel_id: Uuid) -> AppResult<Option<StreamRow>> {
    Ok(sqlx::query_as(concat!(
        "SELECT ",
        stream_columns!(),
        " FROM live_streams s WHERE s.channel_id = $1 AND (s.status = 2 OR (s.status = 1 AND s.encoder_connected))
          ORDER BY s.status DESC, s.id DESC LIMIT 1"
    ))
    .bind(channel_id)
    .fetch_optional(&core.db)
    .await?)
}

/// Cards for `rows`, in order.
pub async fn summaries(core: &Core, rows: &[StreamRow]) -> AppResult<Vec<StreamSummary>> {
    if rows.is_empty() {
        return Ok(Vec::new());
    }
    let mut channel_ids: Vec<Uuid> = rows.iter().map(|row| row.channel_id).collect();
    channel_ids.sort_unstable();
    channel_ids.dedup();
    let channels: HashMap<Uuid, ChannelSummary> = channels::summaries(core, &channel_ids).await?;
    Ok(rows.iter().map(|row| row.summary_with(channels.get(&row.channel_id).cloned())).collect())
}

pub async fn summary(core: &Core, row: &StreamRow) -> AppResult<StreamSummary> {
    Ok(summaries(core, std::slice::from_ref(row)).await?.pop().unwrap_or_default())
}

// ───────────────────────────── chat settings ─────────────────────────────

/// Chat open to every member, links allowed, stamps on.
pub fn default_chat_settings() -> ChatSettings {
    ChatSettings {
        enabled: true,
        slow_mode_seconds: 0,
        audience: ChatAudience::CHAT_AUDIENCE_EVERYONE.into(),
        min_account_age_minutes: 0,
        link_policy: LinkPolicy::LINK_POLICY_ALLOW.into(),
        stamps_enabled: true,
        ..Default::default()
    }
}

/// Checks chat rules sent by a client and fills in what was left
/// unspecified (`CHAT_SETTINGS_INVALID`).
pub fn validate_chat_settings(input: &ChatSettings) -> AppResult<ChatSettings> {
    let bad = |message: &'static str| AppError::invalid("CHAT_SETTINGS_INVALID", message);
    let audience = match input.audience.as_known() {
        Some(ChatAudience::CHAT_AUDIENCE_UNSPECIFIED) => ChatAudience::CHAT_AUDIENCE_EVERYONE,
        Some(known) => known,
        None => return Err(bad("unknown chat audience")),
    };
    let link_policy = match input.link_policy.as_known() {
        Some(LinkPolicy::LINK_POLICY_UNSPECIFIED) => LinkPolicy::LINK_POLICY_ALLOW,
        Some(known) => known,
        None => return Err(bad("unknown link policy")),
    };
    if !(0..=MAX_SLOW_MODE_SECONDS).contains(&input.slow_mode_seconds) {
        return Err(bad("slow mode is 0 to 300 seconds"));
    }
    if !(0..=MAX_CHAT_AGE_MINUTES).contains(&input.min_account_age_minutes) {
        return Err(bad("the minimum account age is 0 to 43200 minutes"));
    }
    Ok(ChatSettings {
        enabled: input.enabled,
        slow_mode_seconds: input.slow_mode_seconds,
        audience: audience.into(),
        min_account_age_minutes: if audience == ChatAudience::CHAT_AUDIENCE_MEMBERS {
            if input.min_account_age_minutes == 0 { DEFAULT_MEMBER_AGE_MINUTES } else { input.min_account_age_minutes }
        } else {
            0
        },
        link_policy: link_policy.into(),
        stamps_enabled: input.stamps_enabled,
        ..Default::default()
    })
}

pub(crate) fn chat_json(settings: &ChatSettings) -> AppResult<serde_json::Value> {
    serde_json::to_value(settings).map_err(|e| AppError::internal(anyhow::anyhow!("chat settings encode: {e}")))
}

// ───────────────────────────── stream keys ─────────────────────────────

const KEY_LABEL: &str = "live/stream-key";

pub(crate) const SEALED: tokuly_core::rekey::Sealed =
    tokuly_core::rekey::Sealed::bytes("live_streams", "stream_key_sealed", KEY_LABEL).hashed("stream_key_hash");

/// A new stream key: the secret, its sealed form and its hash.
pub(crate) fn new_stream_key(core: &Core) -> (String, Vec<u8>, String) {
    let key = tokuly_core::keys::random_token(24);
    let sealed = core.keys.seal(KEY_LABEL, key.as_bytes());
    let hash = core.keys.token_hash(&key);
    (key, sealed, hash)
}

/// Gives a stream, which `tx` holds locked, a new key. Nobody it was not told to knows it.
/// The time is the clock's, not the transaction's: that may have begun before a replacement it waited for.
pub(crate) async fn renew_key(core: &Core, tx: &mut Tx<'_>, stream_id: Uuid) -> AppResult<StreamRow> {
    key_holders::forget(tx, stream_id).await?;
    let (_, sealed, hash) = new_stream_key(core);
    Ok(sqlx::query_as(concat!(
        "UPDATE live_streams s SET stream_key_sealed = $2, stream_key_hash = $3, key_rotated_at = clock_timestamp()
         WHERE s.id = $1 RETURNING ",
        stream_columns!()
    ))
    .bind(stream_id)
    .bind(&sealed)
    .bind(&hash)
    .fetch_one(&mut **tx)
    .await?)
}

/// The stream key in the clear, for its owner.
pub(crate) fn open_stream_key(core: &Core, row: &StreamRow) -> AppResult<String> {
    core.keys
        .open(KEY_LABEL, &row.stream_key_sealed)
        .and_then(|bytes| String::from_utf8(bytes).ok())
        .ok_or_else(|| AppError::internal(anyhow::anyhow!("stream key of {} cannot be opened", row.id)))
}

/// Whether `candidate` is the stream's key.
pub fn key_matches(core: &Core, row: &StreamRow, candidate: &str) -> bool {
    // Under the previous TOKULY_SECRET too (`tokuly rekey` stores it again).
    !candidate.is_empty()
        && core
            .keys
            .token_hashes(candidate)
            .iter()
            .any(|hash| tokuly_core::keys::secure_eq(hash.as_bytes(), row.stream_key_hash.as_bytes()))
}

// ───────────────────────────── create / update / delete ─────────────────────────────

/// What a caller wants a stream to look like. `None` = default (create) or
/// leave as it is (update).
#[derive(Debug, Default)]
pub struct StreamEdit {
    pub title: Option<String>,
    pub description: Option<String>,
    pub tags: Option<Vec<String>>,
    pub category: Option<i32>,
    pub game: Option<String>,
    /// `Some(None)` removes the thumbnail.
    pub thumbnail_asset_id: Option<Option<Uuid>>,
    pub visibility: Option<i32>,
    /// With `visibility` = VISIBILITY_CIRCLE: one of the owner's circles.
    pub circle_id: Option<Uuid>,
    /// `Some(None)` removes the planned start.
    pub scheduled_at: Option<Option<Time>>,
    pub low_latency: Option<bool>,
    pub dvr_enabled: Option<bool>,
    pub auto_archive: Option<bool>,
    pub auto_start: Option<bool>,
    pub gifts_enabled: Option<bool>,
    pub adults_only: Option<bool>,
    pub chat: Option<ChatSettings>,
    /// Record where the owner goes on air (`tokuly_core::wheres`); decided when it is created.
    pub on_map: bool,
}

/// A planned start must lie in the future, at most a year ahead.
pub fn validate_schedule(at: Time) -> AppResult<Time> {
    let now = now();
    ensure!(
        at > now - chrono::Duration::minutes(1) && at <= now + chrono::Duration::days(MAX_SCHEDULE_DAYS),
        invalid,
        "SCHEDULE_INVALID",
        "the planned start must be in the future, at most a year ahead"
    );
    Ok(at)
}

/// A picture resolved from an upload of the owner.
struct Thumbnail {
    asset_id: Uuid,
    image: serde_json::Value,
}

async fn resolve_thumbnail(core: &Core, owner_id: Uuid, asset_id: Option<Uuid>) -> AppResult<Option<Thumbnail>> {
    match asset_id {
        None => Ok(None),
        Some(asset_id) => {
            let image =
                assets::require_image_json(core, asset_id, owner_id, &[AssetPurpose::ASSET_PURPOSE_THUMBNAIL]).await?;
            Ok(Some(Thumbnail { asset_id, image }))
        }
    }
}

/// Holds `owner_id` for the rest of `tx` and says how their account is now
/// ([`lock_copies::hold_account`]): the first lock of a transaction that writes
/// something whose audience follows it, on a stream or a clip.
pub(crate) async fn hold_owner(tx: &mut Tx<'_>, owner_id: Uuid, how: Hold) -> AppResult<Standing> {
    lock_copies::hold_account(tx, "live", owner_id, how).await
}

/// Creates an UPCOMING stream on `channel` (which must be the caller's).
pub async fn create(core: &Core, channel: &ChannelRow, max_open: i64, edit: StreamEdit) -> AppResult<StreamRow> {
    let title = video_validate::title(edit.title.as_deref().unwrap_or_default())?;
    let description = video_validate::description(edit.description.as_deref().unwrap_or_default())?;
    let tags = video_validate::tags(edit.tags.as_deref().unwrap_or_default())?;
    let game = video_validate::game(edit.game.as_deref().unwrap_or_default())?;
    let scheduled_at = edit.scheduled_at.flatten().map(validate_schedule).transpose()?;
    let chat = match &edit.chat {
        Some(chat) => validate_chat_settings(chat)?,
        None => default_chat_settings(),
    };
    let thumbnail = resolve_thumbnail(core, channel.owner_id, edit.thumbnail_asset_id.flatten()).await?;
    let visibility = edit.visibility.unwrap_or(access::PUBLIC);
    let circle_id = tokuly_video::access::chosen_circle(core, channel.owner_id, visibility, edit.circle_id).await?;
    let (_, sealed, hash) = new_stream_key(core);

    let stream_id = new_id();
    let art = thumbnail.as_ref().map(|t| t.asset_id);
    let shown = assets::admit(core, art.as_slice(), assets::Audience::with_visibility(visibility)).await?;
    let mut tx = core.db.begin().await?;
    let owner = hold_owner(&mut tx, channel.owner_id, Hold::Row).await?;
    // Serializes creations on one channel, so the limit holds.
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
        .bind(format!("live:streams:{}", channel.id.simple()))
        .execute(&mut *tx)
        .await?;
    let open: i64 = sqlx::query_scalar("SELECT count(*) FROM live_streams WHERE channel_id = $1 AND status < 3")
        .bind(channel.id)
        .fetch_one(&mut *tx)
        .await?;
    ensure!(
        open < max_open,
        precondition,
        "STREAM_LIMIT_REACHED",
        "a channel can have at most {max_open} streams that are not over; end or delete one first"
    );
    sqlx::query(
        "INSERT INTO live_streams (id, short_id, channel_id, owner_id, title, description, tags, category, game, thumbnail,
                                   thumbnail_asset_id, visibility, scheduled_at, low_latency, dvr_enabled, auto_archive,
                                   auto_start, gifts_enabled, chat, stream_key_sealed, stream_key_hash, suspended,
                                   circle_id, owner_locked, on_map, adults_only)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22,
                 $23, $24, $25, $26)",
    )
    .bind(stream_id)
    .bind(tokuly_core::ids::new_short_id())
    .bind(channel.id)
    .bind(channel.owner_id)
    .bind(&title)
    .bind(&description)
    .bind(&tags)
    .bind(edit.category.unwrap_or(0))
    .bind(&game)
    .bind(thumbnail.as_ref().map(|t| &t.image))
    .bind(thumbnail.as_ref().map(|t| t.asset_id))
    .bind(visibility)
    .bind(scheduled_at)
    .bind(edit.low_latency.unwrap_or(true))
    .bind(edit.dvr_enabled.unwrap_or(true))
    .bind(edit.auto_archive.unwrap_or(true))
    .bind(edit.auto_start.unwrap_or(true))
    .bind(edit.gifts_enabled.unwrap_or(true))
    .bind(chat_json(&chat)?)
    .bind(&sealed)
    .bind(&hash)
    .bind(owner.suspended)
    .bind(circle_id)
    .bind(owner.locked)
    .bind(edit.on_map)
    .bind(edit.adults_only.unwrap_or(false))
    .execute(&mut *tx)
    .await?;
    text_links::posted(&mut tx, &TEXTS, stream_id, &description).await?;
    if let Some(thumbnail) = &thumbnail {
        assets::attach(&mut *tx, thumbnail.asset_id, &holder(stream_id), shown).await?;
    }
    let row = lock(&mut tx, stream_id).await?.ok_or_else(not_found)?;
    search::sync_stream(&mut tx, &row, Some(channel)).await?;
    tx.commit().await?;
    Ok(row)
}

/// Emits `live.stream.visibility_changed` for `row` as it is now (in the
/// transaction that changed it). `visible_to`: who besides the owner may
/// still watch it (`None`: everyone).
pub(crate) async fn emit_visibility_changed_in(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    row: &StreamRow,
    visible_to: Option<Vec<Uuid>>,
) -> AppResult<()> {
    let changed_at: Time = sqlx::query_scalar("SELECT clock_timestamp()").fetch_one(&mut **tx).await?;
    let mut stream = row.event();
    stream.visibility = row.effective_visibility();
    let payload = crate::events::StreamVisibilityChanged { stream, visible_to, changed_at };
    tokuly_core::events::emit(
        &mut **tx,
        crate::events::STREAM_VISIBILITY_CHANGED,
        Key::of("stream", row.id),
        Some(row.owner_id),
        &payload,
    )
    .await
}

/// Who besides the owner is in `audience` of `owner_id`'s streams (`None`:
/// everyone), read from the social graph. Sorted.
pub async fn audience_members(core: &Core, owner_id: Uuid, audience: ContentAudience) -> AppResult<Option<Vec<Uuid>>> {
    Ok(match audience {
        ContentAudience::Public => None,
        ContentAudience::Private => Some(Vec::new()),
        audience => {
            let mut members = graph::audience_member_ids(core, owner_id, audience).await?;
            members.sort_unstable();
            Some(members)
        }
    })
}

/// Applies `edit` to a stream of its owner. The schedule and `auto_start`
/// only change while the stream is upcoming.
pub async fn update(core: &Core, stream: &StreamRow, edit: StreamEdit) -> AppResult<StreamRow> {
    let title = edit.title.as_deref().map(video_validate::title).transpose()?;
    let description = edit.description.as_deref().map(video_validate::description).transpose()?;
    let tags = edit.tags.as_deref().map(video_validate::tags).transpose()?;
    let game = edit.game.as_deref().map(video_validate::game).transpose()?;
    let scheduled_at = match edit.scheduled_at {
        Some(Some(at)) => Some(Some(validate_schedule(at)?)),
        other => other,
    };
    let thumbnail = match edit.thumbnail_asset_id {
        Some(asset_id) => Some(resolve_thumbnail(core, stream.owner_id, asset_id).await?),
        None => None,
    };
    // Read before the transaction: inside it, nothing asks the pool for a
    // second connection.
    let channel = channels::find_by_id(core, stream.channel_id).await?;
    let circle_id = match edit.visibility {
        Some(visibility) => {
            tokuly_video::access::chosen_circle(core, stream.owner_id, visibility, edit.circle_id).await?
        }
        None => stream.circle_id,
    };
    let planned = match edit.visibility {
        Some(visibility) => {
            let audience = access::audience(visibility, circle_id, stream.owner_locked);
            Some((audience, audience_members(core, stream.owner_id, audience).await?))
        }
        None => None,
    };

    let viewers = assets::Audience::with_visibility(edit.visibility.unwrap_or(stream.visibility));
    if edit.visibility.is_some() {
        let leaving = thumbnail.as_ref().and(stream.thumbnail_asset_id);
        assets::admit_held_by(core, &holder(stream.id), leaving.as_slice(), viewers).await?;
    }
    let art = thumbnail.as_ref().and_then(|t| t.as_ref()).map(|t| t.asset_id);
    assets::admit(core, art.as_slice(), viewers).await?;

    let mut tx = core.db.begin().await?;
    let current = lock(&mut tx, stream.id).await?.ok_or_else(not_found)?;
    if scheduled_at.is_some() || edit.auto_start.is_some() {
        ensure!(
            current.is_upcoming(),
            precondition,
            "STREAM_ALREADY_STARTED",
            "the schedule and auto-start can only change before the stream is on air"
        );
    }
    sqlx::query(
        "UPDATE live_streams SET
             title = COALESCE($2, title), description = COALESCE($3, description), tags = COALESCE($4, tags),
             category = COALESCE($5, category), game = COALESCE($6, game), visibility = COALESCE($7, visibility),
             low_latency = COALESCE($8, low_latency), dvr_enabled = COALESCE($9, dvr_enabled),
             auto_archive = COALESCE($10, auto_archive), auto_start = COALESCE($11, auto_start),
             gifts_enabled = COALESCE($12, gifts_enabled),
             circle_id = CASE WHEN $7 IS NULL THEN circle_id ELSE $13 END
         WHERE id = $1",
    )
    .bind(stream.id)
    .bind(&title)
    .bind(&description)
    .bind(&tags)
    .bind(edit.category)
    .bind(&game)
    .bind(edit.visibility)
    .bind(edit.low_latency)
    .bind(edit.dvr_enabled)
    .bind(edit.auto_archive)
    .bind(edit.auto_start)
    .bind(edit.gifts_enabled)
    .bind(circle_id)
    .execute(&mut *tx)
    .await?;
    if let Some(description) = &description {
        text_links::edited(&mut tx, &TEXTS, stream.id, description).await?;
    }
    adults_only::mark_by_owner(&mut tx, MARKS, SUBJECT, stream.id, edit.adults_only).await?;
    if let Some(scheduled_at) = scheduled_at {
        sqlx::query("UPDATE live_streams SET scheduled_at = $2 WHERE id = $1")
            .bind(stream.id)
            .bind(scheduled_at)
            .execute(&mut *tx)
            .await?;
    }
    // The visibility under the lock, which another edit may have changed since.
    let viewers = assets::Audience::with_visibility(edit.visibility.unwrap_or(current.visibility));
    let shown = assets::Shown::as_admitted(viewers);
    if let Some(thumbnail) = thumbnail {
        let holder = holder(stream.id);
        let picture = thumbnail.as_ref().map(|thumbnail| thumbnail.asset_id);
        assets::replace(&mut tx, &holder, picture.as_slice(), shown).await?;
        sqlx::query("UPDATE live_streams SET thumbnail = $2, thumbnail_asset_id = $3 WHERE id = $1")
            .bind(stream.id)
            .bind(thumbnail.as_ref().map(|t| &t.image))
            .bind(thumbnail.as_ref().map(|t| t.asset_id))
            .execute(&mut *tx)
            .await?;
    }
    if edit.visibility.is_some() {
        assets::set_shown(&mut tx, &holder(stream.id), shown).await?;
    }
    let updated = lock(&mut tx, stream.id).await?.ok_or_else(not_found)?;
    search::sync_stream(&mut tx, &updated, channel.as_ref()).await?;
    let (was, now) = (current.audience(current.owner_locked), updated.audience(updated.owner_locked));
    if let Some((planned, members)) = planned
        && was != now
    {
        // Another change in between: name nobody (withdraws too much, never too little).
        let visible_to = if planned == now {
            members.map(|members| tokuly_core::events::bounded_audience(members, None))
        } else {
            Some(Vec::new())
        };
        emit_visibility_changed_in(&mut tx, &updated, visible_to).await?;
    }
    tx.commit().await?;
    Ok(updated)
}

/// The upload of a deleted clip, to be removed after the deletion committed.
#[derive(Debug, Clone, Copy)]
pub struct AssetRemoval {
    pub asset_id: Uuid,
    /// The upload's owner: it is removed unless something else still holds
    /// it. `None` removes it regardless (takedowns).
    pub owner_id: Option<Uuid>,
}

/// What is left to do once a deletion has committed.
#[derive(Debug, Default)]
pub struct Aftermath {
    /// Short IDs of streams whose recordings can go.
    pub recordings: Vec<String>,
    /// Uploads of deleted clips.
    pub assets: Vec<AssetRemoval>,
    /// Streams that are gone: their audience is forgotten and an encoder
    /// still publishing is disconnected.
    pub streams: Vec<StreamRow>,
}

impl Aftermath {
    pub fn merge(&mut self, other: Aftermath) {
        self.recordings.extend(other.recordings);
        self.assets.extend(other.assets);
        self.streams.extend(other.streams);
    }
}

/// Deletes a stream inside `tx`: it is gone for everyone from now on. Its
/// reminders, its thumbnail hold and the clips that were cut from the stream
/// itself go at once (clips of its archive video stay with the video). The
/// row and its chat stay until the retention period is over
/// ([`purge_deleted`]), so that what was said in the stream can still be
/// reported and judged. The caller ends a stream that is on air first.
/// `actor` is who caused it (`None` for the system); `taken_down` says a
/// moderator did, and its clips go as taken down. Run the returned
/// [`Aftermath`] ([`crate::Live::clean_up`]) once the transaction has
/// committed.
pub async fn delete_in(
    tx: &mut Tx<'_>,
    stream: &StreamRow,
    actor: Option<Uuid>,
    taken_down: bool,
) -> AppResult<Aftermath> {
    let mut aftermath = Aftermath { recordings: vec![stream.short_id.clone()], ..Default::default() };
    // The stream before its clips, as the archive job locks them.
    sqlx::query("SELECT 1 FROM live_streams WHERE id = $1 FOR UPDATE").bind(stream.id).execute(&mut **tx).await?;
    let orphans: Vec<crate::clips::ClipRow> = sqlx::query_as(concat!(
        "SELECT ",
        crate::clips::clip_columns!(),
        " FROM live_clips c WHERE c.stream_id = $1 AND c.video_id IS NULL ORDER BY c.id FOR UPDATE"
    ))
    .bind(stream.id)
    .fetch_all(&mut **tx)
    .await?;
    for clip in &orphans {
        aftermath.assets.extend(crate::clips::delete_in(tx, clip, actor, taken_down).await?);
    }
    assets::detach_holder(tx, &holder(stream.id)).await?;
    sqlx::query("DELETE FROM live_reminders WHERE stream_id = $1").bind(stream.id).execute(&mut **tx).await?;
    sqlx::query(
        "UPDATE live_streams SET deleted_at = now(), thumbnail = NULL, thumbnail_asset_id = NULL, pinned_message_id = NULL,
                -- A deleted stream is not archived any more (an archive that exists stays, as a video,
                -- unless a moderator took the stream down: see `Live::take_down_archive`).
                archive_status = CASE WHEN archive_video_id IS NULL THEN $2 ELSE archive_status END
         WHERE id = $1 AND deleted_at IS NULL",
    )
    .bind(stream.id)
    .bind(ARCHIVE_NONE)
    .execute(&mut **tx)
    .await?;
    outbound::unindex(&mut **tx, "live", stream.id).await?;
    let deleted = StreamEvent { taken_down, ..stream.event() };
    core_events::emit(&mut **tx, STREAM_DELETED, Key::of("stream", stream.id), actor, &deleted).await?;
    aftermath.streams.push(stream.clone());
    Ok(aftermath)
}

/// Erases a stream for good, with its chat, polls and samples (an account
/// is being erased, or the retention period of a deleted stream is over).
/// Returns whether it was still there.
///
/// Only now is `subject.deleted` emitted, for the stream and for every chat
/// line on it: a deleted stream stays reportable while it is kept, and so
/// do the comments on it.
pub async fn erase_in(tx: &mut Tx<'_>, stream_id: Uuid) -> AppResult<bool> {
    let present: Option<Uuid> = sqlx::query_scalar("SELECT id FROM live_streams WHERE id = $1 FOR UPDATE")
        .bind(stream_id)
        .fetch_optional(&mut **tx)
        .await?;
    if present.is_none() {
        return Ok(false);
    }
    crate::chat::announce_erased_chat(tx, stream_id).await?;
    sqlx::query("DELETE FROM live_streams WHERE id = $1").bind(stream_id).execute(&mut **tx).await?;
    outbound::subject_deleted(&mut **tx, SubjectType::SUBJECT_TYPE_LIVE_STREAM, stream_id).await?;
    Ok(true)
}

/// Erases the streams that were deleted more than `retention_days` ago,
/// each in its own transaction (a long chat makes a large one). The clock
/// starts at the deletion, not at the stream's creation: a report filed
/// about an old stream just before it was deleted can still be acted on.
/// Returns how many were erased.
pub async fn purge_deleted(core: &Core, retention_days: i32) -> AppResult<u64> {
    let expired: Vec<Uuid> = sqlx::query_scalar(
        "SELECT id FROM live_streams WHERE deleted_at IS NOT NULL AND deleted_at < now() - make_interval(days => $1)
         ORDER BY id",
    )
    .bind(retention_days)
    .fetch_all(&core.db)
    .await?;
    let mut erased = 0;
    let mut turns = Turns::new("erasing a deleted stream");
    for stream_id in expired {
        let went = async {
            let mut tx = core.db.begin().await?;
            let gone = erase_in(&mut tx, stream_id).await?;
            tx.commit().await?;
            Ok(gone)
        };
        erased += u64::from(turns.took(stream_id, went.await).unwrap_or(false));
    }
    turns.end().map(|()| erased)
}

/// Subject of notifications and activity entries about a stream.
pub(crate) const SUBJECT: SubjectType = SubjectType::SUBJECT_TYPE_LIVE_STREAM;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn media_paths_round_trip_and_reject_everything_else() {
        assert_eq!(media_path("abcDEF12345"), "live/abcDEF12345");
        assert_eq!(short_id_of_path("live/abcDEF12345"), Some("abcDEF12345"));
        for path in ["live/short", "live/abcDEF12345/x", "other/abcDEF12345", "live/abc-EF12345", "abcDEF12345", ""] {
            assert_eq!(short_id_of_path(path), None, "{path}");
        }
    }

    #[test]
    fn chat_settings_are_normalized() {
        let defaults = default_chat_settings();
        assert!(defaults.enabled && defaults.stamps_enabled);
        // Everything unspecified: open chat, links allowed.
        let settings = validate_chat_settings(&ChatSettings { enabled: true, ..Default::default() }).unwrap();
        assert_eq!(settings.audience, ChatAudience::CHAT_AUDIENCE_EVERYONE);
        assert_eq!(settings.link_policy, LinkPolicy::LINK_POLICY_ALLOW);
        // MEMBERS without an age asks for a day; the age means nothing for other audiences.
        let members = validate_chat_settings(&ChatSettings {
            audience: ChatAudience::CHAT_AUDIENCE_MEMBERS.into(),
            ..Default::default()
        })
        .unwrap();
        assert_eq!(members.min_account_age_minutes, DEFAULT_MEMBER_AGE_MINUTES);
        let subscribers = validate_chat_settings(&ChatSettings {
            audience: ChatAudience::CHAT_AUDIENCE_SUBSCRIBERS.into(),
            min_account_age_minutes: 5,
            ..Default::default()
        })
        .unwrap();
        assert_eq!(subscribers.min_account_age_minutes, 0);
        for bad in [
            ChatSettings { slow_mode_seconds: 301, ..Default::default() },
            ChatSettings { slow_mode_seconds: -1, ..Default::default() },
            ChatSettings { min_account_age_minutes: MAX_CHAT_AGE_MINUTES + 1, ..Default::default() },
            ChatSettings { audience: buffa::EnumValue::from(99), ..Default::default() },
            ChatSettings { link_policy: buffa::EnumValue::from(99), ..Default::default() },
        ] {
            assert_eq!(validate_chat_settings(&bad).unwrap_err().reason, "CHAT_SETTINGS_INVALID");
        }
    }

    #[test]
    fn schedules_must_be_ahead_but_not_too_far() {
        assert!(validate_schedule(now() + chrono::Duration::hours(1)).is_ok());
        assert_eq!(validate_schedule(now() - chrono::Duration::hours(1)).unwrap_err().reason, "SCHEDULE_INVALID");
        assert_eq!(validate_schedule(now() + chrono::Duration::days(400)).unwrap_err().reason, "SCHEDULE_INVALID");
    }
}
