//! Events the media domain emits, and the realtime pushes that mirror them.
//!
//! | Topic | When |
//! |---|---|
//! | `media.asset.playable` | a short video can be attached and plays; `ready` follows |
//! | `media.asset.ready` | processing finished, everything of the asset is there |
//! | `media.asset.failed` | the upload was rejected or could not be processed |
//! | `media.asset.deleted` | the owner (or account deletion) removed the asset |
//! | `media.asset.flagged` | screening asks for a moderation case ([`AssetFlagged`]) |
//! | `media.asset.hold_changed` | the files of an asset are to move: held, given back, withdrawn, narrowed ([`AssetRef`]); consumed here |
//! | `media.asset.put_away` | the files of an asset that still exists have left their public addresses ([`AssetRef`]) |
//!
//! The first four carry an [`AssetEvent`]. Realtime: every state or progress change
//! is pushed as `MediaEvent.asset_updated` to the owner, and to the topic
//! [`asset_topic`] once others may know of the asset.
use serde::{Deserialize, Serialize};
use sqlx::PgConnection;
use tokuly_core::{events, prelude::*};
use tokuly_proto::media::MediaEvent;

use crate::assets::AssetRow;

pub const ASSET_PLAYABLE: &str = "media.asset.playable";
pub const ASSET_READY: &str = "media.asset.ready";
pub const ASSET_FAILED: &str = "media.asset.failed";
pub const ASSET_DELETED: &str = "media.asset.deleted";
pub const ASSET_FLAGGED: &str = "media.asset.flagged";
pub const ASSET_HOLD_CHANGED: &str = "media.asset.hold_changed";
/// For whoever caches the public bucket for longer than its headers say: what
/// `media.asset.deleted` is for a deleted asset, sent once the files are gone.
pub const ASSET_PUT_AWAY: &str = "media.asset.put_away";

/// Consumed, from admin: a takedown, and a case decided without one
/// ([`Decided`]). Only those about an upload (`SUBJECT_TYPE_UPLOAD`) are ours.
pub const CONTENT_REMOVED: &str = "admin.content.removed";
pub const CONTENT_RELEASED: &str = "admin.content.released";

/// Screening found something a moderator has to decide.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AssetFlagged {
    pub asset_id: Uuid,
    /// Missing when the upload is shown without its uploader's name.
    pub owner_id: Option<Uuid>,
    /// `tokuly.media.v1.AssetKind` as its number.
    pub kind: i32,
    /// It is on the operator's list of known hashes.
    pub matched: bool,
    /// It is withheld until the case is decided.
    pub held: bool,
    /// Showing it openly was refused, and is until the case is decided; the
    /// chosen people who saw it before still do.
    pub refused: bool,
    /// It was handed in with a report ([`crate::assets::hand_in`]): it is the
    /// case of that report that this is about, not one about the upload.
    #[serde(default)]
    pub evidence: bool,
    /// The classifier and its scores, when it was asked.
    pub model: String,
    pub sexual: Option<f32>,
    pub violence: Option<f32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AssetRef {
    pub asset_id: Uuid,
}

/// Our view of [`CONTENT_REMOVED`] and [`CONTENT_RELEASED`].
#[derive(Debug, Clone, Deserialize)]
pub struct Decided {
    /// `tokuly.common.v1.SubjectType`.
    pub subject_type: i32,
    pub subject_id: Uuid,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AssetEvent {
    pub asset_id: Uuid,
    pub owner_id: Uuid,
    /// `tokuly.media.v1.AssetPurpose` as its number.
    pub purpose: i32,
    /// `tokuly.media.v1.AssetKind` as its number.
    pub kind: i32,
    /// Failure reason; only set on `media.asset.failed`.
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub error: String,
}

impl AssetEvent {
    /// `None` for a file of another server: no domain has it, so none is told.
    pub fn of(row: &AssetRow) -> Option<Self> {
        Some(Self {
            asset_id: row.id,
            owner_id: row.owner_id?,
            purpose: row.purpose,
            kind: row.kind,
            error: row.error.clone(),
        })
    }
}

/// What an [`AssetEvent`] tells of.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Became {
    Playable,
    Ready,
    Failed,
    Deleted,
}

/// Tells the other domains what became of an asset, in the transaction that made it so.
pub(crate) async fn tell(conn: &mut PgConnection, became: Became, row: &AssetRow) -> AppResult<()> {
    let Some(event) = AssetEvent::of(row) else { return Ok(()) };
    let topic = match became {
        Became::Playable => ASSET_PLAYABLE,
        Became::Ready => ASSET_READY,
        Became::Failed => ASSET_FAILED,
        Became::Deleted => ASSET_DELETED,
    };
    events::emit(conn, topic, Key::of("asset", row.id), row.owner_id, &event).await
}

/// Realtime topic carrying the processing progress of one asset.
pub fn asset_topic(asset_id: Uuid) -> String {
    format!("asset:{asset_id}")
}

/// Wakes the owner's `WatchAsset` streams. Not a realtime topic: no client can
/// subscribe to it, so it also says that something changed about an upload
/// nobody else may know of.
pub(crate) fn wake_subject(asset_id: Uuid) -> String {
    format!("sys.media.asset.{asset_id}")
}

/// Pushes the asset's current state to its owner and to the asset topic.
/// Topic subscribers may be anyone who knows the ID (e.g. the recipient of a
/// message whose attachment is still processing), so they get the public view,
/// and only what `GetAsset` would not hide from them: nothing of an upload that
/// waits for its check or is held ([`AssetRow::is_shown_to_others`]).
pub(crate) async fn push_update(core: &Core, row: &AssetRow) {
    let Some(owner_id) = row.owner_id else { return };
    let owner_view = MediaEvent { event: Some(row.to_proto().into()), ..Default::default() };
    core.rt.notify_user(owner_id, &owner_view).await;
    if let Err(error) = core.bus.publish(wake_subject(row.id), "").await {
        tracing::debug!(asset_id = %row.id, %error, "the watchers of an upload look again by themselves");
    }
    if !row.is_shown_to_others() {
        return;
    }
    let public_view = MediaEvent { event: Some(row.to_public_proto().into()), ..Default::default() };
    core.rt.notify_topic(&asset_topic(row.id), &public_view).await;
}
