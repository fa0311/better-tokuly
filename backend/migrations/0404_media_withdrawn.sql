-- An upload whose content is over for good (a message that disappeared) while something still keeps its files
-- (crates/media/src/assets.rs, "Withdrawn assets").

-- The holder shows the asset to nobody: it only keeps the files, as the evidence of a report or a case does.
ALTER TABLE media_asset_holders ADD COLUMN keeps boolean NOT NULL DEFAULT false;
UPDATE media_asset_holders SET keeps = true
WHERE holder = 'media:review' OR holder LIKE 'admin:case:%' OR holder LIKE 'video:retired:%';

-- Since when nobody is shown it any more, its owner included. Never taken back.
ALTER TABLE media_assets ADD COLUMN withdrawn_at timestamptz;
