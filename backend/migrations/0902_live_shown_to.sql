-- Who the uploads that streams and clips use are shown to
-- (media_asset_holders.open, tokuly_media::assets::Shown), for those from
-- before 0401_media_screening.sql.
UPDATE media_asset_holders h SET open = s.visibility NOT IN (4, 5, 7, 8)
FROM live_streams s WHERE h.open IS NULL AND h.holder = 'live:stream:' || s.id;

-- A clip is for whoever may watch its source.
UPDATE media_asset_holders h SET open = s.visibility = 1
FROM live_clips c JOIN live_streams s ON s.id = c.stream_id
WHERE h.open IS NULL AND h.holder = 'live:clip:' || c.id;

UPDATE media_asset_holders h SET open = v.visibility = 1
FROM live_clips c JOIN videos v ON v.id = c.video_id
WHERE h.open IS NULL AND h.holder = 'live:clip:' || c.id;
