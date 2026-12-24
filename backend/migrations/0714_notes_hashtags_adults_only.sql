-- How many of the listed notes of a hashtag are for adults only (0713): whoever may not see those is
-- told of the others alone, in search as well. The number of what is marked, not of what is open, so that
-- it is right as it stands for every hashtag without a marked note and only those with one are written.
ALTER TABLE hashtags
    ADD COLUMN adults_only_count         bigint NOT NULL DEFAULT 0,
    -- `adults_only_count` as last sent to the search index, like `indexed_note_count`.
    ADD COLUMN indexed_adults_only_count bigint NOT NULL DEFAULT 0;

-- The trending worker rewrites their search documents.
UPDATE hashtags h SET adults_only_count = marked.notes
FROM (SELECT nh.hashtag_id, count(*) AS notes
      FROM notes n JOIN note_hashtags nh ON nh.note_id = n.id
      WHERE n.adults_only AND n.listed
      GROUP BY nh.hashtag_id) marked
WHERE h.id = marked.hashtag_id;
