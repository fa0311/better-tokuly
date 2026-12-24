-- A refresh whose answer got lost is repeated until its answer is known to have arrived, not for a time after it.
-- Access tokens name the rotation they were issued with, and the first request with one says that it arrived.
ALTER TABLE sessions ADD COLUMN rotation integer NOT NULL DEFAULT 0;
-- Nothing says of a rotation made before this whether its answer arrived: it is taken as used when it was made,
-- which leaves it the time it had.
ALTER TABLE sessions RENAME COLUMN rotated_at TO rotation_used_at;

COMMENT ON COLUMN sessions.rotation IS 'How often the refresh token was rotated: names the last rotation.';
COMMENT ON COLUMN sessions.rotation_used_at IS
    'When the first request came with an access token of the last rotation; NULL: none yet, its answer may be lost.';
COMMENT ON COLUMN sessions.rotated_by IS
    'The client whose request made the last rotation (web or app, and its user agent without version numbers); NULL: rotated before this was kept, or never.';
