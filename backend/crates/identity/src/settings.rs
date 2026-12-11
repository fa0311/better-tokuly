//! Per-account settings.
//!
//! Settings are stored as proto JSON in `users.privacy` / `users.appearance`.
//! A missing group (or an older row) falls back to [`default_privacy`] /
//! [`default_appearance`], so adding a setting never needs a data migration.
//!
//! Accounts under 18 start with [`minor_defaults`] (stored, see
//! [`crate::age`]). The settings are what the person chose; how far they
//! reach toward whom, age included, is decided by the reach policy
//! (`tokuly_social::reach`), never by reading an audience here alone.
use tokuly_core::prelude::*;
use tokuly_proto::{
    common::Visibility,
    identity::{AppearanceSettings, Audience, PrivacySettings, Settings},
};

pub fn default_privacy() -> PrivacySettings {
    PrivacySettings {
        friend_requests_from: Audience::AUDIENCE_EVERYONE.into(),
        friend_list_visible_to: Audience::AUDIENCE_FRIENDS.into(),
        footprints_visible_to: Audience::AUDIENCE_FRIENDS.into(),
        discoverable_to: Audience::AUDIENCE_EVERYONE.into(),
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
        ..Default::default()
    }
}

/// `privacy` with the defaults of an account under 18 in place: notes for
/// followers at most, not discoverable by strangers nearby until they turn
/// it on; the year of the birthday not shown to everyone. Discovery and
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
    PrivacySettings { birthday_show_year, default_note_visibility, nearby_discoverable: false, ..privacy }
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
    serde_json::from_value(with_discoverable_to(value)).unwrap_or_else(|_| default_privacy())
}

/// Settings stored before `discoverable_to` had the switch `discoverable`
/// instead (left out of the JSON when off): on means everyone, off nobody.
fn with_discoverable_to(value: &serde_json::Value) -> serde_json::Value {
    let mut value = value.clone();
    if let Some(fields) = value.as_object_mut() {
        let on = fields.remove("discoverable").is_some_and(|on| on.as_bool() == Some(true));
        if !fields.contains_key("discoverableTo") {
            let audience = if on { "AUDIENCE_EVERYONE" } else { "AUDIENCE_NOBODY" };
            fields.insert("discoverableTo".into(), audience.into());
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
    fn settings_from_before_discoverable_to_keep_their_switch() {
        let on = privacy_from_json(&serde_json::json!({ "discoverable": true, "recordHistory": true }));
        assert_eq!(on.discoverable_to, Audience::AUDIENCE_EVERYONE);
        // Proto JSON leaves a switch that is off out.
        let off = privacy_from_json(&serde_json::json!({ "recordHistory": true }));
        assert_eq!(off.discoverable_to, Audience::AUDIENCE_NOBODY);
        assert!(off.record_history, "the rest of the stored settings stays");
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
        let mut narrow = default_privacy();
        narrow.discoverable_to = Audience::AUDIENCE_NOBODY.into();
        narrow.default_note_visibility = Visibility::VISIBILITY_PRIVATE.into();
        let kept = minor_defaults(narrow);
        assert_eq!(kept.discoverable_to, Audience::AUDIENCE_NOBODY, "narrower stays");
        assert_eq!(kept.default_note_visibility, Visibility::VISIBILITY_PRIVATE);
    }
}
