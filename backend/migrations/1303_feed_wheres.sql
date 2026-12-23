-- Where an entry happened lives with the geo domain (0304_geo_wheres.sql);
-- an entry keeps the ID. The locations stored so far move over: those of the
-- geo domain's own entries say where the person was, the others are places
-- somebody named (a note's place tag, a venue).
ALTER TABLE activities
    ADD COLUMN where_id    uuid,
    -- The entry itself says where its author was (a trip's recap): others
    -- see it only while they may have its `Where`.
    ADD COLUMN needs_where boolean NOT NULL DEFAULT false;

UPDATE activities SET where_id = uuidv7() WHERE lat IS NOT NULL;

INSERT INTO geo_wheres (id, owner_id, source, subject_type, subject_id, lat, lng, south, west, north, east, at, place_name)
SELECT where_id, user_id,
       CASE WHEN kind LIKE 'geo.%' THEN 1 ELSE 2 END,
       -- A subject only where the thing is the author's own.
       CASE WHEN kind IN ('note.posted', 'note.replied', 'plans.created') THEN subject_type END,
       CASE WHEN kind IN ('note.posted', 'note.replied', 'plans.created') THEN subject_id END,
       lat, lng, lat, lng, lat, lng, occurred_at,
       CASE WHEN jsonb_typeof(data) = 'object' THEN coalesce(data ->> 'place_name', '') ELSE '' END
FROM activities WHERE where_id IS NOT NULL;

DROP INDEX activities_located;
ALTER TABLE activities DROP COLUMN lat, DROP COLUMN lng;
CREATE INDEX activities_where ON activities (where_id) WHERE where_id IS NOT NULL;
