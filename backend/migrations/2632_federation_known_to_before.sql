-- The servers accounts were known to before `federation_known_to` was kept.
-- What was derived until now, and the deliveries still kept. An inbox is on the server of the account it belongs to,
-- and one of an account that is not stored any more (idle ones go after a week) on the server its address names, in the
-- spelling servers have here (lowercase, no dot at the end, no default port). An address that is not in that spelling
-- once this is done (a name not yet in Punycode) is left out, and written down with the next thing that goes there.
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
    -- One that was cancelled after an attempt may have been read there (as 2616 counts them).
    SELECT user_id, inbox FROM federation_deliveries
    WHERE user_id IS NOT NULL AND (status <> 'cancelled' OR attempt_count > 0 OR claimed_at IS NOT NULL)
), named AS (
    SELECT o.user_id, o.inbox, COALESCE(p.host, regexp_replace(
               regexp_replace(lower(substring(o.inbox FROM '^https?://([^/?#@\\]+)(?:[/?#]|$)')),
                              CASE WHEN o.inbox ILIKE 'https:%' THEN ':0*443$' ELSE ':0*80$' END, ''),
               '\.(:[0-9]+)?$', '\1')) AS host
    FROM of_inboxes o LEFT JOIN places p USING (inbox)
), known AS (
    SELECT o.user_id, a.host, COALESCE(a.shared_inbox, a.inbox) AS inbox
    FROM of_accounts o JOIN federation_remote_actors a ON a.uri = o.actor_uri
    UNION ALL
    SELECT user_id, host, inbox FROM named WHERE host ~ '^[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?$'
    UNION ALL
    SELECT user_id, host, inbox FROM federation_key_handovers
)
INSERT INTO federation_known_to (user_id, host, inbox)
SELECT DISTINCT ON (k.user_id, k.host) k.user_id, k.host, k.inbox
FROM known k JOIN federation_accounts f USING (user_id)
ORDER BY k.user_id, k.host, k.inbox
ON CONFLICT DO NOTHING;
