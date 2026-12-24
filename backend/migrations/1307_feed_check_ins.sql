-- Check-ins follow the one rule of where something happened (0305): their
-- entries are shown only to those who may have the `Where`, and each `Where`
-- names its visit. The functions here move what is stored; 1308 runs them.
--
-- What is known of an older check-in:
-- - its entry was for friends only while every friend saw the author
--   precisely, and its `Where` (1303) says so;
-- - a check-in that is no stay has, on its visit, exactly who saw them then;
-- - when two people became friends is on the friendship, and a block or an
--   unfriending ended it: a later friend is told apart at every read.
-- Where none of this is there (a check-in during a stay that was not for all
-- friends: the visit says who saw the stay begin, nothing says who saw the
-- check-in), nothing is recorded, and only its author has it. No row goes.
--
-- (They wait for no row longer than 300 ms, less than the second after which the
-- database looks for a deadlock and fails one of the two: it is always the step
-- here which gives way and is tried again, never somebody's request.)

-- Looks at the next `step` entries after `after` and settles the check-ins
-- among them; the last one's ID, NULL when there were none.
CREATE FUNCTION feed_settle_check_ins(after uuid, step integer) RETURNS uuid
LANGUAGE plpgsql SET lock_timeout = '300ms' SET plan_cache_mode = force_custom_plan SET client_min_messages = warning AS $$
DECLARE
    last uuid;
BEGIN
    SELECT id INTO last
    FROM (SELECT id FROM activities WHERE id > after ORDER BY id LIMIT step) AS looked_at ORDER BY id DESC LIMIT 1;
    IF last IS NULL THEN
        RETURN NULL;
    END IF;
    CREATE TEMP TABLE IF NOT EXISTS settling (
        id uuid, where_id uuid, visit_id uuid, alone boolean, new_where_id uuid) ON COMMIT DELETE ROWS;
    TRUNCATE settling;
    WITH found AS (
        SELECT id, user_id, where_id,
               CASE WHEN data ->> 'visit_id' ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
                    THEN (data ->> 'visit_id')::uuid END AS visit_id
        FROM activities
        WHERE id > after AND id <= last AND kind = 'geo.visit' AND NOT needs_where
        FOR UPDATE)
    INSERT INTO settling
    SELECT f.id, f.where_id, v.id, v.check_in AND v.departed_at = v.arrived_at,
           CASE WHEN f.where_id IS NULL AND v.check_in AND v.departed_at = v.arrived_at THEN uuidv7() END
    FROM found f LEFT JOIN geo_visits v ON v.id = f.visit_id AND v.user_id = f.user_id;
    ANALYZE settling;
    -- (Visits before their `Where`s, as whoever deletes a part of their
    -- history takes them.)
    PERFORM FROM geo_visits v JOIN settling s ON s.visit_id = v.id ORDER BY v.id FOR UPDATE OF v;

    -- (One moved by 1303 from an entry for its author alone says nobody; its
    -- visit knows better.)
    UPDATE geo_wheres w SET
        visit_id = v.id,
        audience = CASE WHEN unknown THEN v.audience ELSE w.audience END,
        audience_ids = CASE WHEN unknown THEN v.audience_ids ELSE w.audience_ids END
    FROM (SELECT s.where_id, visit.*, s.alone AND before.audience = 2 AND before.audience_ids = '{}' AS unknown
          FROM settling s JOIN geo_visits visit ON visit.id = s.visit_id JOIN geo_wheres before ON before.id = s.where_id) v
    WHERE w.id = v.where_id;
    INSERT INTO geo_wheres (id, owner_id, source, lat, lng, south, west, north, east, at, place_id, place_name,
                            audience, audience_ids, visit_id)
    SELECT s.new_where_id, v.user_id, 1, v.lat, v.lng, v.lat, v.lng, v.lat, v.lng, v.arrived_at, v.place_id,
           v.place_name, v.audience, v.audience_ids, v.id
    FROM settling s JOIN geo_visits v ON v.id = s.visit_id WHERE s.new_where_id IS NOT NULL;
    -- Who may know of it is on the `Where` alone now.
    UPDATE geo_visits v SET audience = 2, audience_ids = '{}' FROM settling s WHERE v.id = s.visit_id AND s.alone;
    UPDATE activities a SET needs_where = true, where_id = COALESCE(a.where_id, s.new_where_id)
    FROM settling s WHERE a.id = s.id;
    RETURN last;
END $$;

-- The same for check-ins without an entry (deleted from the log, or older than
-- it reaches): the next `step` visits after `after`.
CREATE FUNCTION geo_settle_check_ins(after uuid, step integer) RETURNS uuid
LANGUAGE plpgsql SET lock_timeout = '300ms' SET plan_cache_mode = force_custom_plan AS $$
DECLARE
    last uuid;
BEGIN
    SELECT id INTO last
    FROM (SELECT id FROM geo_visits WHERE id > after ORDER BY id LIMIT step) AS looked_at ORDER BY id DESC LIMIT 1;
    IF last IS NULL THEN
        RETURN NULL;
    END IF;
    WITH alone AS (
        SELECT * FROM geo_visits
        WHERE id > after AND id <= last AND check_in AND departed_at = arrived_at
          AND NOT (audience = 2 AND audience_ids = '{}')
        FOR UPDATE),
    recorded AS (
        INSERT INTO geo_wheres (owner_id, source, lat, lng, south, west, north, east, at, place_id, place_name,
                                audience, audience_ids, visit_id)
        SELECT user_id, 1, lat, lng, lat, lng, lat, lng, arrived_at, place_id, place_name, audience, audience_ids, id
        FROM alone)
    UPDATE geo_visits v SET audience = 2, audience_ids = '{}' FROM alone WHERE v.id = alone.id;
    RETURN last;
END $$;

-- The next `step` notifications after `after`: those of a check-in name the
-- place only while their recipient may have it. (They told of the newest
-- check-in of the visit at that time. A test's database may have none.)
CREATE FUNCTION notify_settle_check_ins(after uuid, step integer) RETURNS uuid
LANGUAGE plpgsql SET lock_timeout = '300ms' SET plan_cache_mode = force_custom_plan AS $$
DECLARE
    last uuid;
BEGIN
    IF to_regclass('notifications') IS NULL THEN
        RETURN NULL;
    END IF;
    SELECT id INTO last
    FROM (SELECT id FROM notifications WHERE id > after ORDER BY id LIMIT step) AS looked_at ORDER BY id DESC LIMIT 1;
    IF last IS NULL THEN
        RETURN NULL;
    END IF;
    UPDATE notifications n SET
        where_id = (SELECT w.id FROM geo_wheres w
                    WHERE w.visit_id = CASE WHEN n.data ->> 'visit_id' ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
                                            THEN (n.data ->> 'visit_id')::uuid END
                      AND w.owner_id = n.actor_id AND w.at <= n.occurred_at + interval '1 minute'
                    ORDER BY w.at DESC LIMIT 1),
        without_where_ja = CASE WHEN position('さんが' IN title_ja) > 0
            THEN split_part(title_ja, 'さんが', 1) || 'さんが' ELSE '' END
            || CASE kind WHEN 'geo.checkin' THEN 'チェックインしたよ！' ELSE 'あなたと一緒にチェックインしたよ！' END,
        without_where_en = CASE WHEN position(' checked in at ' IN title_en) > 0
            THEN split_part(title_en, ' checked in at ', 1) || ' checked in' ELSE 'Checked in' END
            || CASE kind WHEN 'geo.checkin' THEN '' ELSE ' with you' END,
        without_where_path = '/map?friend=' || n.actor_id
    WHERE id > after AND id <= last AND kind IN ('geo.checkin', 'geo.checkin_tagged')
      AND without_where_path IS NULL AND n.actor_id IS NOT NULL;
    RETURN last;
END $$;
