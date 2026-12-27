//! Event topics and payloads of the emoji domain (see `docs/domains/emoji.md`).
use serde::{Deserialize, Serialize};
use tokuly_core::jobs::{JobKind, Kind, Retries};
use uuid::Uuid;

// ── emitted ──

/// An emoji left the catalogue. Payload: [`EmojiRemoved`].
pub const EMOJI_REMOVED: &str = "emoji.emoji.removed";

/// Why an emoji left the catalogue.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RemovedBecause {
    /// A moderator disabled it; it may come back.
    Disabled,
    /// A report against it was upheld (`admin.content.removed`); disabled.
    TakenDown,
    /// A moderator deleted it.
    Deleted,
    /// Its upload was deleted by force; the emoji is gone with it.
    AssetDeleted,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EmojiRemoved {
    pub emoji_id: Uuid,
    pub name: String,
    pub author_id: Option<Uuid>,
    pub because: RemovedBecause,
}

// ── consumed ──

pub const USER_DELETED: &str = "identity.user.deleted";
pub const ASSET_READY: &str = "media.asset.ready";
pub const ASSET_FAILED: &str = "media.asset.failed";
pub const ASSET_DELETED: &str = "media.asset.deleted";
pub const CONTENT_REMOVED: &str = "admin.content.removed";

/// `media.asset.*`: the fields the emoji domain reads.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AssetEvent {
    pub asset_id: Uuid,
    /// `tokuly.media.v1.AssetPurpose`; 0 when the producer did not say.
    #[serde(default)]
    pub purpose: i32,
}

/// `admin.content.removed`: a moderator took content down. The emoji domain
/// acts on custom emoji and ignores everything else.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContentRemoved {
    /// `tokuly.common.v1.SubjectType`.
    pub subject_type: i32,
    pub subject_id: Uuid,
    #[serde(default)]
    pub reason: String,
    #[serde(default)]
    pub moderator_id: Option<Uuid>,
}

// ── jobs ──

/// Reads an uploaded pack and starts importing its entries.
pub struct ReadPack;

impl Kind for ReadPack {
    type Payload = ImportJob;
    const KIND: JobKind = JobKind::worker("emoji.import");
    const RETRIES: Retries = Retries { tries: 3, ..Retries::DEFAULT };

    fn key(job: &ImportJob) -> Option<String> {
        Some(job.import_id.to_string())
    }
}

/// Writes the catalogue to a ZIP.
pub struct WritePack;

impl Kind for WritePack {
    type Payload = ExportJob;
    const KIND: JobKind = JobKind::worker("emoji.export");
    const RETRIES: Retries = Retries { tries: 3, ..Retries::DEFAULT };

    fn key(job: &ExportJob) -> Option<String> {
        Some(job.export_id.to_string())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImportJob {
    pub import_id: Uuid,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExportJob {
    pub export_id: Uuid,
}
