-- no-transaction
-- Rounds whose reward is still owed: `ask.rewards` asks for them every minute, and there are hardly ever any.
CREATE INDEX CONCURRENTLY IF NOT EXISTS ask_rounds_unpaid ON ask_rounds (completed_at)
    WHERE completed_at IS NOT NULL AND rewarded_at IS NULL;
