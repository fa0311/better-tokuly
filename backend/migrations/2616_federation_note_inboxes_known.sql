-- Where the notes of the last week went, by the delivery log (it keeps a week). In a file of its own: 2615 keeps
-- everybody off `federation_notes` until it commits.
INSERT INTO federation_note_inboxes (note_id, inbox)
SELECT DISTINCT d.note_id, d.inbox
FROM federation_deliveries d JOIN federation_notes n ON n.note_id = d.note_id
WHERE d.kind IN ('create', 'update') AND n.state = 'published' AND (d.attempt_count > 0 OR d.claimed_at IS NOT NULL)
ON CONFLICT DO NOTHING;
