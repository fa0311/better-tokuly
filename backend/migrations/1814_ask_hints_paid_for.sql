-- Hints that were paid for and never stored: the coins and the hint were two
-- transactions, and only the buyer's next attempt brought them together. Each
-- is given now, at the price that was paid. A purchase takes the coins and
-- stores the hint at once since.
INSERT INTO ask_flame_hints (flame_id, position, kind, value, price, request_keys, entry_id, created_at)
SELECT f.id, paid.position, (f.hints -> paid.position ->> 'kind')::smallint, f.hints -> paid.position ->> 'value',
       paid.amount, '{}', paid.id, paid.created_at
FROM (SELECT id, amount, created_at, (memo ->> 'flame_id')::uuid AS flame_id, (memo ->> 'hint')::int - 1 AS position
      FROM wallet_entries WHERE kind = 'spend' AND reason = 'ask.hint' AND refunded_at IS NULL) AS paid
JOIN ask_flames f ON f.id = paid.flame_id
WHERE f.hints -> paid.position IS NOT NULL
ON CONFLICT (flame_id, position) DO NOTHING;
