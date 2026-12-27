-- The body of a delivery is that of Standard Webhooks: `time` is `timestamp`, also in what is sent again.
-- First, before anything below locks `users` (dropping a reference to it does) for as long as this takes.
UPDATE dev_webhook_deliveries
SET payload = (payload - 'time') || jsonb_build_object('timestamp', payload->'time')
WHERE payload ? 'time';

-- A webhook belongs to its holder: an account (made by the person at a screen), what a person allowed an
-- application, or a token (each made with that credential). The holder says whose events the webhook hears
-- and, through what it still may do, which of them (docs/domains/dev.md, "Webhooks"). When a consent or a
-- token goes, its holder goes with it, and so do its webhooks and their log.
CREATE TABLE dev_webhook_holders (
    id         uuid        PRIMARY KEY DEFAULT uuidv7(),
    -- Whose events: the person, or the bot. Of a consent the person who gave it, of a token the account it acts as.
    account_id uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    consent_id uuid        UNIQUE REFERENCES dev_oauth_consents (listed_id) ON DELETE CASCADE,
    token_id   uuid        UNIQUE REFERENCES dev_tokens (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    -- Neither: the account itself.
    CHECK (num_nonnulls(consent_id, token_id) <= 1)
);
CREATE UNIQUE INDEX dev_webhook_holders_accounts ON dev_webhook_holders (account_id)
    WHERE consent_id IS NULL AND token_id IS NULL;
CREATE INDEX dev_webhook_holders_account ON dev_webhook_holders (account_id);

-- Every webhook so far is its account's own.
INSERT INTO dev_webhook_holders (account_id) SELECT DISTINCT account_id FROM dev_webhooks;

ALTER TABLE dev_webhooks ADD COLUMN holder_id uuid REFERENCES dev_webhook_holders (id) ON DELETE CASCADE;
-- Nobody edited them: `updated_at` stays.
ALTER TABLE dev_webhooks DISABLE TRIGGER dev_webhooks_updated_at;
UPDATE dev_webhooks w SET holder_id = h.id FROM dev_webhook_holders h WHERE h.account_id = w.account_id;
ALTER TABLE dev_webhooks ENABLE TRIGGER dev_webhooks_updated_at;
-- The index on the account goes with the column.
ALTER TABLE dev_webhooks ALTER COLUMN holder_id SET NOT NULL, DROP COLUMN account_id;
CREATE INDEX dev_webhooks_holder ON dev_webhooks (holder_id, id);
