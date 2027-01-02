-- no-transaction
-- The references that takedowns keep, by the row that lost them: each takedown asks for those of every row it takes
-- (crates/core/src/takedown.rs, `keep_references`).
CREATE INDEX CONCURRENTLY IF NOT EXISTS content_takedown_rows_references ON content_takedown_rows (row_key)
    WHERE is_link;
