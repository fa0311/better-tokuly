-- Who answers for an account: the account itself and, for a bot with an
-- owner, that owner. The one place where an account is resolved to the person
-- accountable for it; whatever stands between two people (a block) stands
-- between everything either of them answers for. Read live from
-- `users.bot_owner_id`, so a bot that changes hands answers to its new owner
-- from the moment the transfer commits.
CREATE VIEW account_principals AS
SELECT id AS account_id, id AS principal_id FROM users
UNION ALL
SELECT id, bot_owner_id FROM users WHERE bot_owner_id IS NOT NULL;
