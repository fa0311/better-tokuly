-- Who shows an upload is written down once, also while the content is taken down (crates/media/src/takedown.rs): its
-- holders stay in media_asset_holders with a mark. The copy of them in media_takedown_holders did not say everything (a
-- photo that opens once came back without `addressed`, so its files went to the public bucket), and brought back holders
-- that had let go of the upload meanwhile.
--
-- The uploads first and in ID order, like everything that changes a hold.
DO
$$
BEGIN
    PERFORM id FROM media_assets
    WHERE id IN (SELECT asset_id FROM media_takedown_holders
                 UNION SELECT asset_id FROM media_asset_holders WHERE holder LIKE 'admin:takedown:%'
                 UNION SELECT subject_id FROM content_takedowns WHERE subject_type = 31)
    ORDER BY id FOR UPDATE;
END
$$;

-- The takedown (moderation_actions.id) of the content this holder stands for: it only keeps the files (`keeps`) until
-- that is reversed or final. On the takedown's own holder (`admin:takedown:<id>`): the upload itself was taken down.
ALTER TABLE media_asset_holders ADD COLUMN taken_down_by uuid;

-- 1. What was remembered of content that is taken down. For an upload that was itself taken down nothing was needed:
-- whatever shows it has never let go of it, or did so for good.
INSERT INTO media_asset_holders (asset_id, holder, open, unnamed, ends_at, keeps, taken_down_by)
SELECT DISTINCT ON (k.asset_id, k.holder) k.asset_id, k.holder, k.open, k.unnamed, k.ends_at, true, k.action_id
FROM media_takedown_holders k
WHERE NOT EXISTS (SELECT 1 FROM content_takedowns t WHERE t.action_id = k.action_id AND t.subject_type = 31)
ORDER BY k.asset_id, k.holder, k.action_id DESC
ON CONFLICT (asset_id, holder) DO UPDATE SET keeps = true, taken_down_by = EXCLUDED.taken_down_by;

-- 2. Takedowns of uploads themselves, and of uploads that their domain deleted by force while something else showed them.
UPDATE media_asset_holders h SET taken_down_by = substr(h.holder, 16)::uuid
WHERE h.holder LIKE 'admin:takedown:%'
  AND (EXISTS (SELECT 1 FROM content_takedowns t
               WHERE t.action_id = substr(h.holder, 16)::uuid AND t.subject_type = 31 AND t.restored_at IS NULL)
       OR EXISTS (SELECT 1 FROM media_assets a JOIN media_asset_holders s ON s.asset_id = a.id AND NOT s.keeps
                  WHERE a.id = h.asset_id AND a.taken_down_by = substr(h.holder, 16)::uuid));

-- 3. An upload that was taken down itself, and shown again because a note that shows it came back.
UPDATE media_assets a
SET taken_down_by = h.taken_down_by, held_before_takedown = a.held_at IS NOT NULL, held_at = COALESCE(a.held_at, now())
FROM media_asset_holders h
WHERE h.asset_id = a.id AND h.holder LIKE 'admin:takedown:%' AND h.taken_down_by IS NOT NULL
  AND a.taken_down_by IS NULL AND a.deleted_at IS NULL;

-- 4. Holders that came back with the reversed takedown of an upload although their content had let go of it: whatever
-- still showed it had never been let go of. They are those made as the takedown was reversed, for content that is older
-- than the takedown: within a minute, before its author can have put the upload into something older again. (Reversed
-- takedowns are remembered for seven days; what names an account and no content, a picture in a profile, is left alone.)
-- The sweep moves the files out of the public bucket, and they are deleted.
CREATE TEMPORARY TABLE media_came_back ON COMMIT DROP AS
SELECT h.asset_id, h.holder
FROM content_takedowns t JOIN media_asset_holders h ON h.asset_id = t.subject_id,
     LATERAL (SELECT substring(h.holder FROM '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$')::uuid AS id) content
WHERE t.subject_type = 31 AND NOT h.keeps
  AND h.created_at BETWEEN t.restored_at AND t.restored_at + interval '1 minute'
  AND uuid_extract_timestamp(content.id) < t.taken_at
  AND NOT EXISTS (SELECT 1 FROM users WHERE id = content.id)
  -- Unless the content itself was taken down as well and is back.
  AND NOT EXISTS (SELECT 1 FROM content_takedowns c WHERE c.subject_id = content.id AND c.restored_at IS NOT NULL);

DELETE FROM media_asset_holders h USING media_came_back b WHERE h.asset_id = b.asset_id AND h.holder = b.holder;

UPDATE media_assets a SET withdrawn_at = COALESCE(a.withdrawn_at, now()), detached_at = now()
WHERE a.id IN (SELECT asset_id FROM media_came_back) AND a.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM media_asset_holders h WHERE h.asset_id = a.id AND NOT h.keeps);

UPDATE media_assets a SET holder_count = c.count
FROM (SELECT a.id, count(h.holder)::int AS count FROM media_assets a LEFT JOIN media_asset_holders h ON h.asset_id = a.id
      WHERE a.id IN (SELECT asset_id FROM media_takedown_holders
                     UNION SELECT subject_id FROM content_takedowns WHERE subject_type = 31)
      GROUP BY a.id) c
WHERE a.id = c.id AND a.holder_count <> c.count;

DROP TABLE media_takedown_holders;
