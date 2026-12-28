-- no-transaction
-- What somebody said they would bring, for when they leave a community or erase their account.
CREATE INDEX CONCURRENTLY IF NOT EXISTS plan_checklist_items_claimed ON plan_checklist_items (claimed_by)
    WHERE claimed_by IS NOT NULL AND NOT done;
