-- Everybody starts with the same privacy settings now, and two of them differ
-- from what an adult's account started with: notes go to followers instead of
-- everyone, and strangers nearby find a person only once they turn that on. An
-- empty object means "the defaults", so the earlier ones are written down for
-- the accounts that have it: nobody's settings change.
UPDATE users SET privacy =
    '{"friendRequestsFrom":"AUDIENCE_EVERYONE","friendListVisibleTo":"AUDIENCE_FRIENDS",
      "footprintsVisibleTo":"AUDIENCE_FRIENDS","discoverableTo":"AUDIENCE_EVERYONE","followsFrom":"AUDIENCE_EVERYONE",
      "groupJoinsFrom":"AUDIENCE_EVERYONE","disappearingMessagesFrom":"AUDIENCE_EVERYONE","nearbyDiscoverable":true,
      "shareBattery":true,"shareActivity":true,"shareOnlineStatus":true,"sharePlaceLabels":true,"shareNowPlaying":true,
      "recordHistory":true,"shareViews":true,"directMessagesFrom":"AUDIENCE_FRIENDS","callsFrom":"AUDIENCE_FRIENDS",
      "defaultNoteVisibility":"VISIBILITY_PUBLIC","birthdayVisibleTo":"AUDIENCE_NOBODY","sharePostsOnMap":true}'::jsonb
WHERE jsonb_typeof(privacy) IS DISTINCT FROM 'object' OR privacy = '{}'::jsonb;

-- The year of birth is shown to nobody else: the switch for it is gone.
UPDATE users SET privacy = privacy - 'birthdayShowYear' WHERE privacy ? 'birthdayShowYear';
