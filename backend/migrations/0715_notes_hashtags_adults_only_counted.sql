-- `hashtags.adults_only_count` (0714) of the notes marked before it. A file of its own: the notes are read here,
-- and 0714 locks the hashtags until its transaction ends.
-- The trending worker rewrites their search documents.
UPDATE hashtags h SET adults_only_count = marked.notes
FROM (SELECT nh.hashtag_id, count(*) AS notes
      FROM notes n JOIN note_hashtags nh ON nh.note_id = n.id
      WHERE n.adults_only AND n.listed
      GROUP BY nh.hashtag_id) marked
WHERE h.id = marked.hashtag_id;
