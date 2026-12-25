-- `short_hashtags.adults_only_count` (1008) of the shorts marked before it. A file of its own: the shorts are read
-- here, and 1008 locks the hashtags until its transaction ends.
-- The ranking worker rewrites their search documents.
UPDATE short_hashtags h SET adults_only_count = marked.shorts
FROM (SELECT u.hashtag_id, count(*) AS shorts
      FROM shorts s JOIN short_hashtag_uses u ON u.short_id = s.id
      WHERE s.adults_only
      GROUP BY u.hashtag_id) marked
WHERE h.id = marked.hashtag_id;
