-- What an account had to say to a server while nothing could be sent there is told once it can
-- (docs/domains/federation.md, "What could not be sent").

-- Since when the address has something to hear of the account that was not sent, because the server is suspended here
-- or the switch for federation was off; null: nothing. The hourly pass sends it when it can and sets null.
ALTER TABLE federation_known_to ADD COLUMN missed_since timestamptz;

-- When staff let a suspended server back; null once the hourly pass has marked where accounts are known there.
ALTER TABLE federation_instances ADD COLUMN let_back_at timestamptz;

-- Servers that were let back before this were not told what they missed.
UPDATE federation_instances i SET let_back_at = now()
WHERE i.policy <> 'suspend'
  AND EXISTS (SELECT 1 FROM federation_instance_actions a WHERE a.host = i.host AND a.policy_before = 'suspend');

-- Nor were those whose `Update` the switch cancelled, as far as the deliveries still say so.
UPDATE federation_known_to k SET missed_since = now()
FROM federation_deliveries d
WHERE d.user_id = k.user_id AND d.inbox = k.inbox AND d.kind = 'update_actor' AND d.status = 'cancelled'
  AND d.last_error = 'the server does not federate';
