-- What a clip's search document and the audience of its media were written from: whether the owner of its footage was
-- locked or suspended. The hourly job (live.owner_locks) finds by it the clips a missed change left behind.
ALTER TABLE live_clips
    ADD COLUMN IF NOT EXISTS owner_locked boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS suspended    boolean NOT NULL DEFAULT false;

-- Nobody knows what the documents of the clips so far were written from: a suspension did not reach them. Each is marked
-- as the opposite of its account, so the job's first run writes them all again. Nothing else reads the mark.
UPDATE live_clips c SET suspended = u.banned_at IS NULL FROM users u WHERE u.id = c.owner_id;
