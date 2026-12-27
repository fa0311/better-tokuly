-- Coins held for a gift nobody has taken yet (`ledger_tx::hold_gift`): an entry
-- of the kind 'gift_hold' moves them from the giver's coins to
-- 'system:gift_hold', from where they go to who takes them ('transfer') or back
-- to the giver ('refund'; to 'system:forfeited' when there is no giver any more).
-- Those entries name the hold they are paid from: what is left of it is its
-- amount without theirs.
ALTER TABLE wallet_entries ADD COLUMN hold_id uuid REFERENCES wallet_entries (id);
