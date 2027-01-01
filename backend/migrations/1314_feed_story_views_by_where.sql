-- A map story is a reading of what is on the map, and not everything there
-- keeps an entry in the log (a moment, a 2-second vlog, a drop). What was
-- watched is named by where it happened, which every item of a reel has.
ALTER TABLE map_story_views ADD COLUMN where_id uuid;

UPDATE map_story_views v SET where_id = a.where_id FROM activities a WHERE a.id = v.activity_id;

-- A mark whose entry has no place any more is a mark of nothing in a reel.
DELETE FROM map_story_views v
WHERE v.where_id IS NULL
   OR EXISTS (
       SELECT 1 FROM map_story_views o
       WHERE o.viewer_id = v.viewer_id AND o.where_id = v.where_id AND o.activity_id < v.activity_id
   );

ALTER TABLE map_story_views
    DROP CONSTRAINT map_story_views_pkey,
    DROP COLUMN activity_id,
    ALTER COLUMN where_id SET NOT NULL,
    ADD PRIMARY KEY (viewer_id, where_id);
