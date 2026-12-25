-- Keeps the counts of 0813 exact whatever changes a video: one published, edited, marked, taken down, put back or
-- gone with its account. Per statement, not per row: the suspension of an account changes every video of its channels
-- at once, and the row of a channel is written once for all of them. Published (status 3), public or left out of
-- feeds (visibility 1 and 2), and not suspended is what the page lists for everybody.
CREATE FUNCTION channel_videos_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE channels c SET video_count = c.video_count + d.videos,
                              adults_only_video_count = c.adults_only_video_count + d.marked
        FROM (SELECT channel_id, count(*) AS videos, count(*) FILTER (WHERE adults_only) AS marked FROM now_there
              WHERE status = 3 AND visibility IN (1, 2) AND NOT suspended GROUP BY channel_id) d
        WHERE c.id = d.channel_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE channels c SET video_count = c.video_count - d.videos,
                              adults_only_video_count = c.adults_only_video_count - d.marked
        FROM (SELECT channel_id, count(*) AS videos, count(*) FILTER (WHERE adults_only) AS marked FROM before
              WHERE status = 3 AND visibility IN (1, 2) AND NOT suspended GROUP BY channel_id) d
        WHERE c.id = d.channel_id;
    ELSE
        UPDATE channels c SET video_count = c.video_count + d.videos,
                              adults_only_video_count = c.adults_only_video_count + d.marked
        FROM (SELECT channel_id, sum(way) AS videos, COALESCE(sum(way) FILTER (WHERE adults_only), 0) AS marked
              FROM (SELECT channel_id, adults_only, 1 AS way FROM now_there
                    WHERE status = 3 AND visibility IN (1, 2) AND NOT suspended
                    UNION ALL
                    SELECT channel_id, adults_only, -1 FROM before
                    WHERE status = 3 AND visibility IN (1, 2) AND NOT suspended) moved
              GROUP BY channel_id) d
        WHERE c.id = d.channel_id AND (d.videos <> 0 OR d.marked <> 0);
    END IF;
    RETURN NULL;
END
$$;

-- A trigger with transition tables is for one kind of statement, and cannot name columns.
CREATE TRIGGER channel_videos_added AFTER INSERT ON videos
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION channel_videos_count();
CREATE TRIGGER channel_videos_changed AFTER UPDATE ON videos
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION channel_videos_count();
CREATE TRIGGER channel_videos_gone AFTER DELETE ON videos
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION channel_videos_count();

-- The videos from before. In this file, so that none changes in between: creating the triggers keeps writers of
-- `videos` out until the transaction ends. Reading goes on.
UPDATE channels c SET video_count = counted.videos, adults_only_video_count = counted.marked
FROM (SELECT channel_id, count(*) AS videos, count(*) FILTER (WHERE adults_only) AS marked FROM videos
      WHERE status = 3 AND visibility IN (1, 2) AND NOT suspended GROUP BY channel_id) counted
WHERE c.id = counted.channel_id;
