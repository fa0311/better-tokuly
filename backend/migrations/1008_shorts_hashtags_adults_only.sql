-- How many of the public shorts of a hashtag are for adults only (1007): whoever may not see those is
-- told of the others alone, in search as well. The number of what is marked, not of what is open, so that
-- it is right as it stands for every hashtag without a marked short and only those with one are written.
ALTER TABLE short_hashtags
    ADD COLUMN adults_only_count         bigint NOT NULL DEFAULT 0,
    -- `adults_only_count` as of the last search document written, like `indexed_count`.
    ADD COLUMN indexed_adults_only_count bigint NOT NULL DEFAULT 0;
