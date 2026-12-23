-- no-transaction
-- The shorts that play a clip (source_type 8 is SUBJECT_TYPE_CLIP), for when
-- the clip's source reaches fewer people.
CREATE INDEX CONCURRENTLY IF NOT EXISTS shorts_clip ON shorts (source_id) WHERE source_type = 8 AND NOT owns_asset;
