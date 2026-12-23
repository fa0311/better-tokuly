-- The place of the map an event is at, when its place was picked there: the
-- event's place then opens that place's page.
ALTER TABLE community_events ADD COLUMN place_id TEXT NOT NULL DEFAULT '';
