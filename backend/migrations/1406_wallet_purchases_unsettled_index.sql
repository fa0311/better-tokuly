-- no-transaction
-- Closed purchases whose checkout may still be paid: known and not voided, or asked for and not heard of. Takes the
-- place of `wallet_purchases_unvoided`, which has the first kind only.
CREATE INDEX CONCURRENTLY IF NOT EXISTS wallet_purchases_unsettled ON wallet_purchases (id)
    WHERE status IN ('failed', 'cancelled', 'expired') AND checkout_voided_at IS NULL
      AND (provider_ref <> '' OR checkout_asked_at IS NOT NULL);
