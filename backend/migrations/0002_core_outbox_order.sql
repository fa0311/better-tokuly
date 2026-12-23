-- The order of the outbox: rows leave it by `seq`, and `key` names the entity
-- an event is about (NULL: nothing in particular). A row inserted without
-- either, as the release before does, gets the next `seq` and no key.

ALTER TABLE outbox ADD COLUMN key uuid;
ALTER TABLE outbox ADD COLUMN seq bigint;

-- Rows still waiting keep the order they were to leave in: by ID.
UPDATE outbox SET seq = waiting.seq
FROM (SELECT id, row_number() OVER (ORDER BY id) AS seq FROM outbox) AS waiting
WHERE waiting.id = outbox.id;

CREATE SEQUENCE outbox_seq_seq AS bigint OWNED BY outbox.seq;
SELECT setval('outbox_seq_seq', COALESCE(max(seq), 0) + 1, false) FROM outbox;

ALTER TABLE outbox
    ALTER COLUMN seq SET DEFAULT nextval('outbox_seq_seq'),
    ALTER COLUMN seq SET NOT NULL;
CREATE UNIQUE INDEX outbox_seq_key ON outbox (seq);
