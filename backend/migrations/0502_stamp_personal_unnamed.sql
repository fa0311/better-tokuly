-- A stamp somebody made themselves says to nobody whose it is, and so does the picture it was made of when screening
-- asks about it (#2655).
UPDATE media_asset_holders h SET unnamed = true
FROM stamps s
WHERE s.owner_id IS NOT NULL AND h.asset_id = s.asset_id AND h.holder = 'stamp:' || s.id AND NOT h.unnamed;

UPDATE media_assets a SET shown_unnamed = true
FROM stamps s
WHERE s.owner_id IS NOT NULL AND a.id = s.asset_id AND NOT a.shown_unnamed;
