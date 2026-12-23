-- Whether others may use someone's messages with an AI is a yes that person gave, never a default.
--
-- `allow_message_use` counts only where `message_use_chosen` is true: the values stored by age
-- (0600, 0601) stay as they are and mean nothing. Nobody is given an answer here.
ALTER TABLE chat_ai_user_settings
    -- Which wording of the question they answered (`MESSAGE_USE_WORDING`); NULL: no answer.
    ADD COLUMN message_use_wording     smallint,
    -- When they answered; NULL: no answer, or one from before it was recorded.
    ADD COLUMN message_use_answered_at timestamptz;

-- Who chose keeps their choice: made at the switch, whose words are wording 1.
UPDATE chat_ai_user_settings SET message_use_wording = 1 WHERE message_use_chosen;

ALTER TABLE chat_ai_user_settings
    ADD CONSTRAINT chat_ai_message_use_answer CHECK (message_use_chosen = (message_use_wording IS NOT NULL));

COMMENT ON COLUMN chat_ai_user_settings.allow_message_use IS
    'The answer where message_use_chosen; otherwise a leftover of the defaults by age, which counts for nothing.';

-- The question is put to a member where it first matters, once per conversation.
ALTER TABLE chat_members
    -- An AI was asked here and messages of this member, who had not answered, were left out.
    ADD COLUMN ai_left_out_at         timestamptz,
    -- They said "not now" here.
    ADD COLUMN ai_question_put_off_at timestamptz;

-- The answer to this message was made with messages of other people left out for want of their
-- consent: told to the asker only.
ALTER TABLE chat_bot_replies
    ADD COLUMN left_out boolean NOT NULL DEFAULT false;

-- An answer in the bot's direct conversation may repeat the title or the place of a plan it had
-- looked at, whose authors were not kept with it: from now on they are. For the answers so far they
-- are unknown, as for those from before sources were kept (0604), and an unknown one is not read
-- again. The answers themselves stay as they are.
UPDATE chat_bot_replies r SET source_user_ids = NULL
FROM chat_messages x JOIN chat_conversations c ON c.id = x.conversation_id
WHERE x.id = r.message_id AND c.kind = 1 AND r.source_user_ids <> '{}';
