-- What a vlog plays is asked of the media domain when it is shown. Kept here
-- is the poster frame, for the calendar and for links.
ALTER TABLE moment_vlogs ADD COLUMN poster jsonb;
UPDATE moment_vlogs SET poster = video -> 'poster';
ALTER TABLE moment_vlogs DROP COLUMN video;
