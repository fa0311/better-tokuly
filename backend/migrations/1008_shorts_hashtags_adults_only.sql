-- How many of the public shorts of a hashtag are for adults only (1007): whoever may not see those is
-- told of the others alone, in search as well. The number of what is marked, not of what is open, so that
-- it is right as it stands for every hashtag without a marked short and only those with one are written.
ALTER TABLE short_hashtags
    ADD COLUMN adults_only_count         bigint NOT NULL DEFAULT 0,
    -- `adults_only_count` as of the last search document written, like `indexed_count`.
    ADD COLUMN indexed_adults_only_count bigint NOT NULL DEFAULT 0;

-- The ranking worker rewrites their search documents.
UPDATE short_hashtags h SET adults_only_count = marked.shorts
FROM (SELECT u.hashtag_id, count(*) AS shorts
      FROM shorts s JOIN short_hashtag_uses u ON u.short_id = s.id
      WHERE s.adults_only
      GROUP BY u.hashtag_id) marked
WHERE h.id = marked.hashtag_id;
