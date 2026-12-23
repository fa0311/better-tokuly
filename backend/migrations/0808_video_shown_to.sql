-- Who the uploads that videos use are shown to
-- (media_asset_holders.open, tokuly_media::assets::Shown), for those from
-- before 0401_media_screening.sql.
UPDATE media_asset_holders h SET open = v.visibility NOT IN (4, 5, 7, 8)
FROM videos v WHERE h.open IS NULL AND h.holder = 'video:video:' || v.id;
