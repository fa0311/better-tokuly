-- Who came to a group later has not read what was said before (#2982). `history_from_seq` does not tell them: it also
-- moves when somebody clears the history of a conversation they did read.
ALTER TABLE chat_members
    -- The conversation's newest message when they came: what is after it was said to them too.
    ADD COLUMN joined_seq bigint NOT NULL DEFAULT 0;

-- Of those who are in already: the last message before they came, at most where their history begins. For whoever never
-- cleared it that is the first row looked at.
UPDATE chat_members m SET joined_seq = COALESCE(
    (SELECT x.seq FROM chat_messages x
     WHERE x.conversation_id = m.conversation_id AND x.seq <= m.history_from_seq AND x.created_at < m.joined_at
     ORDER BY x.seq DESC LIMIT 1), 0)
WHERE m.history_from_seq > 0;
