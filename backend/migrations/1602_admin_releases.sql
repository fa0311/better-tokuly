-- What the last look at the published releases found: one row, written by the
-- worker at most once a day and compared with the running version on read.
CREATE TABLE admin_releases (
    only_row         boolean     PRIMARY KEY DEFAULT true CHECK (only_row),
    -- When the releases were last asked for, whether that worked or not.
    checked_at       timestamptz NOT NULL DEFAULT now(),
    -- The newest stable release, and the newest that fixes a vulnerability.
    -- NULL until one was seen.
    newest           jsonb,
    newest_security  jsonb,
    -- The security release the admins were last told about.
    notified_version text
);
