-- Archives whose video was created while its stream never learned of it (the
-- job stopped between the two): the stream names its video, and the clips cut
-- on air belong to it, as `Live::archive` writes them. Only references and the
-- archive's state are set.
--
-- A deleted stream is left as it is: whether its streamer or a moderator
-- removed it is not written on it, and what a moderator removed must not get
-- an archive again. Its video is for a moderator to judge.
--
-- Of several videos made from one stream, the one that plays the recording's
-- upload is the archive, else the first one made.
UPDATE live_streams s
SET archive_video_id = v.id, archive_status = 4, archive_error = '', archive_changed_at = now()
FROM (
    SELECT DISTINCT ON (made.origin_id) made.origin_id AS stream_id, made.id
    FROM videos made
    JOIN live_streams of ON of.id = made.origin_id
    WHERE made.origin = 2 AND of.archive_video_id IS NULL AND of.deleted_at IS NULL
    ORDER BY made.origin_id, (made.asset_id = of.archive_asset_id) DESC NULLS LAST, made.id
) v
WHERE s.id = v.stream_id AND s.archive_video_id IS NULL AND s.deleted_at IS NULL;

-- The join with `videos`: a video deleted a moment ago may still be named by
-- its stream, and a clip that moved to it now would be deleted after it.
UPDATE live_clips c
SET video_id = v.id
FROM live_streams s
JOIN videos v ON v.id = s.archive_video_id
WHERE c.stream_id = s.id AND c.video_id IS NULL AND s.deleted_at IS NULL;
