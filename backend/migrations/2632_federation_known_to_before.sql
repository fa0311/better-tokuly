-- Where accounts were known before `federation_known_to` was kept: what was derived until now, and the
-- deliveries still kept. An account elsewhere that has to do with an account here stands with the inbox it is
-- written to at now; an inbox that was written to stands as the one its account shares now, or as it was written.
WITH of_accounts AS (
    SELECT user_id, actor_uri FROM federation_followers
    UNION ALL SELECT user_id, actor_uri FROM federation_following
    UNION ALL SELECT user_id, actor_uri FROM federation_follow_requests
    UNION ALL SELECT user_id, actor_uri FROM federation_blocked_by
    UNION ALL SELECT n.author_id, m.actor_uri FROM federation_notes n JOIN federation_note_mentions m USING (note_id)
              WHERE n.state = 'published'
    -- Of a mention too, which names no note.
    UNION ALL SELECT user_id, actor_uri FROM federation_interactions
), written AS (
    SELECT n.author_id AS user_id, i.inbox FROM federation_notes n JOIN federation_note_inboxes i USING (note_id)
    UNION ALL
    -- One that was cancelled after an attempt may have been read there (as 2616 counts them).
    SELECT user_id, inbox FROM federation_deliveries
    WHERE user_id IS NOT NULL AND (status <> 'cancelled' OR attempt_count > 0 OR claimed_at IS NOT NULL)
    UNION ALL
    SELECT user_id, inbox FROM federation_key_handovers
), known AS (
    SELECT o.user_id, COALESCE(a.shared_inbox, a.inbox) AS inbox
    FROM of_accounts o JOIN federation_remote_actors a ON a.uri = o.actor_uri
    UNION ALL
    -- As a row is written from now on: an account's own inbox stands as the one that account shares.
    SELECT w.user_id, COALESCE(a.shared_inbox, w.inbox)
    FROM written w LEFT JOIN federation_remote_actors a ON a.inbox = w.inbox
)
INSERT INTO federation_known_to (user_id, inbox)
SELECT DISTINCT k.user_id, k.inbox
FROM known k JOIN federation_accounts f USING (user_id)
ON CONFLICT DO NOTHING;
