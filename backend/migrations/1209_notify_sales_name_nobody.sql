-- no-transaction
-- The inbox entries of coins from a stamp sale named the buyer to the creator:
-- as the actor, in the text and in the key that folds entries of one buyer.
-- They say what arrived and for what, in the words the wallet uses now. In
-- steps that commit by themselves, so that nobody whose inbox is written to
-- waits for more than one of them. One that was stopped in the middle goes on
-- where it was: what is done has no actor and no key.
DO $$
DECLARE
    step uuid[];
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        SELECT array_agg(id ORDER BY id) INTO step FROM (
            SELECT id FROM notifications WHERE id > last ORDER BY id LIMIT 2000) AS page;
        EXIT WHEN step IS NULL;
        UPDATE notifications
        SET actor_id = NULL,
            collapse_key = NULL,
            body_ja = '+' || to_char((data ->> 'coins')::bigint, 'FM9,999,999,999,999,999,990') || 'コイン（スタンプパックが売れたよ）',
            body_en = '+' || to_char((data ->> 'coins')::bigint, 'FM9,999,999,999,999,999,990') || ' coins (Sold a stamp pack)'
        WHERE id = ANY (step) AND kind = 'wallet.received' AND data ->> 'reason' = 'stamp.pack' AND actor_id IS NOT NULL;
        COMMIT;
        last := step[cardinality(step)];
    END LOOP;
END $$;
