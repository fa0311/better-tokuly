-- A classifier's score does nothing before an upload is attached to something
-- open (crates/media/src/gate.rs). Until now a score above the hold threshold
-- withheld an upload, and opened a case, as soon as it was known: also one that
-- nobody posted, or that was meant for friends. Those are given back.
--
-- An upload withheld that way never left PROCESSING, and nothing could use it.
-- One that something had used was READY, or keeps the case it has: what was
-- shown to everyone stays with the moderators. The score stays too, for the day
-- its owner tries to show it to everyone. No upload is deleted; the unused ones
-- have the usual time from now on. The worker's sweep moves the files back and
-- publishes them; the cases themselves are closed by 1606.
CREATE TEMPORARY TABLE withheld_unused ON COMMIT DROP AS
SELECT a.id
FROM media_assets a JOIN media_screenings s ON s.asset_id = a.id
WHERE a.status = 2 AND a.held_at IS NOT NULL AND a.deleted_at IS NULL
  AND s.case_opened_at IS NOT NULL AND s.decided_at IS NULL AND NOT s.matched
  AND EXISTS (SELECT 1 FROM media_asset_holders h WHERE h.asset_id = a.id AND h.holder = 'media:review')
  AND NOT EXISTS (SELECT 1 FROM media_asset_holders h
                  WHERE h.asset_id = a.id AND h.holder <> 'media:review' AND h.holder NOT LIKE 'admin:case:%');

-- Cases that were asked for and not opened yet.
DELETE FROM outbox
WHERE topic = 'media.asset.flagged' AND data ->> 'asset_id' IN (SELECT id::text FROM withheld_unused);

-- What kept them for the case, and showed them to its moderators.
DELETE FROM media_asset_holders WHERE asset_id IN (SELECT id FROM withheld_unused);
UPDATE media_assets SET held_at = NULL, holder_count = 0, detached_at = now()
WHERE id IN (SELECT id FROM withheld_unused);
UPDATE media_screenings SET case_opened_at = NULL WHERE asset_id IN (SELECT id FROM withheld_unused);
