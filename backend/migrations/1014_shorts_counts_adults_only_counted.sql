-- The counts of 1013 of the shorts marked before it. A file of its own: the shorts are read here, and 1013 locks
-- both tables until its transaction ends.
UPDATE short_sounds d SET adults_only_count = marked.shorts
FROM (SELECT sound_id, count(*) AS shorts FROM shorts WHERE listed AND adults_only GROUP BY sound_id) marked
WHERE d.id = marked.sound_id;

UPDATE shorts o SET adults_only_remix_count = marked.shorts
FROM (SELECT remix_of_id, count(*) AS shorts FROM shorts WHERE listed AND adults_only GROUP BY remix_of_id) marked
WHERE o.id = marked.remix_of_id;

-- The views of a hashtag were counted only while one of its shorts was active, and stayed when the last one went.
-- From here on they move with the shorts and their views.
UPDATE short_hashtags h SET view_count = counted.views, adults_only_view_count = counted.marked
FROM (SELECT t.id, COALESCE(sum(s.view_count), 0)::bigint AS views,
             COALESCE(sum(s.view_count) FILTER (WHERE s.adults_only), 0)::bigint AS marked
      FROM short_hashtags t
      LEFT JOIN short_hashtag_uses u ON u.hashtag_id = t.id
      LEFT JOIN shorts s ON s.id = u.short_id
      GROUP BY t.id) counted
WHERE h.id = counted.id AND (h.view_count, h.adults_only_view_count) IS DISTINCT FROM (counted.views, counted.marked);
