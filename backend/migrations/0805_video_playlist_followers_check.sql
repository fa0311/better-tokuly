-- Reads every playlist once, in a transaction of its own that lets reads and writes go on (0804).
ALTER TABLE playlists VALIDATE CONSTRAINT playlists_visibility_check;
