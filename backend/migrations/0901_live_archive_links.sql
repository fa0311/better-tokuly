-- Archives whose video was created while its stream never learned of it (the
-- job stopped between the two): the stream names its video, and the clips cut
-- on air belong to it, as `Live::archive` writes them. Only references are set.
UPDATE live_streams s
SET archive_video_id = v.id, archive_status = 4, archive_error = '', archive_changed_at = now()
FROM videos v
WHERE v.origin = 2 AND v.origin_id = s.id AND s.archive_video_id IS NULL;

UPDATE live_clips c
SET video_id = s.archive_video_id
FROM live_streams s
WHERE c.stream_id = s.id AND c.video_id IS NULL AND s.archive_video_id IS NOT NULL;
