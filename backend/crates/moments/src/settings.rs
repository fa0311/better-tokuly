//! Per-account settings. Whether what is posted shows where it was posted
//! is one setting for every kind of thing, in the account's privacy settings
//! (`PrivacySettings.share_posts_on_map`).
use std::time::Duration;

use tokuly_core::prelude::*;
use tokuly_proto::moments::{MomentAudience, MomentSettings, UpdateMomentSettingsRequest};

use crate::{Moments, model::audience};

#[derive(Debug, Clone, Copy, PartialEq, Eq, sqlx::FromRow)]
pub(crate) struct Settings {
    pub audience: i16,
    pub prompts: bool,
}

impl Settings {
    /// What an account without a row gets.
    const DEFAULT: Self = Self { audience: audience::FRIENDS, prompts: true };

    pub fn to_proto(self) -> MomentSettings {
        MomentSettings { audience: audience_enum(self.audience).into(), prompts: self.prompts, ..Default::default() }
    }
}

pub(crate) fn audience_enum(stored: i16) -> MomentAudience {
    if stored == audience::CLOSE_FRIENDS {
        MomentAudience::MOMENT_AUDIENCE_CLOSE_FRIENDS
    } else {
        MomentAudience::MOMENT_AUDIENCE_FRIENDS
    }
}

impl Moments {
    pub(crate) async fn settings_of(&self, user_id: Uuid) -> AppResult<Settings> {
        let stored: Option<Settings> =
            sqlx::query_as("SELECT audience, prompts FROM moment_settings WHERE user_id = $1")
                .bind(user_id)
                .fetch_optional(&self.core.db)
                .await?;
        Ok(stored.unwrap_or(Settings::DEFAULT))
    }

    pub(crate) async fn update_settings(
        &self,
        user_id: Uuid,
        request: UpdateMomentSettingsRequest,
    ) -> AppResult<Settings> {
        self.core.cache.rate_limit(&format!("moments-settings:{user_id}"), 30, Duration::from_secs(3600)).await?;
        let audience = match request.audience.as_known() {
            Some(MomentAudience::MOMENT_AUDIENCE_UNSPECIFIED) => None,
            Some(chosen) => Some(chosen as i16),
            None => bail!(invalid, "INVALID_AUDIENCE", "unknown audience"),
        };
        Ok(sqlx::query_as(
            "INSERT INTO moment_settings (user_id, audience, prompts)
             VALUES ($1, coalesce($2, 1), coalesce($3, true))
             ON CONFLICT (user_id) DO UPDATE SET
                 audience = coalesce($2, moment_settings.audience),
                 prompts = coalesce($3, moment_settings.prompts)
             RETURNING audience, prompts",
        )
        .bind(user_id)
        .bind(audience)
        .bind(request.prompts)
        .fetch_one(&self.core.db)
        .await?)
    }
}
