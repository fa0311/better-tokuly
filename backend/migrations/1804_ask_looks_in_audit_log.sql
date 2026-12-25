-- Who among staff looked up the sender of something anonymous is in the audit
-- log, as every look at one person is (docs/domains/admin.md). What was
-- recorded here moves there, about the sender, who stays unnamed
-- (`target_hidden`). One whose item was erased keeps the item's ID. (Tests
-- build this domain without admin: there is no log to move to.)
DO $$
BEGIN
    IF to_regclass('admin_audit_log') IS NOT NULL THEN
        INSERT INTO admin_audit_log (id, actor_id, action, target_type, target_id, target_user_id, target_hidden, created_at)
        SELECT i.id, i.staff_id, 'ask.sender_revealed', i.kind, i.target_id::text,
               COALESCE(q.sender_id, r.sender_id, f.sender_id), true, i.created_at
        FROM ask_inspections i
        LEFT JOIN ask_questions q ON i.kind = 'question' AND q.id = i.target_id
        LEFT JOIN ask_prompt_responses r ON i.kind = 'prompt_response' AND r.id = i.target_id
        LEFT JOIN ask_flames f ON i.kind = 'flame' AND f.id = i.target_id;
    END IF;
END $$;
DROP TABLE ask_inspections;
