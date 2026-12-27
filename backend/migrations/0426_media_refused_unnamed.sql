-- An upload that was to be shown without its uploader's name, and that screening refused, counts as shown that way: its
-- case hides whose it is, and asks the upload (`authorship_of`) (#2886). Until now only the event that opened the case
-- said so, by naming nobody. 31 is an upload (tokuly.common.v1.SubjectType). (Tests build this domain without admin.)
DO $$
BEGIN
    IF to_regclass('moderation_cases') IS NOT NULL THEN
        UPDATE media_assets a SET shown_unnamed = true
        FROM moderation_cases m
        WHERE m.subject_type = 31 AND m.owner_hidden AND a.id = m.subject_id AND NOT a.shown_unnamed;
    END IF;
END
$$;

-- One whose case is not opened yet. A file of another server has no owner to name.
UPDATE media_assets a SET shown_unnamed = true
FROM outbox o
WHERE o.topic = 'media.asset.flagged' AND o.data ->> 'owner_id' IS NULL
  AND a.id = (o.data ->> 'asset_id')::uuid AND a.owner_id IS NOT NULL AND NOT a.shown_unnamed;
