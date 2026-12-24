-- What migrations 0307 and 1310 dropped, for the tests of the steps before them.
ALTER TABLE geo_ghost_rules ADD COLUMN hidden_since timestamptz NOT NULL DEFAULT now(), ADD COLUMN footprint jsonb;
ALTER TABLE geo_wheres
    ADD COLUMN audience smallint NOT NULL DEFAULT 0, ADD COLUMN audience_ids uuid[] NOT NULL DEFAULT '{}';
ALTER TABLE geo_visits
    ADD COLUMN audience smallint NOT NULL DEFAULT 0, ADD COLUMN audience_ids uuid[] NOT NULL DEFAULT '{}';
