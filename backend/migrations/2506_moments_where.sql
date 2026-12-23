-- Where a moment or vlog was taken moves to the geo domain
-- (0304_geo_wheres.sql), as the owner's own position (2507), and "location on
-- moments" becomes the one setting for everything posted,
-- `PrivacySettings.share_posts_on_map` (2508). Both in steps; the columns go
-- when all have moved (2509), and with them what is made here.

-- What moves. A deleted one kept for reports needs no place.
CREATE VIEW moments_located AS
SELECT 27 AS subject_type, id, user_id, lat, lng, posted_at
FROM moments WHERE lat IS NOT NULL AND deleted_at IS NULL
UNION ALL
SELECT 30, id, user_id, lat, lng, posted_at
FROM moment_vlogs WHERE lat IS NOT NULL AND deleted_at IS NULL;

-- Who saw `owner` precisely when something happened, as far as the ghost
-- rules in force today tell: for whom a rule has been hiding the owner since
-- before it, the thing stays without its place when the rule is lifted. (The
-- same as `visibility::Audience`; a minor without a stored rule for everyone
-- is unseen.)
CREATE FUNCTION moments_seen_by(owner uuid, happened timestamptz, OUT audience smallint, OUT audience_ids uuid[])
LANGUAGE plpgsql STABLE AS $$
DECLARE
    everyone CONSTANT uuid := '00000000-0000-0000-0000-000000000000';
    hidden boolean;
BEGIN
    SELECT mode <> 1 AND hidden_since <= happened AND (until IS NULL OR until > happened) INTO hidden
    FROM geo_ghost_rules WHERE owner_id = owner AND viewer_id = everyone;
    IF hidden IS NULL THEN
        SELECT (birthdate <= (now() AT TIME ZONE 'utc')::date - interval '18 years') IS NOT TRUE INTO hidden
        FROM users WHERE id = owner;
    END IF;
    IF hidden THEN
        audience := 2;
        SELECT coalesce(array_agg(viewer_id), '{}') INTO audience_ids FROM geo_ghost_rules
        WHERE owner_id = owner AND viewer_id <> everyone
          AND mode = 1 AND since <= happened AND (until IS NULL OR until > happened);
    ELSE
        SELECT coalesce(array_agg(viewer_id), '{}') INTO audience_ids FROM geo_ghost_rules
        WHERE owner_id = owner AND viewer_id <> everyone
          AND mode <> 1 AND hidden_since <= happened AND (until IS NULL OR until > happened);
        audience := CASE WHEN audience_ids = '{}' THEN 0 ELSE 1 END;
    END IF;
END $$;

-- Moves the next `step` of them after `after`; the last one's ID, NULL when
-- there were none.
-- (Planned for the values it is called with: a plan for any `step` reads and
-- sorts the whole table each time.)
CREATE FUNCTION moments_carry_wheres(after uuid, step integer) RETURNS uuid
LANGUAGE plpgsql SET plan_cache_mode = force_custom_plan AS $$
DECLARE
    ids uuid[];
BEGIN
    SELECT array_agg(id ORDER BY id) INTO ids FROM (
        SELECT id FROM moments_located WHERE id > after ORDER BY id LIMIT step) AS located;
    IF ids IS NULL THEN
        RETURN NULL;
    END IF;
    INSERT INTO geo_wheres (owner_id, source, subject_type, subject_id, lat, lng, south, west, north, east, at,
                            audience, audience_ids)
    SELECT m.user_id, 1, m.subject_type, m.id, m.lat, m.lng, m.lat, m.lng, m.lat, m.lng, m.posted_at,
           seen.audience, seen.audience_ids
    FROM moments_located m CROSS JOIN LATERAL moments_seen_by(m.user_id, m.posted_at) AS seen
    WHERE m.id = ANY (ids)
      AND NOT EXISTS (SELECT 1 FROM geo_wheres w WHERE w.subject_id = m.id AND w.subject_type = m.subject_type);
    RETURN ids[cardinality(ids)];
END $$;

-- Stores the new setting for the next `step` accounts after `after`; the last
-- one's ID, NULL when there were none. An adult keeps what they had for
-- moments, and has it on without a choice of theirs. Everyone under 18 and
-- every account without a birthdate has it off, whatever they had: it covers
-- far more than moments, so it is theirs to turn on anew.
CREATE FUNCTION moments_carry_setting(after uuid, step integer) RETURNS uuid
LANGUAGE plpgsql SET plan_cache_mode = force_custom_plan AS $$
DECLARE
    ids uuid[];
BEGIN
    SELECT array_agg(id ORDER BY id) INTO ids FROM (
        SELECT id FROM users WHERE id > after ORDER BY id LIMIT step) AS accounts;
    IF ids IS NULL THEN
        RETURN NULL;
    END IF;
    WITH changed AS (
        UPDATE users u SET privacy = CASE
            -- Stored settings leave out a switch that is off.
            WHEN jsonb_typeof(u.privacy) = 'object' AND u.privacy <> '{}'::jsonb
                THEN u.privacy || '{"sharePostsOnMap":true}'::jsonb
            -- An empty object means the defaults (`settings::privacy_from_json`),
            -- where it is on: written out without it.
            ELSE '{"friendRequestsFrom":"AUDIENCE_EVERYONE","friendListVisibleTo":"AUDIENCE_FRIENDS",
                   "footprintsVisibleTo":"AUDIENCE_FRIENDS","nearbyDiscoverable":true,"shareBattery":true,
                   "shareActivity":true,"shareOnlineStatus":true,"sharePlaceLabels":true,"shareNowPlaying":true,
                   "recordHistory":true,"shareViews":true,"directMessagesFrom":"AUDIENCE_FRIENDS",
                   "callsFrom":"AUDIENCE_FRIENDS","defaultNoteVisibility":"VISIBILITY_PUBLIC",
                   "birthdayVisibleTo":"AUDIENCE_NOBODY","discoverableTo":"AUDIENCE_EVERYONE"}'::jsonb
            END
        WHERE u.id = ANY (ids) AND u.deleted_at IS NULL AND NOT u.bot
          AND NOT (jsonb_typeof(u.privacy) = 'object' AND u.privacy ? 'sharePostsOnMap')
          AND (jsonb_typeof(u.privacy) = 'object' AND u.privacy <> '{}'::jsonb)
              = ((u.birthdate <= (now() AT TIME ZONE 'utc')::date - interval '18 years') IS TRUE
                 AND coalesce((SELECT m.share_location FROM moment_settings m WHERE m.user_id = u.id), true))
        RETURNING u.id
    )
    INSERT INTO outbox (topic, key, actor_id, data)
    SELECT 'identity.user.privacy_changed', id, id, jsonb_build_object('user_id', id) FROM changed;
    RETURN ids[cardinality(ids)];
END $$;
