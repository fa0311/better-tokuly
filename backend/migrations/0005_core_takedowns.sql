-- What a takedown destroys, kept until its owner can no longer appeal
-- (crates/core/src/takedown.rs). A moderator's removal deletes content in
-- several domains; an appeal that is answered with "this was wrong" puts back
-- exactly these rows.
CREATE TABLE content_takedowns (
    -- moderation_actions.id
    action_id    uuid PRIMARY KEY,
    -- tokuly.common.v1.SubjectType
    subject_type integer     NOT NULL,
    subject_id   uuid        NOT NULL,
    -- Whose content it was (users.id, a table of a later migration): it goes
    -- with their account.
    owner_id     uuid,
    taken_at     timestamptz NOT NULL DEFAULT now(),
    -- Set when the takedown was reversed; the domains put their rows back from then on.
    restored_at  timestamptz
);

CREATE INDEX content_takedowns_subject ON content_takedowns (subject_type, subject_id);
CREATE INDEX content_takedowns_owner ON content_takedowns (owner_id) WHERE owner_id IS NOT NULL;
CREATE INDEX content_takedowns_restored ON content_takedowns (restored_at) WHERE restored_at IS NOT NULL;

CREATE TABLE content_takedown_rows (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    action_id  uuid    NOT NULL REFERENCES content_takedowns (action_id) ON DELETE CASCADE,
    -- Who puts it back.
    domain     text    NOT NULL,
    -- Rows of a lower depth are put back first: the others refer to them.
    depth      integer NOT NULL,
    table_name text    NOT NULL,
    row_key    text    NOT NULL,
    -- Not a row that goes, but one that stays and loses its reference to one
    -- that goes: `data` is its key and the reference.
    is_link    boolean NOT NULL,
    data       jsonb   NOT NULL,
    -- What hangs on this row (it is a subject itself) was looked for.
    visited    boolean NOT NULL DEFAULT false,
    UNIQUE (action_id, table_name, is_link, row_key)
);

-- What a person deletes themselves is deleted here too (`forget_copies`).
CREATE INDEX content_takedown_rows_table ON content_takedown_rows (table_name);
