-- no-transaction
-- The purchases `wallet.checkouts` has something to do for, by when it last did. Takes the place of
-- `wallet_purchases_pending` and `wallet_purchases_unvoided`.
CREATE INDEX CONCURRENTLY IF NOT EXISTS wallet_purchases_unsettled ON wallet_purchases (checkout_looked_at NULLS FIRST, id)
    WHERE status <> 'completed' AND checkout_voided_at IS NULL
      AND (status = 'pending' OR provider_ref <> '' OR checkout_absent_at IS NULL);
