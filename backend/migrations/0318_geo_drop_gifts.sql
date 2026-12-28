-- A gift of coins in a drop. The coins are in the wallet's ledger, held by the
-- entry `gift_hold_id` from the transaction that made the drop on.
ALTER TABLE geo_drops
    -- All of it, and among how many it is split; 0 and 0 without a gift.
    ADD COLUMN gift_coins       bigint  NOT NULL DEFAULT 0,
    ADD COLUMN gift_shares      integer NOT NULL DEFAULT 0,
    -- The platform's fee in each share, in the order they are found: that of the
    -- whole gift, spread when the drop is made.
    ADD COLUMN gift_fees        bigint[] NOT NULL DEFAULT '{}',
    -- Shares found so far, those of accounts erased since among them.
    ADD COLUMN gift_found       integer NOT NULL DEFAULT 0,
    ADD COLUMN gift_hold_id     uuid,
    -- When what nobody had found went back: a drop that is there again after a
    -- takedown has no gift any more.
    ADD COLUMN gift_returned_at timestamptz,
    -- What its author's client named the attempt with; empty when it sent none.
    ADD COLUMN client_key       text    NOT NULL DEFAULT '',
    ADD CONSTRAINT geo_drops_gift CHECK ((gift_shares = 0 AND gift_coins = 0 AND gift_hold_id IS NULL)
        OR (gift_shares > 0 AND gift_coins >= gift_shares AND gift_hold_id IS NOT NULL AND client_key <> '')),
    ADD CONSTRAINT geo_drops_gift_fees CHECK (cardinality(gift_fees) = gift_shares),
    ADD CONSTRAINT geo_drops_gift_found CHECK (gift_found BETWEEN 0 AND gift_shares);

-- What an opener found, as it arrived with them (without the platform's fee).
ALTER TABLE geo_drop_openings ADD COLUMN gift_coins bigint NOT NULL DEFAULT 0 CHECK (gift_coins >= 0);
