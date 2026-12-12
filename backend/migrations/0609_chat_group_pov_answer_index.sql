-- no-transaction
-- A member answers a group's POV request once (0608).
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS chat_pov_answer_once ON chat_pov_requests (parent_id, target_id)
    WHERE parent_id IS NOT NULL;
