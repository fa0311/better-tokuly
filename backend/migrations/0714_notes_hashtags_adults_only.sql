-- How many of the listed notes of a hashtag are for adults only (0713): whoever may not see those is
-- told of the others alone, in search as well. The number of what is marked, not of what is open, so that
-- it is right as it stands for every hashtag without a marked note and only those with one are written.
ALTER TABLE hashtags
    ADD COLUMN adults_only_count         bigint NOT NULL DEFAULT 0,
    -- `adults_only_count` as last sent to the search index, like `indexed_note_count`.
    ADD COLUMN indexed_adults_only_count bigint NOT NULL DEFAULT 0;
