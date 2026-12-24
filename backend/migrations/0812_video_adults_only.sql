-- The mark "for adults only" has one name in every domain
-- (crates/core/src/adults_only.rs); videos had it first, as `age_restricted`.
ALTER TABLE videos RENAME COLUMN age_restricted TO adults_only;
-- A moderator's mark: the owner cannot take it off.
ALTER TABLE videos ADD COLUMN adults_only_by_staff boolean NOT NULL DEFAULT false;

-- Videos that are taken down and may come back.
UPDATE content_takedown_rows
SET data = (data - 'age_restricted') || jsonb_build_object('adults_only', data -> 'age_restricted')
WHERE table_name = 'videos' AND data ? 'age_restricted';
