-- A report of what an erased account left behind wrote the account down again (#2865).
UPDATE reports SET subject_owner_id = NULL
WHERE subject_owner_id IN (SELECT id FROM users WHERE deleted_at IS NOT NULL);
