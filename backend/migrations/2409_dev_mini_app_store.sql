-- What a mini app is for, in its developer's words: part of the manifest, so
-- it is reviewed with it. Those there are start with their application's
-- description, which is what a moderator read beside them.
ALTER TABLE dev_mini_apps ADD COLUMN description text NOT NULL DEFAULT '';
ALTER TABLE dev_mini_apps ADD COLUMN live_description text;

UPDATE dev_mini_apps m
SET description = left(a.description, 200),
    live_description = CASE WHEN m.live_name IS NOT NULL THEN left(a.description, 200) END
FROM dev_apps a
WHERE a.id = m.app_id;

-- The mini apps a person has opened, until they remove one.
CREATE TABLE dev_mini_app_uses (
    app_id  uuid        NOT NULL REFERENCES dev_mini_apps (app_id) ON DELETE CASCADE,
    user_id uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    used_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (app_id, user_id)
);

CREATE INDEX dev_mini_app_uses_recent ON dev_mini_app_uses (user_id, used_at DESC, app_id DESC);

-- Whoever granted one something has used it.
INSERT INTO dev_mini_app_uses (app_id, user_id, used_at)
SELECT app_id, user_id, updated_at FROM dev_mini_app_grants WHERE NOT draft;
