-- A note goes to other servers when it becomes everyone's, whenever that is (docs/domains/federation.md, "When a note is
-- sent").

-- Since when the account federates: no note from before is sent. Of an account that was off in between nothing says when
-- it was turned on again, so for those of today it is the first time.
ALTER TABLE federation_accounts ADD COLUMN enabled_since timestamptz NOT NULL DEFAULT now();
UPDATE federation_accounts SET enabled_since = created_at;

-- What waits to go out says what made the note everyone's (`publishing::Publication`). `first` was a new note; `again`
-- one that other servers had before, and it stays that.
UPDATE federation_held_notes SET publication = CASE publication
    WHEN '"first"' THEN '{"whole": "posted"}'::jsonb ELSE '{"whole": "unlocked"}' END
WHERE publication IN ('"first"', '"again"');

UPDATE graphile_worker._private_jobs j SET payload = jsonb_set(j.payload::jsonb, '{publication}', CASE j.payload ->> 'publication'
    WHEN 'first' THEN '{"whole": "posted"}'::jsonb ELSE '{"whole": "unlocked"}' END)::json
FROM graphile_worker._private_tasks t
WHERE j.task_id = t.id AND t.identifier = 'federation.publish_note' AND j.payload ->> 'publication' IN ('first', 'again');
