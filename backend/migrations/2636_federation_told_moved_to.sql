-- Every server an account is known to hears where it lives (docs/domains/federation.md, "Moving an account").

-- Where other servers were last told that the account moved to (`movedTo` in its actor); null: it lives here.
ALTER TABLE federation_accounts ADD COLUMN told_moved_to text;

-- They were told of every move so far. The end of one was told to the servers of the followers left then, so one that
-- has ended is still to be told to the others: the hourly pass finds it by the difference.
UPDATE federation_accounts a SET told_moved_to = m.target_uri FROM account_moves m WHERE m.user_id = a.user_id;
