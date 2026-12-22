-- A clip's media is stored as an upload for shorts of the owner of the
-- channel it was cut from, so a short that owner posted from a clip of their
-- own channel was recorded as one that owns its upload. It plays the clip's
-- media like anyone else's: it follows the clip's age restriction and goes
-- with the clip.

-- A clip that is still there names itself as a holder of its media.
UPDATE shorts s
SET owns_asset = false,
    source_type = 8, -- SUBJECT_TYPE_CLIP
    source_id = substring(h.holder FROM length('live:clip:') + 1)::uuid
FROM media_asset_holders h
WHERE h.asset_id = s.asset_id AND h.holder LIKE 'live:clip:%' AND s.owns_asset;

-- A clip that is gone: only clips are uploads for shorts (purpose 13) that
-- the server made.
UPDATE shorts s
SET owns_asset = false
FROM media_assets a
WHERE a.id = s.asset_id AND s.owns_asset AND a.purpose = 13 AND a.attrs @> '{"server_made": true}';

-- The marker on the media of clips cut before it existed.
UPDATE media_assets a
SET attrs = a.attrs || '{"server_made": true}'
FROM media_asset_holders h
WHERE h.asset_id = a.id AND h.holder LIKE 'live:clip:%' AND NOT a.attrs @> '{"server_made": true}';
