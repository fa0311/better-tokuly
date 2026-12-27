-- Whether something is among what a takedown keeps is asked with every decision about it
-- (crates/core/src/takedown.rs, "Taken down apart").
CREATE INDEX content_takedown_rows_subject ON content_takedown_rows ((data ->> 'id')) WHERE NOT is_link;
