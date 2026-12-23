-- Who the uploads that shorts use are shown to
-- (media_asset_holders.open, tokuly_media::assets::Shown), for those from
-- before 0401_media_screening.sql.
UPDATE media_asset_holders h SET open = s.visibility NOT IN (4, 5, 7, 8)
FROM shorts s WHERE h.open IS NULL AND h.holder = 'shorts:short:' || s.id;
