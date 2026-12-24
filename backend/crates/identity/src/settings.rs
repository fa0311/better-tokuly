//! Per-account settings.
//!
//! Settings are stored as proto JSON in `users.privacy` / `users.appearance`.
//! A missing group falls back to [`default_privacy`] / [`default_appearance`].
//! A group stored before a setting came lacks that one: where its zero value is
//! not the default, [`with_later_settings`] says what it means.
//!
//! Accounts under 18 start with [`minor_defaults`] (stored, see
//! [`crate::age`]). The settings are what the person chose; how far they
//! reach toward whom, age included, is decided by the reach policy
//! (`tokuly_social::reach`), never by reading an audience here alone.
use buffa::Message as _;
use chrono::{NaiveDate, Utc};
use tokuly_core::{events, prelude::*};
use tokuly_proto::{
    common::Visibility,
    identity::{
        AppearanceChange, AppearanceSettings, Audience, PrivacyChange, PrivacySettings, Settings, ThemeColors,
        UpdateSettingsRequest,
    },
};

use crate::maintenance::UserRef;

pub fn default_privacy() -> PrivacySettings {
    PrivacySettings {
        friend_requests_from: Audience::AUDIENCE_EVERYONE.into(),
        friend_list_visible_to: Audience::AUDIENCE_FRIENDS.into(),
        footprints_visible_to: Audience::AUDIENCE_FRIENDS.into(),
        discoverable_to: Audience::AUDIENCE_EVERYONE.into(),
        follows_from: Audience::AUDIENCE_EVERYONE.into(),
        group_joins_from: Audience::AUDIENCE_EVERYONE.into(),
        disappearing_messages_from: Audience::AUDIENCE_EVERYONE.into(),
        nearby_discoverable: true,
        share_battery: true,
        share_activity: true,
        share_online_status: true,
        share_place_labels: true,
        share_now_playing: true,
        location_history_days: 0,
        record_history: true,
        share_views: true,
        direct_messages_from: Audience::AUDIENCE_FRIENDS.into(),
        calls_from: Audience::AUDIENCE_FRIENDS.into(),
        default_note_visibility: Visibility::VISIBILITY_PUBLIC.into(),
        birthday_visible_to: Audience::AUDIENCE_NOBODY.into(),
        birthday_show_year: false,
        share_posts_on_map: true,
        ..Default::default()
    }
}

/// `privacy` with the defaults of an account under 18 in place: notes for
/// followers at most, not discoverable by strangers nearby until they turn
/// it on; where they are not put on what they post; the year of the birthday
/// not shown to everyone. Discovery and
/// friend requests stay as they are: the reach policy lets other minors in
/// and keeps adults to friends of friends. The defaults only narrow: what
/// `privacy` already keeps tighter stays.
pub fn minor_defaults(privacy: PrivacySettings) -> PrivacySettings {
    let birthday_show_year =
        privacy.birthday_show_year && crate::birthdays::audience_of(&privacy) != Audience::AUDIENCE_EVERYONE;
    let default_note_visibility = match privacy.default_note_visibility.as_known() {
        Some(Visibility::VISIBILITY_FRIENDS | Visibility::VISIBILITY_PRIVATE) => privacy.default_note_visibility,
        _ => Visibility::VISIBILITY_FOLLOWERS.into(),
    };
    PrivacySettings {
        birthday_show_year,
        default_note_visibility,
        nearby_discoverable: false,
        share_posts_on_map: false,
        ..privacy
    }
}

/// The privacy settings an account signs up with: the defaults, or for a
/// minor (by the age on the day of sign-up) [`minor_defaults`], stored as-is
/// so they stay when the account comes of age. An empty object (adults)
/// means "the defaults".
pub fn sign_up_privacy(minor: bool) -> serde_json::Value {
    if !minor {
        return serde_json::json!({});
    }
    serde_json::to_value(minor_defaults(default_privacy())).unwrap_or_else(|_| serde_json::json!({}))
}

/// The account lets anyone find it (`discoverable_to` everyone). Whether a
/// given person does is the reach policy's question.
pub fn findable_by_anyone(privacy: &PrivacySettings) -> bool {
    privacy.discoverable_to.as_known() == Some(Audience::AUDIENCE_EVERYONE)
}

/// The account may be suggested to friends of its friends.
pub fn findable_by_friends_of_friends(privacy: &PrivacySettings) -> bool {
    matches!(
        privacy.discoverable_to.as_known(),
        Some(Audience::AUDIENCE_EVERYONE | Audience::AUDIENCE_FRIENDS_OF_FRIENDS)
    )
}

