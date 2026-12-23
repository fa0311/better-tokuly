-- What a short plays is asked of the media domain when it is shown. Kept here
-- is the poster frame, which the cover falls back to.
ALTER TABLE shorts ADD COLUMN poster jsonb;
UPDATE shorts SET poster = playback -> 'poster' WHERE playback IS NOT NULL;
ALTER TABLE shorts DROP COLUMN playback;
