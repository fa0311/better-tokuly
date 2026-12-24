-- A server has one name here, without the root's trailing dot: `m.example.` was
-- kept as a server of its own beside `m.example`, with accounts, counts and
-- a line in the console apart. What staff decided and what people hide were
-- written without the dot already.
UPDATE federation_remote_actors SET host = regexp_replace(host, '\.(:\d+)?$', '\1')
WHERE host ~ '\.(:\d+)?$';

INSERT INTO federation_instances AS known (host, policy, reason, first_seen_at, last_seen_at, policy_changed_at)
SELECT regexp_replace(host, '\.(:\d+)?$', '\1'), policy, reason, first_seen_at, last_seen_at, policy_changed_at
FROM federation_instances WHERE host ~ '\.(:\d+)?$'
ON CONFLICT (host) DO UPDATE
SET first_seen_at = least(known.first_seen_at, excluded.first_seen_at),
    last_seen_at = greatest(known.last_seen_at, excluded.last_seen_at);
DELETE FROM federation_instances WHERE host ~ '\.(:\d+)?$';

INSERT INTO federation_note_mentions (note_id, address, actor_uri)
SELECT note_id, regexp_replace(address, '\.(:\d+)?$', '\1'), actor_uri
FROM federation_note_mentions WHERE address ~ '\.(:\d+)?$'
ON CONFLICT DO NOTHING;
DELETE FROM federation_note_mentions WHERE address ~ '\.(:\d+)?$';
