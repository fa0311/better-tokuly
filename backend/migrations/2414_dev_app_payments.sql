-- A payment a person makes to an application's owner (docs/domains/dev.md, "Payments"): the application asks
-- for it, the person confirms it in Tokuly's own sheet, and the coins move through the wallet's ledger in the
-- transaction that marks the row paid. The row is what was paid for, as far as Tokuly knows: a title, an
-- amount and a reference of the developer's own.

CREATE TABLE dev_app_payments (
    id          uuid PRIMARY KEY DEFAULT uuidv7(),
    -- NULL once the application is deleted: the row stays, as the payer's record of what they paid.
    app_id      uuid REFERENCES dev_apps (id) ON DELETE SET NULL,
    -- The application's name when it asked, for the payer's history after the application is gone.
    app_name    text        NOT NULL,
    -- Who is paid: the application's owner. NULL once that account is erased.
    owner_id    uuid REFERENCES users (id) ON DELETE SET NULL,
    -- NULL once that account is erased.
    payer_id    uuid REFERENCES users (id) ON DELETE SET NULL,
    -- The payer as the application knows them (the pairwise ID a mini app is handed), kept so that the
    -- owner's list never needs the account.
    app_user_id text        NOT NULL,
    amount      bigint      NOT NULL CHECK (amount > 0),
    title       text        NOT NULL,
    reference   text        NOT NULL DEFAULT '',
    -- The caller's key: asking twice with it answers the first payment.
    client_key  text        NOT NULL,
    -- 'requested' also covers one that ran out (`expires_at`): nothing writes that down.
    state       text        NOT NULL DEFAULT 'requested' CHECK (state IN ('requested', 'paid', 'declined', 'refunded')),
    -- The wallet's entry (`wallet_entries.id`) and what reached the owner after the fee.
    entry_id    uuid,
    net         bigint,
    created_at  timestamptz NOT NULL DEFAULT now(),
    expires_at  timestamptz NOT NULL,
    paid_at     timestamptz,
    refunded_at timestamptz,
    CONSTRAINT dev_app_payments_paid CHECK ((state IN ('paid', 'refunded')) = (entry_id IS NOT NULL AND paid_at IS NOT NULL AND net IS NOT NULL)),
    CONSTRAINT dev_app_payments_refunded CHECK ((state = 'refunded') = (refunded_at IS NOT NULL))
);

CREATE UNIQUE INDEX dev_app_payments_key ON dev_app_payments (app_id, payer_id, client_key);
CREATE INDEX dev_app_payments_of_app ON dev_app_payments (app_id, id DESC) WHERE state IN ('paid', 'refunded');
CREATE INDEX dev_app_payments_of_payer ON dev_app_payments (payer_id, id DESC);
CREATE INDEX dev_app_payments_of_owner ON dev_app_payments (owner_id, id);
-- What the hourly pass removes: requests nobody confirmed.
CREATE INDEX dev_app_payments_unpaid ON dev_app_payments (expires_at) WHERE state IN ('requested', 'declined');
