-- A trip to a plan is for the people in the plan (docs/domains/geo.md, "On the way to a plan"). `shared_with` lists
-- the traveller and their friends in the plan, so it is never empty, which would mean all friends. The plan is another
-- domain's row: no foreign key.
ALTER TABLE geo_trips ADD COLUMN plan_id uuid;
CREATE INDEX geo_trips_plan ON geo_trips (plan_id) WHERE plan_id IS NOT NULL;