pub fn default_appearance() -> AppearanceSettings {
    AppearanceSettings {
        theme: "system".into(),
        map_style: "tokuly".into(),
        accent_color: "#7c5cff".into(),
        dopamine_level: 3,
        sounds: true,
        haptics: true,
        distance_unit: "km".into(),
        autoplay: true,
        ..Default::default()
    }
}

/// An empty JSON object means "never customized".
fn is_unset(value: &serde_json::Value) -> bool {
    value.as_object().is_none_or(|o| o.is_empty())
}

pub fn privacy_from_json(value: &serde_json::Value) -> PrivacySettings {
    if is_unset(value) {
        return default_privacy();
    }
    serde_json::from_value(with_later_settings(value)).unwrap_or_else(|_| default_privacy())
}

/// What settings stored before a setting came mean for it.
///
/// - `discoverable_to` was the switch `discoverable` (left out of the JSON
///   when off): on means everyone, off nobody.
/// - `follows_from`: everyone could follow.
/// - `group_joins_from`: groups had no links; everyone, as an account starts.
/// - `disappearing_messages_from`: no message disappeared; everyone, as an account starts.
fn with_later_settings(value: &serde_json::Value) -> serde_json::Value {
    let mut value = value.clone();
    if let Some(fields) = value.as_object_mut() {
        let on = fields.remove("discoverable").is_some_and(|on| on.as_bool() == Some(true));
        if !fields.contains_key("discoverableTo") {
            let audience = if on { "AUDIENCE_EVERYONE" } else { "AUDIENCE_NOBODY" };
            fields.insert("discoverableTo".into(), audience.into());
        }
        for later in ["followsFrom", "groupJoinsFrom", "disappearingMessagesFrom"] {
            fields.entry(later).or_insert_with(|| "AUDIENCE_EVERYONE".into());
        }
    }
    value
}

pub fn appearance_from_json(value: &serde_json::Value) -> AppearanceSettings {
    if is_unset(value) {
        return default_appearance();
    }
    serde_json::from_value(value.clone()).unwrap_or_else(|_| default_appearance())
}

/// What the settings screens show: the privacy settings as stored.
pub fn settings_from_json(privacy: &serde_json::Value, appearance: &serde_json::Value) -> Settings {
    Settings {
        privacy: privacy_from_json(privacy).into(),
        appearance: appearance_from_json(appearance).into(),
        ..Default::default()
    }
}

/// A user's privacy settings: the stored ones, or the defaults. Defaults for
/// an unknown user.
pub async fn privacy_of(core: &Core, user_id: Uuid) -> AppResult<PrivacySettings> {
    Ok(privacy_of_many(core, &[user_id]).await?.remove(&user_id).unwrap_or_else(default_privacy))
}

/// [`privacy_of`] for many users at once, keyed by user ID (unknown users are absent).
pub async fn privacy_of_many(
    core: &Core,
    user_ids: &[Uuid],
) -> AppResult<std::collections::HashMap<Uuid, PrivacySettings>> {
    let rows: Vec<(Uuid, serde_json::Value)> =
        sqlx::query_as("SELECT id, privacy FROM users WHERE id = ANY($1)").bind(user_ids).fetch_all(&core.db).await?;
    Ok(rows.into_iter().map(|(id, value)| (id, privacy_from_json(&value))).collect())
}

/// An account's settings while [`update`] changes them.
#[derive(Debug, Clone, PartialEq)]
pub(crate) struct StoredSettings {
    pub privacy: PrivacySettings,
    pub appearance: AppearanceSettings,
}

impl StoredSettings {
    pub(crate) fn into_proto(self) -> Settings {
        Settings { privacy: self.privacy.into(), appearance: self.appearance.into(), ..Default::default() }
    }
}

