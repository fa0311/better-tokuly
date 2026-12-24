-- What a blocked sender sends is no longer stored (docs/domains/ask.md), so nothing is marked as dropped any more.

-- Those from before leave as if their recipient had deleted them: the sender keeps seeing them as waiting, and the
-- periodic purge erases them with their uploads once the retention, counted from the sending, has passed.
UPDATE ask_questions SET removed_at = created_at, removed_by = 1 WHERE dropped AND removed_at IS NULL;
UPDATE ask_prompt_responses SET removed_at = created_at, removed_by = 1, published_at = NULL WHERE dropped AND removed_at IS NULL;
DELETE FROM ask_flames WHERE dropped;

-- The partial indexes on the column go with it.
ALTER TABLE ask_questions DROP COLUMN dropped;
ALTER TABLE ask_prompt_responses DROP COLUMN dropped;
ALTER TABLE ask_flames DROP COLUMN dropped;

CREATE INDEX ask_questions_inbox ON ask_questions (owner_id, folder, id DESC) WHERE removed_at IS NULL;
CREATE INDEX ask_questions_purge ON ask_questions (removed_at) WHERE removed_at IS NOT NULL;
CREATE INDEX ask_prompt_responses_received ON ask_prompt_responses (prompt_id, id DESC) WHERE removed_at IS NULL;
