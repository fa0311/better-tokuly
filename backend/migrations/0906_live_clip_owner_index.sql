-- no-transaction
-- When a person's footage reaches fewer people, what was made from the clips
-- of it is looked at again.
CREATE INDEX CONCURRENTLY IF NOT EXISTS live_clips_owner ON live_clips (owner_id);
