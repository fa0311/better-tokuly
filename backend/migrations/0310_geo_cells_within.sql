-- How much of a cell its owner uncovered: the resolution-9 cells of theirs that lie in it.
-- A resolution-9 cell is itself, so 1; its parents count (Geo::uncover, Geo::rebuild_footprints).
-- Turf orders who knows a cell best by it.
ALTER TABLE geo_cells ADD COLUMN within smallint NOT NULL DEFAULT 1;

-- The H3 index of a parent is its child's with the resolution (bits 52-55) set to the parent's
-- and the digits below it (3 bits each, resolution 15 lowest) all ones.
UPDATE geo_cells p SET within = n.within
FROM (
    SELECT c.user_id, r.res, (c.cell & ~(15::bigint << 52)) | (r.res::bigint << 52) | ((1::bigint << (3 * (15 - r.res))) - 1) AS cell,
           count(*)::smallint AS within
    FROM geo_cells c CROSS JOIN (VALUES (5::smallint), (7::smallint)) AS r (res)
    WHERE c.res = 9
    GROUP BY 1, 2, 3
) n
WHERE p.user_id = n.user_id AND p.res = n.res AND p.cell = n.cell AND p.within <> n.within;

-- A viewport, of one person or of all friends at once, without touching the table.
CREATE INDEX geo_cells_viewport ON geo_cells (user_id, res, lat) INCLUDE (lng, cell, within);
