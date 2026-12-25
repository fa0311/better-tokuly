-- A link that was looked up without a result says so, and one whose lookup was given up on is looked up again
-- (`tokuly_media::text_links`). A note with a preview was looked up, whether or not it says when.
ALTER TABLE notes
    ADD COLUMN link_checked_at timestamptz,
    -- When this link was written; for a note from before, now: its lookup has a day to be made up for.
    ADD COLUMN link_set_at     timestamptz NOT NULL DEFAULT now();

DELETE FROM graphile_worker._private_jobs j USING graphile_worker._private_tasks t
WHERE t.id = j.task_id AND t.identifier = 'notes.link_preview' AND j.locked_at IS NULL;
