-- What a video plays is asked of the media domain when it is shown
-- (tokuly_media::assets::videos; docs/domains/media.md, "Pictures are copied,
-- videos are asked for"). Kept here is the poster frame, which the card falls
-- back to when a thumbnail of the owner's goes.
ALTER TABLE videos ADD COLUMN poster jsonb;
UPDATE videos SET poster = playback -> 'poster' WHERE playback IS NOT NULL;
ALTER TABLE videos DROP COLUMN playback;
