-- Playlists get the followers audience videos have (6, tokuly.common.v1.Visibility),
-- so one rule settles both for an owner under 16. Existing playlists keep theirs.
ALTER TABLE playlists
    DROP CONSTRAINT playlists_visibility_check,
    ADD CONSTRAINT playlists_visibility_check CHECK (visibility IN (1, 3, 5, 6)) NOT VALID;
ALTER TABLE playlists VALIDATE CONSTRAINT playlists_visibility_check;
