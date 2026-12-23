-- Where an entry happened lives with the geo domain (0304_geo_wheres.sql);
-- an entry keeps the ID. The locations stored so far move over in steps
-- (1304), and the columns go when all have (1306).
ALTER TABLE activities
    ADD COLUMN where_id    uuid,
    -- The entry itself says where its author was (a trip's recap): others
    -- see it only while they may have its `Where`.
    ADD COLUMN needs_where boolean NOT NULL DEFAULT false;

-- Moves the next `step` entries after `after` that have a location and no
-- `Where` yet; the last one's ID, NULL when there were none. An entry of the
-- geo domain says where the person was and got its location only while every
-- friend saw them precisely (one for its author alone stays that); the others
-- are places somebody named (a note's place tag, a venue).
-- (Planned for the values it is called with: a plan for any `step` reads and
-- sorts the whole table each time.)
CREATE FUNCTION feed_carry_wheres(after uuid, step integer) RETURNS uuid
LANGUAGE plpgsql SET plan_cache_mode = force_custom_plan AS $$
DECLARE
    ids uuid[];
BEGIN
    SELECT array_agg(id ORDER BY id) INTO ids FROM (
        SELECT id FROM activities
        WHERE id > after AND lat IS NOT NULL AND where_id IS NULL
        ORDER BY id LIMIT step FOR UPDATE) AS located;
    IF ids IS NULL THEN
        RETURN NULL;
    END IF;
    UPDATE activities SET where_id = uuidv7() WHERE id = ANY (ids);
    INSERT INTO geo_wheres (id, owner_id, source, subject_type, subject_id, lat, lng, south, west, north, east, at,
                            place_name, audience)
    SELECT where_id, user_id,
           CASE WHEN kind LIKE 'geo.%' THEN 1 ELSE 2 END,
           -- A subject only where the thing is the author's own.
           CASE WHEN kind IN ('note.posted', 'note.replied', 'plans.created') THEN subject_type END,
           CASE WHEN kind IN ('note.posted', 'note.replied', 'plans.created') THEN subject_id END,
           lat, lng, lat, lng, lat, lng, occurred_at,
           CASE WHEN jsonb_typeof(data) = 'object' THEN coalesce(data ->> 'place_name', '') ELSE '' END,
           CASE WHEN kind LIKE 'geo.%' AND audience = 1 THEN 2 ELSE 0 END
    FROM activities WHERE id = ANY (ids);
    RETURN ids[cardinality(ids)];
END $$;
