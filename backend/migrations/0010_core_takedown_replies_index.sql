-- no-transaction
-- The replies that takedowns keep, by what they answer: each takedown asks for those to every row it takes
-- (crates/core/src/takedown.rs, `keep_references`). Of the references that are emptied, this is the only one of which
-- there can be thousands on both sides.
CREATE INDEX CONCURRENTLY IF NOT EXISTS content_takedown_rows_reply_to ON content_takedown_rows ((data ->> 'reply_to_id'))
    WHERE NOT is_link AND data ->> 'reply_to_id' IS NOT NULL;
