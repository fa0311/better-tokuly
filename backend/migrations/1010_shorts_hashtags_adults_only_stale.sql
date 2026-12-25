-- no-transaction
-- With short_hashtags_stale: the hashtags whose search document is behind.
CREATE INDEX CONCURRENTLY IF NOT EXISTS short_hashtags_stale_adults_only ON short_hashtags (id)
    WHERE indexed_adults_only_count <> adults_only_count;
