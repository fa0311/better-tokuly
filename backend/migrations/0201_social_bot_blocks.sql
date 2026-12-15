-- Blocks as everything except the block list reads them: a block between two
-- people stands between every pair of accounts they answer for
-- (`account_principals`: themselves and their bots), so nobody in a block with
-- a person is reached through that person's bots. `direct` marks the row
-- somebody made; the block list, "unblock" and "you blocked them" read only
-- those.
CREATE VIEW user_blocks_with_bots AS
SELECT x.account_id AS blocker_id, y.account_id AS blocked_id, b.created_at,
       x.account_id = b.blocker_id AND y.account_id = b.blocked_id AS direct
FROM user_blocks b
JOIN account_principals x ON x.principal_id = b.blocker_id
JOIN account_principals y ON y.principal_id = b.blocked_id
WHERE x.account_id <> y.account_id;
