-- An earlier answer of Tokuly Bot goes along with a later question only while the asker would still be shown what it
-- was made from (#92). So the lookups an answer drew on are kept with it: which tool, asked with what, and whose things
-- it gave, as [{"tool", "arguments", "shown": {<thing>: {"people": [<person>], "granted": [<part>]}}}].
--
-- NULL: not known, and the answer is not read again. That is so for the answers in the bot's direct conversations until
-- now, which may hold what a tool gave. The answers themselves stay as they are.
ALTER TABLE chat_bot_replies ADD COLUMN looked_up jsonb;

-- No tool runs in a group, and a fixed answer is made from nothing.
UPDATE chat_bot_replies r SET looked_up = '[]'
FROM chat_messages x JOIN chat_conversations c ON c.id = x.conversation_id
WHERE x.id = r.message_id AND (c.kind <> 1 OR r.source_user_ids = '{}');
