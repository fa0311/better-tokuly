-- `owed`: the withdrawal of a note that a suspended server may not have believed, because it was not told of the
-- account's key yet; sent again once it was (docs/domains/federation.md, "What could not be sent").
ALTER TABLE federation_deliveries
    DROP CONSTRAINT federation_deliveries_status_check,
    ADD CONSTRAINT federation_deliveries_status_check
        CHECK (status IN ('pending', 'retrying', 'held', 'owed', 'delivered', 'failed', 'cancelled'));

-- Those of the last week that went to a server which was still not told are owed too: it is suspended, and the replaced
-- key it knows is kept for it.
UPDATE federation_deliveries d
SET status = 'owed', attempt_count = 0, completed_at = NULL, last_error = 'the server is not told of the key yet'
FROM federation_known_to k
WHERE k.user_id = d.user_id AND k.inbox = d.inbox AND k.missed_since IS NOT NULL AND k.missed_since < d.completed_at
  AND d.kind = 'delete' AND d.status IN ('delivered', 'failed')
  AND EXISTS (SELECT 1 FROM federation_key_handovers h WHERE h.user_id = d.user_id AND h.former_key_id IS NOT NULL
              AND h.host = split_part(d.inbox, '/', 3));

-- So is what a note says now, to a server that holds it and was suspended, or while the switch was off, when it was edited.
UPDATE federation_deliveries d
SET status = 'owed', attempt_count = 0, completed_at = NULL
FROM federation_notes n, federation_note_inboxes i
WHERE n.note_id = d.note_id AND n.generation = d.generation AND n.state <> 'withdrawn' AND n.newest_update = d.activity_id
  AND i.note_id = d.note_id AND i.generation = d.generation AND i.inbox = d.inbox
  AND d.kind = 'update' AND d.status = 'cancelled' AND d.last_error IN ('the server is suspended', 'the server does not federate');
