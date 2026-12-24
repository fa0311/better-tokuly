-- The places recorded so far, by the rule of 0307. Who could see their owner at the
-- time was the rule before, and goes. In the feed's band, because 1304 to 1309 still
-- write these columns.
--
-- (What was kept to its author because not every friend saw them, a check-in or a new
-- region, stays the author's: `activities.audience` is not touched.)

-- (Read before the locks below: it goes through the whole log.)
CREATE TEMP TABLE new_regions ON COMMIT DROP AS
SELECT id, where_id FROM activities WHERE kind = 'geo.new_region' AND where_id IS NOT NULL;

UPDATE geo_wheres SET automatic = true, own_only = audience = 2 AND audience_ids = '{}' WHERE recap;
UPDATE geo_wheres w SET automatic = true FROM new_regions r WHERE w.id = r.where_id;
-- The entry of a new region says where its author was, as a check-in's does.
UPDATE activities a SET needs_where = true FROM new_regions r WHERE a.id = r.id;

ALTER TABLE geo_wheres DROP COLUMN audience, DROP COLUMN audience_ids;
ALTER TABLE geo_visits DROP COLUMN audience, DROP COLUMN audience_ids;
