-- Photos and videos that each person opens once (crates/chat/src/view_once.rs, docs/domains/chat.md).
CREATE TABLE chat_view_once (
    message_id uuid        PRIMARY KEY REFERENCES chat_messages (id) ON DELETE CASCADE,
    video      boolean     NOT NULL,
    -- When the last view ends, once nobody is left who may still open it.
    closes_at  timestamptz,
    -- When the job took the upload away, and when it let go of the file (a report may still come in between).
    over_at    timestamptz,
    erased_at  timestamptz
);

CREATE INDEX chat_view_once_closing ON chat_view_once (closes_at) WHERE closes_at IS NOT NULL AND over_at IS NULL;
CREATE INDEX chat_view_once_over ON chat_view_once (over_at) WHERE over_at IS NOT NULL AND erased_at IS NULL;

-- Who may open it: the members it was sent to. Whoever leaves the conversation cannot any more.
CREATE TABLE chat_view_once_recipients (
    message_id      uuid        NOT NULL REFERENCES chat_view_once (message_id) ON DELETE CASCADE,
    conversation_id uuid        NOT NULL,
    user_id         uuid        NOT NULL,
    -- The view the person's device chose: the same one again (a retry) is no second view.
    view_id         text,
    opened_at       timestamptz,
    -- Until when the addresses of this view answer.
    ends_at         timestamptz,
    PRIMARY KEY (message_id, user_id),
    FOREIGN KEY (conversation_id, user_id) REFERENCES chat_members (conversation_id, user_id) ON DELETE CASCADE,
    CHECK ((view_id IS NULL) = (opened_at IS NULL) AND (view_id IS NULL) = (ends_at IS NULL))
);

CREATE INDEX chat_view_once_recipients_member ON chat_view_once_recipients (conversation_id, user_id);

-- Nobody is left to open it: the last of them did, left, or cleared the history. Whoever changes a recipient holds the
-- lock on the conversation, so this sees every other change.
CREATE FUNCTION chat_view_once_close() RETURNS trigger LANGUAGE plpgsql AS
$$
BEGIN
    UPDATE chat_view_once v
    SET closes_at = GREATEST(now(), (SELECT max(r.ends_at) FROM chat_view_once_recipients r WHERE r.message_id = v.message_id))
    WHERE v.message_id = OLD.message_id AND v.closes_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM chat_view_once_recipients r WHERE r.message_id = v.message_id AND r.opened_at IS NULL);
    RETURN NULL;
END
$$;

CREATE TRIGGER chat_view_once_close AFTER UPDATE OF opened_at OR DELETE ON chat_view_once_recipients
    FOR EACH ROW EXECUTE FUNCTION chat_view_once_close();
