-- What a moderation case is about in an anonymous group (#1249): who wrote it, and who has been in the group and must
-- therefore not be told. It outlives the message and the group, as the case does.
CREATE TABLE chat_moderated (
    -- tokuly.common.v1.SubjectType: a message, or an upload that screening asks about.
    subject_type    integer     NOT NULL,
    subject_id      uuid        NOT NULL,
    -- No reference: the group may be gone.
    conversation_id uuid        NOT NULL,
    -- NULL for an upload (media knows whose it is), and once the account is erased.
    author_id       uuid,
    -- Everybody who has a persona there. While the group exists its personas count too.
    there           uuid[]      NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (subject_type, subject_id, conversation_id)
);

CREATE INDEX chat_moderated_conversation ON chat_moderated (conversation_id);
