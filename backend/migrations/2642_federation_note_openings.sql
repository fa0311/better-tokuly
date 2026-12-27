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

-- A note that comes back is another object to other servers (`documents::Published`): `generation` says which publication
-- it is, and is in the address of all but the first. Until now every one went out under the first address, so what is
-- out is publication 1, however often it was sent.
-- (The key of the table takes it in in 2645.)
ALTER TABLE federation_note_inboxes ADD COLUMN generation integer NOT NULL DEFAULT 1;

-- What is said of it goes on: a `Create` or `Update` only if it is of the last time, as before (0 is none).
UPDATE federation_deliveries d SET generation = CASE WHEN d.kind = 'delete' OR d.generation = n.generation THEN 1 ELSE 0 END
FROM federation_notes n WHERE n.note_id = d.note_id AND n.generation > 1;
UPDATE federation_notes SET generation = 1 WHERE generation > 1;

-- A `Delete` is final from now on. One of a note that is out again under the same address was not sent any more.
UPDATE federation_deliveries d
SET status = 'cancelled', last_error = 'the note is published again', retry_at = NULL, completed_at = now()
FROM federation_notes n
WHERE n.note_id = d.note_id AND n.state = 'published' AND d.kind = 'delete' AND d.status IN ('pending', 'retrying');

-- Which publication a like or boost is of: whoever does it again when the note is back can take that back.
ALTER TABLE federation_interactions ADD COLUMN generation integer NOT NULL DEFAULT 1;

-- `left`: it went with the farewell of its account. Only a server that did not take the farewell still has it
-- (`federation_note_inboxes`), and hears of its edits and its withdrawal.
ALTER TABLE federation_notes
    DROP CONSTRAINT federation_notes_state_check,
    ADD CONSTRAINT federation_notes_state_check CHECK (state IN ('published', 'withdrawn', 'left'));

-- Until now such a note was `withdrawn`. One that was withdrawn by itself had a `Delete`, and its inboxes went with that.
UPDATE federation_notes n SET state = 'left', newest_update = NULL
WHERE n.state = 'withdrawn' AND NOT n.deleted
  AND EXISTS (SELECT 1 FROM federation_note_inboxes i WHERE i.note_id = n.note_id)
  AND NOT EXISTS (SELECT 1 FROM federation_deliveries d
                  WHERE d.user_id = n.author_id AND d.note_id = n.note_id AND d.kind = 'delete');

-- Who liked, boosted or answered a note has it, as who voted does: written down from now on when it happens.
INSERT INTO federation_note_inboxes (note_id, inbox, by_vote)
SELECT DISTINCT x.note_id, COALESCE(a.shared_inbox, a.inbox), true
FROM federation_interactions x
JOIN federation_notes n ON n.note_id = x.note_id AND n.state = 'published'
JOIN federation_remote_actors a ON a.uri = x.actor_uri
ON CONFLICT DO NOTHING;
