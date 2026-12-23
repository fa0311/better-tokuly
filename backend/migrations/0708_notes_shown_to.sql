-- Who the uploads that notes use are shown to
-- (media_asset_holders.open, tokuly_media::assets::Shown), for those from
-- before 0401_media_screening.sql.
UPDATE media_asset_holders h SET open = n.visibility NOT IN (4, 5, 7, 8)
FROM notes n WHERE h.open IS NULL AND h.holder = 'notes:note:' || n.id;