/// Changes what `edit` changes of an account's settings and nothing else:
/// they are read and written under a lock on the account's row, so of two
/// saves at once both land. A group that stays as it was is not written, and
/// `identity.user.privacy_changed` goes out only when a privacy setting
/// changed. The rules about several settings hold for the result. Returns
/// the settings as they are stored now.
pub(crate) async fn update(
    core: &Core,
    user_id: Uuid,
    edit: impl FnOnce(&mut StoredSettings),
) -> AppResult<StoredSettings> {
    let mut tx = core.db.begin().await?;
    let row: Option<(serde_json::Value, serde_json::Value, Option<NaiveDate>)> = sqlx::query_as(
        "SELECT privacy, appearance, birthdate FROM users WHERE id = $1 AND deleted_at IS NULL FOR UPDATE",
    )
    .bind(user_id)
    .fetch_optional(&mut *tx)
    .await?;
    let (privacy, appearance, birthdate) = row.or_not_found("USER_NOT_FOUND", "user not found")?;
    let before = StoredSettings { privacy: privacy_from_json(&privacy), appearance: appearance_from_json(&appearance) };
    let mut after = before.clone();
    edit(&mut after);
    if after == before {
        return Ok(after);
    }
    let encode = |e: serde_json::Error| AppError::internal(anyhow::anyhow!("settings encode: {e}"));
    if after.privacy != before.privacy {
        crate::birthdays::check_year_rule(&after.privacy, birthdate, Utc::now().date_naive())?;
        sqlx::query("UPDATE users SET privacy = $2 WHERE id = $1")
            .bind(user_id)
            .bind(serde_json::to_value(&after.privacy).map_err(encode)?)
            .execute(&mut *tx)
            .await?;
        // Location visibility, history retention etc. depend on these.
        events::emit(
            &mut *tx,
            "identity.user.privacy_changed",
            Key::of("user", user_id),
            Some(user_id),
            &UserRef { user_id },
        )
        .await?;
    }
    if after.appearance != before.appearance {
        sqlx::query("UPDATE users SET appearance = $2 WHERE id = $1")
            .bind(user_id)
            .bind(serde_json::to_value(&after.appearance).map_err(encode)?)
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await?;
    Ok(after)
}

/// Refuses a request that names no setting, or (told by the fields the
/// message does not have) one this server does not know: answered with a
/// success, either would look saved.
pub(crate) fn ensure_names_a_setting(request: &UpdateSettingsRequest) -> AppResult<()> {
    let privacy = request.privacy_change.as_option();
    let appearance = request.appearance_change.as_option();
    let unknown = !request.__buffa_unknown_fields.is_empty()
        || privacy.is_some_and(|change| !change.__buffa_unknown_fields.is_empty())
        || appearance.is_some_and(|change| !change.__buffa_unknown_fields.is_empty());
    ensure!(!unknown, invalid, "SETTINGS_INVALID", "the request names a setting this server does not know");
    // By what is on the wire, not by comparing with an empty change: to that comparison
    // `custom_colors` set to no colours (back to the app's own) is the same as not named.
    let named = privacy.is_some_and(|change| change.encoded_len() > 0)
        || appearance.is_some_and(|change| change.encoded_len() > 0);
    ensure!(named, invalid, "SETTINGS_INVALID", "name the settings to change");
    Ok(())
}

/// Puts each value that was sent in its place; what was not sent stays.
macro_rules! set_named {
    ($settings:ident: $($field:ident),+ $(,)?) => {
        $(if let Some(value) = $field { $settings.$field = value; })+
    };
}

/// Lays the settings `change` names over `settings`. Taken apart field by
/// field, so a setting added to the message does not compile until it is
/// applied here.
pub(crate) fn apply_privacy(settings: &mut PrivacySettings, change: PrivacyChange) {
    let PrivacyChange {
        friend_requests_from,
        friend_list_visible_to,
        footprints_visible_to,
        nearby_discoverable,
        share_battery,
        share_activity,
        share_online_status,
        share_place_labels,
        share_now_playing,
        location_history_days,
        record_history,
        share_views,
        direct_messages_from,
        calls_from,
        default_note_visibility,
        birthday_visible_to,
        birthday_show_year,
        discoverable_to,
        follows_from,
        group_joins_from,
        share_posts_on_map,
        disappearing_messages_from,
        __buffa_unknown_fields: _,
    } = change;
    set_named!(settings:
        friend_requests_from,
        friend_list_visible_to,
        footprints_visible_to,
        nearby_discoverable,
        share_battery,
        share_activity,
        share_online_status,
        share_place_labels,
        share_now_playing,
        location_history_days,
        record_history,
        share_views,
        direct_messages_from,
        calls_from,
        default_note_visibility,
        birthday_visible_to,
        birthday_show_year,
        discoverable_to,
        follows_from,
        group_joins_from,
        share_posts_on_map,
        disappearing_messages_from,
    );
}

/// [`apply_privacy`] for the appearance settings.
pub(crate) fn apply_appearance(settings: &mut AppearanceSettings, change: AppearanceChange) {
    let AppearanceChange {
        theme,
        map_style,
        accent_color,
        dopamine_level,
        sounds,
        haptics,
        distance_unit,
        autoplay,
        custom_colors,
        deck,
        drop_custom_colors,
        __buffa_unknown_fields: _,
    } = change;
    set_named!(settings:
        theme,
        map_style,
        accent_color,
        dopamine_level,
        sounds,
        haptics,
        distance_unit,
        autoplay,
    );
    if custom_colors.is_set() {
        settings.custom_colors = custom_colors;
    }
    if deck.is_set() {
        settings.deck = deck;
    }
    if let Some(ThemeColors { light, dark, .. }) = settings.custom_colors.as_option_mut() {
        for name in &drop_custom_colors {
            light.remove(name);
            dark.remove(name);
        }
    }
}

#[cfg(test)]
mod tests {
    use tokuly_proto::identity::ThemeColors;

    use super::*;

    #[test]
    fn empty_json_yields_defaults() {
        let p = privacy_from_json(&serde_json::json!({}));
        assert!(findable_by_anyone(&p) && p.record_history && p.share_battery);
        assert_eq!(appearance_from_json(&serde_json::Value::Null).dopamine_level, 3);
    }

    #[test]
    fn stored_settings_roundtrip_through_json() {
        let mut p = default_privacy();
        p.discoverable_to = Audience::AUDIENCE_NOBODY.into();
        p.location_history_days = 30;
        let json = serde_json::to_value(&p).unwrap();
        let back = privacy_from_json(&json);
        assert!(!findable_by_friends_of_friends(&back));
        assert_eq!(back.location_history_days, 30);
        assert_eq!(back.friend_requests_from, Audience::AUDIENCE_EVERYONE);
    }

    #[test]
    fn custom_colors_survive_json() {
        let mut a = default_appearance();
        let mut colors = ThemeColors::default();
        colors.light.insert("ink-soft".into(), "#334455".into());
        colors.dark.insert("bg".into(), "#000000".into());
        a.custom_colors = colors.clone().into();
        let back = appearance_from_json(&serde_json::to_value(&a).unwrap());
        assert_eq!(back.custom_colors.as_option(), Some(&colors));
    }

    #[test]
    fn settings_from_before_a_setting_came_keep_what_they_meant() {
        let on = privacy_from_json(&serde_json::json!({ "discoverable": true, "recordHistory": true }));
        assert_eq!(on.discoverable_to, Audience::AUDIENCE_EVERYONE);
        // Proto JSON leaves a switch that is off out.
        let off = privacy_from_json(&serde_json::json!({ "recordHistory": true }));
        assert_eq!(off.discoverable_to, Audience::AUDIENCE_NOBODY);
        assert!(off.record_history, "the rest of the stored settings stays");
        // Stored before `follows_from`: everyone could follow. A choice stays.
        assert_eq!(off.follows_from, Audience::AUDIENCE_EVERYONE);
        assert_eq!(off.group_joins_from, Audience::AUDIENCE_EVERYONE);
        let closed = privacy_from_json(&serde_json::json!({ "followsFrom": "AUDIENCE_NOBODY" }));
        assert_eq!(closed.follows_from, Audience::AUDIENCE_NOBODY);
        let stored = serde_json::to_value(minor_defaults(default_privacy())).unwrap();
        assert!(stored.get("discoverableTo").is_some(), "the JSON name the shim looks for: {stored}");
        assert_eq!(privacy_from_json(&stored).discoverable_to, Audience::AUDIENCE_EVERYONE);
    }

    #[test]
    fn minor_defaults_leave_discovery_to_the_reach_policy() {
        let defaults = minor_defaults(default_privacy());
        assert_eq!(defaults.discoverable_to, Audience::AUDIENCE_EVERYONE);
        assert_eq!(defaults.friend_requests_from, Audience::AUDIENCE_EVERYONE);
        assert_eq!(defaults.default_note_visibility, Visibility::VISIBILITY_FOLLOWERS);
        assert!(!defaults.nearby_discoverable);
        assert!(!defaults.share_posts_on_map && default_privacy().share_posts_on_map);
        let mut narrow = default_privacy();
        narrow.discoverable_to = Audience::AUDIENCE_NOBODY.into();
        narrow.default_note_visibility = Visibility::VISIBILITY_PRIVATE.into();
        let kept = minor_defaults(narrow);
        assert_eq!(kept.discoverable_to, Audience::AUDIENCE_NOBODY, "narrower stays");
        assert_eq!(kept.default_note_visibility, Visibility::VISIBILITY_PRIVATE);
    }
}
