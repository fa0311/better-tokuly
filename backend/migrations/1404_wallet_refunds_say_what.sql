-- no-transaction
-- A refund carries the memo of the entry it reverses, so that a history says
-- what was given back: the refunds made so far, and the payout holds returned,
-- take it over. In steps that commit by themselves, so that nobody who writes
-- to the ledger waits for more than one of them. One that was stopped in the
-- middle runs again from the start and finds what it did done.
DO $$
DECLARE
    step uuid[];
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        SELECT array_agg(id ORDER BY id) INTO step FROM (
            SELECT id FROM wallet_entries WHERE id > last ORDER BY id LIMIT 2000) AS page;
        EXIT WHEN step IS NULL;
        UPDATE wallet_entries refund SET memo = reversed.memo
        FROM wallet_entries reversed
        WHERE refund.id = ANY (step) AND refund.kind = 'refund' AND refund.memo = '{}'
          AND reversed.id = refund.refund_of AND reversed.memo <> '{}';
        COMMIT;
        last := step[cardinality(step)];
    END LOOP;
END $$;
