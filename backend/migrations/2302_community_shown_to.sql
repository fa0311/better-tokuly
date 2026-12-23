-- Who the uploads that threads and replies use are shown to
-- (media_asset_holders.open, tokuly_media::assets::Shown), for those from
-- before 0401_media_screening.sql.
UPDATE media_asset_holders h SET open = true, unnamed = t.anonymous
FROM community_threads t WHERE h.open IS NULL AND h.holder = 'community:thread:' || t.id;

UPDATE media_asset_holders h SET open = true, unnamed = r.anonymous
FROM community_replies r WHERE h.open IS NULL AND h.holder = 'community:reply:' || r.id;
