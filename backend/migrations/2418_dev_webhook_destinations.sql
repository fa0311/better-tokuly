-- Where webhooks go, as somebody's: a host an application sends to for everybody who allowed it, or one a person
-- sends to for themselves and their bots. Whoever runs the host agrees to it once, by an answer to a challenge
-- (docs/domains/dev.md, "Webhooks"); until then what goes there shares one small budget with everybody else's.
CREATE TABLE dev_webhook_destinations (
    id         uuid        PRIMARY KEY DEFAULT uuidv7(),
    -- One of the two: the application, or the person.
    app_id     uuid        REFERENCES dev_apps (id) ON DELETE CASCADE,
    account_id uuid        REFERENCES users (id) ON DELETE CASCADE,
    -- In ASCII (`xn--…`), lower case, without a port.
    host       text        NOT NULL,
    proved_at  timestamptz,
    -- When a webhook was last pointed here. One that is never sent to again is removed.
    aimed_at   timestamptz NOT NULL DEFAULT now(),
    CHECK (num_nonnulls(app_id, account_id) = 1),
    UNIQUE NULLS NOT DISTINCT (app_id, account_id, host)
);
CREATE INDEX dev_webhook_destinations_account ON dev_webhook_destinations (account_id) WHERE account_id IS NOT NULL;

-- SQL cannot read the host of a URL as the URL standard does, so those there are get theirs from the step that
-- follows the migrations (`Dev::place_webhooks`), which then has the constraint checked. It holds for every other row
-- from here on: a server from before this makes no webhook that nobody can deliver. Each starts unproved.
ALTER TABLE dev_webhooks ADD COLUMN destination_id uuid REFERENCES dev_webhook_destinations (id) ON DELETE CASCADE;
ALTER TABLE dev_webhooks
    ADD CONSTRAINT dev_webhooks_destination_id_not_null NOT NULL destination_id NOT VALID;
CREATE INDEX dev_webhooks_destination ON dev_webhooks (destination_id);
