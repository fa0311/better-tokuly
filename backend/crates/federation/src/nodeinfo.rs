//! NodeInfo 2.1: what this server says of itself to other servers and to
//! fediverse directories (`/.well-known/nodeinfo`, `/nodeinfo/2.1`). The
//! documents are built with `actpub-nodeinfo`, which follows the published
//! schemas; nothing of them is written by hand.
//!
//! Only what federation shows anyway: the software and its version, that it
//! speaks ActivityPub, how many accounts take part (federate now) and how
//! many notes they published. No activity figures, nothing of accounts that
//! do not federate. Served only while the server federates.
//!
//! The two numbers are of the whole server and up to [`USAGE_KEPT`] old. They
//! are counted anew then, not stored with every change: each note published
//! would wait for the one row that has the number.
use std::time::Duration;

use actpub_nodeinfo::{Discovery, NodeInfo, Protocol, Software, Usage, UserCount, Version};
use tokuly_core::{
    cache::{Json, Loaded, ReadThrough},
    prelude::*,
};

use crate::Federation;

/// How long the numbers are kept. Directories ask every few hours; Misskey
/// keeps its document as long, Mastodon three times as long.
const USAGE_KEPT: Duration = Duration::from_secs(600);
const CACHE_TIMEOUT: Duration = Duration::from_millis(500);

impl Federation {
    /// `/.well-known/nodeinfo`: where the document is.
    pub(crate) fn nodeinfo_discovery(&self) -> AppResult<Discovery> {
        let href = url::Url::parse(&self.urls.nodeinfo()).map_err(|e| AppError::internal(anyhow::anyhow!("{e}")))?;
        Ok(Discovery::for_version(Version::V2_1, href))
    }

    /// `/nodeinfo/2.1`.
    pub(crate) async fn nodeinfo(&self) -> AppResult<NodeInfo> {
        let kept = ReadThrough::new(self.core.cache.clone(), "nodeinfo", CACHE_TIMEOUT);
        let Json((accounts, notes)): Json<(i64, i64)> = kept
            .get_or_load("federation:nodeinfo:usage", async || {
                let counted = sqlx::query_as(
                    "SELECT (SELECT count(*) FROM federation_accounts WHERE enabled),
                            (SELECT count(*) FROM federation_notes WHERE state = 'published')",
                )
                .fetch_one(&self.core.db)
                .await?;
                Ok::<_, AppError>(Loaded::keep_for(Json(counted), USAGE_KEPT))
            })
            .await?;
        let usage =
            Usage::new(UserCount::default().with_total(accounts.max(0) as u64)).with_local_posts(notes.max(0) as u64);
        Ok(NodeInfo::builder(Version::V2_1, Software::new("tokuly", env!("CARGO_PKG_VERSION")))
            .protocol(Protocol::ActivityPub)
            // Accounts are made in the app, not through the fediverse.
            .open_registrations(false)
            .usage(usage)
            .build())
    }
}
