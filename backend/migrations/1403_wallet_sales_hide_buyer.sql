-- no-transaction
-- Who bought a stamp pack is not the creator's to know (`Hides::Payer`): the
-- sales made so far, and their refunds, keep their buyer from the creator as
-- the ones made from now on do. The nil UUID where the buyer's account was
-- deleted: still hidden, naming nobody. In steps that commit by themselves, so
-- that nobody who writes to the ledger waits for more than one of them. One
-- that was stopped in the middle goes on where it was: what has moved has its
-- `hidden_user_id`.
DO $$
DECLARE
    step uuid[];
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        SELECT array_agg(id ORDER BY id) INTO step FROM (
            SELECT id FROM wallet_entries WHERE id > last ORDER BY id LIMIT 2000) AS page;
        EXIT WHEN step IS NULL;
        UPDATE wallet_entries SET hidden_user_id = COALESCE(from_user_id, '00000000-0000-0000-0000-000000000000')
        WHERE id = ANY (step) AND kind = 'transfer' AND reason = 'stamp.pack' AND hidden_user_id IS NULL;
        -- A refund runs the other way: the buyer is the one who gets the coins.
        UPDATE wallet_entries refund SET hidden_user_id = COALESCE(refund.to_user_id, '00000000-0000-0000-0000-000000000000')
        FROM wallet_entries sale
        WHERE refund.id = ANY (step) AND refund.kind = 'refund' AND refund.hidden_user_id IS NULL
          AND sale.id = refund.refund_of AND sale.kind = 'transfer' AND sale.reason = 'stamp.pack';
        COMMIT;
        last := step[cardinality(step)];
    END LOOP;
END $$;
