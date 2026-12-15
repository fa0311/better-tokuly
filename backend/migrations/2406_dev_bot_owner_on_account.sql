-- Who owns a bot is stated once: on the bot's account, identity's
-- `users.bot_owner_id`, which blocks (`account_principals`), the reach policy
-- and the developer platform all read. `dev_bots` keeps only the developer
-- platform's own state of a bot (the owner's switch, the deletion that starts
-- the retention of the owner record), so its copy of the owner goes.
--
-- Where the two disagreed, `dev_bots.owner_id` wins: it is the person the
-- developer platform let manage the bot and whose bot tokens it accepted.
UPDATE users u SET bot = true, bot_owner_id = b.owner_id
FROM dev_bots b
WHERE u.id = b.user_id AND (NOT u.bot OR u.bot_owner_id IS DISTINCT FROM b.owner_id);

-- An account that is not erased and names an owner without a `dev_bots` row
-- is a bot of that owner the developer platform did not know: it gets its row.
INSERT INTO dev_bots (user_id, owner_id, created_at)
SELECT u.id, u.bot_owner_id, u.created_at FROM users u
WHERE u.bot AND u.bot_owner_id IS NOT NULL AND u.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM dev_bots b WHERE b.user_id = u.id);

-- An erased bot without a `dev_bots` row is past the retention of its owner
-- record: its owner is forgotten, as the retention purge does from now on.
UPDATE users u SET bot_owner_id = NULL
WHERE u.bot AND u.bot_owner_id IS NOT NULL AND u.deleted_at IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM dev_bots b WHERE b.user_id = u.id);

-- Dropping the column drops its index (`dev_bots_owner`); counting an
-- owner's bots goes through `users_bot_owner`.
ALTER TABLE dev_bots DROP COLUMN owner_id;
