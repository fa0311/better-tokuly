-- Where a moment or vlog was taken lives with the geo domain
-- (0304_geo_wheres.sql), as the owner's own position. What was posted before
-- was for every friend who sees the owner precisely when they look, so its
-- audience is all friends. A deleted one kept for reports needs no place.
INSERT INTO geo_wheres (owner_id, source, subject_type, subject_id, lat, lng, south, west, north, east, at)
SELECT user_id, 1, 27, id, lat, lng, lat, lng, lat, lng, posted_at
FROM moments WHERE lat IS NOT NULL AND deleted_at IS NULL
UNION ALL
SELECT user_id, 1, 30, id, lat, lng, lat, lng, lat, lng, posted_at
FROM moment_vlogs WHERE lat IS NOT NULL AND deleted_at IS NULL;

ALTER TABLE moments DROP COLUMN lat, DROP COLUMN lng;
ALTER TABLE moment_vlogs DROP COLUMN lat, DROP COLUMN lng;

-- "Location on moments" becomes the one setting for everything posted
-- (PrivacySettings.share_posts_on_map), as each person had it. Without a row
-- they never had a say: on for adults, off for minors and unknown ages.
WITH choices AS (
    SELECT u.id, u.privacy,
           coalesce(m.share_location,
                    u.birthdate IS NOT NULL AND u.birthdate <= current_date - make_interval(years => 18)) AS shares
    FROM users u LEFT JOIN moment_settings m ON m.user_id = u.id
    WHERE u.deleted_at IS NULL AND NOT u.bot
),
changed AS (
    UPDATE users SET privacy = CASE
        -- Stored settings leave out a switch that is off.
        WHEN jsonb_typeof(choices.privacy) = 'object' AND choices.privacy <> '{}'::jsonb
            THEN choices.privacy || '{"sharePostsOnMap":true}'::jsonb
        -- An empty object means the defaults (`settings::privacy_from_json`),
        -- where it is on: written out without it.
        ELSE '{"friendRequestsFrom":"AUDIENCE_EVERYONE","friendListVisibleTo":"AUDIENCE_FRIENDS",
               "footprintsVisibleTo":"AUDIENCE_FRIENDS","nearbyDiscoverable":true,"shareBattery":true,
               "shareActivity":true,"shareOnlineStatus":true,"sharePlaceLabels":true,"shareNowPlaying":true,
               "recordHistory":true,"shareViews":true,"directMessagesFrom":"AUDIENCE_FRIENDS",
               "callsFrom":"AUDIENCE_FRIENDS","defaultNoteVisibility":"VISIBILITY_PUBLIC",
               "birthdayVisibleTo":"AUDIENCE_NOBODY","discoverableTo":"AUDIENCE_EVERYONE"}'::jsonb
        END
    FROM choices
    WHERE users.id = choices.id
      AND choices.shares = (jsonb_typeof(choices.privacy) = 'object' AND choices.privacy <> '{}'::jsonb)
    RETURNING users.id
)
INSERT INTO outbox (topic, key, actor_id, data)
SELECT 'identity.user.privacy_changed', id, id, jsonb_build_object('user_id', id) FROM changed;

ALTER TABLE moment_settings DROP COLUMN share_location, DROP COLUMN location_chosen;
