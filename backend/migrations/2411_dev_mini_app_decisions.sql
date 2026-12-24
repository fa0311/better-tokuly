-- Staff can take the approved copy of one mini app down, and what staff decided
-- stays on record: for whoever reviews the next revision, and for the owner.
ALTER TABLE dev_mini_apps DROP CONSTRAINT dev_mini_apps_review_state_check;
ALTER TABLE dev_mini_apps ADD CONSTRAINT dev_mini_apps_review_state_check
    CHECK (review_state IN ('draft', 'in_review', 'approved', 'rejected', 'taken_down'));

-- With the application, not the mini app: a developer who takes theirs out of
-- Tokuly and puts it back does not start with a clean record.
CREATE TABLE dev_mini_app_decisions (
    id           uuid PRIMARY KEY DEFAULT uuidv7(),
    app_id       uuid        NOT NULL REFERENCES dev_apps (id) ON DELETE CASCADE,
    kind         text        NOT NULL CHECK (kind IN ('approved', 'rejected', 'taken_down', 'marked_adults_only', 'unmarked_adults_only')),
    -- What it was called and opened when it was decided on.
    name         text        NOT NULL,
    launch_url   text        NOT NULL,
    reason       text        NOT NULL DEFAULT '',
    moderator_id uuid        REFERENCES users (id) ON DELETE SET NULL,
    decided_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX dev_mini_app_decisions_app ON dev_mini_app_decisions (app_id, decided_at DESC, id DESC);
CREATE INDEX dev_mini_app_decisions_moderator ON dev_mini_app_decisions (moderator_id);

-- The last decision on each mini app is known from its row.
INSERT INTO dev_mini_app_decisions (app_id, kind, name, launch_url, reason, moderator_id, decided_at)
SELECT app_id, review_state, name, launch_url, review_note, reviewed_by, reviewed_at
FROM dev_mini_apps
WHERE review_state IN ('approved', 'rejected') AND reviewed_at IS NOT NULL;

-- An approval whose draft was edited since: the approved copy remembers it.
INSERT INTO dev_mini_app_decisions (app_id, kind, name, launch_url, decided_at)
SELECT app_id, 'approved', live_name, live_launch_url, approved_at
FROM dev_mini_apps
WHERE approved_at IS NOT NULL AND live_name IS NOT NULL AND live_launch_url IS NOT NULL AND review_state <> 'approved';

-- A mark in force. By whom and when was not written down: not later than the last change of the row.
INSERT INTO dev_mini_app_decisions (app_id, kind, name, launch_url, decided_at)
SELECT app_id, 'marked_adults_only', COALESCE(live_name, name), COALESCE(live_launch_url, launch_url), updated_at
FROM dev_mini_apps
WHERE marked_adults_only;

CREATE INDEX dev_mini_apps_taken_down ON dev_mini_apps (reviewed_at DESC, app_id DESC) WHERE review_state = 'taken_down';
