-- Suspended servers that are still being cleared away: what there was of them goes a page of accounts at a time
-- (`tokuly_federation::clearing`, the job `federation.clear_server`). From the decision on, whoever reads follows,
-- requests or counts leaves out what is left of them.
CREATE TABLE federation_clearings (
    -- The suspended server. The row goes when nothing is left, or when the suspension ends.
    server     text PRIMARY KEY REFERENCES federation_instances (host) ON DELETE CASCADE,
    -- Every name its accounts are known under: its own and its subdomains.
    names      text[]      NOT NULL,
    -- What goes now, in this order.
    step       text        NOT NULL DEFAULT 'interactions' CHECK (step IN ('interactions', 'accounts', 'deliveries')),
    -- The last account this step is done with (`federation_remote_actors.host`, `.uri`).
    after_host text        NOT NULL DEFAULT '',
    after_uri  text        NOT NULL DEFAULT '',
    -- How many accounts are not cleared yet, for staff.
    accounts   bigint      NOT NULL,
    started_at timestamptz NOT NULL DEFAULT now()
);

-- Whether the account elsewhere is of a server that is being cleared away. Whoever asks of many accounts asks first
-- whether any server is, once: the function is called for each.
CREATE FUNCTION federation_being_cleared(actor text) RETURNS boolean
    LANGUAGE sql STABLE AS
$$
    SELECT EXISTS (SELECT 1 FROM federation_clearings c
                   WHERE (SELECT a.host FROM federation_remote_actors a WHERE a.uri = actor) = ANY (c.names))
$$;

CREATE OR REPLACE VIEW federation_current_followers AS
SELECT f.id, f.user_id, f.actor_uri, f.created_at FROM federation_followers f
WHERE NOT f.moved
  AND NOT ((SELECT EXISTS (SELECT 1 FROM federation_clearings)) AND federation_being_cleared(f.actor_uri));

CREATE VIEW federation_current_following AS
SELECT f.id, f.user_id, f.actor_uri, f.follow_id, f.state, f.created_at FROM federation_following f
WHERE NOT ((SELECT EXISTS (SELECT 1 FROM federation_clearings)) AND federation_being_cleared(f.actor_uri));

CREATE OR REPLACE VIEW federation_waiting_follow_requests AS
SELECT r.id, r.user_id, r.actor_uri, r.follow_id, r.created_at, a.host, a.inbox
FROM federation_follow_requests r JOIN federation_remote_actors a ON a.uri = r.actor_uri
WHERE a.moved_at IS NULL AND a.suspended_there_at IS NULL
  AND NOT ((SELECT EXISTS (SELECT 1 FROM federation_clearings)) AND federation_being_cleared(r.actor_uri));

-- The counts of 2620 without what is left of a server that is being cleared away; the same while none is.
CREATE VIEW federation_current_follow_counts AS
SELECT c.user_id, c.followers - f.followers AS followers, c.following - g.following AS following,
       c.following_pending - g.pending AS following_pending
FROM federation_follow_counts c
CROSS JOIN LATERAL (
    SELECT count(*) AS followers FROM federation_followers f
    WHERE (SELECT EXISTS (SELECT 1 FROM federation_clearings))
      AND f.user_id = c.user_id AND NOT f.moved AND federation_being_cleared(f.actor_uri)
) f
CROSS JOIN LATERAL (
    SELECT count(*) FILTER (WHERE g.state = 'accepted') AS following, count(*) FILTER (WHERE g.state = 'pending') AS pending
    FROM federation_following g
    WHERE (SELECT EXISTS (SELECT 1 FROM federation_clearings))
      AND g.user_id = c.user_id AND federation_being_cleared(g.actor_uri)
) g;
