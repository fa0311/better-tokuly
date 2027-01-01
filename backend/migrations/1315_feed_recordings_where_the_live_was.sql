-- The recording of a live is where the live was (`Wheres::inherited`). Those made so far get
-- the place their live still has, with its time, and the entry of one that is published says it.
-- In the feed's band, because the entry goes with it.
--
-- As when one is made now: an own position only while its owner shows what they post on the map
-- (an empty object is the defaults, where that is on; stored settings leave out a switch that is
-- off). One published with a place of its own keeps that.
--
-- (Shorts posted from a clip are not touched: one without a place may be one whose author switched
-- it off, and nothing tells it from the others.)
--
-- SubjectType: 5 a video, 7 a live stream. VideoOrigin: 2 the recording of a live.
DO $$
BEGIN
    IF to_regclass('videos') IS NULL OR to_regclass('geo_wheres') IS NULL THEN
        RETURN; -- A test of few domains.
    END IF;
    INSERT INTO geo_wheres (owner_id, source, subject_type, subject_id, lat, lng, south, west, north, east,
                            place_id, place_name, trip_id, at)
    SELECT v.owner_id, lives.source, 5, v.id, lives.lat, lives.lng, lives.lat, lives.lng, lives.lat, lives.lng,
           lives.place_id, lives.place_name, lives.trip_id, lives.at
    FROM videos v
    JOIN users u ON u.id = v.owner_id
    CROSS JOIN LATERAL (
        SELECT * FROM geo_wheres w
        WHERE w.owner_id = v.owner_id AND w.subject_type = 7 AND w.subject_id = v.origin_id
          AND NOT w.automatic AND NOT w.own_only
        ORDER BY w.at DESC, w.id DESC LIMIT 1) AS lives
    WHERE v.origin = 2
      AND (lives.source = 2 OR u.privacy = '{}'::jsonb OR u.privacy ->> 'sharePostsOnMap' = 'true')
      AND NOT EXISTS (SELECT 1 FROM geo_wheres w WHERE w.subject_type = 5 AND w.subject_id = v.id);

    UPDATE activities a SET where_id = w.id
    FROM videos v
    JOIN geo_wheres w ON w.owner_id = v.owner_id AND w.subject_type = 5 AND w.subject_id = v.id
    WHERE v.origin = 2 AND a.user_id = v.owner_id AND a.subject_type = 5 AND a.subject_id = v.id
      AND a.where_id IS NULL;
END $$;
