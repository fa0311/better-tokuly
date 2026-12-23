-- Appeals: a decision against a person can be looked at again, once
-- (crates/admin/src/appeals.rs).

ALTER TABLE moderation_actions
    -- How many days from created_at the person may appeal. NULL: never (what
    -- answered an appeal, a withheld upload whose case is decided). The default
    -- is for the decisions made before, which count from their own date too;
    -- what they removed was not kept, so it does not come back.
    ADD COLUMN appeal_days integer DEFAULT 30,
    -- The decision no longer stands: an appeal reversed or changed it, or the
    -- withheld upload was released. It then counts against nobody.
    ADD COLUMN undone_at   timestamptz,
    ADD COLUMN undone_by   uuid REFERENCES users (id) ON DELETE SET NULL,
    -- The decision this one took the place of, in answer to an appeal.
    ADD COLUMN replaces    uuid REFERENCES moderation_actions (id) ON DELETE SET NULL;

-- From now on every entry says it itself. (No row is rewritten: those that are
-- there keep reading 30.)
ALTER TABLE moderation_actions ALTER COLUMN appeal_days DROP DEFAULT;

CREATE TABLE moderation_appeals (
    id           uuid PRIMARY KEY DEFAULT uuidv7(),
    -- One per decision, whatever became of it.
    action_id    uuid        NOT NULL UNIQUE REFERENCES moderation_actions (id) ON DELETE CASCADE,
    appellant_id uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    text         text        NOT NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    -- Who is looking at it.
    assignee_id  uuid REFERENCES users (id) ON DELETE SET NULL,
    taken_at     timestamptz,
    answered_at  timestamptz,
    answered_by  uuid REFERENCES users (id) ON DELETE SET NULL,
    -- tokuly.admin.v1.AppealOutcome
    outcome      integer,
    -- Shown to the person.
    answer       text        NOT NULL DEFAULT '',
    -- Staff only.
    note         text        NOT NULL DEFAULT '',
    -- Reversed, but what was removed could not come back.
    content_lost boolean     NOT NULL DEFAULT false,
    CHECK ((answered_at IS NULL) = (outcome IS NULL))
);

CREATE INDEX moderation_appeals_open ON moderation_appeals (created_at, id) WHERE answered_at IS NULL;
CREATE INDEX moderation_appeals_answered ON moderation_appeals (answered_at DESC, id DESC) WHERE answered_at IS NOT NULL;
CREATE INDEX moderation_appeals_appellant ON moderation_appeals (appellant_id);
CREATE INDEX moderation_appeals_assignee ON moderation_appeals (assignee_id) WHERE assignee_id IS NOT NULL;
CREATE INDEX moderation_appeals_answered_by ON moderation_appeals (answered_by) WHERE answered_by IS NOT NULL;
