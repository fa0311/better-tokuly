-- A link that was looked up without a result says so, and one whose lookup was given up on is looked up again
-- (`tokuly_media::text_links`). A note with a preview was looked up, whether or not it says when.
ALTER TABLE notes
    ADD COLUMN link_checked_at timestamptz,
    -- When this link was written; for a note from before, now: its lookup has a day to be made up for.
    ADD COLUMN link_set_at     timestamptz NOT NULL DEFAULT now();

-- The lookups that wait go on as jobs of the media domain, each at its time (as those of chat, 0642).
INSERT INTO graphile_worker._private_tasks (identifier) VALUES ('media.text_link') ON CONFLICT DO NOTHING;
UPDATE graphile_worker._private_jobs j SET
    task_id = new.id,
    key = 'media.text_link:notes:' || substr(j.key, length('notes.link_preview:') + 1),
    payload = (j.payload::jsonb - 'note_id' || jsonb_build_object('table', 'notes', 'id', j.payload->'note_id'))::json
FROM graphile_worker._private_tasks old, graphile_worker._private_tasks new
WHERE j.task_id = old.id AND old.identifier = 'notes.link_preview' AND new.identifier = 'media.text_link' AND j.locked_at IS NULL;
