-- Monetization: creator earnings for eligible impressions.
--
-- Impressions are evidence used only for the admission caps and settlement,
-- not a viewing history: a settled row is deleted once it is older than the
-- caps' 24-hour window, and the settlement row keeps the totals. They do not reference
-- `users` with foreign keys: viewer IDs are anonymized when an account is
-- erased, while settled rows must remain intact as the audit trail of the
-- grants they produced.

-- One attempted settlement batch. Rows are written before the wallet grant
-- is attempted, so a crash can neither lose the payout nor make its amount
-- ambiguous: recovery retries the stored idempotency key and then finalizes
-- the same batch.
CREATE TABLE monetization_settlements (
    id              uuid PRIMARY KEY DEFAULT uuidv7(),
    creator_id      uuid        NOT NULL,
    content_type    text        NOT NULL CHECK (content_type IN ('note', 'short', 'video', 'live')),
    impressions     bigint      NOT NULL CHECK (impressions > 0),
    rpm_coins       bigint      NOT NULL CHECK (rpm_coins >= 0),
    -- Carry is in milli-coins: 1 / 1000 of a coin.
    carry_before    bigint      NOT NULL CHECK (carry_before BETWEEN 0 AND 999),
    coins           bigint      NOT NULL CHECK (coins >= 0),
    carry_after     bigint      NOT NULL CHECK (carry_after BETWEEN 0 AND 999),
    idempotency_key text        NOT NULL UNIQUE,
    granted_entry_id uuid,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    completed_at    timestamptz
);

CREATE INDEX monetization_settlements_incomplete ON monetization_settlements (id) WHERE completed_at IS NULL;

CREATE TRIGGER monetization_settlements_updated_at
    BEFORE UPDATE ON monetization_settlements
    FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- One view event admitted for monetization. `event_id` is the producing
-- domain's outbox event ID and is the exactly-once boundary of ingestion.
CREATE TABLE monetization_impressions (
    id            uuid PRIMARY KEY DEFAULT uuidv7(),
    event_id      uuid        NOT NULL UNIQUE,
    creator_id    uuid        NOT NULL,
    viewer_id     uuid        NOT NULL,
    content_type  text        NOT NULL CHECK (content_type IN ('note', 'short', 'video', 'live')),
    content_id    uuid        NOT NULL,
    occurred_at   timestamptz NOT NULL,
    settlement_id uuid REFERENCES monetization_settlements (id),
    settled_at    timestamptz,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER monetization_impressions_updated_at
    BEFORE UPDATE ON monetization_impressions
    FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- Settlement picks the oldest pending row, then claims the oldest unlinked
-- rows of its creator/type pair.
CREATE INDEX monetization_impressions_pending
    ON monetization_impressions (id)
    WHERE settled_at IS NULL AND settlement_id IS NULL;
CREATE INDEX monetization_impressions_unsettled
    ON monetization_impressions (creator_id, content_type, id)
    WHERE settled_at IS NULL AND settlement_id IS NULL;
CREATE INDEX monetization_impressions_settlement ON monetization_impressions (settlement_id) WHERE settlement_id IS NOT NULL;
-- The rolling 24-hour admission caps, per viewer and per viewer and creator.
CREATE INDEX monetization_impressions_viewer_day ON monetization_impressions (viewer_id, occurred_at);
CREATE INDEX monetization_impressions_viewer_creator_day
    ON monetization_impressions (viewer_id, creator_id, occurred_at);
-- Settled rows are deleted once the caps no longer look at them.
CREATE INDEX monetization_impressions_settled ON monetization_impressions (occurred_at) WHERE settled_at IS NOT NULL;

-- Fractional earnings per creator and content type, in milli-coins. RPM is
-- coins per 1000 impressions, so counts smaller than 1000 still accumulate
-- exactly across settlement batches.
CREATE TABLE monetization_carry (
    creator_id   uuid        NOT NULL,
    content_type text        NOT NULL CHECK (content_type IN ('note', 'short', 'video', 'live')),
    remainder    bigint      NOT NULL DEFAULT 0 CHECK (remainder BETWEEN 0 AND 999),
    created_at   timestamptz NOT NULL DEFAULT now(),
    updated_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (creator_id, content_type)
);

CREATE TRIGGER monetization_carry_updated_at
    BEFORE UPDATE ON monetization_carry
    FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
