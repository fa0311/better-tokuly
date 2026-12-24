-- How often people went to a place, to rank places in search. Counted by the
-- daily pass (Geo::count_visits) from the visits of whoever hides from nobody;
-- never returned as a number.
ALTER TABLE geo_places ADD COLUMN visit_count bigint NOT NULL DEFAULT 0;
