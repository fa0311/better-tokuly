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

-- One from before screening that an anonymous post or question shows. 2302 and 1801 marked the holders of those, on a
-- database that got them together with 0424 only after it had looked. What is gone is still in the lists the two
-- domains keep. (Where 1801 and 2302 come after this file, 1815 and 2316 do the same.)
UPDATE media_assets a SET shown_unnamed = true
FROM media_asset_holders h WHERE h.unnamed AND a.id = h.asset_id AND NOT a.shown_unnamed;
DO $$
BEGIN
    IF to_regclass('ask_unnamed_uploads') IS NOT NULL THEN
        UPDATE media_assets a SET shown_unnamed = true
        FROM ask_unnamed_uploads k WHERE a.id = k.asset_id AND NOT a.shown_unnamed;
    END IF;
    IF to_regclass('community_moderated') IS NOT NULL THEN
        UPDATE media_assets a SET shown_unnamed = true
        FROM community_moderated k WHERE k.subject_type = 31 AND a.id = k.subject_id AND NOT a.shown_unnamed;
    END IF;
END
$$;
