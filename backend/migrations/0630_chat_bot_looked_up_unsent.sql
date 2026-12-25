-- What Tokuly Bot looked up for a question, with what it was asked to search for, goes when the question is unsent
-- (`Chat::tombstone`). Questions unsent before it did so still have theirs. The answers stay as they are.
--
-- One statement: it locks only the rows it clears, which nothing else writes once their question is unsent, and there
-- are lookups only since 0629, which no release has.
UPDATE chat_bot_replies r SET looked_up = NULL
FROM chat_messages x
WHERE x.id = r.message_id AND x.deleted_at IS NOT NULL AND r.looked_up <> '[]';
