-- Whether the broadcaster chose to have the stream on the map. Read when it
-- goes on air, which may be long after it was planned; where they are then is
-- recorded by the geo domain (0304_geo_wheres.sql), never here.
ALTER TABLE live_streams ADD COLUMN on_map boolean NOT NULL DEFAULT false;
