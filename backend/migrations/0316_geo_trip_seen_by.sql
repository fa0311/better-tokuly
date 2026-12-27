-- Whose map a trip was put on (docs/domains/geo.md, "Losing sight is told"): who may not see it any more is told that
-- it is gone, and nobody else, since that would say that there was a trip. Whoever has a running trip on their map now
-- is written down with its next push or read.
ALTER TABLE geo_trips ADD COLUMN seen_by uuid[] NOT NULL DEFAULT '{}';
