-- The servers accounts were known to before `federation_known_to` was kept.
-- What was derived until now, and the deliveries still kept. An inbox is on the server of the account it belongs to;
-- one that no account read here has any more is left out, and written down with the next thing that goes there.
WITH places AS (
    SELECT inbox, min(host) AS host FROM (
        SELECT inbox, host FROM federation_remote_actors
        UNION ALL
        SELECT shared_inbox, host FROM federation_remote_actors WHERE shared_inbox IS NOT NULL) a
    GROUP BY inbox
), of_accounts AS (
    SELECT user_id, actor_uri FROM federation_followers
    UNION ALL SELECT user_id, actor_uri FROM federation_following
    UNION ALL SELECT user_id, actor_uri FROM federation_follow_requests
    UNION ALL SELECT user_id, actor_uri FROM federation_blocked_by
    UNION ALL SELECT n.author_id, m.actor_uri FROM federation_notes n JOIN federation_note_mentions m USING (note_id)
              WHERE n.state = 'published'
    -- Of a mention too, which names no note.
    UNION ALL SELECT user_id, actor_uri FROM federation_interactions
), of_inboxes AS (
    SELECT n.author_id AS user_id, i.inbox FROM federation_notes n JOIN federation_note_inboxes i USING (note_id)
    UNION ALL
    SELECT user_id, inbox FROM federation_deliveries WHERE user_id IS NOT NULL AND status <> 'cancelled'
), known AS (
    SELECT o.user_id, a.host, COALESCE(a.shared_inbox, a.inbox) AS inbox
    FROM of_accounts o JOIN federation_remote_actors a ON a.uri = o.actor_uri
    UNION ALL
    SELECT o.user_id, p.host, o.inbox FROM of_inboxes o JOIN places p USING (inbox)
    UNION ALL
    SELECT user_id, host, inbox FROM federation_key_handovers
)
INSERT INTO federation_known_to (user_id, host, inbox)
SELECT DISTINCT ON (k.user_id, k.host) k.user_id, k.host, k.inbox
FROM known k JOIN federation_accounts f USING (user_id)
ORDER BY k.user_id, k.host, k.inbox
ON CONFLICT DO NOTHING;
