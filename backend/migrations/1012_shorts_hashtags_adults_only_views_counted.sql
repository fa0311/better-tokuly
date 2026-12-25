-- `short_hashtags.adults_only_view_count` (1011) of the shorts marked before it. A file of its own: the shorts are
-- read here, and 1011 locks the hashtags until its transaction ends.
UPDATE short_hashtags h SET adults_only_view_count = marked.views
FROM (SELECT u.hashtag_id, sum(s.view_count)::bigint AS views
      FROM shorts s JOIN short_hashtag_uses u ON u.short_id = s.id
      WHERE s.adults_only
      GROUP BY u.hashtag_id) marked
WHERE h.id = marked.hashtag_id;
