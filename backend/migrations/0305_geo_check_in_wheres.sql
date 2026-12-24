-- A check-in says where its author was, so its position is a `Where` like that
-- of anything else (0304), and who may know it is decided by the one rule in
-- `crates/geo/src/wheres.rs`. A visit is the history's side of it: it may be a
-- stay, a check-in, or a stay with check-ins made during it.
--
-- (A new column without a value: neither table is read or rewritten for it.)
--
-- (Both tables at once and in the order a check-in writes them, its visit
-- before its `Where`: the other way round the two would wait for each other.)
LOCK TABLE geo_visits IN SHARE ROW EXCLUSIVE MODE;
ALTER TABLE geo_wheres
    ADD COLUMN visit_id uuid REFERENCES geo_visits (id) ON DELETE SET NULL;

COMMENT ON COLUMN geo_wheres.visit_id IS
    'The visit a check-in belongs to: whoever may have the check-in knows that its owner was there.';
COMMENT ON COLUMN geo_visits.audience IS
    'Who saw the visitor precisely when the stay began (visibility::Audience). Of a check-in that is no stay: nobody; who may know of it is on its geo_wheres row.';
