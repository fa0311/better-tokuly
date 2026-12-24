-- A place on something belongs to that thing, and what Tokuly recorded by itself
-- follows the live position (`crates/geo/src/wheres.rs`): nothing stores any more who
-- saw somebody at one moment. What is stored moves in 1310, after the steps of the
-- feed (1304 to 1309) that still use the columns that go there.
ALTER TABLE geo_wheres
    ADD COLUMN automatic boolean NOT NULL DEFAULT false,
    ADD COLUMN own_only  boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN geo_wheres.automatic IS
    'Tokuly recorded it by itself (a recap, a region entered for the first time): it follows the live position. Anything else belongs to its thing.';
COMMENT ON COLUMN geo_wheres.own_only IS
    'The owner''s alone: the recap of a trip towards a hidden destination, or of one that never left private places.';
COMMENT ON COLUMN geo_wheres.visit_id IS
    'The visit a check-in belongs to: whoever may have the check-in knows that its owner was there.';

ALTER TABLE geo_trip_points DROP COLUMN audience, DROP COLUMN audience_ids;

-- A ghost rule says how the owner is seen now. Since when, and what the footprints
-- were then, belonged to the rule that went on showing a viewer the past they had
-- seen: who does not see someone on the map sees none of it now.
ALTER TABLE geo_ghost_rules DROP COLUMN hidden_since, DROP COLUMN footprint;
