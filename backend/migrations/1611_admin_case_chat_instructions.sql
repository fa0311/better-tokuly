-- What the members of a chat asked of the AI account there when a message of the chat was reported (#92), from the
-- latest report that carried it. For the moderators of the case only. Not part of the case's row: it is by other people
-- than the message, and goes when one of them erases their account.
CREATE TABLE moderation_case_chat_instructions (
    case_id    uuid        PRIMARY KEY REFERENCES moderation_cases (id) ON DELETE CASCADE,
    text       text        NOT NULL,
    author_ids uuid[]      NOT NULL,
    changed_by uuid,
    changed_at timestamptz NOT NULL
);

-- An account's erasure looks for what it wrote.
CREATE INDEX moderation_case_chat_instructions_authors ON moderation_case_chat_instructions USING gin (author_ids);
