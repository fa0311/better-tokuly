-- A plan at a point is on the map: a `Where` (0304) of whoever made it and, once it is over, one of each who was there
-- (crates/plans/src/on_map.rs). The plan keeps which is which. Until now only the entries in their own logs had one,
-- those of who was there without saying of what, and none followed when the plan's place changed.
ALTER TABLE plans ADD COLUMN where_id uuid;
COMMENT ON COLUMN plans.where_id IS 'The `Where` of making it, its host''s.';
ALTER TABLE plan_participants ADD COLUMN attended_where_id uuid;
COMMENT ON COLUMN plan_participants.attended_where_id IS 'The `Where` of having been there.';

-- Carries over the plans there are. Called again, and dropped, by 2320: the events of communities become plans in 2318.
CREATE FUNCTION plans_carry_wheres() RETURNS void LANGUAGE plpgsql AS $$
BEGIN
    IF to_regclass('geo_wheres') IS NULL OR to_regclass('activities') IS NULL THEN
        RETURN;
    END IF;

    -- Who was there.
    UPDATE geo_wheres w SET subject_type = 19, subject_id = a.subject_id
    FROM activities a
    WHERE a.kind IN ('plans.attended', 'community.event_attended') AND a.subject_type = 19 AND a.where_id = w.id
      AND w.subject_id IS NULL AND EXISTS (SELECT 1 FROM plans p WHERE p.id = a.subject_id);
    UPDATE plan_participants m SET attended_where_id = a.where_id
    FROM activities a JOIN geo_wheres w ON w.id = a.where_id
    WHERE a.kind IN ('plans.attended', 'community.event_attended') AND a.subject_type = 19
      AND a.subject_id = m.plan_id AND a.user_id = m.user_id AND m.attended_where_id IS NULL;

    -- Who made it.
    UPDATE plans p SET where_id = a.where_id
    FROM activities a JOIN geo_wheres w ON w.id = a.where_id
    WHERE a.kind = 'plans.created' AND a.subject_type = 19 AND a.subject_id = p.id AND p.where_id IS NULL;
    -- One of a community had none, nor had one that got its place later. (Whoever took the place off their entry keeps it off.)
    UPDATE plans p SET where_id = uuidv7()
    WHERE p.where_id IS NULL AND p.place_lat IS NOT NULL AND p.place_lng IS NOT NULL
      AND EXISTS (SELECT 1 FROM users u WHERE u.id = p.host_id AND u.deleted_at IS NULL)
      AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.kind = 'plans.created' AND a.subject_type = 19
                                                   AND a.subject_id = p.id AND a.where_id IS NOT NULL);
    INSERT INTO geo_wheres (id, owner_id, source, subject_type, subject_id, lat, lng, south, west, north, east, at)
    SELECT p.where_id, p.host_id, 2, 19, p.id, p.place_lat, p.place_lng, p.place_lat, p.place_lng, p.place_lat, p.place_lng,
           p.created_at
    FROM plans p
    WHERE p.where_id IS NOT NULL AND p.place_lat IS NOT NULL AND p.place_lng IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM geo_wheres w WHERE w.id = p.where_id);

    -- All of them where the plan is now.
    DELETE FROM geo_wheres w USING plans p
    WHERE w.subject_type = 19 AND w.subject_id = p.id AND (p.place_lat IS NULL OR p.place_lng IS NULL);
    UPDATE geo_wheres w
    SET lat = p.place_lat, lng = p.place_lng, south = p.place_lat, north = p.place_lat, west = p.place_lng, east = p.place_lng,
        place_name = p.place_name,
        place_id = (SELECT g.id FROM geo_places g
                    WHERE g.id = CASE WHEN p.place_id ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' THEN p.place_id::uuid END)
    FROM plans p
    WHERE w.subject_type = 19 AND w.subject_id = p.id;
END $$;
SELECT plans_carry_wheres();
