-- A trial of a payment (docs/domains/dev.md, "Payments"): an application's owner pays in their own draft,
-- nothing moves, and there is no entry in the wallet's ledger. The payments there are were all real ones.

ALTER TABLE dev_app_payments
    ADD COLUMN trial boolean NOT NULL DEFAULT false,
    -- A trial is what somebody pays themselves, and what somebody pays themselves is a trial. Holds of a row
    -- whose account was erased too: nothing is known of it then.
    ADD CONSTRAINT dev_app_payments_trial CHECK (trial = (owner_id = payer_id)),
    DROP CONSTRAINT dev_app_payments_paid,
    ADD CONSTRAINT dev_app_payments_paid CHECK ((state IN ('paid', 'refunded')) = (paid_at IS NOT NULL AND net IS NOT NULL)),
    -- Coins moved for a real payment, and never for a trial.
    ADD CONSTRAINT dev_app_payments_moved CHECK ((entry_id IS NOT NULL) = (state IN ('paid', 'refunded') AND NOT trial)),
    ADD CONSTRAINT dev_app_payments_trial_net CHECK (NOT trial OR COALESCE(net, 0) = 0);
