-- The run that makes a stream's lower qualities right now, and when it was
-- last heard of. Its ID is what it shows the media server. NULL: nobody
-- makes any.
ALTER TABLE live_streams
    ADD COLUMN ladder_run uuid,
    ADD COLUMN ladder_seen_at timestamptz;
