-- What is known about the checkout of a purchase that has no `provider_ref`.
--
-- With neither a reference nor `checkout_absent_at` it is not known whether there is one and whether it was paid, in
-- every status but 'completed': the provider is asked, and "none" settles it. That holds for all rows from before this
-- migration, and for those a process of the release before still writes.
ALTER TABLE wallet_purchases
    -- When the provider was last asked to open it, written before it is asked. NULL: by a release that did not say.
    ADD COLUMN checkout_asked_at  timestamptz,
    -- When the provider said that there is none. Empty again once it is asked to open one anew.
    ADD COLUMN checkout_absent_at timestamptz,
    -- When `wallet.checkouts` last took its turn with this purchase, and how many times since then in a row it learned
    -- nothing: it comes back to it less and less often.
    ADD COLUMN checkout_looked_at timestamptz,
    ADD COLUMN checkout_silences  integer NOT NULL DEFAULT 0;
