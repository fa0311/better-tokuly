-- Since when the payment provider has been asked to open the checkout of a purchase. Written before it is asked: with no
-- `provider_ref` stored, whether there is a checkout, and whether it was paid, is not known, and the provider is asked about it
-- before anything else is tried. NULL: it was never asked, or
-- refused to open one.
ALTER TABLE wallet_purchases ADD COLUMN checkout_asked_at timestamptz;

-- Until now an error or a process that stopped left no trace of that.
UPDATE wallet_purchases SET checkout_asked_at = created_at
WHERE provider_ref = '' AND (status = 'pending' OR (status = 'failed' AND failure_reason = 'checkout_error'));
