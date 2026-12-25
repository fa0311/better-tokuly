-- Accounts on other servers that asked to follow a locked account here and wait for its answer. Apart from
-- `federation_followers`, so that whoever reads the followers has only those that follow.
CREATE TABLE federation_follow_requests (
    id         uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id    uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    actor_uri  text        NOT NULL REFERENCES federation_remote_actors (uri) ON DELETE CASCADE,
    -- The `Follow` activity's ID: what the Accept, the Reject or an Undo refers to.
    follow_id  text        NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, actor_uri)
);
CREATE INDEX federation_follow_requests_actor ON federation_follow_requests (actor_uri);

-- Those the owner is shown and can answer. One whose account moved, or that its own server suspended, is not: it waits
-- until that ends, like the request of someone suspended here.
CREATE VIEW federation_waiting_follow_requests AS
SELECT r.id, r.user_id, r.actor_uri, r.follow_id, r.created_at, a.host, a.inbox
FROM federation_follow_requests r JOIN federation_remote_actors a ON a.uri = r.actor_uri
WHERE a.moved_at IS NULL AND a.suspended_there_at IS NULL;

-- The actors of accounts that are locked now said otherwise (`manuallyApprovesFollowers`): their followers' servers are
-- told. The job compares what they were last told, so one too many sends nothing.
SELECT enqueue_jobs(
    'federation.announce_profile',
    array_agg(jsonb_build_object('user_id', a.user_id)),
    array_agg('federation.announce_profile:' || a.user_id),
    now() + interval '5 minutes',
    12
)
FROM federation_accounts a JOIN follow_settings s USING (user_id)
WHERE a.enabled AND s.locked
HAVING count(*) > 0;
