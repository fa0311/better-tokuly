-- A vlog can be shared with a group chat: tokuly.moments.v1.VlogAudience 4,
-- with the conversation. (3 with `circle_id` stays as it is.)
ALTER TABLE moment_vlogs
    ADD COLUMN conversation_id uuid,
    ADD CONSTRAINT moment_vlogs_conversation CHECK ((audience = 4) = (conversation_id IS NOT NULL));
