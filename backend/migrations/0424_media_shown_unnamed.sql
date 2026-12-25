-- That an upload was shown without its uploader's name, once anywhere: screening may look at it when what showed it is
-- gone (its message unsent, the picture replaced), and its case hides the owner then too (#2655).
ALTER TABLE media_assets ADD COLUMN shown_unnamed boolean NOT NULL DEFAULT false;
UPDATE media_assets SET shown_unnamed = true
WHERE id IN (SELECT asset_id FROM media_asset_holders WHERE unnamed);
