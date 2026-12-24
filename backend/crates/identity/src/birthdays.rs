//! Who sees a birthday.
//!
//! The birthday is the account's (`users.birthdate_shown`, given at sign-up for
//! the minimum-age check). Whether anyone else sees it is a privacy setting
//! (`PrivacySettings.birthday_visible_to`): nobody (the default), friends or
//! everyone, always the month and day only. The year is the owner's alone: it
//! is their age (`docs/product.md`). Every place that shows a birthday — the profile, friends'
//! calendars and reminders in the plans domain — reads it through
//! [`shared_birthdays`] or [`crate::Identity::visible_birthdays`], so the one
//! setting holds everywhere.
use std::collections::HashMap;

use chrono::{Datelike as _, NaiveDate};
use tokuly_core::prelude::*;
use tokuly_proto::identity::{Audience, PrivacySettings, Relationship};

use crate::{Identity, settings};

/// A birthday as someone may see it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SharedBirthday {
    pub user_id: Uuid,
    pub month: u32,
    pub day: u32,
    /// Only for the owner.
    pub year: Option<i32>,
}

/// What the viewer is to the owner of a birthday.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Closeness {
    Owner,
    Friend,
    Other,
}

/// How a birthday is shared, from the privacy settings. An audience never
/// set (older accounts) is nobody.
pub fn audience_of(privacy: &PrivacySettings) -> Audience {
    match privacy.birthday_visible_to.as_known() {
        Some(audience @ (Audience::AUDIENCE_EVERYONE | Audience::AUDIENCE_FRIENDS)) => audience,
        _ => Audience::AUDIENCE_NOBODY,
    }
}

/// The birthday of one owner as a viewer of the given closeness sees it:
/// `birthdate` is the one shown (`users.birthdate_shown`).
pub fn share(
    user_id: Uuid,
    birthdate: NaiveDate,
    privacy: &PrivacySettings,
    closeness: Closeness,
) -> Option<SharedBirthday> {
    let visible = match closeness {
        Closeness::Owner => true,
        Closeness::Friend => audience_of(privacy) != Audience::AUDIENCE_NOBODY,
        Closeness::Other => audience_of(privacy) == Audience::AUDIENCE_EVERYONE,
    };
    if !visible {
        return None;
    }
    let year = (closeness == Closeness::Owner).then(|| birthdate.year());
    Some(SharedBirthday { user_id, month: birthdate.month(), day: birthdate.day(), year })
}

/// The birthdays of `owners` that a viewer may see, in one query; owners
/// without a birthday, deleted or suspended accounts, and those who do not
/// share with this viewer are absent. `closeness` says what the viewer is
/// to each owner (the caller knows friendships; blocks must already be
/// filtered out by the caller).
pub async fn shared_birthdays(
    core: &Core,
    owners: &[Uuid],
    closeness: impl Fn(Uuid) -> Closeness,
) -> AppResult<HashMap<Uuid, SharedBirthday>> {
    if owners.is_empty() {
        return Ok(HashMap::new());
    }
    let rows: Vec<(Uuid, NaiveDate, serde_json::Value)> = sqlx::query_as(
        "SELECT id, birthdate_shown, privacy FROM users
         WHERE id = ANY($1) AND birthdate IS NOT NULL AND deleted_at IS NULL AND banned_at IS NULL",
    )
    .bind(owners)
    .fetch_all(&core.db)
    .await?;
    Ok(rows
        .into_iter()
        .filter_map(|(id, birthdate, privacy)| {
            share(id, birthdate, &settings::privacy_from_json(&privacy), closeness(id)).map(|b| (id, b))
        })
        .collect())
}

/// Changes who sees `user_id`'s birthday, for a domain that offers the
/// switch on its own screen (the plans calendar). Emits `identity.user.privacy_changed` when
/// something changed.
pub async fn set_birthday_audience(core: &Core, user_id: Uuid, audience: Audience) -> AppResult<()> {
    ensure!(
        matches!(audience, Audience::AUDIENCE_EVERYONE | Audience::AUDIENCE_FRIENDS | Audience::AUDIENCE_NOBODY),
        invalid,
        "SETTINGS_INVALID",
        "a birthday is shown to everyone, friends or nobody"
    );
    settings::update(core, user_id, |settings| {
        settings.privacy.birthday_visible_to = audience.into();
    })
    .await?;
    Ok(())
}

impl Identity {
    /// The birthdays of `owners` that `viewer` may see (`None`: someone
    /// signed out), friendships and blocks taken from the registered
    /// profile extensions: a pair in a block sees nothing of each other.
    pub async fn visible_birthdays(
        &self,
        viewer: Option<Uuid>,
        owners: &[Uuid],
    ) -> AppResult<HashMap<Uuid, SharedBirthday>> {
        let (relationships, hidden) = match viewer {
            Some(viewer) => (self.relationships_of(viewer, owners).await?, self.hidden_among(viewer, owners).await?),
            None => Default::default(),
        };
        let visible: Vec<Uuid> = owners.iter().copied().filter(|id| !hidden.contains(id)).collect();
        shared_birthdays(&self.core, &visible, |owner| {
            if Some(owner) == viewer {
                Closeness::Owner
            } else if relationships.get(&owner).is_some_and(|(r, _)| *r == Relationship::RELATIONSHIP_FRIENDS) {
                Closeness::Friend
            } else {
                Closeness::Other
            }
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn privacy(audience: Audience) -> PrivacySettings {
        PrivacySettings { birthday_visible_to: audience.into(), ..settings::default_privacy() }
    }

    #[test]
    fn a_birthday_follows_its_audience_and_never_tells_the_year() {
        let id = Uuid::now_v7();
        let date = NaiveDate::from_ymd_opt(2008, 7, 7).unwrap();
        let friends = privacy(Audience::AUDIENCE_FRIENDS);
        assert_eq!(share(id, date, &friends, Closeness::Other), None);
        assert_eq!(share(id, date, &friends, Closeness::Friend).unwrap().year, None);
        assert_eq!(share(id, date, &friends, Closeness::Owner).unwrap().year, Some(2008));
        let seen = share(id, date, &privacy(Audience::AUDIENCE_EVERYONE), Closeness::Other).unwrap();
        assert_eq!((seen.month, seen.day, seen.year), (7, 7, None));
        // Never set, or set to something that is not offered, is nobody.
        let unset =
            PrivacySettings { birthday_visible_to: Audience::AUDIENCE_UNSPECIFIED.into(), ..Default::default() };
        assert_eq!(share(id, date, &unset, Closeness::Friend), None);
        assert_eq!(share(id, date, &privacy(Audience::AUDIENCE_FRIENDS_OF_FRIENDS), Closeness::Friend), None);
    }
}
